"""Every number in the gift-box Short ('Same gift, cube box or flat box: one needs a third less paper'), computed.
Wrapping model (the standard wrap): the sheet goes around the box (perimeter of the cross-section, no overlap)
and is long enough to fold over both ends: box length + the smaller cross-section side (half of it at each end)."""
import itertools, random, sys

ok = True
def check(name, got, want):
    global ok
    good = got == want
    ok &= good
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

def sheet(dims):
    """Smallest sheet over the 3 ways to choose the box's long axis. Returns (area, w, h)."""
    best = None
    for l, a, b in itertools.permutations(dims):
        w, h = 2 * (a + b), l + min(a, b)
        if best is None or w * h < best[0]:
            best = (w * h, w, h)
    return best

def surface(d):
    a, b, c = d
    return 2 * (a * b + b * c + a * c)

FLAT, CUBE = (50, 40, 4), (20, 20, 20)
check("flat volume (cm^3)", 50 * 40 * 4, 8000)
check("cube volume (cm^3)", 20 ** 3, 8000)
check("8 litres", 8000 // 1000, 8)
check("flat sheet", sheet(FLAT), (4752, 88, 54))
check("cube sheet", sheet(CUBE), (3200, 80, 40))
check("cube sheet saves (%)", round(100 * (1 - 3200 / 4752)), 33)
check("about a third", abs((1 - 3200 / 4752) - 1 / 3) < 0.01, True)
check("flat top face", 50 * 40, 2000)
check("flat top + bottom", 2 * 50 * 40, 4000)
check("flat surface", surface(FLAT), 4720)
check("cube face", 20 * 20, 400)
check("cube surface", surface(CUBE), 2400)
check("flat: share of surface on top+bottom (%)", round(100 * 4000 / 4720), 85)
# wrong orientation of the flat box (around the thin side) is worse:
check("flat wrapped around its thin side", 2 * (50 + 40) * (4 + 40), 7920)

# Among all whole-cm boxes of exactly 8,000 cm^3, which needs the least paper and least surface?
boxes = [(a, b, 8000 // (a * b)) for a in range(1, 8001) for b in range(a, 8001)
         if 8000 % (a * b) == 0 and 8000 // (a * b) >= b]
best_sheet = min(boxes, key=lambda d: sheet(d)[0])
best_surf = min(boxes, key=surface)
check("least surface of 8 L boxes", best_surf, (20, 20, 20))
print(f"  least sheet of 8 L whole-cm boxes: {best_sheet} -> {sheet(best_sheet)[0]} cm^2 (cube 3200)")

# Simulation: 100,000 random boxes of 8 L; how often does the cube need less paper? average saving?
random.seed(9)
wins = 0; save = 0.0; N = 100_000
for _ in range(N):
    a, b = random.uniform(3, 60), random.uniform(3, 60)
    c = 8000 / (a * b)
    s = sheet((a, b, c))[0]
    wins += s > 3200 - 1e-9
    save += 1 - 3200 / s
print(f"  sim: {N:,} random 8-litre boxes: cube needs no more paper in {wins/N:.1%}; average cube saving {save/N:.0%}")
# The ends of the sheet: the tightest wrap for a cube actually comes from the 'around + one side' sheet.
print("ALL OK" if ok else "FAILED")
sys.exit(0 if ok else 1)
