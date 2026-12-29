# BloxTown cinema (TEST, not in daily use)

An isolated test of richer presentation: more places, body language, moving cameras and sound that follows the picture.
The daily maker does not read this folder. `bloxtown-engine/` is used as it is and is not changed.

| File | What it does |
|---|---|
| `cinema.js` | Layer on top of the production engine `bt.js`: poses and keyed movement, riding vehicles, camera as a function of time, handheld life, shake, whip transition, particles, crowds, terrain, roads, forest, mountains, vehicles, 10 light moods |
| `stories/mayor-race/scene.js` | The test story: places, shots, movement and sound events |
| `build.py` | Puts `cinema.js` in front of `scene.js` as `story.js`, then runs the production `build.py` |
| `sound.py` | Builds the sound from the scene's events and checks sync and levels. `python3 bloxtown-cinema/sound.py --selftest` |
| `join.sh` | Joins the picture parts, adds sound, runs the production `precheck.py` (used by the workflow) |
| `preview.mjs` | Quick small stills on a Mac graphics chip; the GitHub runner's picture is the one that counts |
| `sfx/` | CC0 recordings, see `sfx/LICENSES.md` |

## Run it

Workflow `render-bloxtown-cinema.yml` (by hand only; no release, no commit, nothing is published): `narrate`, then commit the
narration, then `stills`, then `render` with `from`/`to` for a clip or empty for the whole video. Results are run artifacts.

## How sound stays on the picture

A scene computes one time value and gives it to both the movement and `snd()`: `const T = w('crashed') + .22` moves the bicycle
into the hay at T and rings the crash at T. Footsteps come from the same distance that swings the legs, rock impacts from the
fall formula. `sound.py` measures where each short sound's hit lies in the mix against that time and fails above one
frame (34 ms). It cannot judge whether a sound is the right one: a person has to listen.
