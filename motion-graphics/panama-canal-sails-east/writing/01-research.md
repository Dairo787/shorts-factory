# 01 Research: panama-canal-sails-east

Topic id: motion-graphics-0005 (queue title "Why The Panama Canal Saves 8,000 Miles"). Writer: daily cloud writer, 2026-12-24.

## Step 0: topic check
The single surprising true thing: a ship going from the Atlantic to the Pacific through the Panama Canal sails southeast, and comes out at the Pacific end farther east than the Atlantic end it went in at, because the isthmus lies sideways (its axis runs east to west) and South America sits east of North America. It can be shown with the channel's tools: a route drawn around South America against one through Panama with a distance counter (map and route), a lift counter on a lock staircase (diagram), and a compass and a generic isthmus outline where the canal line slants northwest to southeast (map). It can be sourced: NOAA's 2026 Distances Between United States Ports (primary, distances), a 1913 trade-route table reproduced by the University of South Florida (distances via Magellan), the Panama Canal Authority (length, lift), NASA Earth Observatory (direction), a 1913 book by F. J. Haskin (direction and the isthmus axis). The queue title's "8,000 miles" is about right in nautical miles (7,873 in the 1913 table), but the video tells the route numbers in kilometres and keeps the direction twist as its reveal. Not a retelling of another creator's video: the beats are built from the ledger.

## Sources opened (2026-12-24)
- NOAA Office of Coast Survey, Distances Between United States Ports, 2026 (15th) edition, PDF (tier 1): https://nauticalcharts.noaa.gov/publications/docs/distances.pdf . Read through pdftotext (raw text). Distances are in nautical miles. Example 9: New York to Panama Canal (Pacific Entrance) 2,018 miles; Panama Canal (Pacific Ent.) to San Francisco 3,270 miles. So New York to San Francisco through the canal = 5,288 nautical miles = 9,793 km.
- University of South Florida, Maps ETC, "Trade Routes and Distances by Existing Lines and by the Panama Canal, 1913" (tier 2, reproducing a 1913 primary table from Logan Marshall, The Story of the Panama Canal, p. 226): https://etc.usf.edu/maps/pages/10400/10479/10479.htm . Read through a page-summary tool. New York to San Francisco: 13,135 via Strait of Magellan, 5,262 via Panama, 7,873 saved. The page's description says nautical miles; the entries say "miles".
- Panama Canal Authority (ACP), History of the Panama Canal / How does it work (tier 1, the operator): https://pancanal.com/en/history-of-the-panama-canal/ . Raw HTML read. "The Panama Canal has a length of approximately 80 kilometers between the Atlantic and Pacific oceans." "The locks function as water lifts: they raise the ships from sea level (either Pacific or Atlantic) to the level of Gatun Lake (26 meters above sea level)". Gatún locks are on the Atlantic side; Pedro Miguel and Miraflores on the Pacific side.
- Panama Canal Authority, Trade Routes (tier 1): https://pancanal.com/en/maritime-services/trade-routes/ . Raw HTML read. Gives other route savings (US east coast to Japan about 4,800 km; Ecuador to Europe about 8,000 km). Not used in narration; confirms the canal states savings as shortest alternative all-water route.
- NASA Earth Observatory, "Panama Canal" (Image of the Day, 8 Nov 2002) (tier 2): https://science.nasa.gov/?p=1090478 . Read through a page-summary tool. "The canal runs northwest-southeast from the city of Colon on the Atlantic side to Panama City on the Pacific side." "the canal extends for approximately 50 miles".
- University of Florida Libraries, Panama Canal Museum Collection, "Interesting Facts about the Panama Canal" (PDF, 2016) (tier 2): https://www.uflib.ufl.edu/spec/pcm/InterestingFacts.pdf . Raw text extracted. "Length of Canal from Atlantic to Pacific 51 miles"; "Gatun Lake is at a nominal 85 feet above the Pacific Level" (85 ft = 25.9 m).
- Frederic J. Haskin, The Panama Canal (Doubleday, Page & Co., 1913), Project Gutenberg eBook #41807 (tier 3, edited book): https://gutenberg.org/cache/epub/41807/pg41807.txt . Raw text. "Because the Atlantic lies east and the Pacific west of the United States, one is likely to imagine the canal as a huge ditch cut straight across a neck of land from east to west. But it must be remembered that South America lies eastward from North America, and that the Isthmus connecting the two has its axis east and west. The canal, therefore, is cut from the Atlantic south-eastward to the Pacific." "At the northern, or Atlantic, terminus are the twin cities of Colon and Cristobal ... At the southern, or Pacific, terminus are the twin cities of Panama and Balboa."
- Panama Canal Authority, Advisory to Shipping A-24-2026 (Pacific approach traffic separation scheme) (tier 1): https://pancanal.com/wp-content/uploads/2026/04/ADV-24-2026-Speed-Restriction-in-Traffic-Separation-Scheme-on-the-Pacific-Approach-to-the-Panama-Canal.pdf . Pacific approach lanes near 8°45'N 79°25'W. Opened to look for coordinates of both entrances; it has the Pacific side only, so no east-west offset number is narrated.
- Leads only (not cited): Wikipedia "Panama Canal" (says the Pacific-side Bridge of the Americas is about a third of a degree east of the Colón end, and 52 million US gallons per transit); funfactz.com; search snippets.

- Panama Canal Authority, tide tables 2027 (tier 1, the operator's own station data), opened 2026-12-24, raw text via pdftotext:
  - Limon Bay, Atlantic Ocean 2027: https://pancanal.com/wp-content/uploads/2026/12/Limon__2027_ENG.pdf . Header: "Station ID: LMB / (9.354983 N/79.914814 W)".
  - Amador, Pacific Ocean 2027: https://pancanal.com/wp-content/uploads/2026/12/Amador__2027_ENG.pdf . Header: "Station ID: AMA / (8.917222 N/79.535278 W)".
  - Limón Bay is the canal's Atlantic entrance; Amador is at the Pacific entrance (the causeway beside the Balboa channel). Difference in longitude 0.3795 degrees; at the mean latitude 9.14 N one degree of longitude is 111.32 x cos(9.14) = 109.9 km, so the Pacific station lies 41.7 km east of the Atlantic one (and 48.7 km south). Narrate "about 40 kilometres farther east". Cross-check (lead only): Wikipedia's "about a third of a degree".

## Could not open
- Britannica "Panama Canal" (fetch tool refused the domain).
- web.archive.org copies of old pancanal.com pages (FAQ, routes): connection closed by the proxy each time.
- NGA World Port Index API (coordinates of Cristóbal and Balboa): 503 / blocked page.
- Factmonster / Infoplease Columbia Encyclopedia entry (403 / empty).
- meridian.teuteuf.fr (502).

## Conflicts and decisions
- Canal length: ACP about 80 km; NASA about 50 miles (80 km); UF 51 miles (82 km). Narrate "about 80 kilometres".
- New York to San Francisco through the canal: NOAA 2026 gives 5,288 nmi (9,793 km); the 1913 table gives 5,262 nmi (9,745 km). Narrate "under 10,000 kilometres". On screen the counter runs down from 24,000 and lands on 10,000 with the word "under" in front of it, exactly as spoken.
- Around South America: only the 1913 table (one primary table, reproduced by a university) gives 13,135 nmi = 24,326 km. Narrate "about 24,000 kilometres". The route then is through the Strait of Magellan; the USF description says "(Cape Horn)". Narrate "around the tip of South America", which covers both.
- East offset between the two ends: derived from the ACP's own tide-station coordinates at the two entrances (41.7 km). Narrate "about 40 kilometres farther east". The stations stand at the entrances, not on the canal's exact centre line, so the figure is rounded down to "about 40".
- Round 1 review: the 26 m lift (L07) was cut: it did not build toward the reveal.
- Lift: ACP 26 m; UF 85 ft (25.9 m). Narrate "26 metres".

## Sensitive points
None (no people, no safety claims). The canal is drawn as a generic line on a generic isthmus outline: no real map tiles, no logos.

## Open questions
None needed for the script.
