# Master scriptwriting and storytelling standard

> **WireFocus (channel `minimalistic-graphics`):** also follow `wirefocus.md` (owner direction 2026-12-16: facts that feel personal, plain-language facts, open loops, dollars only; since 2026-12-20 about 2 of 3 videos are motivation videos and swearing is allowed within limits: `wirefocus.md` sections 10 and 11). For WireFocus it wins where it differs from this file.

Version 1.2, 2026-12-20 (owner: no fixed length; the story decides, up to the 180 s Shorts ceiling, section 4). Version 1.1, 2026-12-07 (rule change R-001: the scorecard is advisory; mandatory requirements and a creative review decide; audience numbers are the final measure). Version 1.0 written 2026-12-05. For short-form animated videos (YouTube Shorts, TikTok, Reels), never long-form.

Every scripting agent follows this file and the files it links. This is the entry point.

| File | What it settles |
|---|---|
| `STANDARD.md` (this file) | Identity, principles, the numbers, the pipeline, definition of done |
| [`structures.md`](structures.md) | Ten starting shapes for a story, with beat maps |
| [`hooks.md`](hooks.md) | Hook families, the five-hook rule, the rubric, banned openings, the first two seconds |
| [`narration.md`](narration.md) | How a line is written for the ear and for a synthetic voice |
| [`captions.md`](captions.md) | Captions, labels, in-scene text, safe areas |
| [`research-workflow.md`](research-workflow.md) | Sources, verification, the claim ledger |
| [`qc-scorecard.md`](qc-scorecard.md) | Mandatory requirements, the advisory 100-point scorecard, automatic rejections, the revise loop |
| [`creative-review.md`](creative-review.md) | The human creative review that makes the go decision before production |
| [`handoff-format.md`](handoff-format.md) | Line-by-line handoff to animation |
| [`scene-spec.schema.json`](scene-spec.schema.json), [`scene-spec.example.json`](scene-spec.example.json) | Machine-readable scene spec and a valid example |
| [`styles/`](styles/README.md) | One profile per animation style (visual, captions styling, audio, editing; production proposals). Adds to this standard, never loosens it |
| [`tools/spec_qc.py`](tools/spec_qc.py) | Deterministic checks of a scene spec against this standard and its style profile, and of real word timings |
| [`performance-review.md`](performance-review.md) | What to measure after publishing and how the standard may change |
| [`knowledge-base.md`](knowledge-base.md) | The running log of what worked, what failed, and rule changes |
| [`research/zack-d-films-study.md`](research/zack-d-films-study.md) | The study of 54 Shorts that grounds the craft rules |
| `../.claude/skills/shortform-script/SKILL.md` | The skill that makes an agent run this end to end |

## 1. Who we are on the page

A calm, exact narrator who has checked the facts and shows you one thing you will want to repeat to someone. Dry rather than excited. Plain rather than clever.

Seven commitments make the voice ours. Each is a deliberate difference from the channel we studied, which names nobody, cites nothing, leans on injury in 59% of its videos and repeats a small set of verbal tics (study, sections 9 and 16).

1. **Named and checkable.** A true story names the person, the place and the time, in the narration or on a label. Every fact sits in a claim ledger.
2. **Curiosity before danger.** The default stake is "how can that be?", not "will they get hurt?". Danger appears only when the true story is about danger, and never larger than the sources say.
3. **Each line works with eyes closed.** The picture adds to the sentence; it never has to rescue it. No "this", "like this" or "right here" that only makes sense on screen.
4. **Short sentences, no comma chains.** 8 to 14 words is home. The study channel averages 15.2 and runs to 34.
5. **The last line turns the idea.** It pays the hook and lands on its key word. It is never a moral, a summary or a request.
6. **Uncertainty said plainly.** When sources disagree or nobody knows, we say so in a few words. That honesty is part of the voice.
7. **No borrowed tics.** We do not use the studied channel's signature phrases or its opening pattern (listed in [`narration.md`](narration.md) and [`hooks.md`](hooks.md)).

## 2. Non-negotiable principles

These come from the owner. They are not weighed against each other and are not relaxed by data.

**P1. Start immediately.** No greeting, no "today we're going to", no "have you ever wondered", no background before the interesting part.
- No: "Have you ever wondered why you can't drink seawater? Let's find out."
- Yes: "A glass of seawater costs your body more water than it gives." [NOAA]

**P2. Create curiosity honestly.** A hook is a promise. The script must keep it, in full, with facts from the ledger.
- No: "In 1997 the ocean made a sound no living thing could make." (The source says it was ice.)
- Yes: "In 1997, microphones thousands of kilometres apart picked up the same underwater sound." [NOAA Bloop] The script then gives the real answer.

**P3. One sentence, one meaningful development.** Each line tells the viewer one new thing. If a line holds two, split it. If it holds none, cut it.
- No: "He looked at the burr under a microscope and saw hooks, so he decided to make a fastener out of nylon."
- Yes: "He put one under a microscope." / "It was covered in hundreds of tiny hooks."

**P4. Write for the ear.** No academic or robotic wording, no filler, no repeated sentence shapes, no stacked adjectives.
- No: "Subsequently, he conducted a detailed microscopic examination of the small, spiky, stubborn burr."
- Yes: "He put one under a microscope."

**P5. Make every sentence visual.** Each line names something an animator can show: an action, an object, a place, a reaction, a consequence.
- No: "The idea would prove enormously influential."
- Yes: "By 1955 he held a patent." (A stamp comes down on a document.)

**P6. No artificial drama.** Accuracy comes before drama. Nothing is exaggerated and nothing is invented, in words or in pictures.
- No: "Everyone laughed at him." (Not in any source we opened.)
- Yes: "The work took years." (Sourced.)

Also fixed by the owner:

- **Five hooks before any script.** Genuinely different, written down and scored ([`hooks.md`](hooks.md)).
- **Research before writing,** with a claim ledger ([`research-workflow.md`](research-workflow.md)).
- **Captions are their own craft** ([`captions.md`](captions.md)).
- **Scripts hand off line by line** ([`handoff-format.md`](handoff-format.md)).
- **Nothing enters production without passing the mandatory requirements** (factual accuracy, source verification, coherent storytelling, clear narration, production feasibility) **and a human creative review** ([`qc-scorecard.md`](qc-scorecard.md), [`creative-review.md`](creative-review.md)). The 100-point score diagnoses weaknesses and is not inflated, but it neither approves nor rejects. (Until version 1.1 this read "nothing enters production under 85 out of 100"; changed by the owner on 2026-12-07, R-001.)
- **Real audience performance is the final measure of success.** Published numbers, compared like with like over time, decide what we learn and which rules change ([`performance-review.md`](performance-review.md)).
- **We learn principles and never copy.** No wording and no sequence of beats is taken from another creator's video.

## 3. What we never do

- Greet, introduce the channel, announce the topic, or ask for likes, follows or comments in the narration.
- Open with a banned opening ([`hooks.md`](hooks.md), section 5).
- Narrate a fact that is not in the ledger and marked safe.
- Present fiction as fact. Invented stories carry a fiction label in the title and `"fiction": true` in the scene spec.
- Tell a "true story" about nobody, nowhere, at no time.
- Tease ("what happened next will surprise you"). Show the next thing instead.
- Add emotion, danger, quotes, crowds or reactions the sources do not contain.
- Give instructions for a dangerous act, or medical advice.
- Summarise at the end, state a moral, or say "and that's why".
- Fix a length problem by changing voice speed. Cut or add a development instead.
- Raise a score to get a script through.

## 4. The numbers

One table, used by every other file. Where a number is our choice rather than a measurement, the "Basis" column says so.

| Item | Value | Basis |
|---|---|---|
| Length | No fixed length: the story decides. Let each story take the length its beats need: no padding, no cutting good beats. Ceiling 180 s (3:00), never long-form. No floor beyond long enough to tell the story | Owner, 2026-12-20 ("Videos shouldnt be limited to a specific length, though it should fit for shorts."). Ceiling: YouTube Shorts are up to 3 minutes (support.google.com/youtube/answer/15424877) and Instagram does not recommend Reels over 3 minutes to new audiences (help.instagram.com/2720958398006062); TikTok accepts longer. Until 2026-12-20: 35 to 45 s by default |
| Planning rate | 2.7 words per second (range 2.6 to 2.8), counted as spoken words divided by total runtime | Owner's benchmark. The study narrator measured 2.77 on the same basis |
| Words | As many words as the story needs; cut every line that doesn't earn its place. Estimated length (words divided by the rate) stays under 180 s: about 480 words at 2.7 | Owner, 2026-12-20. Until then: 91 to 126 words |
| Measured rate | Replaces the planning rate once our own voice is measured ([`narration.md`](narration.md), section 7) | Owner: "adjusted to the actual voice" |
| Lines (sentences) per script | As many as the story needs, one development per line | Owner, 2026-12-20. Until then: 8 to 12 |
| Words per sentence | Home range 8 to 14. Hard limit 20 | Our choice. Study mean 15.2, with 23% at 20 or more, which we judged too long |
| Sentences of 6 words or fewer | At most 3, each at a turn, a reveal or the payoff | Study: short sentences sit at turns |
| Hook line | 16 words at most. Subject named, on screen and moving by 2.0 s. Gap fully open by the end of the line (6 s at most) | Owner (start immediately) and study (first sentences are full scenes, about 6 s) |
| First word | Starts by 0.3 s | Study: within 0.2 s in all 54 |
| First answer or turn | By 15 s, with a new gap open | Study: reasons arrive between 5 and 21 s |
| Main turn | Between 40% and 60% of the runtime | Our choice |
| End | Video ends 0.5 to 1.0 s after the last word | Study: last word begins a median 1.0 s before the end |
| Hooks per script | 5 or more, from at least 4 families | Owner |
| Chosen hook | Honesty passed (mandatory). Guideline: 24 of 30 or more, no criterion under 3; a hook under it may be chosen with a written creative reason | Our choice; guideline since 1.1 (owner, 2026-12-07, R-002) |
| Scorecard | Advisory, no pass mark. Mandatory requirements M1-M5 and no automatic rejection are required; a named creative reviewer decides | Owner, 2026-12-07 (R-001). Until version 1.1: 85 of 100 and opening hook 16 of 20. Dropped as a gate because two blind calibration tests found it does not separate high-view from low-view Shorts |
| Revision rounds | 3 at most, then back to hooks or structure | Our choice |
| Caption size | 4 words and 18 characters at most, one line. Usually 2 or 3 words | Our choice; 18 characters matches the existing caption tool |
| Caption emphasis | 1 word per line at most, 8 per video at most | Our choice |
| Safe box (1080 x 1920) | x 65 to 888, y 288 to 1248 | Published ad safe zones from Google and Meta ([`captions.md`](captions.md)) |
| Caption band | y 1060 to 1240, centred on x 540, 690 px wide at most | Our choice inside the safe box |
| Characters on screen | 3 at most in a video | Our choice, to keep animation load low |

## 5. The pipeline

Twelve steps. Four gates. A gate that fails sends the work back; nobody skips forward. Since version 1.1 no gate is a score: Gates A, B and D are checks (Gate B's 24 of 30 is a guideline), and Gate C is mandatory requirements plus a human decision.

Working folder for one script: `/Users/dairosilvaboldescu/AI Automation/scripts/<slug>/` (slug: lower-case words joined by hyphens). File names below are fixed so that reviewers and the engine can find them.

| Step | What happens | Output file | Rules |
|---|---|---|---|
| 0. Topic check | One paragraph: the single surprising true thing, why it can be shown, why it can be sourced, and that we are not retelling another creator's video beat for beat | top of `01-research.md` | This file |
| 1. Research | Open sources, take notes, fill the claim ledger | `01-research.md`, `02-claim-ledger.md` | [`research-workflow.md`](research-workflow.md) |
| **Gate A** | Every claim you intend to narrate is in the ledger and marked safe. If the surprising thing itself is not safe, stop and change topic | | |
| 2. Spine and structure | Write the story in one sentence: "X happens, because Y, which means Z." Try it in two structures. Pick one | top of `03-hooks.md` | [`structures.md`](structures.md) |
| 3. Five hooks | Write five or more, from four or more families. Score each. Choose | `03-hooks.md` | [`hooks.md`](hooks.md) |
| **Gate B** | Five or more hooks from four or more families on file and scored; the chosen hook passes honesty. Guideline: 24 of 30 or more with nothing under 3, otherwise write five more, unless a written creative reason justifies the choice | | |
| 4. Beat outline | One line of plain notes per beat, with rough words per beat (a plan, not a limit) | top of `04-draft.md` | [`structures.md`](structures.md) |
| 5. Draft | Write the narration, one sentence per line, with line ids L01, L02... and the ledger ids each line uses | `04-draft.md` | [`narration.md`](narration.md) |
| 6. Ear pass | Run the read-aloud checklist and remove every AI-narrator tell | `04-draft.md` (revised) | [`narration.md`](narration.md), sections 9 and 10 |
| 7. Review | A reviewer who did not write the draft checks the mandatory requirements and scores it (the score is a diagnosis) | `05-scorecard.md` | [`qc-scorecard.md`](qc-scorecard.md) |
| 7b. Creative review | A named person, not the writer, answers the four questions and predicts how it will do | `05-scorecard.md` (appended) | [`creative-review.md`](creative-review.md) |
| **Gate C** | Mandatory requirements M1-M5 met, no automatic rejection, and a creative review GO. The score is recorded, never a pass mark | | |
| 8. Revise and rescore | After a failed mandatory requirement or a creative review REVISE: change lines, list what changed and why, check and score the whole script again. Three rounds at most | `05-scorecard.md` (each round appended) | [`qc-scorecard.md`](qc-scorecard.md), section 5 |
| 9. Captions | Break each line into captions, mark emphasis, list labels and in-scene text | `06-narration-captions.md` | [`captions.md`](captions.md) |
| 10. Handoff | Line-by-line sheet for people, scene spec for the engine | `07-handoff.md`, `scene-spec.json` | [`handoff-format.md`](handoff-format.md) |
| **Gate D** | `scene-spec.json` validates against the schema and passes the cross-checks in [`handoff-format.md`](handoff-format.md), section 5 | | |
| 11. After publishing | Collect metrics at fixed ages, tie them to lines and to every production decision, compare like with like, log what was learned. **This is the final measure of success** | `08-performance.md`, `performance/videos.jsonl`, [`knowledge-base.md`](knowledge-base.md) | [`performance-review.md`](performance-review.md) |

Before step 1, read [`knowledge-base.md`](knowledge-base.md). It holds the measured voice rate and every lesson so far.

## 6. Definition of done

A script is ready for production only when all of these are true.

- [ ] `02-claim-ledger.md` exists; every narrated fact maps to a row marked safe; every source was opened and has a URL and access date.
- [ ] `03-hooks.md` shows five or more hooks from four or more families, each scored, and the chosen one passes honesty and either meets the 24-of-30 guideline or has a written creative reason.
- [ ] Every line earns its place (nothing padded, no good beat cut), the estimated length is under the 180 s Shorts ceiling, one development per line, no line over 20 words.
- [ ] The first-two-seconds rule is met and the first frame is specified ([`hooks.md`](hooks.md), section 6).
- [ ] The read-aloud checklist passes and no AI-narrator tell remains.
- [ ] `05-scorecard.md` records a review by someone other than the writer: mandatory requirements M1-M5 met, no automatic rejection, the advisory score with evidence quoted for every category.
- [ ] `05-scorecard.md` records a creative review GO by a named person who is not the writer, with the four answers and a prediction ([`creative-review.md`](creative-review.md)).
- [ ] `06-narration-captions.md` gives the caption breaks, emphasis words, labels and in-scene text.
- [ ] `07-handoff.md` has one block per line, and `scene-spec.json` passes Gate D.
- [ ] Fiction is labelled as fiction.
- [ ] Nothing in the narration, captions or visuals goes beyond the ledger.

## 7. Terms

| Term | Meaning |
|---|---|
| Line | One narration sentence carrying one development. Ids L01, L02... |
| Development | One new thing the viewer learns or sees change |
| Hook | Line L01 together with its first frame |
| Gap | A specific question the viewer is holding that the script will answer |
| Turn | The line where the story changes direction |
| Payoff | The line that closes the gap the hook opened |
| Teaser | A line whose only job is to promise that something interesting is coming. Not allowed |
| Planning rate | 2.7 spoken words per second of total runtime, used until the real voice is measured |
| Ledger | The table of claims, sources, evidence, uncertainty and "safe to narrate" |
| Caption | Narration shown as text, cut into short phrases and timed to the voice |
| Label | Text added over the picture that the narrator does not say |
| In-scene text | Text that belongs to the drawn world: a sign, a stamp, a screen |
| Safe box | The part of the 1080 x 1920 frame that platform buttons and text do not cover |
| Scene | One continuous environment and camera setup, covering one or more lines |

## 8. What this rests on, and what it does not

- **Measured:** the craft observations (immediate concrete openings, almost no questions, reasons withheld for a few seconds, one picture per sentence, steady pace, endings that stop) come from the study of 54 Shorts read as caption text. The study did not watch the videos and has no retention data, so it shows what one very large channel does, not what causes views.
- **Our choices:** the sentence limits, the hook threshold, the caption sizes, the three-round limit. (The 85 pass mark and the 16-of-20 opening rule were dropped as gates in version 1.1.) They are starting values. [`performance-review.md`](performance-review.md) says how they may change.
- **Not yet known:** our own voice's real words per second; how the chosen voice handles pauses, names and numbers; where platform buttons sit on ordinary (non-ad) posts. Each is flagged where it matters.
- **Tested and found not to predict views (version 1.1):** the 100-point scorecard. Blind calibration
  (`research/gate-c-calibration-2026-12-05.md`, `research/gate-c-calibration-2026-12-06.md`): three reviewers agreed
  almost perfectly (0.97-0.98), but within a channel the score ranked the higher-view Short above the lower-view one
  only at chance level (AUC 0.51 without ads; 29 Shorts, 5 channels), and no public Short of 33 reached 85 (best 77).
  So the score stays as a diagnosis, the 85 gate is gone, and a creative review plus real audience numbers decide.
  This is not a loosening of research, accuracy or clarity rules: those are now mandatory requirements, checked yes or no.
- **Date note:** the task that produced this standard gave the date as 2026-12-04; the machine clock read 2026-12-05. Access dates follow the clock.

## 9. Sources for the examples in this file

Opened 2026-12-05.

- NOAA, "Can humans drink seawater?": https://oceanservice.noaa.gov/facts/drinksw.html
- NOAA, "What is the bloop?": https://oceanservice.noaa.gov/facts/bloop.html
- Velcro examples: see the filled ledger in [`research-workflow.md`](research-workflow.md), section 7.
- Study figures: [`research/zack-d-films-study.md`](research/zack-d-films-study.md).
