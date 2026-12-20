<!-- Copy of channels/stickfolkfacts/CONTENT-STRATEGY.md on the Mac (owner direction 2026-12-14), copied 2026-12-19 for the cloud writer. Paths: writing-standard/ = the repo copy; "the engine" = stick-figure/engine/ (costumes.js); writing-standard/styles/stick-figure.json = stick-figure/style.json. -->

# StickFolkFacts: content strategy

Owner direction, 2026-12-14. This file decides topic selection and script shape for every new StickFolkFacts video.
It changes what the channel talks about, not how it looks or how videos are made.

## What the channel is
A versatile animated channel. Viewers come for fascinating history, entertaining stories and answers to everyday
questions, all in one recognisable stick-figure look.

## Unchanged (do not touch)
- Name: StickFolkFacts (display name).
- Look: the stick-figure style and engine as they are. That means bright cartoon worlds, big expressive white heads,
  thick outlines, coloured costume torsos and fast camera movement (`writing-standard/styles/stick-figure.json`,
  `~/claude-animation-skills` stick-figure skill).
- Production system, narrator profile, caption style, music and SFX rules.
- Existing scripts, test clips and videos stay as they are.

## Two content pillars

### Pillar 1: Historical storytelling
- Historical figures and their lives (e.g. Napoleon).
- Major historical events, including World War II.
- The pirate era and famous pirates.
- The Viking era: battles, exploration, daily life.
- Empires, wars, strange historical events and fascinating moments from the past.
- People, decisions and events that changed history.

**Tone: entertaining.** Bizarre historical events, unusual incidents, surprising details and funny stories, set
in the eras above. Serious accounts of empires, rulers, wars and campaigns go to Poly Jitter (see Topic assignment).

**These are stories, not lessons.**
- Open on the moment itself, already happening. Never open on the date.
- Follow one person or one decision through a clear narrative: what they wanted, what stood in the way, what they
  did, what changed.
- Build to a satisfying ending: the outcome plus one verified last detail that changes how the event looks.
- Not every ending is happy. Say it plainly.

Structures (`writing-standard/structures.md`):
- **4 Historical story** is the default.
- **5 Mystery or strange event** fits strange historical events.
- **7 Consequences and survival** fits battles, voyages and disasters.

### Pillar 2: Everyday questions and interesting facts
- Human body and everyday science.
- Questions people have always wondered about.
- Strange, surprising and funny facts.
- How things work and why things happen.

These keep the quick question-and-answer format.
- The question is the hook.
- The mechanism is revealed late, in the last 15-25 % (style profile).
- The answer is the last line.

Structures:
- **8 Why it is like that**
- **2 How something works**
- **1 Unexpected discovery**
- **6 Human psychology**
- **3 Hypothetical scenario**, for what-if questions

## One channel, not two
Both pillars must feel like the same channel:
- Same look, narrator, captions, music level and pace in every video.
- The same hook discipline: the first line is a strange action, moment or question. No "In this video".
- History is told through people the viewer can follow, like the everyday videos. Never a list of dates.
- An everyday video may use a historical origin (structure 8). A history video may end on a detail that still
  touches daily life. These bridges are welcome but not required.
- The bio and channel art describe both pillars. They are not history-only and not Q&A-only.

## Mix and scheduling
- Starting mix is about half and half.
- Never more than 2 videos in a row from the same pillar.
- The channel must not become a history channel.
- Shift the mix later only on measured results: views, retention and follows per pillar from analytics. Never on
  guesses. Record a pillar change as a dated line in this file.
- Tag every episode with its pillar (`history` or `everyday`) so results can be compared.

## Topic selection (both pillars)
A topic qualifies only if all of these hold:
1. It has a turn or surprise; a fact on its own is not enough.
2. It can be told with at most 3 characters on screen (style check `max_characters: 3`).
3. Every claim is in the facts file with a named source (master standard).

**History topics also need:**
- A documented event with a detail most people have never heard.
- One person or one decision at the centre.

**Everyday topics also need:**
- A question viewers really ask.
- A mechanism that can be drawn.

## Costumes (owner, 2026-12-14)
Characters wear the costume their role needs; a pirate looks like a pirate, not a regular person in a shirt. The face,
head and line style stay the house kit; only clothes, hats and props change.
- **Already in the engine:**
  - bandana, sailor hat, captain hat;
  - eye patch, two-colour striped or plain torso, vest, belt, held props.
- **Drawn new when first needed:** in the same flat style, as per-video drawing code like any prop, with no engine
  rebuild. Examples:
  - bicorne (Napoleon), crown, toga;
  - Viking helmet without horns, beards;
  - soldier helmets per army, period coats.
  - Keep each finished piece for reuse.
- Everyday videos keep ordinary clothes unless the story needs a role (doctor, scientist, cook).
- Ready now (engine `web/costumes.js`, 2026-12-14): `SOLDIER` (WW2 infantry) and `NAPOLEON`. Add new pieces there.

## Topic assignment and overlap with Poly Jitter (owner, 2026-12-14)
- **Each topic goes to the channel it fits best:**
  - **Poly Jitter:** serious historical storytelling: empires, rulers, wars, civilizations, military campaigns,
    historical turning points and the people who shaped history.
  - **StickFolkFacts:** entertaining storytelling and facts: bizarre historical events, unusual incidents, surprising
    details, funny stories, everyday questions and interesting explanations.
- **No near-duplicates:** do not publish substantially identical stories on both channels within 30 days.
- **Shared subjects are fine:** the same person, event or era may appear on both channels when the angle, narrative
  and viewer experience are genuinely different.
- **No forced angles:** do not invent a second angle just to reuse a topic. If it is not naturally strong, the topic
  stays with the better-fit channel only.

## Fact-check before production (history)
- **When:** before a historical topic becomes a production script.
- **How:** check its key claims against reliable sources (tiers 1-3 in `writing-standard/research-workflow.md`) and
  record them in the claim ledger.
- **Established facts** (type F) are stated plainly.
- **Disputed accounts** (T, S) are named as disputed, e.g. "historians disagree" or "one account says".
- **Legends** (L) are told only as legends.
- **Dialogue and quotes** appear only when a source records them, and are attributed. Invented dialogue is never
  presented as historical fact.

## History guardrails
- **Accuracy:**
  - No invented feelings, dialogue or quotes.
  - Popular myths are told only as myths, then corrected. Examples: Napoleon "being short"; Vikings in horned helmets.
  - At most 2 names and 4 numbers per video (structure 4).
- **Draw Vikings without horns** (archaeologically correct; also keeps them off the Viking cliché).
- **Wars and WWII:**
  - No gore.
  - No glorifying of perpetrators.
  - Atrocities are stated factually and with respect, never as a joke.
  - No Nazi or extremist symbols on screen. They break platform rules and trigger moderation. Use plain uniforms and
    neutral flags.
- **Real people:**
  - Draw them as the house stick-figure kit with period costume and a role hat.
  - Never use a photo, likeness or real-person voice.

## Topic candidates (screened only, not fact-checked)
- **History:**
  - the Emu War (Australia, 1932)
  - Napoleon attacked by rabbits (1807, a reported story; check the sources)
  - Leif Erikson reaching North America about 500 years before Columbus
  - the Great Molasses Flood (Boston, 1919)
  - Blackbeard's last fight (1718)
  - Operation Mincemeat (1943)
- **Everyday:**
  - why you cannot tickle yourself
  - why we yawn
  - why the other queue seems faster
  - why your fingers wrinkle in water
  - the traffic jam from nowhere (script `scripts/jam-from-nowhere/`)

Every candidate still needs the research workflow (`writing-standard/research-workflow.md`) before a script is written.

## Length (owner, 2026-12-20, all styles)
- No fixed length: the story decides, up to the 180 s Shorts ceiling (owner 2026-12-20: "Videos shouldnt be limited to a
  specific length, though it should fit for shorts."). This replaces the 35-45 s default of 2026-12-14.
- Let each story take the length its beats need: no padding, no cutting good beats. As many words as the story needs; cut every line that doesn't earn its place.
- Never pad or rush content to hit a number.
