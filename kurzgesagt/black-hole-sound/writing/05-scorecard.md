# Scorecard: black-hole-sound

## Review: black-hole-sound, round 1
Date: 2026-12-27
Reviewer: independent reviewer agent (fresh context)
Writer: daily writer agent
Draft reviewed: 04-draft.md as on disk 2026-12-27 (22 lines, "Narration (final, after the ear pass)"), with 02-claim-ledger.md and 03-hooks.md
Planned runtime and words: about 82 s, 251 words (251 / 3.06 measured rate; my count agrees with the draft)

Checklist: all yes, with one note.
- Ledger exists; every line lists ledger ids (L01 "(question)" carries no fact). Yes.
- Six hooks written, H4 struck on honesty; five valid from five families (question, strange fact, scale, result first, challenged assumption), all scored; H1 chosen at 24/30, nothing under 3. A question as L01 is allowed by hooks.md section 5 (specific, not yes/no, outscored four statement hooks). Yes.
- One sentence per line; longest L17 at 17 words. Yes.
- Estimated length 82 s, under 180 s. Yes.
- First frame described (03-hooks.md "First frame"). Yes.
- Read-aloud checklist marked done. Yes, but one claim in it is wrong: it says no three neighbours sit within two words, yet L09-L11 run 12, 14, 13 and L10-L12 run 14, 13, 12 (narration.md section 1). Counted under narration quality below, not as a stop.
- Fiction: not applicable.

Source spot check: arXiv:2612.12380 opened by the reviewer on 2026-12-27. It exists (A. J. Steinmetz, v1 8 Dec 2026, v2 23 Dec 2026, results unchanged in v2), and the abstract says what C16, C17 and C19 claim (bone conduction; GW150914 audible out to about 0.7 au; a click shorter than 0.1 s). Note: the first version came out on 8 December, not in late December as 01-research.md suggests. No other source was re-opened.

### Line-by-line check against the ledger (M1/M2)
| Line | Verdict | Note |
|---|---|---|
| L01 | OK | Question; no fact. |
| L02 | OK | C01. |
| L03 | OK | C02. |
| L04 | OK (nit) | C03 says jets "pushed back" gas into cavities. "Blasts that gas outward" is a little stronger, but it is within what the 2003 release describes. |
| L05 | OK | C03, C04. |
| L06 | OK | C05. |
| L07 | OK (nit) | C05 matches ("just over 57" said as 57). C06's source says *humans* cannot hear it; "any ear" goes wider than that. "Any human ear" or "any ear we know" matches. |
| L08-L11 | OK | C07, C08, C09. |
| L12 | OK | C11. |
| L13 | Advisory | "It rose through the range we hear." The ledger's wording allows this, but 35-250 Hz sits at the bottom of human hearing (C11 evidence: "low end"). "Through the range" can be heard as sweeping across all of it. Better: "Its pitch sat low in the range our ears can hear." |
| L14 | Advisory | "The whole climb took about two tenths of a second." The 0.2 s source (LSC, S3) covers 35 to about 150 Hz. On screen, the 0.2 s counter sits next to the "35 → 250 Hz" pill. "About" keeps it honest. Dropping "whole" is cleaner. |
| **L15** | **FAIL (M1, R4)** | "Shifted **a little** higher and played on a speaker." C13 and S4 (GWOSC): unshifted the data "sound like faint thumps"; the chirp needs a +400 Hz shift. On a 35-250 Hz signal that moves the bottom note up more than three octaves (35 to 435 Hz). That is not "a little", and the ledger's safe wording says only "shifted higher". "A little" makes the real signal sound closer to an audible chirp than the source says. That matters, because the next lines ask whether you could hear it. |
| L16 | OK | C15. Fading over distance is implied, not stated as a separate claim. |
| L17 | OK | C14, C15. The working checks out: 1e-21 x 4,000 m = 4e-18 m against 1.68e-15 m, about 1/420. "Less than a hundredth" is true. |
| L18-L19 | OK | C16, C17. "One new estimate" hedges it properly. |
| **L20** | **FAIL (M1, M2)** | "For this collision, that works **only** within about 100 million kilometres." C17 rests on one single-author preprint that is not peer reviewed. The ledger and 01-research.md both record a conflicting published estimate (Lincoln and Stuver 2016, Physics Teacher: readily audible at 1 au) that was **not opened**. research-workflow.md section 3: when sources conflict, narrate only what they all support, or tell the conflict. Section 5.6: prefer the cautious figure. Section 6: avoid contested science unless tier 1-2 sources agree. "Only" turns one estimate into a hard limit that a known source disputes. |
| **L21** | **FAIL (M2, depends on L20)** | "That is closer than Earth is to the Sun." C18 is arithmetic on C17. Under the other known estimate (1 au), the true answer would be "about as far as Earth is from the Sun", not closer. The payoff turns on the disputed half. The pill "≈ 100 million km" next to "150 million km" carries the same problem. |
| L22 | OK | C19. "Would" fits a what-if. |

Pills and labels: "Perseus cluster", "B♭", "57 octaves below middle C", "speed of light", "2015", "1.3 billion years ago", "35 → 250 Hz", counter 0 → 0.2 s, "4 km arms", "< 1/100 of a proton" and "< 0.1 s click" all match their rows. "≈ 100 million km" and the Sun-Earth bar framing "closer than the Sun" fail with L20-L21. Drawn content (sound rings fading in the first frame, a plain L-shaped detector, no insignia) is fine.

### Channel rules (KURZGESAGT.md)
- One question, first sentence, 12 words or fewer: met. L01 has 7 words, and no other question in the narration.
- At least 3 numbers as pills or counters, all in the ledger: met (about ten). The two distance pills are tied to the L20-L21 fix.
- Scientific explanation first; no invented dialogue, no myths, no gore: met.
- Ending on the answer or a surprising comparison, loop preferred: met. L22 calls back "sound like" from L01, and beat 9 returns to the first picture.
- Tone calm, at most one dry line, no hype: met.
- Area rotation: met (LOG: Earth, then animals; this one is space).
- At most 3 characters, no logos or insignia: met (the detector is a plain L; no characters except a generic head in beat 8).
- Length: 82 s estimated, the longest on the channel so far (others 53-77 s). It is allowed, but it is relevant to the Perseus point below.
- Say-it-as-written: "two thousand fifteen" and "B flat" are spelled out. "100 million" is fine. Note narration.md section 6: at most 4 numbers per script; there are 5 (L07, L11, L14, L17, L20), as the writer flagged.

| Category | Max | Score | Band | Evidence (line ids) | Cap hit |
|---|---|---|---|---|---|
| Opening hook | 20 | 14 | Mid | L01 "What does a black hole sound like?" names the subject by word 5 (about 1.6 s), and the black hole is moving at frame 0. But it is the stock angle for this topic (NASA's Perseus sonification is a widely shared headline), and the gap is one most viewers think they have already heard answered. L02 follows without a reset. | none |
| Curiosity and retention | 20 | 13 | Mid | L02 opens "no air, so how?" by about 6 s, and L08 and L13 open new gaps. But the main turn (L16 "had grown faint", at about 67% of words; the what-if L18 at about 78%) falls outside 40-60%. L12-L14 spend three lines on one climb. L08 "Black holes have a second way to make a wave" is close to a signpost. | none (L08 judged not a teaser; it states a fact) |
| Story progression | 15 | 10 | Mid | Clear order and good escalation from L16 to L22. But L03-L07 (Perseus, about 20 s) is a separate branch the ending never returns to, so the middle reads as "way one, way two" rather than cause and effect. L12/L13 double one beat. | none |
| Narration quality | 15 | 10 | Mid | No tells found. Short sentences sit well, and key words fall last (L05 "sound", L17 "width", L22 "click"). Faults: rhythm runs L09-L11 (12, 14, 13) and L10-L12 (14, 13, 12); five numbers, over the four-per-script rule; L15 "a quick, rising chirp" stacks two adjectives and has two commas; L17 has 17 words. | none |
| Clarity and simplicity | 10 | 6 | Mid | Two things need a second hearing. L17 "a detector's arms": nothing has said the detector has arms. L22 "one short click" seems to contradict L14-L15 (a 0.2 s rising chirp) with no reason given, which may leave a viewer thinking "wait, I thought it was a chirp". "Octaves" and "middle C" (L07) lean on the picture. The script is about two sounds, not one. | none |
| Visual storytelling potential | 10 | 7 | Mid | Every line can be shown, and the first frame is strong. But L06/L07 share one keyboard picture, L12-L14 share one rising waveform, and L18 "much closer" is abstract until L20. | none (no line has nothing new) |
| Ending and payoff | 10 | 8 | High | L22 "...two black holes colliding would sound like one short click." It pays L01's "sound like" exactly, lands on "click", and turns from huge to tiny, with the loop picture. Kept at 8, not higher, because it depends on L20-L21, which must change, and on the click/chirp contradiction. | none |
| Total | 100 | 68 | | | |

Mandatory requirements M1-M5: M1 not met (L15 "a little higher"; L20 "only"). M2 not met (L20-L21 and the "≈ 100 million km" pill/Sun bar: the payoff rests on one unreviewed preprint against a known, unopened conflicting estimate). M3 met. M4 met (rhythm and number-count faults are advisory; no sentence over 20; L01 not banned; subject by 2.0 s). M5 met (82 s, nothing to show is missing, no copying found).
Automatic rejections: R4 at L15 (detail larger than the source: "a little" shift). R3 not hit as such (every line has a row), but the L20-L21 wording goes beyond what the row's sources support once the known conflict is counted. Logged under M1/M2.
Advisory score: 68/100 (diagnostic only; no pass mark)
Verdict: BLOCKED (M1, M2, R4; lines L15, L20, L21, plus the two distance pills)
Top changes for the next round:
1. L20-L21 (blocking): open Lincoln and Stuver 2016 (or whatever the preprint cites for it) and add it to the ledger. Then reword to what both estimates support, and keep the hedge. For example, L20 "For this collision, you would need to be about as close as Earth is to the Sun." Or tell the spread: "Estimates put that somewhere around the distance from Earth to the Sun." Drop "only" and the "closer than" claim unless both sources support it. Change the "≈ 100 million km" pill to match (for example "≈ 0.7 to 1 × Earth-Sun").
2. L15 (blocking): delete "a little". Better still, say what the raw data sound like and that it was raised: "Raised in pitch and played on a speaker, it becomes a quick chirp." That also fixes the stacked adjectives.
3. L22 vs L14-L15 (clarity), and the Perseus branch: give the click one clause of reason, if S11 states one (for example that only the loudest final moment would be heard). If it does not, change L14/L15 so the chirp and the click do not seem to contradict. Consider shortening L03-L07 so the gravitational-wave story reaches its turn nearer the middle. Also fix L13 to "sat low in the range our ears can hear", give L17 "the detector's four-kilometre arms" or a picture cue (watch the number count), and break the L09-L12 length run.

### Creative review pre-read (pre-read by reviewer agent; advisory, not a decision)
Available: text only (draft, hooks and first-frame notes; read silently at the 3.06 w/s rate; no voice take).
Mandatory requirements M1-M5: not all pass (see above). By creative-review.md, the owner's creative review should not start until round 2 clears them. This pre-read is given now so the writer can use it.
1. Interesting: partly. L18-L22 (you would have to be about as close as the Sun to hear it, and it would be one click) is a true, repeatable surprise. But L03-L07 is the widely shared Perseus "B flat" story, which many viewers in this niche have already met.
2. Opening curiosity: partly. L01 is clear and the frame is strong, but "What does a black hole sound like?" is the headline most viewers have seen answered with the NASA clip, so the gap may feel already closed. A scale hook (H3) puts the fresh part first.
3. Progression holds: partly. The likeliest swipe stretch is L06-L08 (about 20-28 s): the note is revealed as unhearable, and then L08 restarts with "a second way". L12-L14 is a three-line plateau.
4. Ending delivers: yes, if L20-L21 survive the fix. L22 "one short click" is a clean callback and an image to repeat. Unexplained, though, it seems to contradict the chirp in L15.
Gut, before thinking it through: would I keep watching after line 1? 6/10
Where the score and I disagree: none of substance. The score probably overrates the opening slightly, because originality matters more for this over-covered topic than the hook rubric gives it credit for.
Prediction vs our typical (stayed to watch, avg % viewed): stayed to watch about the same; average % viewed below. It is the longest video so far, the opening is a familiar topic, and the fresh part arrives after about 60 s.
Decision: none (owner decision pending, on the rendered video, after the mandatory requirements pass).

## Writer's changes after round 1 (for round 2)
Line ids below are the round-2 ids (the script went from 22 to 20 lines).
- Old L20-L21 -> new L18: "For this collision, that means getting roughly as close as Earth is to the Sun." "Only", "about 100 million kilometres" and "closer than" are gone. The wording is what both estimates support: the preprint's 0.7 au and Lincoln and Stuver's 1 au as the preprint reports it. We tried to open Lincoln and Stuver; the AIP page showed only the opening (ledger C17). The "≈ 100 million km" pill is replaced by a true-scale bar labelled "New estimate: about 0.7 of that" under the "Earth to Sun: 150 million km" bar.
- Old L15 -> new L13: "Raised in pitch and played on a speaker, it becomes a quick chirp." "A little" is cut.
- Old L22 -> new L19-L20: "And even there, only the moment they merge would be loud enough. / It would sound like one short click." This gives the reason the chirp becomes a click (ledger C19: only the part of the signal above the hearing threshold, the merger end, is audible).
- Perseus section shortened from 5 lines to 4 (old L03-L07 -> new L03-L06), so the "second way" turn now starts at line 7 of 20. Old L07 "any ear" -> new L06 "Far too deep for human ears."
- Old L13 -> new L11: "its pitch climbed into the low notes we can hear" (the low end of hearing, per GWOSC).
- Old L14 "The whole climb" -> new L12 "The climb took about two tenths of a second." The 0.2 s counter shows no Hz figure.
- Old L11 -> new L10: "Detectors on Earth first caught one in two thousand fifteen." This breaks the old L09-L12 length run and sets up the detector before new L15 ("Each detector's long arms...").
- Old L16 (17 words) -> new L15 "Each detector's long arms stretched and shrank by less than a hundredth of a proton's width."
- Old L19 -> new L17 "One new estimate says the wave could shake your inner ear directly."
- Spoken numbers cut from 5 to 4.

## Review: black-hole-sound, round 2
Date: 2026-12-27
Reviewer: independent reviewer agent (fresh context)
Writer: daily writer agent
Draft reviewed: 04-draft.md as on disk 2026-12-27, "Narration (round 2, after review round 1 and a new ear pass)", 20 lines (checked: identical to script.txt), with 01-research.md, 02-claim-ledger.md and 03-hooks.md
Planned runtime and words: about 78 s, 238 words (238 / 3.06 measured rate; my count agrees with the draft and with `wc -w script.txt`)

Checklist: all yes.
- Ledger exists; every line lists ledger ids (L01 "(question)" carries no fact). Yes.
- Six hooks, H4 struck on honesty; five valid from five families, all scored; H1 chosen at 24/30, nothing under 3; a question as L01 meets hooks.md section 5 (specific, not yes/no, outscored four statement hooks). H3 now reworded to match the ledger. Yes.
- One sentence per line; longest 16 words (L03, L11, L15). Yes.
- Estimated length 78 s, under 180 s. Yes.
- First frame described (03-hooks.md "First frame"). Yes.
- Read-aloud checklist marked done (04-draft.md "Ear pass (round 2)"). I checked its claims: lengths are right; no three neighbours have a spread of 2 words or less; no repeated first words on neighbouring lines; "But" opens 2 lines (the maximum), 4 linking openers out of 20. Yes.
- Fiction: not applicable.

Source spot check (reviewer, 2026-12-27):
- arXiv:2612.12380v2: I opened the abstract page and read the full PDF text. Supported: GW150914 "would be audible out to about 0.7 au"; "At these distances every merger is a click shorter than 0.1 s"; bone conduction through the inner ear without air; "at its observed 410 Mpc, GW150914 falls about 14 orders of magnitude short"; "At 0.01 au, it is audible for 0.03 s as a click spanning 100-400 Hz"; "with survivable tides". The paper reports Lincoln & Stuver (2016) as "readily audible from pressure differential" at 1 au, and says that route "is suppressed". Model caveats the ledger leaves out: optimally oriented (face-on), equal-mass, non-spinning binaries, and an extrapolated threshold below 125 Hz. "For this collision" is therefore a model approximation of GW150914 (whose masses were 36 and 29). "Roughly" and "one new estimate" cover this. The ledger's C17 uncertainty cell should still note it.
- LSC GW150914 summary: confirms "from 35 Hz to about 150 Hz over two tenths of a second" and 4 km arms. The same page says the expected strain is "about 1/10,000th the width of a proton". That is a different framing from C15's derived 1/420 to 1/840, but both are under 1/100, so L15 "less than a hundredth" stays true. No other source was re-opened.

### Line-by-line check against the ledger (M1/M2)
| Line | Verdict | Note |
|---|---|---|
| L01 | OK | Question; no fact. |
| L02 | OK | C01. |
| L03 | OK | C02 (and C03 for Perseus). |
| L04 | OK | C03, C04. "Outbursts" matches the 2003 release's jets/bursts. |
| L05 | OK | C05 ("just over 57" said as 57; no "about" needed at octave scale). |
| L06 | OK | C06. Round-1 "any ear" is fixed to "human ears". |
| L07 | OK | C07. |
| L08 | OK | C07. |
| L09 | OK | C08 (GWOSC wording). |
| L10 | OK | C09. |
| L11 | OK (clarity, see score) | C11. "Climbed into the low notes we can hear" is accurate (GWOSC: low end of the audio band). But read next to L13 it makes the raw signal sound already hearable. GWOSC says unshifted it "sound[s] like faint thumps". |
| L12 | OK | C12. "About" is kept and "whole" is gone. The counter carries no Hz figure. |
| L13 | OK | C13. "Raised in pitch" is said, so the round-1 R4 ("a little") is fixed. |
| L14 | OK | C15 (fading implied). Time order wobbles: L10-L13 already describe the wave at Earth, then L14 says "by the time it reached Earth". |
| L15 | OK | C14, C15. The derivation checks out (1.0e-21 x 4,000 m = 4e-18 m against a 1.68e-15 m proton width, about 1/420). |
| L16 | OK (advisory) | It is stated before the hedge in L17, so it asserts without attribution that hearing would be possible closer. It rests on C20 ("14 orders of magnitude short"), but C20 is marked "Not narrated / not used". Ledger hygiene: add L16 to C20's "Used in" and change C20's safe-to-narrate to "yes as 'much closer'". Not blocking: both known estimates (Steinmetz and Lincoln & Stuver as reported) agree that the collision would be audible at around 1 au, and "would" keeps it a hypothetical. |
| L17 | OK | C16. "One new estimate says ... could" is the right hedge for a single-author preprint, not peer reviewed, first posted 8 December 2026. |
| L18 | OK | C17, C18. "Roughly as close as Earth is to the Sun" for 0.7 au, inside the "estimate" frame. "Only" and "closer than" are gone, so the round-1 M1/M2 fail is fixed. |
| L19 | OK | C19. The paper's 0.01 au track (a 0.03 s click at 100-400 Hz, the merger end) and "every merger is a click" support "only the moment they merge would be loud enough". This is the paper's model result, carried by the L17 frame. |
| L20 | OK | C19. |

Pills and labels: "Perseus cluster", "B♭", "57 octaves below middle C", "speed of light", "2015", "1.3 billion years ago", "35 → 250 Hz", counter 0 → 0.2 s, "4 km arms", "Inner ear", "New estimate (2026)", "Earth to Sun: 150 million km", "New estimate: about 0.7 of that" and "< 0.1 s click" all match their rows. Nit: "< 1/100 of a proton" should read "< 1/100 of a proton's width". As written it can be read as mass or size in general. No drawn content goes beyond the ledger: the detector is a plain L with no insignia, and the distance bar is true scale.

### Channel rules (KURZGESAGT.md)
- One question, in the first sentence, 12 words or fewer, speech at once: met. L01 has 7 words, and there is no other question.
- At least 3 numbers as pills or counters, all in the ledger: met (about 10).
- Science first; no invented dialogue, no myths, no gore: met.
- Ends on the answer or a surprising comparison, loop preferred: met. L20 "It would sound like one short click" answers L01's "sound like", and beat 9 returns to the first picture.
- Tone calm, at most one dry line, no hype: met (L06 is the only dry beat).
- Area rotation: met (LOG: Earth, then animals; this one is space).
- At most 3 characters, no logos or insignia, no mascot: met (one generic head in beat 8).
- Length: 78 s, inside the channel's range so far (53-77 s), and no line is padding.
- Say-it-as-written: "two thousand fifteen", "B flat" and "two tenths" are written out; no unit abbreviations in narration. Spelling is consistent (no British/American-sensitive words appear in the narration).

| Category | Max | Score | Band | Evidence (line ids) | Cap hit |
|---|---|---|---|---|---|
| Opening hook | 20 | 13 | Mid | L01 "What does a black hole sound like?" names the subject at words 4-5 (about 1.5 s). The black hole is turning at frame 0, and L02 "almost no air to carry a sound" follows without a reset. But this is the usual angle for the topic (the NASA Perseus sonification headline), so the gap is one many viewers think is already answered. Nothing odd is visible or said in the first line. | none |
| Curiosity and retention | 20 | 13 | Mid | L02 opens "no air, so how?" by about 6 s. L06 closes the Perseus gap as L07 opens a second one, and L14 "had grown faint" and L16 "much closer" open the what-if. But the main turn (L14 at about 63% of words; the what-if L16 at about 75%) misses 40-60%. The 40-60% window (L09-L12) is the detection and the pitch climb, not a turn. L07 is close to a signpost. L03-L06 could be cut with little loss to the ending, so "no line can be cut" fails. | none (L07 states a fact, not a teaser) |
| Story progression | 15 | 10 | Mid | Clear order and real escalation from L14 to L20 (faint, so closer, so roughly the Sun, and even then only a click). But L03-L06 is a separate branch that nothing later builds on ("way one, way two" rather than cause and effect). L14 "by the time it reached Earth" steps back in time after L10-L13 have already put the wave at Earth. | none |
| Narration quality | 15 | 10 | Mid | No tells from section 10. (L09 "at the speed of light, not the speed of sound" is near the "not X, it's Y" shape, but it is a factual contrast from GWOSC, not a reversal, so it is not counted.) Strong line ends: L13 "chirp", L18 "Sun", L20 "click". Faults: L17 ends on "directly", not on the key words "inner ear". L15 "Each detector's long arms stretched and shrank" piles up s/sh sounds for a synthetic voice, in a 16-word line. L14-L19 sit in a flat 12-16 band (12, 16, 14, 12, 15, 12), so the build-up has no short line until L20. L03 uses two commas. | none |
| Clarity and simplicity | 10 | 6 | Mid | L11 says the pitch "climbed into the low notes we can hear", then L13 says it had to be "raised in pitch" to become a chirp, with no reason given (the raw signal is a faint thump, C13). An eyes-closed listener hears a contradiction. L14 needs a second hearing for time order. "57 octaves below middle C" (L05) leans on the keyboard picture. The Perseus note is a second subject the payoff never uses. | none |
| Visual storytelling potential | 10 | 7 | Mid | Every line can be shown, and the first frame (a turning black hole with rings fading out) is strong. But L05/L06 share one keyboard picture, L11/L12 share one waveform (only the counter changes), and L16 "much closer" has no concrete subject until the Sun-Earth bar in L18. | none (every line has something new) |
| Ending and payoff | 10 | 8 | High | L20 "It would sound like one short click." It pays L01's "sound like" exactly, lands on "click", turns from a collision of about 65 Suns to a tiny click, and returns to the first picture. L19 now gives the reason, so the chirp/click contradiction of round 1 is gone. Not higher: "It" leans on L19's "the moment they merge", and the payoff rests on one model estimate. | none |
| Total | 100 | 67 | | | |

Mandatory requirements M1-M5: all met.
- M1: every narrated line and listed pill matches its ledger row. Round-1 fails fixed: old L15 "a little" is now L13 "Raised in pitch"; old L20-L21 "only ... 100 million kilometres / closer than" is now L18 "roughly as close as Earth is to the Sun", hedged.
- M2: all rows have opened sources with URLs and an access date. The surprising what-if (C16, C17, C19) rests on one primary source (a preprint, not peer reviewed), which section 3 allows, and it is narrated inside "One new estimate says ... could" (L17). Caution for the owner: this is very recent science (first posted 8 December 2026) and the payoff depends on it. The hedge is what keeps it honest, so it must survive any later edit.
- M3: met. The spine exists; L01 is answered (L05-L06 deep note, L13 chirp, L20 click); progression is mid-band, not a list.
- M4: met. Checklist passes; no sentence over 20 words; no R7; narration and clarity are mid-band; L01 is not a banned opening; the subject is heard by about 1.5 s and on screen at frame 0.
- M5: met. Every line has a picture; 1 character; 78 s; no copying found.
Automatic rejections: none.
Advisory score: 67/100 (diagnostic only; no pass mark)
Verdict: READY FOR CREATIVE REVIEW
Top changes for the next round (optional; none blocking):
1. L11/L13 (clarity): give the reason the data are raised. For example, L13 "Played as it is, it is a faint thump, so it is raised in pitch to hear the chirp" (C13 supports "faint thumps"; keep one idea, or split into two lines). Or soften L11 to "its pitch climbed to the very bottom of what we can hear".
2. L14 and the turn: reword L14 so it does not step back in time (for example "But at Earth, the ripple was faint."). Consider cutting L03-L06 to two lines (cloud of gas with ripples; a B flat far too deep for human ears) so the faint-at-Earth turn lands nearer 55%.
3. L17 and labels: end on the key words (for example "One new estimate says the wave itself could shake your inner ear."). Change the pill to "< 1/100 of a proton's width". In the ledger, add L16 to C20's "Used in", and note the paper's face-on, equal-mass model in C17's uncertainty.
Changes since last round: L15 -> L13: "a little" cut, now "Raised in pitch" (fixes R4/M1). L20-L21 -> L18: "only", "100 million kilometres" and "closer than" dropped for "roughly as close as Earth is to the Sun", inside "one new estimate" (fixes M1/M2). The "≈ 100 million km" pill is replaced by a true-scale bar with "New estimate: about 0.7 of that". L22 -> L19-L20: reason for the click added. Perseus cut from 5 lines to 4; L07 "any ear" -> L06 "human ears". L13 -> L11 "low notes we can hear". L14 "whole" dropped (L12). L10 and L15 reworded (sets up "detector", breaks the length run). Spoken numbers cut from 5 to 4. Total 251 -> 238 words.

### Creative review pre-read (pre-read by reviewer agent; advisory, not a decision)
Available: text only (draft, hooks, first-frame and beat notes; read silently at the 3.06 w/s rate; no voice take, no stills).
Mandatory requirements M1-M5: all pass. Advisory score: 67/100, opening hook 13/20.
1. Interesting: partly. L16-L20 (to hear a black-hole collision you would need to be roughly as close as Earth is to the Sun, and it would be one short click) is a true, fresh, repeatable surprise. But L03-L06 is the widely shared Perseus "B flat" story.
2. Opening curiosity: partly. L01 and the first frame are clear and concrete, but many viewers in this niche think they have already heard the answer (the NASA clip). The fresher scale hook H3 sits at L18.
3. Progression holds: partly. Likeliest swipe points: L06-L07 (about 20-25 s), where the first answer closes and L07 restarts with "a second way"; and L11-L13, where the "we can hear / raised in pitch" mix-up can lose the thread just before the turn.
4. Ending delivers: yes. L19-L20 explain and land the click, and L20 echoes L01 with the loop picture. "One short click" is the line a viewer would repeat.
Gut, before thinking it through: would I keep watching after line 1? 6/10
Where the score and I disagree: none of substance. The score may slightly underrate the ending's tellability, and the hook rubric slightly overrates an over-covered question.
Prediction vs our typical (stayed to watch, avg % viewed): stayed to watch about the same; average % viewed below. It runs 78 s, the opening is a familiar question, and the fresh part (L16) starts only at about 58 s.
Decision: none. Creative review: pre-read only; owner decision pending (on the rendered video).

## Writer's note after round 2
Mandatory requirements M1-M5 passed in round 2 (advisory 67/100, round 1 68/100; 2 rounds). The narration was not changed after the round-2 review, so the reviewed text is the text that ships. Ledger only: C17 now notes the preprint's equal-mass, face-on approximation; C20 lists L16 as background. Reviewer suggestions not taken, flagged for the owner instead: L11 "climbed into the low notes we can hear" next to L13 "Raised in pitch" may sound contradictory with eyes closed; L14 "by the time it reached Earth" steps back in time; the turn comes at about 63%.

Creative review: pre-read only; owner decision pending (on the rendered video).
