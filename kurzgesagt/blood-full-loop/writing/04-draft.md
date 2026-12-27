# 04 Draft: blood-full-loop

Structure: how something works (follow one red cell), ending one step beyond plus a callback to the first frame. Tense: present throughout. Person: "you/your" only for the viewer's own body.

## Beat outline (one new picture every 2-3 s)
| Beat | Lines | Picture |
|---|---|---|
| Hook | L01 | S1: person figure in profile, flat heart on the chest, a red disc leaving the heart on a dotted loop down the body and back; pill "1 full loop = ?" |
| Out of the heart | L02 | S2 (zoom): big flat heart, left side marked, it squeezes on "squeezed" and "beat" and the disc shoots out |
| Branching | L03 | S3 (wipe): a vessel tree draws itself, branch after branch, the disc rides down it |
| Capillary | L04-L05 | S4 (zoom, body backdrop): a tube narrower than the disc; pills "capillary 5–10 µm", "red cell 7–8 µm"; on "fold" the disc squashes and slips in |
| Unload | L06 | S5: the disc slows; small cyan O₂ dots drift out into tissue cells; the disc turns darker red (C17) |
| Back to the heart | L07 | S6 (wipe): the route map: body half of the figure-eight lights up, disc returns to the heart |
| Turn | L08 | S6 continues: pill "half done"; the lung half of the route still a dim dotted line |
| Lungs | L09-L10 | S7 (zoom): two flat lungs, the disc enters a lung tube; counter 0 → 0.75 s; disc brightens to red (C17) |
| Full loop | L11 | S8: whole figure-eight lit; disc back at the heart; ping; pill "1 full loop" |
| The rule | L12 | S9 (wipe): two jugs, "1 minute" fills to the level of "your blood"; pills "≈ 5 L" |
| Answer | L13 | S10 (zoom): the disc runs the loop map while a counter goes to 60 s; pill "on average ≈ 1 minute" |
| Exercise | L14 | S11 (wipe): a running figure, heart pulsing fast; pill "≈ 4×"; counter 60 s → 15 s |
| Lifetime | L15 | S12: a calendar grid of 120 day squares fills; pill "≈ 120 days"; an old cell shrinks, a new one pops |
| Lifetime loops | L16 | S13: counter 0 → 170,000 loops over the spinning loop map |
| Callback | L17 | S14: S1 again; pill "≈ 1 loop" |

## Narration (final after the ear pass; one sentence per line; ledger ids)
| Id | Line | Words | Ledger |
|---|---|---|---|
| L01 | How long does your blood take to circle your whole body? | 11 | C10 (question) |
| L02 | Follow one red cell, pushed out of your heart's left side with each beat. | 14 | C01, C15 |
| L03 | The pipes it travels through branch and narrow, again and again. | 11 | C02 |
| L04 | At their tips, they are barely wide enough for a red cell to squeeze through. | 15 | C03 |
| L05 | To fit, the cell may have to fold in on itself. | 11 | C04 |
| L06 | In those tiny tubes the flow slows down, giving it time to unload oxygen. | 14 | C05, C17 (drawing) |
| L07 | Then the veins carry it back to your heart. | 9 | C06, C01 |
| L08 | Its trip is only half done. | 6 | C01 |
| L09 | The right side of your heart pumps it out again, this time through your lungs. | 15 | C01 |
| L10 | It spends about three quarters of a second in the lungs' tiniest tubes, loading fresh oxygen. | 16 | C07, C17 (drawing) |
| L11 | Then it is back at the left side, where it started. | 11 | C01 |
| L12 | Each minute at rest, your heart pumps about as much blood as your whole body holds. | 16 | C08, C09 |
| L13 | So on average, one full loop takes about a minute. | 10 | C10 |
| L14 | Hard exercise speeds the heart up until a loop can take about fifteen seconds. | 14 | C11 |
| L15 | A red cell lasts about four months before it is replaced. | 11 | C12 |
| L16 | That adds up to roughly 170,000 trips around your body. | 10 | C13 |
| L17 | In the time it took to hear all this, your blood went round about once. | 15 | C14 |

Total 209 words (round 3). Stand-in estimate (agents/narrate.py): 71.1 s. Spoken numbers: five, one per line (three quarters of a second, a minute, fifteen seconds, four months, 170,000).

## Round 2 changes (after review round 1)
- L01: "How long does one red blood cell take to circle your body?" -> "How long does your blood take to circle your whole body?" (subject "blood" by about 1.6 s; matches the Oxford wording and L17). Rescored in 03-hooks.md.
- L02: now "Follow one red cell, squeezed out ..." (narrows from blood to one cell; the red cell is first named here).
- L10: "in the lungs' tiny tubes" -> "in the lungs" (removes the repeat of "tiny tubes" from L06; easier to hear).
- L13: "So on average, a red cell makes the full loop in about a minute." -> "So on average, one full loop takes about a minute." (shorter; breaks the run of similar lengths).
- L14: "In hard exercise, the heart pumps so much more that ..." -> "Hard exercise speeds the heart up until ..." (no fronted phrase; no repeat of "the heart pumps" from L12).
- L15: ends on "replaced" instead of "replaces it".
- L16: "At about a loop a minute, that adds up to roughly 170,000 trips around you." -> "That adds up to roughly 170,000 trips around your body." (one number per line, M4; "body" not "you").
- Ledger: C01 adds the Oxford Companion ("two pumps in series"); C03 adds BioNumbers red cell 7.7 µm, capillary radius about 5 µm and Mauroy 2008; C04 adds Mauroy 2008; C05 adds NCI SEER; new C17 (darker red after giving up oxygen, bright red after the lungs: OpenStax 18.3 and ASU Ask a Biologist) for the drawn colour change.

## Round 3 changes (after review round 2)
- L10: "in the lungs" -> "in the lungs' tiniest tubes" (M1/R3: the 0.75 s is the time in a lung capillary, C07, not in the whole lung). S7 pill relabelled "lung capillary".
- L02: "squeezed out" -> "pushed out" (so "squeeze" in L04 lands fresh).
- Kept (advisory, writer's choice): five spoken numbers, one per line; the route tour L02-L07 (the squeeze at L04-L05 is the intrigue there).

## Ear pass (narration.md section 9)
- [x] One breath per line; no line over 16 words; hook 11 words.
- [x] No stumbles read aloud.
- [x] Eyes closed: each line names its subject (cell, pipes, tubes, veins, heart, lungs). L04 "their tips" refers to the pipes of L03.
- [x] One new thing per line.
- [x] At most one number per line.
- [x] Key word last: body, beat, again, through, itself, oxygen, heart, done, lungs, oxygen, started, holds, minute, seconds, replaced, body, once. (L03 ends on "again": the repetition is the point.)
- [x] Links: Then (L07, L11), So (L13): 3 of 17 lines, never twice running. Fronted phrases with a comma: L02 (participle after), L04, L05, L12, L13 only.
- [x] No two consecutive lines share a first word (How/Follow/The/At/To/In/Then/Its/The/It/Then/Each/So/Hard/A/That/In).
- [x] No three consecutive lines within two words of each other in length (checked: 11,14,11,15,11,14,9,6,15,16,11,16,10,14,11,10,15).
- [x] One short sentence (L08, 6 words, at the turn).
- [x] No tells from section 10; no "this" pointing at the screen (L17 "all this" = the narration the viewer heard).
- [x] One question (L01). No colon, dash, semicolon.
- [x] Say-it-as-written: no years; "three quarters", "fifteen seconds", "four months" in words; 170,000 with commas.
- [x] Whole script: one tense (present, L17 past for the video just heard), L01 and L17 match (how long a loop takes / about the length of this video).
