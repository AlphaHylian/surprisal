"""Every number in the clink-rounds Short ('12 glasses: 2 minutes or 22 seconds?'), computed."""
import itertools, random, statistics, sys

ok = True
def check(name, got, want):
    global ok
    good = got == want
    ok &= good
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

n, sec = 12, 2
check("each person clinks", n - 1, 11)
check("counted from both sides", n * (n - 1), 132)
pairs = n * (n - 1) // 2
check("clinks", pairs, 66)
check("all pairs enumerated", len(list(itertools.combinations(range(n), 2))), 66)
check("one at a time, seconds", pairs * sec, 132)
check("= 2 min 12 s", divmod(pairs * sec, 60), (2, 12))
check("clinks at once (12 glasses)", n // 2, 6)
check("rounds at least 66 / 6", pairs // (n // 2), 11)
check("11 rounds x 2 s", 11 * sec, 22)

# circle method on a 6 + 6 table: seats form a loop (top row left->right, bottom row right->left).
# The host (seat 0) stays; everyone else moves one seat along the loop each round; clink straight across.
def table_rounds(n):
    people = list(range(n))
    rounds = []
    for r in range(n - 1):
        top, bottom = people[: n // 2], people[n // 2:][::-1]
        rounds.append({frozenset(p) for p in zip(top, bottom)})
        people = [people[0]] + [people[-1]] + people[1:-1]   # rotate everyone except the host
    return rounds
R = table_rounds(n)
allp = set().union(*R)
check("circle method rounds", len(R), 11)
check("moves between rounds (round 1 needs none)", len(R) - 1, 10)
check("each round: 6 clinks, everyone once", all(len(r) == 6 and len(set().union(*r)) == 12 for r in R), True)
check("distinct pairs covered", len(allp), 66)
check("no clink repeated", sum(len(r) for r in R), 66)
for m in (4, 6, 8, 10, 14, 20):
    Rm = table_rounds(m)
    check(f"circle method works for {m} people", len(set().union(*Rm)) == m * (m - 1) // 2 and len(Rm) == m - 1, True)

# random pairing: each round everyone grabs a random person they haven't clinked yet (greedy, in random order)
random.seed(11)
def random_rounds(n):
    left = {frozenset(p) for p in itertools.combinations(range(n), 2)}
    rounds = 0
    while left:
        rounds += 1
        free = list(range(n)); random.shuffle(free); used = set()
        for a in free:
            if a in used: continue
            opts = [b for b in free if b != a and b not in used and frozenset((a, b)) in left]
            if opts:
                b = random.choice(opts); used |= {a, b}; left.discard(frozenset((a, b)))
    return rounds
T = 100_000
sims = [random_rounds(n) for _ in range(T)]
mean = statistics.mean(sims)
p11 = sum(s == 11 for s in sims) / T
print(f"  random pairing, {T:,} dinners: mean {mean:.2f} rounds, min {min(sims)}, max {max(sims)}, done in 11: {p11:.4%}")
check("random pairing takes about 13 rounds (rounded)", round(mean), 13)
check("finishes in 11 about 1 in 200 dinners (1 in 150-250)", 150 <= 1 / p11 <= 250, True)
check("random pairing almost never finishes in 11 (under 1%)", p11 < 0.01, True)
print("ALL OK" if ok else "SOME CHECKS FAILED")
sys.exit(0 if ok else 1)
