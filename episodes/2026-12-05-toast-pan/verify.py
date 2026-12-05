"""Toast puzzle: n slices, a pan with room for k, each side takes 1 minute. Fastest = max(2, ceil(2n/k)) minutes.
Brute force over every schedule (breadth-first over states) to prove it; naive batches take 2*ceil(n/k)."""
from itertools import combinations
from math import ceil

def fastest(n, k):
    # state: tuple of sides done per slice (0,1,2). Each minute, pick up to k slices with < 2 sides and toast one side each.
    start, goal = (0,) * n, (2,) * n
    frontier, seen, t = {start}, {start}, 0
    while goal not in frontier:
        t += 1
        nxt = set()
        for s in frontier:
            open_ = [i for i in range(n) if s[i] < 2]
            for r in range(1, min(k, len(open_)) + 1):
                for pick in combinations(open_, r):
                    l = list(s)
                    for i in pick: l[i] += 1
                    u = tuple(sorted(l))
                    if u not in seen: seen.add(u); nxt.add(u)
        frontier = nxt
    return t

for k in (2, 3):
    for n in range(1, 9):
        f = fastest(n, k); naive = 2 * ceil(n / k); rule = max(2, ceil(2 * n / k))
        print(f"k={k} n={n}: fastest {f} min, naive {naive}, rule {rule}")
        assert f == rule
assert fastest(3, 2) == 3 and 2 * ceil(3 / 2) == 4   # the video: 3 vs 4
assert fastest(5, 2) == 5 and 2 * ceil(5 / 2) == 6   # 5 slices: 5 vs 6
assert 3 * 2 == 6 and 6 / 2 == 3                     # 6 sides, 2 per minute
assert 5 * 2 == 10

# The on-screen schedule works: minute 1 A1 B1, minute 2 A2 C1, minute 3 B2 C2
sched = [("A", "B"), ("A", "C"), ("B", "C")]
done = {"A": 0, "B": 0, "C": 0}
for m in sched:
    assert len(m) <= 2 and len(set(m)) == len(m)
    for s in m: done[s] += 1
assert all(v == 2 for v in done.values())
# naive: the pan sits half empty for 2 of 4 minutes
naive = [("A", "B"), ("A", "B"), ("C",), ("C",)]
print("empty spot-minutes naive:", sum(2 - len(m) for m in naive), "smart:", sum(2 - len(m) for m in sched))
print("ALL OK")
