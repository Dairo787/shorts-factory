# 02 Claim ledger: thursday-night

No outside fact is narrated: no source could be opened (01-research.md). Every number is example maths about one made-up week.

| ID | Claim | Type | Sources | Evidence | Uncertainty | Safe to narrate | Used in |
|---|---|---|---|---|---|---|---|
| C01 | Example weekly budget for food and fun: $100 | A | assumption | made-up figure | n/a | Yes, labelled "Example" on screen | L08, label S1 |
| C02 | Forty dollars spent in four days (Mon-Thu, $10 a day) | A/D | assumption + arithmetic | 4 x 10 = 40 | n/a | Yes, "Example" on screen | L02 |
| C03 | Friday dinner $35, drinks $30, ride home $15; Saturday brunch $35; Sunday delivery $25 | A | assumption | made-up figures, shown as labels | n/a | Yes, "Example" on screen | L03-L05 labels |
| C04 | The weekend spent a hundred and forty dollars | D | arithmetic | 35 + 30 + 15 + 35 + 25 = 140 | Low | Yes | L06 |
| C05 | More than three times the four careful days | D | arithmetic | 140 / 40 = 3.5 | Low | Yes, "more than three times" | L07 |
| C06 | The week ends eighty dollars over budget | D | arithmetic | 40 + 140 = 180; 180 - 100 = 80 | Low | Yes | L08 |
| C07 | Every dollar of the overspend happened after Thursday | D | arithmetic | by Thursday 100 - 40 = 60 left (under budget); the 80 over arises only from weekend spending | Low | Yes | L09 |
| C08 | Skipping a coffee saves a few dollars | A | general, no figure | "a few dollars" is an everyday example, no price claimed | Low | Yes as example wording | L10 |
| C10 | One unplanned weekend can undo a month of skipped coffees | D | arithmetic on the example | "a few dollars" (say $3-4) x about 22 weekdays = about $66-88, less than the $140 weekend | Low (example, said with "can") | Yes | L11 |
| C09 | People in general spend more on weekends | F? | leads only (JPMorgan Chase Institute, Gallup, ONS) | not opened; leads disagree on size | High | **No** | not used |

Checked: by hand and with `python3 -c "w=4*10;e=35+30+15+35+25;print(w,e,e/w,w+e,w+e-100,100-w)"` -> 40 140 3.5 180 80 60.
Opinions (no row): L12 (the push), L13.
Pages that could not be opened: www.jpmorganchase.com (network policy). Not found: an opened source for any general weekend-spending finding.
