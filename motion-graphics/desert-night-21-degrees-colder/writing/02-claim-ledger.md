# Claim ledger: desert-night-21-degrees-colder

Access date for all sources: 2026-12-28. Temperatures in °F, August means of the NOAA 1991-2020 hourly normals unless stated.

| ID | Claim | Type | Sources | Evidence | Uncertainty | Safe to narrate | Used in |
|---|---|---|---|---|---|---|---|
| C01 | On an average August afternoon, the desert town and the humid city both reach about 90 degrees | F | NCEI hourly normals (S1, S2) | August mean at 3 pm LST: Winnemucca 90.0, Little Rock 89.9. Monthly mean max: 93.2 and 91.5 (S3) | Low | Yes, "both average 90 degrees on August afternoons" | L01, graph start |
| C02 | The desert town is Winnemucca, Nevada; the humid city is Little Rock, Arkansas | F | S1-S4 | Station names; annual precipitation 8.28 in vs 50.42 in | Low | Yes. Rain totals as unspoken labels "about 8 in of rain a year" / "about 50 in" | L07, L09; graph tags from L02 |
| C03 | Overnight their temperature lines split and the desert falls much further | F | S1, S2, S3 | Hourly normals fall 90 -> 52 (desert) vs 90 -> 73 (city); monthly mean daily range 43.2 vs 21.4 | Low | Yes | L02 |
| C04 | After dark the ground sends its heat up toward space | F | Climate.gov (S6), Penn State (S5) | S6: the surface "radiates heat all night", on a dry clear night much "escapes toward space"; S5: infrared exchange between ground and air | Low | Yes | L03 |
| C05 | Water vapor in the air catches some of that heat and sends it back down | F | S5, S6 | S5: water vapor "emits infrared radiation to the readily absorbing ground"; S6: heat "absorbed by cloud droplets and water vapor... recycled in the lower atmosphere" | Low (two independent tier 2) | Yes, "soaks up ... and sends it back down" (absorbed and re-emitted; drawn as arrows ending in vapor dots that send new arrows down, not as bounces) | L04 |
| C06 | The dew point measures how much water vapor the air holds | F | S5 | "dew point temperature is a way to assess the concentration of water vapor present" | Low | Yes; "measured as a temperature" (the dew point is a temperature, S1/S2 give it in °F) | L05 |
| C07 | On clear, calm nights the dew point works as a rough floor for the night's low | F | S5 | "the dew point serves as a reasonable lower bound for the nighttime minimum temperature" on clear, relatively calm nights | Low (the reviewer opened the raw page and found the sentence verbatim) | Yes with wording "rough floor" | L06, floor lines |
| C08 | Little Rock's August dew point is about 69 degrees | F | S2 | 68.4 (3 pm) to 69.2 (5-6 am); 69.1 at 5 am | Low | Yes, "near 69 degrees" | L07 |
| C09 | Little Rock's nights stall a little above that floor, at about 73 by morning | F / D | S2 | 5 am 73.1, 6 am 73.0; dew point 69: 4 degrees above | Low | Yes, "stall a little above that floor, all the way to morning" (4 degrees above, D). 73 is shown as an unspoken readout | L08 |
| C10 | Winnemucca's August dew point is only about 32 | F | S1 | 31.2 (5 am) to 32.3 (3 pm) | Low | Yes, "about 32" | L09 |
| C11 | With so little vapor overhead, much more of its heat escapes to space | F | S5, S6 | S6: "On a dry, cloud-free night, a lot of that heat just escapes toward space"; S5: low dew points "allow for major cooling at night". Nights at Winnemucca in August are mostly clear (S1 clear-sky share about 86-90%) | Low for the mechanism; medium for how much of the gap it explains (elevation also differs, see 01-research) | Yes; do not say it causes the whole gap | L10 |
| C12 | By morning the desert has fallen to about 52 degrees (on screen only) | F | S1 | 5 am 51.7 (lowest hourly normal); monthly mean min 50.0 | Low | Yes as an unspoken readout landing with the gap counter | L11 (readout only) |
| C13 | Same afternoon temperature, and the desert morning is about 21 degrees colder | D | S1, S2 | 73.1 - 51.7 = 21.4 at 5 am; monthly mean minima 70.1 - 50.0 = 20.1 | Low | Yes, "by morning the desert is about 21 degrees colder" (rounded; the on-screen counter lands on 21) | L11, gap counter |
| C14 | A desert is colder than a forest at night (queue title) | - | none | No opened source compares them | High | No. Not used | not used |
| C15 | The whole 21-degree gap is caused by dry air | - | none | Winnemucca is about 1,230 m higher; no source splits the causes | High | No. Never stated | not used |

## Sources
- S1 NOAA NCEI, U.S. Climate Normals 1991-2020, hourly normals, Winnemucca Muni AP, NV (USW00024128), tier 1: https://www.ncei.noaa.gov/data/normals-hourly/1991-2020/access/USW00024128.csv
- S2 NOAA NCEI, hourly normals, Little Rock AP Adams Fld, AR (USW00013963), tier 1: https://www.ncei.noaa.gov/data/normals-hourly/1991-2020/access/USW00013963.csv
- S3 NOAA NCEI, monthly normals, both stations, tier 1: https://www.ncei.noaa.gov/data/normals-monthly/1991-2020/access/USW00024128.csv ; https://www.ncei.noaa.gov/data/normals-monthly/1991-2020/access/USW00013963.csv
- S4 NOAA NCEI, annual/seasonal normals, both stations, tier 1: https://www.ncei.noaa.gov/data/normals-annualseasonal/1991-2020/access/USW00024128.csv ; https://www.ncei.noaa.gov/data/normals-annualseasonal/1991-2020/access/USW00013963.csv
- S5 Penn State METEO 3, "Clouds, Water Vapor, and Temperature", tier 2: https://courses.ems.psu.edu/meteo3/node/1972 (read through a summary tool; exact quotes requested)
- S6 NOAA Climate.gov, Deke Arndt, "Soggy May in the U.S. Southeast steers day and nighttime temperatures in different directions", 13 June 2018, tier 2: https://www.climate.gov/news-features/blogs/beyond-data/soggy-may-us-southeast-steers-day-and-nighttime-temperatures (raw HTML read)

Could not open: Climate.gov via WebFetch (403), read with curl. Independence: S5 (university course) and S6 (NOAA blog) are independent explanations of the same textbook physics. S1-S4 are one primary dataset.
Not found: any source comparing desert and forest nights; any source splitting the gap between dryness and elevation.
Illustrative values: none. The curves are the hourly normals themselves (August mean per hour).

Round 2 note (2026-12-28): elevation difference is about 1,231 m (1,309.4 m vs 78.6 m), corrected in 01-research. Little Rock's August nights are also cloudier (clear-sky share about 28-47% vs 87-90% at Winnemucca, S1/S2); S6 counts cloud droplets as part of the same heat-recycling effect. Neither is narrated; flagged for the owner.
