# 02 Claim ledger (Gate A)

## Rule (toy simulation; story.js `PER_BLOCK`, `thickOf`, `failRow`)
- Depth on row r (rows count from 1 at the bottom) = water level - (r - 1). A row holds while depth <= 3 x its thickness (blocks in z). The lowest row past its limit bursts and the dam washes out.
- Thickness is counted from the blocks actually placed; the burst times are found by scanning the water level against the rule; asserts stop the build if a passing test ever fails, if water ever tops the dam, if a burst is not at the bottom row, or if block counts are wrong (32; 72 + 72 + 8).
- "3 rows per block" is invented (disclaimer "Simplified block sim - made-up rule" on screen the whole video).

## Stages
| Stage | Line | Input | Rule result | What the viewer sees |
|---|---|---|---|---|
| Hook | L00 | wall 1 thick, 3 rows; water 2.0 -> 2.7 | holds (<= 3) | water creeping up a thin wall, title plate, meter |
| Build | L01-L02 | 8 wide x 1 thick, 2 rows = 16 blocks | - | blocks drop and bounce, counter 0-16 |
| Rule | L03-L04 | ghost water, two push arrows (deeper longer) | 1 thick holds 3 rows | read-outs "Deeper water pushes harder", "1 block thick holds 3 rows" |
| Test 1 | L05-L06 | 2 rows, fill to 2 | 2 <= 3 holds | "It holds!" |
| Test 2 | L07-L08 | row 3 added, fill to 3 | 3 <= 3 holds (limit) | meter yellow 3/3, "Still holds!" |
| Test 3 | L09-L11 | row 4 added, filling toward 4 | bursts the moment water passes 3 (bottom row) | wall washes out, flood, "Burst!", meter 4/3 red |
| Change | L12-L14 | rows 1-3 two thick, rows 4-6 one thick (72 blocks), fill to 6 | bottom 6 <= 6, row 4 3 <= 3: holds | orange blocks, "Base 2 thick holds 6 rows", "It holds!" |
| Grow | L15-L16 | +72: rows 1-3 three thick, 4-6 two, 7-9 one; fill to 9 | 9<=9, 6<=6, 3<=3 holds | wedge, "Base 3 thick holds 9 rows", "Nine holds!" |
| Payoff | L17-L18 | +8: row 10, filling toward 10 | bursts past 9 at the bottom row (rows 4 and 7 also past) | red row on top, wedge washes out, "Burst!", 10/9 red |

Every count in narration is real in the simulation: eight wide, one thick, two/three rows, three rows per block, six (twice three), nine, base three, ten. "Twice as deep as before" = 6 vs 3. L11 says the water "passed three rows" (the burst comes as the level goes past 3, before 4).

## Real-world claims
| # | Claim | Source (opened) | URL | Accessed | Status |
|---|---|---|---|---|---|
| R1 | Water pushes harder the deeper it goes (liquid pressure grows with depth) - L03 | Wikipedia, "Pressure" (liquid pressure: "The pressure a liquid exerts depends on its depth") | https://en.wikipedia.org/wiki/Pressure | 2026-12-30 | safe |
| R1b | same | NOAA Ocean Service, "How does pressure change with ocean depth?" ("Pressure increases with ocean depth") | https://oceanservice.noaa.gov/facts/pressure.html | 2026-12-30 | safe |
| B1 | Gravity dams are usually built in a triangular shape | Wikipedia, "Gravity dam" | https://en.wikipedia.org/wiki/Gravity_dam | 2026-12-30 | background only, not narrated (L16 "the dam has become a wedge" describes the simulation) |
