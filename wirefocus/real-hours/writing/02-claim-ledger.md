# 02 Claim ledger: real-hours

No sourced factual claims: every number is an example assumption (A) or arithmetic on it (D). Labelled "Example" on screen in every scene with numbers and in the description.

| ID | Claim | Type | Sources | Evidence | Uncertainty | Safe to narrate | Used in |
|---|---|---|---|---|---|---|---|
| C01 | The jacket costs $120 | A | none (example) | Pretend price | n/a | Yes, as a scene in "you" voice; "Example" pill on screen | L01, L09 |
| C02 | You earn $20 an hour | A | none (example) | Said with "Say" | n/a | Yes with wording "Say you earn..." | L03, L04 |
| C03 | $120 / $20 = 6 hours | D | arithmetic | 120 / 20 = 6 | none | Yes | L03 |
| C04 | About a fifth of pay goes to taxes, leaving $16 an hour | A | none (example) | Pretend rate, said with "Say"; 20 x 0.8 = 16. Not a claim about any real tax rate | n/a | Yes with wording "Say about a fifth goes to taxes" | L05 |
| C05 | One unpaid hour a day for the drive to work and back | A | none (example) | Pretend commute, said as a condition of the example ("an hour a day"); on screen "+1 hr unpaid" | n/a | Yes, inside the example | L06 |
| C09 | A paid workday is 8 hours (9 with the unpaid drive) | A | none (example) | Pretend schedule, said aloud in L07 ("Eight paid hours plus that drive is nine"); on screen "8 paid hrs + 1 hr drive" | n/a | Yes, inside the example | L07, L09 |
| C06 | Spread over 9 hours, pay is close to $14 an hour | D | arithmetic | 8 h x $16 = $128 take-home a day; $128 / 9 h = $14.22 | none; "closer to fourteen" rounds down 22 cents | Yes: "closer to fourteen dollars" | L07, L08 |
| C07 | At $14 an hour the jacket takes more than eight hours to earn | D | arithmetic | 120 / 14.22 = 8.44 h (at a flat $14: 8.57 h) | none | Yes: "more than eight hours" | L08 |
| C08 | That is almost all you take home from one full day of work | D | arithmetic | $120 of $128 a day = 94% | none | Yes: "almost everything", "a full nine-hour day" | L09 |

Example maths checked twice: by hand above and by `python3 -c "k=160*.8; print(k, k/9, 120/(k/9), 120/k)"` -> 128.0, 14.22, 8.44, 0.94.

Sources opened: none (network policy, see 01-research.md). Pages that could not be opened: newsroom.aaa.com, mwg.aaa.com, www.bls.gov, www.federalreserve.gov, www.consumerfinance.gov, pmc.ncbi.nlm.nih.gov, www.nber.org, en.wikipedia.org, www.kbb.com, www.edmunds.com (all 2026-12-27).
