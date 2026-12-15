"""Every number in the cracker-ring Short ('Ring vs pairs: 4x the chance everyone gets a prize').

Model: 6 people, 6 crackers. Each cracker is pulled by two people and exactly one of them gets the
prize, 50/50 (Wikipedia: 'the person who ends up with the larger end ... keeps the contents').
'Everyone gets a prize' = every person wins at least one cracker. 6 wins over 6 people, so that
means everyone wins exactly one."""
import itertools, random, sys
from fractions import Fraction

ok = True
def check(name, got, want):
    global ok
    good = got == want
    ok &= good
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

def p_everyone(edges, n=6):
    good = 0
    for winners in itertools.product(*edges):
        good += len(set(winners)) == n
    return Fraction(good, 2 ** len(edges)), good

ring = [(i, (i + 1) % 6) for i in range(6)]
pairs = [(0, 1), (0, 1), (2, 3), (2, 3), (4, 5), (4, 5)]
pr, gr = p_everyone(ring)
pp, gp = p_everyone(pairs)
check("ring: ways a ring can land", 2 ** 6, 64)
check("ring: ways everyone gets one", gr, 2)
check("ring: chance everyone", pr, Fraction(1, 32))
check("ring: someone left out, 31 in 32", 1 - pr, Fraction(31, 32))
check("ring: someone left out %", round(float(1 - pr) * 100), 97)
check("pair happy (1-1 split) chance", Fraction(2, 4), Fraction(1, 2))
check("pairs: chance everyone", pp, Fraction(1, 8))
check("pairs vs ring", pp / pr, 4)
# expected number of people with nothing: the same 1.5 either way (each person: 1/4)
def exp_empty(edges):
    tot = 0
    for winners in itertools.product(*edges):
        tot += 6 - len(set(winners))
    return Fraction(tot, 2 ** len(edges))
check("ring expected empty-handed", exp_empty(ring), Fraction(3, 2))
check("pairs expected empty-handed", exp_empty(pairs), Fraction(3, 2))

# no way of pulling 6 crackers among 6 people beats 1 in 8: try every multiset of 6 pairs
allpairs = list(itertools.combinations(range(6), 2))
best = Fraction(0)
for combo in itertools.combinations_with_replacement(allpairs, 6):
    p, _ = p_everyone(combo)
    best = max(best, p)
check("best over all 38,760 ways to pull 6 crackers", best, Fraction(1, 8))

# simulation
random.seed(15)
N = 200_000
def sim(edges):
    hit = 0
    for _ in range(N):
        hit += len({random.choice(e) for e in edges}) == 6
    return hit / N
sr, sp = sim(ring), sim(pairs)
print(f"sim ring {sr:.4f} (1/32 = {1/32:.4f}), pairs {sp:.4f} (1/8 = {1/8:.4f}), ratio {sp/sr:.2f}")
check("sim ring near 1/32", abs(sr - 1 / 32) < 0.002, True)
check("sim pairs near 1/8", abs(sp - 1 / 8) < 0.003, True)
print("RESULT", "PASS" if ok else "FAIL")
sys.exit(0 if ok else 1)
