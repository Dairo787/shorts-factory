# 04 Draft: how-many-clouds

Planned rate: 3.06 words a second (channel measurement, KURZGESAGT.md). 153 words (round 3), about 50 s. Stand-in length is recorded after `narrate.py estimate`.

## Beat outline (one new picture every 2 to 3 s)
| Beat | Lines | Picture |
|---|---|---|
| Hook | L01 | S1: Earth from space, lit from the right, white cloud swirls drifting; a "clouds: ?" counter flickering at the top |
| Easy route | L02 | S2: a small flat satellite sweeps over the planet, a scan band passes; pill "whole planet, every 1-2 days" |
| Problem one: size | L03-L04 | S3: wipe; a tiny puff beside a long cloud sheet that runs off-screen; pills "0.1 km" and "thousands of km", "range measured" |
| Small outnumber big | L05 | S4: one big cloud on one side, a crowd of small puffs popping in on the other |
| Sharper cameras | L06 | S5: zoom-through into a patch of sky; each zoom finds more, smaller puffs; viewfinder corners; pills "Sharper camera", then "More, smaller clouds" |
| Problem two: edge | L07-L09 | S6: one cumulus close up; a faint halo of small dots spreads out around it into the "clear" blue; pill "twilight zone", then "tens of km" with an arrow |
| No clean line | L10 | S7: a dashed outline tries to trace the cloud's edge and keeps shifting |
| Turn: cover | L11 | S8: zoom out to Earth; a gauge ring around the planet |
| Two-thirds | L12 | S8 cont.: the gauge fills; counter to "≈ 67%" |
| Biggest share | L13 | S9: wipe; a cover bar split into parts; a giant sheet over the white half: pills "> 200 km wide", "≈ 50%", "share of all cloud cover" |
| Swarms | L14 | S9 cont.: a swarm of tiny puffs fills a small slice: "< 10 km", "≈ 15%" |
| Payoff, loop | L15 | S10: back to the first composition, the "?" counter flickers again, faster as the camera pushes in |

## Narration (round 3; 153 words)
| Id | Line | Words | Ledger |
|---|---|---|---|
| L01 | How many clouds are floating over Earth right now? | 9 | (question; answered by C12) |
| L02 | Satellites photograph the whole planet, so counting them sounds easy. | 10 | C01 |
| L03 | The first problem is size. | 5 | C02, C03 (set-up) |
| L04 | Measured clouds range from tiny puffs to sheets thousands of kilometres wide. | 12 | C02 |
| L05 | And the small ones far outnumber the big ones. | 9 | C03 |
| L06 | Sharper cameras keep finding smaller clouds, in even greater numbers. | 10 | C04 |
| L07 | Then there is the edge. | 5 | C05 (set-up) |
| L08 | Clouds are wrapped in a twilight zone of cloud bits forming and drying away. | 14 | C05 |
| L09 | It reaches tens of kilometres into air that looks clear. | 10 | C06 |
| L10 | So there is no clean line where one cloud stops. | 10 | C07 |
| L11 | What scientists can pin down is how much of the planet clouds cover. | 13 | C08 |
| L12 | Satellite pictures put that at about two-thirds. | 7 | C09 |
| L13 | The biggest share comes from sheets wider than 200 kilometres. | 10 | C10b, C10 |
| L14 | But the swarms of small clouds, by far the most numerous, add only about a seventh. | 16 | C11, C03 |
| L15 | So the number of clouds over Earth depends on how closely you look. | 13 | C12 |

Labels (each a ledger claim; as built in story.js): "Whole planet, every 1-2 days" (C01); "0.1 km", "thousands of km" and "range measured" (C02); "Small ones: most numerous" (C03); "Sharper camera", "More, smaller clouds" (C04); "Twilight zone" (C05); "tens of km" (C06); "Where does it stop?" (C07, a question, no fact); "Cloud cover" and "≈ 67%" (C08, C09); "> 200 km wide", "≈ 50%" (C10, C10b); "< 10 km", "≈ 15%" (C11); "share of all cloud cover" (C10, C11). No count of clouds is ever shown: the counter pill reads "clouds: ?" and pulses (symbolic).

Turn: L11 (word 88 of 153, about 58%). First new gap by 15 s: L03-L04 (about 7-13 s) open "why is size a problem?".

## Ear pass (narration.md section 9), re-run on the round 3 lines
- [x] Every line one breath, one new thing; the longest is L14 at 16 words.
- [x] No line over 20 words; hook 9 words; short lines (6 or fewer): L03, L07 (two, both turns into a problem).
- [x] No three neighbouring lines within two words of each other (9,10,5 / 10,5,12 / 12,9,10 / 5,14,10 / 14,10,10 / 10,10,13 / 13,7,10 / 7,10,16 / 10,16,13).
- [x] First words all differ from the line before; linking words: And (L05), Then (L07), So (L10, L15), But (L14): 5 of 15, never the same twice running.
- [x] One tense (present). "You" only in L15.
- [x] One number per sentence at most: L04 (thousands of kilometres), L09 (tens of kilometres), L12 (two-thirds), L13 (200 kilometres), L14 (a seventh). Five spoken numbers, one over the four-per-script guideline; the exact figures go on pills.
- [x] No colon, no semicolon, no dash; one question (L01). L14 has two commas (the limit).
- [x] No tells from section 10 ("far outnumber" and "by far" are comparisons, not intensifiers).
- [x] L01 and L15 match: "How many clouds ... over Earth right now?" / "the number of clouds over Earth depends on how closely you look."
- [x] Say-it-as-written: no years, no symbols, no ranges in the narration; "two-thirds" written out; "200" is a plain number.
- Ear risks to listen for: "cloud bits" (L08); "What scientists can pin down" (L11).

## Changes for round 2 (after review round 1: BLOCKED M1/R4 on the S3 "8,000 km" pill)
- S3 label: "8,000 km" replaced by "thousands of km" (8,000 km is the paper's sample window, not a measured cloud). Ledger C02 updated.
- L08: "Around each cloud lies" -> "Clouds are wrapped in" (closer to Koren's "clouds are surrounded by"; reviewer advisory).
- L11: the cleft "What scientists measure instead is" -> "Scientists also track something easier to pin down:" ("also", not "instead": sizes are counted too). The script's one colon.
- L13: "About half of it comes from the giant sheets" -> "The biggest share comes from sheets wider than 200 kilometres" (precise, one spoken number; "biggest share" is C10b, derived; the pill gives "≈ 50%").
- L14: "Meanwhile" -> "But all" (a real contrast).
- L15 kept: it is the honest answer to L01 and loops to the first picture; the L13-L14 contrast stays just before it.
Spoken numbers now: L04 thousands, L09 tens, L12 two-thirds, L13 200, L14 a seventh (still five; the exact figures are on pills).
Line lengths: 9,10,5,12,9,10,5,14,10,10,15,7,10,12,13 (no three neighbours within two words).

## Changes for round 3 (after review round 2: BLOCKED M1 R3/R4 because the documents still planned "8,000 km")
- 04-draft.md: beat outline, label list and ear pass rewritten to match story.js and the round-3 lines ("thousands of km"; "> 200 km wide").
- 01-research.md (Conflicts) and the ledger footnote: "8,000 km" pill wording removed.
- caption.txt: the Wood and Field note now says "scales from 0.1 km to 8,000 km, with clouds observed up to thousands of kilometres" (the study's range, not a cloud size).
- L11: "Scientists also track something easier to pin down: how much of the planet clouds cover." -> "What scientists can pin down is how much of the planet clouds cover." (spoken, no colon; still no "instead"). Reviewer's advisory.
- L14: "But all the swarms of small clouds add only about a seventh." -> "But the swarms of small clouds, by far the most numerous, add only about a seventh." (ties count to cover so L15 follows; C03). Reviewer's advisory.
