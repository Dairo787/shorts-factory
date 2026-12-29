# BloxTown script format (owner rule, 2026-12-20)

BloxTown videos are short, entertaining Roblox stories built around unusual situations, strange rules and unexpected
twists. The viewer watches a little story unfold inside a Roblox world; nobody explains a topic.

| Section | Purpose | Time |
|---|---|---|
| Hook | A strange rule, situation or mystery. ALWAYS starts "In this town," | 0-4 s |
| Setup | The characters and what is happening (named people, quick consequences of the rule) | 4-12 s |
| Development | The situation gets more and more interesting; a problem, attempts that fail | 12-30 s |
| Twist | Something unexpected is revealed | 30-40 s |
| Ending | A funny, surprising or satisfying payoff, then a question to the viewer ("So tell me, ...?") | 40-45 s |

Rules of thumb taken from the owner's example script:
- Line 2 shows the rule in action with "boom" ("Say the dog ate your homework, and boom, one inch, gone forever").
- Named, specific characters (best friend, a grumpy neighbour, a powerful adult); the narrator is a kid ("my best friend").
- Short quoted dialogue at turning points.
- The twist turns the rule back on the most powerful or most suspicious character.
- Endings (owner 2026-12-23): the main twist is not automatically the last beat. After it, look for one more memorable
  moment (a second twist, an ironic consequence, a callback, an unexpected escalation) that stays tied to the story; or a
  really funny or satisfying ending. Never resolve the twist simply and stop: a weak ending costs the like.
- Rules (owner 2026-12-23): mix relatable rules (everyday situations, frustrations, social life, exaggerated: money you
  can see, parents notified of lies, popularity sets your status) with strange ones; each needs room for a payoff.
- Every prop reads at once (owner 2026-12-23: a whistle that looked like a phone). Give an object its known silhouette and
  colour, and show it close enough to recognise in about one second.
- No fixed length (owner 2026-12-20: "If it fits the story to be longer, then make it longer, if not, then make it shorter.").
  Let each story take the length its beats need: no padding, no cutting good beats. The section times above are a guide
  for pacing, not a limit. Qwen Adam reads 3.6-3.8 words/s. Original stories only.

Clear on first hearing (owner 2026-12-25, about search-board: "i didnt understand when dads board said \"is it wrong to
blame the dog?\", blame the dog for what?" and "how to blame the cat"; "make sure the script makes sense easiliy"):
- A viewer hears each line once. Who did what, and why, comes from words already said; no missing step to work out.
- A joke line says the whole thing: not "is it wrong to blame the dog" but "is it wrong to blame the dog for the vase I
  broke". Every "it", "that" and "the same" has one obvious thing it points to.
- A chain joke (dad blames the dog, the dog blames the cat) works only when the first link names the deed.
- Cold read before any narration run: a fresh agent gets ONLY the script lines and the fixed reader prompt in DAILY.md
  step 2. Every LOST line is rewritten and read again by a new reader until "LOST: none". NITS do not block.

Narration and pauses (owner 2026-12-24: "I dont understand why its so difficult for the narrator to speak normally").
The voice decides its own pauses; we never cut or insert silence inside it (that made glitches). A gate decides instead:
the runner makes 16 takes with different seeds and keeps only one with zero sentences run together (under 30 ms of
silence after a sentence end) and zero hard pauses inside a sentence (over 300 ms with no comma), measured like the
pre-publish check. No clean take = no render: run again with another `seed_base`, and only then rewrite the lines it lists.
- Never write a sound as a spoken word ("ding", "crash", "Bang!", "boom" as the sound itself): the sound effect carries it
  (owner: the ding sound should replace the narrator saying "ding"). "No ding" (silence) and the line-2 "and boom," are fine.
- No one-word exclamation in front of a sentence ("Ding! That one..."): glued in 2 of 8 takes and in the lie-alert that shipped.
- Do not repeat a sentence word for word: the sentence end after a repeat glued in 4-5 of 8 takes.
- What did not help (measured, 2026-12-24, 4 scripts x 8 takes): changing the first word after a sentence end (And, But,
  Still, By, So, The), line breaks, or moving quotes. A copy of lie-alert rewritten that way got 2 of 8 clean takes, the
  same as the plain copy; the run-ons moved to other short sentence ends. Most run-ons are chance per take (some takes
  rush the whole script), so the gate with many seeds is the fix, not punctuation.

Music: the video length is rounded up to whole bars of the Numbers loop and has no fade, so a replay carries the melody
on from its start (build.py, audio.py).

Sound effects (owner rule, 2026-12-24: "Implement sound effects wherever applicable in future videos as well"): every
story declares cues in story.js wherever something on screen or in the narration makes a sound: a ding or notification,
a door, an alarm, a knock, something popping in or out, coins, glass, wind, a thud. Not on every shot or word, and none
where the story says it is silent ("No ding").
- `const { cue } = window.BT;` then `cue(at('ding'), 'ding', { db: -6 })`. Take t from the word (`at`, `lineStart`) or
  from the same expression that shows the object, so sound, word and picture land together.
- Levels are against the speaking voice: -6 for the sound the story is about, -8 to -14 for the rest. The mix never goes
  above -4, so the voice stays loudest.
- Names are in `sfx/sfx.json` (recorded, CC0). Need another sound: add a recorded file there with its license and source.
- `stills` runs do not mix sound. After a full render, `<slug>.report.json` lists every effect with its time and level.

Signs (owner rule, 2026-12-22): a sign on screen is shown whole, never cut by the frame edge. Use the engine's
`sign()` and frame the shot that is about a sign with `cam: { fit: [sign, 'actor', ...], yaw }`. render.mjs lists every
sign the frame cuts (SIGN CUT lines, also in stills runs) and refuses a full render while any is left; a shot may opt
out with `allowCut: true` only when the sign is not part of the story.

Look (owner approved, 2026-12-22): the v2 look of laugh-float and green-hair is the standard for every new video:
bright `day` light, contact shadows, supersampled render, each line acted in frame by the character it names.
- Signs, part 2 (owner 2026-12-22, "you made the mistake again"): the check now also flags a board hidden behind a person
  or prop, a board behind the caption band (y 1058-1142 px), and a board wider than the frame. Sign text shrinks to fit its
  board (`fitText`), so "POOL SOON!" can no longer read "OOL SOON". A close-up in front of a building with a banner: put the
  camera higher than the faces and look down more than half the vertical FOV (fov 36 → over 18°), then the banner cannot be
  in frame; or film from the side. Never send a video whose check listed a sign.
