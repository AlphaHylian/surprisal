"""Every number in the tree-lights Short ('5 ft vs 7 ft: 2x the lights'), computed and simulated."""
import math, random

ok = True
def check(name, got, want, tol=0):
    global ok
    good = abs(got - want) <= tol if isinstance(want, (int, float)) and not isinstance(want, bool) else got == want
    ok &= good
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

FT = 30.48  # cm
# the shop rule (1000bulbs: "100 mini lights per vertical foot")
check("rule 5 ft", 100 * 5, 500)
check("rule 7 ft", 100 * 7, 700)
check("rule: 7 ft gets % more", round((700 / 500 - 1) * 100), 40)

# example tree: 5 ft tall, 100 cm across at the base (a typical slim-to-medium tree); same shape scaled
H5, R5 = 5 * FT, 50.0
def cone_area(h, r):
    return math.pi * r * math.hypot(h, r)
A5 = cone_area(H5, R5)
check("5 ft cone surface m2 (rounded 0.5)", round(A5 / 1e4 * 2) / 2, 2.5)
patch = A5 / 500
check("patch per light cm2", round(patch), 50)
check("patch side cm", round(math.sqrt(patch)), 7)

k = 7 / 5
check("height ratio", k, 1.4, 1e-12)
A7 = cone_area(H5 * k, R5 * k)
check("area ratio", round(A7 / A5, 4), 1.96)
need7 = 500 * A7 / A5
check("lights needed on 7 ft", round(need7), 980)
check("rule gives % fewer than needed", round((1 - 700 / need7) * 100), 29)
check("double height -> x lights", round(cone_area(2 * H5, 2 * R5) / A5, 6), 4.0)

# metric
check("5 ft in m", round(5 * FT / 100, 1), 1.5)
check("7 ft in m", round(7 * FT / 100, 1), 2.1)

# Monte Carlo: sample 200,000 points in a bounding box around each unrolled cone (a fan/sector),
# estimate the fan area, and check the ratio
def fan_area_mc(h, r, n=200_000, seed=1):
    s = math.hypot(h, r)                 # slant = fan radius
    theta = 2 * math.pi * r / s          # fan angle
    rnd = random.Random(seed)
    hit = 0
    for _ in range(n):
        x, y = rnd.uniform(-s, s), rnd.uniform(-s, s)
        if x * x + y * y <= s * s:
            a = math.atan2(y, x) % (2 * math.pi)
            if a <= theta:
                hit += 1
    return hit / n * (2 * s) ** 2
m5, m7 = fan_area_mc(H5, R5), fan_area_mc(H5 * k, R5 * k, seed=2)
print(f"MC fan areas: {m5:.0f} vs exact {A5:.0f}; {m7:.0f} vs {A7:.0f}; ratio {m7/m5:.3f}")
check("MC area ratio ~1.96", round(m7 / m5, 1), 2.0)

# a spiral of lights on each tree with the same gap between turns (measured along the surface):
# its length ~ area / gap, so the ratio is again 1.96, whatever the gap
def spiral_length(h, r, gap, steps=200_000):
    s = math.hypot(h, r)
    turns = s / gap
    L = 0.0; px = py = pz = None
    for i in range(steps + 1):
        u = i / steps                    # 0 at the top, 1 at the base
        ang = 2 * math.pi * turns * u
        rad = r * u
        x, y, z = rad * math.cos(ang), rad * math.sin(ang), h * (1 - u)
        if px is not None:
            L += math.dist((x, y, z), (px, py, pz))
        px, py, pz = x, y, z
    return L
g = 7.0
l5, l7 = spiral_length(H5, R5, g), spiral_length(H5 * k, R5 * k, g)
print(f"spiral at {g} cm gap: {l5/100:.1f} m vs {l7/100:.1f} m, ratio {l7/l5:.3f}; area/gap {A5/g/100:.1f} m")
check("spiral length ratio", round(l7 / l5, 2), 1.96)

print("ALL OK" if ok else "SOMETHING FAILED")
import sys; sys.exit(0 if ok else 1)
