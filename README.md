# TinyASR browser demo

Try it: https://sd7souvik007-svg.github.io/tinyasr/

Demo page set up by [Souvik](https://github.com/sd7souvik007-svg).

This branch holds only the demo page. The full code and models are on the `main` branch, copied unchanged from
[dkaraush/tinyasr](https://github.com/dkaraush/tinyasr). TinyASR is made by its original authors and published by Telegram
([models](https://huggingface.co/TelegramMessenger/TinyASR)) under the [Apache License 2.0](LICENSE). Voice activity
detection uses [Silero VAD](https://github.com/snakers4/silero-vad) (MIT). This is an unofficial copy, not affiliated with Telegram.

Changes from the original demo:

- `index.html`: new page design, text and credits; models load from Hugging Face at a fixed version; Arabic is not offered.
- `sw.js`: keeps the page and downloaded models, so it works offline after the first use of a language.
- The `.wasm` files are unchanged.
