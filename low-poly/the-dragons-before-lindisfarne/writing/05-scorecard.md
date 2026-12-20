# Scorecard: The Dragons Before Lindisfarne

## Review: the-dragons-before-lindisfarne, round 1
Date: 2026-12-20
Reviewer: independent review agent (fresh session; did not see the drafting)
Writer: Poly Jitter writer session
Draft reviewed: script.txt (20:25), writing/01-research.md, 02-claim-ledger.md, 03-hooks.md, 04-draft.md (all 20:26). story.js appeared during the review (20:28) and was checked only for labels and blood.
Planned runtime and words: 42.2 s stand-in (narration/words.json: first word 0.20 s, last word ends 41.45 s), 117 words (counted by the reviewer, `<pause>` tags ignored), 11 lines. 117 words is inside the channel's 95 to 125, and 42 s is inside 35 to 45 s.
Line lengths: 15, 4, 11, 11, 13, 10, 10, 10, 13, 9, 11 (these match the draft's ear-pass note).

Checklist (qc-scorecard.md section 2):
- Ledger exists, every line lists its ledger ids: yes (L01-L11 map to C01-C12). Labels: C13 lists "Lindisfarne, 793", "Alcuin" and "St Cuthbert's church", but story.js uses "Northumbria, 793", "Lindisfarne", "Alcuin" and "Grave marker, Lindisfarne". The facts behind the new labels are in C01 and C12, but C13 does not match what is drawn.
- Five or more hooks from four or more families, scored, with the chosen hook passing honesty: **no**. 03-hooks.md has 5 hooks and strikes 2 (H2, H4), which leaves 3. hooks.md section 3 says "a struck hook does not count toward the five". No families are named. The scoring is a 3-column table, not the 6-criterion rubric in hooks.md section 4. The chosen H1 opens on a date, and LOW-POLY.md says to strike any hook that opens on a date. No spine sentence or "why chosen" sentence is on file (hooks.md section 7).
- 8 to 12 lines, one sentence each, none over 20 words: yes (11 lines, longest 15).
- Words fit the runtime: yes (117 words, 42.2 s stand-in, 2.8 words/s).
- First frame described: yes (03-hooks.md: night sky, island church, two dragon shapes, label).
- Read-aloud checklist marked done: partly. 04-draft.md has an "Ear pass" note but not the checklist. The note misses the three 10-word lines in a row (L06-L08).
- Fiction labelled: not applicable.
Checklist: two "no"s (hooks, spine). The review goes on so the writer sees everything in one round.

### Source check (all five opened by the reviewer with curl, browser user agent, --compressed, on 2026-12-20; all HTTP 200)
- **EH1** (English Heritage, "The Viking Raid on Lindisfarne", Joanna Story): "**Later** Anglo-Saxon writers in northern England recalled how 'immense whirlwinds, flashes of lightning and fiery dragons were seen flying in the air'". "Sure enough, a great famine followed." "On 8 June, heathen men came and miserably destroyed God's church on Lindisfarne". The raid "was not the first in England": in 789 "three ships of northmen" landed in Wessex and killed the king's reeve. Alcuin was "a Northumbrian scholar living far away in the Frankish kingdom". Alcuin to Higbald: "spattered with the blood of the priests of God, stripped of all its furnishing". The raid was "only the beginning of 'greater suffering'. Viking raids increased in frequency around the coast of Britain, Ireland and Francia". "a Christian community survived there". The 9th-century Domesday stone "depicts on one side a troop of seven uniformed warriors brandishing Viking-style battle-axes and swords", and on the other side a Domesday (Judgement Day) scene. The standfirst says the community "recorded the event on the famous 'Domesday stone'".
- **EH2** (English Heritage, "History of Lindisfarne Priory"): "the small tidal island of Lindisfarne on which to found a monastery". Cuthbert was "buried in a stone coffin inside the main church" in 687. **"Eleven years later ... His remains were elevated to a coffin-shrine at ground level"**, and Lindisfarne became "the major pilgrimage centre in Northumbria" and "grew in power and wealth". "On 8 June 793 Lindisfarne suffered a devastating raid by Viking pirates". Alcuin was "a York scholar working at the court of King Charlemagne in Francia". Letter: "shed the blood of saints around the altar". Caption: "A 9th-century grave marker found at Lindisfarne". Text: "the Christian burial ground remained in use throughout the period of instability". The monks left for good in 875.
- **ASC** (Ingram, Avalon): the 793 entry is as the writer quoted it, including "on the sixth day before the ides of January". There is no footnote on the month.
- **ALC** (Browne, "Alcuin of York", chapter VII): the letter to Ethelred is as quoted ("never before has such a horror appeared in Britain ... And it was not supposed that **such** an attack from the sea was possible"). **Browne also discusses the date, and the research notes leave this out:** "Wattenbach and Dümmler make the ruin of Lindisfarne take place not on January 8 but on June 8. The Saxon Chronicle has Ianr. in both of the MSS. which name the month ... January, not June, was the month of ruin." Browne also says Alcuin "returned for a time in 792, and left finally in 793". That does not conflict with EH1, EH2 or GRO, which place him in Francia when he wrote.
- **GRO** (Grout, Encyclopaedia Romana): Swanton's translation has "on 8 June". The chronicler of the 789 entry was writing "a hundred years later". Alcuin was "at the court of Charlemagne". The stone is described as "the head piece of a gravestone at Lindisfarne" showing "Viking marauders brandishing swords and battle axes", which "does suggest an impending Day of Judgment".

### Claim by claim (M1/M2; wording against the ledger and the sources)
| Line | Claim | Ledger | Finding |
|---|---|---|---|
| L01 | In 793, writers in northern England said fiery dragons were seen in the sky | C01 (T) | **Attribution problem.** "In seven ninety-three, writers ... said" tells the ear that the writers reported it in 793. EH1 says "*Later* Anglo-Saxon writers ... recalled". GRO says the Chronicle was written about a century after these years. The dragons are fairly attributed, but the timing of the report is wrong. C01's own wording repeats the error. **Also a banned opening:** the line opens on a date, against the channel rule ("Never open on a date") and hooks.md section 5. In the stand-in, "dragons" is spoken at 3.59 s, so the hook's subject is not in the ear by 2.0 s (R1) |
| L02 | A great famine followed | C02 | Matches the ASC and EH1 |
| L03 | Then, on the eighth of June, Viking raiders landed on Lindisfarne | C03, C04 | **The date is disputed among the opened sources.** EH1, EH2 and GRO/Swanton say 8 June. Ingram's ASC says 8 January. Browne, a source the writer cited, argues explicitly for January, and says both manuscripts that name the month have "Ianr.". The ledger presents this as "EH against one old translation". It is a recorded scholarly disagreement, and narrating June as plain fact breaks research-workflow.md section 3 ("narrate only what they all support"). The date adds nothing to the story. "Viking raiders" is fair: the 793 texts say "heathen men", and EH1, EH2 and GRO all use "Viking". "Landed" is a fair reading of a raid on an island |
| L04 | It was a small island monastery, where Saint Cuthbert lay buried | C05 | **"Lay buried" is wrong for 793.** EH2, the ledger's own source, says his remains were raised in 698 to "a coffin-shrine at ground level", and EH1 says his body "was now revered". "Small island monastery" also reads as "a small monastery". EH2 says "small" of the island and calls the monastery a wealthy pilgrimage centre. EH1 calls it "the sacred heart of the Northumbrian kingdom". The line undersells why the raid shocked people |
| L05 | They stripped its church and spilled the blood of priests around the altar | C06 | Supported in substance. It merges two Alcuin letters: "blood of the priests" (to Higbald and to Ethelred) and "blood of saints around the altar". The ASC confirms "rapine and slaughter". Fair as a factual statement of an atrocity. **Picture:** the draft's "red on the floor" and story.js's `blood` discs (lines 91, 101, 154) break the channel rule "no blood" |
| L06 | At Charlemagne's court, the English scholar Alcuin heard the news | C07 | Matches EH1, EH2 and GRO. "English" for a Northumbrian/York scholar is fair |
| L07 | Never before, he wrote, had such horror appeared in Britain | C08 | Matches Browne and GRO/Whitelock, attributed |
| L08 | Nobody had thought an attack from the sea was possible | C09 | **Unattributed, and broader than the source.** Alcuin wrote "it was not supposed that *such* an attack from the sea was possible". L08 is its own sentence with no "he wrote", so the ear hears it as the narrator's statement of fact. It also drops "such", which turns his view of this kind of attack into a claim about any attack. EH1 notes that a deadly seaborne raid had already happened in 789. The research file says the line would be "narrated as his view", and the script does not do that. This is wording stronger than the source (R4) |
| L09 | It was only the beginning: raids spread around Britain, Ireland and Charlemagne's lands | C10 | Matches EH1 ("only the beginning", "increased in frequency around the coast of Britain, Ireland and Francia"). **"Charlemagne's lands"** is loose but not false. Francia was his realm in the 790s, but most Viking raids on Francia came after his death in 814, and his empire was much larger than the coast. "The Frankish coast" or "Francia" (with a map label) is more exact. Advisory |
| L10 | But Christians kept burying their dead on the island | C11 | Matches EH2 ("burial ground remained in use throughout the period of instability") and EH1 ("a Christian community survived") |
| L11 | One of their gravestones shows seven warriors waving axes and swords | C12 | Matches EH1, EH2 ("grave marker") and GRO ("gravestone"). The line only describes the carving. That the warriors are the raiders is left to the viewer, and EH1's standfirst ("recorded the event") supports that reading. Fair. It does not say the stone still exists or where it is |
| Labels | "Northumbria, 793" (0.3 s), "Lindisfarne", "Alcuin", "Grave marker, Lindisfarne" | C13 | The facts are supported (ASC "land of the Northumbrians"; EH2 "grave marker found at Lindisfarne"), but C13 lists other labels. The first label appears at 0.3 s, and hooks.md section 6 allows labels only from 1.0 s |

### Channel rules (LOW-POLY.md; topics/briefs/low-poly.md)
- One story, a chain of cause and effect, a turning point: partly. Omen, famine, raid, shock, spread and survival are in time order, but the famine (L02) causes nothing, and there is no clear turn between 40% and 60% (L05-L08 is the reaction).
- Open on the moment, actor and act in sentence 1, **never open on a date**: **not met** (L01).
- Names person, place, year: met (Alcuin, Lindisfarne, seven ninety-three).
- Ends resolved with a verified detail: met in substance (L10 survival, L11 the stone). It does not link to today, and the last shot does not echo the first (dragons).
- Accuracy, no invented quotes, disputed accounts called disputed: **not met**: L01 timing, L03 date, L04 "buried", L08 attribution.
- Non-graphic, no blood: **not met in the picture plan** (L05 blood on the floor). The narration's "spilled the blood of priests" is a factual statement, not gore, and is acceptable.
- No horned helmets: met (S1, cone helmets).
- At most 3 named characters on screen: met (Alcuin, plus generic raiders and monks). The narration names three people (Saint Cuthbert, Charlemagne, Alcuin), against narration.md's two-name guideline. Advisory.
- 9 to 13 lines, about 95 to 125 words: met (11 lines, 117 words).
- Year written as words: met ("seven ninety-three", as in the approved pig-war "eighteen fifty-nine").
- Spelling: British throughout. Met.
- Area rotation: met (Vikings, after wars and battles and then rulers in LOG.md). Not a near-duplicate.
- Tone: serious, no hype, no lesson: met.

| Category | Max | Score | Band | Evidence (line ids) | Cap hit |
|---|---|---|---|---|---|
| Opening hook | 20 | 9 | Low (top) | L01 opens on a date ("In seven ninety-three") and a source frame ("writers in northern England said"). "Dragons", the surprising subject, comes at word 10 (3.6 s), so background comes first and the 2.0 s ear rule fails. The first frame (dragons over the island church) is strong, and dragons as an omen is a fresh way into a well-known raid. That keeps it at the top of the low band | none |
| Curiosity and retention | 20 | 12 | Mid | L01's gap ("dragons, and then what?") closes at L03, about 7-10 s, and nothing as sharp replaces it. L06-L08 are three lines on Alcuin's reaction (about 7 s) with little new happening. There is no real turn at 40-60%. No teaser lines | none |
| Story progression | 15 | 9 | Mid | There is a clear order: omen (L01), famine (L02), raid (L03-L05), reaction (L06-L08), spread (L09), survival (L10-L11). But L02 leads nowhere (the famine is never connected to anything), L04 is backfill after the raid has started, and the turn is weak | none |
| Narration quality | 15 | 10 | Mid | No tells from section 10. Key words mostly land last (sky, Lindisfarne, altar, Britain, island, swords). But L06-L08 run 10, 10, 10 words, three in a row, and L03-L09 all sit between 10 and 13. L01 runs to 15 words with a passive "were seen". L08 ends on "possible". There are three named people against the two-name guideline | none |
| Clarity and simplicity | 10 | 7 | Mid | The words are plain. But L01 carries a date, a source and the dragons. L09 carries two ideas ("only the beginning" and the spread). Saint Cuthbert (L04) is a side detail the script never uses again, and "Charlemagne's lands" is vague on first hearing | none |
| Visual storytelling potential | 10 | 7 | Mid | Most lines have a strong picture: dragons (L01), a bare field (L02), longships on the beach (L03), the church stripped (L05), raid arrows on a map (L09), the carved stone (L11). L06-L07 are a man at a desk, and L08 is an abstract thought shown as a horizon | none (L08 has a new picture, so the cap does not apply) |
| Ending and payoff | 10 | 6 | Mid | L11 ends on a concrete, true image, and nothing follows it. But it does not pay L01 (the dragons are never called back), the meaning of the stone is left to inference, and there is no link to today. Reading only L01 and L11, the promise and the payoff do not obviously match | none |
| Total | 100 | 60 | | | |

Hook check on the hooks.md rubric (reviewer's scores for chosen H1 as written): attention 3, curiosity 3, clarity 3, originality 4, emotional impact 3, lead-in 4 = 20/30, under the 24 guideline. The writer's 26 comes from a 3-column scale that is not the standard rubric.

Ear pass (reviewer, read at speaking pace): no stumbles. "Lindisfarne", "Cuthbert", "Charlemagne" and "Alcuin" are common English forms. "Seven ninety-three" reads cleanly. Rhythm faults: L06-L08 (10/10/10). L07 and L08 are two reported thoughts in a row, and L08 sounds like the narrator speaking. The stand-in voice was not listened to.

Mandatory requirements M1-M5:
- **M1 Factual accuracy: not met.** L01 (the report dated to 793; the sources say later writers), L03 ("the eighth of June" is disputed among the opened sources), L04 ("lay buried"; EH2 says enshrined above ground from 698), L08 (Alcuin's view of "such an attack" stated as the narrator's general fact; R4).
- **M2 Source verification: not met** for C03. The ledger misstates the conflict: Browne, an opened and cited source, argues for January and gives the manuscript reading. The "safe" decision breaks research-workflow.md section 3. C13 does not list the labels actually used.
- **M3 Coherent storytelling: not met on file.** No spine sentence ("X happens, because Y, which means Z") is in 03-hooks.md or anywhere else. The lines themselves follow each other (progression is mid, not low).
- **M4 Clear narration: not met.** L01 is a banned opening (a date first, when it is not the surprising part; channel rule "never open on a date"), and the hook's subject is not in the ear by 2.0 s (R1). No sentence is over 20 words, and there is no R7.
- **M5 Production feasibility: not met in the picture plan.** The blood on the church floor (04-draft L05; story.js lines 91, 101, 154) breaks the channel's "no blood" rule. Everything else is buildable from the engine's sets, with 3 characters or fewer and a runtime inside 35 to 45 s.

Automatic rejections: **R1** (L01), **R3** (L03 date marked safe against a conflicting opened source; labels not in C13), **R4** (L08 broadened and unattributed; L01 makes the dragon report sound contemporary), **R5** (only 3 unstruck hooks, no families on file, and the chosen hook should have been struck for opening on a date). No R2, R6, R7, R8 or R9.
Advisory score: 60/100 (diagnostic only; no pass mark)
Verdict: BLOCKED (M1, M2, M3, M4, M5; R1, R3, R4, R5)

Required fixes (each one clears a block; the suggested wording keeps the script at 114 words, about 41 s):
1. **L01** (R1, M1, M4): open on the dragons, keep the attribution, and make it "later". For example: "Fiery dragons flew over northern England in seven ninety-three, later writers said." (13 words; "dragons" by word 2). Fix C01's wording to "later writers".
2. **L03** (M1, M2, R3): drop the date: "Then Viking raiders landed on Lindisfarne." (6 words, a short line at the turn). In 01-research.md and C03, record Browne's January argument and the manuscript reading, and keep the date off screen. The only other option is to tell the dispute, which costs words the story does not need.
3. **L04** (M1): replace "lay buried" and the "small monastery" reading. For example: "It was an island monastery, home to the shrine of Saint Cuthbert." (12 words; EH2 "coffin-shrine", "St Cuthbert's shrine").
4. **L08** (M1, R4): attribute it and keep "such". For example: "He added that nobody had thought such an attack from the sea possible." (13 words; this also breaks the 10/10/10 run).
5. **Picture, L05** (M5): remove the blood. Show the stripping instead: raiders carrying off the cross and chest, an overturned altar cloth, monks fleeing out of frame. Remove the `blood` discs and the "red on the floor" shot from story.js, and change the comment on line 4.
6. **03-hooks.md** (R5, M3): add the spine sentence and the chosen structure. Write at least 5 unstruck hooks from at least 4 named families, each with a first image and a gap. Score them on the 6-criterion rubric. Strike any that open on a date. Add one sentence on why the chosen hook was picked.
7. **C13** (M2): list the labels story.js actually uses ("Northumbria, 793", "Lindisfarne", "Alcuin", "Grave marker, Lindisfarne"), each with its source. Move the first label to 1.0 s or later (hooks.md section 6).

Advisory (not blocking):
- L09: "Charlemagne's lands" means Francia, but most raids there came after 814. "Raids soon spread around Britain, Ireland and the Frankish coast." is more exact. If you change it, update the story.js anchor `at('lands')`.
- Ending: L11 does not call back the dragons and gives no link to today. If an opened source says where the stone is now (for example the Lindisfarne Priory museum), one clause such as "still on the island" would give the channel's "links to today". Do not add it without a source.
- L02: the famine causes nothing in the story. Either let it set up the raid or accept it as a scene-setter.
- Three named people (Cuthbert, Charlemagne, Alcuin). With fix 3 Cuthbert stays. Dropping Charlemagne from L06 ("Far away in the Frankish kingdom, the English scholar Alcuin heard the news.") would also cover the L09 change.
- After the line fixes, check every story.js anchor word (`landed`, `nobody`, `lands`, `alcuin`) still exists in script.txt.

## Creative review: the-dragons-before-lindisfarne (PRE-READ)
Date: 2026-12-20
Reviewer: owner (pending)     Pre-read by: independent review agent (pre-read, not the reviewer)
Available to the pre-reader: text only (script.txt, the beat outline, the first-frame note), plus a skim of story.js for labels and blood. The stand-in narration and the stills were not listened to or looked at.
Mandatory requirements M1-M5: not all pass (see above)      Advisory score: 60/100, opening hook 9/20
1. Interesting:          partly - the Lindisfarne raid is a famous turning point and the dragon omens (L01) are a fresh entry most viewers have not heard, but the middle (L06-L08) is a familiar "the world was shocked" beat.
2. Opening curiosity:    partly - a night sky with dragons over a church is a strong first frame, but L01 makes the ear wait through a date and "writers ... said" before "dragons" arrives.
3. Progression holds:    partly - L03-L05 move fast, but L06-L08 sit on one man reading and writing, the most likely place to swipe.
4. Ending delivers:      partly - L11's carved warriors are a quiet, true image, but they do not pay off the dragons, and the viewer has to work out why the stone matters.
Gut, before thinking it through: would I keep watching after line 1? 6
Where the score and I disagree: the topic (Vikings, dragons, a famous raid) is probably stronger than 60 suggests. Most of the score loss is in fixable lines (L01, L06-L08, L11), not in the story.
Prediction vs our typical (stayed to watch, avg % viewed): below - the visual pull of the dragons and longships is strong, but the slow Alcuin stretch and an ending without a click are likely to cost watch-through compared with the Pig War's clean payoff. Only two comparison videos exist, so confidence is low.
Decision: none (pre-read only)

## Review: the-dragons-before-lindisfarne, round 2
Date: 2026-12-20
Reviewer: independent review agent (the same agent as round 1; every category was rescored from the round 2 lines)
Writer: Poly Jitter writer session
Draft reviewed: script.txt (20:32:41), 01-research.md, 02-claim-ledger.md and 04-draft.md (20:33:31), 03-hooks.md (20:35:49), story.js (20:34:52; checked for blood, labels and anchors), narration/words.json (20:32:42)
Planned runtime and words: 40.6 s stand-in (first word 0.20 s, last word ends 40.05 s), 113 words (counted by the reviewer, `<pause>` tags ignored; this matches the draft), 11 lines.
Line lengths: 12, 4, 6, 12, 13, 10, 10, 13, 13, 9, 11.

Checklist (qc-scorecard.md section 2):
- Ledger exists, every line lists its ledger ids: yes. C13 now matches the four labels in story.js.
- Five or more hooks from four or more families, scored, with the chosen hook passing honesty: **no**. 03-hooks.md lists H1-H5 as valid, but **H5 fails the honesty check**: "Nobody had thought an attack could come from the sea, said the scholar Alcuin." drops Alcuin's "such" and widens his words to any attack from the sea. That is the overstatement round 1 found in L08 (R4), and C09 allows it only "as his words", with "such". hooks.md section 3 says a hook that says more than the ledger supports is struck, and a struck hook does not count. That leaves 4 valid hooks (H1-H4, from 4 families). H5's label is also wrong: it is not an "unusual problem" (someone facing a task with no obvious way through).
- 8 to 12 lines, one sentence each, none over 20 words: yes (11 lines, longest 13).
- Words fit the runtime: yes (113 words, 40.6 s, 2.8 words/s).
- First frame described: yes (03-hooks.md "Chosen").
- Read-aloud checklist marked done: yes (04-draft.md ear notes and round 2 changes; the reviewer's ear pass is below).
- Fiction labelled: not applicable.
Checklist: one "no" (hooks). Scored anyway.

### Claim by claim, round 2 (M1/M2; against the sources opened in round 1)
| Line | Claim | Ledger | Finding |
|---|---|---|---|
| L01 | Fiery dragons flew over northern England in 793, later writers said | C01 (T) | Matches. "Later" agrees with EH1 ("Later Anglo-Saxon writers ... recalled"). The dragons are attributed in the same sentence. ASC "over the land of the Northumbrians" supports "northern England". The round 1 point is resolved |
| L02 | A great famine followed | C02 | Matches |
| L03 | Then Viking raiders landed on Lindisfarne | C03, C04 | Matches. No day or month, and the dispute is now written up in 01-research.md and C03 with Browne's "Ianr." argument. "Then" fits the ASC's "not long after". Resolved |
| L04 | An island monastery, home to the shrine of Saint Cuthbert | C05 | Matches EH2 ("coffin-shrine at ground level", "St Cuthbert's shrine"). Resolved |
| L05 | They stripped its church and spilled the blood of priests around the altar | C06 | Matches (unchanged; fair). The picture is now the altar cloth pulled off on "blood". story.js has no blood mesh left |
| L06 | At Charlemagne's court, the English scholar Alcuin heard the news | C07 | Matches |
| L07 | Never before, he wrote, had such horror appeared in Britain | C08 | Matches |
| L08 | He added that nobody had thought such an attack from the sea possible | C09 | Matches Browne ("it was not supposed that such an attack from the sea was possible"), attributed, with "such". Resolved |
| L09 | Only the beginning: raids spread around Britain, Ireland and Charlemagne's lands | C10 | Matches EH1. "Charlemagne's lands" is still loose (most raids on Francia came after 814). Advisory, as in round 1 |
| L10 | Christians kept burying their dead on the island | C11 | Matches |
| L11 | One of their gravestones shows seven warriors waving axes and swords | C12 | Matches |
| Labels | "Northumbria, 793" (1.0 s to before "famine"), "Lindisfarne", "Alcuin", "Grave marker, Lindisfarne" | C13 | Match. The first label now starts at 1.0 s (hooks.md section 6) |

Picture checks (story.js): the blood discs are gone, and on "blood" a raider pulls the altar cloth (S1). There are no horns. All 17 distinct anchor words (`dragons`, `england`, `landed`, `blood`, `nobody`, `lands`, `burying` and the rest) are in script.txt. One stale line: the header comment (story.js line 4) still says "red on the floor only". It does not affect the render, but it is now false; fix it. No stills were looked at.

### Channel rules, round 2
- Opens on the moment, actor and act in sentence 1, not a date: met. "Fiery dragons flew" is subject and verb at 0.2-0.9 s.
- Names person, place, year: met. Accuracy, attribution and disputes: met (L01, L03, L08). No blood: met. 3 characters or fewer on screen: met. 9-13 lines and 95-125 words: met (11 lines, 113 words). Year as words: met. Area rotation: met. Tone: met.
- Ends resolved with a verified detail: met in substance. There is still no link to today, and the last shot does not echo the first (advisory).
- The narration still names three people (Cuthbert, Charlemagne, Alcuin) against the two-name guideline (advisory).

| Category | Max | Score | Band | Evidence (line ids) | Cap hit |
|---|---|---|---|---|---|
| Opening hook | 20 | 16 | High (bottom) | "Fiery dragons flew over northern England" puts the subject in the ear by 0.5 s and moving on screen at frame 0. Every word matches C01. A sayable question ("dragons, and then what?") is open by the end of the line, and L02 follows without a reset. It is held at 16 because the line ends on the hedge "later writers said", not on its key word, and the gap is a mild "what came next?" | none |
| Curiosity and retention | 20 | 12 | Mid | The L01 gap closes at L03 (about 6-8 s), and L04-L05 escalate. But L06-L08 spend about 11 s (16.9-28.3 s) on Alcuin's reaction, which covers the whole 40-60% window, and there is no real turn there. L08 now adds a picture (sails), but it is still a reported thought | none |
| Story progression | 15 | 9 | Mid | The order is clear, and L03 now cuts straight to the raid. But L02 (famine) still leads nowhere, L04 is backfill after the landing, and the turn is weak | none |
| Narration quality | 15 | 11 | Mid (top) | Lengths now vary (12, 4, 6, 12, 13, 10, 10, 13, 13, 9, 11). The two short lines sit at the omen and the landing. No tells. "Such" is restored in L08. Held back because L01 ends on "said", not on its key word, L04 and L09 both open "It was", and three people are named | none |
| Clarity and simplicity | 10 | 7 | Mid | L04 is cleaner. But L01 carries dragons, a place, a year and a source. L09 carries two ideas, and "Charlemagne's lands" needs a second thought | none |
| Visual storytelling potential | 10 | 7 | Mid | Strong pictures on most lines: dragons, the bare field, the high shot of longships grounding (L03), the cloth pulled off the altar (L05), sails on the horizon (L08), raid arrows (L09), the carved stone (L11). L06-L07 are still a man at a desk | none |
| Ending and payoff | 10 | 6 | Mid | L11 ends on a concrete, true image, and nothing follows it. It does not call back the dragons, the meaning of the stone is left to inference, and there is no link to today | none |
| Total | 100 | 68 | | | |

Hook check on the hooks.md rubric (reviewer's scores for chosen H1): attention 5 (moving fiery shapes and "Fiery dragons" in the first two words), curiosity 4, clarity 4, originality 4, emotional impact 3, lead-in 4 = 24/30, nothing under 3. That meets the guideline. The writer's 26 is within the expected spread.

Ear pass (reviewer, read at speaking pace): no stumbles. "Seven ninety-three, later writers said" runs a little fast after a number and could blur in the Daniel voice, so the owner should listen for it. L07 ("he wrote") followed by L08 ("He added that") is two reported lines in a row, but they have different shapes and read naturally. The stand-in voice was not listened to.

Mandatory requirements M1-M5:
- M1 Factual accuracy: met. Every narrated, labelled and planned-drawn fact matches the ledger and the opened sources. The round 1 problems in L01, L03, L04 and L08 are fixed.
- M2 Source verification: met. C03 records the January/June dispute with Browne. C13 matches the labels.
- M3 Coherent storytelling: met. A spine is on file. It is long and runs through several clauses, but it states the cause and effect. The lines follow each other.
- M4 Clear narration: met. L01 is not a banned opening, and the subject is heard by 0.5 s. No sentence is over 20 words, and there is no R7.
- M5 Production feasibility: met. No blood, 3 characters or fewer, the engine's sets, 40.6 s.
Automatic rejections: **R5**. Only 4 hooks pass the honesty check (H5 overstates C09 by dropping "such"), so there are fewer than five hooks from four families on file. No other rejections.
Advisory score: 68/100 (diagnostic only; no pass mark)
Verdict: BLOCKED (R5)

Required fix (03-hooks.md only; the script does not change):
1. H5: restore Alcuin's words and relabel the family. For example: "Nobody had thought such an attack from the sea possible, wrote the scholar Alcuin." Its family is "strange fact" or "challenged assumption", not "unusual problem". Alternatively, write and score a new honest fifth hook from any family. Either way, 5 valid hooks from 4 or more families clears R5.

Advisory (not blocking):
- story.js line 4: change the comment "red on the floor only" to match the cloth shot.
- L09: "the Frankish coast" is more exact than "Charlemagne's lands". If you change it, update the anchor `at('lands')`.
- L11 / ending: the payoff is still the weakest part (6/10). A sourced "still on the island" (or where the stone is kept now) would give the channel's link to today. Do not add it without an opened source.
- L06-L08: the Alcuin stretch is about 11 s with little new on screen. Shortening it (for example folding L07 and L08 into one line) would tighten the middle.
- H4 says "small island monastery", the reading round 1 flagged in L04. "Quiet" in H3 has no source. Neither hook is used, so this only matters for honesty bookkeeping.

Changes since last round: L01 now opens on "Fiery dragons" and says "later writers" (R1, M1). L03 drops the disputed day (M1, M2). L04 says "shrine" in place of "lay buried" (M1). L08 is attributed and keeps "such" (R4). The picture has no blood (M5). The first label is at 1.0 s, and C13 matches the labels. 03-hooks.md has a spine, families, the 6-criterion rubric and struck hooks with reasons. 01-research.md records the date dispute, the 698 shrine, the 789 raid and "later writers".

## Creative review: the-dragons-before-lindisfarne (PRE-READ, round 2)
Date: 2026-12-20
Reviewer: owner (pending)     Pre-read by: independent review agent (pre-read, not the reviewer)
Available to the pre-reader: text only (script.txt, the round 2 beat table, the first-frame note), plus story.js checked for blood, labels and anchors. The stand-in narration and the stills were not listened to or looked at.
Mandatory requirements M1-M5: all met (R5 still open in 03-hooks.md)      Advisory score: 68/100, opening hook 16/20
1. Interesting:          partly - the dragon omens (L01) are a fresh, true way into a famous raid, but L06-L08 are the familiar "news shocked the world" beat.
2. Opening curiosity:    yes - "Fiery dragons flew over northern England" with glowing shapes over a lonely church is a scroll-stopper, and the attribution comes without slowing the image.
3. Progression holds:    partly - L03-L05 move fast (landing, shrine, the altar stripped), but the Alcuin stretch (L06-L08, about 11 s) is the likeliest place to swipe.
4. Ending delivers:      partly - the carved warriors (L11) are a true and quiet image, but they do not pay off the dragons, and the viewer has to work out why the stone matters.
Gut, before thinking it through: would I keep watching after line 1? 7
Where the score and I disagree: none. 68 fits a strong open with a soft middle and ending.
Prediction vs our typical (stayed to watch, avg % viewed): same - the new opening should hold people better than round 1's, but the reflective middle and the inferential ending give back some of that against the Pig War's clean payoff. Only two comparison videos exist, so confidence is low.
Decision: none (pre-read only)

## Review: the-dragons-before-lindisfarne, round 3
Date: 2026-12-20
Reviewer: independent review agent (the same agent as rounds 1 and 2)
Writer: Poly Jitter writer session
Draft reviewed: 03-hooks.md and story.js (both 20:37:47). script.txt is unchanged since round 2 (20:32:41, 113 words, 40.6 s stand-in). The ledger, research and draft are unchanged (20:33:31).

Checklist: all yes. H5 now reads "Nobody had thought such an attack from the sea possible, wrote the scholar Alcuin." That matches C09 and Browne ("it was not supposed that such an attack from the sea was possible") and is attributed, so it passes honesty. It is labelled challenged assumption. That gives 5 valid hooks in 5 families (strange fact, result first, viewer in the scene, in medias res, challenged assumption), scored on the 6-criterion rubric, with the chosen H1 at 24/30 on the reviewer's count. story.js line 4 now reads "No killing and no blood are shown". The file is 9 characters shorter, which fits a comment-only change, and there is no blood mesh.

Scores: unchanged from round 2, because the narration did not change: opening hook 16, curiosity and retention 12, story progression 9, narration quality 11, clarity and simplicity 7, visual storytelling potential 7, ending and payoff 6 = 68. The evidence is as in round 2.

Mandatory requirements M1-M5: all met.
Automatic rejections: none (R5 cleared).
Advisory score: 68/100 (diagnostic only; no pass mark)
Verdict: READY FOR CREATIVE REVIEW

Open advisory points for the owner (none blocks): the ending (L11) does not call back the dragons or link to today. The Alcuin stretch (L06-L08, about 11 s) is the likeliest place to swipe. "Charlemagne's lands" (L09) is loose for raids that mostly came after 814. Listen for "seven ninety-three, later writers said" in the Daniel take.

Changes since last round: 03-hooks.md H5 rewritten with "such" and relabelled challenged assumption; story.js header comment corrected. No narration changes.

Creative pre-read: unchanged from round 2 (gut 7; prediction about the same as our typical video, low confidence).

Creative review: pre-read only; owner decision pending (on the rendered video)
