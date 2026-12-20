# Scorecard: Cleopatra Arrived Inside A Sack

## Review: cleopatra-inside-a-sack, round 1
Date: 2026-12-20
Reviewer: independent review agent (fresh session; did not see the drafting)
Writer: Poly Jitter writer session
Draft reviewed: script.txt and writing/04-draft.md (both 2026-12-20 19:57), with 01-research.md, 02-claim-ledger.md, 03-hooks.md, caption.txt
Planned runtime and words: 46.5 s stand-in estimate (Kokoro daniel, 2.80 words/s; writer expects 44-45 s real), 130 words, 11 lines.
Note: the draft header says 124 words; the lines in its own table add up to 130 (13+12+10+11+12+12+14+11+13+8+14), and 130 is what script.txt holds. The 46.5 s estimate matches 130 words, so only the header number is wrong. At the standard 2.7 words/s, 130 words is about 48 s.

Checklist (qc-scorecard.md section 2):
- Ledger exists, every line lists ledger ids: yes (L01-L11 map to C01-C12).
- Five or more hooks from four or more families, scored; chosen hook passed honesty and reached 24/30: yes (6 hooks, 6 families; H1 25/30, nothing under 3; two hooks struck on honesty).
- 8 to 12 lines, one sentence each, none over 20 words: yes (11 lines, longest 14 words).
- Words fit planned runtime or a reason is written: yes, a reason is written (measured Daniel rate, real take about 4% shorter than the stand-in), but it quotes the wrong word count (124, really 130).
- First frame described: yes (03-hooks.md, "Chosen").
- Read-aloud checklist marked done: yes (04-draft.md, "Ear pass").
- Fiction labelled: not applicable (true story).
Checklist: all yes (with the word-count correction above).

### Spot-check of sources (LacusCurtius over http, curl -g, read as page text on 2026-12-20)
- Plutarch, Caesar 49.1-2 (Perrin): "embarked in a little skiff and landed at the palace when it was already getting dark"; "she stretched herself at full length inside a bed-sack, while Apollodorus tied the bed-sack up with a cord and carried it indoors to Caesar". 49.3: "he reconciled her to her brother on the basis of a joint share with him in the royal power". 49.9-10: "the king himself disappeared"; "leaving Cleopatra on the throne of Egypt". Supports C01, C04, C05, C06 (share), C11 as recorded.
- Cassius Dio 42.35.1-2 (Cary): "he at once, before dawn, sent for Ptolemy and tried to reconcile them"; the boy "rushed out among the people crying out that he was being betrayed, and at last he tore the diadem from his head and cast it away". 42.43.4: "Ptolemy and some others tried in their haste to escape across the river, and perished in it." 42.44.1: Caesar "bestowed it upon Cleopatra". Supports C06 (timing), C07, C10 (death in the river), C11.
- Dio and the year 47 BC: the only "B.C. 47" on the Dio page is the book's opening summary, which says book 42 covers "the remainder of the consulship of C. Julius Caesar (II) and Publius Servilius Isauricus, together with one additional year". That is the span of the whole book (48 and 47 BC), not a date for the battle. Dio's account of the final battle (42.42-43) gives no year. So C10's evidence for "In forty-seven BC" ("the year heading of book 42 is 47 BC") does not say what the ledger says it does. The writer's notes on the Smithsonian article (01-research.md) record no 47 BC either. The year is the usual modern date for the battle, but no source the writer opened states it.
- Smithsonian (Crawford, 2007): could not be re-opened by the reviewer (curl got a 513-byte block page; WebFetch got HTTP 403). The claims that rest on it alone (C02 "48 BC", "barred her return"; C12 "carpet scene dramatized in nearly every film") are taken from the writer's notes and were not checked independently.

### Claim by claim (M1/M2; wording against the ledger)
| Line | Claim | Ledger | Finding |
|---|---|---|---|
| L01 | Plutarch says she got into the palace tied up inside a sack | C01 (T, "Plutarch says") | Matches; the attribution is there |
| L02 | In 48 BC her brother's army had shut her out of Alexandria | C02 (F) | Matches the ledger (SMI not re-opened; Dio agrees she lived outside the city while Ptolemy made war on her) |
| L03 | Caesar was inside, judging their quarrel | C03 (F) | Matches (Dio: "whose judge he had previously assumed to be") |
| L04 | At dusk one friend brought her there in a small boat | C04 (Plutarch) | Matches Plutarch; stated flat, inside the account L01 attributes |
| L05 | He tied her inside a bed-sack and carried it in to Caesar | C05 (T) | A little stronger than the source: in Plutarch she stretched herself inside and Apollodorus tied up the sack. "Tied her inside" moves the act to him. Advisory. Also stated flat, two lines after the "Plutarch says" frame; the ledger allows it as part of Plutarch's account, and L11 attributes it again |
| L06 | Before dawn Caesar told her brother to share the throne with her | C06 (F) | Stronger than the ledger: C06 says "tried to make them share the throne" (Dio: "tried to reconcile them"). "Told" turns an attempt into an order. Advisory wording fix |
| L07 | The boy king tore the royal band from his head and threw it down | C07, C08 (Dio) | Matches Dio. The picture plan puts it in the hall; Dio has him "out among the people". Advisory picture fix |
| L08 | His army turned on Caesar; war broke out inside Alexandria | C09 (F) | Matches |
| L09 | In 47 BC Caesar won, and the young king drowned in the Nile | C10 (F) | "Drowned in the Nile" is supported (Dio: perished in the river; SMI per notes). **"In forty-seven BC" is not supported by an opened source** (see spot-check). Picture plan: "an empty small boat drifting upside down" is a drawn detail no ledger row supports |
| L10 | Caesar left Cleopatra on the throne of Egypt | C11 (F) | Plutarch's words almost exactly. (Dio 42.44.2 adds that Caesar made her share the throne with her younger brother "at least nominally"; leaving it out is a fair simplification, not an error) |
| L11 | Films unroll her from a carpet; Plutarch wrote of a sack for bedding | C12 (F) | Matches (Perrin's "bed-sack"); the film claim rests on SMI, not re-opened |

### Channel rules (LOW-POLY.md "Channel rules" and "Writing"; topics/briefs/low-poly.md)
- One story, a turning point, odd-but-true told seriously: met (smuggled in, Caesar takes her side, the war decides the throne).
- Opens on an actor and an act, never a date: met. L01's actor and act are Cleopatra getting in tied up in a sack (with Plutarch as the source); no date.
- Names person, place, year: met (Cleopatra L01, Alexandria L02, forty-eight BC L02).
- Ends resolved with a verified detail: met. L10 gives the outcome; L11 gives a verified detail that links to today (films) and echoes the opening sack.
- No invented dialogue, quotes or feelings: met. Plutarch's "captivated" and "coquette" are kept out (C14). The thrown band is Dio's recorded act.
- Disputed accounts marked: met for the sack (L01 "Plutarch says", L11 "Plutarch wrote"). L04-L05 are stated flat inside that frame (see L05 note).
- Non-graphic: met. The drowning is shown only as a splash; no body, no blood. The upside-down boat needs a source or has to go (see L09).
- At most 3 named characters: met on screen (Cleopatra, Julius Caesar, label "Ptolemy XIII"; the friend is generic). The narration names three people, counting Plutarch, the source. narration.md section 3 sets two at most, which is an advisory narration point here. Note: the label "Ptolemy XIII" has no ledger row of its own; the name appears only in C02's evidence (SMI). Give it a row.
- 9 to 13 lines: met (11). About 95 to 125 words: **not met, 130 words**. The stand-in estimate of 46.5 s is inside the 35-47 s the build check allows, and a reason is written, so this is not a block, but it should be trimmed.
- Say-it-as-written years: met ("forty-eight BC", "forty-seven BC"). The owner should listen for "BC" read as letters in the Daniel take.
- Title of 3-6 words: met. "Cleopatra Arrived Inside A Sack" is 5 words, but it states the single-source account (C01, type T) as plain fact. Advisory: since the narration keeps the attribution, the title could too, e.g. "Plutarch's Cleopatra Came In A Sack" (6 words).
- Area rotation: met. Rulers and leaders, after one wars-and-battles video in LOG.md. Not a near-duplicate of anything listed.
- Tone: serious, no hype, no lesson: met.

| Category | Max | Score | Band | Evidence (line ids) | Cap hit |
|---|---|---|---|---|---|
| Opening hook | 20 | 16 | High (bottom) | L01 names Cleopatra by word 3 (about 1 s), the tied sack is moving on screen at frame 0, and by "sack" (word 13) a sayable question is open (why would she arrive in a sack?), which L02 picks up without a reset. It spends its first word on a source name and uses the angle most videos on this topic use (sack or carpet), so it does not reach 18 | none |
| Curiosity and retention | 20 | 15 | Mid (top) | L01's gap is held. L02-L03 open a new one (how does she get past the army?) by about 8 s, and L06 turns it at about 44%, setting up L07-L09. But L05 re-tells the L01 sack fact the viewer already has, so one line adds little | none |
| Story progression | 15 | 12 | High (bottom) | Each line is caused by the one before: shut out (L02), judge inside (L03), smuggled in (L04-L05), judge sides with her (L06), brother rejects it (L07), war (L08), defeat (L09), throne (L10). One clear turn at L06. L11 departs from the chain for the correction, which the structure allows | none (runtime reason written) |
| Narration quality | 15 | 10 | Mid | No tells and key words mostly last (sack, Alexandria, quarrel, Nile, Egypt). But L02-L06 run 12, 10, 11, 12, 12 words: five lines in a row within two words of each other (narration.md section 1). L08 and L09 share the "X, and Y" shape. The narration names three people (Plutarch, Cleopatra, Julius Caesar) against the two-name guideline | none |
| Clarity and simplicity | 10 | 7 | Mid | Plain words, and "royal band" explains the diadem (L07). But L09 carries three things (a year, Caesar's win, the king's death). "Inside" in L03 and "there" in L04 lean on the line before (inside the city? the palace?) | none |
| Visual storytelling potential | 10 | 8 | High (bottom) | Every line has a subject and a change: the sack carried (L01), soldiers closing the gate (L02), the boat (L04), the thrown band (L07), the carpet unrolling against the sack (L11). L03 (Caesar at a table looking at stools) and L10 (seated queen) are near-static | none |
| Ending and payoff | 10 | 7 | Mid | L11 pays L01 exactly and adds a turn (the film carpet against Plutarch's sack), and nothing follows it. But the key word "sack" is buried mid-sentence, and the line ends on "bedding" | none |
| Total | 100 | 75 | | | |

Mandatory requirements M1-M5:
- M1 Factual accuracy: not met at L09. The year "forty-seven BC" is narrated as fact, but no opened source dates the battle (R3). The planned drawing at L09 ("an empty small boat drifting upside down") is a drawn fact with no ledger row (R3, picture plan). Everything else matches the ledger; the L05 and L06 wording points are advisory.
- M2 Source verification: not met at L09/C10. The cited evidence (the "year heading of book 42") is the summary of the whole book (48 and 47 BC), not a date for the battle. The other rows have opened sources with URLs and access dates. The Smithsonian article could not be re-opened by the reviewer.
- M3 Coherent storytelling: met (spine in 03-hooks.md; L01's question answered by L04-L05 and L11; a causal chain).
- M4 Clear narration: met (ear pass done, no line over 20 words, no R7, L01 not banned, first-two-seconds rule met per the first-frame note).
- M5 Production feasibility: met (every line can be shown; 3 named figures on screen; sets in the engine's range: hall, gate, harbour, map, river; runtime reason written; no R6).
Automatic rejections: R3 at L09 (year "forty-seven BC" with no opened source that states it; the planned upside-down boat with no ledger row). No others (R1, R2, R4, R5, R6, R7, R8, R9 not hit).
Advisory score: 75/100 (diagnostic only; no pass mark)
Verdict: BLOCKED (M1, M2; R3 at L09)

Top changes for the next round:
1. L09: drop "In forty-seven BC," ("Caesar won, and the young king drowned in the Nile.", 10 words), or add a ledger row with an opened tier 1-3 source that dates the battle to 47 BC. In the picture plan, drop the upside-down boat (a splash and reeds are enough), or give it a ledger row from an opened source.
2. L11 (ending): "Films unroll her from a carpet, but Plutarch wrote of a bed-sack." (12 words) lands on the hook's own key word.
3. L02-L06 (rhythm and wording): break up the even run and match the ledger. For example: L03 "Inside, the general Julius Caesar was judging their quarrel." (9); L05 "She lay inside a bed-sack, and he tied it and carried it to Caesar." (14; she lay inside it, he tied it, as in Plutarch); L06 "Before dawn, Caesar urged her brother to share the throne with her." (11; "urged" matches "tried to reconcile"). With changes 1 and 2 the script comes to 125 words, and L02-L06 run 12, 9, 11, 14, 11. Also add a ledger row for the label "Ptolemy XIII" and correct the draft header's word count. In the picture plan, either move the band-throwing in L07 outside among the people (Dio 42.35.2), or keep the hall only if a source places it there.

## Creative review: cleopatra-inside-a-sack (PRE-READ)
Date: 2026-12-20
Reviewer: owner (pending)     Pre-read by: independent review agent (pre-read, not the reviewer)
Available to the pre-reader: text only (script.txt, beat outline, first-frame note). A stand-in narration exists (narration/voice.wav) but was not listened to.
Mandatory requirements M1-M5: not all pass yet (M1, M2 at L09; see above)      Advisory score: 75/100, opening hook 16/20
1. Interesting:          yes - Cleopatra and Caesar are names everyone knows, and L01 plus L11 (Plutarch's bed-sack against the film carpet) is a true correction most viewers have not heard.
2. Opening curiosity:    yes - L01 with a man carrying a tied sack through a torchlit hall leaves "why is a queen in a sack?" open; "Plutarch says" as the first words is the one drag.
3. Progression holds:    partly - L06-L09 move fast (an order, a thrown band, a war, a drowning), but L05 re-tells the L01 fact, and the even 10-12-word run in L02-L06 may flatten the middle.
4. Ending delivers:      partly - L11 pays the hook with a repeatable fact (carpet versus sack), but as written it lands on "bedding", not on "sack".
Gut, before thinking it through: would I keep watching after line 1? 7
Where the score and I disagree: the story is probably stronger than its 75 suggests, because the famous name and the carpet correction carry it more than the line craft does.
Prediction vs our typical (stayed to watch, avg % viewed): same - a stronger name and a better first frame than our typical video, offset by an opening that starts on a source's name and an even-paced middle; we have only one comparison video (Pig War), so this is a low-confidence call.
Decision: none (pre-read only)

## Review: cleopatra-inside-a-sack, round 2
Date: 2026-12-20
Reviewer: independent review agent (the same agent as round 1; every category was rescored from the round 2 lines)
Writer: Poly Jitter writer session
Draft reviewed: script.txt (20:03), writing/02-claim-ledger.md and writing/04-draft.md (20:07); story.js (20:07) checked only for labels and the boat
Planned runtime and words: 46.1 s stand-in estimate (Kokoro daniel, 2.80 words/s; writer expects 44-45 s real), 129 words, 11 lines.
Note: the draft header and its table say 127 words. script.txt holds 129: L04 is 13 words, not 12, and L06 is 12, not 11. The 46.1 s estimate matches 129 words, so again only the header and table counts are wrong.

Checklist: all yes. The ledger maps every line; six hooks from six families with H1 at 25/30; 11 lines, one sentence each, the longest 14 words; a runtime reason is written; the first frame is described; the ear pass is marked; not fiction. The word counts in the draft are wrong, as noted above.

### Claim by claim, round 2 (M1/M2)
| Line | Claim | Ledger | Finding |
|---|---|---|---|
| L01 | Plutarch says she got in tied up inside a sack | C01 (T) | Matches, attributed |
| L02 | 48 BC, her brother's army shut her out of Alexandria | C02 | Matches (SMI still not re-openable by the reviewer: HTTP 403) |
| L03 | Inside the palace, Caesar was judging their quarrel | C03 | Matches (Dio 42.34-35 "judge"; SMI "residence at the royal palace") |
| L04 | At dusk one friend brought her to the palace in a small boat | C04 | Matches Plutarch 49.1 ("little skiff", "already getting dark") |
| L05 | She lay inside a bed-sack; he tied it and carried it to Caesar | C05 (T) | Now matches Plutarch 49.2 exactly (she stretched herself inside; Apollodorus tied it and carried it indoors). Stated inside the account that L01 and L11 attribute |
| L06 | Before dawn Caesar urged her brother to share the throne | C06 | Matches. "Urged" fits Dio 42.35.1 "tried to reconcile them" and Plutarch 49.3's joint share; the round 1 point is resolved |
| L07 | The boy king tore off the royal band and threw it down | C07, C08 | Matches Dio 42.35.2; the picture plan now puts it outdoors among a crowd, as Dio does |
| L08 | His army turned on Caesar; war in Alexandria | C09 | Matches |
| L09 | The war ended with the young king drowned in the Nile | C10 | Matches (Dio 42.43.4 "perished in it", 42.44.1 "In this way Caesar overcame Egypt"; SMI "drowned in the Nile" per notes). The unsourced year is gone. The picture is now a splash and rings; story.js has no boat on the river (its only rowboat is the L04 harbour boat, which C04 covers) |
| L10 | Caesar left Cleopatra on the throne of Egypt | C11 | Matches Plutarch 49.10 |
| L11 | Films use a carpet; Plutarch wrote of a bed-sack | C12 | Matches (Perrin "bed-sack"; the film claim rests on SMI per notes) |
Labels in story.js: "Cleopatra", "Alexandria, 48 BC", "Julius Caesar", "Ptolemy XIII" (now C16), "The Nile": each has a ledger row.

### Channel rules, round 2
- Opens on an actor and an act, not a date; names person, place and year (Cleopatra L01, Alexandria and forty-eight BC L02); ends resolved with a verified detail (L10 outcome, L11 films against Plutarch, echoing L01); no invented dialogue or feelings; the disputed sack is attributed (L01, L11); non-graphic (splash and rings only, no boat, no body); 3 named figures on screen; 11 lines; the year is written as words; area rotation is fine: all met.
- About 95 to 125 words: not met, 129 (the draft says 127). The stand-in 46.1 s is inside the build check's 35-47 s, and a reason is written, so this is not a block. Trim 4 or more words (see the changes below).
- Title "Cleopatra Arrived Inside A Sack" (5 words): met. The round 1 advisory still stands: it states the single-source account as plain fact.
- The narration still names three people (Plutarch, Cleopatra, Julius Caesar) against narration.md's two-name guideline; Plutarch is there for attribution. Advisory.

| Category | Max | Score | Band | Evidence (line ids) | Cap hit |
|---|---|---|---|---|---|
| Opening hook | 20 | 16 | High (bottom) | L01 is unchanged: Cleopatra is named by word 3, the tied sack is moving at frame 0, and "why a sack?" is open by word 13, with L02 following without a reset. It still spends its first word on a source name and uses the familiar sack-or-carpet angle | none |
| Curiosity and retention | 20 | 15 | Mid (top) | The L01 gap is held, L02-L03 open "how does she get past the army?" by about 8 s, and L06 turns it at about 44%. L05 is more exact now but still mostly re-tells the sack the viewer heard in L01 | none |
| Story progression | 15 | 12 | High (bottom) | The causal chain from L02 to L10 holds, and L09 now chains from L08 by its subject ("war broke out", then "The war ended"). One clear turn at L06. L11 is the planned last turn | none (runtime reason written) |
| Narration quality | 15 | 10 | Mid | No tells; L09 lost the repeated "X, and Y" shape; "Inside the palace" (L03) and "to the palace" (L04) fixed the leaning words. But L04-L07 run 13, 14, 12, 14: four lines in a row within two words. "Palace" is said in L01, L03 and L04. L09's "ended with the young king drowned" is a slightly written construction | none |
| Clarity and simplicity | 10 | 8 | High (bottom) | One development per line, now including L09, and the round 1 leaning words in L03 and L04 are gone. Caesar is no longer called a Roman general (L03), but his name and label carry it | none |
| Visual storytelling potential | 10 | 8 | High (bottom) | Every line names a subject and a change: the sack carried (L01), the gate closed (L02), the boat (L04), the sack tied and carried (L05), the band thrown before a crowd (L07), the splash (L09), the carpet against the sack (L11). L03 and L10 are near-static | none |
| Ending and payoff | 10 | 8 | High (bottom) | "Films unroll her from a carpet, but Plutarch wrote of a bed-sack." (L11) pays L01 exactly, adds a turn and a callback, lands on its key word, and nothing follows it | none |
| Total | 100 | 77 | | | |

Mandatory requirements M1-M5: all met. M1: every narrated, labelled and planned-drawn fact matches the ledger, and the L09 year and boat are gone. M2: every row has an opened source with its URL and access date; C10 no longer claims a year; the reviewer could not re-open SMI, so its rows rest on the writer's notes. M3-M5: met, as in round 1.
Automatic rejections: none.
Advisory score: 77/100 (diagnostic only; no pass mark)
Verdict: READY FOR CREATIVE REVIEW

Top changes (optional; none blocks):
1. Get to 125 words or fewer and break the L04-L07 run. For example: L04 "At dusk, one friend brought her in a small boat." (10, which also drops the third "palace"), and L06 "Before dawn, Caesar urged her brother to share the throne." (10, ending on "throne"). That gives 124 words, running 13, 12, 9, 10, 14, 10, 14, 11, 11, 8, 12. Correct the draft's word counts at the same time.
2. Title: keep the attribution the narration keeps (for example "Plutarch's Cleopatra Came In A Sack"), or accept the plain title knowingly.
3. Owner check on the voice take: that "BC" (L02) is read as letters.

Changes since last round: L03 "Inside the palace" (fixes the leaning referent; drops "the Roman general"). L04 "to the palace" (was "there"). L05 now follows Plutarch's agency. L06 "urged" (was "told"). L09 drops the unsourced year and changes shape. L11 ends on "bed-sack". Ledger: C05, C06, C07 and C10 reworded; C16 (Ptolemy XIII label) added. Picture: L07 is outdoors among a crowd; L09 has no boat.

## Creative review: cleopatra-inside-a-sack (PRE-READ, round 2)
Date: 2026-12-20
Reviewer: owner (pending)     Pre-read by: independent review agent (pre-read, not the reviewer)
Available to the pre-reader: text only (script.txt, beat outline, first-frame note). The stand-in narration and the stills were not listened to or looked at.
Mandatory requirements M1-M5: all pass      Advisory score: 77/100, opening hook 16/20
1. Interesting:          yes - famous names plus a true correction most viewers have not heard: Plutarch's bed-sack, not the film carpet (L01, L11).
2. Opening curiosity:    yes - L01 with the tied sack carried through a torchlit hall opens "why is she in a sack?"; "Plutarch says" as the first words is the only drag.
3. Progression holds:    partly - L06-L09 escalate quickly (the order, the thrown band, the war, the drowning), but L05 re-tells the hook's sack, and L04-L07 sit at one length.
4. Ending delivers:      yes - L11 lands on "bed-sack", paying L01 with a fact a viewer can repeat.
Gut, before thinking it through: would I keep watching after line 1? 7
Where the score and I disagree: the topic's pull (Cleopatra, Caesar, the carpet myth) probably counts for more than the 77 shows.
Prediction vs our typical (stayed to watch, avg % viewed): same - a stronger name and first frame than our typical video, offset by a source-first opening and an even-paced middle; we have only one comparison video (Pig War), so confidence is low.
Decision: none (pre-read only)

Creative review: pre-read only; owner decision pending (on the rendered video)
