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
- `engine/audio.py`: the narration, the mandatory soundtrack "Numbers" by TEMPOREX (owner rule) and the sound effects the
  story declares with `BT.cue()` (recorded CC0 files in `sfx/`, owner rule 2026-12-24, see STORY_GUIDE.md); no
  ambiences. The song is `music/numbers-loop.m4a` (supplied by the owner, named in `music/music.json`; private, kept in Dairo787/shorts-factory-assets, not in git); it
  sits 11 dB under the speech level and ducks 6 dB more while the voice speaks. Without the file the render stops with
  `MISSING SOUNDTRACK`. `audio_report.json` holds the measured voice-over-song margin.
- `engine/render.mjs`: headless Chrome (SwiftShader) to ffmpeg, the same pattern as minecraft and low-poly. With
  `--at shots` it writes one still per shot.
- `engine/build.py`: copies the engine and `story.js` into `stories/<slug>/work/` and prints the duration.
- `voice/qwen_adam.py`: the Adam voice (Qwen3-TTS 0.6B Base clone of the owner's reference clip) on the runner CPU. It
  reads the whole script in one generation (like the old roblox-town Inch voice; per-sentence calls made audible pauses
  and stopped after "Mr."). The workflow makes 16 takes with different seeds at once (`take`), measures each finished
  file with precheck.py's pause check, and `pick` keeps the cleanest take with zero sentences run together and zero hard
  pauses inside a sentence. No clean take: the run stops before the render and nothing is kept (retry with `seed_base`).
  It never edits pauses inside the voice (inserted silence cut word tails, 2026-12-23): a bad take means another take.
- `make.sh <slug>`: build, render at 30 fps, mix, mux with loudnorm -14 LUFS, then the contact sheet and checks. Output
  goes to `out/<slug>.mp4`, `.sheet.jpg` and `.report.json`.

## Pre-publish check
- `python3 bloxtown-engine/precheck.py <video.mp4> [--story <dir>]` prints PASS or BLOCK with reasons (exit 0 / 1) and
  fails closed: a missing input, a missing or stale `narration/heard.json`, or an error in a check is a BLOCK. It checks
  file, sound, narration (words heard by two whisper models, sentence pauses, hard pauses), picture, scene (signs, cut
  heads, blocked view, stills proving this code made the video) and captions.
- A full render on GitHub runs it and puts `<slug>.check.json` and `<slug>.heard.json` in the artifact (not in the public
  log). No check.json = BLOCK. It never cancels or changes the render.
- It cannot judge: whether a prop reads as what it is, whether the story works, facts, how the voice sounds to a person.
  The head and view limits rest on one known bad shot each.
- A `story.js` that paints its own sign boards without `userData.sign` is a BLOCK: the sign check cannot see them.
- `python3 bloxtown-engine/collect.py <dest> <run id>...` fetches finished renders all-or-nothing (skips and reports a
  failed run, a broken file or a full disk) and deletes the run artifacts.
- `precheck-traps.py <cases> <final renders>` is the trap test; `precheck.py selftest` the self-check.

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

## Daily video for review
The claude.ai routine "Daily BloxTown video" follows `DAILY.md`; its push of `daily/job.txt` starts
`bloxtown-daily.yml`, which renders, checks and sends the video to the owner's Telegram (`daily.py`). Nothing posts.

## Not done
- Nothing posts.
- Once the owner approves the style, releases should move to `agents/release.py put roblox-in-this-town <slug>` (one
  release per video).
