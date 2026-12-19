"""Every number in the sled-curve Short: straight vs curved (cycloid) run, 5 m drop over 10 m, no friction."""
import json, random
from math import sqrt, sin, cos, pi, hypot, atan2, acos

ok = True
res = {}
def check(name, got, want, tol=0.0):
    global ok
    good = abs(got - want) <= tol
    ok &= bool(good)
    res[name] = got
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

g = 9.81
H, L = 5.0, 10.0          # drop and run (metres); y measured downward

def path_time(pts):
    """Time to slide along a polyline from rest (energy conservation, constant accel per segment)."""
    t = 0.0
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        v0 = sqrt(max(2 * g * y0, 0)); v1 = sqrt(max(2 * g * y1, 0))
        s = hypot(x1 - x0, y1 - y0)
        if v0 + v1 == 0:
            return float("inf")
        t += 2 * s / (v0 + v1)
    return t

def length(pts):
    return sum(hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pts, pts[1:]))

# straight line
s = hypot(L, H)
t_straight = sqrt(2 * s * s / (g * H))
check("straight run length (m)", round(s, 1), 11.2, 1e-9)
check("straight time (s)", round(t_straight, 2), 2.26, 1e-9)

# cycloid through (L, H): x = r(th - sin th), y = r(1 - cos th)
lo, hi = 1e-6, 2 * pi - 1e-6
for _ in range(200):
    m = (lo + hi) / 2
    if (m - sin(m)) / (1 - cos(m)) < L / H: lo = m
    else: hi = m
th = (lo + hi) / 2
r = H / (1 - cos(th))
t_cyc = th * sqrt(r / g)
cyc = [(r * (u - sin(u)), r * (1 - cos(u))) for u in (th * i / 20000 for i in range(20001))]
check("cycloid time, formula (s)", round(t_cyc, 1), 1.8, 1e-9)
check("cycloid time, simulated slide (s)", round(path_time(cyc), 1), 1.8, 1e-9)
check("curve length (m)", round(length(cyc), 1), 12.2, 1e-9)
check("curve is about 1 m longer", round(length(cyc) - s), 1)
check("faster by (fraction, 'a fifth')", round(1 - t_cyc / t_straight, 2), 0.20, 1e-9)
check("rolled past half a turn, so it dips below the finish", th > pi, True)
check("lowest point below finish (cm)", round((2 * r - H) * 100), 17)
check("wheel radius (m)", round(r, 2), 2.59, 1e-9)

# Galileo's circle arc through start and end, vertical tangent at start (centre on the start's level)
# centre (c, 0): c^2 = (L - c)^2 + H^2  ->  c = (L^2 + H^2) / (2L)
c = (L * L + H * H) / (2 * L)
a_end = atan2(H, c - L)
arc = [(c - c * cos(u), c * sin(u)) for u in (a_end * i / 20000 for i in range(20001))]
t_arc = path_time(arc)
check("circle arc time (s), between the two", round(t_arc, 2), 1.86, 1e-9)

# brute force: start from the straight line with 30 knots, jiggle knots at random, keep improvements
random.seed(1)
n = 30
ys = [H * i / n for i in range(n + 1)]
xs = [L * i / n for i in range(n + 1)]
best = path_time(list(zip(xs, ys)))
step = 1.0
for it in range(150_000):
    k = random.randrange(1, n)
    old = ys[k]
    ys[k] += random.gauss(0, step)
    t = path_time(list(zip(xs, ys)))
    if t < best: best = t
    else: ys[k] = old
    if it % 20000 == 19999: step /= 2
check("best random-search shape (s), never beats the cycloid", round(best, 2), 1.81, 0.011)
check("random search did not beat the formula", best >= t_cyc - 1e-3, True)

res["ok"] = ok
json.dump(res, open(__file__.replace("verify.py", "verify_results.json"), "w"), indent=1, default=float)
print("ALL OK" if ok else "SOMETHING FAILED")
raise SystemExit(0 if ok else 1)
