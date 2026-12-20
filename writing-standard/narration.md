# Narration

> **WireFocus (channel `minimalistic-graphics`):** also follow `wirefocus.md` (owner direction 2026-12-16: facts that feel personal, plain-language facts, open loops, dollars only; since 2026-12-20 about 2 of 3 videos are motivation videos and swearing is allowed within limits: `wirefocus.md` sections 10 and 11). For WireFocus it wins where it differs from this file.

Part of the [master standard](STANDARD.md). How a line is written so that it sounds like a person talking, survives a synthetic voice, and gives the animator something to show.

A line is one sentence. One sentence carries one development.

## 1. Sentence length and rhythm

| Rule | Value |
|---|---|
| Home range | 8 to 14 words |
| Hard limit | 20 words. A longer sentence is split or cut |
| Hook line | 16 words at most |
| Very short sentences (6 words or fewer) | At most 3 per script, each at a turn, a reveal or the payoff |
| Clauses | About 7 words each, one action per clause, two clauses per sentence at most |
| Lines per script | 8 to 12 |

- **Vary the length.** Never three sentences in a row within two words of each other. Follow a long one with a short one when something changes.
- **Vary the shape.** Never two consecutive sentences with the same skeleton ("He did X. He did Y."), unless it is a deliberate run of three in a tense scene. Never the same first word on two consecutive lines.
- **End on the word that matters.** English stresses the end of a sentence. "By 1955 he held a patent" lands on "patent". "He held a patent by 1955" lands on the year.
- **Put the short sentence after the fact it turns.** "He put one under a microscope." (6 words) sits where the story changes.

Why these numbers: the studied channel's sentences average 15.2 words and 23% run to 20 or more, held together by commas. Its clauses average 7.3 words, and its sentences of six words or fewer sit almost only at turns (study, section 6). We keep the clause length and the placement of short sentences. We break the sentence more often.

## 2. Word choice

- **Plain and physical.** Prefer the word a twelve-year-old would use. "Use", not "utilise". "Under", not "beneath the surface of".
- **Verbs that can be seen.** Pulls, snaps, fills, cracks, clings. Avoid "is", "has", "involves", "occurs" when an action verb is available.
- **Nouns that can be drawn.** A burr, a strap, a loom. Not "the process", "the phenomenon", "the concept".
- **One adjective at most before a noun,** and only if the picture needs it. "Tiny hooks", not "tiny, sharp, stubborn hooks".
- **No intensifiers.** Very, really, incredibly, absolutely, literally, extremely. If the fact is strong, it does not need one.
- **Describe before you name.** Say what a thing looks like or does, then give its technical name once if it is needed at all.
- **Words of three or more syllables:** aim for under one in ten. The study channel runs at 7%.
- **No pointing words that need the screen.** "This", "these", "like this", "right here" fail the eyes-closed test. Name the thing.
- **Contractions are fine** where a person would use them ("it's", "didn't"). Use the full form to stress a point ("did not").

## 3. Tense and person

| Structure | Tense | Person |
|---|---|---|
| Unexpected discovery, historical story | Past | Third, named |
| Mystery | Past for the event, present for what is known now | Third |
| How something works, why it is like that | Present (past only for the origin) | Third; "you" only for the viewer's own body or action |
| Hypothetical, consequences | Present or "would" | Second |
| Human psychology | Past for the experiment | Third; "you" once at the end at most |
| Try-it demonstration | Present, commands | Second |
| Labelled fiction | Past | Third |

- One tense per script. One planned change is allowed where the table shows it (origin to today). An accidental drift is an error.
- Never "I" or "we". The narrator is not a character.
- Name a real person in full once, then use the surname or "he" / "she". Two named people at most.

## 4. Moving from line to line

Each line must follow from the one before by cause, contrast or time. The listener should feel the link even when no linking word is written.

- **Linking words are allowed and rationed.** But, So, Then, And, Once, After. At most half the lines may open with one. No linking word opens more than two lines. Never the same one twice running.
- **Chain by subject.** Let the thing that ended one line begin the next. "It was covered in hundreds of tiny hooks. Each hook had caught a loop of fur."
- **In scenes and fiction, drop the links** and keep the subject. Short, subject-first sentences carry tension better than "and then".
- **One backfill line at most.** If the story starts in the middle, supply the missing context once, early, in one line.
- **Never repeat information.** No recap, no "as we saw", no restating the hook.

Not used, because they are another channel's audible signature (study, section 16): "You see", "Now," and "Well," as openers, "actually", and "just" as filler.

Not used, because nobody says them aloud: however, moreover, furthermore, additionally, therefore, thus, in fact, indeed, notably, in order to.

## 5. Punctuation for breath and emphasis

Punctuation is the only pacing control we can rely on. Our voice notes record that punctuation is the documented way to shape intonation in the current voice engine, and that it has no emotion, pitch or emphasis setting (`../voiceover-lab/research/style-profiles.md`, Kokoro section). So:

| Mark | Use |
|---|---|
| Full stop | The breath. One per line. The studied narrator leaves about 0.4 s here |
| Comma | A half-breath where a speaker would take one. One per sentence as a rule, two at most |
| Question mark | One question per script at most |
| Colon | Once per script at most, before a reveal |
| Exclamation mark, ellipsis, semicolon, brackets, dash | Not used in narration |
| Quotation marks | Avoid direct speech. It needs a second voice or lip-sync. Report it instead |

How the chosen voice treats each mark has not been tested by us. Treat this table as the starting rule and correct it after the first audition ([`knowledge-base.md`](knowledge-base.md), Calibration).

## 6. Numbers and names for the ear

- **One number per sentence. Four per script at most.** A listener cannot hold more.
- **Round, unless precision is the point.** "About 120 feet", "nearly eight years". Say "about" only when the source is approximate or you rounded.
- **Never rounder than honest.** If sources give 1941 and 1948, say "in the 1940s", not a year.
- **Prefer a picture to a unit** when the comparison is true and in the ledger with its arithmetic: a length as a walk between two places, a size as a familiar object.
- **No decimals, no percentages where a fraction is clearer.** "Five in six" is easier to hear than "83 percent". The exact figure can go on a label.
- **Years and long numbers:** write digits in `text` ("1955") so captions show digits. If the voice misreads them, put the spoken form in `tts_text` ("nineteen fifty-five").
- **Units in full:** "feet", "minutes", never "ft" or "min".
- **Hard names:** if a name or foreign word may be mispronounced, test it. If it fails, respell it in `tts_text`, or move it to a label and let the narrator say something simpler. The worked example says "the French words for velvet and hook" and shows "velours + crochet" on screen.
- **Unfamiliar names go on a label** the first time they are spoken, so the eye catches the spelling.

## 7. Pacing

- **Planning rate: 2.7 words per second** (range 2.6 to 2.8), meaning spoken words divided by total runtime. Pauses are inside that figure.
- **Length:** no fixed length (owner 2026-12-20: "Videos shouldnt be limited to a specific length, though it should fit for shorts."). The story decides: as many words as the story needs; cut every line that doesn't earn its place. Estimated length = words divided by the rate; it must stay under the 180 s Shorts ceiling (about 480 words at 2.7).
- **Estimated seconds for a line** = its word count divided by 2.7, to one decimal.
- **By structure:** plan fiction and tense scenes at 2.6. Step-by-step demonstrations can run at 2.8.
- **Density:** one development per line means a new picture about every 4 seconds. A stretch of 6 s with nothing new is a flat spot.

**Calibrating to our real voice.** The planning rate is a benchmark, not a fact about our voice. Once a voice id and speed setting are chosen:

1. Generate one finished script. Get word timings.
2. Measured rate = number of words divided by the full runtime that take produces, first frame to last, including the lead-in before the first word and the tail after the last.
3. Record voice id, speed setting and measured rate in [`knowledge-base.md`](knowledge-base.md), Calibration. From then on, use the measured rate in place of 2.7 for that voice.
4. Re-measure whenever the voice, the speed setting or the engine version changes.

Never fix a long script by speeding up the voice: cut the lines that don't earn their place. Never stretch a short one with filler: a short story makes a short video.

## 8. Emphasis for a synthetic voice

A synthetic voice cannot be told "say this like it matters". Emphasis has to be built into the sentence.

1. **Word order first.** Put the key word last in the sentence.
2. **Then sentence length.** A short sentence after a long one is heard as emphasis.
3. **Then a full stop.** Give the key fact its own sentence rather than a pause inside one.
4. **Then the caption.** Mark the word in `emphasis_words` so the eye gets what the voice could not give ([`captions.md`](captions.md), section 6).

Limits: at most one line in three carries a deliberate emphasis. More than that and nothing stands out.

Do not use: capital letters, repeated punctuation, ellipses or dashes to force a pause, a comma where grammar has none, or spelling tricks. They produce the unnatural pauses this rule exists to prevent. Word-level stress markup exists for one version of the voice engine, but our notes could not confirm it works in the build we use (`../voiceover-lab/research/style-profiles.md`). Do not depend on it until an audition proves it.

Longer silences belong to the edit, not the text: use `pause_after_s` on a line in the scene spec (0.3 to 0.6 s after a turn is plenty).

## 9. Read-aloud checklist

Read the script aloud once at speaking pace, or have it read. Then check every line.

- [ ] I could say it in one breath without rushing.
- [ ] I did not stumble, re-read or swallow a word. (If I did, the line changes.)
- [ ] With eyes closed, it makes sense on first hearing.
- [ ] It tells me exactly one new thing.
- [ ] I can say what is on screen while it plays.
- [ ] Its last word is the word that matters.
- [ ] It follows from the line before without a linking word, or uses one within the ration.
- [ ] No two neighbouring words clash (same sound ending and starting, or a tongue-twister).
- [ ] Every number and name is easy to hear, and there is at most one number.
- [ ] Nothing in it is on the list in section 10.

Then check the whole script.

- [ ] Every line earns its place (nothing padded, no good beat cut) and the estimated length is under 180 s.
- [ ] No three sentences in a row are the same length; no two share a skeleton or a first word.
- [ ] One tense, with at most the one planned change.
- [ ] Reading only L01 and the last line, the promise and the payoff match.
- [ ] Someone who knows nothing about the topic could retell it after one hearing.

## 10. AI-narrator tells to remove

If any of these is in a draft, rewrite the line. Their presence caps the narration score ([`qc-scorecard.md`](qc-scorecard.md)).

**Announcing instead of telling**
- "Here's the thing", "here's where it gets interesting", "it turns out", "as it turns out", "the truth is", "the answer may surprise you", "let that sink in".
- "But what happened next...", "little did he know", "what he found changed everything".
- A question answered by the narrator at once: "The result? A disaster."

**Inflated language**
- Fascinating, incredible, remarkable, astonishing, stunning, mind-blowing, game-changing, revolutionary, iconic, legendary.
- "Changed the world forever", "the rest is history", "a testament to", "stood the test of time".
- "Delve", "unlock", "journey", "realm", "tapestry", "landscape" used as metaphors.

**Mechanical patterns**
- "It's not X, it's Y" and "not just X, but Y".
- Lists of three for rhythm: "fast, cheap and reliable".
- Two sentences in a row built the same way for effect.
- Stacked adjectives or adverbs.
- A colon or dash reveal more than once.
- Every sentence starting with "The" or with the same pronoun.

**Padding and hedging**
- "In a world where", "throughout history", "since the dawn of time", "for centuries".
- "Essentially", "basically", "simply put", "in other words", "of course", "needless to say".
- Double hedges: "may potentially", "could possibly".
- "It is important to note", "interestingly", "notably".

**Wrapping up**
- "And that's why...", "so next time you...", "in the end", "ultimately", "in conclusion".
- A moral, a life lesson, or advice.
- Any request to like, follow, comment or share.

**Borrowed tics** (section 4): "You see", "Now,", "Well,", "actually", "just", "Imagine", "Most people think".

## Sources

- Study figures (sentence and clause lengths, pause at full stops, linking words, tics): [`research/zack-d-films-study.md`](research/zack-d-films-study.md), sections 6, 7, 13 and 16.
- Voice engine facts (punctuation as the control, no emphasis setting, unconfirmed stress markup): `/Users/dairosilvaboldescu/AI Automation/voiceover-lab/research/style-profiles.md`, read 2026-12-05. That file says nobody has yet listened to any audition, so every voice rule here is provisional.
