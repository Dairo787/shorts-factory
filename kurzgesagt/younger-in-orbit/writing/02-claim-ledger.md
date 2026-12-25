# 02 Claim ledger: younger-in-orbit (Gate A)

| ID | Claim | Type | Sources | Evidence | Uncertainty | Safe to narrate | Used in |
|---|---|---|---|---|---|---|---|
| C01 | A moving clock ticks slower than one standing still | F | NIST10 (T2), POG (T2), ASH (T1) | NIST10: "time passes more slowly when you move faster". POG: special relativity makes GPS clocks fall behind by about 7 µs/day because of their speed. ASH: time dilation from velocity | Low | Yes | L03 |
| C02 | Gravity slows clocks too: a lower clock runs behind a higher one | F | NIST10 (T2), ASH (T1), POG (T2) | NIST10: "you age faster when you stand a couple of steps higher on a staircase". ASH: GPS clock gravitationally blueshifted (higher, beats faster). POG: general relativity, GPS clocks get ahead by 45 µs/day | Low | Yes | L04, L10 |
| C03 | Lab clocks have measured the gravity effect over a height of about one foot (NIST, 2010) | F | NIST10 (T2) | "measured this effect at a more down-to-earth scale of 33 centimeters, or about 1 foot"; published in Science 24 Sept 2010 (Chou et al.) | Low | Yes with wording: "about one foot" (the year is on a pill only, round 2) | L05, pills "2010", "33 cm" |
| C04 | The station races around Earth at about 28,000 km/h | F / D | ISSK (T2), ISSF (T2) | ISSK: 17,500 mph. 17,500 × 1.609 = 28,164 km/h. ISSF: five miles per second (= 28,968 km/h; rounded figure) | Low | Yes: "about 28,000 kilometres an hour" | L07, pill "28,000 km/h" |
| C05 | The station orbits about 400 km up | F / D | ISSK (T2) | "average altitude of approximately 250 miles" = 402 km. Older NASA pages: about 220 miles (altitude varies) | Low to medium (varies) | Yes, as a pill "≈ 400 km" (not narrated) | pill in L09 scene |
| C06 | At the station's height, gravity is still about nine tenths as strong as on the ground | F | MGK (T2), MGG (T2) | MGK: "about 90 percent". MGG: 88.8 percent at about 250 miles | Low | Yes: "nine tenths as strong"; pill "≈ 90% gravity" | L09 |
| C07 | On the station, speed slows clocks more than the weaker gravity speeds them up | F / D | ASH (T1), D-ISS | ASH: for a low earth orbiter "slowing due to time dilation is the dominant effect". D-ISS below: speed −28 to −29 µs/day, gravity +3.6 µs/day | Low | Yes | L06, L08, L10, L11 |
| C08 | Station clocks fall behind ground clocks by about 25 millionths of a second a day | D | D-ISS; cross-check UNLV (T4, not cited) | D-ISS: net −24.7 µs/day (400 km, 7.66 km/s) to −25.8 µs/day (402 km, 7.82 km/s from 17,500 mph). UNLV figure: "about -25 microseconds per day" | Low to medium (derived; altitude varies) | Yes: "about 25 millionths of a second a day"; pill "−25 µs a day" | L11, pill |
| C09 | After a year on board the daily gaps add up to about nine thousandths of a second | D | from C08 | 24.7 × 365.25 = 9.0 ms; 25.8 × 365.25 = 9.4 ms | Low to medium | Yes: "after a year ... nine thousandths of a second" | L18 (year total, narrated once; L12 cut in round 3), counter "0.009 s younger" in the L18 scene |
| C10 | GPS satellites orbit about 20,000 km up and travel at about half the station's speed | F / D | GPSG (T2), POG (T2), C04 | GPSG: "approximately 20,200 km"; "circles the Earth twice a day". POG: about 20,000 km; about 14,000 km/h. Derived from GPSG: r = 6,371 + 20,200 = 26,571 km; circular speed √(GM/r) = 3.87 km/s = 13,940 km/h; or 2π × 26,571 km / 12 h = 13,910 km/h. Station 28,164 km/h (C04): 13,940 / 28,164 = 0.49, "half" | Low | Yes: "up there", "half the station's speed"; pills "GPS ≈ 20,000 km up", "14,000 km/h" | L13, pills "GPS ≈ 20,000 km up", "14,000 km/h" |
| C11 | Higher up the result flips: weaker gravity wins and GPS clocks run ahead of ground clocks | F | ASH (T1), POG (T2) | ASH: "for a GPS satellite clock, the gravitational blueshift is greater"; NTS-2 clock measured +442.5 parts in 10^12 (prediction +446.5). POG: net faster | Low | Yes | L12, L14 |
| C12 | GPS clocks run ahead by about 38 millionths of a second a day | F | POG (T2), ASH (T1) | POG: "about 38 microseconds per day" (45 − 7). ASH: +446.5 × 10^-12 × 86,400 s = 38.6 µs/day | Low | Yes: "38 millionths of a second a day"; pill "+38 µs a day" | L14, pill "+38 µs a day" |
| C13 | Left uncorrected, GPS positions would drift by about 10 km a day | F | POG (T2) only | "errors in global positions would continue to accumulate at a rate of about 10 kilometers each day". Only one opened source; the figure is a widely repeated simplification (a receiver's own clock solution absorbs some common error) | Medium to high | No (round 2: reviewer M2; cut) | not used (L16 replaced) |
| C13b | Engineers tune GPS clocks to tick slower before launch | F | ASH (T1) | "factory frequency offset ... applied to GPS clocks before launch in order to make them beat at a rate equal to that of reference clocks"; the clocks "are adjusted lower in frequency"; "This adjustment is accomplished on the ground before the clock is placed in orbit" | Low (primary) | Yes: "engineers tune GPS clocks to tick slower before launch" | L15 |
| C14 | The two effects cancel at about 3,200 km above the ground | F / D | ASH (T1) | "The effects cancel at a ≈ 9545 km" (semi-major axis, from Earth's centre). 9,545 − 6,378 (equatorial radius in ASH) = 3,167 km. Check from first principles for a circular orbit: v² = GM/r, cancel when GM/(2r) = GM/R − GM/r, so r = 1.5 R = 9,557 km (R 6,371), altitude about 3,186 km | Low (ignores the ground clock's own small rotation speed, under 0.1 µs/day) | Yes: "about 3,200 kilometres"; pill "≈ 3,200 km" | L16, pill "≈ 3,200 km up" |
| C15 | Below that height orbiting clocks fall behind ground clocks; above it they run ahead | D | C07, C11, C14 | Follows from ASH (low orbit: speed dominates; GPS: gravity dominates; cancel at 9,545 km) | Low | Yes | L17, pills "below: behind", "above: ahead" |
| C16 | An astronaut back from a year aboard is about nine thousandths of a second younger (by clock time) than someone who stayed on the ground | D | C09 | Same as C09: 9.0 to 9.4 ms less clock time over one year | Low to medium | Yes: "nine thousandths of a second younger"; clock time only, not biology | L01 (as the question), L18 |
| C17 | Astronauts age more slowly biologically (Twins Study) | S | none opened | Leads only; biological results are mixed and not about clocks | High | No | not used |
| C18 | Astronauts float because there is no gravity in orbit | L | MGG, MGK | Both: they float because they are in free fall; gravity is about 90% | — | No (myth; not shown) | not used |

## Derivation D-ISS (our arithmetic)
Constants: c = 299,792,458 m/s; GM = 3.986 × 10^14 m³/s²; R = 6,371 km; one day = 86,400 s.
- Speed: Δ = v²/(2c²) × 86,400 s. v = 7,823 m/s (17,500 mph, ISSK): 29.4 µs/day slower. v = 7,660 m/s (rounded textbook value, consistent with ISSF's 90-minute orbit at 400 km): 28.2 µs/day slower.
- Gravity: Δ = GM(1/R − 1/(R+h))/c² × 86,400 s, h = 400 to 402 km: 3.6 µs/day faster.
- Net: 24.7 to 25.8 µs/day slower. Year: 9.0 to 9.4 ms. Pills: "−25 µs a day", "0.009 s".
- The ground clock's own rotation (465 m/s at the equator) is worth about 0.1 µs/day; ignored.

## Sources (all opened 2026-12-25)
- ISSK (tier 2): NASA, "What Is the International Space Station? (Grades 5-8)". https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-the-international-space-station-grades-5-8/
- ISSF (tier 2): NASA, "Space Station Facts and Figures". https://www.nasa.gov/international-space-station/space-station-facts-and-figures/
- MGG (tier 2): NASA Glenn, "What is Microgravity?". https://www.nasa.gov/centers-and-facilities/glenn/what-is-microgravity/
- MGK (tier 2): NASA, "What Is Microgravity? (Grades 5-8)". https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-microgravity-grades-5-8/
- NIST10 (tier 2): NIST news release, 23 Sept 2010, on Chou, Hume, Rosenband and Wineland, "Optical Clocks and Relativity", Science 329:1630 (2010). https://www.nist.gov/news-events/news/2010/09/nist-pair-aluminum-atomic-clocks-reveal-einsteins-relativity-personal
- ASH (tier 1): N. Ashby, "Relativity in the Global Positioning System", Living Reviews in Relativity 6, 1 (2003). https://pmc.ncbi.nlm.nih.gov/articles/PMC5253894/
- GPSG (tier 2): GPS.gov (U.S. government), "Space Segment". https://www.gps.gov/space-segment (opened 2026-12-25)
- POG (tier 2): R. W. Pogge, Ohio State University Astronomy, "Real-World Relativity: The GPS Navigation System". https://www.astronomy.ohio-state.edu/pogge.1/Ast162/Unit5/gps
- UNLV (tier 4, cross-check only, not cited): https://www.physics.unlv.edu/~jeffery/astro/relativity/time_dilation_orbit.html

Could not be opened / not opened: the Science paper itself (paywalled; the NIST release is used); ESA ACES pages gave no daily ISS figure.
Reading method: all pages read through a page-summary tool that returned quoted sentences; numbers asked for verbatim. Medium confidence on wording until read raw; every number has a second source or our own calculation.
Independence: NIST (lab measurement), Ashby (GPS engineering, primary), Pogge (university teaching page) and our own arithmetic are independent lines.

Gate A: the central claim (C08/C09 with C07, C11/C12, C14: the station's clocks fall about 25 µs a day behind, about nine thousandths of a second a year, because speed beats gravity there; GPS clocks run 38 µs a day ahead; the crossover is about 3,200 km) is safe. PASS.
