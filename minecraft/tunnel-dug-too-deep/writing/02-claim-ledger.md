# 02 Claim ledger (Gate A)

## Rule (toy simulation; story.js `perBlock`, `cracks`, `maxRows`)
- Every row of ground above the tunnel adds 3 t. That load is shared equally by the blocks holding the roof up.
- A block cracks when it carries MORE THAN 10 t.
- Flat roof: 3 roof blocks share it -> rows x 3 / 3 = 1 t per row per block -> holds up to 10 rows, cracks at row 11.
- Ring: 12 ring blocks share it -> rows x 3 / 12 = 0.25 t per row per block -> holds up to 40 rows, cracks at row 41. 40 / 10 = 4 ("four times deeper").
- In story.js the read-out and the collapse both come from the rule: the collapse row is found by scanning `cracks(k, blocks)` row by row, and the collapse starts when that row lands. Asserts stop the build if the flat roof does not crack at 11, the ring not at 41, a passing test (4, 8 / 12, 40) breaks the rule, the narrated tonnes (4, 8, 11, 3, 10) differ from the rule, the ring is not 12 blocks or the roof not 3, or maxRows is not 10 / 40.
- All tonnes are invented (disclaimer on screen the whole video).

## Stages
| Stage | Line | Input | Rule result | What the viewer sees |
|---|---|---|---|---|
| Hook | L00 | 4 rows hang over a cliff | - | rows of ground float over the cliff face; title plate "How deep can a tunnel go?"; read-out "Rows above the tunnel 0" |
| Build | L00-L01 | dig 3 x 3 opening; 3 roof blocks | - | 12 face blocks hop out, 3 pale roof blocks drop in over a dark tunnel; counter "Roof blocks 3 / 3" |
| Rule | L02-L04 | - | 3 t per row, shared; cracks over 10 t | yellow frame on the roof; read-out "Each row adds 3 t to the roof / 3 roof blocks share it", then "A block cracks over 10 t" |
| Test 1 | L05-L06 | 4 rows | 4 x 3 / 3 = 4 t <= 10 holds | four rows drop and bounce; meter 4 / 10; "It holds!" |
| Test 2 | L07-L08 | 8 rows | 8 t <= 10 holds | four more rows; meter 8 / 10; "It holds!" |
| Test 3 | L09-L10 | 12 rows planned | row 11: 11 t > 10 cracks | rows 9, 10 (meter yellow 10), row 11 lands: meter red 11, roof blocks fall in, the column above sinks 3 rows; "Caved in!" |
| Change | L11-L12 | ring of 12 blocks | 12 blocks share the load | collapse rewinds, rows fly away, side and floor rock out, 12 orange ring blocks fly in (counter 12 / 12); yellow frames light round the ring; read-out "Each row adds 3 t / 12 blocks share it" |
| Test 4 | L13 | 12 rows | 12 x 3 / 12 = 3 t holds | twelve rows drop fast; meter 3 / 10; "It holds!" |
| Test 5 | L14-L15 | 40 rows | 40 x 3 / 12 = 10 t, not over 10, holds | rows 13-40 pile into a stepped mountain; meter climbs to 10 / 10 (yellow); "It holds!" low on the ring |
| Final | L16-L17 | row 41 | 10.25 t > 10 cracks | one more row lands on the peak; ring top falls in, sides buckle, the middle column sinks; "Caved in!"; read-out "Deepest it holds: Flat roof 10 rows / Ring 40 rows"; wide shot with the notch on the summit |

Every number narrated is real in the simulation: three roof blocks, three tonnes per row, ten (limit), four rows / four tonnes, eight rows / eight tonnes, twelve rows (planned test three), row eleven / eleven tonnes, ring of twelve, twelve not three, twelve rows / three tonnes each, forty rows, ten tonnes each, one more row, four times deeper (40 / 10).

## Real-world claims
None narrated. "The ring passes the weight around" (L12) is stated as how this toy simulation shares the load (L02 "This toy simulation has one rule"), not as engineering fact.

| # | Claim | Source (opened) | URL | Accessed | Status |
|---|---|---|---|---|---|
| B1 | Arches and tunnel linings carry load in compression around their shape, including through an inverted arch at the base (trend the ring rule follows) | Wikipedia, "Arch" ("A true arch is a load-bearing arch with elements operating under compressive forces"; "at the base of tunnel linings, inverted arches can resist upward pressure from the ground") | https://en.wikipedia.org/wiki/Arch | 2026-12-31 | background only, not narrated |

Where it simplifies: real ground load does not grow row by row without limit (ground arching), real linings fail by bending, crushing or ground movement, and load is not shared equally. The toy rule is one fixed limit per block and an equal split. Only the trend (more blocks carrying the load round the ring means each carries less) is used, and it is presented as the simulation's rule.
