# 02 Claim ledger: lens-focus-quarter-millimetre

| ID | Claim | Type | Sources | Evidence | Uncertainty | Safe to narrate | Used in |
|---|---|---|---|---|---|---|---|
| C01 | A camera focuses on nearer things by moving the lens farther from the sensor (film); its focal length stays fixed | F | HyperPhysics camacc (2), OpenStax 2.6 (2) | HyperPhysics: accommodation from distant to close objects is done by moving the lens further from the film since the focal length is fixed. OpenStax: cameras use a movable lens to change the lens-to-image distance | Low | Yes | L01, L06 |
| C02 | Some lenses focus by moving all their glass together | F | Nikon glossary (1) | All-element focusing: all lens elements move with focusing; total length changes | Low | Yes, "moves all its glass as one block" | L03 |
| C03 | Thin-lens equation 1/do + 1/di = 1/f, distances from the lens; magnification -di/do | F | OpenStax 2.4 (2), HyperPhysics lenseq (2) | Eq. 2.19 and 2.22 | Low | Yes (used for C05-C09; equation not narrated) | L04-L11 |
| C04 | Focused on the horizon (very far), the image forms one focal length behind the lens: 50 mm for a 50 mm lens | D | OpenStax 2.4, 2.6 | do -> infinity gives di = f; OpenStax 2.6: farther object, image distance closer to the focal length | Low (thin-lens model; real lens measured from its rear principal plane) | Yes, with the lens labelled as an example and "sits 50 millimetres from the sensor" | L04 |
| C05 | A nearer object's sharp image forms farther behind the lens | F | OpenStax 2.6 (worked numbers 5.005 mm at 5 m vs 5.05 mm at 50 cm), OpenStax 2.4 equation | Smaller do gives larger di | Low | Yes | L05 |
| C06 | From the horizon to 10 m, a 50 mm lens moves about a quarter of a millimetre | D | C03 arithmetic | di(10 m) = 50.251 mm; travel 0.251 mm | Low for the model; example lens | Yes with wording: "about a quarter millimetre"; the 50 mm example is labelled on the lens barrel from 1.0 s and named in L03 | L01, L12 |
| C07 | At 1 m the travel is about 2.6 mm | D | C03 arithmetic | di(1 m) = 52.632 mm; travel 2.632 mm | Low (thick-lens and sensor-plane offsets change the second decimal) | Yes, "about 2.6 millimetres" | L07 |
| C08 | Ten times closer (10 m to 1 m) costs about ten times the travel | D | C06, C07 | 2.632 / 0.251 = 10.5; 1 m is a tenth of 10 m | Low | Yes, "about ten times" (10.5) | L08 |
| C09 | A true-size image of a coin would need the coin 10 cm from the glass, and the glass would sit 100 mm from the sensor: twice as far, 50 mm farther out | D | C03 arithmetic; Fujifilm (life-size = same size on sensor) | do = 100 mm gives di = 100 mm, m = -1; 100 = 2 x 50; travel 100 - 50 = 50 mm. Newtonian form xi = f^2/xo gives the same 50 mm travel for any lens of 50 mm focal length focusing by moving as a whole | Low for the model | Yes, with "would", distance "from the glass" | L09, L10 |
| C10 | Extra distance between lens and sensor lets a lens focus closer | F | Fujifilm (2/3) | Extension tube extends the lens-sensor distance, allowing closer focus | Low | Yes (supports L06, L11 picture) | L06, L11 |
| C11 | 50 mm is 200 times the quarter millimetre | D | C06, C09 | 50 / 0.25 = 200 (50 / 0.2513 = 199) | Low; said against the spoken, rounded quarter millimetre | Yes, "the quarter millimetre from the start, 200 times over" | L12 |
| C13 | Photographers add extension tubes behind the lens to give it room to focus closer | F | Fujifilm (2/3) | An extension tube "extends the distance between the lens and the sensor. This allows the lens to focus more closely" | Low | Yes. Do not claim what any particular lens can or cannot reach | L11 |
| C12 | Phone cameras cannot move their lens | F? | OpenStax 2.6 | OpenStax says so | High: many phones use autofocus actuators | No | not used |

Sources (all opened 2026-12-26):
- OpenStax, University Physics Volume 3, 2.4 Thin Lenses (tier 2): https://openstax.org/books/university-physics-volume-3/pages/2-4-thin-lenses
- OpenStax, University Physics Volume 3, 2.6 The Camera (tier 2): https://openstax.org/books/university-physics-volume-3/pages/2-6-the-camera
- HyperPhysics, Accommodation in eye and camera (tier 2): https://hyperphysics.gsu.edu/hbase/geoopt/camacc.html
- HyperPhysics, Thin Lens Equation (tier 2): https://hyperphysics.gsu.edu/hbase/geoopt/lenseq.html
- Nikon, NIKKOR Lens Glossary (tier 1, manufacturer documentation): https://imaging.nikon.com/imaging/lineup/lens/glossary/
- Fujifilm X, Lens options for close-up and macro photography (tier 2/3): https://fujifilm-x.com/en-gb/learning-centre/lens-options-for-close-up-and-macro-photography/

Could not be opened: Cambridge in Colour macro tutorial, Photonics Handbook thin lens formulas, B&H Explora extension tubes (all HTTP 403).
Independence: OpenStax and HyperPhysics are independent textbooks; the equation is standard physics. All numbers are our arithmetic from it.
Example values: the 50 mm lens and the coin are an example, labelled on screen; the thin-lens model is a simplification of a real thick lens.
