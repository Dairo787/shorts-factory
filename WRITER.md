# Daily writer guide: Dan Koe (Glow of Wealth) stories

This file is the brief for the daily cloud writer. Each run adds **2 new stories**. A push to `main` that adds a story folder makes GitHub Actions render it and attach the `.mp4` and caption to a GitHub Release. The workflow adds the owner's song and **posts it to YouTube automatically** (owner 2026-12-26), so only push a story you would publish unwatched.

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
- **Length:** no fixed length (owner 2026-12-20): the story decides, up to the 180 s Shorts ceiling. Let each story take the length its beats need: no padding, no cutting good beats.
- **Rotate the story shape** so the formula is not obvious. Shapes: two people with the same start and different choices; one figure against an obstacle; a system being built; a hard decision; an abstract idea made physical; consequences over time. Do not use the same shape twice in one run, or the shape of the previous run's stories (see `LOG.md`).
- **Original only.** Never copy another creator's concept, wording or beat order.

## Topics (from the Topic Intelligence queue, owner 2026-12-19)
Every story starts from a topic in the Glow of Wealth queue, `topics/dan-koe.json`. Do not invent topics outside it.
1. Reserve one: `python3 agents/topic_intel.py reserve dan-koe`. It prints the topic as JSON (id, title, idea, hook, subarea) and marks it `reserved`. Each story needs its own reserve.
2. Judge it against this brief before writing: wordless, instant clarity with everyday symbols, a clear beginning, development and ending, not a generic quote, not too close to a story already made (`LOG.md`, `night-parable/stories/`), and a story shape different from the other story in this run and from the previous run's shapes. You may sharpen the title, the idea and the headline; keep the core idea.
3. If it fails, reject it with the reason and reserve the next: `python3 agents/topic_intel.py set dan-koe <id> rejected "<why>"`. Reject at most 6 per run; if none fit, stop and say so in your report.
4. If a story built on a reserved topic fails its checks after 3 fix rounds, set the topic back with `python3 agents/topic_intel.py set dan-koe <id> unused "story failed checks: <why>"` and reserve another.
5. When the story passes and you are about to push: `python3 agents/topic_intel.py set dan-koe <id> in_production "story <slug>"`.
- Never make a topic the owner **dropped** (One Brick, 5 AM, The Seed) or one already made (`LOG.md`, `night-parable/stories/`), even if the queue offers it: reject it.
- Never edit `topics/dan-koe.json` or `topics/activity.jsonl` by hand; only through `agents/topic_intel.py`. Never run `replenish` (that is the daily topics workflow).

## Song (owner 2026-12-26): `night-parable/stories/<slug>/song.txt`
One line with one of these ids. Pick the one that fits the story best; the two stories of a run get different songs.
- `discipline`: loud phonk. **Only** when the figure builds discipline by doing something physical (example: climbing a ladder higher, with lessons on the way). Never for writing or paperwork.
- `two-faced` (has a beat drop, see below), `solitude` (has a beat drop, see below), `solace` (slowed, starts quiet and builds), `good-man` (a good man with a broken heart), `insonamia`, `ominous`, `luki`, `wealth`.
The song replaces the sound effects. Commit `song.txt` with the story folder.

**A song is never looped** (owner 2027-01-02). Song lengths in seconds: `solitude` 79, `insonamia` 63, `wealth` 40, `discipline` 45, `ominous` 47, `solace` 57, `luki` 61, `good-man` 67, `two-faced` 356 (counted from where it starts). Pick a song at least as long as the video. A video whose song is too short is not released; the owner gets an issue and finds a longer version.

**Solitude** (owner 2027-01-02): like Two Faced, add `drop: S`, but S must be 3 to 7.5 s (its intro is quiet, so a later drop is refused and another song is used).

**Two Faced** (owner 2026-12-26): use it when the story has a clear turn where the figure gets serious: starts working, or does something that signals success. Add a second line `drop: S`, the second of that exact moment, read from your `timeline.js`. The beat drop lands there. Waiting is fine, the drop follows the story: any time from 3 s up to 25 s at most (owner 2026-12-26), and at least 4 s before the end. Build the story so the turn happens by then.

## Check before pushing (mandatory)
1. Setup: `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install`. Use Google Chrome if present (`export CHROME_PATH=$(which google-chrome || which chromium || which chromium-browser)`), otherwise `npx playwright install chromium` and leave `CHROME_PATH` unset. Install `ffmpeg` if it is missing.
2. Stills: `node render2d.mjs night-parable out/st-<slug> 0 30 --at 1,4,7,...` with 10 to 14 times spread over the whole story, plus `--page "index.html?s=<slug>"`. It exits with an error on any page error: fix it.
3. **Look at every still** (open the `.jpg` files). Fix: text outside the 1080x1920 frame or cut off, overlapping text or tags, empty or black frames, figures floating above the ground, props that do not read as what they are. Keep text inside x 65 to 1015 and y 150 to 1500.
4. Full test: `./make.sh dan-koe <slug>`. It must print `done ... s, peak max_volume: ...`. The length must be under 180 s (the Shorts ceiling) and the peak below 0 dB.
5. Up to 3 fix rounds per story. If a story still fails, delete its folder and make a different one. If you cannot get 2 good stories, push the ones that pass and say so in `LOG.md`.

## Push
- Add one line per story to `LOG.md`: date, slug, title, story shape, length, and in Notes the topic id (e.g. `topic dan-koe-0007`) plus anything the owner should know.
- Commit only the new story folders, `LOG.md`, `topics/dan-koe.json` and `topics/activity.jsonl` (never `out/` or `node_modules/`), with a message naming the stories. Run `git pull --rebase` and then push to `main`. The push starts the render.
- Never post, upload or schedule anything on any social platform. Never use paid services. Never write secrets into the repo.
