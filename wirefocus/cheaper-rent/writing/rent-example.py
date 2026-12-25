#!/usr/bin/env python3
"""Example maths for 'The Cheaper Rent' (all figures are our own assumptions, not data)."""
A = dict(rent=1400, utilities=200, parking=75, fee=50)       # the cheaper listing: every utility, parking and a monthly fee extra
B = dict(rent=1550, electricity=75)                          # the other listing: water, heat and parking included; electricity extra
a, b = sum(A.values()), sum(B.values())
print('rent gap / month', B['rent'] - A['rent'], '/ year', (B['rent'] - A['rent']) * 12)
print('A total / month', a, ' B total / month', b)
print('A costs more by / month', a - b, '/ year', (a - b) * 12)
assert (B['rent'] - A['rent'], (B['rent'] - A['rent']) * 12, a, b, (a - b) * 12) == (150, 1800, 1725, 1625, 1200)
