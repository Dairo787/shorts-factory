# 05 Scorecard: the train with sideways teeth

## Review: pilatus-sideways-teeth, round 1
Date: 2026-12-20
Reviewer: independent Gate C review agent (fresh context; did not write or see the drafting)
Writer: Cubic Curious writer session
Draft reviewed: `script.txt` and `writing/04-draft.md` as on disk 2026-12-20 19:58; also `caption.txt`, `01-research.md`, `02-claim-ledger.md`, `03-hooks.md`, `narration/words.json` (stand-in timings)
Planned runtime and words: 132 words, 11 lines. Stand-in (2.80 w/s): last word ends 46.75 s, so about 47.3 to 47.8 s with the tail. Real Bryce read at the measured 3.08 w/s: about 43 to 44 s with the two 0.4 s pauses.

Sources checked by the reviewer: the raw page text saved in the session scratchpad (`asme-page.txt`, `pilatus-history.txt`, `vh1.txt`, `srf.txt`; VH and SRF read in German). No web browsing.

### Pre-score checklist

| Item | Result |
|---|---|
| Ledger exists; every line lists ledger ids | Yes (04-draft table, L01-L11) |
| 5+ hooks from 4+ families, scored; chosen hook honest and 24+/30 or reasoned | Yes: 5 hooks, 5 families; H1 25/30, nothing under 3. Honesty: see M1, the H1 wording carries the same missing qualifier as L01 |
| 8-12 lines, one sentence each, none over 20 words | Yes: 11 lines, longest 15 (L01, L07) |
| Words fit the runtime at 2.7 w/s, or a written reason | 132 / 2.7 = 48.9 s (over). Reason given in 04-draft step 4: Bryce measured 3.08 w/s, so about 43 s real. Accepted |
| First frame described | Yes (03-hooks, "First frame") |
| Read-aloud checklist marked done | Yes (04-draft, "Ear pass") |
| Fiction labelled | Not applicable (no fiction) |

### Accuracy check, line by line (reviewer read the sources)

| Line | Claim as narrated or shown | Source text found | Verdict |
|---|---|---|---|
| L01 | "A train on Mount Pilatus climbs nearly one foot up for every two feet forward." Label "48%" | ASME: "a gradient of 48%, or a rise of nearly one meter in two meters of run **on the steepest sections of the line, which amounts to about a quarter of its length**". PB: "gradient of up to 48 per cent"; technical data "maximum 48%, average 38%". SRF: "Steigung von 48 Prozent" | **Says more than the sources.** The 1-in-2 rate is the maximum, on about a quarter of the line; the average is 38% (PB, tier 1). Unqualified present tense ("climbs ...") tells the viewer this is how the train climbs. Ledger C02 dropped ASME's own qualifier; C01 says "up to" but the line and the "48%" labels do not. Blocking (fix 1) |
| L02 | "Other steep lines use a gear that bites into a toothed rail." | ASME: "ladder rack engaged by a vertical cogwheel, as had been used on a number of mountain railways". VH: rack between the rails, pinion meshes with it | Supported |
| L03 | "On a slope this steep, that gear could climb right out of the rail." (what-if picture) | ASME: to keep the cogwheels "from literally climbing out of their mating racks on the steepest portions". PB: known systems risked "the railcar teeth to rise". Said with "could", drawn in the what-if look | Supported; hypothetical said as one |
| L04 | "So the builders needed a new kind of rail." | PB: "The builders therefore had to create a special cogwheel system with a special rack." | Supported |
| L05 | "Engineer Eduard Locher turned the toothed rail on its side." | ASME: "Zürich engineer Eduard Locher ... devised a unique system that turned the rack on its side." VH: "horizontale Doppelzahnstange", invented 1885 | Supported (ASME wording almost exactly) |
| L06 | "Its teeth point sideways, and two flat gears grip them from both sides." | ASME: rack "doubled, engaged by opposing twin horizontal cogwheels". VH: "zwei liegende Zahnräder beidseits horizontal" (two lying gears, both sides). PB: "engages on both sides in a rack arranged in the centre" | Supported. Picture (gears turning in opposite directions) matches "opposing" |
| L07 | "A disk under each gear tucks beneath the rail, so neither gear can jump out." | VH (de): "Führungsscheiben ... die ein Aufsteigen der Zahnräder verhindern"; VH (en): guide disk "prevents them from jumping out of the toothed rack". ASME: flanges on the lower side roll "under the rack itself" and prevent disengaging | Supported |
| L08 | "So the car can hardly come off the track." Picture: a gust of white puffs, the car holds | SRF: "so dass ein Zug fast nicht entgleisen kann". ASME: "literally locked the cars to the mountainside"; prevents "wind and gravity" lifting the car | Words supported ("hardly" = SRF's "fast nicht"). The gust is ASME-only (single tier-2 source for wind); the writer kept wind out of the words for that reason but draws it. Not blocking (SRF plus ASME together support "a force cannot knock it off"), see suggestion 5 |
| L09 | "Since eighteen eighty-nine, it has stayed the steepest cog railway in the world." Labels "1889", "48%" | PB: record gradient "since 1889 - a feat that remains unrivalled worldwide to this day". ASME: steepest rack railway, operated since 1889. SRF: "Die steilste Zahnradbahn der Welt", opened 1889 | Supported. Second "48%" label needs the same "up to" fix |
| L10 | "Yet no other railway has ever used Locher's sideways teeth." Label "Only one" | VH: "only ever been used on one railway". SRF: "kam nur bei der Pilatusbahn zum Einsatz" | Supported (two sources) |
| L11 | "Only the trains on Pilatus still climb on them, tooth by tooth." | SRF: "mit dem gleichen System wie im Jahr 1889". PB: "remains practically unchanged". ASME: driving-gear principle the same | Supported |
| caption.txt | "The world's steepest cog railway only works because one engineer turned the rail on its side." | PB credits "Eduard Locher and his team" and "the builders"; ASME credits Locher | Acceptable; slightly strong ("only works", "one engineer"). Suggestion 9 |

Ledger rows not used and correctly kept out: C07 (Swiss refusal, ASME only), C16 (4,000 feet, false), C17 (rack turned over, ASME only), C18 (complicated and expensive, SRF only).

### Mandatory requirements

| Code | Result | Evidence |
|---|---|---|
| M1 Factual accuracy | **FAIL** | L01 and the "48%" labels on L01 (S2) and L09 (S11) state the 48% / 1-in-2 rate without "up to", "in places" or "at its steepest". ASME limits it to "the steepest sections ... about a quarter of its length"; PB gives "maximum 48%, average 38%". Every other narrated, labelled and drawn fact matches a source (table above) |
| M2 Source verification | Pass | Every narrated claim has a ledger row (C01-C06, C08-C14) with sources opened as raw text, URLs in 01-research, access date 2026-12-20; the reviewer found each cited sentence in the saved page text. Safety wording (L08) rests on SRF and ASME, and the operator (PB) says the system "enables a safe journey": no R9 |
| M3 Coherent storytelling | Pass | Spine in 03-hooks. L01's question ("how can a train climb that?") is answered by L02-L07. Lines are causal: L03 problem, L04 "So", L05 fix, L08 "So", L10 "Yet". Progression scored 11 (mid band, not low) |
| M4 Clear narration | Pass | Ear pass done; longest line 15 words; no greeting, summary, moral or request; L01 is not a banned opening; first-two-seconds rule met ("train" at 0.17 s in the stand-in timings, car moving at frame 0, "Mount Pilatus" label after 1.0 s). Narration 11, clarity 7: neither in its low band |
| M5 Production feasibility | Pass, with a production note | Every line has a picture and a visible change (04-draft); no people, so 0 of 3 characters; runtime about 43-44 s real (35-45 s). Note: the stand-in build is about 47.3-47.8 s, just over the 47 s window in MINECRAFT.md "Check before pushing", step 2 (see production item P1). No copying: the writer watched no video on the topic |

### Automatic rejections

| Code | Triggered? | Evidence |
|---|---|---|
| R1 Weak opening | No | L01 names the train in word 2 and shows it moving at frame 0; not a banned opening |
| R2 Broken promise | No | The hook's "how?" is answered in L02-L07. (L01 does imply the whole climb is 1-in-2: handled under R3) |
| R3 Unsupported fact | **Yes** | L01 and both "48%" labels: an unqualified maximum gradient narrated as the train's climb. Ledger C02's "safe" wording drops the qualifier its own source (ASME) gives |
| R4 Invented drama | No | L03's danger is the sources' own ("could", what-if look). L08 says "hardly", not "never". The L08 gust is single-sourced but not larger than ASME |
| R5 Hooks not done | No | 5 hooks, 5 families |
| R6 Copying | No | Writer declares no video watched; structure and wording are generic `why_it_is_like_that` |
| R7 Greeting, announcement, summary, moral, request | No | None. L11 repeats L10 (see Ending) but is a callback, not a summary |
| R8 Unlabelled fiction | No | No fiction; L03 hypothetical said with "could" and drawn in the what-if look |
| R9 Unsafe content | No | No instructions, no medical content; L08 safety wording sourced |

### Channel rules (MINECRAFT.md, "Channel rules")

| Rule | Result | Evidence |
|---|---|---|
| Never the word Minecraft or any game name | Pass | Not in script.txt or caption.txt (searched); no borrowed characters planned |
| First frame shows subject and act | Pass | 03-hooks: red car already climbing the block staircase at 0.0 s |
| Never open on a date | Pass | L01 opens on "A train"; the date is in L09 |
| Twist in last 25% | Pass | L10 starts at 39.2 of about 47.3 s stand-in (83%) |
| 9-13 lines, about 100-130 words | Pass, at the edge | 11 lines; 132 words, 2 over "about 130" |
| Title 3-6 words | Not yet filed | No title anywhere in the folder. Working title "The Train With Sideways Teeth" (5 words) would pass. Production item P2 |
| At most 3 characters | Pass | No person on screen; Locher only on a name label |
| Hypotheticals said as hypotheticals | Pass | L03 "could", what-if look, no train or people in it |
| Last line within the final 2 s | Pass | "tooth" ends 46.75 s, tail 0.5-1.0 s |
| Year only where it matters | Pass | 1889 once, as the record's start (L09) |
| Say-it-as-written | Pass | "eighteen eighty-nine" spelled out; digits only on labels |

### Advisory score (diagnostic only; no pass mark)

| Category | Max | Score | Band | Evidence (line ids) | Cap hit |
|---|---|---|---|---|---|
| Opening hook | 20 | 15 | Mid (top) | L01 "A train on Mount Pilatus climbs" puts a moving subject on screen and in the ear by 0.6 s, the gap "how does a train climb that?" is sayable, and L02 follows with no reset. Held out of the high band because not every word matches the sources (missing "at its steepest", M1), and "nearly one foot up for every two feet forward" is a ratio the ear needs a beat to picture | No |
| Curiosity and retention | 20 | 14 | Mid | A new gap opens by 9.4 s (L03 "that gear could climb right out of the rail"), and L05-L07 pay it with fresh pictures. But the turn (L05) lands at 37%, before 40-60%; L04 "So the builders needed a new kind of rail" is a bridge; L11 "Only the trains on Pilatus still climb on them" restates L10 "no other railway has ever used" and L09 "since eighteen eighty-nine", so a line can be cut with little loss | No |
| Story progression | 15 | 11 | Mid (top) | Clear causal chain L02 to L08 ("So", "So", one turn at L05). The end doubles a beat: L10 and L11 both say "only Pilatus uses it", and L09 is a record fact that does not follow from L08's car-on-track | No (runtime has a written reason) |
| Narration quality | 15 | 11 | Mid (top) | Lengths vary (15, 12, 14, 9, 10, 13, 15, 9, 13, 10, 12), no tells, L05 "on its side" and L07 "jump out" land on their key words. Faults: L02, L03 and L04 all end on "rail" (L03's key word "out" is buried before "of the rail"); L09 "it has stayed" follows L08 "the car", so "it" first points at the car; L07 says "under" and "beneath" in one line | No |
| Clarity and simplicity | 10 | 7 | Mid (top) | One thing throughout (the sideways rack). L09's "it" can need a second hearing; L06 "two flat gears grip them from both sides" leans on the picture for "flat" | No |
| Visual storytelling potential | 10 | 8 | High (low end) | Every line has a visible change, and the rack rotating 90 degrees on "side" (L05) and gears dropping in (L06) carry the story with sound off. Held at 8: L08, L09 and L11 are all the same car-on-the-slope picture, and L09's only change is a label | No |
| Ending and payoff | 10 | 6 | Mid | L11 echoes the first frame and lands on "tooth", but it runs a line past the payoff L10 already made ("no other railway has ever used Locher's sideways teeth") and adds no new detail | No |
| **Total** | **100** | **72** | | | |

Mandatory requirements M1-M5: M1 not met (L01; labels on L01 and L09)
Automatic rejections: R3 (L01; "48%" labels in S2 and S11)
Advisory score: 72/100 (diagnostic only; no pass mark)
Verdict: BLOCKED (M1, R3)
Top changes for the next round: fix L01's missing qualifier (required); make L11 add one verified detail instead of repeating L10; replace L09's "it" with "the line".

### Required fixes (blocking)

1. **L01, labels and ledger: say it is the steepest stretch, not the whole climb.** Add a qualifier and stay at 16 words or fewer, for example "In places, a train on Mount Pilatus climbs nearly one foot up for every two forward." (16 words) or "A train on Mount Pilatus climbs, in places, nearly one foot up for every two forward." (16 words). Change the "48%" labels on L01 (S2) and L09 (S11) to "Up to 48%" (or "48% max"). Correct ledger C02 to carry ASME's own condition ("on the steepest sections, about a quarter of the line") and recheck H1's honesty note in 03-hooks. The drawn staircase may stay at 1-in-2 as long as it shows one steep stretch, as the ledger's picture notes already say.

### Production items (required before push; not a Gate C failure)

- P1. Stand-in length about 47.3-47.8 s, just over the 47 s window (MINECRAFT.md, "Check before pushing", step 2). Fix 1 adds a word, suggestions 1 and 2 add 3 more, suggestion 3 saves 3. Trim to about 128 words or fewer to get inside; otherwise write the one-sentence reason here (stand-in runs about 10% slower than Bryce's measured 3.08 w/s, real read about 43-44 s).
- P2. File a 3-6 word title (none exists yet). "The Train With Sideways Teeth" fits and gives nothing away.

### Suggestions (non-blocking)

1. **L11 repeats L10.** Make it carry one new verified detail, which the channel's ending rule asks for ("the finished build or the answer, plus one verified detail"). For example, PB says new railcars started on 5 June 2023 and the system "remains practically unchanged", and SRF says they climb "with the same system as in 1889": "Even the new cars from twenty twenty-three still climb on them, tooth by tooth." (14 words; needs a ledger row; do not add "red" for the new cars, no source gives their colour). Or cut "Only" so L11 stops restating L10.
2. **L09 "it".** "Since eighteen eighty-nine, the line has stayed the steepest cog railway in the world." It now follows L08's "the car", so "it" first points at the car.
3. **L02-L04 all end on "rail".** End L03 on its key word: "On a slope this steep, that gear could climb right out." (11 words, saves 3 and helps P1).
4. **L07 "under ... beneath".** Optional: "A disk under each gear reaches below the rail, so neither gear can jump out." Plain-word rule prefers "under"/"below" to "beneath".
5. **L08 gust.** Wind is in ASME only, and the writer kept it out of the words for that reason. For consistency, show the force as a neutral shove or an x-ray of the disks catching under the rail, rather than a wind gust. Not blocking: SRF and ASME together support "it can hardly come off".
6. **Turn at 37%** (L05). Record it under Q-016 when published, as the draft already notes.
7. **L10 opens "why did nobody copy it?"** and does not answer it. Keep it that way unless a second source for SRF's "complicated and expensive" is found (single tier-3 source now). Do not add a reason from memory.
8. **Captions.** Mark "side" (L05) or "sideways" (L06) and "jump" (L07) for emphasis. At most one per caption chunk.
9. **caption.txt line 1.** "only works because one engineer" is a little stronger than PB, which credits "Eduard Locher and his team". Softer: "The world's steepest cog railway runs on a rail one engineer turned on its side."
10. **"Pilatus" pronunciation.** The owner should check the Bryce take (01-research open question).

### Creative review pre-read (advisory; signed as pre-read, not as reviewer)

Pre-read by: independent Gate C review agent. Available: text, picture notes, first-frame note and stand-in word timings. No Bryce take listened to. Text alone is not enough to judge a short video.

Mandatory requirements M1-M5: not all pass (M1). Advisory score: 72/100, opening hook 15/20.

1. Interesting: **yes**. L05-L06 ("turned the toothed rail on its side", "teeth point sideways") is a true, checkable oddity most viewers have never heard, and L10 makes it one of a kind. "There's a train in Switzerland whose rail has sideways teeth" is something a viewer would repeat.
2. Opening curiosity: **partly**. L01's picture (a train on a block staircase) is strong and on-style, but the line hands the viewer a ratio rather than the oddity; the sharper "why sideways?" (H2) is held back until L06. Many viewers will half-know that rack railways exist, so "how?" is mild.
3. Progression holds: **partly**. L03 (the gear lifting out in the what-if look) and L05 (the rack rotating) are strong beats. Swipe risks: L04 is a bridge line, and L08-L09 sit on the same mountain shot with a record fact the viewer half-assumed from L01.
4. Ending delivers: **partly**. L10 is a real but modest twist. L11 says it again instead of adding something, so the last 4 s give nothing new to repeat. The echo shot helps the channel identity.

Gut, before thinking it through: would I keep watching after line 1? **6/10**. The moving train on a staircase holds the eye; the ratio does not yet make me ask "wait, what?".
Where the score and I disagree: none. Both put the weak points in L01's entry and the L10-L11 ending.
Prediction vs our typical (stayed to watch, avg % viewed): **about the same**. The rotating-rack and flat-gear builds are the strongest pictures this style can make, but the opening is a ratio and the ending repeats itself. The only comparison so far is Hoover Dam, which has no published numbers yet.

Creative review: pre-read only; owner decision pending (on the rendered video)

## Review: pilatus-sideways-teeth, round 2
Date: 2026-12-20
Reviewer: same independent Gate C review agent as round 1
Draft reviewed: `script.txt` as on disk 2026-12-20 20:04; labels in `story.js` (20:06); `narration/words.json` (stand-in); `02-claim-ledger.md` as updated by the writer at 20:08. Not updated since round 1: `04-draft.md`, `03-hooks.md` (both 19:57-19:58, still the round 1 text)
Planned runtime and words: 131 words, 11 lines. Stand-in (2.80 w/s): last word "tooth." ends 46.41 s, about 47.2 s with the tail. Real Bryce read at the measured 3.08 w/s: about 43 s.
Sources: same four raw page texts in the session scratchpad (`asme-page.txt`, `pilatus-history.txt`, `vh1.txt`, `srf.txt`). No web browsing.

### What changed and how it checks

| Line | Round 2 text (or label) | Source text found | Verdict |
|---|---|---|---|
| L01 | "In places, a train on Mount Pilatus climbs nearly one foot up for every two feet forward." Label "Up to 48%" | ASME: "a rise of nearly one meter in two meters of run on the steepest sections of the line". PB: "maximum 48%, average 38%" | Supported: round 1 fix 1 done. **But 17 words, not 16** (In, places, a, train, on, Mount, Pilatus, climbs, nearly, one, foot, up, for, every, two, feet, forward). Hook limit is 16 (narration.md table; hooks.md rule 2). See required fix 2 |
| L03 | "On a slope this steep, that gear could climb out of the rail." | as round 1 | Supported |
| L04 | "So the builders needed a new kind of track." | PB: "a special cogwheel system with a special rack" | Supported |
| L06 | "The teeth point sideways, and two flat gears grip them from both sides." | as round 1 (ASME, VH, PB) | Supported |
| L07 | "A disk under each gear tucks beneath the rail, so the gear cannot jump out." | VH: guide disks "prevent them from jumping out"; ASME: flanges roll under the rack | Supported |
| L08 | "So the car can hardly derail." Picture: car holds its line, no gust (`story.js` line 67; `carGust.t = -9`, never fires) | SRF: "so dass ein Zug fast nicht entgleisen kann" | Supported, almost word for word. Wind no longer drawn. 6 words: one short sentence, at a payoff (allowed, at most 3) |
| L09 | "Since eighteen eighty-nine, the line has been the world's steepest cog railway." Labels "1889", "Steepest: up to 48%" | PB: "record gradient of 48% since 1889 ... unrivalled worldwide to this day". ASME, SRF | Supported; the "it" fault is gone |
| L10 | unchanged | VH, SRF | Supported |
| L11 | "The red cars still climb over five thousand feet on them, tooth by tooth." | PB: "Difference in altitude 1635 m"; SRF: "Die roten Triebwagen überwinden eine Höhendifferenz von 1635 Meter - notabene mit dem gleichen System wie im Jahr 1889". 1,635 m = 5,364 ft, so "over five thousand feet" is the loosest true wording. PB: system "remains practically unchanged" | "Still climb over five thousand feet on them": supported. **"Red": not supported for today's cars.** The SRF page is dated "30.05.2013, 14:31"; PB says the railway reopened on 5 June 2023 "with a completely new fleet" ("8 railcars for 46 passengers each"). SRF's "roten Triebwagen" are the old cars. No opened source gives the colour of the 2023 cars. Ledger C19 cited it as "today's railcars": wrong. Required fix 1 |
| caption.txt | unchanged | | Acceptable (round 1 suggestion 9 still open) |

Other claims unchanged from round 1 and still supported (L02, L05, L10).

### Mandatory requirements

| Code | Result | Evidence |
|---|---|---|
| M1 Factual accuracy | **FAIL (one word)** | L11 "The red cars": the only source for red (SRF) is from 2013 and describes the fleet that PB says was fully replaced in 2023. Everything else narrated, labelled and drawn now matches a source; the round 1 gradient fault is fixed (L01 "In places", labels "Up to 48%" and "Steepest: up to 48%") |
| M2 Source verification | Pass, after the reviewer's ledger corrections | Every narrated claim now has a ledger row with opened sources (C15 covers "over five thousand feet"). C19 was marked safe on a misread date; corrected to not safe (see "Ledger corrections" below). `04-draft.md` still lists the round 1 lines and ledger ids: update it (remaining fix 3) |
| M3 Coherent storytelling | Pass | Same causal spine; L09 now names "the line"; L11 now adds a new fact (the full climb) instead of restating L10 |
| M4 Clear narration | Pass, with one standard breach | Longest line 17 (L01), none over 20; no R7; first-two-seconds rule met ("train" at 0.86 s, car moving at frame 0); not a banned opening. One short sentence (L08, 6 words, at a payoff). **L01 is 17 words; the hook limit is 16** (required fix 2). Not an M/R code by itself, but the standard's hard number for the hook line |
| M5 Production feasibility | Pass, with a production note | Every line has a picture; 0 characters; real read about 43 s. Stand-in about 47.2 s, 0.2 s over the 47 s window (MINECRAFT.md "Check before pushing", step 2). Fixes 1 and 2 cut 2 words (about 0.7 s at 2.80 w/s), which brings the stand-in to about 46.5 s |

### Automatic rejections

| Code | Triggered? | Evidence |
|---|---|---|
| R1 Weak opening | No | "In places," delays the subject by two words, but "train" is said at 0.86 s and the car is moving at frame 0; not a banned opening |
| R2 Broken promise | No | L01's "how?" is answered in L02-L07; L01 no longer implies the whole climb is 1-in-2 |
| R3 Unsupported fact | **Yes** | L11 "red": the 2023 cars' colour is in no opened source (SRF 2013 predates the new fleet) |
| R4 Invented drama | No | L08 "hardly derail" is SRF's own "fast nicht entgleisen"; the gust is gone |
| R5 Hooks not done | No | unchanged, 5 hooks, 5 families |
| R6 Copying | No | unchanged |
| R7 Greeting, announcement, summary, moral, request | No | L11 is no longer a restatement of L10 |
| R8 Unlabelled fiction | No | L03 still "could", what-if look |
| R9 Unsafe content | No | L08 wording is SRF's own; the operator (PB) says the system "enables a safe journey" |

### Channel rules (MINECRAFT.md)

| Rule | Result | Evidence |
|---|---|---|
| No game name | Pass | "Minecraft" not in `script.txt`, `caption.txt` or `story.js` (searched) |
| First frame shows subject and act | Pass | unchanged |
| Never open on a date | Pass | L01 opens "In places" |
| Twist in last 25% | Pass | L10 starts 38.22 of about 47.2 s (81%) |
| 9-13 lines, about 100-130 words | Pass | 11 lines, 131 words (129 after fixes 1 and 2) |
| Title 3-6 words | Pass once filed | "The Train With Sideways Teeth" (5 words), plain, gives nothing away. Only in the `story.js` header comment so far: file it in the LOG line |
| At most 3 characters | Pass | none |
| Hypotheticals said as hypotheticals | Pass | L03 |
| Ending: answer plus one verified detail; echo shot | Pass after fix 1 | L11 adds the full climb (C15) over the first-frame echo shot |
| Last line within the final 2 s | Pass | "tooth." ends 46.41 s; tail about 0.8 s |
| Year only where it matters | Pass | 1889 once (L09) |
| Say-it-as-written | Pass | "eighteen eighty-nine", "five thousand feet" spelled out |

### Advisory score (diagnostic only; no pass mark)

| Category | Max | R1 | R2 | Evidence (line ids) |
|---|---|---|---|---|
| Opening hook | 20 | 15 | 15 | L01 is now true to the sources, but "In places," puts two soft words before "train" and makes the line 17 words; the ratio still needs a beat to picture |
| Curiosity and retention | 20 | 14 | 15 | L11 now pays with a new number (over five thousand feet) instead of repeating L10. Still: L04 is a bridge line, the turn (L05, 17.95 s) lands at 38% |
| Story progression | 15 | 11 | 12 | L09 now follows on "the line"; the end no longer doubles a beat. L09 is still a record fact after the mechanism, not caused by L08 |
| Narration quality | 15 | 11 | 12 | L04 now ends "track", so L02-L04 no longer all end "rail"; L08 "So the car can hardly derail." is short at a payoff and lands on its key word. Left: L03 still ends "of the rail" (key word "out" buried), L07 "under ... beneath", L05 "side" and L06 "sides" one after the other |
| Clarity and simplicity | 10 | 7 | 8 | The L09 "it" is gone. L06 "flat gears" still leans on the picture |
| Visual storytelling potential | 10 | 8 | 7 | With the gust removed, L08's shot (S10) is the car holding still on the track: no visible change on that line, and L08, L09 and L11 are all the car on the slope. Suggestion 2 |
| Ending and payoff | 10 | 6 | 7 | L11 now carries one new verified detail over the echo shot and lands on "tooth". Held at 7: "five thousand feet" arrives after the twist, so the last beat is a size fact rather than a reveal |
| **Total** | **100** | **72** | **76** | |

Mandatory requirements M1-M5: M1 not met (L11 "red")
Automatic rejections: R3 (L11 "red")
Advisory score: 76/100 (diagnostic only; no pass mark)
Verdict: BLOCKED (M1, R3), one-word fix

### Required fixes

1. **L11: drop "red"** (blocking, M1/R3). For example "The cars on Pilatus still climb over five thousand feet on them, tooth by tooth." (15 words) or "Its cars still climb over five thousand feet on them, tooth by tooth." (13 words; "its" would point back at L10's "no other railway", so the first is clearer). Keep "red" only if a current source that was opened (for example a PB page about the 2023 cars) gives the colour, with its own ledger row. The drawn car may stay red as a style choice; it is no longer narrated as a fact.
2. **L01: 16 words at most** (standard's hook limit; not an M/R code, but required). Drop the second "feet": "In places, a train on Mount Pilatus climbs nearly one foot up for every two forward." (16 words; the round 1 suggestion).
3. **Housekeeping before push:** update `04-draft.md` (round 2 lines, word counts, ledger ids: L11 now C14, C15; L08 picture without gust; labels "Up to 48%", "Steepest: up to 48%") and the H1 text in `03-hooks.md` to the qualified wording. File the title "The Train With Sideways Teeth".

Production: after fixes 1 and 2, rebuild the stand-in and confirm it is 47 s or under (expected about 46.5 s). If not, write the one-sentence reason (stand-in reads at 2.80 w/s, Bryce at 3.08 w/s, real read about 43 s).

### Ledger corrections made by the reviewer (`02-claim-ledger.md`)

Exactly these changes, nothing else:
- C19 (today's cars are red): evidence now says the SRF page is dated 30.05.2013, before PB's completely new fleet of 5 June 2023, and no opened source gives the 2023 cars' colour; uncertainty Low -> High; safe to narrate Yes -> No (picture may stay red as a style choice); used in "L11, picture" -> "picture only".
- C14: safe wording "The red cars still climb ... on them" -> "The cars still climb ... on them" (no "red": see C19).
- C05: safe wording "could climb right out of the rail" -> "could climb out of the rail" (matches L03).
- C06: safe wording "a new kind of rail" -> "a new kind of track" (matches L04).
- C10: safe wording "so neither gear can jump out" -> "so the gear cannot jump out" (matches L07).
- Picture claims, railcar note: "the cars are red per SRF's photo caption" replaced by a note that SRF (2013) describes the cars of that time and red is a style choice, not a narrated claim (C19).

### Suggestions (non-blocking)

1. L03: end on the key word: "On a slope this steep, that gear could climb right out." (11 words; also saves time).
2. L08 picture: the car now holds still. Give the line a visible change that shows the claim, for example a quick x-ray cut of a disk catching under the rail's lip as the car is nudged (no wind), or a sideways shove the car does not follow.
3. caption.txt line 1 (round 1 suggestion 9) still open: "only works because one engineer" is stronger than PB ("Eduard Locher and his team").
4. Captions: emphasis on "side" (L05) or "sideways" (L06), "jump" (L07), "derail" (L08); at most one per caption chunk.
5. Owner should check how Bryce says "Pilatus" and "derail".

### Creative review pre-read, round 2 (advisory; signed as pre-read, not as reviewer)

Pre-read by: independent Gate C review agent. Text, picture notes and stand-in timings only; no Bryce take heard.

1. Interesting: **yes**, unchanged (a rail with sideways teeth, used once in the world).
2. Opening curiosity: **partly**. True now, but "In places," is a soft start; the moving train on the staircase still does the work.
3. Progression holds: **partly**. L03 and L05 are strong beats; L04 is a bridge and L08 now has a still picture.
4. Ending delivers: **mostly**. L11 now adds the full climb ("over five thousand feet") over the echo shot, which gives the viewer one more thing to repeat.

Gut: would I keep watching after line 1? **6/10**. Prediction vs our typical: **about the same**; the ending is better than round 1, the opening a little softer.

Creative review: pre-read only; owner decision pending (on the rendered video)

## Review: pilatus-sideways-teeth, round 3
Date: 2026-12-20
Reviewer: same independent Gate C review agent as rounds 1 and 2
Draft reviewed: `script.txt` and `narration/words.json` (20:12), `04-draft.md` and `03-hooks.md` (20:12, round 3 / round 2 notes), `story.js` labels (20:09), `02-claim-ledger.md` (20:09). Same four saved source texts; no web browsing.
Planned runtime and words: 131 words, 11 lines (line lengths 16, 12, 13, 9, 10, 13, 15, 6, 12, 10, 15). Stand-in: "tooth." ends 46.41 s, about 46.8 s with the tail (inside the 47 s window). Real Bryce read at 3.08 w/s: about 43 s.

### Round 2 fixes

| Fix | Now | Check | Verdict |
|---|---|---|---|
| 1. L11 drop "red" | "The cars on Pilatus still climb over five thousand feet on them, tooth by tooth." (15 words) | PB: "Difference in altitude 1635 m" (1,635 m = 5,364 ft); PB: system "remains practically unchanged"; SRF: "mit dem gleichen System wie im Jahr 1889". No colour narrated; red stays a drawing choice (C19, picture only) | Done, supported |
| 2. L01 16 words at most | "In places, a train on Mount Pilatus climbs nearly one foot up for every two forward." (16 words) | ASME: "nearly one meter in two meters of run on the steepest sections"; PB: maximum 48%, average 38% | Done, supported |
| 3. Housekeeping | `04-draft.md` has the round 3 narration and change note; `03-hooks.md` has the round 2 H1 wording; title "The Train With Sideways Teeth" (5 words) filed in `04-draft.md`; labels "Up to 48%", "Steepest: up to 48%" in `story.js` | Done. Small leftover: ledger C02 safe wording still reads "every two feet forward" (script: "every two forward"); same meaning, not blocking |

Other lines unchanged from round 2 and still supported. "Minecraft" not in `script.txt`, `caption.txt` or `story.js` (searched).

### Mandatory requirements and automatic rejections

| Code | Result | Evidence |
|---|---|---|
| M1 Factual accuracy | Pass | Every narrated line, label and drawn fact matches a source; "red" is no longer narrated; L01 carries "In places" |
| M2 Source verification | Pass | Every line has a ledger row with opened sources (L11: C14, C15) |
| M3 Coherent storytelling | Pass | Same causal spine; L11 adds a new verified fact over the echo shot |
| M4 Clear narration | Pass | Hook line 16 words, longest line 16, none over 20; "train" by 0.86 s; one short payoff line (L08, 6 words) |
| M5 Production feasibility | Pass | Stand-in about 46.8 s (47 s window met); every line has a picture; 0 characters |
| R1-R9 | None triggered | R3 cleared (L11 "red" gone; L01 qualified). Twist L10 starts 37.88 s (81%). No greeting, summary, fiction or unsafe content |

### Advisory score (diagnostic only; no pass mark)

| Category | Max | R2 | R3 | Note |
|---|---|---|---|---|
| Opening hook | 20 | 15 | 15 | Now within the 16-word limit; "In places," is still a soft first two words |
| Curiosity and retention | 20 | 15 | 15 | unchanged |
| Story progression | 15 | 12 | 12 | unchanged |
| Narration quality | 15 | 12 | 12 | L11 "on Pilatus ... on them" repeats "on"; L03 still ends "of the rail" |
| Clarity and simplicity | 10 | 8 | 8 | L11 "them" points back to L10's "sideways teeth": clear |
| Visual storytelling potential | 10 | 7 | 7 | L08 shot still has no visible change (round 2 suggestion 2 open) |
| Ending and payoff | 10 | 7 | 7 | unchanged |
| **Total** | **100** | **76** | **76** | |

Mandatory requirements M1-M5: all pass
Automatic rejections: none
Advisory score: 76/100 (diagnostic only; no pass mark)
Verdict: PASS (Gate C)

### Remaining items (none blocking)

- Ledger C02 safe wording: change "every two feet forward" to "every two forward" to match L01.
- Still open from round 2: L08 picture change (suggestion 2), caption.txt line 1 "only works because one engineer" (suggestion 3), caption emphasis (suggestion 4), owner to check Bryce's "Pilatus" and "derail" (suggestion 5).

### Creative review pre-read, round 3 (advisory)

Unchanged from round 2: interesting yes; opening partly; progression partly; ending mostly. Gut 6/10; prediction about the same as our typical.

## Writer's notes after round 3 (not part of the review)

- Ledger C02 wording fixed ("every two forward"); caption line 1 no longer says "only works because one engineer".
- Stand-in length 46.8 s narration + 0.4 s hold = 47.2 s video (stand-in reads at 2.80 words/s; Bryce measured 3.08 on
  hoover-dam, so the real read should be about 43-44 s).
- Picture: 13 shots; 21 stills checked on the Mac across 3 fix rounds (car framing, a tree in front of the first frame, rack
  close-ups too tight, the disk cutaway made readable with a clipped cross-section, the "only one" row rearranged). L08 shot
  is a quiet hold on the car (reviewer suggestion noted, not changed).

Creative review: pre-read only; owner decision pending (on the rendered video)
