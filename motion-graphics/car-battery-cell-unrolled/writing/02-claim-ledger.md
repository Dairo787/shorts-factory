# 02 Claim ledger: car-battery-cell-unrolled

| ID | Claim | Type | Sources | Evidence | Uncertainty | Safe to narrate | Used in |
|---|---|---|---|---|---|---|---|
| C01 | A cylindrical battery cell from a car is 46 mm wide (and 80 mm tall) | F | Ank (1), De Santis (1) | Ank: outer diameter 46 mm, height 80 mm, cells from a 2022 Model Y. De Santis: 46 mm diameter, 80 mm height, used in the Model Y | Low | Yes: "A car battery cell 46 millimetres wide". 80 mm shown as a label on the can | L01, label S01/S08 |
| C02 | Inside, it is a tight spiral (wound layers) | F | Ank, Baazouzi, De Santis | Ank: an electrode winding of cathode, anode and two separators, no mandrel. Baazouzi: jelly roll is a wound composite. De Santis: wound electrode-separator structure | Low | Yes | L01, L02 |
| C03 | It is one long strip of four layers wound together: two electrode sheets and two separator films | F | Ank, Baazouzi | Ank: double-sided coated cathode and anode, two separators. Baazouzi: "a cathode, an anode, and two separators" | Low | Yes | L03 |
| C04 | One sheet (the anode) is coated with graphite on both sides | F | Ank | Ank: double-sided, homogeneously coated anode; flake graphite; pure graphite without silicon | Low | Yes | L04 |
| C05 | The other sheet (the cathode) carries a metal oxide rich in nickel | F | Ank, De Santis | Ank: NMC811 cathode (nickel manganese cobalt oxide, 8 parts nickel to 1 each of the others). De Santis: NMC811 for the 4680 | Low | Yes: "a metal oxide rich in nickel" (no formula) | L05 |
| C06 | Two thin plastic films run between the sheets to keep them apart | F | Ank, UL, Celgard | Ank: two separators. UL: separator is a porous polymeric film that separates the electrodes. Celgard: keeps anode and cathode from contact | Low ("thin": Baazouzi measured 11 µm in another cell; not narrated as a number) | Yes | L06 |
| C07 | If the sheets touched, the cell could short-circuit inside | F | Celgard, Darcy & Keyser | Celgard: contact between electrodes lets electrons pass directly, which may cause a short circuit. NASA/NREL: a breach made in the separator gives a hard internal short | Low with "could" | Yes with "could" | L07 |
| C08 | Lithium ions still pass through the films (they are porous) | F | UL, Celgard | UL: porous film enabling the exchange of lithium ions. Celgard: microporous separator | Low | Yes: "tiny pores" | L08 |
| C09 | The graphite sheet is the thickest, about a quarter of a millimetre | F | Baazouzi | 4680 anode about 258 µm, cathode 170 µm (mean of 10 measurements). Separators thinner (no figure for this cell, 11 µm in a 21700) | Medium: one primary source; Ank's thickness plot not readable | Yes: "about a quarter of a millimetre"; counter shows 0.25 mm | L09 |
| C10 | Double the width of a roll and the strip inside grows about four times longer | F/D | Baazouzi | "An increase in the jelly roll diameter by a factor of n leads to an increase in electrode length by a factor of n2", checked from 20 to 200 mm | Low (geometry; same layer thickness assumed) | Yes: "about four times longer" | L10 |
| C11 | Unrolled, the graphite sheet in this cell is about 3.4 metres long | F | Ank, Baazouzi | Ank: anode 3403 mm. Baazouzi: anode 3370 mm (own unwinding) | Low: two independent teardowns, both round to 3.4 | Yes: "about 3.4 metres" | L11 |
| C12 | That is more than 40 times the can's height | D | C01, C11 | 3403 / 80 = 42.5; 3370 / 80 = 42.1 | Low | Yes: "more than 40 times" | L12 |
| C13 | The separator in this cell is 10 µm | F | Neowin (lead only) | Secondary, AI-assisted summary; supplement not opened | High | No | not used |
| C14 | The cell holds nearly twice as many windings as conventional cells | F | De Santis | Stated in text | Low | Yes, but not needed | not used |

## Sources (all opened 2026-12-25)
- Ank et al. 2023, J. Electrochem. Soc. 170 120536 (tier 1): https://iopscience.iop.org/article/10.1149/1945-7111/ad14d0
- Baazouzi et al. 2023, Batteries 9(6) 309 (tier 1): https://www.mdpi.com/2313-0105/9/6/309/html
- De Santis et al. 2026, Cell Reports Physical Science 7 103162 (tier 1): https://cris.unibo.it/retrieve/2c64b0d0-7355-4919-a98c-09d67ca1fca9/PIIS2666386426000688.pdf
- Celgard LLC, US 11239532 B2 (tier 1): https://patents.google.com/patent/US11239532B2/en
- UL Research Institutes, What Are Lithium-Ion Batteries? (tier 2): https://ul.org/library/what-lithium-ion-battery-factsheet
- Darcy and Keyser, NASA JSC / NREL, On-Demand Cell Internal Short Circuit Device (tier 2): https://ntrs.nasa.gov/api/citations/20140006526/downloads/20140006526.pdf

Could not be opened: see 01-research.md. Reading method: Ank, Baazouzi, Celgard and UL were read through a fetch tool that quotes the page text back; De Santis and Darcy and Keyser were read as raw PDF text. Independence: Ank (TUM, Munich) and Baazouzi (University of Stuttgart) each opened and unwound their own cells; their lengths differ slightly, which is consistent with separate measurements.

Picture-only values (labels, not narrated): "80 mm" (C01), "graphite", "nickel oxide", "separator" layer tags (C03-C06), "0.25 mm" (C09), "x2" and "x4" (C10), "3.4 m" (C11), "x40" (C12). The spiral, layer thicknesses in the exploded view and the number of drawn turns are schematic, not to scale.
