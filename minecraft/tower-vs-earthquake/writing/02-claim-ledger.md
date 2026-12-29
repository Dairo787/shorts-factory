# 02 Claim ledger (Gate A)

## Rule and stages (toy simulation: every outcome comes from limit = 10 x width / height)

| Stage | Line | Input | Rule result | What the viewer sees |
|---|---|---|---|---|
| Build | L01 | 2 wide, 10 tall, 2 deep = 40 blocks | (asserted 40) | blocks drop in, counter 40 / 40 |
| Rule | L03-L04 | w 2, h 10 | limit 10 x 2 / 10 = 2 | yellow width and height bars, read-out "10 x 2 wide / 10 tall = level 2" |
| Test 1 | L05-L06 | level 1 | 1 <= 2: holds | small rocking, "It holds!" |
| Test 2 | L07-L08 | level 2 | 2 <= 2 (on the limit): holds | strong rocking, meter yellow, "Still up!" |
| Test 3 | L09-L10 | level ramps to 3 | passes 2 -> tips (time computed) | tower tips over, "Toppled!" |
| Change | L11-L12 | same 40 blocks: 4 wide, 5 tall, 2 deep | limit 10 x 4 / 5 = 8 (4x) | blocks fly into the new shape, read-out "= level 8" |
| Test 4 | L13-L14 | level 3 | 3 <= 8: holds | barely rocks, "It holds!" |
| Test 5 | L15-L16 | level 8 | 8 <= 8 (on the limit): holds | strong rocking, "It holds!", ground stops |
| Test 6 | L17-L18 | level ramps to 9 | passes 8 -> tips (time computed) | tower tips, rubble, "Toppled!" |

Counts named in narration and title: forty blocks (asserted), ten tall / two wide (built), level two / eight (computed and asserted),
"four times higher" (8 / 2), "twice as wide" (4 vs 2), "half as tall" (5 vs 10). All true in the simulation.

## Real-world claims
None narrated, captioned or labelled. The background trend (research note, not on screen):

| # | Claim | Source (opened) | URL | Accessed | Status |
|---|---|---|---|---|---|
| B1 | A rigid block starts rocking when ground acceleration reaches g tan(a), a = arctan(b/h): wider/shorter needs more | Charalampakis, Tsiatas, Tsopelas, "Rocking of rigid blocks: Analytical solution and exact energy-based overturning criteria" (PDF text extracted) | https://arxiv.org/abs/2106.11741 | 2026-12-29 | background only, not narrated |

Simplifications (said on screen by the disclaimer): made-up shake levels; rocking start treated as falling; factor 10 invented.
