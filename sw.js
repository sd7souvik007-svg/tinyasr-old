// Modified from web/sw.js in https://github.com/dkaraush/tinyasr (Apache License 2.0).
// Changes: speech models and page files are kept in Cache Storage, so the page works offline after the first download.
// As in the original, every response gets COOP / COEP so SharedArrayBuffer and WebAssembly threads work on GitHub Pages.
const PAGE = "tinyasr-page-v1", MODELS = "tinyasr-models-v1";
const isModel = u => u.hostname === "huggingface.co" && u.pathname.startsWith("/TelegramMessenger/TinyASR/resolve/");
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", ev => ev.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("tinyasr-") && k !== PAGE && k !== MODELS) await caches.delete(k);
  await self.clients.claim();
})()));
function isolate(res) {
  if (res.status === 0) return res;  // opaque: as it is
  const h = new Headers(res.headers);
  h.set("Cross-Origin-Opener-Policy", "same-origin");
  h.set("Cross-Origin-Embedder-Policy", "require-corp");
  h.set("Cross-Origin-Resource-Policy", "cross-origin");
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}
// storage full or blocked: the page still works, it just downloads again next time
const keep = (name, key, res) => caches.open(name).then(c => c.put(key, res)).catch(err => console.warn("cache:", err));
self.addEventListener("fetch", ev => {
  const r = ev.request, u = new URL(r.url);
  if (r.method !== "GET" || (r.cache === "only-if-cached" && r.mode !== "same-origin")) return;
  const model = isModel(u), own = u.origin === self.location.origin;
  if (!model && !own) return;
  ev.respondWith((async () => {
    if (model) {  // the address names an exact version of the file, so a saved copy never goes stale
      const hit = await caches.match(r.url, { cacheName: MODELS }).catch(() => null);
      if (hit) return isolate(hit);
    }
    try {
      const res = await fetch(r);
      if (res.status === 200) ev.waitUntil(keep(model ? MODELS : PAGE, r.url, res.clone()));
      return isolate(res);
    } catch (err) {
      const hit = await caches.match(r.url, { cacheName: model ? MODELS : PAGE, ignoreSearch: own }).catch(() => null);
      if (hit) return isolate(hit);
      throw err;
    }
  })());
});
