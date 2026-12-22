import sys
def pmt(P,r,n): return P*r/(1-(1+r)**-n)
def sim(P,apr,years,extra_year=0.0,extra_month=0.0):
    r=apr/12; m=pmt(P,r,years*12); bal=P; k=0; I=0.0
    while bal>0.005:
        k+=1; i=bal*r; I+=i; pay=min(m+extra_month, bal+i); bal=bal+i-pay
        if extra_year and k%12==0 and bal>0: e=min(extra_year,bal); bal-=e
    return m,k,I
for P,apr in [(300000,.065),(300000,.07),(250000,.065),(400000,.065)]:
    m,k,I=sim(P,apr,30); r=apr/12
    print(f"P={P} apr={apr} pay={m:.2f} first-int={P*r:.2f} first-princ={m-P*r:.2f} months={k} interest={I:.0f}")
    m2,k2,I2=sim(P,apr,30,extra_year=m); print(f"  +1 payment/yr (at month 12,24..): months={k2} ({k2/12:.2f}y) interest={I2:.0f} saved={I-I2:.0f}")
    m3,k3,I3=sim(P,apr,30,extra_month=m/12); print(f"  +1/12 monthly: months={k3} ({k3/12:.2f}y) interest={I3:.0f} saved={I-I3:.0f}")
    # cumulative principal after first year and 5 years
    bal=P; pi=0
    for j in range(1,121):
        i=bal*r; bal-= (m-i)
        if j in (12,60,120): print(f"  after {j} months balance={bal:.0f} paid={m*j:.0f} principal paid={P-bal:.0f}")
