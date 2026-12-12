"""Every number in the cookie-stagger Short ('Rows: 36, staggered: 42'), computed and simulated."""
import math, random, sys

ok = True
def check(name, got, want):
    global ok
    good = got == want
    ok &= good
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

D = 6.0          # cutter diameter, cm
S = 40.0         # dough square side, cm
R = D / 2

def rows_layout(W, H):
    return [(R + i * D, R + j * D) for j in range(int(H // D)) for i in range(int(W // D))]

def stagger_layout(W, H):
    pts, dy = [], D * math.sqrt(3) / 2
    j = 0
    while R + j * dy + R <= H + 1e-9:
        x0 = R if j % 2 == 0 else R + D / 2
        i = 0
        while x0 + i * D + R <= W + 1e-9:
            pts.append((x0 + i * D, R + j * dy)); i += 1
        j += 1
    return pts

def valid(pts, W, H):
    for (x, y) in pts:
        if x - R < -1e-9 or y - R < -1e-9 or x + R > W + 1e-9 or y + R > H + 1e-9:
            return False
    for a in range(len(pts)):
        for b in range(a + 1, len(pts)):
            if math.dist(pts[a], pts[b]) < D - 1e-9:
                return False
    return True

rows = rows_layout(S, S); stag = stagger_layout(S, S)
check("rows layout valid", valid(rows, S, S), True)
check("staggered layout valid", valid(stag, S, S), True)
check("rows: 6 across", int(S // D), 6)
check("rows: 6 down", int(S // D), 6)
check("rows: cookies", len(rows), 36)
check("seventh across doesn't fit (7 x 6 cm > 40)", 7 * D > S, True)
dy = D * math.sqrt(3) / 2
check("staggered row spacing, cm (1 dp)", round(dy, 1), 5.2)
check("rows sit % closer", round((1 - dy / D) * 100), 13)
check("staggered: rows in 40 cm", len({round(y, 6) for _, y in stag}), 7)
check("staggered: shifted row still fits 6 (3 + 6x6 = 39 <= 40)", R + D / 2 + 5 * D + R <= S, True)
check("staggered: cookies", len(stag), 42)
check("extra cookies", len(stag) - len(rows), 6)

# scrap between cookies (big sheet, per cookie cell)
cookie = math.pi * R * R
check("rows scrap %", round((1 - cookie / (D * D)) * 100), 21)
check("staggered scrap %", round((1 - math.pi / (2 * math.sqrt(3))) * 100), 9)
check("big sheet: staggered gets % more", round((2 / math.sqrt(3) - 1) * 100), 15)

# 'almost any sheet': every sheet size 30-60 cm by 30-60 cm (1 cm steps), best orientation of the stagger
def best_stagger(W, H):
    return max(len(stagger_layout(W, H)), len(stagger_layout(H, W)))
wins = ties = loses = 0; gain = []
for W in range(30, 61):
    for H in range(30, 61):
        a, b = len(rows_layout(W, H)), best_stagger(W, H)
        wins += b > a; loses += b < a; ties += b == a; gain.append(b / a)
n = wins + ties + loses
print(f"   sheets 30-60 cm: staggered more {wins}/{n} ({wins/n:.1%}), fewer {loses}, avg gain {sum(gain)/len(gain)-1:.1%}")
check("staggered ahead on >= 9 in 10 sheet sizes", wins / n >= 0.9, True)
check("average gain over those sheets about 12%", round((sum(gain) / len(gain) - 1) * 100), 12)

# Monte Carlo: random 6 cm cookie dropped on a big sheet tiled with each layout lands fully inside some cookie? (density)
random.seed(1)
def density_mc(layout_cell, trials=200_000):
    hits = 0
    for _ in range(trials):
        hits += layout_cell()
    return hits / trials
def sq_cell():
    x, y = random.uniform(0, D), random.uniform(0, D)
    return math.dist((x, y), (R, R)) <= R
def hex_cell():  # rectangle D x 2dy holds 2 cookies (centres (R,0),(R,2dy),(0,dy),(D,dy))
    x, y = random.uniform(0, D), random.uniform(0, 2 * dy)
    cs = [(R, 0), (R, 2 * dy), (0, dy), (D, dy)]
    return any(math.dist((x, y), c) <= R for c in cs)
dsq, dhex = density_mc(sq_cell), density_mc(hex_cell)
print(f"   simulated dough used: rows {dsq:.3f} (exact {math.pi/4:.3f}), staggered {dhex:.3f} (exact {math.pi/(2*math.sqrt(3)):.3f})")
check("simulated rows scrap ~21%", round((1 - dsq) * 100) in (21, 22), True)
check("simulated staggered scrap ~9%", round((1 - dhex) * 100) in (9, 10), True)

print("ALL OK" if ok else "SOME CHECKS FAILED")
sys.exit(0 if ok else 1)
