# Weekly maintenance report, 2026-12-27 17:06 UTC

**1 things need attention.**

## Needs attention

- **5 failed production runs still need attention** (System Inspector). 202 runs in the last 36 hours, 63 failed, 58 of those have a later good run of the same workflow
  - bloxtown-daily: BloxTown: Fined Every Time You Gossip (gossip-fine) (2026-12-27 12:17 UTC, run 52107225517)
  - bloxtown-daily: BloxTown daily: failed day (cold read unclear on both topics) (2026-12-27 06:17 UTC, run 52067791831)
  - bloxtown-daily: BloxTown daily: embarrass-memory (Nobody Forgets Your Worst Moment) (2026-12-27 00:30 UTC, run 52031749293)
  - bloxtown-daily: BloxTown daily: failed day (cold read unclear on two topics) (2026-12-26 18:14 UTC, run 51988195238)
  - bloxtown-daily: bloxtown-daily (2026-12-26 13:54 UTC, run 51957282273)

## Look at this

- **1 documents contradict the channel settings** (Code Maintainer)
  - bloxtown-engine/README.md: says BloxTown is not posting, but it is live

## Good to know

- **14 finished videos on live channels are not on YouTube** (System Inspector). Often on purpose (test or replaced versions). Nothing is posted or removed by maintenance.
  - BloxTown: BloxTown · In this town, the school fire alarm only rings for strangers.
  - BloxTown: BloxTown · In this town, the fountain gives back your last goodbye.
  - BloxTown: BloxTown · In this town, every birthday gives you one extra shadow. So why does the mayor have none?
  - InfoMotion Daily: InfoMotion Daily · Why a New York Tower's Midday Shadow Outgrows It Five Months a Year
  - BloxTown: BloxTown · In this town, a broken promise turns your hair green. The principal had the most to hide.
  - BloxTown: BloxTown · In this town, every laugh lifts you off the ground. So who would you make laugh first?
  - StickFolkFacts: StickFolkFacts · A traffic jam can appear from nothing but tiny slowdowns.
  - Cubic Curious: Cubic Curious · How does a train climb the steepest cog railway in the world without its gear popping out?
  - Cubic Curious: Cubic Curious · Hoover Dam had a heat problem, and the fix was hidden inside every block.
  - Cubic Curious: Cubic Curious · How does a tower crane get taller than the building it is building?
  - Poly Jitter: Poly Jitter · In old clay letters, the last king of Ur complains that the man he sent to buy grain char…
  - Poly Jitter: Poly Jitter · Later writers said fiery dragons flew over northern England in 793, just before Viking ra…
  - Poly Jitter: Poly Jitter · A farmer shot a pig in 1859, and two empires nearly went to war over it.
  - Poly Jitter: Poly Jitter · Cleopatra's brother had locked her out of her own capital, so she found another way in to…
- **9 files exist more than once (3.0 MB extra)** (File Organizer). Kept: every video keeps its own copy so it can be re-rendered on its own.
  - bloxtown-engine/engine/vendor/three.module.js = low-poly/engine/vendor/three.module.js = minecraft/engine/vendor/three.module.js
  - bloxtown-engine/engine/fonts/Poppins-Bold.ttf = stick-figure/engine/fonts/Poppins-Bold.ttf
  - kurzgesagt/engine/vendor/gsap.min.js = motion-graphics/engine/vendor/gsap.min.js
  - glow-figure/fonts/inter-700-normal.woff2 = low-poly/engine/fonts/inter-700-normal.woff2 = motion-graphics/engine/fonts/inter-700-normal.woff2 = night-parable/fonts/inter-700-normal.woff2
  - glow-figure/fonts/inter-tight-latin-800-normal.woff2 = motion-graphics/engine/fonts/inter-tight-latin-800-normal.woff2 = night-parable/fonts/inter-tight-latin-800-normal.woff2
  - glow-figure/fonts/inter-600-normal.woff2 = motion-graphics/engine/fonts/inter-600-normal.woff2
  - glow-figure/fonts/OFL-inter.txt = low-poly/engine/fonts/OFL-inter.txt = motion-graphics/engine/fonts/OFL-inter.txt = night-parable/fonts/OFL-inter.txt
  - glow-figure/fonts/OFL-intertight.txt = motion-graphics/engine/fonts/OFL-intertight.txt = night-parable/fonts/OFL-intertight.txt
  - bloxtown-engine/engine/fonts/OFL-poppins.txt = kurzgesagt/engine/fonts/OFL-poppins.txt = stick-figure/engine/fonts/OFL-poppins.txt
- **26 topics still say "in production" although their video is posted** (Database Caretaker)
  - Explainer Atlas: 3
  - Poly Jitter: 3
  - Cubic Curious: 4
  - WireFocus: 3
  - InfoMotion Daily: 4
  - BloxTown: 6
  - StickFolkFacts: 3
- **10 posted videos have no file on the Releases page** (Database Caretaker)
  - dan-koe: busy
  - dan-koe: the-signs
  - dan-koe: two-jars
  - dan-koe: the-ladder
  - dan-koe: the-door
  - dan-koe: the-empty-chair
  - dan-koe: the-machine
  - dan-koe: other-windows
  - dan-koe: lights-on
  - minimalistic-graphics: two-neighbours
- **5 pairs of scripts are nearly the same** (Code Maintainer). Technical debt: a fix in one is easily forgotten in the other.
  - bloxtown-engine/engine/render.mjs and low-poly/engine/render.mjs
  - bloxtown-engine/engine/render.mjs and minecraft/engine/render.mjs
  - kurzgesagt/engine/render.mjs and low-poly/engine/render.mjs
  - kurzgesagt/engine/render.mjs and minecraft/engine/render.mjs
  - low-poly/engine/render.mjs and minecraft/engine/render.mjs
- **5 files carry a to-do note** (Code Maintainer)
  - bloxtown-engine/engine/vendor/three.module.js: 25
  - low-poly/engine/vendor/three.module.js: 25
  - minecraft/engine/vendor/three.module.js: 25
  - night-parable/stories/the-desk-that-pays/story.js: 7
  - night-parable/stories/the-desk-that-pays/timeline.js: 2
- **7 building blocks have a newer version or are unused** (Code Maintainer). Updates can break rendering, so they need a test render and the owner.
  - playwright 1.49.1, newest is 1.66.1 (package.json)
  - actions/cache v4, newest is v6
  - actions/checkout v4, newest is v7
  - actions/download-artifact v4, newest is v8
  - actions/setup-node v4, newest is v7
  - actions/setup-python v5, newest is v7
  - actions/upload-artifact v4, newest is v7
- **30 places in the documents name a file that is not in this project** (Code Maintainer). Some of these files exist only on the owner's computer.
  - bloxtown-engine/README.md mentions narration/heard.json
  - stick-figure/README.md mentions work/scenes.json
  - topics/briefs/SOURCES.md mentions channels/explainer-atlas/channel.json
  - topics/briefs/SOURCES.md mentions channels/stickfolkfacts/CONTENT-STRATEGY.md
  - topics/briefs/SOURCES.md mentions channels/explainer-atlas/CONTENT-STRATEGY.md
  - topics/briefs/SOURCES.md mentions roblox-town/TOOLS.md
  - topics/briefs/SOURCES.md mentions channels/stickfolkfacts/channel.json
  - topics/briefs/SOURCES.md mentions channels/poly-jitter/channel.json
  - topics/briefs/SOURCES.md mentions deliveries/ready-to-post/ready.json
  - topics/briefs/SOURCES.md mentions channels/poly-jitter/CONTENT-STRATEGY.md
  - topics/briefs/SOURCES.md mentions scripts/batch-2026-12-15-topics.md
  - topics/briefs/SOURCES.md mentions ai-town/shared/styles.json
  - writing-standard/STANDARD.md mentions research/gate-c-calibration-2026-12-05.md
  - writing-standard/STANDARD.md mentions research/gate-c-calibration-2026-12-06.md
  - writing-standard/STANDARD.md mentions ../.claude/skills/shortform-script/SKILL.md
  - writing-standard/STANDARD.md mentions tools/spec_qc.py
  - writing-standard/STANDARD.md mentions research/zack-d-films-study.md
  - writing-standard/captions.md mentions ../animation-style-tests/REPO-INSPECTION.md
  - writing-standard/creative-review.md mentions research/gate-c-calibration-2026-12-05.md
  - writing-standard/creative-review.md mentions research/gate-c-calibration-2026-12-06.md
  - writing-standard/hooks.md mentions research/zack-d-films-study.md
  - writing-standard/hooks.md mentions research/gate-c-calibration-2026-12-06.md
  - writing-standard/knowledge-base.md mentions research/gate-c-calibration-2026-12-05.md
  - writing-standard/knowledge-base.md mentions research/gate-c-calibration-2026-12-06.md
  - writing-standard/narration.md mentions research/zack-d-films-study.md
  - writing-standard/narration.md mentions ../voiceover-lab/research/style-profiles.md
  - writing-standard/qc-scorecard.md mentions research/gate-c-calibration-2026-12-06.md
  - writing-standard/structures.md mentions research/zack-d-films-study.md
  - writing-standard/styles/README.md mentions tools/stickfig_breaks.py
  - writing-standard/styles/README.md mentions tools/spec_qc.py

## Fine

- **All timers fired on time** (System Inspector)
- **No abandoned topics** (System Inspector)
- **All data files can be read** (System Inspector)
- **Build caches use 4.5 of 10 GB** (Digital Janitor). Nothing old enough to remove.
- **No junk files** (Digital Janitor)
- **13 temporary run files, 458 MB** (Digital Janitor). Each has an expiry date and is removed by GitHub.
- **Storage: project 671 MB, 150 finished videos 2.77 GB** (File Organizer). All free on GitHub. Since 2026-12-26: project +301 MB, videos +0.91 GB.
- **Every video folder is complete and named by the rules** (File Organizer)
- **Publishing log has no double posts** (Database Caretaker)
- **480 topics checked, no mistakes** (Database Caretaker)
- **Every result record belongs to a posted video** (Database Caretaker)
- **Every script can be read by its language** (Code Maintainer)
- **No unused scripts** (Code Maintainer). Possibly run by hand or by a cloud writer. Nothing is removed without the owner.
- **Records backup made and restored in a test: 90 files, 480 topics** (Backup and Recovery Agent). Topics, publishing log, results, captions, channel settings, workflows.

## What was done

- records-2026-12-27.tar.gz saved (0.3 MB). Why: Recovery point. Undo: gh run download 52142184010 -n maintenance-backup-weekly  (kept 90 days)

## Waiting for the owner

- `c5addae5` Mark 3 posted Poly Jitter topics as published. Their videos are on YouTube, but the queue still says "in production". Risk: Low: only the status changes, the history stays.
- `b98fb888` Mark 3 posted WireFocus topics as published. Their videos are on YouTube, but the queue still says "in production". Risk: Low: only the status changes, the history stays.
- `93358409` Mark 6 posted BloxTown topics as published. Their videos are on YouTube, but the queue still says "in production". Risk: Low: only the status changes, the history stays.
- `f85f070a` Mark 3 posted Explainer Atlas topics as published. Their videos are on YouTube, but the queue still says "in production". Risk: Low: only the status changes, the history stays.
- `86f37095` Mark 4 posted Cubic Curious topics as published. Their videos are on YouTube, but the queue still says "in production". Risk: Low: only the status changes, the history stays.
- `e7f10a2c` Mark 4 posted InfoMotion Daily topics as published. Their videos are on YouTube, but the queue still says "in production". Risk: Low: only the status changes, the history stays.
- `0b9645d8` Mark 3 posted StickFolkFacts topics as published. Their videos are on YouTube, but the queue still says "in production". Risk: Low: only the status changes, the history stays.

Approve or decline: Actions, maintenance, Run workflow (or the Maintenance building in AI Town).
