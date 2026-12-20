# Creative review

Part of the [master standard](STANDARD.md), added in version 1.1 (2026-12-07, rule change R-001). This is the human
judgement made before production: is this a story people will want to watch? It sits inside Gate C, after the
mandatory requirements pass and the diagnostic scorecard is recorded ([`qc-scorecard.md`](qc-scorecard.md)).

## Why it exists
Two blind calibration tests (`research/gate-c-calibration-2026-12-05.md`, `research/gate-c-calibration-2026-12-06.md`)
showed that the 100-point scorecard does not tell a channel's high-view Shorts from its low-view ones (within-channel
AUC 0.51, chance), and that no public Short of 33 tested reached 85. The score is consistent, but it is not a measure
of audience success. So the score no longer decides; a named person decides, using the score as a diagnosis, and the
published numbers later show whether that person's judgement was right ([`performance-review.md`](performance-review.md)).

## Who decides
- **The decision (GO, REVISE or SHELVE) is made by the owner, or by a person the owner names.** It is never made by
  the writer, and never by an AI score.
- An agent may prepare a pre-read (the four questions below, answered with line ids), but it signs as "pre-read",
  not as the reviewer. The pre-read is advisory, like the scorecard.
- The reviewer reads the narration aloud, or listens to a voice take when one exists, and looks at the first-frame
  and picture notes. Text alone is not enough to judge a short video; say what was available.

## Before the creative review
All of these must already be true. If one is not, the script goes back; the creative review does not start.
1. Mandatory requirements M1 to M5 pass ([`qc-scorecard.md`](qc-scorecard.md), section 4).
2. The diagnostic scorecard is recorded in `05-scorecard.md` by a reviewer who is not the writer.

## The four questions
Answer each with yes, partly or no, and one sentence naming line ids.

| Question | What to look for |
|---|---|
| **1. Is the story genuinely interesting?** | Would you tell someone this fact or story tonight? Is there one surprising true thing, and is it new to most people? A well-built script about a dull or over-told fact is still dull |
| **2. Does the opening create curiosity?** | After the first line and first frame, is there a specific question you want answered? Would you stop scrolling for it? |
| **3. Does the progression hold attention?** | Is there a line where you would swipe? Does every line add something new, and does the turn surprise? |
| **4. Does the ending deliver?** | Does the last line pay off the opening question, and is it worth the time it takes? Does it leave you with something to repeat? |

Then:
- **Prediction (required):** how you expect it to do against our own typical video of similar length on "stayed to
  watch" and average percentage viewed: above, about the same, or below, with one sentence why. This is checked
  against the real numbers later, so the reviewers' own judgement is calibrated over time.
- **Decision:**
  - **GO:** ready for captions and handoff (pipeline step 9).
  - **REVISE:** name the lines and what is missing. Revisions follow [`qc-scorecard.md`](qc-scorecard.md), section 5.
  - **SHELVE:** the topic or angle does not work; log it in [`knowledge-base.md`](knowledge-base.md) under Failed approaches.

## How the score is used here
- The scorecard's evidence lines are the starting point: low categories show where to look.
- **A low score does not stop a GO** when the reviewer can say why the weakness does not matter for this story,
  in one sentence. **A high score never makes a GO by itself:** a 78 that is not interesting is REVISE or SHELVE.
- A GO with an advisory total under 70, or with an opening hook under 16, needs one extra sentence: what the
  reviewer sees that the score does not. These cases are flagged in the performance log so they can be checked.

## Record
Appended to `05-scorecard.md` after the last scored round:

```
## Creative review: <script slug>
Date: <YYYY-MM-DD>
Reviewer: <named person; not the writer>     Pre-read by: <agent or none>
Available to the reviewer: <text only | text + read aloud | voice take | animatic>
Mandatory requirements M1-M5: <all pass>      Advisory score: <total>/100, opening hook <n>/20
1. Interesting:          <yes | partly | no> - <line ids, one sentence>
2. Opening curiosity:    <yes | partly | no> - <line ids, one sentence>
3. Progression holds:    <yes | partly | no> - <line ids, one sentence>
4. Ending delivers:      <yes | partly | no> - <line ids, one sentence>
Gut, before thinking it through: would I keep watching after line 1? <1-10>   (knowledge base Q-012)
Where the score and I disagree: <one sentence, or none>
Prediction vs our typical (stayed to watch, avg % viewed): <above | same | below> - <why>
Decision: <GO | REVISE | SHELVE>
```

The decision, reviewer and date go into `review` in `scene-spec.json` ([`handoff-format.md`](handoff-format.md)).

## What this is not
It is not permission to publish unfinished or poorly researched scripts. Every mandatory requirement still has to
pass first, and the creative review can only add a reason to stop, never remove one.
