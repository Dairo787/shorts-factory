# Monthly maintenance report, 2027-01-01 19:02 UTC

**1 things need attention.**

## Needs attention

- **22 failed production runs still need attention** (System Inspector). 110 runs in the last 36 hours, 24 failed, 2 of those have a later good run of the same workflow
  - bloxtown-daily: BloxTown failed day: topic queue empty (2027-01-01 18:08 UTC, run 53178182556)
  - ambience: Ambience test: rehearse the 1 hour and 5 hour files

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>: ambience: Ambience test: rehearse the 1 hour and 5 hour files

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com> (2027-01-01 16:17 UTC, run 53164716198)
  - ambience: Ambience test: open window view, cat, coals, clip/loop/film steps

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>: ambience: Ambience test: open window view, cat, coals, clip/loop/film steps

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com> (2027-01-01 15:29 UTC, run 53158973408)
  - render-kurzgesagt: Explainer Atlas: Why Do Some Rocks Float? (rocks-that-float, topic ku… (2027-01-01 15:25 UTC, run 53158499845)
  - ambience: Ambience test: room with moving parts, first music

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>: ambience: Ambience test: room with moving parts, first music

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com> (2027-01-01 15:17 UTC, run 53157526834)
  - ambience: Ambience test: first look at the listening room

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>: ambience: Ambience test: first look at the listening room

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com> (2027-01-01 15:12 UTC, run 53156932232)
  - bloxtown-daily: BloxTown failed day: topic queue empty (2027-01-01 12:08 UTC, run 53136317242)
  - render-minecraft: Cubic Curious: Can a Train Climb a Track This Steep? (train-vs-steep-… (2027-01-01 11:17 UTC, run 53130866444)
  - render-low-poly: Poly Jitter: The Circle Around The King (the-circle-around-the-king, … (2027-01-01 10:52 UTC, run 53128218533)
  - render-kurzgesagt: Explainer Atlas: How Much of the Universe Can We See? (observable-uni… (2027-01-01 10:21 UTC, run 53124907718)
  - render-minecraft: Cubic Curious: How Many Pillars Can We Pull Out? (pull-out-the-pillar… (2027-01-01 06:16 UTC, run 53099406581)
  - bloxtown-daily: BloxTown: failed day (empty topic queue) (2027-01-01 06:08 UTC, run 53098584162)
  - render-low-poly: Poly Jitter: The Hill Rome Cursed (the-hill-rome-cursed, topic low-po… (2027-01-01 05:50 UTC, run 53096793870)
  - render-kurzgesagt: Explainer Atlas: How Far Can a Blue Whale's Call Travel? (whale-call-… (2027-01-01 05:28 UTC, run 53094544589)
  - bloxtown-daily: BloxTown: failed day (empty topic queue) (2027-01-01 00:08 UTC, run 53059939947)
  - cinema: never-sleep: scenes, first stills: cinema: never-sleep: scenes, first stills (2026-12-31 23:53 UTC, run 53058271437)
  - bloxtown-daily: BloxTown: The Gate That Trades People (one-gate, topic roblox-in-this… (2026-12-31 18:27 UTC, run 53016910842)
  - render-kurzgesagt: Explainer Atlas: Why Isn't Mount Everest Even Taller? (everest-height… (2026-12-31 15:19 UTC, run 52989410541)
  - bloxtown-daily: BloxTown: My Best Friend Spent My Money (friend-money, topic roblox-i… (2026-12-31 12:23 UTC, run 52963952683)
  - render-minecraft: Cubic Curious: How Deep Can a Block Tunnel Go? (tunnel-dug-too-deep) (2026-12-31 11:19 UTC, run 52955216891)
  - render-low-poly: Poly Jitter: The Letter From Ugarit (the-letter-from-ugarit, topic lo… (2026-12-31 11:00 UTC, run 52952474679)
  - render-kurzgesagt: Explainer Atlas: How Many Bacteria Live on Your Skin? (skin-bacteria-… (2026-12-31 10:20 UTC, run 52946965449)

## Look at this

- **1 documents contradict the channel settings** (Code Maintainer)
  - bloxtown-engine/README.md: says BloxTown is not posting, but it is live

## Good to know

- **6 finished videos on live channels are not on YouTube** (System Inspector). Often on purpose (test or replaced versions). Nothing is posted or removed by maintenance.
  - Explainer Atlas: Explainer Atlas · Your shout barely gets into the sea. So how far can a blue whale's call travel?
  - Explainer Atlas: Explainer Atlas · Your skin is crowded with bacteria, unevenly, and partly out of sight. How many, and is t…
  - Explainer Atlas: Explainer Atlas · Everest is still being pushed upward. So why isn't it far taller?
  - Explainer Atlas: Explainer Atlas · What would Earth look like with rings like Saturn's, and could it ever really happen?
  - Explainer Atlas: Explainer Atlas · An octopus carries most of its nerve cells far from its head, so where does its thinking…
  - StickFolkFacts: StickFolkFacts · A traffic jam can appear from nothing but tiny slowdowns.
- **5 workflows do not state their permissions** (System Inspector). They get the read-only default, which is safe.
  - ig-refresh.yml
  - inworld-check.yml
  - telegram-connect.yml
  - voice-audition-poly.yml
  - zernio-accounts.yml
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
- **Where the space goes** (File Organizer)
  - bloxtown-engine: 302 MB in the project
  - stick-figure: 275 MB in the project
  - wirefocus: 229 MB in the project
  - low-poly: 223 MB in the project
  - motion-graphics: 156 MB in the project
  - kurzgesagt: 118 MB in the project
  - minecraft: 103 MB in the project
  - night-parable: 1 MB in the project
  - low-poly: 985 MB of finished videos
  - minecraft: 955 MB of finished videos
  - roblox-in-this-town: 886 MB of finished videos
  - stick-figure: 658 MB of finished videos
  - zach-3d-films: 529 MB of finished videos
  - dan-koe: 465 MB of finished videos
  - minimalistic-graphics: 172 MB of finished videos
  - kurzgesagt: 155 MB of finished videos
  - motion-graphics: 90 MB of finished videos
- **89 topics still say "in production" although their video is posted** (Database Caretaker)
  - Explainer Atlas: 10
  - Poly Jitter: 12
  - Cubic Curious: 10
  - WireFocus: 12
  - InfoMotion Daily: 13
  - BloxTown: 14
  - StickFolkFacts: 18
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
- **5 scripts are not mentioned anywhere else** (Code Maintainer). Possibly run by hand or by a cloud writer. Nothing is removed without the owner.
  - bloxtown-engine/engine/preview.mjs
  - cinema/assetinfo.py
  - cinema/moctest.py
  - cinema/world.py
  - video/test_gate.py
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
  - topics/briefs/SOURCES.md mentions scripts/batch-2026-12-15-topics.md
  - topics/briefs/SOURCES.md mentions channels/stickfolkfacts/channel.json
  - topics/briefs/SOURCES.md mentions deliveries/ready-to-post/ready.json
  - topics/briefs/SOURCES.md mentions channels/explainer-atlas/channel.json
  - topics/briefs/SOURCES.md mentions channels/poly-jitter/channel.json
  - topics/briefs/SOURCES.md mentions channels/explainer-atlas/CONTENT-STRATEGY.md
  - topics/briefs/SOURCES.md mentions roblox-town/TOOLS.md
  - topics/briefs/SOURCES.md mentions ai-town/shared/styles.json
  - topics/briefs/SOURCES.md mentions channels/poly-jitter/CONTENT-STRATEGY.md
  - topics/briefs/SOURCES.md mentions channels/stickfolkfacts/CONTENT-STRATEGY.md
  - writing-standard/STANDARD.md mentions research/gate-c-calibration-2026-12-05.md
  - writing-standard/STANDARD.md mentions ../.claude/skills/shortform-script/SKILL.md
  - writing-standard/STANDARD.md mentions research/zack-d-films-study.md
  - writing-standard/STANDARD.md mentions tools/spec_qc.py
  - writing-standard/STANDARD.md mentions research/gate-c-calibration-2026-12-06.md
  - writing-standard/captions.md mentions ../animation-style-tests/REPO-INSPECTION.md
  - writing-standard/creative-review.md mentions research/gate-c-calibration-2026-12-06.md
  - writing-standard/creative-review.md mentions research/gate-c-calibration-2026-12-05.md
  - writing-standard/hooks.md mentions research/zack-d-films-study.md
  - writing-standard/hooks.md mentions research/gate-c-calibration-2026-12-06.md
  - writing-standard/knowledge-base.md mentions research/gate-c-calibration-2026-12-06.md
  - writing-standard/knowledge-base.md mentions research/gate-c-calibration-2026-12-05.md
  - writing-standard/narration.md mentions research/zack-d-films-study.md
  - writing-standard/narration.md mentions ../voiceover-lab/research/style-profiles.md
  - writing-standard/qc-scorecard.md mentions research/gate-c-calibration-2026-12-06.md
  - writing-standard/structures.md mentions research/zack-d-films-study.md
  - writing-standard/styles/README.md mentions tools/spec_qc.py
  - writing-standard/styles/README.md mentions tools/stickfig_breaks.py

## Fine

- **All timers fired on time** (System Inspector)
- **No abandoned topics** (System Inspector)
- **All data files can be read** (System Inspector)
- **No passwords or keys in the files** (System Inspector)
- **No workflow runs with secrets for strangers** (System Inspector)
- **Build caches use 9.4 of 10 GB** (Digital Janitor). Nothing old enough to remove.
- **No junk files** (Digital Janitor)
- **1958 temporary run files, 67880 MB** (Digital Janitor). Each has an expiry date and is removed by GitHub.
- **Storage: project 1194 MB, 254 finished videos 4.9 GB** (File Organizer). All free on GitHub. Since 2026-12-26: project +824 MB, videos +3.04 GB.
- **Every video folder is complete and named by the rules** (File Organizer)
- **Publishing log has no double posts** (Database Caretaker)
- **666 topics checked, no mistakes** (Database Caretaker)
- **Every result record belongs to a posted video** (Database Caretaker)
- **Every script can be read by its language** (Code Maintainer)
- **Records backup made and restored in a test: 93 files, 666 topics** (Backup and Recovery Agent). Topics, publishing log, results, captions, channel settings, workflows.
- **Full project backup made and rebuilt in a test: 1060 versions, 1201 MB** (Backup and Recovery Agent). The copy is identical and its own tools run.
- **3 of 254 finished videos downloaded as a test, all intact** (Backup and Recovery Agent)

## What was done

- records-2027-01-01.tar.gz saved (0.4 MB). Why: Recovery point. Undo: gh run download 53184502730 -n maintenance-backup-monthly  (kept 90 days)
- project-2027-01-01.bundle saved (1201.4 MB). Why: Recovery point. Undo: gh run download 53184502730 -n maintenance-backup-monthly  (kept 90 days)

## Waiting for the owner

- `ae12420e` Mark 10 posted Cubic Curious topics as published. Their videos are on YouTube, but the queue still says "in production". Risk: Low: only the status changes, the history stays.
- `ce724807` Mark 10 posted Explainer Atlas topics as published. Their videos are on YouTube, but the queue still says "in production". Risk: Low: only the status changes, the history stays.
- `baa12390` Mark 12 posted Poly Jitter topics as published. Their videos are on YouTube, but the queue still says "in production". Risk: Low: only the status changes, the history stays.
- `a92dfea7` Mark 12 posted WireFocus topics as published. Their videos are on YouTube, but the queue still says "in production". Risk: Low: only the status changes, the history stays.
- `a221ec6e` Mark 13 posted InfoMotion Daily topics as published. Their videos are on YouTube, but the queue still says "in production". Risk: Low: only the status changes, the history stays.
- `0618b1ae` Mark 18 posted StickFolkFacts topics as published. Their videos are on YouTube, but the queue still says "in production". Risk: Low: only the status changes, the history stays.
- `bf824832` Mark 14 posted BloxTown topics as published. Their videos are on YouTube, but the queue still says "in production". Risk: Low: only the status changes, the history stays.

Approve or decline: Actions, maintenance, Run workflow (or the Maintenance building in AI Town).
