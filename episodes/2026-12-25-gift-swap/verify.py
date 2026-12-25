"""Every number in the gift-swap Short: a stealing gift swap (white elephant / Yankee swap), 10 guests.
Model: 10 gifts worth $0-$100 (uniform), everyone agrees on the values. On your turn, steal the best open gift if it
beats $50 (what a wrapped one averages), otherwise unwrap. A robbed guest does the same but can't take
that turn's stolen gifts back. A gift stolen 3 times is locked. House rule: guest 1 may swap with anyone at the end."""
import json, random
random.seed(24)
ok, res = True, {}
def check(name, got, want, tol=0.0):
    global ok
    good = abs(got - want) <= tol
    ok &= bool(good); res[name] = round(got, 3)
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

def game(n, taste, cascade, final, cap=3):
    if taste: v = [[random.random() * 100 for _ in range(n)] for _ in range(n)]
    else:
        r = [random.random() * 100 for _ in range(n)]; v = [r] * n
    owner, has, st, nxt = {}, {}, [0] * n, 0
    for p in range(n):
        cur, moved = p, set()
        while True:
            av = [g for g in owner if g not in moved and st[g] < cap]
            b = max(av, key=lambda g: v[cur][g], default=None)
            if b is not None and v[cur][b] > 50 and (cascade or cur == p):
                vic = owner[b]; owner[b] = cur; has[cur] = b; st[b] += 1; moved.add(b); cur = vic
            else:
                owner[nxt] = cur; has[cur] = nxt; nxt += 1; break
    before = [v[p][has[p]] for p in range(n)]
    b = max(range(n), key=lambda g: v[0][g])
    if final and b != has[0]:
        q, a = owner[b], has[0]; has[0], has[q] = b, a
    return before, [v[p][has[p]] for p in range(n)]

def mean(N, *a):
    n = a[0]; s0, s1 = [0] * n, [0] * n
    for _ in range(N):
        x, y = game(*a)
        for i in range(n): s0[i] += x[i]; s1[i] += y[i]
    return [x / N for x in s0], [x / N for x in s1]

check("wrapped gift averages $50", sum(random.random() * 100 for _ in range(200000)) / 200000, 50, 0.3)
check("best of 9 open gifts averages $90 (100*9/10)", sum(max(random.random() for _ in range(9)) for _ in range(200000)) / 2000, 90, 0.2)
s0, s1 = mean(200000, 10, False, True, True)
print([round(x) for x in s0], [round(x) for x in s1])
check("first guest, no final swap ($)", s0[0], 28, 0.5)
check("last guest, no final swap ($)", s0[9], 77, 0.5)
check("last / first: nearly triple", s0[9] / s0[0], 2.75, 0.06)
check("first guest with a final swap ($)", s1[0], 91, 0.5)
check("last guest with a final swap ($)", s1[9], 57, 0.5)
# the winner doesn't depend on the details: group size, own tastes, whether robbed guests may steal
bad = 0
for n in (6, 10, 20):
    for taste in (False, True):
        for casc in (False, True):
            a, b = mean(6000, n, taste, casc, True)
            bad += (a.index(max(a)) != n - 1) + (b.index(max(b)) != 0)
check("rule variants where last (no swap) or first (swap) isn't best, of 24", bad, 0)
json.dump(res, open(__file__.replace("verify.py", "verify_results.json"), "w"), indent=1)
raise SystemExit(0 if ok else 1)
