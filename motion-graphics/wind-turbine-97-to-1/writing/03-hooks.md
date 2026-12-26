# 03 Hooks: wind-turbine-97-to-1

## Spine
A large wind turbine's blades turn only about 12 times a minute, even though their tips already move at about 290 km/h, so the speed its generator needs is made inside the nacelle by a gearbox that turns the last shaft 97 times per blade turn, which spins the generator almost 1,200 times a minute. (Round 2: the earlier "because" was removed; no opened source says the tip speed is the reason the rotor is slow, ledger C13.)

## Structure
Tried two:
- **2 How something works** (chosen): the odd state first (slow blades, a generator that needs speed), then the chain: circle size -> tip speed -> slow, heavy shaft -> gearbox stages -> 97 to 1 -> generator speed. Payoff is the last step and lands on a number. Every beat is a counter or an exploded view.
- 8 Why it is like that ("Why do the blades turn so slowly?"): rejected, because no opened source states the design reason for the slow speed (ledger C13), so the payoff would rest on a guess.

Main turn: L04-L05 (slow at the hub, 290 km/h at the tip, about 35-45 %). Reveal: L09-L10 in the last 20 % (97 to 1, then almost 1,200 a minute, the same unit as L01's 12).

## Hooks (each 16 words or fewer)
| # | Family | Hook | First image | Gap |
|---|---|---|---|---|
| H1 | Strange fact | "A large wind turbine at full power turns its blades only 12 times a minute." | Three-blade rotor turning slowly, an rpm counter ticking to 12 | Then how does it make electricity fast enough? |
| H2 | Hidden state | "Behind a wind turbine's slow blades, a shaft is spinning 97 times faster." | Rotor turning, nacelle cut open, a small shaft blurring | How? Why that much? |
| H3 | Scale made physical | "Wind turbine blade tips move at about 290 kilometres an hour, on a lazy-looking rotor." | Tip dot racing round a circle, km/h counter | How can slow look fast? |
| H4 | Result first | "The generator in a wind turbine spins almost 20 times a second." | Generator rotor blurring, counter 0 to 20 | But the blades are slow... how? |
| H5 | Unexpected consequence | "Raindrops wear down the tips of blades that turn only 12 times a minute." | Rain streaks hitting a blade tip, coral wear mark | How can slow blades be hurt by rain? |
| H6 | Unusual problem | "A generator needs speed, but a wind turbine's blades turn once every five seconds." | Rotor and generator side by side, a five-second clock | How do you get speed from slow? |

Struck on honesty: "Wind turbines are slowed down on purpose so rain won't destroy them." Not in the ledger (C13).

## Scores (0-5; written by the writer, scored side by side; favourite H1 scored last)
| # | Att | Cur | Cla | Ori | Emo | Lead | Total | Honesty |
|---|---|---|---|---|---|---|---|---|
| H2 | 4 | 4 | 3 | 4 | 3 | 3 | 21 | pass |
| H3 | 4 | 3 | 3 | 3 | 3 | 3 | 19 | pass ("lazy-looking" is opinion, weak) |
| H4 | 3 | 3 | 4 | 3 | 2 | 3 | 18 | pass |
| H5 | 3 | 4 | 3 | 4 | 3 | 2 | 19 | pass, but line 2 has to backtrack to tip speed |
| H6 | 3 | 4 | 3 | 3 | 3 | 4 | 20 | pass (two numbers in the hook route) |
| H1 | 4 | 4 | 5 | 3 | 3 | 5 | 24 | pass |

5s: H1 clarity (a twelve-year-old gets "12 times a minute" with eyes closed), H1 lead-in (line 2 is the obvious next question: the generator needs speed).

## Choice
**H1**, 24/30, nothing under 3. It puts the subject and a concrete number on screen at once, starts the counter story at its smallest step (12 per minute) so every later number escalates, and line 2 ("Yet the generator it drives has to spin far faster") states the question. H2 gives away the 97 that should be the reveal.

## First frame
Frame 0: inside the navy card, a flat three-blade rotor on a tower (generic, no logo) is already turning; a mono rpm counter under the hub is counting up from 0 and lands on 12 on the word "12"; a corner label "5 MW" pops at 1.0 s. Kinetic keyword "WIND TURBINE" then "12" (amber, counting) under the captions.
