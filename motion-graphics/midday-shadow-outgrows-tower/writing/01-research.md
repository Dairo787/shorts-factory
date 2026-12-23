# Research: midday-shadow-outgrows-tower

Topic id: motion-graphics-0002. Queue title: "The 1,000-Foot Shadow Of A Skyscraper At Noon" (no figure checked by the queue).

## Topic check (step 0)
The surprising true thing: in New York, for about five months a year (early October to early March), even the
shortest shadow of the day, at solar noon, is longer than the building that casts it; on the shortest day a
1,000-foot tower's midday shadow is over 2,000 feet, more than twice its height. It can be shown entirely with the
channel's tools: a flat tower and sun on a horizon line, an angle readout, a shadow bar with a counter, a year
timeline that shades the months, a graph of shadow length. It can be sourced from primary data (US Naval Observatory
sun altitudes) and cross-checked with NOAA's published solar equations; the geometry (shadow = height / tan(altitude))
is school trigonometry. It is not a retelling of another creator's video: angle, numbers and order are ours.
Not in the brief's "Already made or planned" list or LOG.md (first shadow / sun-angle video).

Corrected angle vs the queue title: the queue's "1,000-foot shadow at noon" is true only on two days a year
(about 4 October and 9 March) for a 1,000-foot tower in New York. We keep the 1,000-foot tower as the example
height (an example value, said as "Take a tower 1,000 feet tall") and tell the true version: when the noon shadow
crosses 1,000 feet and how far past it goes.

## Method
- Location: Central Park, New York, 40.78 N, 73.97 W (example point for "New York"; the city spans about 40.5 to
  40.9 N, which moves the noon altitude by under half a degree, too little to change any rounded figure).
- Sun altitude at upper transit (solar noon) from the USNO Astronomical Applications API (tier 1, primary data):
  transit time from `api/rstt/oneday`, altitude `hc` (computed geocentric altitude) from `api/celnav` at that time.
  Refraction would add 0.01-0.03 degrees: negligible.
- Cross-check (independent method): NOAA GML solar position equations (the Meeus-based equations of
  NOAA_Solar_Calculations_day.xls, NOAA calcdetails page), coded and run by the writer, maximum elevation over the
  day. The two agree to 0.01 degree on every date.
- Shadow of a 1,000-ft vertical tower on flat level ground = 1000 / tan(altitude) (SHSU course page: tan q = h / l).

| Date (2026) | USNO transit (EST) | USNO altitude | NOAA eqs altitude | Shadow of 1,000 ft |
|---|---|---|---|---|
| 21 June (longest day) | 11:58 | 72.66 | 72.66 | 312 ft |
| 20 March (first day of spring) | 12:03 | 49.26 | 49.26 | 861 ft |
| 22 September (first day of autumn) | 11:49 | 49.34 | 49.34 | 859 ft |
| 9 March | 12:06 | 44.92 | 44.92 | 1,003 ft |
| 10 March | 12:06 | 45.31 | 45.31 | 989 ft |
| 3 October | 11:45 | 45.07 | 45.07 | 998 ft |
| 4 October | 11:45 | 44.68 | 44.68 | 1,011 ft |
| 21 December (shortest day) | 11:54 | 25.78 | 25.78 | 2,070 ft |

So the noon sun is below 45 degrees from 4 October to 9 March: 157 days (inclusive), about five months. Declination (USNO) goes
from +23.44 on 21 June to -23.44 on 21 December, so the noon altitude falls every day from June to December.

## Sources opened (2026-12-23)
- USNO Astronomical Applications, Complete Sun and Moon Data for One Day API (tier 1):
  https://aa.usno.navy.mil/api/rstt/oneday?date=2026-12-21&coords=40.78,-73.97&tz=-5 (and the other dates)
- USNO Astronomical Applications, Earth's Seasons API (tier 1): https://aa.usno.navy.mil/api/seasons?year=2026&tz=-5
- USNO Astronomical Applications, Celestial Navigation Data API (tier 1):
  https://aa.usno.navy.mil/api/celnav?date=2026-12-21&time=16:54&coords=40.78,-73.97 (and the other dates);
  documented at https://aa.usno.navy.mil/data/api
- NOAA GML, Solar Calculation Details (tier 2; equations from Meeus, spreadsheets downloaded):
  https://gml.noaa.gov/grad/solcalc/calcdetails.html ; glossary (elevation measured up from the horizon):
  https://gml.noaa.gov/grad/solcalc/glossary.html
- Sam Houston State University course page, "Sun altitude" (tier 2, university teaching page): tan q = h / l:
  https://profiles.shsu.edu/stm009/ACL/sunaltitude.html
- NASA Space Place, "What Causes the Seasons?" (tier 2): "Earth's tilted axis causes the seasons":
  https://spaceplace.nasa.gov/seasons/en/

## Could not be opened
- NASA Science "What's the reason for the seasons" (404). ASPRS 1952 shadow paper (returned an HTML page, not the PDF).
- nyc.gov (proxy 403): not needed.

## Conflicts, sensitive points, open questions
- No conflicts: USNO and NOAA equations agree.
- "Midday" in the script means solar noon (sun highest), which in New York is 11:45-12:06 standard time; under
  daylight saving the clock reads about 1 pm. The script never says "12 o'clock".
- The shadow assumes flat, level ground; in a real city it falls across other buildings. The picture draws flat
  ground; the 1,000-foot tower is an example height (labelled "example" in sources.txt).
- No real building is named or drawn; no safety, health or people content.
