# 02 Claim ledger (Gate A)

## Rule (toy simulation; story.js `pullAt`, `climbs`, `run`)
- Ramp: 10 blocks of track hinged at the foot; its top end rests on a column of N blocks, so the track climbs N blocks in every 10 of its length (sin of the angle = N/10).
- Engine: 20 t (made up). Pull back down the slope = 20 x N/10 x (share of the engine already on the ramp, so the read-out rises as it rolls on).
- Limit: smooth wheels grip 6 t (made up); with the toothed middle rail the wheels cannot slip and the motor's 16 t push (made up) is the limit. It climbs while pull <= limit ("right on the limit" climbs).
- story.js scans each run in time and starts the slip the first moment the pull passes the limit; asserts stop the build if: the ramp is not at 1 / 3 / 4 / 8 / 9 blocks when each test starts; a passing test slips; the passing pulls are not 2 / 6 / 16 t; tests three or five never slip; the failing pulls are not 8 / 18 t; the ramp is not 10 blocks; the column is not 9 blocks.
- Drawn, not part of the rule: the slide back (0.6 s of wheel spin or grinding, then an accelerating slide to the flat), the tilt of the engine over the foot of the ramp (chord between its rear and front on the track), the ramp's lift as each column block slides in.

## Stages
| Stage | Line | Input | Rule result | What the viewer sees |
|---|---|---|---|---|
| Hook | L00 | 9 up, teeth | (answered in test five) | the steep toothed ramp on a column of 9 blue blocks, the engine at its foot; plate "Can a train climb this?"; read-out "Slope 9 in 10" |
| Build | L01 | - | - | 10 orange ramp blocks drop and bounce flat; the blue engine drops on; read-out "Engine 20 t" |
| Rule | L02-L04 | 1 up | 20 x 1/10 = 2 t; grip 6 t | block 1 slides into the column, the ramp lifts; read-out "1 up in 10 = 1/10 of 20 t", then "Smooth wheels grip: max 6 t"; close on the wheels |
| Test 1 | L05-L06 | 1 up, grip 6 | 2 t <= 6: climbs | engine climbs to the top; meter 2 / 6 t green; "It climbs!" + confetti |
| Test 2 | L07-L08 | 3 up, grip 6 | 6 t <= 6: climbs | blocks 2-3 slide in; meter 6 / 6 t yellow; "It climbs!" |
| Test 3 | L09-L10 | 4 up, grip 6 | 8 t > 6: slips | block 4; meter goes red past 6; wheels spin with sparks, slides back to the flat; "Slipped!" |
| Change | L11-L12 | teeth | limit = motor 16 t | gold teeth drop along the middle of the ramp, a gear drops under the engine; read-out "Toothed rail: no slipping", then "Limit: the motor, max 16 t" |
| Test 4 | L13-L14 | 8 up, motor 16 | 16 t <= 16: climbs | blocks 5-8; meter 16 / 16 t yellow; climbs to the top; "It climbs!" |
| Test 5 | L15-L16 | 9 up, motor 16 | 18 t > 16: rolls back | block 9 (the hook's slope); meter red; gear grinds, engine rolls back to the flat; "Too steep!" |
| Payoff | L17-L18 | - | smooth 3, teeth 8, 9 fails | yellow marks at column blocks 3 and 8; block 9 flashes red; read-out "Smooth wheels: 3 in 10 / Teeth: 8 in 10", then "9 in 10: too steep" |

Every number narrated is real in the sim: ten block ramp, twenty tonne engine, one block in every ten / a tenth, six tonnes grip, one block up / two tonnes, three up / six tonnes, four up / eight tonnes, sixteen tonnes motor, eight up / sixteen tonnes, nine up / eighteen tonnes, three and eight blocks, nine too steep.

## Real-world claims
None narrated. L03 and L04 are the toy simulation's rule, introduced as such (L02 "This toy simulation has one rule"). The on-screen disclaimer "Fictional block sim - made-up tonnes" shows the whole video; caption.txt says the same.

| # | Claim | Source (opened) | URL | Accessed | Status |
|---|---|---|---|---|---|
| B1 | On an incline the component of weight along the slope is W sin(angle) (the trend the rule follows: steeper pulls back harder) | Wikipedia, "Inclined plane" | https://en.wikipedia.org/wiki/Inclined_plane | 2027-01-01 | opened: force balance "Fw sin θ" and "sin θ = Rise/Length"; background only, not narrated |
| B2 | A rack railway's cog engages a toothed rail so it does not depend on wheel friction | Wikipedia, "Rack railway" | https://en.wikipedia.org/wiki/Rack_railway | 2027-01-01 | opened: "cog wheels or pinions that mesh with this rack rail"; rack lines climb far steeper than friction-based rail (article: about 10% max for adhesion); background only, not narrated |

Where it simplifies: real wheel grip shrinks as the track tilts (it depends on the weight pressing down) and varies with rail conditions; the sim keeps one fixed grip. Real adhesion and rack railways are far less steep than these slopes; the slopes are fictional (disclaimer). Nothing in the video claims any real railway's numbers.
