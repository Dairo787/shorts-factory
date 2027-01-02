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
6. **Things react, and the viewer can see it.** Wind moves cloth and hair, tyres smoke and leave marks, steps throw grit, impacts raise dust. When the line is about an effect (skin rippling, a leg pushed back), the effect must be obvious at phone size.
7. **Camera is a camera.** Real lens, focus on the subject, motion blur, a little hand shake. Every shot gets its own angle: low chase, roadside pan, macro, aerial, close-up. The same set may be used many times, the same view may not.
8. **Readable in one second.** Each shot shows the thing the line says. Signs and labels stand inside the scene and stay inside the frame.
9. **Anatomy shows the real thing** (muscles, bones, organs) in the action itself, and names it with a label. Labels never cover the body, and the body never covers a label: check the label spot in every fourth frame, because limbs move through it.
10. **No gore.** Cut before a hard hit, or show it from far away.

## Extra rules inside the body
1. **One clock.** All beats of a video sit in one list (`BEATS`). Picture, monitor trace and heart sounds read the same list, so they can never drift apart.
2. **Everything on the heart moves with the heart.** Vessels, wires, cells and glow are built on the heart's own squeeze, never keyed on their own.
3. **Correct left and right.** The person faces us: their right side is the left side of the picture. The pacemaker cells sit in the upper right chamber, so on the left of the picture.
4. **A see-through opening lets light in as well as the eye.** Only camera rays may stop at the far wall of the body, otherwise the organs are black.
5. **Organs are wet tissue, not plastic:** colour that varies, fine relief, a thin wet film, light that scatters. Coarse models are welded and rounded first.
6. **No empty dark behind organs.** There is always a chest wall, ribs or lungs behind the subject.
7. **Light effects stay coloured.** A glow or a signal keeps its shape and its orange; when it burns to white it is too strong.
8. **Labels are sized by picture width** (`at_cam`), 60 to 80 percent for one key term, in the top quarter, never on the organ it names.
9. **An operation is clean:** cloth, opening, organ, instrument. No blood, no cut edges of the body.
10. **Cloth over people is real cloth,** settled once by `drape.py` and loaded by the shot.
11. **Two organs far apart (brain and heart): glass body, not several openings.** `see_through(ghost=.10, ...)` turns the whole skin to glass with a bright edge. It needs a dark scene behind it. Take out what looks strange through glass (`no_mouth`), and let long cords run on until something hides their end.
12. **The same inside everywhere.** An operation shows the same lungs and chest wall as the close-ups, never a coloured bowl.

## Mistakes already made once
| Seen | Cause | Rule |
|---|---|---|
| Pale, bluish trees and grass | haze was added to the empty parts of leaf cards; grass had a sheen | haze follows the picture's transparency; grass has almost no shine |
| Skin looked like warts, then did not move at all | ripples too short, then longer than the cheek itself | ripples about as long as a finger is wide, stretched into bands, a few millimetres high |
| Dust looked like a beige box | many big, equal, dense cards | many small cards in three shades: a tall column and a low skirt along the ground |
| Arrow tip glowed white while growing | the arrow was squeezed flat | arrows scale evenly while they are small |
| Wheels turned out sideways | some car models are built with the steering turned | `CarFile` straightens every wheel |
| Close-up camera missed the head | position of a hidden object was out of date | print where the subject is in view in the code check |
| Organs behind the see-through chest were black | the back of the skin stopped the light | see inside-the-body rule 4 |
| Bed frame visible through the bed | the scanned mattress was an empty shell | own sheet with creases, pressed down by the body |
| Sky burnt out at dawn and night | sky pictures come at any brightness | measure the sky and scale it to a known level |
| Shorts looked like rock, then like paint | the model carried a relief of one metre; without it nothing was left | `jersey`: folds, knit, seam and waistband of our own |
| Heart flashed white on every beat, and dimming it made the glow vanish | the model linked its own photo to the emission colour, so the "orange" light had the colour of the tissue | `Heart.glow` removes that link; print the wiring of a bought model before tuning a light by eye; judge a glow at its peak frame |
| Colour of a glow washed out on pale tissue | light adds to a surface that is already bright | `soak` darkens the surface where it glows |
| Black shape close to the lens | near objects sit in front of all the lamps | a small light carried by the camera |
| Gold label turned peach | strong lamps on the letters | letters give their own light, base colour nearly black |
| Row of beads beside the heart | ringed airways of the lung model | `lungs` leaves the airways out |
| Cut nerves hung in the air | their far ends stopped at the opening | cords end under cloth or behind an organ |
| Clothes looked cheap | puffy sleeves, jagged pack | fitted sport clothes; stuffed, rounded packs with straps |

From the ant video:
- Captions sit at 0.77 of the height. Feet, drops and arrows must end above 0.73: check this on the first stills, and raise the picture with the lens (`up(c, v)` in `antsize.py`), which keeps the view.
- A flat surface at eye height directly behind a falling or flying person reads as "lying on it" (the chair seat in the ant video). Keep that line empty.
- A photo scan used far closer than its size shows square blocks in relief and shine: keep the scan for colour only (relief .012, cubic filter) and add fine noise.
- A captured floor can slope: `plant` in `antsize.py` fits a line through the lowest shoe points instead of one lift.
- Water over a person ends under the chin only when the clothes are cut at the same height as the body (`coat`). Bubbles start above the head, never in front of the face.
- The room picture `lythwood_lounge` is very orange: take colour out (`light` in `antsize.py`) and show it darker than it lights.
- Captured feet hover or sink a little: `feet` in `antsize.py` puts each resting sole flat at height 0. Lay loose props down by their lowest point, not their centre.
- Water made of metaballs (`Blobs`) flashes dark with motion blur: switch blur off for the water.
- Shoe models can carry hidden socks that poke through the trousers, and insect models can carry their own mouthpart: look for hidden pieces before adding clothes or a straw.
- A thick outline on letters throws spikes at sharp corners: build it from shifted copies of the letter.
- Still open: a thick water coat over a person looks like ice, and it bends dark trousers into a round shape at the hand. Keep the hand away from the hips, or the coat thinner.

From the sleep video (`cinema/neversleep.py`):
- Labels: build the dark outline from 16 shifted copies of the letter (`tag`). A grown outline breaks the letter edges. Keep the label about 0.6 m from the camera and the lens at f 5.6 or higher, or the label is blurry.
- A light that travels and starts again must fade to zero before it jumps back; otherwise the frame check reports a flash.
- Small things flying at the camera (germs, blood cells, butterflies) need their own lanes: keep them outside the space of the main subject, check the distance in code, and give cells in one stream the same speed.
- A cell reads as a cell when it is see-through with a visible dark nucleus. An opaque white blob reads as cream.
- Legs looked orange although the skin was right: light bounced off the wooden floor. A weak cool lamp at knee height fixes it. Measure the skin colour before changing it.
- A face and an object beside it (clock) in one picture: use a long lens from far away, not a wide lens close by.
- Lower lashes can look like white teeth in a close-up: leave them out.
- A line for a falling cord, strap or wire must not cross the face: check its path in all frames, or use another part of the motion capture.
- Repair a finished render with `"parts"` in ranges of 6 frames plus `"runs":[first run]`: only the changed shots are rendered again.

## Look settings (one place: `cinema/lib.py`)
Cycles, AgX with medium-high contrast, light bloom, a trace of lens fringe, soft vignette, fine grain and one mild colour lift for the whole video (`grade` in `edit.py`), never a different grade per shot. Captions: Montserrat bold white, 1 to 3 words, below the middle. Voice loudest (about -15 LUFS), recorded CC0 effects only, no music.

## Checks before a full render
| Check | How |
|---|---|
| Code runs, nothing missing | each shot builds locally with stand-in assets, then `still` (3 frames) in the cloud |
| Feet on the ground | `Person.ground` prints the lowest shoe point over a stride |
| Movement | `every4` frames of a shot, looked at as a strip |
| Missing pictures | `render.py` stops when a texture is not found |
| Facts, narration, credits | `video/gate.py pre <name>` before the full render |
| Black, frozen or flashing frames, missing frames | `video/<name>/edit.py` on every frame, in the cloud job `cut`; look at each reported frame, a sign or car passing the lens is reported too |
| Clipping, floating, cut-off labels, dull shots | looked at by eye on a contact sheet of the whole video, next to the last video |

A shot that fails is fixed and rendered again. Quality is never lowered to save time.

## Subjects: what to build from
| Subject | Set and method |
|---|---|
| People, sport, daily life | `Person` + captured motion, `flutter` for wind, `aim` for held poses such as skydiving |
| Human body | anatomical models skinned to our bones (`muscle.py`), same motion, same place as the living person |
| Inside the body | `body.py`: beating `Heart`, ribs, lungs, brain, `cords` (nerve signal), `Window` (see-through chest or whole glass body on any posed person), blood cells, artery, cell net |
| Bedroom, hospital, operation | `heart.py`: `bedroom`, `h10` (bed, monitor), `h9` (surgical cloth, scissors); cloth from `drape.py` |
| Vehicles, crashes, braking | `cars.py` prepares a car once; `brake`, `Puffs`, `skids`, `debris` |
| Roads, tracks, fields, sky | `world.highway`, `world.track`, `meadow`, `fields`; every set takes a seed so two videos never match |
| Air, force, invisible things | `airflow`, `arrow`, `Tag` |
| Animals | rigged animal models with their own captured or keyed gaits: **not built in this engine yet** |
| Tiny people, giant food and drops of water | `antsize.py`: world enlarged 350 times, `table`, `mug`, `bean`, scanned `ant` and `butterfly`, `sitting` drops, `Blobs` (water that stretches), `coat` (water skin on a person), whole kitchen from the ceiling |
| Space, planets, fire, sea | **not built in this engine yet** |

## Production
Everything heavy runs on free cloud machines, the final cut and its checks too (job `cut` in `cinema.yml`, since 30 December 2026);
the MacBook only edits code. How a video is made from topic to finished file: `cinema/ROUTINE.md`. Any machine can render any frame, so a failed part is simply run again.
Measured on the first video (980 frames, 864x1536, 32 samples, scaled up to 1080x1920): 154 seconds per frame on average, about 42 machine-hours,
about 4.5 hours of waiting. Second video (955 frames, same size, inside the body): about 86 machine-hours including all tests and repairs, of which about 66 for the first full render. Third video (1003 frames, tiny man on a table): about 55 machine-hours for the full render, the repair render of ten shots and the checks between them (first small stills not counted). Free machines are sometimes stopped by GitHub in the middle of a part; `gather.sh` lists what is missing. Models with a licence that needs a
name (CC BY) are credited in the video description: see `credits.py`.
