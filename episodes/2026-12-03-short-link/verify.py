"""Every number in the short-link episode, computed and simulated."""
import math, random

ok = True
def check(name, got, want):
    global ok
    good = got == want
    ok &= good
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

ALPHA = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
check("symbols per spot", len(ALPHA), 62)
N6 = 62 ** 6
print("62^6 =", N6)
check("over 56 billion (floor, billions)", N6 // 10**9, 56)
check("62^3 (three spots)", 62 ** 3, 238328)
N7 = 62 ** 7
print("62^7 =", N7)
check("7 chars ~3.5 trillion (trillions, 1 dp)", round(N7 / 1e12, 1), 3.5)
check("7 chars is 62x as many", N7 // N6, 62)

# Birthday bound: links needed for a 50% chance that two random codes clash
k50 = math.sqrt(2 * N6 * math.log(2))
print("k50 approx =", k50)
check("about 281,000 links (thousands)", round(k50 / 1000), 281)
# exact-ish: P(no clash) with k = 281,000 via log sum
def p_clash(k, N):
    return 1 - math.exp(sum(math.log1p(-i / N) for i in range(k)))
pc = p_clash(281_000, N6)
print("P(clash) at 281,000 =", pc)
check("coin flip at 281,000 (2 dp ~0.50)", round(pc, 2), 0.5)

# Simulation: 100,000 trials scaled down (same sqrt law): draw from N = 62^3 until a clash,
# check median draws ~ 1.1774*sqrt(N); then the scale law gives the 62^6 figure.
random.seed(1)
Ns = 62 ** 3
draws = []
for _ in range(100_000):
    seen = set(); n = 0
    while True:
        c = random.randrange(Ns); n += 1
        if c in seen: break
        seen.add(c)
    draws.append(n - 1)  # links issued before the clashing one
draws.sort()
med = draws[len(draws) // 2]
ratio = med / math.sqrt(Ns)
print("sim median links before clash, N=62^3:", med, "ratio to sqrt(N):", ratio)
check("simulated median within 2% of 1.1774*sqrt(N)", abs(ratio - 1.1774) / 1.1774 < 0.02, True)
# direct simulation at full size, 200 trials (each ~281k draws)
random.seed(2)
full = []
for _ in range(200):
    seen = set(); n = 0
    while True:
        c = random.randrange(N6)
        if c in seen: break
        seen.add(c); n += 1
    full.append(n)
full.sort()
print("full-size simulated median:", full[100])
check("full-size median within 10% of 281,000", abs(full[100] - 281_000) / 281_000 < 0.10, True)

# Counter: link number 1,000,000 in base 62
def b62(n):
    s = ""
    while n: n, r = divmod(n, 62); s = ALPHA[r] + s
    return s or "0"
check("1,000,000 in base 62", b62(1_000_000), "4c92")
check("decode back", sum(ALPHA.index(c) * 62 ** i for i, c in enumerate(reversed("4c92"))), 1_000_000)
check("largest 6-char counter", b62(N6 - 1), "ZZZZZZ")
check("counter never repeats (first 100,000 codes unique)", len({b62(i) for i in range(100_000)}), 100_000)

print("ALL OK" if ok else "SOMETHING FAILED")
raise SystemExit(0 if ok else 1)
