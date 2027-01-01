# 02 Claim ledger: payday-balance

No outside fact is narrated. Every number is example maths about one made-up payday, labelled "Example" on screen and in the description. (Revised after review round 1: bills $430, $420 left, $30 a day, $60 dinner.)

| ID | Claim | Type | Sources | Evidence | Uncertainty | Safe to narrate | Used in |
|---|---|---|---|---|---|---|---|
| C01 | Your bank app shows $1,800 on payday | A | assumption | made-up take-home paycheck | n/a | Yes, "Example" on screen | L01, L09 |
| C02 | Rent takes $950 next week | A | assumption | made-up figure | n/a | Yes | L04 |
| C03 | Car, insurance and phone take $430 more | A/D | assumption + arithmetic | 250 + 120 + 60 = 430; the three amounts shown as labels | Low | Yes | L05 |
| C04 | None of them has left your account yet | A | assumption | part of the example: bills due before the next paycheck, not yet paid | n/a | Yes | L06 |
| C05 | $1,800 shrinks to $420 | D | arithmetic | 1800 - 950 - 430 = 420 | Low | Yes | L07 |
| C06 | It has to last fourteen days until the next paycheck | A | assumption | paid every two weeks | n/a | Yes | L08 |
| C07 | $30 a day | D | arithmetic | 420 / 14 = 30 | Low | Yes | L10 |
| C08 | That payday dinner out ($60, shown on screen) ate two of those days | A/D | assumption + arithmetic | 60 / 30 = 2 | Low | Yes | L11 |
| C09 | People generally overestimate how much of a paycheck is free to spend | F? | none opened | not researched (hosts refused) | High | **No** | not used |

Checked: `python3 -c "b=950+250+120+60; print(b, 1800-b, (1800-b)/14, 60/((1800-b)/14))"` -> 1380 420 30.0 2.0.
Opinions and scenario (no row): L02 (dinner feels fine), L03 (the number can't show what is waiting), L09 (you never had $1,800 to spend: follows from C05), L12-L13 (the push), L14 (payoff: "the number your balance was never going to show"; about the balance, not every app).
