# 02 Claim ledger (Gate A)

## Rule (toy simulation; story.js `footprint`, `inside`, `stands`)
- Blocks never break (no load limit at all).
- The tower's centre of weight is straight above the middle of its base (x 0, z 0; the tower is symmetric).
- The tower stands while that point is strictly inside the support area: the convex hull of the footprints of the pillars still in their slots. A pillar leaves its slot once it has slid one block out.
- Pillars: 3 x 3 grid at x, z in {-2, 0, 2}, each 3 countable blocks (27 blocks). Tower: 14 floors of 5 x 5 on top.
- In story.js the tip moment is found by scanning time and testing `stands()` on the pillars in place; the fall starts then. Asserts stop the build if: the tower never tips; it tips before the middle row's centre pillar leaves; any test stage shows a different pillar count from the narration (8, 5, 1, 6, 3); the rule is broken during any passing test; the centre pillar alone would not hold it; the left row alone would hold it; there are not nine pillars.
- After the tip the tower rotates about the support area's right edge (x -1.5, top of the pillars) and then about its ground corner until it lies on its side (drawn motion, not part of the rule).

## Stages
| Stage | Line | Input (pillars in place) | Rule result | What the viewer sees |
|---|---|---|---|---|
| Hook | L00 | 9 | stands | finished tower on orange pillars, a corner pillar starts sliding out; title "Pull the pillars. When does it fall?"; map 9 |
| Build | L01 | - | - | 27 pillar blocks drop and bounce, 14 floors drop on; counters 27/27, 14/14 |
| Rule | L02-L04 | 9 | centre inside | close under the tower: yellow support area on the ground, red line and dot under the centre; read-out "Red dot over the yellow area = it stands" |
| Test 1 | L05-L06 | 8 (corner x2 z2 out) | inside | pillar slides out, topples; map 8/9, "Centre: over"; "It holds!" |
| Test 2 | L07-L08 | 5 (all corners out) | inside | three more corners slide out; map 5/9; "It holds!" |
| Test 3 | L09-L10 | 1 (centre only) | inside (centre square contains the centre) | four edge pillars slide out; whole tower on one pillar; "Still up!" |
| Reset | L11 | 9 | inside | the eight drop back in |
| Test 4 | L12-L13 | 6 (right row out) | inside (centre over the middle row) | right row slides out; map 6/9; "It holds!" |
| Test 5 | L14-L15 | 3 (left row only) | outside: the area ends at x -1.5, the centre is at 0 | middle row slides out (outer two, then the centre); the tower tips right and lands on its side; "It fell!" |
| Payoff | L16-L17 | - | 1 centred pillar held; 3 at the edge did not | three pillars standing beside the fallen tower; map 3/9 "Centre: outside" |

Every number narrated is real in the sim: nine pillars, fourteen floors, one corner / eight left, four corners / five left, four around the middle / one left, all nine back, right row / six left, middle row / three left, one pillar vs three.

## Real-world claims
None narrated. "The tower stands while its centre of weight is over the pillars that are left" (L04) is the toy sim's rule, introduced as such (L02 "This toy simulation has one rule").

| # | Claim | Source (opened) | URL | Accessed | Status |
|---|---|---|---|---|---|
| B1 | A resting object is statically stable only if its centre of mass lies over its support polygon (the convex hull of its footprint); necessary, not sufficient | Wikipedia, "Support polygon" | https://en.wikipedia.org/wiki/Support_polygon | 2027-01-01 | background only, not narrated |

Where it simplifies: real pillars and floors have load limits (one pillar could not carry a real tower), and real failures are rarely a clean rigid tip. The sim keeps only balance, and says so on screen ("Simplified block sim - blocks never break") and in L03.
