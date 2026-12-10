"""Every number in the chocolate-snaps Short ('24 squares of chocolate: snap rows first, or one by one?'), computed."""
import random, sys
from functools import lru_cache

ok = True
def check(name, got, want):
    global ok
    good = got == want
    ok &= good
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

R, Cc = 4, 6
check("squares in a 4 by 6 bar", R * Cc, 24)

# Rows first: 3 snaps make 4 strips of 6, then 5 snaps per strip
check("rows first: snaps to make strips", R - 1, 3)
check("snaps per strip of 6", Cc - 1, 5)
check("strip snaps total (4 strips x 5)", R * (Cc - 1), 20)
check("rows first total", (R - 1) + R * (Cc - 1), 23)
# Columns first, for the 'other way': 5 snaps make 6 strips of 4, 3 snaps each
check("columns first total", (Cc - 1) + Cc * (R - 1), 23)

# Every possible way (one piece per snap, no stacking): min and max number of snaps over all strategies
@lru_cache(None)
def snaps_range(a, b):
    if a * b == 1:
        return (0, 0)
    lo, hi = 10**9, -1
    for i in range(1, a):
        l1, h1 = snaps_range(i, b); l2, h2 = snaps_range(a - i, b)
        lo = min(lo, 1 + l1 + l2); hi = max(hi, 1 + h1 + h2)
    for j in range(1, b):
        l1, h1 = snaps_range(a, j); l2, h2 = snaps_range(a, b - j)
        lo = min(lo, 1 + l1 + l2); hi = max(hi, 1 + h1 + h2)
    return (lo, hi)
check("fewest snaps over every order", snaps_range(4, 6)[0], 23)
check("most snaps over every order", snaps_range(4, 6)[1], 23)
for a in range(1, 9):
    for b in range(1, 9):
        ok &= snaps_range(a, b) == (a * b - 1, a * b - 1)
print("OK every bar up to 8x8 needs exactly squares - 1 snaps, whatever the order" if ok else "BAD")

# Simulation: 100,000 random 'messy' breakings (random piece, random line)
random.seed(10)
T = 100_000
counts = set()
for _ in range(T):
    pieces = [(R, Cc)]; snaps = 0
    while True:
        breakable = [p for p in pieces if p[0] * p[1] > 1]
        if not breakable:
            break
        p = random.choice(breakable); pieces.remove(p)
        a, b = p
        lines = [("r", i) for i in range(1, a)] + [("c", j) for j in range(1, b)]
        kind, k = random.choice(lines)
        pieces += [(k, b), (a - k, b)] if kind == "r" else [(a, k), (a, b - k)]
        snaps += 1
    counts.add(snaps)
print(f"  sim: {T:,} random breakings, snap counts seen: {sorted(counts)}")
check("simulated snap counts", sorted(counts), [23])

# Pieces count: start 1, +1 per snap
check("pieces after 23 snaps", 1 + 23, 24)

# Wimbledon: 128-player single-elimination draw
players = 128
rounds = 0; n = players; matches = 0
while n > 1:
    matches += n // 2; n //= 2; rounds += 1
check("Wimbledon matches (64+32+16+8+4+2+1)", matches, 127)
check("Wimbledon rounds", rounds, 7)
check("players knocked out", players - 1, 127)

print("ALL OK" if ok else "FAILED")
sys.exit(0 if ok else 1)
