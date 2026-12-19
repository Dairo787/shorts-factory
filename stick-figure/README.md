# StickFolkFacts engine (stick-figure), cloud copy

The approved stick-figure engine (skill `stick-figure`, AI Town 2026-12-14) made to run headless on Linux in GitHub
Actions: Canvas 2D on the CPU, no GPU. Video folders live in `stick-figure/<slug>/`. Writer brief: `STICK-FIGURE.md`.

## One video folder
| File | Who writes it | What |
|---|---|---|
| `script.txt` | writer | the narration, one sentence per line |
| `shots.js` | writer | the shot list, props and sound cues (below) |
| `breaks.json` | writer, optional | approved caption groups and yellow emphasis words |
| `topic.txt` | writer | one line: the video's title/topic (given to the caption writer) |
| `sources.txt` | writer | one full reference with link per narrated finding (attached to the Release) |
| `writing/` | writer | research, claim ledger, hooks, draft, review record |
| `narration/` | GitHub (`agents/narrate.py make <dir> --voice Mark`) | `voice.wav`, `words.json`, cached takes; committed back |
| `work/` | `build.py` | the built page; never committed |

## Commands
```
python3 agents/narrate.py estimate stick-figure/<slug>          # silent stand-in narration (no API call)
stick-figure/make.sh stick-figure/<slug> stills 1,4,8,...       # check: page, sound names, stills + out/st-<slug>/sheet.jpg
stick-figure/make.sh stick-figure/<slug>                        # full video -> out/<slug>.mp4 (real narration only; GitHub)
node stick-figure/mix.cjs names                                 # sound effect and ambience names
```
`make.sh` = `build.py` (page) -> `cues.mjs` (shot spans, cues -> `work/scenes.json`) -> `mix.cjs` (voice, music, SFX,
ambience -> `work/mix.wav`) -> `../render2d.mjs` (frames) -> ffmpeg (H.264, AAC, -14 LUFS like the approved video).
Set `CHROME_PATH` to a Chrome or Chromium binary.

## Engine files (`engine/`, loaded in this order)
- `lib.js`: `W, H, FPS, INK`, `clamp lerp inv ease easeOut easeIn backOut elastic`, `kf(t, [[t0, v0], [t1, v1, easeFn]])`
  keyframes, `rng shake path rrect fillStroke circle ellipse line shadeShape drawCloud puff burst star5 sweat text`.
- `chars.js`: `drawStick(ctx, {x, y, s, flip, cols, hat, hatCol, belt, arms: {L: [a1, a2], R}, legs, lean, bob, squash,
  headTilt, vest, blush, face: {eyes, look: [x, y], mouth: smile|grin|smirk|flat|frown|o|teeth, brow, browAng, browUp,
  blink, turn, pupil}, patch, prop, sil, alpha})`. Mouths never move with the narration (owner rule), `PAL`, `POSE`, `ik`, `drawFace`,
  `sparkle`, `drawChest`, hats `bandana sailor captain`.
- `costumes.js`: `HATS.helmet`, `HATS.bicorne`, `SOLDIER` (WW2, no insignia), `NAPOLEON`. New costumes: draw them in
  your `shots.js` the same way (`outfit`, `outfitTop`, `prop`, `HATS.<name>`); Vikings without horns.
- `env.js`: `applyCam(ctx, cam, depth)`, `drawSky drawSun drawPillars drawSea drawShip drawDeckFloor drawBulwark
  drawBarrel drawCrate drawCannon drawMast drawRigging drawSailCorner drawHatch drawPan drawLantern drawBelowDeck
  darkness lightShaft mix hex2rgb`.
- `words.js` (made by `build.py`): `WORDS` [{w, s, e, line}], `VOICE_END` (seconds of `voice.wav`).
- `props.js` (from the approved Jam video): `wt(line, i)` (start of word i, 0-based, of script line `line`, 1-based),
  `cutAt(t)`, `drift(t)`, `handheld(t)`, `zoomAt(px, py, z, dx, dy)`, `C(base, extra)`, `walkLegs walkArms ramp
  wrapPi label(ctx, text, x, y, a) wash`, cars (`carSide carTop carOnGround`, `CAR` colours, drivers), `ringSim`,
  `grassPlane treeTop cameraPole sideBG trackStrip grassTufts streaks arcArrow bracket speedo foreground`.
- `sound.js`: `sfx(name, t, gain)`, `bed(name, t0, t1, gain)`, `tension(t0, t1)`.
- `main.js` (approved compositor): whip blur between shots, vignette, grain, captions in the band y 1060-1240.
- `seek.js`: the `hf-seek` contract that `render2d.mjs` drives.

## shots.js contract
- `const END = VOICE_END;` and cuts on line starts: `const S = [0, ...[2, 3, 4].map(l => cutAt(wt(l, 0))), END];`
- `const SHOTS = [];` then `SHOTS.push({ start, end, tr: 'whip' | 'cut', draw(ctx, lt, t) { ... } })`, back to back from 0 to `END`;
  `lt` is time inside the shot, `t` the video time. Anchor every action to words with `wt`, never to fixed seconds.
- Sound at the top level: `sfx('soft_pop', wt(3, 2), .3)`; whips get a whoosh automatically.
- Examples: `examples/jam-from-nowhere/` (the approved finished video, with its Mark narration; render it by hand with
  the workflow's `videos` input) and `examples/pirate-eye-patch/shots.js` (reference only: characters, faces, costumes).

## Where it came from
`engine/` = `~/claude-animation-skills/skills/stick-figure/engine/template/web/` (lib, chars with the costume patch,
costumes, env, main) + `props.js` from `comparison/eight-full/stick-figure/build/jam-stick-figure/` (Mac), unchanged
except a header and `C`/`handheld`. `mix.cjs` = `comparison/eight-full/mix.js` (the approved mix), reading a video
folder instead of a scene spec, music made general (tension window, release on the last line).
