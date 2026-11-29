"""Every number in the toilet-roll Short, computed.
A roll is 12 cm across (Wikipedia, Toilet paper) around a ~4 cm tube (1.6 in, retail listings).
Paper length = sum of the circumferences of every wrap; with a constant sheet thickness that is
proportional to the ring's area (R^2 - r^2). Checked both ways."""
import math, random
ok = True
def check(name, good, detail=""):
    global ok
    ok &= bool(good)
    print(f"{'OK ' if good else 'BAD'} {name} {detail}")

R, r = 6.0, 2.0            # cm radii: 12 cm roll, 4 cm tube
check("4 cm of paper on each side of the tube", R - r == 4)
outer, inner = 2 * math.pi * R, 2 * math.pi * r
check("outer wrap ~38 cm", round(outer) == 38, f"{outer:.1f}")
check("inner wrap ~13 cm", round(inner) == 13, f"{inner:.1f}")
check("outer wrap is 3x the inner one", abs(outer / inner - 3) < 1e-9)
full = R**2 - r**2; half_thick = 4**2 - r**2
check("full ring = 36 - 4 = 32", full == 32)
check("half thickness (radius 4) = 16 - 4 = 12", half_thick == 12)
left = half_thick / full
check("37.5% left -> '37%' said? use 'under 40%' / 62% used", abs(left - 0.375) < 1e-12, f"{left:.3%} left, {1-left:.1%} used")
check("62% used rounds correctly (62.5 -> said '62%' as truncation; also 'over 60%')", 0.62 <= 1 - left < 0.63)

def length(r_out, r_in=r, t=0.012):   # discrete spiral, t = sheet thickness in cm
    n = int(round((r_out - r_in) / t)); return sum(2 * math.pi * (r_in + (k + 0.5) * t) for k in range(n))
for t in (0.008, 0.012, 0.02):
    L, Lh = length(R, t=t), length(4.0, t=t)
    check(f"discrete wraps (sheet {t*10:.2f} mm): {L/100:.1f} m roll, half-thick has {Lh/L:.1%} left", abs(Lh / L - 0.375) < 0.002)
# simulate: 100,000 random roll sizes in the range real rolls come in, fraction left at half thickness
rng = random.Random(1); fr = []
for _ in range(100_000):
    Rr = rng.uniform(5.5, 6.5); rr = rng.uniform(1.9, 2.25)
    fr.append(((Rr + rr) / 2) ** 2 - rr**2); fr[-1] /= (Rr**2 - rr**2)
check("100,000 random real-ish rolls: at half thickness 34-40% left, never half", max(fr) < 0.41 and min(fr) > 0.33, f"{min(fr):.1%}-{max(fr):.1%}")
# the true halfway point
rh = math.sqrt((R**2 + r**2) / 2)
check("true half at radius sqrt(20) = 4.47 cm", abs(rh - 4.472) < 0.001, f"{rh:.3f}; thickness left {(rh-r)/(R-r):.0%}")
# CTA: a quarter of the thickness left -> radius 3 -> 9 - 4 = 5 of 32
q = (3**2 - r**2) / full
check("CTA answer: quarter thickness left -> 5/32 = 16%, about 1 in 6", abs(q - 5 / 32) < 1e-12 and round(1 / q) == 6, f"{q:.1%}")
print("ALL OK" if ok else "SOME CHECKS FAILED")
