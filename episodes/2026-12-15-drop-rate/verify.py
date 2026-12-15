"""Every number in the drop-rate Short ('1% drop, 100 tries: 37% get nothing'), computed and simulated.

Model: each try is independent and drops the item with chance 1/100 (geometric distribution)."""
import math, random, sys, json

ok = True
def check(name, got, want):
    global ok
    good = got == want
    ok &= good
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

p = 0.01
miss = 1 - p
check("one try: miss chance %", round(miss * 100), 99)
check("two tries: still empty %", round(miss ** 2 * 100), 98)
check("100 tries: still empty %", round(miss ** 100 * 100), 37)
check("100 tries: have it %", round((1 - miss ** 100) * 100), 63)
check("more than a third empty", miss ** 100 > 1 / 3, True)
first = lambda target: math.ceil(math.log(1 - target) / math.log(miss))  # tries until P(have it) >= target
check("half the players by try", first(0.5), 69)
check("9 in 10 sure by try", first(0.9), 230)
check("99 in 100 by try (1 in 100 still grinding at 459)", first(0.99), 459)
check("still empty at try 458 is just over 1%", miss ** 458 > 0.01 and miss ** 459 < 0.01, True)
check("mean tries", round(1 / p), 100)
check("past 300 tries: about 1 in 20 (%)", round(miss ** 300 * 100), 5)
# CTA: 1-in-20 drop, 9 in 10 sure
check("CTA: 1-in-20, 9 in 10 sure by try", math.ceil(math.log(0.1) / math.log(0.95)), 45)
check("CTA: 44 tries isn't enough", 1 - 0.95 ** 44 < 0.9, True)

# ---- simulation: 200,000 players
random.seed(15)
N = 200_000
tries = []
for _ in range(N):
    k = 1
    while random.random() >= p:
        k += 1
    tries.append(k)
tries.sort()
sim = {
    "empty after 100 (%)": round(sum(t > 100 for t in tries) / N * 100, 1),
    "median": tries[N // 2],
    "90th pct": tries[int(N * 0.9)],
    "99th pct": tries[int(N * 0.99)],
    "mean": round(sum(tries) / N, 1),
    "past 300 (%)": round(sum(t > 300 for t in tries) / N * 100, 1),
}
print("simulation:", sim)
check("sim: empty after 100 rounds to 37%", round(sim["empty after 100 (%)"]) in (36, 37, 38), True)
check("sim: median near 69", abs(sim["median"] - 69) <= 3, True)
check("sim: 90th pct near 230", abs(sim["90th pct"] - 230) <= 6, True)
check("sim: mean near 100", abs(sim["mean"] - 100) <= 1.5, True)
sim2 = sum(any(random.random() < 0.05 for _ in range(45)) for _ in range(100_000)) / 100_000
print("sim CTA 1-in-20 with 45 tries:", sim2)
check("sim CTA: 45 tries of 1-in-20 >= ~90%", sim2 > 0.895, True)

# grid order used by the scene: 100 players, the try at which each gets it, from quantiles
grid = [first((i + 0.5) / 100) for i in range(100)]
print("players with it by try 100:", sum(g <= 100 for g in grid), "/ 100")
check("grid: 63 of 100 by try 100", sum(g <= 100 for g in grid), 63)
print("RESULT", "PASS" if ok else "FAIL")
sys.exit(0 if ok else 1)
