"""Every number in the short-straw Short ('Drawing straws with 5 friends: pull first, or wait till last?'), computed."""
import random, sys
from fractions import Fraction as F

ok = True
def check(name, got, want):
    global ok
    good = got == want
    ok &= good
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

N = 6  # you + 5 friends, 6 straws, 1 short
check("straws", 1 + 5, N)
check("pull first", F(1, N), F(1, 6))
check("reach 2nd pull (first missed)", F(5, 6), F(5, 6))
check("pull second", F(5, 6) * F(1, 5), F(1, 6))
check("pull third", F(5, 6) * F(4, 5) * F(1, 4), F(1, 6))
for k in range(1, N + 1):
    p = F(1)
    for j in range(k - 1):
        p *= F(N - 1 - j, N - j)       # earlier pullers all miss
    p *= F(1, N - k + 1)
    check(f"pull {k}: short chance", p, F(1, 6))
# going last: reaches you only if all five before you missed
reach_last = F(1)
for j in range(N - 1):
    reach_last *= F(N - 1 - j, N - j)
check("last: it reaches you", reach_last, F(1, 6))
check("last: never pull at all", 1 - reach_last, F(5, 6))
check("last: straw left is short when it reaches you", F(1, 1), F(1))

# Simulation: 600,000 draws, game stops at the short straw
random.seed(8)
T = 600_000
hits = [0] * N
reached_last = 0
for _ in range(T):
    straws = [1] + [0] * (N - 1)
    random.shuffle(straws)
    for k in range(N):            # pull in turn
        if straws[k]:
            hits[k] += 1
            break
    if not any(straws[:N - 1]):
        reached_last += 1
for k, h in enumerate(hits):
    print(f"  sim pull {k+1}: {h/T:.4f}")
    ok &= abs(h / T - 1 / 6) < 0.004
print(f"  sim: last person reached {reached_last/T:.4f}")
ok &= abs(reached_last / T - 1 / 6) < 0.004
# a row of straws laid out first gives the same thing: each spot 1/6
row = [0] * N
for _ in range(T):
    row[random.randrange(N)] += 1
ok &= all(abs(r / T - 1 / 6) < 0.004 for r in row)
print("ALL OK" if ok else "FAILED")
sys.exit(0 if ok else 1)
