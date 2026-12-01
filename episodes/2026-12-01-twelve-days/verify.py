"""Every number in the twelve-days Short, computed.
Song (Frederic Austin's 1909 standard version, Wikipedia): on day d the true love sends gifts 1..d
again, so day d holds 1+2+...+d gifts (a triangular number) and the 12-day total is tetrahedral."""
import random
ok = True
def check(name, good, detail=""):
    global ok
    ok &= bool(good)
    print(f"{'OK ' if good else 'BAD'} {name} {detail}")

N = 12
gifts = ["partridge", "doves", "hens", "calling birds", "gold rings", "geese", "swans",
         "maids", "ladies", "lords", "pipers", "drummers"]
check("naive guess: each number once = 78", sum(range(1, N + 1)) == 78)
day = [sum(range(1, d + 1)) for d in range(1, N + 1)]
check("day 1 = 1, day 2 = 3, day 3 = 6", day[:3] == [1, 3, 6], str(day))
check("day 12 alone = 78 gifts", day[-1] == 78)
total = sum(day)
check("total = 364", total == 364)
check("formula 12*13*14/6 = 364", N * (N + 1) * (N + 2) // 6 == 364)
check("364 = 365 - 1 (one a day but one)", 365 - total == 1)
by_gift = [k * (N + 1 - k) for k in range(1, N + 1)]   # gift k comes on days k..12, k at a time
print(dict(zip(gifts, by_gift)))
check("partridge 12 days x 1 = 12", by_gift[0] == 12)
check("doves 11 days x 2 = 22", by_gift[1] == 22 and N + 1 - 2 == 11)
check("hens 10 days x 3 = 30", by_gift[2] == 30 and N + 1 - 3 == 10)
check("drummers only day 12: 12", by_gift[11] == 12)
check("max = geese and swans, 42 each (6 x 7 days, 7 x 6 days)", by_gift[5] == by_gift[6] == 42 == max(by_gift)
      and by_gift.count(42) == 2)
check("by-gift column sums to 364", sum(by_gift) == 364)
check("symmetric: pair ends, half = 12+22+30+36+40+42 = 182", by_gift == by_gift[::-1] and sum(by_gift[:6]) == 182 and 2 * 182 == 364)
# simulate: actually 'sing' the song and count every gift handed over
cnt = {}
for d in range(1, N + 1):
    for k in range(1, d + 1):
        cnt[k] = cnt.get(k, 0) + k
check("song simulation agrees", sum(cnt.values()) == 364 and [cnt[k] for k in range(1, 13)] == by_gift)
# random check of the formula for other lengths (100,000 random song lengths 1..400)
rng = random.Random(1); good = True
tri = [0]; tet = [0]
for n in range(1, 401): tri.append(tri[-1] + n); tet.append(tet[-1] + tri[-1])
for _ in range(100_000):
    n = rng.randint(1, 400); good &= tet[n] == n * (n + 1) * (n + 2) // 6
check("formula n(n+1)(n+2)/6 holds for 100,000 random song lengths", good)
# CTA: 24 days like an advent calendar
check("CTA answer: 24 days -> 2,600 gifts", 24 * 25 * 26 // 6 == 2600 == tet[24])
print("ALL OK" if ok else "SOME CHECKS FAILED")
