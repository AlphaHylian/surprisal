"""Every number in the tin-turns Short ('Take turns vs ABBA'), computed and simulated.

Model: two kids, 8 chocolates, both rank them the same way. Each pick takes the best one left.
Point values: linear (best 8 ... worst 1) and squared (best 64 ... worst 1)."""
import random, json, sys

ok = True
def check(name, got, want):
    global ok
    good = got == want
    ok &= good
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

def split(order, values):
    vals = sorted(values, reverse=True)
    a = sum(v for c, v in zip(order, vals) if c == "A")
    b = sum(v for c, v in zip(order, vals) if c == "B")
    return a, b

lin = list(range(1, 9))
sq = [v * v for v in lin]
TURNS, ABBA2, TM = "ABABABAB", "ABBAABBA", "ABBABAAB"

check("take turns, linear: A, B", split(TURNS, lin), (20, 16))
check("take turns: A's picks", [v for c, v in zip(TURNS, sorted(lin, reverse=True)) if c == "A"], [8, 6, 4, 2])
check("take turns: A wins every pair by 1, total gap", 20 - 16, 4)
check("ABBA ABBA, linear", split(ABBA2, lin), (18, 18))
check("squared values: best worth", max(sq), 64)
check("ABBA ABBA, squared", split(ABBA2, sq), (106, 98))
check("take turns, squared", split(TURNS, sq), (120, 84))
check("ABBA BAAB (Thue-Morse), linear", split(TM, lin), (18, 18))
check("ABBA BAAB (Thue-Morse), squared", split(TM, sq), (102, 102))
# the doubling rule: copy the order and swap the letters
def thue(k):
    s = "A"
    for _ in range(k):
        s += s.translate(str.maketrans("AB", "BA"))
    return s
check("A -> AB -> ABBA -> ABBABAAB", [thue(i) for i in range(4)], ["A", "AB", "ABBA", "ABBABAAB"])
# with 16 chocolates even cubed values tie (Prouhet-Tarry-Escott)
cube16 = [v ** 3 for v in range(1, 17)]
a, b = split(thue(4), cube16)
check("16 chocolates, cubed values tie", a == b, True)

# ---- simulation: 200,000 random tins (each chocolate gets a random value, both kids agree)
random.seed(17)
N = 200_000
gap = {TURNS: 0.0, ABBA2: 0.0, TM: 0.0}
wins = {TURNS: 0, ABBA2: 0, TM: 0}
for _ in range(N):
    vals = [random.expovariate(1) for _ in range(8)]
    tot = sum(vals)
    for o in gap:
        a, b = split(o, vals)
        gap[o] += (a - b) / tot
        wins[o] += a > b
res = {o: (round(100 * gap[o] / N, 1), round(100 * wins[o] / N, 1)) for o in gap}
print("simulation (first picker's average edge as % of the tin, % of tins first picker ends ahead):", res)
check("sim: take turns, first picker ahead in every tin", res[TURNS][1], 100.0)
check("sim: ABBA BAAB has the smallest edge", res[TM][0] < res[ABBA2][0] < res[TURNS][0], True)
check("sim: take turns edge rounds to 21% of the tin", round(res[TURNS][0]), 21)
check("sim: ABBA BAAB edge under 8%", res[TM][0] < 8, True)
print("ALL OK" if ok else "SOME CHECKS FAILED")
json.dump({"ok": ok, "sim": {k: v for k, v in res.items()}}, open(__file__.replace("verify.py", "verify_results.json"), "w"))
sys.exit(0 if ok else 1)
