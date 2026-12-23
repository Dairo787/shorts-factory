# Claim ledger (Gate A): midday-shadow-outgrows-tower

All sources opened 2026-12-23. Altitudes read directly from the USNO JSON (no summary tool); the NOAA cross-check
was computed by the writer from NOAA's published equations.

| ID | Claim | Type | Sources | Evidence | Uncertainty | Safe to narrate | Used in |
|---|---|---|---|---|---|---|---|
| C01 | For about five months a year, a New York tower's midday shadow is longer than the tower | D | USNO (T1), NOAA eqs (T2), SHSU | Noon altitude < 45 deg from 4 Oct to 9 Mar (157 days counted inclusive, corrected after review round 1); below 45 deg tan < 1 so shadow > height | Low (both methods agree to 0.01 deg) | Yes, "five months" (157 days = 5.1 months) | L01, L10, L11 |
| C02 | Midday is when the sun stands highest | F | USNO, NOAA glossary | USNO "upper transit" = the sun's highest point of the day; NOAA eqs max elevation at the same minute | Low | Yes ("midday" = solar noon; never "12 o'clock") | L02 |
| C03 | A 1,000-foot tower | A | none (example value) | Example height chosen by us; the shadow figures scale with it | n/a | Yes, said as "Take a tower 1,000 feet tall"; sources.txt says it is an example | L03 |
| C04 | A shadow's length depends on the sun's height above the horizon (shadow = height / tan altitude) | F | SHSU (tan q = h/l), NOAA glossary (elevation measured from the horizon) | Right-triangle geometry | Low | Yes | L04, L09 |
| C05 | Earth's tilt causes the seasons; from June to December the midday sun is lower every day | F | NASA Space Place (tilt causes seasons), USNO (declination +23.44 on 21 Jun to -23.44 on 21 Dec; noon altitude 72.66 to 25.78) | Declination falls monotonically between the solstices | Low | Yes: "Earth's tilt lowers the midday sun a little more each day from June to December" | L05 |
| C06 | On the longest day (21 June) the New York midday sun is about 73 degrees up | F | USNO, NOAA eqs | 72.66 deg both | Low | Yes; 73 deg on screen as a readout, not narrated | L06 (on screen) |
| C07 | That day the 1,000-ft tower's midday shadow is about 310 feet | D | C03, C04, C06 | 1000 / tan 72.66 = 312 ft | Low | Yes, "about 310 feet" | L07 |
| C08 | On the first day of autumn (22 September 2026) the midday sun peaks at about 49 degrees | F | USNO (seasons API: equinox 22 Sep 19:05 EST; celnav 49.34 deg at transit 16:49 UT), NOAA eqs (49.34) | Both 49.34 deg | Low | Yes; 49 deg on screen only. "first day of autumn" = September equinox date | L08 (on screen) |
| C09 | That day the same shadow is about 860 feet | D | C03, C04, C08 | 1000 / tan 49.34 = 859 ft (a day later 871 ft) | Low | Yes, "about 860 feet" | L08 |
| C10 | Below 45 degrees, a shadow is longer than the object that casts it | D | SHSU | tan 45 = 1; tan < 1 below 45 | Low | Yes | L09 |
| C11 | In New York the midday sun drops below 45 degrees in early October | F | USNO, NOAA eqs | 45.07 on 3 Oct, 44.68 on 4 Oct | Low | Yes, "early October" | L10 |
| C12 | It stays below 45 degrees until early March | F | USNO, NOAA eqs | 44.92 on 9 Mar, 45.31 on 10 Mar | Low | Yes, "early March" | L11 |
| C13 | On the shortest day (21 December) the midday sun peaks less than a third of the way up the sky | D | USNO, NOAA eqs | 25.78 deg; a third of 90 = 30 | Low | Yes; 26 deg on screen | L12 |
| C14 | Then even the midday shadow of the 1,000-ft tower is over 2,000 feet, over twice the tower | D | C03, C04, C13 | 1000 / tan 25.78 = 2,070 ft (2.07 x) | Low | Yes, "past 2,000 feet, over twice the tower" | L13 |
| C15 | The shadow falls due north at midday | F | USNO celnav azimuth 179.9-180.2 at transit | Sun due south, shadow opposite | Low | Not narrated; the picture keeps the sun on one side only | picture |
| C17 | Midday brings the shortest shadow of the day | D | C02 + C04 | The sun is highest at solar noon (USNO upper transit); a higher sun gives a shorter shadow (tan q = h/l) | Low | Yes | L02 |
| C16 | The shadow lies on flat, level ground | A | none | Our simplification; real city shadows fall on other buildings | n/a | Picture only (flat ground line); no narration claims city streets | picture |

Sources (tier, access date 2026-12-23):
- USNO Astronomical Applications Department, Complete Sun and Moon Data for One Day API (T1): https://aa.usno.navy.mil/api/rstt/oneday (dates 2026-06-21, 03-20, 03-09, 03-10, 10-03, 10-04, 12-21; coords 40.78,-73.97)
- USNO Astronomical Applications Department, Earth's Seasons API (T1): https://aa.usno.navy.mil/api/seasons?year=2026&tz=-5 (equinox 22 Sep 2026 19:05 EST; solstices 21 Jun, 21 Dec)
- USNO Astronomical Applications Department, Celestial Navigation Data API (T1): https://aa.usno.navy.mil/api/celnav ; documentation https://aa.usno.navy.mil/data/api
- NOAA Global Monitoring Laboratory, Solar Calculation Details and spreadsheets (T2): https://gml.noaa.gov/grad/solcalc/calcdetails.html ; glossary https://gml.noaa.gov/grad/solcalc/glossary.html
- Sam Houston State University, "Sun altitude" course activity (T2): https://profiles.shsu.edu/stm009/ACL/sunaltitude.html
- NASA Space Place, "What Causes the Seasons?" (T2): https://spaceplace.nasa.gov/seasons/en/

Could not be opened: NASA Science seasons page (404); ASPRS 1952 PDF (HTML instead). Independence: USNO and the NOAA
equations are separate institutions and separate computations (USNO's own almanac code vs Meeus as coded by NOAA and
run by the writer).
Gate A: the central claim C01 and the reveal C14 are safe (primary data, cross-checked). PASS.
