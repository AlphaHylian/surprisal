"""Every number in the brake-sixty Short (50 vs 60 km/h stopping), computed and simulated."""
import math, random, sys

ok = True
def check(name, got, want):
    global ok
    good = got == want
    ok &= good
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

G, MU, TR = 9.81, 0.7, 1.5          # Wikipedia 'Braking distance': mu 0.7 standard, 1.5 s perception-reaction
A = MU * G
ms = lambda kmh: kmh / 3.6
react = lambda kmh: ms(kmh) * TR
brake = lambda kmh: ms(kmh) ** 2 / (2 * A)
stop = lambda kmh: react(kmh) + brake(kmh)
for v in (50, 60):
    print(f"{v} km/h: reaction {react(v):.2f} m, braking {brake(v):.2f} m, total {stop(v):.2f} m")
check("reaction at 50 (m)", round(react(50)), 21)
check("reaction at 60 (m)", round(react(60)), 25)
check("braking at 50 (m)", round(brake(50)), 14)
check("braking at 60 (m)", round(brake(60)), 20)
check("stop at 50 (m)", round(stop(50)), 35)
check("stop at 60 (m)", round(stop(60)), 45)
check("braking grows with speed squared: (60/50)^2 = 1.44", round(brake(60) / brake(50), 2), 1.44)

def speed_at(kmh, d):
    """Speed (km/h) of a car at distance d after the hazard appears."""
    if d <= react(kmh): return kmh
    v2 = ms(kmh) ** 2 - 2 * A * (d - react(kmh))
    return math.sqrt(max(0, v2)) * 3.6
D = stop(50)
hit = speed_at(60, D)
print(f"60 car at {D:.2f} m: {hit:.2f} km/h; braked for {D - react(60):.2f} m of {brake(60):.2f} m")
check("hazard distance = 50 car's stop (m)", round(D), 35)
check("60 car's braking so far (m)", round(D - react(60)), 10)
check("60 car's impact speed (km/h)", round(hit), 43)
frac_brake = (D - react(60)) / brake(60)
lost = 1 - hit / 60
print(f"fraction of braking distance done {frac_brake:.3f}, fraction of speed lost {lost:.3f}")
check("about half its braking done", round(frac_brake, 1), 0.5)
check("lost under a third of its speed", lost < 1 / 3, True)

# Time-step simulation (1 ms) of both cars, to check the formula
def simulate(kmh, until):
    v, x, t, dt = ms(kmh), 0.0, 0.0, 0.001
    while x < until and v > 0:
        if t >= TR: v = max(0.0, v - A * dt)
        x += v * dt; t += dt
    return v * 3.6, x
v50, x50 = simulate(50, 1e9)
v60, _ = simulate(60, x50)
print(f"sim: 50 car stops at {x50:.2f} m; 60 car there at {v60:.2f} km/h")
check("sim impact speed (km/h)", round(v60), 43)

# Monte Carlo: 100,000 drivers/roads (reaction 1.0-2.0 s, mu 0.6-0.8): how fast is the 60 car where the 50 car stops?
random.seed(7)
hits = []
for _ in range(100_000):
    tr, mu = random.uniform(1.0, 2.0), random.uniform(0.6, 0.8)
    a = mu * G
    d = ms(50) * tr + ms(50) ** 2 / (2 * a)
    v2 = ms(60) ** 2 - 2 * a * (d - ms(60) * tr)
    hits.append(math.sqrt(max(0, v2)) * 3.6)
hits.sort()
print(f"MC 100,000: median {hits[50_000]:.1f} km/h, 5%-95% {hits[5_000]:.1f}-{hits[95_000]:.1f}")
check("MC: impact speed always above 35 km/h", hits[0] > 35, True)

# Energy at impact vs no braking at all
check("impact energy vs full 60 (%)", round(100 * hit ** 2 / 60 ** 2), 51)

print("ALL OK" if ok else "FAILED")
sys.exit(0 if ok else 1)
