# 01 Research: payday-balance

Topic: minimalistic-graphics-0020 "The Confidence Gap Between Earned and Saved Money" (subarea "budgeting and taxes", an insight topic). Kind: **insight, kind fallback: none unused**. The rotation called for motivation (the two newest LOG rows were thursday-night and twenty-five-a-wear, both insight), but the queue holds no unused motivation topic, so the oldest unused insight topic was taken as WIREFOCUS.md says.
Rejected first this run for this video: 0017 "Why Starting Small Beats Waiting Big" (repeats head-start's early-start compounding, and too-late / future-self); 0018 "The Sneaky Cost of 'Just One Subscription'" (repeats only-eight-dollars' payoff, small charges adding up to "a monthly bill you never agreed to pay"); 0019 "Why People Spend More After a Bad Day" (its central claim is a research finding that cannot be verified: research hosts refused by the network policy).

## Topic check (wirefocus.md section 1, insight test)
1. Money: yes, budgeting.
2. One interesting principle or calculation: a calculation labelled as illustrative. A balance shows money that is already spoken for. In one made-up payday, $1,800 minus the bills due before the next paycheck ($950 rent + $430 car, insurance and phone = $1,380) leaves $420 for 14 days: $30 a day.
3. "Wait, I do that": yes. Seeing the payday balance and treating all of it as room (dinner out that night).
4. Changes a decision this week: yes. On the next payday, subtract every bill due before the following one and divide by the days.
Angle: the topic's "taxes" part is left out (the balance is already take-home pay); taxes would echo real-hours ("a fifth to taxes"). The queue's claim that "people often overestimate" what is free to spend is a general finding that could not be sourced, so it is not narrated; the video shows one made-up payday only.
Not a repeat: thursday-night (weekend vs weekdays), only-eight-dollars (small buys over a month), where-the-payment-goes (mortgage interest), real-hours (price in hours), salary (raise swallowed by lifestyle). None is about the balance showing money already owed.

## Sources
No finding is needed. A general "people overestimate spendable income" claim was not searched further: the session's network policy refuses the research hosts tried earlier this run (www.axios.com, www.bls.gov, www.federalreserve.gov, www.consumerfinance.gov, en.wikipedia.org, pmc.ncbi.nlm.nih.gov, www.nber.org, www.ftc.gov, www.census.gov), so no general claim is narrated.

## Example (assumptions, type A; arithmetic, type D)
Revised after review round 1 (the first draft used $490 of bills, $360 left, about $25 a day, a $50 dinner; moved off $25 to avoid echoing twenty-five-a-wear, posted the same day).
- Take-home paycheck: $1,800, paid every two weeks (14 days) (A).
- Bills due before the next paycheck: rent $950; car $250, insurance $120, phone $60 = $430 (A, D).
- 1,800 - 950 - 430 = $420 (D).
- 420 / 14 = $30 a day exactly (D).
- A $60 dinner = 60 / 30 = 2 days (A, D).
Checked in Python: `b=950+250+120+60; print(b, 1800-b, (1800-b)/14, 60/((1800-b)/14))` -> 1380 420 30.0 2.0.

## Sensitive points
- Money rules: no bank, app brand or product named ("your bank app" is generic); no promised saving; "Example only ... Not financial advice." in the description.
- Swearing: none.
