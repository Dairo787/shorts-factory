# 01 Research: How hard can the ground shake before a forty block tower falls?

Topic: minecraft-0060 "Can a Block Tower Survive an Earthquake?" (owner batch 2026-12-28, subarea natural forces).
Angle kept: build a tower, shake the ground in stronger steps, one change (same blocks, half as tall, twice as wide) flips it.

## The rule (toy simulation, stated on screen and in L03)
- A tower tips when the shake level is MORE THAN 10 x width / height. Width is measured in the direction of the shaking (side to side).
- Shake levels are made-up units (disclaimer on screen for the whole video: "Simplified block sim - made-up shake levels").
- At or under the limit the tower only rocks (drawn, amplitude grows with level/limit; not part of the rule). Over the limit it tips over.
- story.js computes both limits from the rule and asserts them (2 and 8), asserts each block count is 40, finds the tip time as the first
  moment the shake level passes the limit, and throws if any passing test ever passes the limit.

## Real-world trend behind the rule (not narrated)
A free-standing rigid block starts to rock when the ground's horizontal acceleration reaches g x tan(a), where tan(a) = b/h (half-width over
half-height): a wider, shorter block needs a stronger push (Charalampakis, Tsiatas and Tsopelas, arXiv 2106.11741, section 2 and Figure "rocking
initiates" at g tan a). Our rule keeps the trend (limit proportional to width / height) and simplifies: in reality starting to rock is not
the same as falling over (the same paper notes slender columns are more stable than their geometry suggests), there is no factor of 10, and
real buildings are not loose rigid blocks. None of this is claimed in the narration; the video says only "this toy simulation has one rule".

## What is made up
The factor 10, the shake-level scale, the rocking picture, how blocks scatter when a tower lands. Nothing in the video is presented as real
engineering or as a real earthquake. No real place, event or disaster.
