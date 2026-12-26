# Weekly maintenance report, 2026-12-26 06:02 UTC

**All clean and healthy.**

## Good to know

- **25 finished videos on live channels are not on YouTube** (System Inspector). Often on purpose (test or replaced versions). Nothing is posted or removed by maintenance.
  - WireFocus: WireFocus · Of the two apartments on your list, one rents for $150 less.
  - Glow of Wealth: Glow of Wealth · The Desk That Pays
  - Glow of Wealth: Glow of Wealth · Past the Glass
  - WireFocus: WireFocus · Every few weeks you open one note, change one word, and close it again.
  - Glow of Wealth: Glow of Wealth · The Lighter Bag
  - Glow of Wealth: Glow of Wealth · Pay It While It's Small
  - InfoMotion Daily: InfoMotion Daily · Why a New York Tower's Midday Shadow Outgrows It Five Months a Year
  - WireFocus: WireFocus · Eleven tabs open, and the one that matters is buried behind a shoe sale.
  - Glow of Wealth: Glow of Wealth · Free for Now
  - WireFocus: WireFocus · Your gym bag has been sitting by the front door since Sunday.
  - Glow of Wealth: Glow of Wealth · The Loop
  - Glow of Wealth: Glow of Wealth · Not Ready Yet
  - StickFolkFacts: StickFolkFacts · A traffic jam can appear from nothing but tiny slowdowns.
  - WireFocus: WireFocus · Ten years of investing beat thirty. Here's why your twenties matter more than your bank b…
  - WireFocus: WireFocus · The alarm you set for your goal keeps losing to the same ten minutes.
  - Cubic Curious: Cubic Curious · How does a train climb the steepest cog railway in the world without its gear popping out?
  - Cubic Curious: Cubic Curious · Hoover Dam had a heat problem, and the fix was hidden inside every block.
  - Cubic Curious: Cubic Curious · How does a tower crane get taller than the building it is building?
  - Poly Jitter: Poly Jitter · In old clay letters, the last king of Ur complains that the man he sent to buy grain char…
  - Poly Jitter: Poly Jitter · Later writers said fiery dragons flew over northern England in 793, just before Viking ra…
  - Poly Jitter: Poly Jitter · A farmer shot a pig in 1859, and two empires nearly went to war over it.
  - Poly Jitter: Poly Jitter · Cleopatra's brother had locked her out of her own capital, so she found another way in to…
  - Glow of Wealth: Glow of Wealth · The Umbrella
  - Glow of Wealth: Glow of Wealth · The Bill Comes Twice
  - Glow of Wealth: Glow of Wealth · Priced in Hours
- **10 files exist more than once (3.0 MB extra)** (File Organizer). Kept: every video keeps its own copy so it can be re-rendered on its own.
  - bloxtown-engine/engine/vendor/three.module.js = low-poly/engine/vendor/three.module.js = minecraft/engine/vendor/three.module.js
  - bloxtown-engine/engine/fonts/Poppins-Bold.ttf = stick-figure/engine/fonts/Poppins-Bold.ttf
  - kurzgesagt/engine/vendor/gsap.min.js = motion-graphics/engine/vendor/gsap.min.js
  - glow-figure/fonts/inter-700-normal.woff2 = low-poly/engine/fonts/inter-700-normal.woff2 = motion-graphics/engine/fonts/inter-700-normal.woff2 = night-parable/fonts/inter-700-normal.woff2
  - glow-figure/fonts/inter-tight-latin-800-normal.woff2 = motion-graphics/engine/fonts/inter-tight-latin-800-normal.woff2 = night-parable/fonts/inter-tight-latin-800-normal.woff2
  - glow-figure/fonts/inter-600-normal.woff2 = motion-graphics/engine/fonts/inter-600-normal.woff2
  - maintenance/reports/2026-12-26-monthly.md = maintenance/reports/latest.md
  - glow-figure/fonts/OFL-inter.txt = low-poly/engine/fonts/OFL-inter.txt = motion-graphics/engine/fonts/OFL-inter.txt = night-parable/fonts/OFL-inter.txt
  - glow-figure/fonts/OFL-intertight.txt = motion-graphics/engine/fonts/OFL-intertight.txt = night-parable/fonts/OFL-intertight.txt
  - bloxtown-engine/engine/fonts/OFL-poppins.txt = kurzgesagt/engine/fonts/OFL-poppins.txt = stick-figure/engine/fonts/OFL-poppins.txt
- **28 topics still say "in production" although their video is posted** (Database Caretaker)
  - Explainer Atlas: 4
  - Poly Jitter: 6
  - Cubic Curious: 6
  - WireFocus: 2
  - InfoMotion Daily: 5
  - StickFolkFacts: 5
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
  - topics/briefs/SOURCES.md mentions roblox-town/TOOLS.md
  - topics/briefs/SOURCES.md mentions channels/stickfolkfacts/channel.json
  - topics/briefs/SOURCES.md mentions ai-town/shared/styles.json
  - topics/briefs/SOURCES.md mentions channels/poly-jitter/CONTENT-STRATEGY.md
  - topics/briefs/SOURCES.md mentions channels/explainer-atlas/CONTENT-STRATEGY.md
  - topics/briefs/SOURCES.md mentions channels/poly-jitter/channel.json
  - topics/briefs/SOURCES.md mentions scripts/batch-2026-12-15-topics.md
  - topics/briefs/SOURCES.md mentions channels/explainer-atlas/channel.json
  - topics/briefs/SOURCES.md mentions deliveries/ready-to-post/ready.json
  - topics/briefs/SOURCES.md mentions channels/stickfolkfacts/CONTENT-STRATEGY.md
  - writing-standard/STANDARD.md mentions research/gate-c-calibration-2026-12-05.md
  - writing-standard/STANDARD.md mentions tools/spec_qc.py
  - writing-standard/STANDARD.md mentions ../.claude/skills/shortform-script/SKILL.md
  - writing-standard/STANDARD.md mentions research/gate-c-calibration-2026-12-06.md
  - writing-standard/STANDARD.md mentions research/zack-d-films-study.md
  - writing-standard/captions.md mentions ../animation-style-tests/REPO-INSPECTION.md
  - writing-standard/creative-review.md mentions research/gate-c-calibration-2026-12-05.md
  - writing-standard/creative-review.md mentions research/gate-c-calibration-2026-12-06.md
  - writing-standard/hooks.md mentions research/gate-c-calibration-2026-12-06.md
  - writing-standard/hooks.md mentions research/zack-d-films-study.md
  - writing-standard/knowledge-base.md mentions research/gate-c-calibration-2026-12-05.md
  - writing-standard/knowledge-base.md mentions research/gate-c-calibration-2026-12-06.md
  - writing-standard/narration.md mentions ../voiceover-lab/research/style-profiles.md
  - writing-standard/narration.md mentions research/zack-d-films-study.md
  - writing-standard/qc-scorecard.md mentions research/gate-c-calibration-2026-12-06.md
  - writing-standard/structures.md mentions research/zack-d-films-study.md
  - writing-standard/styles/README.md mentions tools/stickfig_breaks.py
  - writing-standard/styles/README.md mentions tools/spec_qc.py

## Fine

- **No open production failures** (System Inspector). 73 runs in the last 36 hours, 6 failed, 6 of those have a later good run of the same workflow
- **All timers fired on time** (System Inspector)
- **No abandoned topics** (System Inspector)
- **All data files can be read** (System Inspector)
- **Build caches use 4.5 of 10 GB** (Digital Janitor). Nothing old enough to remove.
- **No junk files** (Digital Janitor)
- **8 temporary run files, 417 MB** (Digital Janitor). Each has an expiry date and is removed by GitHub.
- **Storage: project 370 MB, 101 finished videos 1.89 GB** (File Organizer). All free on GitHub. Since 2026-12-26: project +0 MB, videos +0.03 GB.
- **Every video folder is complete and named by the rules** (File Organizer)
- **Publishing log has no double posts** (Database Caretaker)
- **446 topics checked, no mistakes** (Database Caretaker)
- **Every result record belongs to a posted video** (Database Caretaker)
- **Every script can be read by its language** (Code Maintainer)
- **No unused scripts** (Code Maintainer). Possibly run by hand or by a cloud writer. Nothing is removed without the owner.
- **Documents agree with the channel settings** (Code Maintainer)
- **Records backup made and restored in a test: 88 files, 446 topics** (Backup and Recovery Agent). Topics, publishing log, results, captions, channel settings, workflows.

## What was done

- records-2026-12-26.tar.gz saved (0.3 MB). Why: Recovery point. Undo: gh run download 51906486660 -n maintenance-backup-weekly  (kept 90 days)

## Waiting for the owner

- `80819842` Mark 4 posted Explainer Atlas topics as published. Their videos are on YouTube, but the queue still says "in production". Risk: Low: only the status changes, the history stays.
- `a9f71f22` Mark 5 posted Poly Jitter topics as published. Their videos are on YouTube, but the queue still says "in production". Risk: Low: only the status changes, the history stays.
- `ed096de8` Mark 6 posted Cubic Curious topics as published. Their videos are on YouTube, but the queue still says "in production". Risk: Low: only the status changes, the history stays.
- `5a9a1cab` Mark 2 posted WireFocus topics as published. Their videos are on YouTube, but the queue still says "in production". Risk: Low: only the status changes, the history stays.
- `41b1fa97` Mark 5 posted InfoMotion Daily topics as published. Their videos are on YouTube, but the queue still says "in production". Risk: Low: only the status changes, the history stays.
- `2ddd2286` Mark 5 posted StickFolkFacts topics as published. Their videos are on YouTube, but the queue still says "in production". Risk: Low: only the status changes, the history stays.
- `0d1c712f` Mark 6 posted Poly Jitter topics as published. Their videos are on YouTube, but the queue still says "in production". Risk: Low: only the status changes, the history stays.

Approve or decline: Actions, maintenance, Run workflow (or the Maintenance building in AI Town).
