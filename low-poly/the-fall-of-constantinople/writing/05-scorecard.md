# 05 Scorecard (Gate C)

## Round 1 (independent reviewer)

Date: 2026-12-21
Reviewer: independent review agent (fresh context; did not take part in drafting)
Writer: Poly Jitter writer session
Draft reviewed: `script.txt` and `writing/04-draft.md` as of 2026-12-21 (L00-L12), with `01-research.md`, `02-claim-ledger.md`, `03-hooks.md` and `caption.txt`
Planned runtime and words: 201 words, about 74 s at 2.7 w/s (Kokoro stand-in estimate 71.5 s; the real voice is Bryce)
Spot-check: Wikipedia "Fall of Constantinople" was re-opened on 2026-12-21. World History Encyclopedia returned HTTP 403, so its claims are judged as the writer summarised them.

### Pre-score checklist
- Ledger exists and every line lists its ledger ids: **yes**.
- Five or more hooks from four or more families, scored on the 30-point rubric: **no**. See R5 below.
- One sentence per line and no line over 20 words: **yes**. L06 is exactly 20 words.
- Estimated length under 180 s: **yes** (about 74 s).
- First frame described: **yes** (L00: an army in front of the triple walls).
- Read-aloud checklist (`narration.md` section 9) marked done: **no**. The draft has an "Ear pass" note but no checklist, and the checklist fails on L02 and L07 (two numbers each).
- Fiction labelled: not applicable.

The review continues so the writer knows where the script stands.

### Sourcing adequacy
World History Encyclopedia (a named author, Mark Cartwright; tier 3) cross-checked against Wikipedia is adequate for a well-documented event like this. Most claims have both sources. Claims that rest on WHE alone, as summarised: C10 (day and night repairs), C12 ("dozens", 70 ships), C13 (three waves), C16 and C17. The re-opened Wikipedia page does not give a ship count. These are acceptable from a named-author encyclopedia, with the exceptions below.

**Claims the sources do not support as recorded**
1. **C13 / L07 "At dawn".** Wikipedia says the opposite: "Shortly after midnight on Tuesday 29 May, the offensive began." The ledger marks C13 as F and cites WP-FALL, but WP-FALL contradicts the timing. The sources disagree, so the claim is T and needs the loosest wording. The L07 shot ("DAWN" sky) has the same problem.
2. **C1 ledger note on 1204.** The research and the ledger say the crusaders "got in through an open door, not through the walls". Wikipedia says the Fourth Crusade took the city "by breaching the Golden Horn Wall" after going around the land defences. L00's wording, "turned back army after army", is still true, because it does not claim the walls never failed. The reasoning in the ledger is wrong, though, and must be corrected. The WHE "open door" detail may be a mix-up with the 1453 Kerkoporta story; that could not be checked (403).
3. **Label "Golden Horn" (L06 shot).** This label is not in the ledger's label list. WP-FALL supports it, but it needs a row.
4. **"Minarets rise on 'mosque'" (L10 shot).** This drawn fact has no ledger row. Several minarets appearing in 1453 is anachronistic: the minarets were added over the following decades and century. Show one minaret at most, or none, and add a row for whatever is shown.
5. **caption.txt line 1, "the walls of Constantinople held".** This says more than L00 does: it implies the walls never failed, and that conflicts with 1204.
6. **C19 "the end of the Byzantine Empire".** This is supported (the WP infobox says "Fall of the Byzantine Empire"; the text says "the effective end of the Roman Empire"). Optional note: the Morea and Trebizond held out until 1460-61. The L11 map should not show the city as the only Byzantine land unless the ledger says so.

Everything else matches the ledger: C2 (age 21), C4 (WP: 50,000-80,000), C6 (WP: Orban "tried to sell his services to the Byzantines, but they were unable to secure the funds"), C8 (WP: about 7,000), C11 and C12 (chain; ships dragged over the hill into the Golden Horn), C14 (WP: "grievously wounded ... his evacuation ... caused a panic"), C18 (WP: new capital), C20.

### Mandatory requirements
| Code | Result | Reason (line ids) |
|---|---|---|
| M1 Factual accuracy | **FAIL** | L07 "At dawn" is contradicted by an opened source (R3). The L10 drawn minarets have no ledger support |
| M2 Source verification | **FAIL** | C13 is marked F although its sources disagree. The L06 label "Golden Horn" and the L10 minaret have no ledger rows. The ledger gives source ids, not URLs. The URLs and access date are in `01-research.md`, which is acceptable |
| M3 Coherent storytelling | **FAIL (paperwork)** | No spine sentence or structure choice at the top of `03-hooks.md` (STANDARD step 2). The story itself is coherent: L00 to L12 is a causal chain, and the hook is answered at L09 and L12 |
| M4 Clear narration | **FAIL** | R1: the hook's subject "walls" lands at 2.30 s in the stand-in (`words.json`), after the 2.0 s limit, because L00 opens with "For more than a thousand years". The read-aloud checklist fails: L02 has two numbers, and "fourteen fifty-three ... fifty thousand" puts "fifty" twice in one line; L07 has two numbers (twenty-ninth, three); L08 has three commas (two at most); L08 and L09 both start with "The" |
| M5 Production feasibility | PASS | Every line has something to show. Named characters: 3 (Mehmed, Constantine, Giustiniani; the cannon maker is unnamed). Length about 74 s. No copied beats or catchphrases seen |

### Automatic rejections
| Code | Result | Reason |
|---|---|---|
| R1 Weak opening | **FAIL** | First-two-seconds rule: "walls" is said at 2.30 s. Frame 0 is fine. L00 is not a banned opening or a date, but a duration comes first |
| R2 Broken promise | pass | "Came to take the city" (L01) is paid at L09. The walls callback is paid at L12 |
| R3 Unsupported fact | **FAIL** | L07 "At dawn" (C13). L06 label "Golden Horn" and L10 minarets have no ledger rows |
| R4 Invented drama | pass | "Panic spread" (L08) is sourced. The empty coffer in L03 is a fair picture of "could not pay" |
| R5 Hooks not done | **FAIL** | `03-hooks.md` strikes H1 and H6. By the writer's own notes, H3 ("broke" overstates) and H5 ("sailed" is wrong) also fail honesty, and struck hooks do not count. That leaves two honest hooks (H2, H4). None is scored on the 30-point rubric, and the family names used ("contrast", "stakes", "image") are not among the eleven |
| R6 Copying | pass | Nothing seen |
| R7 Greeting, summary, moral, request | pass | L11 states an outcome with new information. It is not a moral |
| R8 Unlabelled fiction | pass | |
| R9 Unsafe content | pass | |

### Channel rules (LOW-POLY.md, brief)
| Rule | Result | Note |
|---|---|---|
| Opening: actor and act, not a date | pass, weak | The actor is "the walls" (not a person); the act is "turned back". A duration comes first; fix 1 reorders the line |
| Names the person, place and year | pass | Mehmed (L01), Constantinople (L00), fourteen fifty-three (L02) |
| Resolved ending linked to today | pass | L09 to L11 give the outcome. L12 says the walls still stand in Istanbul, an echo of the first shot |
| No invented quotes or feelings | pass | "Panic spread" is sourced. There are no quotes |
| Disputed claims marked | **partly** | L09 "is believed" and the loosest numbers in L02 and L04 are good. L07's timing is disputed but is narrated as fact |
| Non-graphic | pass | L08: no blood, no blow shown. L09: crowd and smoke. Flag stripes only |
| At most 3 named characters | pass | Exactly 3 |
| Tone | pass | Serious, no hype, one dry line (L03). "Great" appears twice (L06, L10) |
| Say-it-as-written numbers | pass | Years, ordinals and counts are in words. British "harbour" is used throughout |
| Title 3-6 words | pass | "The Fall Of Constantinople" |

### Advisory score (diagnostic only; no pass mark)
| Category | Max | Score | Band | Evidence (line ids) | Cap hit |
|---|---|---|---|---|---|
| Opening hook | 20 | 12 | Mid | L00's subject arrives at word 8 (2.30 s). The thousand-year-walls angle is the usual one for this topic. The gap (how does a 21-year-old take them?) only opens in L01. The first frame is strong | - |
| Curiosity and retention | 20 | 14 | Mid | New gaps at L03 (the maker offered the guns to the defenders first), L06 (ships over a hill, the turn at about 50%) and L08 (the commander falls, panic). The title and common knowledge give away the outcome, so it is a "how", not a "whether". L04 and L05 are standard siege beats | - |
| Story progression | 15 | 12 | High (low end) | Clear cause and effect from L00 to L12: cannons (L02), defenders few (L04), bombardment (L05), chain answered by overland ships (L06), final attack (L07), wound and panic (L08), breach (L09). It escalates to the end. L03 is a side step, but it pays off | - |
| Narration quality | 15 | 9 | Mid | No short sentence anywhere (all lines are 12-20 words). L03-L05 run 17/15/17 words. L02 and L07 have two numbers each, and the script has about 7 numbers (4 at most). L08 has three commas. L08 and L09 both start with "The". L00 opens with a duration, close to the "for centuries" tell | - |
| Clarity and simplicity | 10 | 6 | Mid | "Byzantines" (L03) and "Ottomans" (L09) are never introduced as the two sides. "Genoese" (L08) is a side detail. L06 carries a cause and its effect in 20 words | - |
| Visual storytelling potential | 10 | 8 | High (low end) | Every line has a subject and a visible change. The L00 first frame is strong. L06 (map chain, ship on rollers) and L12 (the empty echo of L00) carry the story with the sound off. L04 and L11 are the most static | - |
| Ending and payoff | 10 | 8 | High (low end) | L12 calls back to L00's walls, adds a turn (the city fell, the walls survive) and lands on "Istanbul" | - |
| **Total** | 100 | **69** | | | none |

### Creative review pre-read (advisory; the GO belongs to the owner)
Available to the reviewer: text only (the Kokoro stand-in timing was read; no voice take was listened to).
1. **Interesting:** partly. This is an over-told topic. The fresh, true details are L03 (the cannon maker offered his guns to the defenders first), L06 (warships hauled over a hill) and L11 (the last piece of the Roman Empire ended in 1453). The L11 fact is likely the biggest surprise for most viewers, and it sits in the second-to-last line.
2. **Opening curiosity:** partly. L00 and L01 set up a clear contrast (a thousand-year-old wall against a 21-year-old), but the walls angle is the stock way in, and the subject arrives late.
3. **Progression holds:** mostly yes. L03, L06 and L08 each turn the story. L04 and L05 are where a swipe is most likely.
4. **Ending delivers:** yes. L12 echoes the opening shot and links to today, with the key word last.
- Gut (would I keep watching after line 1?): 6/10.
- Where the score and I disagree: none. The score's weakest areas (hook, narration, clarity) are what I would fix.
- Prediction against our typical video: about the same. A famous topic and a clean build, but a familiar angle, and the title gives away the outcome.
- **Risks:** Bryce's read of "Giustiniani". The L07 picture is set at dawn although the attack began after midnight. Too many minarets in L10. The L11 map could suggest nothing Byzantine was left. A dense run of numbers in L00 to L07.

Creative review: pre-read only; owner decision pending (on the rendered video).

### Verdict: **NOT READY** (blocked: M1, M2, M3, M4; R1, R3, R5)

**Required fixes**
1. **L00 (R1).** Put the subject first: "The walls of Constantinople had turned back army after army for more than a thousand years." (16 words. "Walls" is word 2. The line ends on "thousand years", which sets up L01's "twenty-one-year-old".) Update `03-hooks.md` and `04-draft.md` to match.
2. **L07 (M1, R3).** The sources disagree on the timing (WP: shortly after midnight; WHE: at dawn). Use: "In the early hours of the twenty-ninth of May, the final attack began." Show the three waves on screen. Alternatively: "...the final attack came, wave after wave." Retype C13 as T, with both timings and both sources. Change the shot to night turning to dawn.
3. **L02 (M4).** Keep one number per line and remove the "fifty-three / fifty thousand" clash: "In fourteen fifty-three, he brought a vast army and giant cannons." The crowd shows the scale. L04's "fewer than ten thousand" keeps the contrast.
4. **L08-L09 (M4).** Too many commas and two lines in a row start with "The". Split into three lines:
   - L08: "The commander of the land walls, Giovanni Giustiniani, was badly wounded and carried away."
   - L08b: "Panic spread, and the Ottomans broke in."
   - L09: "Constantine is believed to have died in the fighting."
   This also gives the script its first short sentence, at the turn. Re-anchor the shots in `story.js`.
5. **Hooks (R5).** Bring `03-hooks.md` up to five or more honest hooks from four or more of the eleven `hooks.md` families, each scored 0-5 on the six criteria (30 points). Record the choice, and if it is under 24, write the creative reason. Honest candidates:
   - Unexpected consequence: "The man who cast the sultan's biggest gun had first tried to sell his guns to Constantinople." (C6)
   - Unusual problem: "Blocked by a chain across the harbour, a sultan had his warships dragged over a hill." (C11, C12)
   - Result first: "The last piece of the Roman Empire fell to a twenty-one-year-old sultan." (C19, C2)
6. **Spine (M3).** Add the spine sentence and the chosen structure (consequences and survival: a siege) at the top of `03-hooks.md`.
7. **Ledger (M2).**
   - Add a row for the label "Golden Horn" (WP-FALL).
   - Add a row for the L10 minaret, or cut it. Show one at most, not "minarets rise".
   - Correct the C1 note: WP says the 1204 crusaders breached the Golden Horn sea wall. L00's wording stays.
8. **caption.txt line 1.** Replace "held" with wording that does not claim the walls never failed, for example: "For a thousand years the walls of Constantinople turned back army after army, until a 21-year-old sultan arrived with giant cannons."
9. **Read-aloud checklist.** Mark it done in `04-draft.md` after the fixes, and check that no line has more than one number.

**Optional suggestions**
- L01: "a twenty-one-year-old Ottoman sultan" introduces the Ottomans before L09.
- L03: "Their maker had first offered his guns to the city's emperor, who could not pay his price." This drops the unexplained "Byzantines" and sets up Constantine for L04.
- Narration: after the fixes, aim for about 4 numbers in the whole script. Break the L03-L05 run of same-length lines. Use "great" only once (L06 or L10).
- Consider the result-first hook ("The last piece of the Roman Empire fell...") against the walls hook. It is the less familiar entry point for this topic.
- C19: note that the Morea and Trebizond held out until 1460-61, and keep the L11 map consistent with that.
- Put the source URLs in the ledger rows, not only in `01-research.md`.
- Have the owner check Bryce's "Giustiniani". If it fails, rely on the label and say "their commander".

## Round 2 (independent reviewer)

Date: 2026-12-21
Reviewer: the same independent review agent as round 1 (not the writer). Its round 1 numbers were known, so this rescore is not blind. Each category was scored again from the lines.
Draft reviewed: `script.txt` (L00-L13), `caption.txt`, `02-claim-ledger.md` (C1, C4 and C13 changed; C23-C25 new), `03-hooks.md` (rewritten) and `04-draft.md` (new rows and the read-aloud checklist), all as of 2026-12-21
Planned runtime and words: 201 words, about 74 s at 2.7 w/s
Spot-check: Wikipedia "Hagia Sophia" was opened on 2026-12-21. It says: "Before 1481, a small minaret was erected on the southwest corner of the building, above the stair tower." That supports C24 as written. Mehmed's wooden minaret over a half dome is also mentioned there, so one small minaret is a fair picture.

### Changes since round 1 (as checked)
- L00 now starts with the subject. "Walls" is word 2, at about 0.5 s; R1 is fixed.
- L02 says "a vast army" (one number).
- L07 says "In the early hours". C13 records both timings, and C25 puts the picture at night.
- The old L08-L09 is now three lines: L08 Giustiniani, L09 "Panic spread, and the Ottomans broke in." (7 words), L10 Constantine.
- `03-hooks.md` now has a spine, a structure choice (4, Historical story, over 7), six scored hooks from six families, three struck hooks, and a written creative reason for choosing H1 at 23/30.
- The ledger has new rows: C23 (the "Golden Horn" label), C24 (one minaret) and C25 (the night assault). The C1 note now gives both 1204 accounts.
- The caption now uses "turned back army after army".

### Checklist
All yes, except one item: the read-aloud checklist is marked done, but its line "One number per line" is not true for L07 ("twenty-ninth" and "three waves").

### Mandatory requirements
| Code | Result | Reason (line ids) |
|---|---|---|
| M1 Factual accuracy | PASS | The L07 timing (C13) is now worded loosely enough for both sources, and the shot (C25) matches it. The minaret (C24) was verified. Every label is in the ledger |
| M2 Source verification | PASS | Every narrated, labelled and drawn fact has a row and an opened source. C13 shows how the sources disagree |
| M3 Coherent storytelling | PASS | The spine and structure are recorded. The causal chain runs from L00 to L13, and the hook is answered at L09 and L13 |
| M4 Clear narration | **FAIL (one item)** | L07 still has two numbers ("twenty-ninth", "three"), so the checklist item is ticked wrongly. The other items now pass: 20 words at most per line (L06 is exactly 20), two commas at most per sentence, no two neighbouring lines with the same first word, and no tells |
| M5 Production feasibility | PASS | 3 named characters. Every line has a picture. About 74 s |

### Automatic rejections
R1 pass (L00). R2 pass. R3 pass. R4 pass. R5 pass (six scored hooks, six families; H1 at 23 is allowed because the creative reason is written). R6 pass. R7 pass. R8 pass. R9 pass.

### Channel rules
All pass. Disputed claims are now marked (L04 "fewer than", L07 "early hours", L10 "is believed"). The rest is unchanged from round 1: actor and act in L00, no date first, person/place/year, the resolved ending with today in L13, non-graphic L08-L10, 3 named characters, serious tone, numbers written as said, British spelling throughout.

### Advisory score (diagnostic only; no pass mark)
| Category | Max | Score | Band | Evidence (line ids) | Cap hit |
|---|---|---|---|---|---|
| Opening hook | 20 | 14 | Mid | L00 names "walls" at word 2, over a strong first frame. The past perfect "had turned back" opens the question "what got through?", which L01 sharpens. It is still the usual angle for this topic (the writer scores Originality 2) | - |
| Curiosity and retention | 20 | 14 | Mid | New questions open at L03, L06 and L08. The title gives away the outcome, so the question is how, not whether. L04 and L05 remain standard siege beats | - |
| Story progression | 15 | 12 | High (low end) | Each line is caused by the one before. The L08-L10 split makes the collapse a three-step escalation (wound, panic, breach, then the emperor's death) | - |
| Narration quality | 15 | 10 | Mid | Better: one number in L02, a short line at the turn (L09, 7 words), varied first words. Still: L07 has two numbers, the script has 6 numbers (4 at most), L03-L05 run 17/15/17 words, and "great" appears in L06 and L11 | - |
| Clarity and simplicity | 10 | 6 | Mid | "Byzantines" (L03) and "Ottomans" (L09) are still never introduced as the two sides. "Genoese" (L08) is a side detail | - |
| Visual storytelling potential | 10 | 8 | High (low end) | Every line has a subject and a change. The night assault (L07-L09) and the one-minaret shot (L11) are now accurate. L12 (map) is the most abstract | - |
| Ending and payoff | 10 | 8 | High (low end) | L13 echoes the first shot, links to today and ends on "Istanbul". L12 gives the stakes one line earlier | - |
| **Total** | 100 | **72** | | | none |

### Creative review pre-read (advisory; the GO belongs to the owner)
This is unchanged from round 1 in substance.
- Interesting: partly. L03, L06 and L12 carry the less-known facts.
- Opening curiosity: partly. The opening is clearer, but it is the familiar angle.
- Progression holds: yes. L08-L10 now land faster.
- Ending delivers: yes (L13).
- Gut: 6/10.
- Prediction against our typical video: about the same.
- Risks: how Bryce says "Giustiniani", and the dense numbers in L00-L07.

Creative review: pre-read only; owner decision pending (on the rendered video).

### Verdict: **NOT READY** (M4, one line)

**Required fix**
1. **L07:** one number only. Use "In the early hours of the twenty-ninth of May, the final attack came, wave after wave." (16 words) or "...the final attack began." Keep the three waves in the picture (C13 still covers it), and leave the checklist ticked only once the line is true.

Once this change is made, the script is READY for the owner's creative review. No other rescoring is needed for a one-line wording change that keeps the ledger as it is.

**Optional**
- Update the stale "Ear pass" note in `04-draft.md`: it still says "fifty thousand".
- Introduce the two sides: "a twenty-one-year-old Ottoman sultan" (L01), and "to the city's emperor, who could not pay his price" (L03).
- L10 picture: put the flag over the breach, not "where he stood". The place of Constantine's death is not known.
- Use "great" only once (L06 or L11). Break the 17/15/17-word run in L03-L05.

## Writer's response to round 2 (2026-12-21)
- Required fix 1 applied: L07 is now "In the early hours of the twenty-ninth of May, the final attack came, wave after wave." The three waves stay in the picture (C13). The read-aloud checklist was re-ticked with this change.
- Optional fixes applied: the Ear pass note was corrected; "great" is now said once (L11 "the church of Hagia Sophia"); the L10 flag goes up over the breach and the draft says where he died is not known.
- Optional fix not applied: naming the sides in L01 and L03 ("the city's emperor ... he could not pay his price" gives two "he"s in one line). The labels and colours carry the two sides.

## Result
- Gate C: **passed after 2 review rounds** (the reviewer said no rescore was needed after this fix). Advisory score 72/100 (round 2, not blind).
- Creative review: pre-read only; owner decision pending (on the rendered video).
