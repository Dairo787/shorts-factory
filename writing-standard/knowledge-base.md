# Writing knowledge base

The running log for the [master standard](STANDARD.md). Read it before starting any script. Add to it after every performance review. Rules for entries: [`performance-review.md`](performance-review.md), sections 5 and 6.

- Entries are never deleted. Mark a replaced entry "superseded by <id>".
- Every entry needs evidence. No evidence means it goes under Open questions.
- Confidence is low, medium or high. With fewer than five videos behind it, it is low.

Created 2026-12-05. No video has been published under this standard yet, so sections 2 to 5 are empty.

## 1. Calibration

Measured facts about our own voice and platforms. Update a row when it is measured; keep the old value in the notes.

| Id | Item | Value | How measured | Date | Notes |
|---|---|---|---|---|---|
| CAL-01 | Words per second of the chosen voice (voice id, speed setting) | bm_george (Kokoro v1.0, lang en-gb) at speed 1.13: 2.88 (Gas, 108 words, 38.3 s take) and 2.89 (Hail, 119 words, 42.0 s take). At speed 1.0 it was 2.68 / 2.67 | Voice audition 2 round 2 on the desktop: Parakeet word times, words / (last word start - first word start + 0.35 s), 0.12 s gap between lines plus written pauses | 2026-12-07 | Owner chose this voice after listening. Two scripts only: confidence low. Planning rate 2.7 not changed yet (owner heard 2.67 as too slow, 2.88 as good). Old value: not measured, use 2.7. See [`narration.md`](narration.md), section 7 |
| CAL-01b | Words per second, voices.json profile `fenrir-michael` (am_fenrir:0.5 + am_michael:0.5 style blend, Kokoro v1.0 fp32, en-us, speed 1.05) | 3.15 (Voyager, 107 words, 34.0 s), 3.21 (Hoover Dam, 107 words, 33.6 s) after the -60 dB trim fix (was 3.29 / 3.31 at -42 dB); 2.56 on the GPS script, where digits count as one word but are spoken as several | Draft takes from `comparison/eight-full/narrate.py --draft`, same formula as CAL-01 (whisper word times) | 2026-12-11 | Owner picked this voice (audition take 08) for kurzgesagt, motion-graphics and minecraft. Scripts written for 2.84 wps come out about 15 % shorter |
| CAL-01c | Words per second, voices.json profile `fenrir` (am_fenrir, Kokoro v1.0 fp32, en-us, speed 1.05) | 3.42 (Popcorn, 115 words, 33.8 s) after the -60 dB trim fix (was 3.55 at -42 dB) | As CAL-01b | 2026-12-11 | Owner picked this voice (audition take 05) for zach-3d-films. Above the researched Zack range of 2.7-3.2 |
| CAL-02 | Pause the voice leaves at a full stop and at a comma | Not measured | | | |
| CAL-03 | Names, numbers and foreign words the voice misreads, with the `tts_text` that fixes each | None recorded | | | |
| CAL-04 | Safe box on ordinary posts, per platform | Not tested. Use x 65 to 888, y 288 to 1248 | | | See [`captions.md`](captions.md), section 6 |

## 2. Successful approaches

| Id | Date | Script ids | What was done (the script decision) | Evidence (metric, value, number of videos) | Conclusion | Confidence |
|---|---|---|---|---|---|---|

## 3. Failed approaches

Includes scripts shelved after three review rounds and any published error.

| Id | Date | Script ids | What was done (the script decision) | Evidence (metric, value, number of videos, or review record) | Conclusion | Confidence |
|---|---|---|---|---|---|---|
| F-001 | 2026-12-05 | gas-that-turned-to-powder | Discovery story told in order (valve, weight, cut open, powder, properties, pans), three review rounds | Reviews: 78, 79, then fresh blind 77; hook 17/16/16. Reveal pinned at 14.4 s with no slack | Plateaued in the high 70s; the reveal timing (by 15 s) and turn window (40 %+) leave almost no room at 35-37 s | Low |
| F-002 | 2026-12-05 | six-months-in-orbit | Body-in-space script built on the familiar "taller in space" fact, three rounds | Reviews: 68 (R1 weak opening), 81, then fresh blind 76; hook 15/17/16 | A well-known opening fact caps the hook near 16; the real surprise (bone that does not return) arrives late | Low |
| F-003 | 2026-12-05 | how-hail-grows | Mechanism script, later retold as the record Vivian stone, three rounds | Reviews: 75, 79, then fresh blind 80; hook 16 in every round | Record-hailstone and "hail falls" beats are expected; the turn escalates instead of turning | Low |
| F-004 | 2026-12-05 | six-months-in-orbit | **Shelved** after cycle 2: nine new hooks, best 22/30 (about 16-17/20) | Writer's hook screen; reviews F-002 | The unfamiliar facts all need study qualifiers and hedges that slow the opening; the clean facts are already known. Replacement candidates (screened only, unverified): wood frog freezing solid; godwit non-stop Alaska-Tasmania flight. Neither is a hypothetical, so the Phase 6 'hypothetical' slot is open | Low |
| F-005 | 2026-12-05 | gas-that-turned-to-powder, how-hail-grows | Cycle 2 restart by a fresh writer: new hooks (atomic-project first use; record stone shrank) and new structures | Second fresh blind reviewer: gas 75, hail 73; hooks rose to 17 but curiosity, narration and ending fell | Across 6 drafts, 2 writers and 4 independent reviews, totals sit at 68-81; whether the 85 bar is calibrated is untested (Q-010) | Low |

## 4. Lessons

One sentence each: what we now do differently.

| Id | Date | Lesson | Rests on (S-, F- or CAL- ids) | Confidence |
|---|---|---|---|---|

## 5. Rule changes

Every change to the standard. Version 1.0 is the starting point.

| Id | Date | Rule before | Rule after | Evidence | Approved by | Files edited | Check date | Outcome at check |
|---|---|---|---|---|---|---|---|---|
| R-001 | 2026-12-07 | Gate C: 85 of 100 or more and opening hook 16 or more, else not approved; hook under 16 an automatic rejection (R1) | Score is advisory (diagnosis only, no pass mark). Gate C = mandatory requirements M1-M5 (accuracy, sources, coherence, clear narration, feasibility) + no R1-R9 + a creative review GO by a named person. Real audience performance is the final measure (performance-review.md, section 7). Standard version 1.1 | Q-010: two blind calibrations; within-channel AUC 0.51 without ads (29 public Shorts, 5 channels, 3 reviewers agreeing 0.97-0.98); 0 of 33 public Shorts reached 85 (best 77) | Owner, 2026-12-07 | STANDARD.md, qc-scorecard.md, creative-review.md (new), performance-review.md, handoff-format.md, scene-spec.schema.json, tools/perf_report.py (new), performance/videos.jsonl (new), shortform-script skill (both copies) | After 10 published videos: `perf_report.py --score-check` and `--predictions` | Pending |
| R-002 | 2026-12-07 | Gate B: the chosen hook needs 24 of 30 or more and no criterion under 3, else write five more | Honesty stays mandatory. 24 of 30 with nothing under 3 is a guideline: below it the default is five more hooks, but a hook may be chosen with a written creative reason in `03-hooks.md`, which the creative review sees. Also confirmed: the opening-hook score of 16 is advisory (R-001) | Owner decision. The hook rubric is untested against views; the scorecard's opening-hook score was at chance in calibration test 2 (hook AUC 0.55) | Owner, 2026-12-07 | hooks.md, STANDARD.md, qc-scorecard.md, performance-review.md, shortform-script skill (both copies) | After 10 published videos: hook rubric totals vs "stayed to watch" | Pending |

## 6. Open questions

What we do not know yet. These were open when the standard was written.

| Id | Question | How we would find out | Status |
|---|---|---|---|
| Q-001 | What is our chosen voice's real rate, and does 35 to 45 s still mean 91 to 126 words? | Measure the first finished voice take (CAL-01) | Rate measured 2026-12-07 (CAL-01: about 2.9 at speed 1.13). Whether to move the planning rate and word range is not decided yet. 2026-12-20 (owner): the word range is dropped (no fixed length, 180 s Shorts ceiling); the rate is still used to estimate length |
| Q-002 | How does the chosen voice treat commas, colons and question marks? | Audition a test paragraph and listen (CAL-02) | Open |
| Q-003 | Where do platform buttons sit on ordinary, non-ad posts? Are captions at y 1060 to 1240 clear on all three apps? | The owner uploads one private grid test per platform (CAL-04) | Open |
| Q-004 | What are TikTok's own safe-zone figures? | Open TikTok's template files from its ads help page | Open |
| Q-005 | Is 16 of 20 the right line for a "weak opening"? | Compare opening-hook scores with "stayed to watch" over the first ten videos | Line dropped as a gate by R-001 (hook score now advisory; hook AUC 0.55 in test 2). The comparison over ten videos still applies (`perf_report.py --score-check`) |
| Q-006 | Do sentences of 8 to 14 words hold viewers better than the longer sentences of the studied channel? | Not answerable until we have our own retention curves | Open |
| Q-007 | Do named, sourced stories perform differently from anonymous ones? | Paired tests, per [`performance-review.md`](performance-review.md), section 3 | Open |
| Q-008 | Do "first answer by 15 s" and "main turn at 40 %+" conflict for scripts near 35 s when the first answer is also the turn (40 % of 37.5 s = 15 s)? | Owner decision; evidence from F-001 | Open, raised 2026-12-05 |
| Q-009 | Are hooks capped near 16/20 when the topic's entry fact is widely known (F-002, F-003)? Should topic choice screen for an unfamiliar entry fact before drafting? | Score hooks for new topics before research; compare | Open, raised 2026-12-05 |
| Q-010 | Is Gate C's 85 calibrated? Would proven viral narrated Shorts score 85+ under the same blind review? | Blind calibration: anonymised transcripts of hits scored alongside our drafts | First test done 2026-12-05: hits 46, 50, 52, 77; our drafts 81, 78; none reached 85 (`research/gate-c-calibration-2026-12-05.md`). Test 2 done 2026-12-06: 3 blind reviewers, 29 public Shorts (top vs bottom views within 5 channels) + 5 drafts; within-channel AUC 0.51 without ads (chance), reviewer agreement 0.97; 0/34 reached 85, max 77 (ours) (`research/gate-c-calibration-2026-12-06.md`). Low to medium confidence. **Answered:** the score does not predict views on text; owner made it advisory on 2026-12-07 (R-001) |
| Q-011 | Do two reviewers really score within 5 points of each other with the current anchors? (Listed as a second "Q-008" until 2026-12-07; renumbered, wording unchanged) | Have two independent reviewers score the first three scripts | Partly answered: in calibration test 2, three same-model reviewers ranked 34 items almost identically (Spearman 0.97-0.98). Human reviewers not tested. Less important since R-001 (the score is advisory) |
| Q-012 | Is a plain "would I keep watching after line 1?" judgement a better pre-production signal than the rubric? | In calibration test 2 it did slightly better (within-channel AUC 0.65-0.69 vs 0.51-0.57, not significant). Proposal: record it in every creative review pre-read and compare both with "stayed to watch" (`perf_report.py --score-check`) | Proposed 2026-12-07 |
| Q-013 | Does the topic matter more than the writing? Several hits scored low on text (e.g. 35M views at 46), suggesting topic and packaging drive reach | Proposal: a topic screen before research ("would you tell someone this tonight?", is the entry fact new to most people? see Q-009), and compare results by `topic_category` once published | Proposed 2026-12-07 |
| Q-014 | Does the rubric work better for narration-led styles? It separated hits from flops only in Kurzgesagt (AUC 1.0), the most narration-led channel | Compare score vs "stayed to watch" by `style` once there are 5+ videos per style | Proposed 2026-12-07 |
| Q-015 | Are creative reviewers' predictions better than chance? | Every creative review records a prediction; `perf_report.py --predictions` after 10 videos | Proposed 2026-12-07. First two predictions recorded 2026-12-07 (owner, creative review 1: gas same or above, hail same or slightly below; both were REVISE, so they count for the revised scripts only if the owner confirms them at the next review). Creative review 2 (2026-12-07): both "potentially above"; both REVISE again. The prediction that counts is the one at the GO. First GOs: how-hail-grows (creative review 3) and gas-that-turned-to-powder (creative review 4), both 2026-12-07; predictions not restated, so review 2's "potentially above" is carried for both, pending the owner |
| Q-016 | Does a main turn earlier than 40% hurt "stayed to watch" when the first half is a short, concrete set-up (hail creative revision 1 turns at 37%, revision 2 at 35%; the owner rated revision 1's progression "very good")? | Record the turn % for every published video and compare both sides of 40% once each has 5+ videos | Raised 2026-12-07 |
