# Zany Experiments: visual standard

This is the bar for every Zany video made with the cinema engine, whatever the subject. The reference level is the
semi-realistic 3D short (Zack D. Films is a quality reference only: never copy its characters, assets, scripts or shots).
The owner judges consistency through the whole video, not the best frame.

## Must hold in every shot
1. **Real scale and real light.** Metres, real speeds, one hard sun that matches the sky picture, soft sky fill.
2. **A texture on every surface.** No plain-colour ground, wall, cloth or skin. Scans are laid out in metres and broken up with large-scale variation, so tiling never shows.
3. **Three depths.** Something near, something in the middle, something far, with air (haze) in between.
4. **People:** scanned skin with pores and light scattering, strand hair with a natural hairline, folds and weave in cloth, one set of clothes per role. Movement comes from captured human motion, never hand-made cycles. Mouth closed to the narrator. New faces when the story allows.
5. **Contact.** Feet, wheels and props touch the ground: measured, not guessed. Slow-motion steps stay planted.
6. **Things react.** Wind moves cloth and hair, tyres smoke and leave marks, steps throw grit, impacts raise dust.
7. **Camera is a camera.** Real lens, focus on the subject, motion blur, a little hand shake. Every shot gets its own angle: low chase, roadside pan, macro, aerial, close-up. The same set may be used many times, the same view may not.
8. **Readable in one second.** Each shot shows the thing the line says. Signs and labels stand inside the scene and stay inside the frame.
9. **Anatomy shows the real thing** (muscles, bones, organs) in the action itself, and names it with a label. Labels never cover the body.
10. **No gore.** Cut before a hard hit, or show it from far away.

## Look settings (one place: `cinema/lib.py`)
Cycles, AgX with medium-high contrast, light bloom, a trace of lens fringe, soft vignette and fine grain. Captions: Montserrat bold white, 1 to 3 words, below the middle. Voice loudest (about -15 LUFS), recorded CC0 effects only, no music.

## Checks before a full render
| Check | How |
|---|---|
| Code runs, nothing missing | each shot builds locally with stand-in assets, then `still` (3 frames) in the cloud |
| Feet on the ground | `Person.ground` prints the lowest shoe point over a stride |
| Movement | `every4` frames of a shot, looked at as a strip |
| Missing pictures | `render.py` stops when a texture is not found |
| Black, frozen or flashing frames, missing frames | `video/<name>/edit.py` on every frame |
| Clipping, floating, cut-off labels, dull shots | looked at by eye on a contact sheet of the whole video, next to the last video |

A shot that fails is fixed and rendered again. Quality is never lowered to save time.

## Subjects: what to build from
| Subject | Set and method |
|---|---|
| People, sport, daily life | `Person` + captured motion, `flutter` for wind, `aim` for held poses such as skydiving |
| Human body | anatomical models skinned to our bones (`muscle.py`), same motion, same place as the living person |
| Vehicles, crashes, braking | `cars.py` prepares a car once; `brake`, `Puffs`, `skids`, `debris` |
| Roads, tracks, fields, sky | `world.highway`, `world.track`, `meadow`, `fields`; every set takes a seed so two videos never match |
| Air, force, invisible things | `airflow`, `arrow`, `Tag` |
| Animals | rigged animal models with their own captured or keyed gaits: **not built in this engine yet** |
| Space, planets, water, fire | **not built in this engine yet** |

## Production
Everything heavy runs on free cloud machines from the `zany-cinema` branch; the MacBook only edits code and cuts the
final video. Any machine can render any frame, so a failed part is simply run again. Models with a licence that needs a
name (CC BY) are credited in the video description: see `credits.py`.
