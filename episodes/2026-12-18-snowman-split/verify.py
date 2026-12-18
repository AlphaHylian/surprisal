"""Every number in the snowman-split Short: one big snowball vs 8 half-width ones from the same snow."""
import json, math
import numpy as np

ok = True
res = {}
def check(name, got, want, tol=1e-9):
    global ok
    good = abs(got - want) <= tol if isinstance(want, (int, float)) else got == want
    ok &= bool(good)
    res[name] = got
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

# Same snow: 8 balls half as wide. Volume scales with width cubed.
check("one half-width ball holds 1/8 of the snow", 0.5 ** 3, 1 / 8)
check("8 half-width balls = same snow", 8 * 0.5 ** 3, 1.0)
# Skin (surface) scales with width squared
check("one small ball has 1/4 of the skin", 0.5 ** 2, 1 / 4)
check("8 small balls have 2x the skin", 8 * 0.5 ** 2, 2.0)
# Works for any shape scaled by 1/2 (snowman of 3 balls, cube...): check on a cube and a 3-ball snowman
def snowman(scale):  # three stacked spheres, radii 30/20/12 cm times scale
    rs = np.array([30, 20, 12]) * scale
    return (4 / 3 * math.pi * rs ** 3).sum(), (4 * math.pi * rs ** 2).sum()
V1, S1 = snowman(1); V2, S2 = snowman(0.5)
check("3-ball snowman: 8 half-size ones = same snow", round(8 * V2 / V1, 12), 1.0)
check("3-ball snowman: 8 half-size ones = 2x skin", round(8 * S2 / S1, 12), 2.0)

# Peeling model: melting takes the same thickness off the surface per day (melt rate ~ skin)
peel = 1.0  # cm per day ("say 1 cm a day")
big_w, small_w = 60.0, 30.0
check("60 cm ball lasts (days)", (big_w / 2) / peel, 30)
check("30 cm balls last (days)", (small_w / 2) / peel, 15)
check("big lasts 2x as long", ((big_w / 2) / peel) / ((small_w / 2) / peel), 2.0)
# On day 15 the big one has radius 15 = a 30 cm ball, the size a small one started at
check("big ball width on day 15 (cm)", big_w - 2 * peel * 15, 30)

# Numerical simulation: melt rate = k * surface (dV/dt = -k S  <=>  dr/dt = -k)
def simulate(n_balls, r0, k=1.0, dt=1e-3):
    r, t = r0, 0.0
    snow = []
    while r > 0:
        snow.append((t, n_balls * 4 / 3 * math.pi * r ** 3))
        V = 4 / 3 * math.pi * r ** 3 - k * 4 * math.pi * r ** 2 * dt
        r = (3 * V / (4 * math.pi)) ** (1 / 3) if V > 0 else 0
        t += dt
    return t, snow
tb, sb = simulate(1, 30.0); ts, ss = simulate(8, 15.0)
check("ODE sim: big ball lifetime (days)", round(tb, 1), 30.0, 0.15)
check("ODE sim: small balls lifetime (days)", round(ts, 1), 15.0, 0.15)
day1_big = sb[0][1] - [v for t, v in sb if t >= 1][0]
day1_small = ss[0][1] - [v for t, v in ss if t >= 1][0]
check("ODE sim: day-1 snow lost, small/big ~2", round(day1_small / day1_big, 2), 2.0, 0.1)

# Voxel simulation: peel one layer of exposed voxels per step (1 voxel = 1 cm)
from scipy import ndimage
def voxel_life(r):
    n = 2 * r + 3
    z, y, x = np.ogrid[:n, :n, :n]
    c = n // 2
    ball = (x - c) ** 2 + (y - c) ** 2 + (z - c) ** 2 <= r * r
    steps = 0
    while ball.any():
        ball = ndimage.binary_erosion(ball, structure=ndimage.generate_binary_structure(3, 1))
        steps += 1
    return steps
lb, ls = voxel_life(30), voxel_life(15)
print("voxel lifetimes:", lb, ls)
check("voxel sim: big lasts ~2x", round(lb / ls, 1), 2.0, 0.15)

res["ok"] = ok
json.dump(res, open(__file__.replace("verify.py", "verify_results.json"), "w"), indent=1, default=float)
print("ALL OK" if ok else "SOMETHING FAILED")
raise SystemExit(0 if ok else 1)
