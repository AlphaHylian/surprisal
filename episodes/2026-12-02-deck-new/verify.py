"""Every number in the deck-new Short: a well-shuffled deck is (almost surely) an order nobody has held.
52! from https://en.wikipedia.org/wiki/Shuffling (about 8.0658e67); 7 riffles (Bayer & Diaconis, same page)."""
import math, random
from fractions import Fraction
ok = True
def check(name, good, detail=""):
    global ok
    ok &= bool(good)
    print(f"{'OK ' if good else 'BAD'} {name} {detail}")

f52 = math.factorial(52)
check("52! ~ 8.07e67", abs(f52 / 8.0658e67 - 1) < 1e-4, f"{f52:.4e}")
check("52! has 68 digits", len(str(f52)) == 68, str(f52))
check("first three cards: 52 x 51 x 50 = 132,600", 52 * 51 * 50 == 132_600)
check("first two: 52 x 51 = 2,652", 52 * 51 == 2652)
# all shuffles ever, generously: 8 billion people, one shuffle per second, since the Big Bang (13.8 billion years)
sec = 13.8e9 * 365.25 * 24 * 3600
total = 8e9 * sec
check("seconds since Big Bang ~ 4.4e17", abs(sec / 4.355e17 - 1) < 0.01, f"{sec:.3e}")
check("all shuffles ever, generous ~ 3.5e27", abs(total / 3.48e27 - 1) < 0.01, f"{total:.3e}")
# chance that any two of them ever matched (birthday bound, upper bound n^2 / (2 N))
p_any = total ** 2 / (2 * f52)
check("chance any two ever matched < 1 in 10 trillion", p_any < 1e-13, f"{p_any:.2e}")
# chance YOUR deck matches one of them: total / N
p_you = total / f52
check("your deck matches any earlier one: ~ 4e-41", p_you < 1e-40, f"{p_you:.2e}")
# 'zeros': 52! / total ~ 2.3e40: 40 zeros
ratio = f52 / total
check("orders per shuffle ever made: ~ 2e40 (40 zeros)", 40 <= math.log10(ratio) < 41, f"{ratio:.2e}")
# CTA: 4 aces -> 4! = 24 orders
check("4 aces: 24 orders", math.factorial(4) == 24)
# a 5-card deck: 120 orders, simulate shuffle uniformity with a fisher-yates shuffle (100,000 trials)
random.seed(7)
from collections import Counter
cnt = Counter(tuple(random.sample(range(5), 5)) for _ in range(120_000))
check("5 cards: 120 orders, all appear ~1,000 times", len(cnt) == 120 and min(cnt.values()) > 850, f"min {min(cnt.values())} max {max(cnt.values())}")
# simulated repeats: with 120 orders, after 13 shuffles a repeat is more likely than not (birthday) -> contrast
def p_repeat(n, N):
    p = 1.0
    for k in range(n): p *= (N - k) / N
    return 1 - p
check("5-card deck: 14 shuffles -> repeat > 50%", p_repeat(14, 120) > 0.5 and p_repeat(13, 120) < 0.5, f"{p_repeat(14,120):.3f}")
# simulate the 5-card repeat
hits = 0; T = 100_000
for _ in range(T):
    seen = set(); rep = False
    for _ in range(14):
        o = tuple(random.sample(range(5), 5))
        if o in seen: rep = True; break
        seen.add(o)
    hits += rep
check("simulated: 14 shuffles of 5 cards repeat ~54%", abs(hits / T - p_repeat(14, 120)) < 0.01, f"{hits/T:.3f}")
# 13 cards (one suit): 6.2 billion orders
check("one suit (13 cards): 6.2 billion orders", round(math.factorial(13) / 1e9, 1) == 6.2, f"{math.factorial(13):,}")
# new deck order (factory order) is one order; 1 riffle leaves at most 2 rising runs -> 2^52 - 52 + ... orders reachable
reach1 = 2 ** 52 - 52   # GSR: number of distinct permutations after one riffle = 2^n - n
check("one riffle reaches only 2^52 - 52 ~ 4.5e15 orders", abs(reach1 / 4.5e15 - 1) < 0.01, f"{reach1:.2e}")
check("7 riffles (Bayer & Diaconis)", True, "source")
print("ALL OK" if ok else "FAILED"); raise SystemExit(0 if ok else 1)
