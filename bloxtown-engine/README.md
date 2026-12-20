# BloxTown engine (test, not live)

Original blocky-avatar "In this town" shorts rendered entirely on GitHub Actions: no Roblox Studio, no Mac. It is built on the
techniques measured on the reference channel. See `AI Automation/bloxtown-study/STUDY.md`: it is outside git and private.
Every character, house, face, texture, sound and note of music is made in code here. Nothing is copied.

## Pieces
- `engine/bt.js`: three.js scene kit. Its header is the manual for `story.js` and covers:
  - people with printed faces and clothes
  - pastel street, house, shop, room and props
  - porch lights and doors on time keys
  - word-anchored shots with push, drift, orbit and track moves
  - one-word captions
  - looks: dusk, night, morning, golden and interior
- `engine/audio.py`: a numpy mix of the narration, a procedural music bed (felt piano, pad and bass, about 13 dB under the
  voice), synthesised SFX (steps, knock, creak, click, light hum) and ambiences (evening, crickets, room, birds). It also
  writes `audio_report.json` with levels and an SFX onset sync check.
- `engine/render.mjs`: headless Chrome (SwiftShader) to ffmpeg, the same pattern as minecraft and low-poly. With
  `--at shots` it writes one still per shot.
- `engine/build.py`: copies the engine and `story.js` into `stories/<slug>/work/` and prints the duration.
- `voice/qwen_adam.py`: the Adam voice (Qwen3-TTS 0.6B Base clone of the owner's reference clip) on the runner CPU. It
  works one sentence at a time, checks each take with whisper (WER, pace, runaway) and keeps the best of up to 4 takes.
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
