# 05 Scorecard: the crane that grows itself

## Review: crane-grows-itself, round 1
Date: 2026-12-20
Reviewer: independent Gate C review agent (fresh session; did not write or see the drafting)
Writer: Cubic Curious writer session, 2026-12-20
Draft reviewed: `script.txt` and `writing/04-draft.md` as on disk 2026-12-20 (11 lines); `caption.txt`; `01-research.md`, `02-claim-ledger.md`, `03-hooks.md`
Planned runtime and words: **131 words** (not 125 as `04-draft.md` says; recounted per line: 12, 13, 13, 12, 12, 14, 11, 12, 11, 6, 15), 11 lines. Stand-in (2.85 words/s): last word "section." ends 45.56 s in `narration/words.json`, about 46 s with the tail (inside the 35-47 s stand-in window in MINECRAFT.md, "Check before pushing"). Real Bryce read at the measured 3.08 words/s: 131 / 3.08 = 42.5 s, plus the 0.4 s pause and the tail, about 43 s.
Available to the reviewer: text, picture notes, first-frame note, stand-in word timings. No Bryce take, no render, no stills.

Checklist (qc-scorecard.md section 2):
- Ledger exists, every line lists ledger ids: yes (`04-draft.md` picture table). L10 lists C10 but the ledger's "Used in" said L11 only; corrected (see Ledger corrections).
- Five or more hooks from four or more families, scored; chosen hook passed honesty and meets 24/30: yes. Valid hooks H1 (unusual problem), H2 (strange fact), H3 (viewer in the scene), H5b, H6 (unexpected consequence). "Hidden mechanism" (H5b) is not one of the eleven families in hooks.md; H5b fits strange fact or hidden state. Four families stand either way. Reviewer's own H1 score: 24/30 (Att 4, Cur 4, Cla 4, Ori 4, Emo 3, Lead 5), not 28; still meets the guideline.
- 8-12 lines, one sentence per line, none over 20 words: yes (11 lines, longest L11 at 15).
- Words fit the planned runtime: yes with the written reason (Bryce measured 3.08 words/s, about 43 s). The header's word count is wrong (fix 3).
- First frame described: yes (`03-hooks.md` Choice, `04-draft.md` L01).
- Read-aloud checklist marked done: marked done by the writer, but one item fails (L10-L11, see M4).
- Invented story labelled fiction: not applicable; the script is true (see "Topic change").

### Topic change: fiction gag to true angle
The queue item (minecraft-0011, "The Grumpy Crane Keeps Building The Wrong Side") is a fiction gag: a crane dropping blocks
on the wrong side, a last-second correction. Nothing in it can be sourced, and the channel rules ask for "one surprising
true thing that can be shown". The writer kept only the crane as a character and moved to a true conflict (the building
rising toward the crane; the crane climbs by adding sections to its own tower). The queue history (2026-12-20) records the
change, and no trace of the gag (grumpy, wrong side, correction) is in the narration, title or pictures. **Acceptable and
honest.** It was also the only way to keep the format inside the channel rules short of labelling fiction.

Two honesty limits on how it is described:
- The crane is not yet a recurring character: this is its first appearance, it has no name and no trait. It becomes
  recurring only if the same crane model comes back. The brief's reference format also puts the conflict in the title;
  "The Crane That Grows Itself" names the character and the act but not the conflict.
- Structurally this is a how-it-works video (`how_it_works`, the writer's own choice in `03-hooks.md`) framed as crane
  against building. Log it that way in `minecraft/LOG.md` (for example "how it works, framed as a conflict with a
  recurring character, first appearance of the crane") so later performance numbers are not credited to a format the video
  only half uses. Rotation is fine either way: the last three were built-block-by-block, how-it-works, escalating test.

### Gate A re-check (every narrated, labelled or drawn fact against the saved page text)

Sources read by the reviewer: `web/wsbc.txt` (WS, tier 2, WorkSafeBC; "Published on: February 10, 2022", "originally
appeared in the Jan./Feb. 2022 issue of WorkSafe Magazine"), `web/tci.txt` (TCI, tier 3 trade magazine), `web/hsw4.raw.html`
(HSW, tier 3, Internet Archive copy, text from "Tower cranes arrive").

| Line | Claim as narrated or shown | Source text found | Verdict |
|---|---|---|---|
| L01 | "This building is about to grow taller than the crane building it." | TCI: climbing is "the only way of keeping the crane constantly ahead of the building as it grows to full height" | Supported as a depicted situation (C01). Picture note: the jib must stay visibly clear of the roof (suggestion 6) |
| L02 | "A tower crane cannot just stretch, so it makes its own tower taller." | HSW "the crane grows itself one mast section at a time"; TCI "the only way" (above); WS gap "for adding or removing mast sections" | Supported for the cranes in the story. No source says a tower crane "cannot" stretch; the support is TCI's "only way". Small self-erecting cranes with telescopic towers exist (reviewer's general knowledge, not checked against an opened source); "just" and the high-rise context keep the line true. Ledger C02 evidence now cites TCI's "only way" |
| L03 | Crew fits a steel frame around the top of the tower; label "Climbing frame" | WS guide "installed around the tower crane's mast"; TCI "essentially a steel frame that sits around the outside of the crane's tower"; HSW "top climber or climbing frame that fits between the slewing unit and the top of the mast" | Supported (three sources) |
| L04 | "They hang a load on the arm, so the crane stays balanced." | HSW "The crew hangs a weight on the jib to balance the counterweight"; WS rollers travel "When the system is weight-balanced" | The balance is in WS and HSW. The method (a load hung on the arm) is HSW only, tier 3. Not a "really?" claim; accepted, but a second source would make it solid (suggestion 5) |
| L05 | They unbolt the top of the crane from the tower below | TCI "once the bolts securing the upper section to the lower section have been removed"; HSW "detaches the slewing unit from the top of the mast" | Supported |
| L06 | Hydraulic rams in the frame push the whole top up and open a gap; label "Hydraulic rams" | WS "The ram raises the entire structure of the tower crane. This creates a gap in the mast"; TCI "the frame's hydraulic ram lifts the top of the crane clear"; HSW "Large hydraulic rams in the top climber push the slewing unit up" | Supported (plural from HSW; WS and TCI say "ram") |
| L07 | "The crane lifts a new tower section with its own hook." | HSW "The crane operator uses the crane to lift another 20-foot mast section into the gap opened by the climbing frame". TCI: "a new section of tower is lifted into place through an opening in the side of the frame" (does not say by what). WS: silent | **Says more than two sources support.** The crane lifting its own section is the most "really?" detail in the script (it is the "grows itself" idea) and rests on HSW alone, a tier 3 source. research-workflow.md section 2 (tier 3: "acceptable with a second source") and section 3 (a surprising claim needs two independent tier 1-3 sources; a detail in one source is left out or worded as all sources support). Likely true, but not yet verified to the standard. Ledger C07 corrected to "Not yet". Blocking (fix 2) |
| L08 | It slides into the gap, gets bolted in: one section taller; label "+1 section" | TCI photo caption "A new tower section ready to be slid into place within the climbing frame"; HSW "Once bolted in place, the crane is 20 feet taller!"; WS "a single mast section to be either added or removed" | Supported; no length spoken (correct: 20 feet is HSW's one crane) |
| L09 | "Again and again, the crane keeps itself ahead of the building." | TCI "keeping the crane constantly ahead of the building"; TCI's crane was climbed twice; HSW "one mast section at a time" | Supported. Picture note: TCI says that crane was also tied into the structure it was building; a very tall free-standing mast in the time-lapse is not a claim but reads as one (suggestion 7) |
| L10 | "And when the building is finished?" | HSW "Once the building is finished and it is time for the crane to come down" | Supported (fact); fails as narration (M4) |
| L11 | The crane runs it all backward and takes its own tower apart, section by section | HSW "the process is reversed — the crane disassembles its own mast and then smaller cranes disassemble the rest"; WS top climbing is "a common way of assembling or dismantling a tower crane"; the guide climbs "up or down the mast"; the gap lets "a single mast section ... be either added or removed" | Supported with the ledger's wording (tower only). The end picture (a short crane still standing) matches HSW: other cranes take down the rest |
| Picture | Generic crane, yellow frame, two ram cylinders, gold bolt blocks, generic building, two workers | Ledger "Picture claims" | No text, no brand, no named place. Fine |
| caption.txt | Question plus three sources with URLs | As above | Fine. Record the Internet Archive snapshot URL that was actually read for HSW in `01-research.md` (the live page returned an empty 202; suggestion 9) |

**Gate A result:** not passed. Every other narrated, labelled and drawn fact maps to a safe row backed by the saved page
text. L07's "with its own hook" does not meet the cross-check rule.

### Ledger corrections made by the reviewer (`writing/02-claim-ledger.md`)
Exactly these four cells changed (three rows); nothing else in the file was touched.
1. **C07, Uncertainty**: "Low-medium: "with its own hook" is HSW; TCI does not say which crane lifts it" became "Medium:
   "with its own hook" (the crane lifting its own section) is in HSW only, a tier 3 source; TCI says only that the section
   "is lifted into place"; WS does not say what lifts it".
2. **C07, Safe to narrate**: "Yes" became "**Not yet** (reviewer correction, Gate C 2026-12-20): a surprising detail on one
   tier 3 source (research-workflow.md sections 2-3). Add a second tier 1-2 source that says the crane hoists its own mast
   section, or narrate only what TCI and HSW both support ("a new tower section is lifted into the gap")".
3. **C10, Used in**: "L11" became "L10, L11".
4. **C02, Evidence** (addition only): appended "; TCI climbing is "the only way of keeping the crane constantly ahead of the
   building as it grows to full height" (reviewer addition, 2026-12-20)".

### Mandatory requirements (qc-scorecard.md section 4)

| Code | Result | Line ids and evidence |
|---|---|---|
| M1 Factual accuracy | **FAIL** | L07: after the ledger correction, "with its own hook" is not marked safe (R3). Every other narrated, labelled and drawn fact matches the ledger and the saved source text (table above). No R4, no R8 |
| M2 Source verification | **FAIL** | C07 rests on one tier 3 source for a surprising detail (research-workflow.md sections 2-3), so Gate A is not passed. Everything else: sources opened as raw text, URLs and access date 2026-12-20 in `01-research.md`; the reviewer found every quoted sentence in the saved files. Safety claim (balance, L04) has an official source (WS): no R9 |
| M3 Coherent storytelling | Pass | Spine in `03-hooks.md`. L01's question (what does the crane do when the building catches up?) is answered by L02-L09; lines follow in procedure order (L03 First, L04 They, L05 Then, L06 rams, L07 lift, L08 bolt) and cannot be shuffled; reversal in L10-L11. Progression scored 12 (not low) |
| M4 Clear narration | **FAIL** | L10-L11 is "a question answered by the narrator at once" ("And when the building is finished? The crane runs it all backward..."), listed in narration.md section 10 ("The result? A disaster."). The read-aloud checklist item "Nothing in it is on the list in section 10" therefore fails. No sentence over 20 words; no R7; narration (9) and clarity (8) not in low bands; L01 is not a banned opening and meets the first-two-seconds rule (R1 not hit) |
| M5 Production feasibility | Pass | Every line has a visible change (picture table in `04-draft.md`); characters: the crane plus at most two workers, so 3 at most; stand-in about 46 s, inside the 47 s stand-in window, real read about 43 s; no copying found (sources are articles, not videos; the step order is the physical procedure) |

### Automatic rejections

| Code | Triggered? | Line ids and evidence |
|---|---|---|
| R1 Weak opening | No | L01 is no banned opening; "building" is heard at 0.34 s (stand-in) and floors drop in at frame 0; no label before 1.0 s |
| R2 Broken promise | No | L01's question is answered L02-L09; the hook implies nothing untrue (a depicted situation, C01) |
| R3 Unsupported fact | **Yes** | L07 "with its own hook" (C07, after the reviewer's correction). Fix 2 |
| R4 Invented drama | No | No feelings, danger or quotes; the WS fatal collapse was rightly left out. Watch the first frame (suggestion 6) |
| R5 Hooks not done | No | Five valid hooks, four or more families |
| R6 Copying | No | No video sources used; wording is the writer's own. The title echoes HSW's "the crane grows itself" (an article, not a creator's video) |
| R7 Greeting, summary, moral, request | No | None. L09 adds the repeat; it is not a summary |
| R8 Unlabelled fiction | No | The script is true; the fiction gag from the queue is gone |
| R9 Unsafe content | No | A high-level description of how crews climb a crane, not instructions to the viewer; the balance claim has an official source (WS) |

### Channel rules (MINECRAFT.md, "Channel rules")

| Rule | Result | Evidence |
|---|---|---|
| Never "Minecraft" or any game name | Pass | Not in script, caption, title or labels |
| First frame shows the subject and the act | Pass | L01: "This building is about to grow"; frame 0 has floors dropping in, the crane's cab and arm in frame |
| Never open on a date | Pass | No date anywhere |
| Twist in the last 25% | Pass | L10 starts at 38.4 s of about 46 s (83%); the reversal is L10-L11 |
| 9-13 lines, about 100-130 words | Pass, at the edge | 11 lines, 131 words (the draft says 125). Fix 1 brings it to 130 |
| Title 3-6 words, plain | Pass | "The Crane That Grows Itself", 5 words; a noun phrase, as "The Train With Sideways Teeth" was. No conflict in it (see Topic change) |
| At most 3 characters | Pass, at the limit | Crane plus two workers (the operator stays in the cab, unseen) |
| Hypotheticals said as hypotheticals | Pass | L02's stretching mast is in the grey what-if look and the narration says "cannot" |
| Labels only from 1.0 s | Pass | Labels on L03, L06, L08; none in L01 |
| Something visibly builds on every line | Pass | Every line has a block change; L10 ("roof finishes; flash") is the thinnest |
| End resolved, last shot echoes the first | Pass | Short crane beside the finished building, echoing frame 0 |
| Names the thing and the place | Not applicable | A general how-it-works story; no event, so no place or year needed |

### Advisory scorecard (diagnostic only; no pass mark)

| Category | Max | Score | Band | Evidence (line ids) | Cap hit |
|---|---|---|---|---|---|
| Opening hook | 20 | 16 | High (floor) | L01 names "building" in word 2 with floors dropping in at frame 0, and by the end of the line a question is open that a viewer could say: "what does the crane do when the building passes it?" L02 follows with no reset. Held at 16: "This building" is a pointing word (narration.md section 2); the line ends on "it", not its key word; the recurring character ("crane") arrives only at about 3 s; "the crane building it" needs a half-beat to parse; how cranes climb is a much-covered internet curiosity, so the entry point is fresh only in its race framing | None |
| Curiosity and retention | 20 | 13 | Mid | L02 answers half of L01 ("it makes its own tower taller") and opens "how?" at about 4 s. The turn sits in the middle: L06 "push the whole top up, and open a gap" (46%) and L07 "with its own hook" (56%). But L03-L05 (8.9-21.1 s) are three set-up steps (frame, load, unbolt) before anything rises: about 12 s with the question held but nothing surprising; L09 restates the solved conflict; L10 is close to a teaser (its only new content is "the building is finished") | No (L10 judged close to a teaser, not a pure one; the score is under 15 anyway) |
| Story progression | 15 | 12 | High (floor) | Each step line follows from the one before in time and cause (L03 "First", L05 "Then", L06 rams, L07-L08 the new section) and cannot be shuffled; one clear turn (L10-L11, the process reversed). Not higher: L03-L08 is a procedure, each line "next", not "but" or "so"; L09 restates rather than escalates | None (stand-in over 45 s has a written reason) |
| Narration quality | 15 | 9 | Mid | Speakable, plain, present tense throughout, no numbers, first words never repeat. Faults: L10-L11 question answered at once (tell); L01-L05 run 12, 13, 13, 12, 12 words and L07-L09 run 11, 12, 11 (narration.md section 1: never three in a row within two words); L01 ends on "it" and L11 buries "apart" before "section by section"; commas where grammar has none in L06 ("up, and open") and L11 ("backward, and takes"); "just" (L02) is on the borrowed-tics list, though here it carries meaning | **Yes: tell in L10-L11, capped at 11** |
| Clarity and simplicity | 10 | 8 | High (floor) | One idea per line, plain words; "arm" for jib; the one technical term (L06 "Hydraulic rams") is labelled; a twelve-year-old can retell it. Not higher: L08 "It slides..." (the section) then "one section taller" (the crane) shifts subject; L11 "it all" has no named referent | None |
| Visual storytelling potential | 10 | 8 | High | Literally block by block, the channel's signature: floors drop in (L01), frame drops around the mast (L03), bolt blocks pop (L05), rams extend and the top rises (L06), the hook lifts a section (L07), it slides in (L08), sections pop out in reverse (L11). Sound-off would carry most of it; strong first frame. Not higher: L04 (a block hooked, trolley out) and L05 are small, close changes, and L10 is only "roof finishes; flash" | None |
| Ending and payoff | 10 | 7 | Mid | L11 adds a real turn (the crane takes its own tower apart) and the last frame echoes the first. But the hook's question was already answered in L09; L11's key word "apart" is buried before "section by section"; and the turn is set up by the L10 question tell | None |
| **Total** | 100 | **73** | | | Narration cap |

Mandatory requirements M1-M5: **not all met**: M1 (L07), M2 (C07), M4 (L10-L11).
Automatic rejections: R3 (L07).
Advisory score: 73/100 (diagnostic only; no pass mark). Opening hook 16/20.
Verdict: **BLOCKED (M1, M2, M4; R3)**. Both blocks are small: one source to add (or a reworded L07) and one two-line rewrite.

### Required fixes (blocking)

1. **L10-L11 (M4, narration tell).** Remove the question the narrator answers at once, and land the twist on its key word.
   One option, 20 words in place of 21 (total 130), ledger C10 unchanged:
   L10 "When the building is finished, the crane runs the climb backward." (11)
   L11 "Section by section, it takes its own tower apart." (9)
   This also fixes "it all" (no referent) and ends the video on "apart". Keep the reverse picture; the "roof finishes"
   shot moves to the start of the new L10. Captions: "apart" is the payoff emphasis word.
2. **L07 / C07 (M1, M2, R3, source).** Either (a) open and save one tier 1-2 source that says the crane hoists its own mast
   section during top climbing (a manufacturer's climbing instructions, or a regulator's tower-crane climbing guidance),
   add it to `01-research.md` and C07, and set C07 back to safe; or (b) reword L07 to what TCI and HSW both support, for
   example "A new tower section is lifted in through the side of the frame." (11 words; picture unchanged except that it
   must not stress which crane lifts it). (a) is better: the crane lifting its own piece is the heart of the title and
   the character. A source that also describes the balancing load would settle suggestion 5 at the same time.
3. **Record (not a mandatory failure, but must be correct before logging).** `04-draft.md` says "125 words" and "about
   41-42 s real". The script has 131 words (130 after fix 1); the stand-in figure 45.96 s is 131 / 2.85. State about 43 s
   at Bryce's 3.08 words/s, including the pause and tail.

### Suggestions (non-blocking)

1. **Rhythm (L01-L05, L07-L09).** Break the 12-13-word run: for example L05 "Then they unbolt the crane's top from the tower."
   (9) or a shorter L04. One short line in the step run would also give the ear a beat before L06's lift.
2. **L01 landing and character.** The line ends on "it" and says "This" (a pointing word). It works with eyes closed
   because the building is clearly the subject, so it may stay; if an equally short version lands on "crane" or "taller",
   prefer it.
3. **L06 and L11 commas.** Drop "up, and" / "backward, and" commas unless the Bryce read needs the breath (narration.md
   section 8: no comma where grammar has none). Fix 1 removes the L11 one.
4. **L02 "just".** It is on the tells list as filler; here it means "simply" and keeps the claim honest (some small cranes
   do telescope). Keep it, or reword ("A tower crane has no stretch in it, so...") without making the claim broader.
5. **L04 / C04.** The hung load is HSW-only (tier 3); WS supports only the balance. Not blocking (not a "really?" claim and
   the purpose has two sources), but the source added for fix 2 should cover it if it can.
6. **First frame (R4 watch).** Keep the jib clearly above the rising roof, and the worker's look-up curious, not alarmed.
   A near-collision under the arm would add danger the sources do not contain.
7. **L09 time-lapse.** TCI's crane was tied into the structure it was building. If the crane grows much taller than its
   early height, add a simple tie collar to the building, or keep the height growth modest, so the picture does not
   suggest a very tall free-standing mast.
8. **Title and format.** Consider a title with the conflict in it (the brief's reference format): for example "The Crane
   Racing Its Own Building" (5 words) if the owner accepts "racing" as a fair word for "keeping ahead". Otherwise keep the
   title and log the format honestly (see Topic change).
9. **`01-research.md`.** Record the Internet Archive snapshot URL actually read for HSW, next to the live URL that
   returned an empty 202 (research-workflow.md: every source gets the URL that was opened).
10. **`03-hooks.md`.** "Hidden mechanism" is not one of the eleven families; relabel H5b (strange fact or hidden state).
    H5b also opens on "That frame", a pointing word.

## Creative review pre-read: crane-grows-itself
Date: 2026-12-20
Reviewer: none yet (owner, on the rendered video)     Pre-read by: independent Gate C review agent
Available to the reviewer: text, picture notes, first-frame note, stand-in word timings (no Bryce take, no render)
Mandatory requirements M1-M5: not all pass (M1, M2, M4; fixes 1-2 above)      Advisory score: 73/100, opening hook 16/20
1. Interesting:          partly - L06-L07 (rams lift the whole top, the crane lifts its own new piece) and L11 (it takes itself apart at the end) are tellable, but "how do cranes get so tall" is a much-shared curiosity, so the self-climbing part is not new to many viewers; the take-itself-apart ending is the fresher fact.
2. Opening curiosity:    yes - L01 with floors dropping in toward the crane's arm is a visible race at frame 0 and opens a question anyone could say aloud ("what does the crane do now?").
3. Progression holds:    partly - the climb itself (L06-L08) moves, but L03-L05 are about 12 s of preparation (frame, load, unbolt) where a viewer who half-knows the answer may swipe, and L09 restates the solved conflict.
4. Ending delivers:      partly - the reversal (L11) is a real turn with a callback shot and something to repeat ("then it takes itself apart"), but as drafted it is set up by a question the narrator answers at once and ends on "section by section" instead of "apart" (fix 1 addresses both).
Gut, before thinking it through: would I keep watching after line 1? 6/10
Where the score and I disagree: none; the 73 matches the read (strong picture and hook, a flat middle, an ending that needs its last word).
Prediction vs our typical (stayed to watch, avg % viewed): same - the block-by-block climb is the style's best move and the first frame is clear, but the topic is familiar and the set-up stretch (L03-L05) is where viewers will leave.
Decision: not made here (pre-read only).

Production notes for the owner when watching: check that the first frame reads as a race, not a near-collision; that the
climb (L06-L08) is legible in blocks (top rising, gap, section sliding in); that the L11 reverse is clearly the crane taking
its own tower apart; and the Bryce read of "Hydraulic rams".

## Review: crane-grows-itself, round 2
Date: 2026-12-20
Reviewer: independent Gate C review agent (same agent as round 1; did not write the draft or the revision)
Draft reviewed: `script.txt` and `writing/04-draft.md` as on disk after the round-2 revision (11 lines); `caption.txt`;
`02-claim-ledger.md`; `story.js` (identical to `work/story.js`); stand-in `narration/words.json`; stills
`out/cr4-sheet.jpg` and `out/cr4/at-*.jpg` (current script), `out/cr2-sheet.jpg`, `out/cr3-sheet.jpg`, `out/cr1-sheet.jpg`
(round-1 script, first pass; used only for shots the revision did not change). No Bryce take, no full render.
Sources re-read as saved raw text only (no browsing): `web/wsbc.txt`, `web/tci.txt`, `web/hsw4.raw.html`.
Planned runtime and words: **128 words** (recounted per line: 12, 12, 13, 12, 12, 14, 10, 12, 11, 11, 9; matches
`04-draft.md`), 11 lines. Stand-in: last word "apart." ends 44.54 s in `words.json`, 44.94 s with the tail (build 45.3 s),
inside the 35-47 s stand-in window. Real Bryce read at the measured 3.08 words/s: 128 / 3.08 = 41.6 s, plus the 0.4 s
pause and the tail, about 42 s (`04-draft.md` says "about 41 s"; close enough, see record fixes).

Round-1 fixes, checked:
1. L10-L11 tell (M4): **fixed.** "When the building is finished, the crane runs the climb backward." / "Section by
   section, it takes its own tower apart." No question, no tell; the video ends on "apart"; "it all" is gone (L11 "it" =
   the crane of L10).
2. L07 / C07 (M1, M2, R3): **fixed by option (b).** L07 "A new tower section is lifted up to the frame." TCI (saved text):
   "a new section of tower is lifted into place through an opening in the side of the frame"; HSW: "lift another 20-foot
   mast section into the gap opened by the climbing frame". Two independent sources (tier 3 each) for an unsurprising
   step: meets research-workflow.md sections 2-3. "With its own hook" is no longer narrated, captioned or labelled.
3. Word count and runtime record: **fixed** (128 words, 44.94 s stand-in, written in `04-draft.md`).
Also done: L02 now "The crane cannot just stretch" (this crane; round-1 suggestion 4 territory, honest).

### Gate A re-check (changed lines; unchanged lines re-confirmed against the saved text)

| Line | Claim as narrated or shown | Source text found (saved files) | Verdict |
|---|---|---|---|
| L01 | Unchanged | TCI "the only way of keeping the crane constantly ahead of the building as it grows to full height" | Supported (C01) |
| L02 | "The crane cannot just stretch, so it makes its own tower taller." | HSW "the crane grows itself one mast section at a time"; TCI "only way" (above) | Supported; narrower than round 1 ("The crane", not "A tower crane") |
| L03-L06, L08-L09 | Unchanged | As in round 1 | Supported (C03-C06, C08-C09) |
| L07 | "A new tower section is lifted up to the frame." | TCI and HSW, quoted above | Supported (C07, round-2 wording) |
| L07 picture | The crane's own hook lifts the section from the ground stack and carries it to the frame (S8 in `story.js`; `at-028.39.jpg`) | HSW only names the lifter ("The crane operator uses the crane to lift ..."); TCI and WS name none; nothing contradicts it | See note below. Not blocking |
| L10 | "When the building is finished, the crane runs the climb backward." | HSW "Once the building is finished and it is time for the crane to come down ... the process is reversed"; WS the guide climbs "up or down the mast" and top climbing is a way of "dismantling a tower crane" | Supported (C10) |
| L11 | "Section by section, it takes its own tower apart." | HSW "the crane disassembles its own mast and then smaller cranes disassemble the rest"; WS the gap lets "a single mast section ... be either added or removed" | Supported (C10, tower only). The end shot leaves a short crane standing (4 of 9 sections), which matches HSW: other cranes take the rest |
| Labels | "Climbing frame", "Hydraulic rams", "+1 section" | C03, C06, C08 | Supported |
| Picture | Generic yellow crane, orange climbing frame, two ram cylinders, gold bolt blocks, generic glass building, one worker; no text, no brand | Ledger "Picture claims" | Fine. The ledger says "yellow climbing frame" and "at most two people"; `story.js` draws it orange (to tell it apart) with one worker. Both are inside the claims (colour is not a claim); record only |

**Note on the L07 picture (drawn fact, R3 checked).** The picture still shows the crane lifting its own section, the
single-source detail. I do not count it as an unsupported drawn fact, for four reasons: (1) round-1 fix 2(b) allowed the
picture unchanged as long as it did not stress which crane lifts the section, and it does not (a wide shot, no close-up on
the hook, no label; the caption emphasis is on "lifted", not on any lifter); (2) the section has to be drawn rising, and
the only lifter any saved source names is this crane, so drawing another crane or no lifter would be the invented
picture; (3) no saved source contradicts it; (4) the ledger records it openly in C07's Uncertainty cell. It stays the
one honest soft spot: a viewer with the sound off learns "the crane lifts its own piece" from one tier 3 source. The
clean fix is still round-1 option (a), a tier 1-2 source (manufacturer or regulator climbing guidance) that says the crane
hoists its own mast section; that would also let L07 say it again, which is the best line in the idea. Non-blocking.

**Gate A result:** passed. Every narrated, captioned and labelled fact maps to a safe ledger row backed by the saved page
text; the drawn L07 lifter is recorded in C07 and accepted with the note above.

### Ledger corrections made by the reviewer in round 2 (`writing/02-claim-ledger.md`)
Exactly one cell changed; nothing else in the file was touched.
1. **C11, Used in**: "L02, L09, L11" became "L02, L09, L10, L11" (L10 "the crane runs the climb backward" is the same
   shorthand for the crew and operator).

### Mandatory requirements (qc-scorecard.md section 4)

| Code | Result | Line ids and evidence |
|---|---|---|
| M1 Factual accuracy | Pass | No R3, R4 or R8. Every narrated, captioned and labelled fact matches a safe ledger row (table above). Drawn facts: the L07 lifter is recorded in C07 and accepted (note above); the L02 stretch is in the grey what-if look and the narration says "cannot" |
| M2 Source verification | Pass | Gate A passed. C07 now rests on TCI and HSW for its wording. Every quoted sentence re-found in the saved files. Safety claim (balance, L04) has an official source (WS): no R9 |
| M3 Coherent storytelling | Pass | L01's question (what does the crane do when the building catches up?) answered L02-L09; procedure order L03-L08 cannot be shuffled; L10-L11 turn. Progression 12 (not low) |
| M4 Clear narration | Pass | Read-aloud checklist (narration.md section 9): the section 10 item now passes (no tell left in L10-L11; no inflated words, no wrap-up). Whole-script items: 128 words fit the runtime; no three sentences in a row of the same length (L01-L05 are 12, 12, 13, 12, 12, so never three equal); no two neighbouring first words repeat; one tense (present). No sentence over 20 words (longest L06, 14); no R7; narration 10 and clarity 9 (neither low); L01 not a banned opening, first-two-seconds rule met |
| M5 Production feasibility | Pass | Every line has a visible change (stills: frame drop, load, bolts, rams, section lift and slide, time-lapse climbs, sections popping out in reverse); one worker plus the crane; stand-in 44.94 s (build 45.3 s) with a written reason (real read about 42 s); no copying |

### Automatic rejections

| Code | Triggered? | Line ids and evidence |
|---|---|---|
| R1 Weak opening | No | L01 unchanged; "building" at 0.34 s; the subject and the situation (roof just under the arm, crane in frame) are on screen at 0.5 s (`at-000.50.jpg`); the first floor drops at about 1.9 s, on "grow" |
| R2 Broken promise | No | Hook answered L02-L09 |
| R3 Unsupported fact | No | L07 reworded to what two sources support; the drawn lifter is recorded (note above) |
| R4 Invented drama | No | No feelings, danger or quotes. First frame: the jib is well clear of the roof (`at-000.50.jpg`), no near-collision |
| R5 Hooks not done | No | Five valid hooks, four or more families (unchanged) |
| R6 Copying | No | Unchanged |
| R7 Greeting, summary, moral, request | No | None. L09 is a repeat step, not a summary |
| R8 Unlabelled fiction | No | Script is true |
| R9 Unsafe content | No | Unchanged |

### Channel rules (MINECRAFT.md, "Channel rules")

| Rule | Result | Evidence |
|---|---|---|
| Never "Minecraft" or any game name | Pass | Not in script, caption, title, labels |
| First frame shows the subject and the act | Pass, thin | `at-000.50.jpg`: building with its roof just under the crane's arm, cab and mast in frame, worker on the roof; the premise reads. The act (a floor dropping in) starts only at about 1.9 s (`story.js`: floor 10 at `T.grow + .1`); frame 0 itself is still. See suggestion 1 |
| Never open on a date | Pass | None |
| Twist in the last 25% | Pass | L10 starts 37.71 s of 44.94 s (84%) |
| 9-13 lines, about 100-130 words | Pass | 11 lines, 128 words |
| Title 3-6 words, plain | Pass | "The Crane That Grows Itself", 5 words |
| At most 3 characters | Pass | Crane plus one worker |
| Hypotheticals said as hypotheticals | Pass | L02 stretch in the what-if look; "cannot" |
| Labels only from 1.0 s | Pass | Earliest label "Climbing frame" at about 11 s (`T.frame + .1`); "Hydraulic rams" from "push" (about 23 s); "+1 section" from "bolted" (about 31 s) |
| Something visibly builds on every line | Pass | Every line has a block change; L10 is the roof drop plus flash and the slew |
| End resolved, last shot echoes the first | Pass | `at-044.90.jpg`: short crane beside the finished building, the frame-0 pair reversed |
| Names the thing and the place | Not applicable | General how-it-works |

### Advisory scorecard (diagnostic only; no pass mark)

| Category | Max | Score | Band | Evidence (line ids) | Cap hit |
|---|---|---|---|---|---|
| Opening hook | 20 | 16 | High (floor) | L01 unchanged: "building" in word 2, a question anyone could say aloud by the end of the line, no reset in L02. Held at 16 for the round-1 reasons (pointing word "This", ends on "it", "the crane building it" needs a half-beat) and one picture reason: frame 0 is still until about 1.9 s and the roof worker stands side-on instead of looking up (`at-000.50.jpg`) | None |
| Curiosity and retention | 20 | 14 | Mid | Up 1. L10 now carries content ("runs the climb backward") instead of a near-teaser, and L11 lands a fresh image. Not higher: L07 lost its "really?" detail in the words (the crane lifting its own piece is now only in the picture), so the 40-60% turn rests on L06 alone; L03-L05 (8.7-20.9 s) are still about 12 s of set-up; L09 restates the solved conflict | No teaser |
| Story progression | 15 | 12 | High (floor) | Unchanged: cause-and-time order L03-L08, one turn (L10-L11). Not higher: the steps are "next", not "but" or "so"; L09 restates | None |
| Narration quality | 15 | 10 | Mid | Tell removed (cap lifted). Speakable, plain, present tense, no numbers, no repeated first words, L11 ends on its key word. Remaining faults: rhythm (L01-L05 run 12, 12, 13, 12, 12, against narration.md section 1 "never three in a row within two words"; L08-L10 run 12, 11, 11); L01 ends on "it"; L02 and L04 share a skeleton ("..., so ..."; checklist "no two share a skeleton"); comma with no grammar need in L06 ("up, and open") | None |
| Clarity and simplicity | 10 | 9 | High | Up 1: "it all" is gone; L10-L11 are plain statements; one labelled technical term. Not 10: L08 "It slides..." (the section) then "one section taller" (the crane) shifts subject; L07 is agentless ("is lifted"), carried by the picture | None |
| Visual storytelling potential | 10 | 8 | High | Stills confirm block-by-block action on every line: frame drops in, load hangs, bolts pop, rams push, section lifted and slid in, time-lapse climbs (mast 6 to 9 sections, modest, round-1 suggestion 7 met), sections pop out in reverse, end shot echoes frame 0. Not higher: frame 0 is still for about 1.9 s; L04-L05 are small changes; L10 is mostly a flash and a slew | None |
| Ending and payoff | 10 | 8 | High (floor) | Up 1: L11 lands on "apart", adds a real turn (the crane takes its own tower apart) and the last frame calls back to the first; nothing follows. Not higher: the hook's question is paid in L09, not in the final line | None |
| **Total** | 100 | **77** | | | None |

Mandatory requirements M1-M5: **all pass**.
Automatic rejections: none.
Advisory score: 77/100 (diagnostic only; no pass mark). Opening hook 16/20.
Verdict: **Gate C passed (mandatory requirements).** Creative review still with the owner, on the rendered video.

### Remaining fixes

Blocking: **none.**

Record fixes (not mandatory failures; do before logging):
1. `04-draft.md` header still says "Format: conflict with a recurring character (the crane)", and the `story.js` top
   comment says "the channel's recurring crane character". Both should match the accepted log wording ("how it works,
   framed as crane vs building", first appearance of the crane).
2. `04-draft.md` real-read estimate: about 42 s (128 / 3.08 = 41.6 s, plus the 0.4 s pause and the tail), not about 41 s.
3. `01-research.md`: add the Internet Archive snapshot URL actually read for HSW (round-1 suggestion 9, still open).
4. `03-hooks.md`: "Hidden mechanism" is still used as a family (H5, H5b, and the "five families" sentence); relabel
   (round-1 suggestion 10, still open). Four valid families stand either way.
5. Ledger "Picture claims": "yellow climbing frame" and "at most two people" vs the build (orange frame, one worker).
   Harmless; align the wording.

Suggestions (non-blocking):
1. **Frame 0 motion.** Start the first floor drop at about 0.2-0.3 s (or have a floor already falling at frame 0) so the
   first frame shows the act, not only the premise, as the draft's L01 picture note describes; and turn the roof worker
   to look up at the arm (curious, not alarmed).
2. **L07 source (best gain).** One tier 1-2 source that says the crane hoists its own mast section would make the L07
   picture fully sourced and allow "The crane lifts its next tower section itself." back into the narration: the
   strongest "really?" beat in the idea, now silent.
3. **Rhythm.** Break the L01-L05 run with one short line, for example L05 "Then they unbolt the crane's top." (6) or a
   shorter L04; this also gives the ear a beat before L06's lift.
4. **L02/L04 skeleton.** Change one of the two "..., so ..." lines, for example L04 "A load hung on the arm keeps the
   crane balanced." (10; same claim, C04).
5. **L06 comma.** Drop the comma in "push the whole top up, and open a gap" unless Bryce's read needs the breath.
6. **Production watch (render).** Check that the L11 jib, after the slew, never looks as if it passes through the
   building (perspective in `at-041.37.jpg` and `at-042.09.jpg` is close; it reads correctly in the stills); the Bryce read
   of "Hydraulic rams".

## Creative review pre-read: crane-grows-itself, round 2
Date: 2026-12-20
Reviewer: none yet (owner, on the rendered video)     Pre-read by: independent Gate C review agent
Available to the reviewer: text, picture notes, `story.js`, stand-in timings, stills at stand-in timing (no Bryce take, no
full render)
Mandatory requirements M1-M5: all pass      Advisory score: 77/100, opening hook 16/20
1. Interesting:          partly - unchanged from round 1: the climb is a familiar internet curiosity; the take-itself-apart ending is the fresher fact, and the crane lifting its own piece is now only shown, not said.
2. Opening curiosity:    yes - the roof just under the arm at frame 0 reads as a race; it would be stronger with a floor already falling in the first second.
3. Progression holds:    partly - L06-L08 move well in the stills; L03-L05 are still about 12 s of preparation.
4. Ending delivers:      yes - "Section by section, it takes its own tower apart." lands on "apart" with the short crane beside the finished building as the callback.
Gut, before thinking it through: would I keep watching after line 1? 6/10
Where the score and I disagree: none; 77 matches the read (clean ending now, same flat set-up stretch, a quieter L07).
Prediction vs our typical (stayed to watch, avg % viewed): same.
Decision: not made here (pre-read only).

Creative review: pre-read only; owner decision pending (on the rendered video)
