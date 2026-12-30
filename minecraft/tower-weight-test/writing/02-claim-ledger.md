# 02 Claim ledger (Gate A)

## Rule (toy simulation; story.js `bottomLoad`, `cracks`, `maxCrateLoad`)
- A block cracks when MORE THAN 20 t press down on it. Each block weighs 1 t, each crate 5 t.
- Weight on the bottom block = (tower height - 1) x 1 t + crates x 5 t.
- Heaviest crate load that holds = 20 - (height - 1): 11 t at 10 tall, 17 t at 4 tall (difference 6 = the six blocks removed).
- In story.js the read-out and the crack both come from `load(t)`, which uses `bottomLoad`; the crack time is found by scanning `load(t)` against the rule after the third crate lands; asserts stop the build if the rule does not give 14 / 19 / 24 / 18, if a passing test ever exceeds 20, if the tower is not 10 blocks, if it is not 4 tall when L14 starts, or if six fewer blocks do not give six more tonnes.
- All tonnes are invented (disclaimer on screen the whole video).

## Stages
| Stage | Line | Input | Rule result | What the viewer sees |
|---|---|---|---|---|
| Hook | L00 | three crates hang over the pad | - | crates swaying on a rope, tower blocks start dropping in, title plate "10 blocks vs 3 crates" |
| Build | L01 | 10 blocks, one column | - | blocks drop and bounce, counter to 10/10 |
| Rule | L02-L03 | - | cracks over 20 t | yellow frame on the bottom block, read-out "A block cracks over 20 t" |
| Own weight | L04 | 9 blocks above x 1 t | bottom carries 9 t | the nine blocks above light up one by one, meter 0 -> 9 / 20 |
| Test 1 | L05-L06 | 1 crate | 9 + 5 = 14 <= 20 holds | crate lowered, meter 14, "It holds!" |
| Test 2 | L07-L09 | 2 crates | 9 + 10 = 19 <= 20 holds | second crate, meter yellow 19, "Still holds!" |
| Test 3 | L10-L11 | 3 crates | 9 + 15 = 24 > 20 cracks | third crate lands, meter red, bottom block cracks and bursts, tower drops and topples, "Cracked!" |
| Change | L12-L14 | rewind; top six blocks removed | bottom carries 3 t | the fall rewinds, six blocks fly to a pile beside the tower, counter 10 -> 4, three blocks light, meter 3 / 20 |
| Test 4 | L15-L16 | same 3 crates on 4 tall | 3 + 15 = 18 <= 20 holds | the three crates lowered together, meter 18, "It holds!" with confetti |
| Payoff | L17 | max load 11 t vs 17 t | +6 t | wide shot of the short tower with crates and the pile of six; read-out "10 tall: 11 t  4 tall: 17 t" |

Every number narrated is real in the simulation: ten blocks, twenty tonnes, one tonne, nine, five-tonne crate, fourteen, ten tonnes (two crates), nineteen, one tonne under, fifteen (three crates), twenty-four, six blocks, three, fifteen, eighteen, six fewer, six more.

## Real-world claims
None narrated. Nothing in the narration, captions or read-outs claims a real-world number.

| # | Claim | Source (opened) | URL | Accessed | Status |
|---|---|---|---|---|---|
| B1 | The base of a load-bearing structure carries the weight above it (trend the rule follows) | Wikipedia, "Load-bearing wall" ("holds the weight of the elements above it, by conducting its weight to a foundation"; lower floors of skyscrapers "must be extremely strong") | https://en.wikipedia.org/wiki/Load-bearing_wall | 2026-12-30 | background only, not narrated |

Where it simplifies: real failure depends on material stress, shape, buckling and tipping; the toy rule is one fixed tonne limit per block. A real lighter, shorter column does carry less of its own weight at the base, which is the only trend the payoff relies on, and it is presented as the simulation's rule, not as engineering fact.
