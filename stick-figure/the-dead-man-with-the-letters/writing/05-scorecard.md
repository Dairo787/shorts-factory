## Review: the-dead-man-with-the-letters, round 1
Date: 2026-12-19
Reviewer: independent Gate C review agent (Claude, fresh session; did not see the drafting)
Writer: StickFolkFacts writer (test run, 2026-12-19)
Draft reviewed: script.txt (13 lines, final narration) with writing/04-draft.md, 02-claim-ledger.md, 03-hooks.md, 01-research.md as on disk 2026-12-19
Planned runtime and words: draft says "about 43 s (stand-in check)" and 131 words. Counted: **133 words** (pause tag excluded). At the standard 2.7 wps that is 49.3 s; at the stand-in rate in `agents/narrate.py` (EST_WPS 2.93) it is 45.4 s of speech plus the 0.3 s pause and tail. The 43 s figure cannot be reproduced from the text.

Checklist:
- Ledger exists, every line lists its ledger ids: yes (04-draft table).
- Five or more hooks from four or more families, scored: **no**. 03-hooks.md has six hooks, three struck on honesty (H2, H5, H6). A struck hook does not count (hooks.md section 3), so three remain (H1, H3, H4), in three families. No rubric scores (0-5 per criterion, total of 30) are given for any hook, and no creative reason for choosing below the guideline. No spine line in 03-hooks.md.
- 8 to 12 lines, one sentence per line, none over 20 words: **no** under qc-scorecard.md (13 lines; L08 "A fiancée's letters, a ring receipt, theatre ticket stubs." has no verb, so it is not a sentence). STICK-FIGURE.md allows 8 to 14 lines for this style; the two rules conflict, so the line count is noted, not held as a blocker. The L08 fragment stands. Longest line 14 words (L01).
- Total words fit the planned runtime: **no**. See above; the header's 131 words and 43 s do not match the text.
- First frame described: yes (03-hooks.md and 04-draft L01: body in the surf with the briefcase, fisherman's boat).
- Read-aloud checklist in narration.md marked done: **no**. 04-draft has an "Ear pass" note, not the checklist, and one whole-script item fails (L08 and L09 both open with "A").
- Invented story labelled fiction: not applicable (true story).

The standard says a checklist "no" stops the review. Scoring was done anyway, as asked, so the writer can see where the script stands.

| Category | Max | Score | Band | Evidence (line ids) | Cap hit |
|---|---|---|---|---|---|
| Opening hook | 20 | 15 | Mid | L01 puts "A dead man" in the first three words. The body is on screen and moving at frame 0, and "with secret letters" opens "why?" within 14 words. All of that is high-band. But the body washing ashore in Spain is the usual way into Operation Mincemeat, and L02 answers the gap within about 3 s. Torn between 15 and 16, so 15. | none |
| Curiosity and retention | 20 | 13 | Mid | The gap opens at L01 and is mostly closed by L02-L04 (about 13 s). "Did it work?" then holds to L10. The turn (L04, "The real target was Sicily") ends at 30 % of the words; the 40-60 % window (L06-L08) holds pocket-litter setup, not a turn. L07 and L08 make one beat across two lines, and L09 goes back over L01's arrival. | none |
| Story progression | 15 | 11 | Mid | Clear structure-4 order: hook L01, plan L02-L04, obstacle L05, action L06-L09, result L10-L12, last detail L13. Each line follows from the one before. The L07/L08 beat is doubled, and the runtime is outside 35-45 s at the standard rate with an inaccurate written estimate. | runtime cap possible (outside 35-45 s at 2.7 wps; the written 43 s does not reproduce) |
| Narration quality | 15 | 10 | Mid | Lengths vary well (5 to 14 words), with the short line at the turn (L04). Faults: L08 is a verbless fragment; L08 and L09 share their first word ("A"); L05 uses "really" (on the word-choice intensifier list); several key words are not last (L09 ends "found him", L10 "them", L12 buries "Sicily" mid-line and ends on "that July"). L08 is a list of three, but its items are the sourced content, not rhythm filler, so it was not counted as a tell. | none |
| Clarity and simplicity | 10 | 7 | Mid | Plain words, one idea per line. L03 "the next invasion" never says whose until "the Allies" in L12, and L02 calls the planners "British spies" while L12 calls the side "the Allies". A cold listener has to infer that both are the same side. | none |
| Visual storytelling potential | 10 | 7 | Mid | Strong first frame (L01). Concrete changes in L05 (bottle), L09 (submarine, net), L11 (tanks on the map) and L13 (letters carving). L02 is static (planners pointing), and L07/L08 repeat the same pocket picture. The L10 "BELIEVED" stamp is an abstract word-picture and overclaims (see facts). | none |
| Ending and payoff | 10 | 7 | Mid | L13 "Fifty-four years later, his real name was added to his grave." lands on "grave" and calls back to L01's dead man. The plan's payoff is L12, though, and L13 is a quiet coda that never says the name it promises, so it is mid-band, not high. | none |
| Total | 100 | 70 | | | |

### Factual check: script.txt against 02-claim-ledger.md
Every line was checked against the ledger's quoted source text. S1 (National WWII Museum) and S2 (Wikipedia lead) were reopened on 2026-12-19 for the doubtful lines; quotes below are from those pages.

| Line | Verdict | Note |
|---|---|---|
| L01 | supported | C01; S1 "The body washed ashore in Huelva, Spain and was discovered by fisherman". |
| L02 | supported, loose word | C02. Ledger says "British intelligence"; "spies" is colloquial for the intelligence officers who planned it. Optional fix. |
| L03 | supported | C03; S2 lead "invade Greece and Sardinia". |
| L04 | supported | C04. |
| L05 | supported as worded by S1 | C05; S1 "a homeless man from Wales who had died from eating rat poison". 01-research notes that S2's body text says the identity is "probably" Glyndwr Michael. L05 states the identity details plainly. Acceptable on S1 (tier 2) and the CWGC's action, but the ledger marks it F with no note. Advisory. |
| L06 | supported | C06. |
| L07 | supported | C07. |
| L08 | supported | C07; S1's list (letters from the fiancée, ticket stubs from a play, receipt for an engagement ring). |
| L09 | supported | C08; S2 "picked up the following morning by a Spanish fisherman" (at sea). S1 says it washed ashore. The two sources differ slightly on where he was found; L01 plus L09 stay inside both. |
| L10 | **overclaim** | "Copies of his letters reached Germany": the ledger's C09 quote says only "Germany asked for copies", which is a request, not receipt. S2 lead supports receipt ("shared copies of the documents with the Abwehr"), but that quote is not in the ledger. "Hitler believed them": the ledger quotes only Hitler's declaration. S1 itself hedges: "Hitler apparently still believed a major attack would fall on Greece". The flat "believed them" is stronger than the source, and so is the drawn "BELIEVED" stamp. S2 supports "the Germans fell for the ruse". |
| L11 | **overclaim** | "Tanks and troops went to Greece and Sardinia." S1 sends the 1st Panzer Division and infantry to Greece and the Balkans, but for Sardinia says "heavily reinforced with aircraft and naval elements". Tanks and troops to Sardinia are not in the ledger's sources. The drawn tanks rolling to SARDINIA have the same problem. |
| L12 | supported as worded, thin | C11; S2 lead "Sicily received none" (tier 3 only; S1 does not say this). "None of them" refers to the forces just named, which is safe. **The drawn "empty beach" is not supported** (R4): the sources say only that the diverted reinforcements went elsewhere, not that Sicily was undefended. |
| L13 | supported | C12; S1 "the Commonwealth War Graves Commission added Glyndwr Michael's name to the grave in Huelva" (1997); 1997 - 1943 = 54. |

### CHANNEL.md rules
- **Pillar shape (history):** opens on the moment, not a date (L01): met. One decision followed (the deception plan): met. Want L03, obstacle L05 (weak: implied, not stated as a problem), action L06-L09, result L10-L12: met. Verified last detail that changes how the event looks (L13: the anonymous man was named only in 1997): met.
- **Guardrails:** no invented dialogue or quotes: met. Invented feeling: L10 "Hitler believed them" overstates a hedged source (see L10). Names: William Martin and Hitler, 2: met. Numbers: one spoken (fifty-four, L13), at most 4: met. WWII: plain grey uniforms, no insignia, Hitler named but not drawn, no gore: met as planned. Keep the body clean, eyes closed and non-gruesome. Keep the poison bottle a plain household label, not a death's-head badge, and never show anyone drinking from it (the source does not say how he took it, and suicide is not narrated, which is correct).
- **Style check `min_numbers: 2` (style.json):** only one number is narrated and no number label is planned. **Not met as drafted**; a ledger-backed label fixes it (e.g. "1997" on L13's grave, or "July 1943" on L12).
- **Characters:** at most 3 on screen at once (planners plus body in L02; body plus fisherman in L01/L09): met.
- **Poly Jitter overlap:** no Mincemeat story was found in Poly Jitter material (repo search 2026-12-19). The angle (a corpse with a fake life fools the enemy, pocket litter, the name added to the grave) is a bizarre-event story, not a campaign account, and the topic is on CHANNEL.md's own candidate list. Fit: met. L10-L12 lean toward campaign outcome; keep the pictures on the trick, not on battle.

Mandatory requirements M1-M5: **not met**: M1 (L10, L11 overclaim the ledger; L12 drawn empty beach; L10 drawn "BELIEVED" stamp), M4 (read-aloud checklist not done; L08 fragment; L08/L09 same first word; word budget), M5 (runtime estimate inaccurate: 133 words is 45.4 s or more of speech; style check min_numbers 2 not met). M2 met (S1 and S2 opened, with URLs and the access date; note C11 rests on S2, tier 3, alone). M3 met (spine in 04-draft; hook answered L02-L04; not shuffleable).
Automatic rejections: **R3** (L10 "reached", "believed"; L11 tanks and troops to Sardinia, as narrated and drawn), **R4** (L12 drawn empty beach), **R5** (only three valid hooks, three families, none scored). Not hit: R1 (L01 is not a banned opening; subject named in 3 words), R2, R6 (no copying found; the beat order is the event's own chronology), R7, R8, R9.
Advisory score: 70/100 (diagnostic only; no pass mark)
Verdict: BLOCKED (M1, M4, M5; R3, R4, R5)
Top changes for the next round:
1. 03-hooks.md: write and score at least five honest hooks from four or more families (try a fresher entry than the body ashore, e.g. the pocket litter or the 1997 grave), with scores and a reason for the choice.
2. L10/L11: tie the wording to the sources, e.g. L10 "Copies of his letters reached Germany, and the Germans fell for it." (add the S2 quotes to C09), and L11 "Tanks and troops went to Greece, and planes and ships to Sardinia." (S1). Redraw: no "BELIEVED" stamp, no tanks to Sardinia, no empty beach in L12.
3. L07+L08: merge into one sentence, e.g. "They filled his pockets with a fiancée's letters, a ring receipt and theatre ticket stubs." This fixes the fragment and the repeated first word, gives 12 lines, and saves words. Then rerun the stand-in estimate and record the true word count and runtime.
Changes since last round: n/a (round 1)

## Creative review: the-dead-man-with-the-letters
Creative review: pre-read only; owner decision pending.
Date: 2026-12-19
Reviewer: owner (pending)     Pre-read by: independent Gate C review agent (Claude)
Available to the reviewer: text only (no voice take or animatic)
Mandatory requirements M1-M5: NOT all pass (M1, M4, M5); per creative-review.md the review cannot start until they do. These are observations only.      Advisory score: 70/100, opening hook 15/20
1. Interesting:          partly - the corpse with a made-up life fooling Germany (L05-L08, L10) is a story people retell, but Operation Mincemeat is well known (a 2022 feature film and many Shorts), so the surprise rests on the details (L08 pocket litter, L13 the grave).
2. Opening curiosity:    yes - L01 gives a strong, odd picture and a sayable question ("why does a dead officer carry secret letters?"), though L02 answers it within about 3 s.
3. Progression holds:    partly - the plan reveal is spent by L04 (about 13 s); L07-L09 (pockets, then going back over the arrival) is the likeliest swipe point before the result at L10.
4. Ending delivers:      partly - L12 closes "did it work?" cleanly; L13 is a moving, verified coda, but it promises "his real name" and never says it, which may leave viewers wanting the one fact held back.
Gut, before thinking it through: would I keep watching after line 1? 7
Where the score and I disagree: the topic is stronger than a 70 suggests; most of the lost points are fixable wording and source issues, not a weak story.
Prediction vs our typical (stayed to watch, avg % viewed): same - strong first frame and a known-good story, offset by a familiar entry point and a slow middle (L07-L09).
Decision: none (pre-read only; owner decision pending)

## Review: the-dead-man-with-the-letters, round 2
Date: 2026-12-19
Reviewer: independent Gate C review agent (Claude, fresh session; did not see the drafting or the round-1 reviewer's work beyond this file)
Writer: StickFolkFacts writer (test run, 2026-12-19)
Draft reviewed: script.txt (12 lines) with writing/04-draft.md (round 2), 02-claim-ledger.md, 03-hooks.md (round 2), 01-research.md, and the labels and figures in shots.js, as on disk 2026-12-19
Planned runtime and words: 43.81 s (stand-in, `agents/narrate.py estimate`), **125 words** (recounted, pause tag excluded). At the planning rate of 2.7 wps that is 46.3 s, but 125 words sits inside the standard's 45 s budget (117-126 words), so the runtime check is met.

Checklist:
- Ledger exists, every line lists its ledger ids: **no**. L12 cites C12, and 02-claim-ledger.md has no C12 row. The C11 row runs into the "Drawn:" paragraph (the table is broken from line 17), and C12 appears only inside that paragraph.
- Five or more hooks from four or more families, scored; chosen hook honest, with a creative reason below the guideline: yes. Five honest hooks (H1 fam. 1, H2 fam. 8, H3 fam. 11, H4 fam. 7, H5 question), all scored 0-5 per criterion. H5 has no family label, but in substance it is family 4 (unusual problem). H1 is 25/30 with originality 2, and the reason for choosing it is written.
- 8 to 12 lines, one sentence per line, none over 20 words: yes (12 lines; longest L01, 14 words).
- Total words fit the planned runtime: yes (125 words, inside the 117-126 budget for 45 s; stand-in 43.81 s).
- First frame described: yes (03-hooks.md, 04-draft L01).
- Read-aloud checklist marked done: yes. Two ticks are generous, though: see Narration quality (lengths) and Clarity (L11 "them").
- Invented story labelled fiction: not applicable.

| Category | Max | Score | Band | Evidence (line ids) | Cap hit |
|---|---|---|---|---|---|
| Opening hook | 20 | 15 | Mid | L01 "A dead man in an officer's uniform washed ashore in Spain with secret letters." The subject is named in 3 words and moving at frame 0, and the gap ("why does a dead officer carry secret letters?") is open by word 14. L02 follows without a reset. It stays mid-band because the body on the beach is the usual way into Operation Mincemeat (03-hooks.md gives originality 2). | none |
| Curiosity and retention | 20 | 14 | Mid | "Why?" opens at L01 and is answered at L02-L04 (about 13 s). L05 opens a second gap ("a homeless man?") that L06 pays off, and "did it work?" holds from L04 to L09. The turn L04 sits at 30 % of the words. The L05-L06 reveal falls at 30-45 %, which only partly meets the 40-60 % rule. The round-1 flat stretch (L07/L08 doubled, L09 going back over the arrival) is gone. L08 still returns to the sea after L01 put him on the beach. | none |
| Story progression | 15 | 11 | Mid | The structure-4 order is clean: hook L01, plan L02-L04, the man L05-L06, the fake life L07, delivery L08, result L09-L11, last detail L12. L05 does not follow from L04: it jumps from the map back to the body, and the obstacle is never stated as a problem. Torn between 11 and 12, so 11. | none (runtime within 35-45 s) |
| Narration quality | 15 | 11 | Mid | Fixed since round 1: the fragment is gone, "really" is gone, key words fall last (L02 "purpose", L04 "Sicily", L06 "Martin", L09 "trick", L12 "grave"), and lengths range from 5 to 14. Rhythm fault: L08-L12 run 10, 11, 12, 12, 11 words, five lines in a row within two words of each other, which narration.md section 1 forbids. L09 says "German intelligence, and the Germans" with the word repeated. | none (no tells, no sentence over 20) |
| Clarity and simplicity | 10 | 7 | Mid | One idea per line, and "Allied" in L03 and "British intelligence" in L02 now name the sides. Two pronoun gaps: in L09 "Copies" has no noun (copies of what? The last letters mentioned are the fiancée's, in L07), and in L11 "none of them" comes straight after "the Allies", so on one hearing "them" can attach to the wrong group. | none |
| Visual storytelling potential | 10 | 7 | Mid | The first frame is strong, and every line has a visible change: the briefcase pops in (L01), the poison bottle tips (L05), the uniform pops on (L06), items drop into the pocket (L07), the submarine surfaces (L08), the forces move (L10), boats land (L11), the name is carved (L12). But the same sea map carries L03, L04, L10 and L11. And L09's "German reader" is drawn with the SPY2 kit, the same grey-suited figure as the British planner in L02, so with the sound off he looks like the planner smiling. | none |
| Ending and payoff | 10 | 7 | Mid | L12 "Fifty-four years later, his real name was added to his grave." lands on "grave" and calls back to L01's nameless body, and the name is now shown on screen. The plan's payoff is L11, though, so the script runs one quiet line past it. | none |
| Total | 100 | 72 | | | |

### Factual check: script.txt against 02-claim-ledger.md
S1 (National WWII Museum) and S2 (Wikipedia) were reopened on 2026-12-19. The quotes below are from those pages as fetched (through a page-reading tool, which quoted the exact words when asked).

**Sourcing note (new this round; round 1 missed it).** `writing-standard/research-workflow.md` section 2 puts Wikipedia in **tier 4, "Leads only ... Never cited"**. 01-research.md lists S2 as tier 3, which is wrong under the standard. Section 3 says a surprising claim (the hook, any death, any cause, any number) needs **two independent tier 1-3 sources or one primary source**. Every row in the ledger rests on S1 (tier 2) alone, or on S2 alone.

| Line | Verdict | Note |
|---|---|---|
| L01 | supported (single source) | C01. S1: "The body washed ashore in Huelva, Spain and was discovered by fisherman the morning of April 30, 1943." S2 has him picked up at sea, and the line stays inside both. It is the hook, so it needs a second tier 1-3 source. |
| L02 | supported | C02. |
| L03 | supported | C03. |
| L04 | supported | C04. |
| L05 | supported (single source) | C05. S1: "a homeless man from Wales who had died from eating rat poison". It is a death claim, so it needs a second tier 1-3 source. S2's body text says "probably" about the identity (advisory, as in round 1). |
| L06 | supported | C06. |
| L07 | supported | C07. S1: "letters from Martin's father and fiancé, ticket stubs from a play ..., a receipt for an engagement ring". |
| L08 | supported | C08. S1: "Seraph ... arrived off the coast of Spain on the 29th of April" and "The body was dropped in the ocean by the submarine's officers". The drawn "night sea" is not in S1, which gives no time. S2 gives "at 4:15 am on 30 April, Seraph surfaced", but S2 is tier 4. This is minor atmosphere: keep it once a citable source gives the time, or draw dim dawn. |
| L09 | **"Copies reached German intelligence": no citable source**; "fell for the trick": supported by S1 | S1 says only that the plan "counted on Spain ... giving Germany copies of the documents" and that Germany kept "asking for copies". That is intent and request, not receipt. Receipt ("shared copies of the documents with the Abwehr") is in S2 alone, which is tier 4. "Fell for the trick" is backed by S1: "Adolf Hitler declared that Sicily was not the next landing ... and that Greece and Sardinia must be reinforced". |
| L10 | supported (single source) | C10. S1: "the 1st Panzer Division moved from France to Greece along with 7 infantry divisions from Italy" and "Sardinia was also heavily reinforced with aircraft and naval elements". The round-1 Sardinia-tanks error is fixed in both words and picture. It is a cause claim, so it needs a second tier 1-3 source. |
| L11 | **no citable source; wording looser than the ledger** | C11 rests on S2 alone ("German reinforcements were shifted to Greece and Sardinia ...; Sicily received none"). S1 says nothing about forces in Sicily. The ledger's safe wording is "None **of those forces** were in Sicily". The script says "none **of them**", straight after "the Allies", which a listener can hear as "no German forces were in Sicily". That is larger than S2's own scope, which covers only the shifted reinforcements. German divisions did fight in Sicily: this is the reviewer's background knowledge, not from an opened source. The picture (forces staying at GREECE and SARDINIA, boats at SICILY) is safe. |
| L12 | supported, but **no ledger row** | S1: "It was not until 1997 that Major Martin's real identity was revealed" and "the Commonwealth War Graves Commission added Glyndwr Michael's name to the grave in Huelva." 1997 - 1943 = 54 (type D). S2: "Glyndwr Michael served as Major William Martin RM". The drawn "GLYNDWR MICHAEL" under "MAJOR WILLIAM MARTIN" is a fair simplification of that postscript. The ledger has no C12 row, so the narration, the "1997" and "54 years later" labels and the drawn name are not on file. |

### CHANNEL.md rules
- **Pillar shape (history):** opens on the moment (L01), not a date. Follows one decision. Want L03, action L06-L08, result L09-L11, verified last detail L12. Met. The obstacle (L05) is still implied rather than stated: advisory.
- **Guardrails:** no invented dialogue or quotes. Names: William Martin (narrated) and Glyndwr Michael (drawn on the grave), so 2 (Hitler removed). Numbers: 54 (spoken), 1943 and 1997 (labels), so 3, at most 4. Met. WWII: plain grey suits and a khaki officer kit with no insignia, no gore, the body's eyes closed, a plain poison bottle that tips over with nobody drinking. Met.
- **Style checks (style.json):** min_numbers 2 met (54, July 1943, 1997). max_characters 3 met as drawn (MARTIN, SPY1, SPY2), but only because SPY2 is reused as the German reader in L09 (see Visual).
- **Poly Jitter overlap:** same as round 1. It is a bizarre-deception story with no battle scene: L11 shows schematic boats on a map. Met.

Mandatory requirements M1-M5: **not met**: **M1** (L11 "none of them" is looser than C11's safe wording and invites a claim larger than the source), **M2** (no C12 row; C09's "copies reached German intelligence" and C11 rest only on Wikipedia, which is tier 4 and never cited; the surprising claims in L01, L05, L10, L11 and L12 have one citable source where section 3 requires two). M3 met (spine in 03/04; hook answered L02-L04; not shuffleable). M4 met (checklist done; no sentence over 20; narration and clarity mid band; L01 not banned). M5 met (every line shows a change; 3 character kits; runtime 43.81 s stand-in; min_numbers met; no copying).
Automatic rejections: **R3** (L12 and its labels and drawn name: no ledger row; L09 "Copies reached German intelligence" and L11: no citable source, so not properly safe). Not hit: R1, R2, R4 (the L11 picture is safe; the narration risk is filed under M1), R5 (five honest hooks, four families plus a question), R6, R7, R8, R9.
Advisory score: 72/100 (diagnostic only; no pass mark)
Verdict: BLOCKED (M1, M2; R3)
Top changes for the next round:
1. 02-claim-ledger.md: restore row C12 ("In 1997 the Commonwealth War Graves Commission added Glyndwr Michael's name to Major William Martin's grave in Huelva; 54 = 1997 - 1943 (D); drawn: GLYNDWR MICHAEL under MAJOR WILLIAM MARTIN; labels '1997', '54 years later'", S1 quote above). Move the "Drawn:" note out of the C11 row so the table renders. Drop the stale fisherman from C08.
2. Sources: relabel S2 as tier 4 (lead only, not cited). Open at least one more independent tier 1-3 source (for example the CWGC casualty record for the grave, the IWM or National Archives account, a newspaper of record, or Macintyre's book) and add it to C01, C05, C09, C10, C11 and C12. It must support the receipt of copies by German intelligence and that the shifted forces did not go to Sicily. If no citable source supports the receipt, L09 becomes "Germany kept asking Spain for copies, and then fell for the trick." (S1: "Germany asking for copies"; Hitler "declared that Sicily was not the next landing"). If no citable source supports C11, cut L11 to what the sources support.
3. L11: "When the Allies landed that July, none of those forces were in Sicily." (13 words; matches C11 as worded; removes the "them" = Allies misreading).
Also advised (not blocking): L09 "Copies of the letters reached German intelligence, and the Germans fell for the trick." (or drop "German" before intelligence, so the word is not said twice). Break the L08-L12 run of 10-12-word lines, for example by shortening L09 or L12. In L09, do not reuse the SPY2 planner kit for the German reader: show the German side without a face (hands, a stamped file on a desk labelled "Germany") to stay at 3 characters. Label H5 with its family (4).
Changes since last round:
- L01-L04, L06: unchanged except "Allied" (L03) and "British intelligence" (L02). These were round-1 optional notes, both taken.
- L05: "really" removed (round-1 tell). Fixed.
- L07+L08 (round 1): merged into L07 "Into his pockets went a fiancée's letters, a ring receipt and ticket stubs." Fixes the fragment and the repeated first word; 12 lines now. Fixed.
- L09 (round 1, fisherman going back over L01): dropped. Fixed.
- L10 (round 1 "Copies of his letters reached Germany, and Hitler believed them"), now L09: Hitler and the BELIEVED stamp removed; "fell for the trick" is now backed by S1. The receipt of copies still rests on tier-4 S2 (open, M2).
- L11 (round 1, tanks to Sardinia), now L10: "planes and ships to Sardinia" in words and picture, matching S1. Fixed (R3 cleared).
- L12 (round 1, empty beach), now L11: picture redrawn (forces stay at Greece and Sardinia). R4 cleared. The new wording "none of them" opens the M1 item above.
- L13, now L12: unchanged wording; the real name is now drawn on the grave. Its ledger row was lost (open).
- Hooks: 8 written, 3 struck, 5 honest in four families plus a question, all scored, with a creative reason for H1. R5 cleared.
- Words 133 to 125; stand-in rerun (43.81 s); labels "July 1943" and "1997" added. M5 cleared.
- Read-aloud checklist added and marked. M4 cleared.

## Creative review (round 2 pre-read): the-dead-man-with-the-letters
Creative review: pre-read only; owner decision pending.
Date: 2026-12-19
Reviewer: owner (pending)     Pre-read by: independent Gate C review agent (Claude)
Available to the reviewer: text, picture notes and shots.js labels (no voice take, no stills viewed)
Mandatory requirements M1-M5: NOT all pass (M1, M2). Per creative-review.md the review cannot start until they do. These are observations only.      Advisory score: 72/100, opening hook 15/20
1. Interesting:          partly - the corpse with a made-up life fooling Germany (L05-L07, L09-L10) is a story people retell, but Operation Mincemeat is well known (a 2021 film), so the surprise rests on L07 (the pocket items) and L12 (the grave).
2. Opening curiosity:    yes - L01 is an odd, clear picture with a question viewers can say aloud, though L02 starts answering it within about 3 s.
3. Progression holds:    partly - tighter than round 1 (one line per step, L07 merged). The likeliest swipe point is now L08-L09, where five lines of near-equal length and two map scenes in a row (L10, L11) flatten the rhythm before the payoff.
4. Ending delivers:      partly - L11 closes "did it work?", and L12 is a moving verified coda that now shows the real name on the stone. It is still a quiet line after the payoff.
Gut, before thinking it through: would I keep watching after line 1? 7
Where the score and I disagree: none. The story is stronger than its familiar opening suggests, and what remains to fix is sourcing and wording, not the story.
Prediction vs our typical (stayed to watch, avg % viewed): same - a strong first frame and a proven story, offset by a familiar entry point and a map-heavy second half.
Decision: none (pre-read only; owner decision pending)

## Review: the-dead-man-with-the-letters, round 3
Date: 2026-12-19
Reviewer: independent Gate C review agent (Claude; the same agent that wrote round 2; did not write or draft any script text)
Writer: StickFolkFacts writer (test run, 2026-12-19)
Draft reviewed: script.txt (12 lines) with writing/01-research.md, 02-claim-ledger.md, 03-hooks.md and 04-draft.md (round 3), and the shots.js labels and figures, as on disk 2026-12-19 22:14
Planned runtime and words: 43.81 s (stand-in), **125 words** (recounted, pause tag excluded; per line 14, 8, 11, 5, 11, 7, 13, 10, 12, 11, 12, 11). This sits inside the 117-126-word budget for 45 s.

Checklist: all yes.
- Ledger exists with one row per line (C01-C12), and every line lists its ledger id.
- Hooks: five honest hooks from five families (H5 is now labelled family 4), all scored, with a written creative reason for H1 (25/30, originality 2). H1 matches the new L01.
- 12 lines, one sentence each, longest 14 words.
- Words fit the runtime.
- First frame described.
- Read-aloud checklist marked.
- Not fiction.

Sources reopened 2026-12-19 (through a page-reading tool; I asked it to confirm each quote word for word):
- S3, Sky HISTORY: every phrase the ledger quotes was found, including "dragged aboard a Spanish sardine fisherman's boat", "laced with rat poison", "a receipt from a jeweler's shop in London for a diamond engagement ring", "two love letters from her", "steamed open, the contents rolled out and copied" (with "an agent of the Abwehr"), "persuaded Hitler to shift his attention to the Balkans", "1st Panzer Division to move from France to Salonika", "Sardinia's troop strength was doubled", "against the vastly reduced opposition", "in 1998 a postscript was added to the stone" and "In the early hours of the morning of April 30th 1943". Correction for 01-research.md: the page does name an author ("written by: BP Perry"), with no date shown. It calls him "a homeless drifter" but does not say he was Welsh. C05 does not cite S3 for "Welsh", so this is fine.
- S4, John Rickard, History of War (29 March 2018): all quoted phrases were found, including "a homeless Welshman, who died after drinking phosphorous rat poison", "The documents were found and copies sent to Germany", "'absolutely reliable' information", "the 1st Panzer Division was moved from France to Greece" and "even after the invasion of Sicily, the Germans were still convinced that Greece would be the next target". S4 does not mention reinforcements for Sardinia or the grave. The ledger does not cite S4 for either, so this is fine.
- S5, The Past (Taylor Downing, 8 November 2023): all three quotes were found. "several German units on the island had been misdirected elsewhere" is from an image caption.
- S1 (from round 2): as quoted.

Every line now has S1 plus at least one tier-3 source, or two tier-3 sources. Wikipedia is not cited. The ledger states both conflicts (washed ashore vs found at sea; 1997 vs 1998), and the narration uses the wording all sources support ("found off Spain", "In the 1990s").

| Category | Max | Score | Band | Evidence (line ids) | Cap hit |
|---|---|---|---|---|---|
| Opening hook | 20 | 15 | Mid | L01 "A dead man in an officer's uniform was found off Spain with secret letters." The subject is named in 3 words, and at frame 0 the body floats in the sea while a boat comes alongside. The gap ("why secret letters on a dead officer?") is open by word 14, and L02 follows without a reset. "Was found off Spain" is flatter than round 2's "washed ashore", and the entry point is still the usual one for this topic. | none |
| Curiosity and retention | 20 | 14 | Mid | "Why?" opens at L01 and is answered at L02-L04. L05 opens "a homeless man?" and L06 pays it off. "Did it work?" holds from L04 to L09. The turn L04 sits at 30 %, and the L05-L06 reveal at 30-45 %, which only partly meets the 40-60 % rule. | none |
| Story progression | 15 | 11 | Mid | The structure-4 order is clean (L01 hook, L02-L04 plan, L05-L07 the man and his fake life, L08 delivery, L09-L11 result, L12 last detail). L05 still jumps from the map back to the body without stating the obstacle. | none |
| Narration quality | 15 | 11 | Mid | No tells, key words last, lengths from 5 to 14 words, and "Germany ... Berlin" removes round 2's repeated word. L08-L12 still run 10, 12, 11, 12, 11 words: five lines in a row within two words of each other (narration.md section 1). "Off Spain" is said in L01 and again in L08. | none |
| Clarity and simplicity | 10 | 7 | Mid | L11 is now clear: "those forces" refers back to L10. In L09, "Copies of the letters" comes right after L07's "a fiancée's letters", so a listener can hear the love letters as the ones copied (S3 and S4 mean the official documents). "Berlin" stands for the German leadership; it is understood but is one small step. | none |
| Visual storytelling potential | 10 | 7 | Mid | Every line has a visible change. L09 now shows the copies sweeping to the "Germany" label, with no borrowed face. L11's rings on GREECE and SARDINIA on "elsewhere" show the payoff with the sound off. But the same sea map carries L03, L04, L10 and L11, and the video draws four characters (see M5), so the high band is out of reach. | none |
| Ending and payoff | 10 | 7 | Mid | L12 lands on "grave" and calls back to L01's nameless body, and the name is shown on the stone. "In the 1990s" is honest but loses round 2's felt span ("Fifty-four years later"), and the plan's payoff is L11, so L12 is a quiet coda. | none |
| Total | 100 | 72 | | | |

### Factual check: script.txt against 02-claim-ledger.md
| Line | Verdict | Note |
|---|---|---|
| L01 | supported | C01. S3 "dragged aboard a Spanish sardine fisherman's boat" and "dressed in the uniform of a Royal Marines officer"; S4 "found by a Spanish fisherman"; S1 "washed ashore in Huelva". "Found off Spain" stays inside all three. The drawn fisherman's boat is backed by S3 and S4. |
| L02 | supported | C02. S3 "the cunning of British intelligence"; S4 "in the hope that the Spanish would pass on the 'confidential' documents". |
| L03 | supported | C03. S4 "convince the Germans that the real Allied target was Greece, with diversionary attacks into Sardinia"; S5 "would be either Sardinia or Greece"; S1. |
| L04 | supported | C04. S4 "Sicily was the next Allied target"; S5; S1. |
| L05 | supported | C05. S1 "a homeless man from Wales who had died from eating rat poison"; S4 "a homeless Welshman, who died after drinking phosphorous rat poison". |
| L06 | supported | C06. S4 "a new identity as 'Major William Martin'"; S1. The "Royal Marines" label is backed by S1 and S3. |
| L07 | supported | C07. S1 (fiancée's letters, ticket stubs, ring receipt); S3 (ring receipt, "two love letters"); S4 ("private letters, receipts and theatre tickets"). |
| L08 | supported | C08. S4 "loaded onto the submarine HMS Seraph, and on 30 April he was set adrift at sea"; S3 "a British submarine surfaced off the coast of Spain". The night picture is backed by S3 ("In the early hours of the morning") and the "April 1943" label by S1, S3 and S4. |
| L09 | supported | C09. S4 "The documents were found and copies sent to Germany"; S3 the letter "copied" with an Abwehr agent present; S3 "persuaded Hitler to shift his attention to the Balkans"; S1 Hitler "declared that Sicily was not the next landing". The only risk is the wording "the letters" (see Clarity). |
| L10 | supported | C10. S1 (1st Panzer Division and 7 infantry divisions to Greece; Sardinia "heavily reinforced with aircraft and naval elements"); S3 ("1st Panzer Division ... to Salonika"; "Sardinia's troop strength was doubled"); S4 (Panzer division to Greece). The drawn plane and ships for Sardinia are backed by S1. |
| L11 | supported | C11. "Those forces" are L10's. S5 "several German units on the island had been misdirected elsewhere"; S3 "against the vastly reduced opposition"; S4 Germans "still convinced that Greece would be the next target". There is no claim that Sicily was undefended, in words or picture. The "July 1943" label is backed by S1 and S3. |
| L12 | supported | C12. S1 (1997, Commonwealth War Graves Commission added Glyndwr Michael's name); S3 ("in 1998 a postscript was added to the stone"). "In the 1990s" covers both. The drawn GLYNDWR MICHAEL under MAJOR WILLIAM MARTIN is backed by S1 and S3. |

### CHANNEL.md rules
- **Pillar shape (history):** met. It opens on the moment, follows one decision, runs want (L03), action (L06-L08), result (L09-L11), and ends on a verified last detail (L12).
- **Guardrails:** met.
  - No dialogue or quotes.
  - Names: William Martin (narrated) and Glyndwr Michael (drawn), 2.
  - Numbers: "1990s" (spoken), "April 1943" and "July 1943" (labels), 3.
  - Plain suits and uniforms with no insignia; no gore; the poison bottle only tips over; Hitler is not named or drawn.
- **Style checks:** min_numbers 2 met. **max_characters 3: not met.** shots.js now draws four distinct characters: MARTIN, SPY1 and SPY2 (L02), plus FISHER, a stick figure with a face, rowing the boat in L01.
- **Poly Jitter overlap:** met. It is a bizarre-deception story, and the landing is schematic boats on a map.

Mandatory requirements M1-M5: **not met: M5** (four characters in the video: FISHER in L01 plus MARTIN, SPY1, SPY2; STANDARD.md section 4 says "Characters on screen: 3 at most in a video", qc-scorecard M5 says "3 characters at most", and style.json says max_characters 3). M1 met (every narrated, labelled and drawn fact matches the ledger; no R3, R4 or R8). M2 met (every claim has two opened tier 1-3 sources, with URLs and access date; Wikipedia is a lead only; conflicts are worded around). M3 met. M4 met (checklist done; no sentence over 20 words; L01 not banned; narration and clarity mid band).
Note on M5: round 1 read the limit as "3 on screen at once" and passed a fisherman. Round 2 counted characters across the whole video, as STANDARD.md does, and the writer removed the German reader's face to meet it. The fisherman added back in L01 breaks that same count.
Automatic rejections: none (R1-R9 not hit).
Advisory score: 72/100 (diagnostic only; no pass mark)
Verdict: BLOCKED (M5)
Fix (picture only; no change to narration, ledger, captions or timing): in shots.js shot 1 (L01), remove the `drawStick(ctx, C(FISHER, ...))` figure. Keep the rowboat coming alongside, empty or with only an oar or boat hook reaching toward the body, so no head or face is shown. Alternatively, draw one planner in L02 instead of two (remove SPY2). Then rerun the stills check. Per qc-scorecard section 5 this was the last scored round. Whether a picture-only fix may be re-checked without a fourth round is the owner's or coordinator's call, not the reviewer's.
Also advised (not blocking):
- L09 "Copies of the secret letters reached Germany, and Berlin fell for the trick." (13 words; ties the copies to L01, not to the fiancée's letters in L07).
- Break the L08-L12 run of 10-12-word lines.
- Avoid saying "off Spain" in both L01 and L08: drop it from L08, since the "Off Spain" label already shows it.
- 01-research.md: S3 does name an author (BP Perry); note whether S3, S4 and S5 depend on the same origin (research-workflow section 3, independence).
- Check that Mark reads "1990s" as "the nineteen-nineties" in the real take.
Changes since last round:
- Ledger: rebuilt, one row per line. C12 is restored. Wikipedia is a lead only. S3, S4 and S5 were added and opened, and their quotes check out. Fixes round 2's M2 and R3.
- L01: "washed ashore in Spain" became "was found off Spain" (source conflict worded around); the picture is now the body at sea with a fisherman's boat. The fisherman figure is the new M5 failure.
- L09: "Copies of the letters reached Germany, and Berlin fell for the trick." Receipt is now backed by S4 and S3, and belief by S3 and S1. The second face is removed. Fixed.
- L10: "more forces to Sardinia" (S1 and S3). Fixed.
- L11: "When the Allies landed in Sicily that July, those forces were elsewhere." "Those forces" refers clearly back to L10, and S5, S3 and S4 support it. Fixes round 2's M1.
- L12: "In the 1990s, his real name was added to his grave." Source conflict (1997 vs 1998) worded around; the "1997" and "54 years later" labels removed. Fixed.
- Labels: "April 1943" (L08) and "July 1943" (L11) added; min_numbers is met.

## Creative review (round 3 pre-read): the-dead-man-with-the-letters
Creative review: pre-read only; owner decision pending.
Date: 2026-12-19
Reviewer: owner (pending)     Pre-read by: independent Gate C review agent (Claude)
Available to the reviewer: text, picture notes and shots.js (no voice take, no stills viewed)
Mandatory requirements M1-M5: NOT all pass (M5, picture only). Per creative-review.md the review cannot start until they do. These are observations only.      Advisory score: 72/100, opening hook 15/20
1. Interesting:          partly - a corpse given a fake life that moved German tanks (L05-L07, L10) is a story people retell, but Operation Mincemeat is well known, so the surprise rests on L07 (the pocket items) and L12 (the grave).
2. Opening curiosity:    yes - L01 is an odd, clear picture (a uniformed body at sea, a boat coming) with a question viewers can say aloud. "Was found off Spain" is a little flatter than "washed ashore".
3. Progression holds:    partly - one step per line and sourced throughout. The likeliest swipe point is L08-L11: four lines of near-equal length, and the map shown twice in a row.
4. Ending delivers:      partly - L11 closes "did it work?" with a clear picture (rings on Greece and Sardinia), and L12 is a moving, verified coda, now less precise ("the 1990s").
Gut, before thinking it through: would I keep watching after line 1? 7
Where the score and I disagree: none.
Prediction vs our typical (stayed to watch, avg % viewed): same - a strong first frame and a proven story, offset by a familiar entry point and a map-heavy second half.
Decision: none (pre-read only; owner decision pending)
