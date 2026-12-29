# 02 Claim ledger (Gate A)

## Rule (toy simulation; story.js `lift`, `floats`, `draftOf`)
- Lift of the hull = length x width x height of the hull (blocks of space) x 1 t. Hull 12 x 5 x 2 = 120 t; with one more wall row 12 x 5 x 3 = 180 t.
- The boat floats while weight <= lift; draft = weight / 60 (12 x 5 footprint). At weight = lift the rim is level with the water. Weight > lift: it sinks.
- Hull block = 0.5 t (90 blocks = 45 t; 120 blocks = 60 t). Car = 1 t. All invented (disclaimer on screen the whole video).

## Stages
| Stage | Line | Input | Rule result | What the viewer sees |
|---|---|---|---|---|
| Build | L01 | 12 x 5 floor (60) + 1 ring of wall (30) = 90 blocks (asserted) | lift 120 t | blocks drop and bounce; counter 0-90 |
| Rule | L02-L04 | 12x5x2 space; hull 45 t; car 1 t | lift 120 t | yellow box fills the hull space; read-out "1 block of space = 1 t lift", "12 x 5 x 2 = 120 t lift", "Hull 90 x 0.5 = 45 t, Car = 1 t" |
| Test 1 | L05-L06 | 50 cars | 95 <= 120: floats | cars fly from the quay, hull sinks lower; "It floats!" (asserted 50 aboard) |
| Test 2 | L07-L08 | 75 cars | 120 = 120: floats, rim level with water | rim at the waterline; "Still up!" (asserted exactly 120 t, 75 aboard) |
| Test 3 | L09-L10 | 25 more land together = 100 | 145 > 120: sinks (time computed by scanning the rule) | water splashes over the rim, boat goes under; "Sunk!" |
| Change | L11-L13 | rewind; +30 blocks (1 ring, asserted 30) | hull 60 t (+15), lift 180 t (+60) | "Rewind" label, blue blocks drop on as a new wall row; yellow box on the new row; read-outs 45->60 t, 120->180 t |
| Test 4 | L14-L15 | 100 cars | 160 <= 180: floats, 20 t under | "It floats!" (asserted 160 t, 100 aboard; throws if run 2 ever exceeds lift) |
| Test 5 | L16 | 120 cars | 180 = 180: floats, rim at water | "Full! Floats!" (asserted 180 t, 120 aboard) |
| Payoff | L17 | 120 vs 75 | 45 more cars | read-out "Cars carried 75 -> 120" |

Every count in title and narration is real in the simulation: ninety, twelve/five/two, forty-five tonnes, fifty, seventy-five, one hundred, thirty, fifteen, sixty, twenty, forty-five more.

## Real-world claims
None narrated, captioned or labelled.

| # | Claim | Source (opened) | URL | Accessed | Status |
|---|---|---|---|---|---|
| B1 | Buoyant force equals the weight of fluid displaced (Archimedes) | Wikipedia, "Archimedes' principle" | https://en.wikipedia.org/wiki/Archimedes%27_principle | 2026-12-29 | background only, not narrated |
