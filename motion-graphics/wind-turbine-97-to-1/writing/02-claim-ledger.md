# 02 Claim ledger: wind-turbine-97-to-1

| ID | Claim | Type | Sources | Evidence | Uncertainty | Safe to narrate | Used in |
|---|---|---|---|---|---|---|---|
| C01 | A large (5 MW) wind turbine at full power turns its blades about 12 times a minute | F | NREL TP-500-38060 (T1) | Table 1-1 and 5-1: rated rotor speed 12.1 rpm, same as the REpower 5M machine; rating 5 MW | Low | Yes, "only 12 times a minute", "at full power"; label "5 MW" | L01, label |
| C02 | The rotor has three blades | F | NREL (T1), DOE (T2) | "Upwind, 3 Blades"; DOE: most turbines have three blades | Low | Yes | picture only (word "three" cut in round 2) |
| C03 | The generator it drives has to spin far faster than the blades | F | NREL (T1), DOE (T2) | NREL: rated generator speed 1173.7 rpm vs rotor 12.1; DOE: gears "speed up the rotation"; geared generators need far higher rpm than blade speed | Low | Yes, "far faster" | L02 |
| C04 | The blades sweep a circle 126 metres across | F | NREL (T1) | Table 1-1: rotor diameter 126 m (REpower 5M rotor radius about 63 m) | Low | Yes, "126 metres across" | L03 |
| C05 | At full power the tips move at about 290 km/h | F + D | NREL (T1); arithmetic | Rated tip speed 80 m/s; 80 x 3.6 = 288 km/h; check 2 pi 63 x 12.1 / 60 = 79.8 m/s | Low | Yes, "about 290 kilometres an hour" | L04 |
| C06 | At such tip speeds, rain wears down the front (leading) edges of the blade tips | F | Keegan et al. 2013 (T1/3) | Tip speeds "commonly now greater than 80ms-1 - can lead to significant erosion" at "the leading edge of the blade tips"; review centres on rain droplet and hailstone impact | Low-medium: one review, but it is a peer-reviewed survey of field data | Yes, "even raindrops wear down the front edges" (said of the tips, which the picture shows; no claim about how fast) | L05 |
| C07 | The main shaft turns slowly but with great twisting force (torque) | F | DOE (T2) | DOE: the drivetrain converts the "low-speed, high-torque rotation of the turbine's rotor" (wording corrected 2026-12-26 after the reviewer's check); low-speed shaft connected to the rotor | Low (read through summary) | Yes, "turns slowly, with great twisting force" | L06 |
| C08 | It feeds a gearbox in the nacelle, the housing on top of the tower behind the blades | F | DOE (T2) | Nacelle "sits atop the tower and contains the gearbox, low- and high-speed shafts, generator, and brake" | Low | Yes | L07, label "nacelle" |
| C09 | Several stages of gears speed the turning up, each stage faster | F | NREL (T1), Nejad et al. 2016 (T1, abstract), DOE (T2) | NREL: "Multiple-Stage Gearbox"; Nejad: reference gearbox for this turbine has three stages (two planetary, one parallel); DOE: gears "speed up the rotation" | Low for "several stages"; medium for exactly three (abstract via summary) | Yes, "several stages of gears"; drawing shows three stages, schematic | L08, picture |
| C10 | For every turn of the blades, the last shaft turns 97 times | F | NREL (T1) | Gearbox ratio 97:1, same as REpower 5M; high-speed shaft drives the generator (DOE) | Low | Yes, "for every turn of the blades, the last shaft turns 97 times" | L09 |
| C11 | The generator spins almost 1,200 times a minute (about 20 a second) | F + D | NREL (T1); arithmetic | Rated generator speed 1173.7 rpm (rounds to "almost 1,200"); / 60 = 19.6 per second | Low | Yes, "almost 1,200 times a minute"; on-screen label "about 20 a second" allowed | L10 |
| C12 | The REpower 5M was among the largest turbine prototypes when NREL wrote (2009) | F | NREL (T1) | "the largest wind turbine prototypes in the world" at the time | Low | Not narrated (dated superlative); supports "large" only | not used |
| C13 | Blades are slowed on purpose because of erosion or noise | S | none opened | No source opened gives this as the design reason | High | No | not used |

## Sources (all opened 2026-12-26)
- NREL/TP-500-38060, Jonkman et al. 2009, via OSTI full text: https://www.osti.gov/servlets/purl/947422 (tier 1). Raw text read.
- US DOE EERE, How a Wind Turbine Works - Text Version: https://www.energy.gov/eere/wind/how-wind-turbine-works-text-version (tier 2). Read through a summary tool with exact quotes requested; medium confidence on wording, figures agree with NREL.
- Keegan, Nash, Stack 2013, J. Phys. D 46 383001, author copy: https://strathprints.strath.ac.uk/43836/4/Keegan_MH_et_al_Pure_On_erosion_issues_associated_with_the_leading_edge_of_wind_turbine_blades_Aug_2013.pdf (tier 1/3). Raw text read.
- Nejad et al. 2016, Wind Energy 19(6), doi:10.1002/we.1884, OSTI record: https://www.osti.gov/biblio/1249412 (tier 1, abstract only, read through a summary tool).

Could not be opened: nrel.gov (blocked host); NTNU copy of Nejad et al. (HTML, not the paper).
Looked for and not found: a source stating that tip speed is capped because of erosion or noise (so not narrated, C13).
