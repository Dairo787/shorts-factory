# 02 Claim ledger: empty-elevator-makes-power

| ID | Claim | Type | Sources | Evidence | Uncertainty | Safe to narrate | Used in |
|---|---|---|---|---|---|---|---|
| C01 | A traction elevator's car and its counterweight hang on ropes over a wheel (sheave) at the top; the counterweight moves opposite to the car | F | TSBC, TK-CW | TSBC: car and counterweight connected by cables over a drive sheave; counterweight goes opposite. TK: travels opposite the cab | Low | Yes | L03, picture |
| C02 | The counterweight is a stack of metal weights in a frame | F | CA-3032, US7219771 | Code: weight sections in metal frames, cast metal or steel subweights, tie rods. Patent: metal frame with metal plates in most cases | Low | Yes: "stack of weights" | L01, picture |
| C03 | The counterweight is sized to the car's weight plus 40-50% of the rated load (not more than car plus 50% under California code) | F | TSBC, TK-CW, CA-1604 | All three agree; code sets 50% as maximum | Low | Yes with wording: "the car plus up to half that load" | L06 |
| C04 | So an empty car is lighter than its counterweight | F/D | TK-Drive, from C03 | TK cut sheet: "if the elevator car is empty, the counterweight weighs more than the car" | Low | Yes | L01, L08 |
| C05 | The motor only has to overcome the difference in weight (plus friction) | F | TSBC, TK-CW | TSBC: "motor only needs to overcome the difference in weight and friction"; TK: reduces the effort of the lifting machine | Low | Yes: "the motor only fights the difference" | L12 |
| C06 | A car rated for 1,000 kg is rated for 13 people (75 kg each, rounded down) | F | Barney (EN 81-20 5.4.2.3.1a, Table 6) | Pmax = Q/75 rounded down; table: 1000 kg -> 13 | Low | Yes, as an on-screen label only ("13 people"); not narrated | label in L05 scene |
| C06b | Example rated load 1,000 kg | A | none (example; 1,000 kg is a standard rated load in EN 81-20 Table 6 per Barney) | Chosen round value | n/a | Yes, within the spoken example | L05 |
| C07 | Example car weight 1,000 kg | A | none (example) | Chosen round value | n/a | Yes, said as "for example"; sources.txt says example | L04 |
| C08 | Example counterweight 1,500 kg (1,000 + 50% of 1,000) | D | C03, C07 | Arithmetic | n/a (example) | Yes: "for this example" | L07 |
| C09 | Empty: the weights' side is 500 kg heavier | D | C08 - C07 | 1,500 - 1,000 | n/a | Yes (example continues) | L08 |
| C10 | At about half load the two sides balance | D | C03, C08 | 1,000 + 500 = 1,500 | n/a | Yes: "about half" | L09 |
| C11 | At its full rated load (1,000 kg) the car side is 500 kg heavier (corrected round 1: 13 people x 75 kg = 975 kg, so the 500 is tied to the full rated load, not to 13 people) | D | C06b, C08 | 1,000 + 1,000 - 1,500 | n/a | Yes: "Fill it to its limit" | L10 |
| C12 | Without a counterweight the motor would lift the full 2,000 kg | D | C06b, C07 | 1,000 + 1,000 | Low (ignores friction) | Yes | L11 |
| C13 | With it, the difference is never more than 500 kg in this example | D | C09-C11 | Max of the two ends (empty and full rated load) | Low | Yes: "In this example ... at most 500 kilograms" | L12 |
| C14 | When a light car rises, the heavier counterweight is going down | F | TK-Drive, C01 | TK: empty car, counterweight heavier, travelling up requires less energy | Low | Yes | L13 |
| C15 | The drive then works the motor as a generator, braking the motion | F | TK-Drive, ASME | TK: drive "turns the elevator motor into a generator"; electrical braking captured. ASME: light load up generates more power than it uses | Low | Yes | L14 (brake), L15 (generator) |
| C16 | With a regenerative drive, that energy goes back into the building as electricity (without one it is lost as heat) | F | TK-Drive, ASME | TK: captures energy from the car travelling up and feeds it into the building's power grid; ASME: recycle rather than waste as heat | Low (not all elevators have such drives) | Yes with wording: "With a regenerative drive" | L15 |

Sources (all opened 2026-12-27):
- TSBC: Technical Safety BC, Incident Summary II-1892563-2025 (#57220): https://files.technicalsafetybc.ca/v3/assets/bltdec2ded849740f4d/blt94c434ef41cdae9f/696031401a7f2400085bc855/II-1892563-2025_(_57220).pdf (tier 2; read directly)
- CA-1604: California Code of Regulations, Title 8, §1604.15: https://dir.ca.gov/Title8/1604_15.html (tier 1; summary tool, exact quote)
- CA-3032: California Code of Regulations, Title 8, §3032: https://www.dir.ca.gov/Title8/3032.html (tier 1; summary tool)
- TK-CW: TK Elevator, Classroom on Demand, Counterweights: https://tkelevator.com/us-en/tools/classroom-on-demand/counterweights.html (tier 2-3; summary tool)
- TK-Drive: TK Elevator, TAC32T Regenerative Drive cut sheet: https://www.tkelevator.com/media/usa_canada/downloads_1/tac32t_regenerative_drive_cutsheet.pdf (tier 2-3; read directly)
- ASME: Energy Efficient Elevator Technologies: https://www.asme.org/engineering-topics/articles/elevators/energy-efficient-elevator-technologies (tier 2; summary tool)
- Barney: Rated Load and Maximum Available Car Area, A Proposal to Revise EN81-20 Table 6: https://liftescalatorlibrary.org/paper_indexing/papers/00000492.pdf (tier 2-3; read directly)
- US7219771: Elevator counter weight, Google Patents: https://patents.google.com/patent/US7219771 (tier 1 for its own text; summary tool)

Could not be opened: Otis ReGen drive PDF (404), Elevator World articles (403).
Independence: TSBC (regulator), California code and TK (manufacturer) are independent bodies; the regeneration claim rests on TK (manufacturer) and ASME (engineering society).
Not narrated: energy-saving percentages (manufacturer marketing only).
