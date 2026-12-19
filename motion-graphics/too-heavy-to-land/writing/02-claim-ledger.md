# Claim ledger (Gate A) - too-heavy-to-land, accessed 2026-12-19

| id | claim (as narrated or shown) | source | status |
|---|---|---|---|
| C1 | A fully loaded 747(-400) weighs more at takeoff than its design landing weight | Boeing D6-58326-1 Rev F, 2.1 and 2.1.1 (MTOW 875,000 lb > MLW 630,000 lb) | verified, primary |
| C2 | Takeoff weight up to 875,000 lb | same, 2.1.1 page 2-2, CF6-80C2B1 heaviest option | verified, primary |
| C3 | Landing limit 630,000 lb | same, paired MLW (optional, note 1) | verified, primary |
| C4 | 245,000 lb must go before landing | computed C2 - C3 | computed |
| C5 | Passengers and cargo stay aboard, so the only thing it can lose is fuel | inference from the MZFW/OEW definitions (2.1): payload and structure stay aboard; usable fuel is what is consumed | inference, safe |
| C6 | Full tanks of fuel (on screen: 360,225 lb, standard tanks) | same, 2.1.1 usable fuel 53,765 US gal / 360,225 lb (columns without the optional 3,300 gal tail tank; with it 382,335 lb) | verified, primary |
| C7 | Almost as heavy as the whole empty plane (394,088 lb on screen) | same, spec OEW 394,088 lb; 360,225 / 394,088 = 91% (97% with the tail tank) | verified + computed |
| C8 | On a long flight the engines burn the difference away | follows from C4/C5 (fuel is what is consumed); D6-58326-1 section 3.2 lists payload/range charts at Mach 0.85 cruise (chart titles read; values not used) | inference, safe |
| C9 | A jet that turns back right after takeoff is still over the limit | follows from C4: the 245,000 lb gap exists at the start of the takeoff run; minutes of flight burn only part of it | inference, safe; no burn rate claimed, so no "far" (dropped in round 3) |
| C10 | A 747(-400) can dump (jettison) fuel in flight | Boeing In-Flight Fuel Jettison Capability table, 11/4/2014 | verified, primary |
| C11 | Its dump system must shed enough to climb out of a missed landing within 15 minutes | 14 CFR 25.1001(b): a required jettison system must jettison enough fuel within 15 minutes to meet the climb requirements of 25.119 (balked landing climb) and 25.121(d) (approach climb). Not: down to landing weight | verified, primary; picture must not show the weight reaching the landing limit at 15 min |

Removed after review round 1: "fuel dump valves" on the wings (not in any source; picture draws a generic stream from the wing, labelled "fuel dump"), "57,000 gallons, over 380,000 pounds" (tail-tank qualifier), "has to lose" (overweight emergency landings exist).

Picture-only values: the weight-over-time line in S06/S07 is an illustrative shape (labelled "example flight"), not flight data.

Picture note (L10, round 3): the fuel stream is drawn as a schematic from behind each wing, labelled only "fuel dump". It does not claim where the jettison outlet sits.
