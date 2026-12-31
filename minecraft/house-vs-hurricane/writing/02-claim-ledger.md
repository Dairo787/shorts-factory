# 02 Claim ledger (Gate A)

## Rule (toy simulation; story.js `liftOf`, `flies`, `HOLD_PLAIN`, `HOLD_STRAPPED`, `windAt`)
- Lift on each roof block = wind x wind. A roof block flies off once lift > hold. Plain hold 10, strapped hold 30 (3 x 10).
- Largest wind that holds: plain sqrt(10) = 3.16 (wind 3 holds, wind 4 fails); strapped sqrt(30) = 5.48 (wind 5 holds, wind 6 fails).
- In story.js the read-out, arrows and both roof failures come from `windAt(t)` through `liftOf`; each failure time is found by scanning `flies(windAt(t), hold)`; asserts stop the build if the lifts at the narrated words are not 4 / 9 / 16 / 25 / 36, if the outcomes change, if the plain roof breaks before test three, if the strapped roof is over its hold before its break, if the strapped hold is not three times the plain hold, or if the house is not 48 + 25 blocks.
- All wind speeds and hold numbers are invented (disclaimer on screen the whole video).

## Stages
| Stage | Line | Input | Rule result | What the viewer sees |
|---|---|---|---|---|
| Hook | L00 | wind 1 | lift 1 | wind streaks across a fenced yard, trees leaning, walls dropping in, title "A block house vs a hurricane" |
| Build | L01 | 48 wall + 25 roof blocks | - | blocks drop and bounce, counters to 48/48 and 25/25 |
| Rule | L02-L04 | - | lift = wind x wind; flies if > 10 | yellow lift arrows on the roof, read-out card |
| Test 1 | L05 | wind 2 | 4 <= 10 holds | streaks speed up, meter 4 / 10, "Easy!" |
| Test 2 | L06-L07 | wind 3 | 9 <= 10 holds | roof rattles, meter 9 / 10 (green, nearly full), "It holds!" |
| Test 3 | L08 | wind 3 -> 4 | passes 10 at wind 3.16, 16 at wind 4 | meter turns red, arrows red, roof blocks peel off from the windward edge and land in the field, "Roof gone!" |
| Change | L09-L10 | rebuild, 5 straps | hold 30 = 3 x 10 | blocks fly back, five steel straps drop over the roof rows, read-out "10 -> 30 (x3)" |
| Question | L11 | wind 1 -> rising | - | high shot, wind building |
| Test 4 | L12 | wind 5 | 25 <= 30 holds | meter 25 / 30, "Still on!" |
| Test 5 | L13 ("At six, the lift hits thirty-six") | wind 5 -> 6 | passes 30 at wind 5.48, 36 at wind 6 | straps and roof tear away, "Roof gone!" |
| Payoff | L14 | plain fails at 4, strapped at 6 | x3 hold, +2 wind steps | wide shot of the bare walls and scattered roof; read-out "Hold x3 / Last hold: wind 3 -> 5" |

Every narrated number is real in the simulation: forty-eight, twenty-five, ten, two/four, three/nine, one under, four/sixteen, thirty, three times, five/twenty-five, six/thirty-six, two more steps (fail at 4 -> fail at 6; last hold 3 -> 5).
L11 "three times the wind" is a question; the answer (no: wind 6 already fails, not 12) is shown and stated.

## Real-world claims
None narrated. The title word "hurricane" names the scenario; the disclaimer says the wind units are made up.

| # | Claim | Source (opened) | URL | Accessed | Status |
|---|---|---|---|---|---|
| B1 | Wind force on a structure grows with the square of speed (the trend of lift = wind x wind) | Wikipedia, "Dynamic pressure" ("proportional to the air density and square of v") | https://en.wikipedia.org/wiki/Dynamic_pressure | 2026-12-31 | background only, not narrated |
| B2 | Straps/ties at the top of the wall resist roof uplift (the trend of the strap change) | Wikipedia, "Hurricane tie" ("resisting uplift ... at the top of the wall") | https://en.wikipedia.org/wiki/Hurricane_tie | 2026-12-31 | background only, not narrated |

Where it simplifies: see 01-research.md. The squared trend is real; the numbers, units and the block-by-block failure are toy.
