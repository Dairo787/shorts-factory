# Draft - too-heavy-to-land

## Beat outline (tool per beat)
- L01 jet beside a weight gauge; fill rises past a bare dashed line; on "land" the line gets its "landing limit" tag and the part above turns coral (gauge) [C1]
- L02 the coral part bracketed: "extra weight?" (diagram) [C1]
- L03-L04 two bars: takeoff 875,000 lb, landing limit 630,000 lb, counting (bars) [C2, C3]
- L05 the top of the takeoff bar above the limit turns coral, counter 245,000 lb (counter) [C4]
- L06 the coral block turns cyan and fills with fuel drops, tag "fuel" (diagram) [C5]
- L07 full-fuel bar 360,225 lb rises next to the empty-plane bar 394,088 lb (bars) [C6, C7]
- L08 weight-over-time line falls under the dashed landing limit over an example flight (graph, labelled "example flight") [C8]
- L09 same graph cut short just after takeoff; turn-back curve; coral arrow from the line down to the limit, tag "still over" (graph) [C9]
- L10 top view of the jet; fuel streams from the wings, tag "fuel dump" (diagram) [C10]
- L11 a clock sweeps once while it dumps; readout counts to 15 min on "15"; "14 CFR 25.1001" under it; no weight shown reaching the limit (counter) [C11]

## Narration (round 3, after review round 2)
L01 A fully loaded seven forty-seven weighs more than it's built to land with. [C1]
L02 So where does all that extra weight go? [C1]
L03 At takeoff, it can weigh up to 875,000 pounds. [C2]
L04 Its landing limit is 630,000 pounds. [C3]
L05 That's 245,000 pounds over the limit. [C4]
L06 Passengers and cargo stay aboard, so the only thing it can lose is fuel. [C5]
L07 Full tanks of fuel weigh almost as much as the empty plane. [C6, C7]
L08 On a long flight, the engines burn the difference away. [C8]
L09 But a jet that turns back right after takeoff is still over the limit. [C9]
L10 So a seven forty-seven can dump fuel in flight. [C10]
L11 Its dump system must shed enough to climb out of a missed landing within 15 minutes. [C11]

Changes from round 2: L05 trimmed to "That's 245,000 pounds over the limit." (-6 words); "The" cut from L06; "whole" cut from L07; L09 says "over the limit" (the unquantified "far" dropped, since no burn rate supports it). Runtime now inside 45 s, so no reason sentence is needed.

### Round 2 narration (superseded)
L01 A fully loaded seven forty-seven weighs more than it's built to land with. [C1]
L02 So where does all that extra weight go? [C1]
L03 At takeoff, it can weigh up to 875,000 pounds. [C2]
L04 Its landing limit is 630,000 pounds. [C3]
L05 That's 245,000 pounds over the limit before it even leaves the ground. [C4]
L06 The passengers and cargo stay aboard, so the only thing it can lose is fuel. [C5]
L07 Full tanks of fuel weigh almost as much as the whole empty plane. [C6, C7]
L08 On a long flight, the engines burn the difference away. [C8]
L09 But a jet that turns back right after takeoff is still far over. [C9]
L10 So a seven forty-seven can dump fuel in flight. [C10]
L11 Its dump system must shed enough to climb out of a missed landing within 15 minutes. [C11]

Changes from round 1: "Boeing" dropped (L01); "has to lose in the air" replaced (L05); L06 scoped to passengers and cargo; L07/L08 merged into one line with no spoken fuel number (on screen only); "simply" cut; "fuel dump valves" on the wings replaced by what the source says (L10); L11 says what the fuel is for and ends on "15 minutes".

## Read-aloud checklist (narration.md section 9): done, round 3
- 11 lines, one sentence each, 6 to 16 words (13 8 9 6 6 14 12 10 14 9 16); no three lines in a row within two words of each other (9 6 6: 9 to 6 is 3; 12 10 14: 10 to 14 is 4).
- 117 written words, about 126 spoken (the three six-figure numbers read in full); 4 spoken numbers (875,000; 630,000; 245,000; 15), one per line.
- No filler, no "this/here" that needs the picture, no greeting, summary or call to action; the last line ends on the reveal.
- Stand-in (agents/narrate.py estimate, 2.93 words/s with each figure as one word): 41.2 s; build length 41.8 s. With the numbers read in full, about 43 to 45 s for Mark (his pace is not measured yet). If Mark's real take runs past 45 s, cut L08's "On a long flight,".

### Round 2 checklist (superseded)
- 11 lines, one sentence each, 6 to 16 words (13 8 9 6 12 15 13 10 13 9 16); no three lines in a row within two words of each other.
- 124 words; 4 spoken numbers (875,000; 630,000; 245,000; 15), one per line.
- No filler, no "this/here" that needs the picture, no greeting, summary or call to action; the last line ends on the reveal.
- Read aloud at about 2.7 words a second: about 46 s plus a 0.4 s pause (the stand-in measures it below). If Mark's real take runs past 48 s, cut L08's "On a long flight,".
