# Story Cartoon Maker

Paste a script (English, French, Urdu or Pashto) or story code, and get one finished MP4: animated characters who talk to each other with their own voices and moving lips, 3D places, music, effects and subtitles. Everything runs in Chrome or Edge on a phone or computer. No AI images, no paid keys.

- `GUIDE.md`: the story code format. It can be given to ChatGPT, Gemini or Claude.
- `script.js`: reads story code, and turns a plain script into story code.
- `voice.js`: a separate voice for each character (Kokoro-82M). `lips.js`: mouth shapes from the spoken sounds and their loudness.
- `characters.js`: faces, poses, gestures. `sets.js`: 3D places. `engine.js`: draws the exact frame for any moment. Each place is drawn in 3D once per shot, then the camera moves over that picture and characters are drawn on top, which is about 18 times faster than drawing the place for every frame.
- `audio.js`: original music and effects made in code. `export.js`: writes the MP4. It splits the film into pieces for several `render.js` helpers that work side by side, and falls back to the page itself where helpers are not available.
- Graphics card voices: on computers with WebGPU, `voices/gpu.part*` (Kokoro weights stored in 8 bits) runs next to the normal voice helpers. It is used only after a test line matches the normal voice and is quick enough, and is dropped if it fails. Phones never use it.
- The clock shows time passed, time left and the finish time. Speeds measured on the device are kept for the next estimate.
- `motion.js`: where every character is at any moment. Steps are counted from the distance walked, so feet do not slide. The scene timing and the footstep sounds use the same plan.
- `acting.js`: picks hand and head gestures from the words, punctuation and feeling of each line, in all four languages.
- Lips and coloured subtitles use the length of every sound as given by the voice model itself (a second output added when the model is loaded).
- `pashto.js`: Pashto letters to sounds. Add words that are read wrongly to its list. Urdu uses eSpeak NG. Both are spoken by the Hindi voices of Kokoro.
- `tools/make.mjs`: runs the app without a window, for tests.

The voice model (92 MB) and speech reader are loaded from the `reel-maker` repository's site the first time, then the model is kept on the device.

## Installing

It is an installable web app (PWA) with its own icon and window. It works without internet after "Save for offline use" in the Install window. It must be served over https.

- Android: Install app button, or Chrome menu. iPhone and iPad: Safari, Share, Add to Home Screen (iOS 16.4 or newer).
- Windows: Edge or Chrome. Mac: Chrome, Edge, or Safari on macOS Sonoma or newer (File, Add to Dock).
- Older Safari has no sound encoder or streaming file writes: `lib/aac-worker.js` and `lib/file-worker.js` stand in.
- When files change, raise the version names in `sw.js`.

Credits: three.js (MIT), mp4-muxer (MIT), Fredoka, Noto Nastaliq Urdu and Noto Naskh Arabic fonts (OFL), Kokoro-82M voices (Apache-2.0), eSpeak NG (GPL-3.0-or-later, loaded from reel-maker), ONNX Runtime Web (MIT). AAC encoder from @mediabunny/aac-encoder (MPL-2.0, with FFmpeg parts under LGPL-2.1; see `lib/aac-*`).
