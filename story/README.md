# Story engine (sample stage)

Turns a scene file into a 1080p "What if you..." cartoon: outlined 2D characters inside 3D sets, all drawn in code. No AI images are needed.

- `sample.json`: the scene file (set, camera shot, characters, poses, emotions, English and French narration).
- `characters.js`: characters, faces and poses. `sets.js`: bedroom, kitchen, street, watch close-up, truck.
- `engine.js`: `Film.draw(t)` paints the exact frame for time `t`.
- `tools/voice.mjs`: narration with the Kokoro voice. `tools/mix.py`: music, effects and final sound. `tools/render.mjs`: MP4 frames.

Values a scene can use:
- `set`: bedroom, kitchen, street, watch. `time`: day, night. `shot`: wide, medium, close, insert. `move`: in, out, left, right.
- `pose`: stand, hold, press, reach, shock, wave, run, walk.
- `emotion`: neutral, happy, sad, shock, determined, smirk, worried.
- `freezeAt` (0 to 1) stops time inside a scene; `frozen` starts it already stopped.

Not built yet: the app page where a plain script is pasted, automatic scene planning, and export in the browser.

Credits: three.js (MIT), Fredoka font (OFL), Kokoro-82M voices (Apache-2.0), eSpeak NG (GPL-3.0-or-later, used from the reel-maker repository).
