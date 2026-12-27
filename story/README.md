# Story Cartoon Maker

Paste a script (English or French) or story code, and get one finished MP4: animated characters who talk to each other with their own voices and moving lips, 3D places, music, effects and subtitles. Everything runs in Chrome or Edge on a phone or Windows computer. No AI images, no paid keys.

- `GUIDE.md`: the story code format. It can be given to ChatGPT, Gemini or Claude.
- `script.js`: reads story code, and turns a plain script into story code.
- `voice.js`: a separate voice for each character (Kokoro-82M). `lips.js`: mouth shapes from the spoken sounds and their loudness.
- `characters.js`: faces, poses, gestures. `sets.js`: 3D places. `engine.js`: draws the exact frame for any moment.
- `audio.js`: original music and effects made in code. `export.js`: writes the MP4.
- `tools/make.mjs`: runs the app without a window, for tests.

The voice model (92 MB) and speech reader are loaded from the `reel-maker` repository's site the first time, then the model is kept on the device.

Credits: three.js (MIT), mp4-muxer (MIT), Fredoka font (OFL), Kokoro-82M voices (Apache-2.0), eSpeak NG (GPL-3.0-or-later, loaded from reel-maker), ONNX Runtime Web (MIT).
