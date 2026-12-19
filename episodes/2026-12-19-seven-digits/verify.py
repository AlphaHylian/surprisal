"""Every number in the seven-digits Short: why dividing by 7 keeps showing 1, 4, 2, 8, 5, 7."""
import json, random
from fractions import Fraction

ok = True
res = {}
def check(name, got, want):
    global ok
    good = got == want
    ok &= bool(good)
    res[name] = got
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

def long_div(n, d, k):
    """First k decimal digits of n/d and the remainder before each digit."""
    q, r = divmod(n, d)
    digits, rems = [], []
    for _ in range(k):
        rems.append(r)
        q2, r = divmod(r * 10, d)
        digits.append(q2)
    return q, "".join(map(str, digits)), rems

def period(n, d):
    _, _, rems = long_div(n, d, 4 * d)
    r0 = rems[d]                    # well inside the repeating part
    return rems[d + 1:].index(r0) + 1

q, dg, rems = long_div(1, 7, 12)
check("1/7 digits", dg, "142857142857")
check("1/7 remainders", rems[:6], [1, 3, 2, 6, 4, 5])
check("first step: 10/7 = 1 r 3", divmod(10, 7), (1, 3))
check("second step: 30/7 = 4 r 2", divmod(30, 7), (4, 2))
check("1/7 loop length", period(1, 7), 6)
q, dg, _ = long_div(100, 7, 6); check("100/7", f"{q}.{dg}", "14.285714")
q, dg, _ = long_div(50, 7, 6);  check("50/7", f"{q}.{dg}", "7.142857")
q, dg, _ = long_div(2, 7, 6);   check("2/7", f"{q}.{dg}", "0.285714")
check("remainders after dividing by 7 that aren't 0", sorted(set(rems[:6])), [1, 2, 3, 4, 5, 6])

# every amount that doesn't split evenly shows a rotation of 142857 (checked for 1..1,000,000 cents)
ring = "142857"
rots = {ring[i:] + ring[:i] for i in range(6)}
bad = 0
for cents in range(1, 1_000_001):
    if cents % 7 == 0:
        continue
    _, dg, _ = long_div(cents, 7, 6)
    bad += dg not in rots
check("amounts 1..1,000,000 not divisible by 7 that leave the ring", bad, 0)
random.seed(1)
bad = sum(long_div(n, 7, 6)[1] not in rots for n in (random.randrange(1, 10**12) for _ in range(200_000)) if n % 7)
check("200,000 random amounts up to 10^12 that leave the ring", bad, 0)

# 13: loop length 6, but two different loops (CTA answer)
check("CTA: 1/13 loop length", period(1, 13), 6)
check("1/13 digits", long_div(1, 13, 6)[1], "076923")
check("2/13 digits (the other loop)", long_div(2, 13, 6)[1], "153846")
loops13 = {frozenset(long_div(n, 13, 6)[2]) for n in range(1, 13)}
check("number of separate loops for 13", len(loops13), 2)
check("142857 x 7", 142857 * 7, 999999)

res["ok"] = ok
json.dump(res, open(__file__.replace("verify.py", "verify_results.json"), "w"), indent=1, default=str)
print("ALL OK" if ok else "SOMETHING FAILED")
raise SystemExit(0 if ok else 1)
