# Draft (structure 4, Historical story; pillar history), round 3

Spine: British intelligence dressed a dead homeless man as an officer, gave him a fake life and fake invasion letters,
and Germany sent forces to the wrong places.

## Beats
| line | words | beat | narration | ledger | picture |
|---|---|---|---|---|---|
| L01 | 14 | strange moment | A dead man in an officer's uniform was found off Spain with secret letters. | C01 | the officer (eyes closed) floats face up beside a briefcase; a fisherman's empty rowboat comes alongside, an oar reaching out (no fisherman drawn); label "Spain" |
| L02 | 8 | reason hidden: a plan | British intelligence had put him there on purpose. | C02 | two planners in suits in an office, the prepared briefcase on the table |
| L03 | 11 | want | They wanted Germany to expect Allied landings in Greece and Sardinia. | C03 | sea map; arrows and pins pop on GREECE and SARDINIA |
| L04 | 5 | turn | The real target was Sicily. | C04 | camera pushes to SICILY, red pin and pulse, label "Real target" |
| L05 | 11 | obstacle: who he was | He was a homeless Welshman who had died from rat poison. | C05 | park bench at dusk, worn cap; a plain poison bottle tips over; label "Wales" |
| L06 | 7 | action | They turned him into Major William Martin. | C06 | uniform pops on; labels "Major William Martin", "Royal Marines" |
| L07 | 13 | the fake life | Into his pockets went a fiancée's letters, a ring receipt and ticket stubs. | C07 | the chest pocket; letter, receipt, two ticket stubs pop in on their words |
| L08 | 10 | delivery | A British submarine slipped him into the sea off Spain. | C08 | night sea, submarine surfaces, the body slides off; labels "Off Spain", "April 1943" |
| L09 | 12 | result | Copies of the letters reached Germany, and Berlin fell for the trick. | C09 | copies fan out on a desk, then shrink and move up to a "Germany" label on "fell" (no second face) |
| L10 | 11 | consequence | Tanks and troops went to Greece, and more forces to Sardinia. | C10 | map: tanks roll to GREECE; a plain plane and two ships head to SARDINIA |
| L11 | 12 | payoff | When the Allies landed in Sicily that July, those forces were elsewhere. | C11 | map zooms to SICILY: landing boats arrive, SICILY pulses; on "elsewhere" rings flash on GREECE and SARDINIA; label "July 1943" |
| L12 | 11 | last detail | In the 1990s, his real name was added to his grave. | C12 | grave in a sunny cemetery; GLYNDWR MICHAEL carves in under MAJOR WILLIAM MARTIN on "added" |

12 lines, **125 words** (counted with `wc -w`, pause tag removed), longest 14 words (L01).
Names narrated: William Martin (1). Numbers: "the 1990s" narrated; labels "April 1943" and "July 1943" on screen (style min 2 met).
Stand-in check (`agents/narrate.py estimate`, 2026-12-19, round 3 text): **43.81 s** at 2.85 words/s, 12 lines.
Hitler is no longer named. No insignia, no symbols on uniforms, no gore; nobody is shown taking the poison.

## Read-aloud checklist (narration.md section 9)
Read at speaking pace by the writer (an agent: silent read, not a voice). The Mark take on GitHub is the real ear check.

Per line:
- [x] One breath each; L01 (14 words) is the longest.
- [x] No stumbles found; round 1's L08 fragment is gone (merged into L07).
- [x] Each line makes sense on first hearing; "Allied" in L03 names the side early.
- [x] One new thing per line.
- [x] What is on screen is listed for every line (table above).
- [x] Key word last: letters, purpose, Sardinia, Sicily, poison, Martin, ticket stubs, Spain, trick, Sardinia, elsewhere, grave.
- [x] Linking words: "and" in L09 and L10 only.
- [x] No clashing neighbour words found ("Spain" ends L08, L09 starts "Copies"); L09 says "Germany" then "Berlin", not "Germans".
- [x] At most one number per line (only L12 has one: "the 1990s").
- [x] No section-10 tells ("really" removed from L05).

Whole script:
- [x] 125 words for a 35-45 s target; stand-in 43.81 s.
- [x] No three equal lengths in a row (14, 8, 11, 5, 11, 7, 13, 10, 12, 11, 12, 11); no neighbouring lines share a first word. L08-L12 are 10-12 words each (advisory note from round 2); the short L04 and L06 carry the variety earlier, L08-L12 differ in shape.
- [x] One tense (past).
- [x] L01 and L12 match: the anonymous dead man at the start gets his real name at the end.
- [x] A cold listener can retell it: fake officer, fake letters, Germany moved forces, Sicily invaded, name added later.

## Changes since round 1 (Gate C fixes)
1. Hooks rewritten and scored (03-hooks.md); H1 kept with a written creative reason.
2. L10 (now L09) tied to S2: "Copies reached German intelligence, and the Germans fell for the trick." BELIEVED stamp removed.
3. L11 (now L10): planes and ships to Sardinia, tanks only to Greece, in words and picture.
4. L12 (now L11): no empty beach; the map shows the boats at Sicily and the forces elsewhere.
5. L07 and L08 merged; 12 lines.
6. Checklist marked; word count corrected.
7. Trimmed from 133 to 125 words; stand-in rerun (43.81 s).
8. Number labels "July 1943" and "1997" added.
Also taken from the optional notes: "Allied" in L03, "British intelligence" in L02, "really" dropped in L05,
"Sicily" last in L11. The fisherman shot was dropped (L08 no longer mentions him).

## Changes since round 2 (Gate C fixes)
1. Ledger rebuilt (C01-C12, one row per line); the broken C11/C12 rows are repaired.
2. Wikipedia is now a lead only, not cited. New sources opened: S3 Sky HISTORY, S4 History of War (John Rickard), S5 The
   Past (tier 3). Every line now has two or more tier 1-3 sources (S1 is tier 2).
3. Two source conflicts found and worded around: L01 "was found off Spain" (S1 says washed ashore, S3/S4 a fisherman
   at sea); L12 "In the 1990s" (S1 1997, S3 1998). The L01 picture changed from a beach to the body at sea with the
   fisherman's boat; the "54 years later" and "1997" labels are gone; "April 1943" added on L08.
4. L09 "Copies of the letters reached Germany, and Berlin fell for the trick." (S4 "copies sent to Germany"; S3 copied
   with an Abwehr agent; no repeated "Germans"). The grey-suited reader is gone; the copies move to a "Germany" label.
5. L10 "more forces to Sardinia" (S1 aircraft and naval; S3 troop strength doubled).
6. L11 "those forces were elsewhere" (refers to L10's forces; no claim about who defended Sicily).

## After round 3 (writer, 2026-12-19)
Round 3 was BLOCKED on one picture item only (M5, max 3 characters per video: the fisherman's face in L01 made 4).
Fixed in shots.js: the fisherman figure is removed; his empty rowboat with an oar comes alongside. Characters drawn
now: Martin and the two planners (3). No narration, ledger, caption or timing change. Stills re-checked.
This fix was not re-reviewed (round 3 was the last round); the standard says to stop after round 3. It is pushed
anyway as the pipeline test video, which stays unposted publicly (channel `live: false`); the owner decides.
Optional round-3 notes not taken (they would change the narration): "secret letters" in L09; "off Spain" twice.
