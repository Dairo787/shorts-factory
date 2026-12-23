# BloxTown engine (test, not live)

Original blocky-avatar "In this town" shorts rendered entirely on GitHub Actions: no Roblox Studio, no Mac. It is built on the
techniques measured on the reference channel. See `AI Automation/bloxtown-study/STUDY.md`: it is outside git and private.
Every character, house, face and texture is made in code here. Nothing is copied. The only outside asset is the
owner-supplied soundtrack "Numbers" by TEMPOREX (`music/`).

## Pieces
- `engine/bt.js`: three.js scene kit. Its header is the manual for `story.js` and covers:
  - people with printed faces and clothes
  - pastel street, house, shop, room and props
  - porch lights and doors on time keys
  - word-anchored shots with push, drift, orbit and track moves
  - one-word captions
  - looks: dusk, night, morning, golden and interior
- `engine/audio.py`: the narration plus the mandatory soundtrack "Numbers" by TEMPOREX (owner rule), nothing else: no sound
  effects, no ambiences. The song is `music/numbers-loop.m4a` (supplied by the owner, named in `music/music.json`; private, kept in Dairo787/shorts-factory-assets, not in git); it
  sits 11 dB under the speech level and ducks 6 dB more while the voice speaks. Without the file the render stops with
  `MISSING SOUNDTRACK`. `audio_report.json` holds the measured voice-over-song margin.
- `engine/render.mjs`: headless Chrome (SwiftShader) to ffmpeg, the same pattern as minecraft and low-poly. With
  `--at shots` it writes one still per shot.
- `engine/build.py`: copies the engine and `story.js` into `stories/<slug>/work/` and prints the duration.
- `voice/qwen_adam.py`: the Adam voice (Qwen3-TTS 0.6B Base clone of the owner's reference clip) on the runner CPU. It
  reads the whole script in one generation (like the old roblox-town Inch voice; per-sentence calls made audible pauses
  and stopped after "Mr."), checks each take with whisper (WER, pace, runaway, run-ons) and keeps the best of up to 3.
  Every sentence end then gets at least 0.35 s of silence before a new script line and 0.25 s inside a line: shorter
  pauses get silence inserted at the quietest point between the words (`pad`). Before every full render the workflow
  runs `pad` and `gate`; gate stops the run with `JOIN CUT` if a pause is still too short or cannot be found.
- `make.sh <slug>`: build, render at 30 fps, mix, mux with loudnorm -14 LUFS, then the contact sheet and checks. Output
  goes to `out/<slug>.mp4`, `.sheet.jpg` and `.report.json`.

## Run (GitHub only)
- Workflow `render-bloxtown-test.yml`, manual. Inputs:
  - slug
  - voice: `qwen-adam`, or a Kokoro stand-in
  - mode: `full`, `stills` or `bench`
- The narration is committed back, so a re-render of the same `script.txt` reuses it.
- Measured on porch-light:
  - Qwen narration: about 22 min for 33 s of audio.
  - Render: about 1.7 s per frame (28 min for 33 s).
  - Stills (one per shot): about 3 min.

## Not done
- Nothing posts.
- Once the owner approves the style, releases should move to `agents/release.py put roblox-in-this-town <slug>` (one
  release per video).
