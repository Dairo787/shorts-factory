# 01 Research: wind-turbine-97-to-1

Topic id: motion-graphics-0010. Queue title: "How A Wind Turbine Turns 3 Blades Into Electricity" (idea: break the turbine into blades, hub, shaft, gearbox and generator).

## Topic check
The queue idea alone is a parts tour with no surprise. The sources support a sharper true version: on a large geared wind turbine at full power the blades turn only about 12 times a minute, yet out at the tips they move at about 290 km/h (80 m/s), fast enough that rain wears down the blade edges; the speed the generator needs is made inside the nacelle, where a multi-stage gearbox turns the shaft 97 times for each turn of the blades, so the generator spins about 1,174 times a minute, almost 20 times a second. One surprising true thing (slow blades, generator 97 times faster), shown entirely with counters (rpm, km/h, ratio, turns per second), a rotor diagram, and an exploded view of the drivetrain and gearbox stages. Sourced from a primary engineering report (NREL/TP-500-38060, which gives the real REpower 5M machine's rotor speed, generator speed and gear ratio), the US Department of Energy's turbine explainer, a peer-reviewed erosion review, and a peer-reviewed reference-gearbox paper. Not a retelling of another creator's video: built from the spec tables. Variety: last two videos were a map (border river) and an exploded view (battery cell, 2 days ago); this is a mechanism/exploded view with counters, fine.

## Sources opened (2026-12-26)
1. **Jonkman, Butterfield, Musial, Scott (2009), Definition of a 5-MW Reference Wind Turbine for Offshore System Development, NREL/TP-500-38060** (tier 1, primary engineering report), opened as PDF via OSTI: https://www.osti.gov/servlets/purl/947422 (record https://www.osti.gov/biblio/947422). Read as raw text (pdftotext), exact figures:
   - Table 1-1: 5 MW; upwind, 3 blades; drivetrain "High Speed, Multiple-Stage Gearbox"; rotor diameter 126 m, hub 3 m; hub height 90 m; cut-in, rated rotor speed 6.9 rpm, 12.1 rpm; rated tip speed 80 m/s; rotor mass 110,000 kg.
   - Section 5: "We specified the NREL 5-MW baseline wind turbine to have the same rated rotor speed (12.1 rpm), rated generator speed (1173.7 rpm), and gearbox ratio (97:1) as the REpower 5M machine." Gearbox "a typical multiple-stage gearbox". Table 5-1 repeats 12.1 rpm, 1173.7 rpm, 97:1.
   - Section 1: the REpower 5M and Multibrid M5000 were at the time "the largest wind turbine prototypes in the world"; REpower 5M rotor radius about 63 m; its specs used as targets.
   - So the rotor speed, generator speed and ratio are those of a real built machine (REpower 5M), reported by NREL.
2. **US DOE, Office of Energy Efficiency and Renewable Energy, "How a Wind Turbine Works - Text Version"** (tier 2): https://www.energy.gov/eere/wind/how-wind-turbine-works-text-version. Read through a summarising fetch tool (exact quotes requested): low-speed shaft "is connected to the rotor and spins between 8-20 rotations per minute"; geared turbines use "a series of gears (a gearbox) that speed up the rotation"; the drivetrain converts the rotor's "slow, high-torque" motion; the nacelle "sits atop the tower and contains the gearbox, low- and high-speed shafts, generator, and brake"; high-speed shaft "connects to the gearbox and drives the generator"; "The blades and hub together form the turbine's rotor"; most turbines have three blades; direct-drive generators turn at blade speed and do not need a gearbox to reach "the thousands of rotations per minute other generators require".
3. **Keegan, Nash, Stack (2013), On erosion issues associated with the leading edge of wind turbine blades, J. Phys. D: Appl. Phys. 46 383001** (tier 1/3, peer-reviewed topical review), author copy PDF: https://strathprints.strath.ac.uk/43836/ (file Keegan_MH_et_al_Pure_On_erosion_issues..._Aug_2013.pdf). Read as raw text: "the leading edge of the blade tips where the significant tip speeds exhibited in modern designs - commonly now greater than 80ms-1 - can lead to significant erosion"; the review's "specific emphasis on both rain droplet and hailstone impact on the blade leading edge"; "tip speeds in excess of 80ms-1 are now commonplace for large wind turbine designs".
4. **Nejad, Guo, Gao, Moan (2016), Development of a 5 MW reference gearbox for offshore wind turbines, Wind Energy 19(6), doi:10.1002/we.1884**, OSTI record https://www.osti.gov/biblio/1249412 (tier 1, peer-reviewed; abstract only, read through a summarising fetch tool): a gearbox designed for the NREL 5 MW baseline turbine; "The gearbox consists of three stages: two planetary and one parallel stage gears."

Could not be opened: www.nrel.gov (host blocked in this session); the NTNU copy of Nejad et al. (returned an HTML page, not the paper). Search snippets for arXiv papers repeating 12.1 rpm / 97 / 1173.7 were leads only, not cited.

## Arithmetic (type D)
- Tip speed: 2 x pi x 63 m x 12.1 / 60 s = 79.8 m/s, matching the stated 80 m/s. 80 m/s x 3.6 = 288 km/h -> "about 290 kilometres an hour".
- Generator: 12.1 x 97 = 1,173.7 rpm (NREL's own figure). 1,173.7 / 60 = 19.6 turns per second -> "almost 20 times every second".
- 126 m across = rotor diameter (Table 1-1, includes the 3 m hub; precone ignored, as NREL notes).

## Conflicts and care
- DOE's 8-20 rpm range is general; 12.1 rpm sits inside it. Our 12 is one machine at rated power (full power), said as such.
- DOE's "thousands of rotations per minute" for geared generators is higher than this machine's 1,174; we say only "far faster" in L02 and give this machine's own numbers later.
- Gear stages: NREL says "multiple-stage"; the reference gearbox designed for this turbine has three stages (abstract only, medium confidence). Narration says "several stages"; the drawing shows three, schematic.
- We do not say why the blades are not spun faster (no opened source states that as the reason). L05 states only the sourced effect of tip speed (rain erosion).
- No brand is named or drawn. The machine is introduced as "a large wind turbine"; a label "5 MW" sits on screen.

## Open questions
None blocking. The rated speed applies at and above rated wind (11.4 m/s); at lower wind the rotor turns slower (cut-in 6.9 rpm), which is why L01 says "at full power".
