# 01 Research: Where the Payment Goes (topic minimalistic-graphics-0005, "Why One Extra Payment Changes the Loan")

Kind: **insight**. Rotation: the two newest rows of `wirefocus/LOG.md` (first-ring, bag-by-the-door) are both `motivation`, so this video is insight. Oldest unused insight topic: 0005 (returned once on 2026-12-19 because research was blocked; reserved again 2026-12-22).

## Topic check (step 0)
The single surprising true thing: on a standard 30-year home loan, almost all of an early monthly payment goes to interest, so the balance barely moves; an extra payment skips the interest and lands entirely on the balance, which is why one extra payment a year ends the loan years early. It can be shown (a payment splitting into a big interest block and a sliver of balance; a stack of 30 year-blocks losing its top). It rests on **a calculation labelled as illustrative** (the brief's allowed kind of basis for an insight topic): the standard fixed-rate amortization formula applied to one example loan, verified two independent ways (month-by-month simulation and the closed-form payment and term formulas) in `amortization-example.py`.

## Topic test (insight, `wirefocus.md` section 1)
1. Money: yes (home loan, interest).
2. Interesting fact or calculation: yes, an illustrative calculation: in the example, about $1,625 of a $1,896 first payment is interest (86%); a full year of payments (about $22,750) cuts the balance by about $3,350; one extra payment a year ends the loan 5 years 8 months early and avoids about $84,000 of interest.
3. "Wait, I do that": yes. People pay the loan, see it went through and never look at the split (L02 is the viewer's own habit, said as "you").
4. Could change a decision this week: yes, the viewer can look at their own statement's split, and see why an extra payment does more than its size. The script does not tell anyone to prepay (no advice); the description says Example only, not financial advice.
Not a repeat: no loan or debt video in the brief's "Already made or planned" list or in `wirefocus/LOG.md`. head-start is compounding on investing; this is interest on a debt.

## Sources tried (2026-12-22)
- Web search (lead only) returned lender and personal-finance pages describing extra principal payments (bankrate.com, experian.com, wellsfargo.com, chase.com, rocketmortgage.com). Snippets are not sources and none is cited.
- Could not be opened from this cloud session (network policy refuses the host): consumerfinance.gov (CFPB), wellsfargo.com, investor.gov, federalreserve.gov, bankrate.com, investopedia.com, fred.stlouisfed.org, sec.gov, en.wikipedia.org.
- Consequence: **no fact about the world is narrated.** No rate is called "typical" or "current", no study, no statistic about borrowers, no claim about what lenders do. Every number is example maths from the stated assumptions, labelled "Example" on screen and "Example only ... Not financial advice." in the description.

## Assumptions of the example (type A, shown on screen and in the description)
- $300,000 borrowed, fixed 6.5% a year, 30 years, monthly payments, standard amortization (each month's interest = balance x 6.5%/12; the payment covers that interest first, the rest reduces the balance).
- The extra payment is one more full monthly payment ($1,896.20) once a year (at the end of months 12, 24, ...), applied entirely to the balance, no fees or prepayment penalty.

## Sensitive points
- Wealth/financial-advice line (`wirefocus.md` 10.5 applies by spirit): no named lender, product or app; no promised return; no instruction to prepay. The description carries the assumption that the extra goes to principal and that real loans differ.
- Open question for the owner: whether to add an opened official source (for example CFPB's page on amortization) later; nothing in the narration depends on it.
