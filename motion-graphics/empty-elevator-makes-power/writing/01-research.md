# 01 Research: empty-elevator-makes-power

Topic id: motion-graphics-0012. Queue title "Why An Elevator Needs Counterweights Almost Its Own Weight" (an earlier run today returned it unused after three blocked review rounds; this is a fresh attempt with a different angle).

## Topic check
The single surprising true thing: in a traction elevator the counterweight is heavier than the empty car (car weight plus 40 to 50% of the rated load), so the motor only ever works against the difference, and when an empty car rides up the heavier counterweight is falling: with a regenerative drive the motor works as a generator and sends electricity back into the building. It can be shown entirely with a pulley diagram (car, ropes, wheel, weight stack), a balance readout, a line graph of the imbalance against passengers, bars for 2,000 vs 500 kg, and a power arrow back to the building. It can be sourced from a regulator (Technical Safety BC), state code (California Title 8), a manufacturer's training page and drive cut sheet (TK Elevator), ASME, a lift-standard paper (Barney, CIBSE Lift Symposium) and a counterweight patent. We are not retelling another creator's video: the angle (empty car is the light side; it ends on electricity) and the beat order are ours.

Correction to the queue title: the counterweight is not "almost its own weight"; it is more than the car's own weight (car plus 40-50% of the rated load).

The 1,000 kg car and the exact 50% are example values (said as "for example" and "up to half"). The 1,000 kg rated load = 13 people is the EN 81-20 rating rule (Q / 75, rounded down).

## Sources opened (2026-12-27)
1. Technical Safety BC, Incident Summary II-1892563-2025 (#57220), April 2025 (tier 2, regulator). Background section: counterweight "typically weighs about the same as the cab plus 40-50% of its maximum load. This reduces the energy needed to move the elevator, since the motor only needs to overcome the difference in weight and friction." Also: car and counterweight connected by ropes over a drive sheave; counterweight goes the opposite way. Read from the PDF text (pdftotext), direct.
2. California Code of Regulations, Title 8, §1604.15(b) (tier 1, code): "The weight of the counterweight shall be not more than the total weight of the car plus 50% of the rated load." Read via summary tool (exact quote returned).
3. California Code of Regulations, Title 8, §3032 (tier 1): counterweight weight sections mounted in metal frames, tie rods through all sections; cast metal or steel subweights. Via summary tool.
4. TK Elevator, Classroom on Demand, "Counterweights" (tier 2-3, manufacturer training page): counterweight weight = cab structural weight plus 40 to 50% of rated load; travels opposite to the cab; reduces the effort of the lifting machine. Via summary tool.
5. TK Elevator, TAC32T Regenerative Drive cut sheet (manufacturer documentation, tier 2-3): "if the elevator car is empty, the counterweight weighs more than the car. This means traveling up requires less energy... the regenerative drive captures energy from the car traveling up and feeds it into the power grid." Also: drive "turns the elevator motor into a generator"; otherwise energy "lost as heat". Read from PDF text, direct.
6. ASME, "Energy Efficient Elevator Technologies" (tier 2, engineering society): "When a cab goes up with a light load and down with a heavy load, the system generates more power than it uses." Regenerative drives recycle energy rather than wasting it as heat. Via summary tool.
7. G. Barney, "Rated Load and Maximum Available Car Area: A Proposal to Revise EN81-20, Table 6", 13th Symposium on Lift & Escalator Technologies (tier 2-3): Pmax = Q/75 rounded down (EN 81-20 5.4.2.3.1a); Table 2: 1000 kg -> 13 passengers. Read from PDF text, direct.
8. US Patent 7,219,771 B2 (tier 1 for its own text): "In most cases... the elevator counterweight is formed from a metal frame in which metal plates are inserted and fixed." Via summary tool.

Could not open: Otis ReGen drive PDF (404); Elevator World articles (403). Not cited.

## Conflicts
- 40% vs 50%: sources give 40-50% (TSBC, TK); code maximum 50% (California). Narrated as "up to half that load"; the example uses 50%.

## Sensitive points
None (no injuries narrated, no safety advice). Not every elevator has a regenerative drive: narrated as "with a regenerative drive".

## Derived numbers (type D, example)
Car 1,000 kg (example). Rated load 1,000 kg = 13 people (Q/75 = 13.3, rounded down). Counterweight = 1,000 + 50% x 1,000 = 1,500 kg. Empty: 1,500 - 1,000 = 500 kg on the weights' side. Half load (500 kg): 1,500 vs 1,500, balanced. Full: 2,000 - 1,500 = 500 kg on the car side. No counterweight, full car: 2,000 kg. So the weight difference is never more than 500 kg (friction and acceleration ignored; the motor also overcomes friction, TSBC).
