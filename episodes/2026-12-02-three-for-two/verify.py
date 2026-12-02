"""Every number in the three-for-two Short: '3 for 2' (cheapest item free) vs 30% off.
Store rule (Ocado / Morrisons offer pages, fetched 2026-12-02): buy 3, the cheapest is free."""
import random
ok = True
def check(name, good, detail=""):
    global ok
    ok &= bool(good)
    print(f"{'OK ' if good else 'BAD'} {name} {detail}")

def three_for_two(prices):
    return min(prices) / sum(prices)          # share of the bill you save

# three equal gifts at 20: you pay 40 for 60 -> 33%
s = three_for_two([20, 20, 20])
check("equal prices: save 1/3 = 33%", round(s * 100) == 33, f"{s:.4f}")
check("33% beats 30%", s > 0.30)
check("pay 40 instead of 60", 60 - 20 == 40)
check("30% off 60 = pay 42", abs(60 * 0.7 - 42) < 1e-9)
# real basket: 30, 20, 10 -> the 10 is free
s2 = three_for_two([30, 20, 10])
check("30+20+10 = 60", 30 + 20 + 10 == 60)
check("free item 10 of 60 = 17%", round(s2 * 100) == 17, f"{s2:.4f}")
check("pay 50 vs 42 with 30% off: 8 more", 50 - 42 == 8)
# the rule: 3-for-2 saves cheapest/total, never more than 1/3 (all equal)
random.seed(1)
N = 200_000
best = 0; beat = 0
for _ in range(N):
    p = [random.uniform(5, 50) for _ in range(3)]
    s = three_for_two(p)
    best = max(best, s)
    beat += s > 0.30
check("never more than 1/3 (simulated)", best <= 1/3 + 1e-12, f"max {best:.4f}")
print(f"   random baskets (3 prices uniform 5-50): 3-for-2 beats 30% in {beat/N:.1%}")
# beats 30% only if cheapest > 30% of total; e.g. 20, 20, 14 -> 14/54 = 25.9% (doesn't); 20,20,18 -> 31%
check("20,20,18: 31% (beats)", round(three_for_two([20, 20, 18]) * 100) == 31)
check("20,20,17: 30% (ties)", round(three_for_two([20, 20, 17]) * 100) == 30)
check("20,20,14: 26% (loses)", round(three_for_two([20, 20, 14]) * 100) == 26)
# threshold: cheapest c with others a,b: c/(a+b+c) > 0.3  <=>  c > 3/7 (a+b)
check("rule: cheapest > 3/7 of the other two", abs(0.3 / 0.7 - 3 / 7) < 1e-12)
# with the other two at 20+20=40: c > 17.14
c = 3 / 7 * 40
check("other two 40 -> cheapest above 17.14", abs(c - 17.142857) < 1e-5, f"{c:.2f}")
# rule of thumb said in the video: the cheapest must cost at least ~ 43% of each of... keep simple:
# 'within about 15% of the others' for two equal items: 17.14/20 = 0.857
check("cheapest within ~15% of the other two (equal pair)", round((1 - c / 20) * 100) == 14, f"{1-c/20:.3f}")
# fraction of random baskets
check("random baskets: under 1 in 4 beat 30%", beat / N < 0.25, f"{beat/N:.3f}")
# only wanted 2? 3-for-2 on 2 x 20 + forced third (20): pay 40 for what you wanted anyway: 0% saving
check("only wanted 2 of 20: pay 40 either way, 30% off pays 28", 2 * 20 * 0.7 == 28)
print("ALL OK" if ok else "FAILED"); raise SystemExit(0 if ok else 1)
