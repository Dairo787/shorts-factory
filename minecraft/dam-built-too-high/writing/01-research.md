# 01 Research

Topic: minecraft-0061 "What Happens When a Dam Is Built Too High?" (height and depth limits; idea: raise a block dam in steps while the water behind it rises, payoff = the height where the base gives way). Put back on 2026-12-29 for variety after tower-vs-earthquake; the last video (boat-vs-100-cars) was a vehicles/load test, so a water-pressure height limit is not the same kind of test twice running.

Angle kept: build a block dam in a canyon, fill the reservoir to the top, raise it a row at a time until the base bursts. Sharpened: the payoff is a change of shape. A one-block wall bursts past three rows; thickening only the bottom half lets it hold six; growing the base to three blocks holds nine, and the dam has become a wedge. A tenth row bursts it again.

Physics trend (narrated in one line, sourced): water pressure grows with depth (Wikipedia "Pressure", liquid pressure section; NOAA Ocean Service "How does pressure change with ocean depth?"), so the bottom of a wall gets the biggest push. Background only, not narrated: gravity dams are usually built triangular (Wikipedia "Gravity dam").

The simulation's rule (invented number): a row can hold back water up to 3 rows deep (measured from its own bottom up to the surface) for every block of thickness it has. Linear in depth, as hydrostatic pressure is; the factor 3 is made up, and real dams fail by sliding, tipping and cracking, none of which is modelled.

Simplifications: no sliding, tipping, seepage or overtopping; each row checked on its own; the burst is drawn as the whole dam washing downstream from the bottom row; water and blocks have no stated weights or units beyond "rows".
