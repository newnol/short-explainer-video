# Setup and voices

Needs Node, ffmpeg, Python 3.10+, and Playwright with Chromium.

```bash
npm i playwright && npx playwright install chromium     # skip if require('playwright') already works
pip install kokoro-onnx soundfile numpy
mkdir -p models && cd models
curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx   # 325 MB
curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin    # 28 MB
```

Keep the models in one place and pass `--models DIR`. Set `CHROMIUM=/path/to/chrome` if Playwright cannot find its browser. Use a virtual environment if pip refuses to install.

## Voice options
`python tts.py --voice af_heart --speed 1.08 --lang en-us`. Other good English voices to try: `am_michael`, `bf_emma` (`--lang en-gb`), `bm_george`.

Respell acronyms after a `|`, keeping the caption correct: `Cisco ISE checks it. | Cisco ice checks it.` Punctuation in the two halves should match, since pauses are used to time words.

## Vietnamese and other languages Kokoro lacks
Put one recording per line of `script.txt` in `voice/01.wav`, `voice/02.wav`, ... and run `tts.py` as usual; lines with a file use it, and timing works the same way. Sources: the user's own voice (often best), or any TTS they have access to. Do not run Vietnamese text through an English voice. If there is no voice yet, offer English narration with Vietnamese labels, or a silent version.

## Without a voice
Create `cues.js` by hand in the same shape (`duration`, `lines[].text/start/end/words[]`), giving each line about 0.4 s per word plus 0.5 s. `render.js` leaves out audio when `vo.wav` is missing. With no voice, on-screen labels must carry the story, so allow a few more words.

## Other sizes
The engine is 1920x1080 at 30 fps. For vertical video change the size in `lib.css`, `lib.js` and `render.js` and lay the scene out again; cropping a wide layout does not work.
