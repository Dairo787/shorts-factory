# Daily writer guide: Dan Koe (Glow of Wealth) stories

This file is the brief for the daily cloud writer. Each run adds **2 new stories**. A push to `main` that adds a story folder makes GitHub Actions render it and attach the `.mp4` and caption to a GitHub Release. The owner downloads it on the phone, adds the sound and posts it by hand. **Nothing is ever posted automatically.**

## What a story is
- A folder `night-parable/stories/<slug>/` (lower-case words joined by hyphens) with three files:
  - `timeline.js`: the data (exports `FPS = 30`, `DUR`, the shots, the characters, the text times, and `sfxEvents()`).
  - `story.js`: the drawing (exports `init()` and `drawFrame(g, t)`), built on `../../lib/night.js` and `../../engine.js`.
  - `caption.txt`: line 1 the title, line 2 one short caption sentence for the post.
- Study at least two existing stories before writing (`the-weight`, `two-jars`, `the-ladder` are good models) and read `lib/night.js` in full. Reuse its helpers. **Do not edit `lib/`, `engine.js`, `main.js`, `index.html`, `sfx.mjs`, `render2d.mjs`, `make.sh` or `.github/`**: the older stories depend on them. If a helper is missing, draw it inside your own `story.js`.

## The style (owner-approved, ADR-027 and ADR-028)
- **Wordless.** No narration. The owner adds music when posting. On-screen text only: a short headline in white caps with **one key word in gold** (`GOLD` from `lib/night.js`), plus small white pill name tags and counters (DAY 1, money, time).
- **Look:** dark, warm, lamp-lit night sets (brick walls, street lamps, windows, rooms with a pendant lamp, dusk city skyline). Faceless black stick figures with a warm rim light. Volumetric light cones, soft bloom, grain and vignette, as in the existing stories.
- **Money glows:** savings, assets and good choices are warm gold light. Debt, waste and bad habits are cold shadow or red.
- **Themes:** money, discipline, ambition, focus, business, habits. Everyday parables a viewer recognises.
- **Instant clarity:** the viewer must understand each shot in about 1 second. Use everyday symbols (jars, coins, boxes, doors, ladders, phones, clocks, piggy banks). Never abstract shapes that need explaining.
- **Length:** 25 to 45 seconds. The story decides.
- **Rotate the story shape** so the formula is not obvious. Shapes: two people with the same start and different choices; one figure against an obstacle; a system being built; a hard decision; an abstract idea made physical; consequences over time. Do not use the same shape twice in one run, or the shape of the previous run's stories (see `LOG.md`).
- **Original only.** Never copy another creator's concept, wording or beat order.

## Topics
- Already made (never repeat): Lights On, The Signs, Two Jars, The Ladder, Busy, Other Windows, The Door, The Empty Chair, The Machine, The Weight, plus everything in `LOG.md`.
- The owner **dropped** One Brick, 5 AM and The Seed: do not make them.
- Free ideas you may use: The Raise, Priced in Hours, The Umbrella, Two Snowballs, The Group Dinner. Invent new ones as well, following the rules above.

## Check before pushing (mandatory)
1. Setup: `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install`. Use Google Chrome if present (`export CHROME_PATH=$(which google-chrome || which chromium || which chromium-browser)`), otherwise `npx playwright install chromium` and leave `CHROME_PATH` unset. Install `ffmpeg` if it is missing.
2. Stills: `node render2d.mjs night-parable out/st-<slug> 0 30 --at 1,4,7,...` with 10 to 14 times spread over the whole story, plus `--page "index.html?s=<slug>"`. It exits with an error on any page error: fix it.
3. **Look at every still** (open the `.jpg` files). Fix: text outside the 1080x1920 frame or cut off, overlapping text or tags, empty or black frames, figures floating above the ground, props that do not read as what they are. Keep text inside x 65 to 1015 and y 150 to 1500.
4. Full test: `./make.sh dan-koe <slug>`. It must print `done ... s, peak max_volume: ...`. The length must be 25 to 45 s and the peak below 0 dB.
5. Up to 3 fix rounds per story. If a story still fails, delete its folder and make a different one. If you cannot get 2 good stories, push the ones that pass and say so in `LOG.md`.

## Push
- Add one line per story to `LOG.md`: date, slug, title, story shape, length, and anything the owner should know.
- Commit only the new story folders and `LOG.md` (never `out/` or `node_modules/`), with a message naming the stories, and push to `main`. The push starts the render.
- Never post, upload or schedule anything on any social platform. Never use paid services. Never write secrets into the repo.
