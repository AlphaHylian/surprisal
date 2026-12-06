"""Long-form: how many shots a group photo needs so nobody blinks (Svenson & Barnes model, CSIRO, Ig Nobel 2006).
Per person open P = 1 - x t (x = blinks/s, t = blink length), group P^n, shots k: 1 - (1 - P^n)^k."""
import json, math, random
from fractions import Fraction as Fr

R = {}
def chk(name, val, expect, tol=0.005):
    R[name] = val
    assert abs(val - expect) <= tol, (name, val, expect)
    print(f"{name}: {val}")

# chapter 2: one person
shut = Fr(10, 60) * Fr(1, 4)            # 10 blinks a minute, a quarter second each
assert 10 * Fr(1, 4) == Fr(5, 2)        # 2.5 s shut per minute
assert shut == Fr(1, 24)
p = 1 - shut                            # 23/24
chk("one_person_open", float(p), 0.96, 0.002)

# chapter 3: everyone at once
chk("two_people", float(p ** 2), 0.92, 0.005)      # 92%
assert 23 * 23 == 529 and 24 * 24 == 576           # the 24x24 grid: 529 of 576 cells
chk("n3", float(p ** 3), 0.88, 0.005); chk("n4", float(p ** 4), 0.84, 0.005)
chk("n10", float(p ** 10), 0.65, 0.005)
chk("n15", float(p ** 15), 0.53, 0.005)
first_below_half = next(n for n in range(1, 100) if p ** n < Fr(1, 2))
assert first_below_half == 17; R["first_below_half"] = 17
chk("n30", float(p ** 30), 0.28, 0.005)
chk("n50", float(p ** 50), 0.12, 0.005)
n100 = float(p ** 100); chk("n100", n100, 0.0142, 0.0005)
assert 69 < 1 / n100 < 72                        # 'about 1 in 70'

# chapter 4: how many shots (15 people)
q = 1 - p ** 15
chk("one_shot_fails", float(q), 0.47, 0.005)
for k, exp in [(1, 0.53), (2, 0.78), (3, 0.89), (4, 0.95), (5, 0.98)]:
    chk(f"shots{k}", float(1 - q ** k), exp, 0.006)
chk("five_all_fail", float(q ** 5), 0.02, 0.004)
assert 5 * 0.53 > 1                                 # the adding trap: 265%
need99 = math.ceil(math.log(0.01) / math.log(float(q)))
assert need99 == 7; R["need99_15"] = 7
# rule of thumb n/3 (rounded up) for groups 3..19 in good light
lo = min(1 - (1 - p ** n) ** math.ceil(n / 3) for n in range(3, 20))
hi = max(1 - (1 - p ** n) ** math.ceil(n / 3) for n in range(3, 20))
chk("rule3_lo", float(lo), 0.88, 0.006); chk("rule3_hi", float(hi), 0.99, 0.006)
# bad light: 15 blinks a minute -> 1 in 16 shut; rule n/2
pb = 1 - Fr(15, 60) * Fr(1, 4)
assert pb == Fr(15, 16)
chk("bad15_one_shot", float(pb ** 15), 0.38, 0.005)
lo2 = min(1 - (1 - pb ** n) ** math.ceil(n / 2) for n in range(3, 20))
R["rule2_lo"] = float(lo2); print("rule2 lo", float(lo2)); assert lo2 > 0.94

# where the rule breaks
for n, exp in [(30, 0.96), (60, 0.80), (90, 0.48)]:
    chk(f"rule_n{n}", float(1 - (1 - p ** n) ** (n // 3)), exp, 0.01)
p90 = float(p ** 90); chk("one_shot_90", p90, 0.02, 0.003)
need90 = math.ceil(math.log(0.01) / math.log(1 - p90)); R["need99_90"] = need90
assert 200 < need90 < 220; print("90 people need", need90)
assert abs(float(p) - (1 - 0.0417)) < 0.001         # 'shrinks by 4% per person'

chk("mid_blink_90", 90 / 24, 4, 0.3)   # about 4 people mid-blink
# chapter 6: burst vs spaced shots (Poisson blinks, 10/min, 0.25 s), 15 people, 5 shots
def sim(gap, trials=100_000, n=15, k=5, rate=10 / 60, dur=0.25, seed=7):
    rng = random.Random(seed)
    span = gap * (k - 1)
    clean_any = clean_first = 0
    for _ in range(trials):
        shots_ok = [True] * k
        for _person in range(n):
            # blinks that start in [-dur, span]
            t = -dur + rng.expovariate(rate)
            while t <= span:
                for i in range(k):
                    s = i * gap
                    if t <= s < t + dur:
                        shots_ok[i] = False
                t += rng.expovariate(rate)
        clean_any += any(shots_ok)
        clean_first += shots_ok[0]
    return clean_first / trials, clean_any / trials
one, spaced = sim(1.0)
_, burst = sim(0.1)
_, quarter = sim(0.3)
chk("sim_gap_0.3", quarter, spaced, 0.006)   # past a blink length, gaps behave independent
print(f"sim: one shot {one:.3f}, 5 shots 1 s apart {spaced:.3f}, 5 shots 0.1 s apart {burst:.3f}")
chk("sim_one_shot", one, 0.53, 0.01)
chk("sim_spaced", spaced, 0.98, 0.006)
R["sim_burst"] = burst
chk("sim_burst", burst, 0.90, 0.01)
# 4 extra frames over 0.4 s for the burst; mid-blink person still shut in next frames: blink 0.25 s > 0.1 s gap
assert 0.25 > 2 * 0.1

# chapter 7: face swap (each person needs one open frame among k)
one_person_all_shut = Fr(1, 24) ** 5
assert 24 ** 5 == 7_962_624                         # ~ one in 8 million
swap5 = float((1 - one_person_all_shut) ** 15)
chk("swap5", swap5, 0.999998, 0.0000005)
swap = {k: float((1 - Fr(1, 24) ** k) ** 15) for k in (1, 2, 3)}
print("swap 1/2/3 shots:", swap)
assert swap[2] < 0.99 <= swap[3]                     # CTA answer: 3 shots
chk("swap2", swap[2], 0.974, 0.001); chk("swap3", swap[3], 0.9989, 0.0002)
# Christmas lights: 50 bulbs in a chain, each 99%
chk("lights50", 0.99 ** 50, 0.61, 0.005)

chk("hour_shut_min", 2.5 * 60 / 60, 2.5, 0.001)
chk("double_squares", float((p ** 15) ** 2), 0.28, 0.005); assert p ** 30 == (p ** 15) ** 2
assert 0.45 < float(q) < 0.5                         # each shot fails a little under half the time
chk("210_shots_min", need90 / 60, 3.5, 0.001)
three = float(1 - q ** 3); two = float(1 - q ** 2)
assert abs(burst - three) < abs(burst - two) and abs(burst - three) < abs(burst - float(1 - q ** 5))   # burst ~ 3 independent shots
assert burst < float(1 - q ** 4)
chk("swap5_50", float((1 - one_person_all_shut) ** 50), 0.99999, 0.00001); assert (1 - one_person_all_shut) ** 50 > Fr(9999, 10000)
json.dump(R, open("verify_results.json", "w"), indent=1)
print("ALL CHECKS PASSED")
