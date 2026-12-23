"""Every number in the paint-light Short: red + green light = yellow, red + green paint = dark brown.
Simple model: light mixing adds spectra; paint/filter mixing multiplies reflectances (each colour must survive
both pigments). CIE 1931 colour matching functions from the Wyman-Sloan-Shirley (2013) multi-lobe fit."""
import json, random
from math import exp

ok = True
res = {}
def check(name, got, want, tol=0.0):
    global ok
    good = abs(got - want) <= tol
    ok &= bool(good)
    res[name] = got
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

def g(l, mu, s1, s2):
    s = s1 if l < mu else s2
    return exp(-0.5 * ((l - mu) / s) ** 2)
def xbar(l): return 1.056*g(l,599.8,37.9,31.0) + 0.362*g(l,442.0,16.0,26.7) - 0.065*g(l,501.1,20.4,26.2)
def ybar(l): return 0.821*g(l,568.8,46.9,40.5) + 0.286*g(l,530.9,16.3,31.1)
def zbar(l): return 1.217*g(l,437.0,11.8,36.0) + 0.681*g(l,459.0,26.0,13.8)
L = list(range(380, 781, 1))

def XYZ(spec):  # spec: dict wavelength -> power (equal-energy illuminant x reflectance)
    X = sum(spec[l]*xbar(l) for l in L); Y = sum(spec[l]*ybar(l) for l in L); Z = sum(spec[l]*zbar(l) for l in L)
    return X, Y, Z
def to_srgb_lin(X, Y, Z):
    return (3.2406*X - 1.5372*Y - 0.4986*Z, -0.9689*X + 1.8758*Y + 0.0415*Z, 0.0557*X - 0.2040*Y + 1.0570*Z)
def hue_light(rgb):
    import colorsys
    r, g_, b = [max(0.0, c) for c in rgb]; m = max(r, g_, b)
    return colorsys.rgb_to_hsv(r/m, g_/m, b/m)

# 1. a screen: red + green light. sRGB (255,0,0) + (0,255,0) = (255,255,0) = yellow
check("screen red+green -> (R,G,B)", (255, 255, 0) == tuple(min(255, a+b) for a, b in zip((255,0,0),(0,255,0))), True)

# 2. yellow 580 nm light vs red+green: both stimulate L and M cones about equally -> same hue
def xy(X, Y, Z): return X/(X+Y+Z), Y/(X+Y+Z)
x5, y5 = xy(xbar(589), ybar(589), zbar(589))   # yellow (sodium line), Rayleigh match: 670 nm red + 546 nm green
R, G = xy(xbar(670), ybar(670), zbar(670)), xy(xbar(546), ybar(546), zbar(546))
# distance of pure 580 nm light from the straight line of all red+green mixes, in chromaticity units
dx, dy = G[0]-R[0], G[1]-R[1]
dist = abs(dx*(R[1]-y5) - dy*(R[0]-x5)) / (dx*dx+dy*dy) ** 0.5
print(f"   589 nm chromaticity ({x5:.3f}, {y5:.3f}); distance from the red-green mixing line {dist:.3f}")
check("589 nm yellow lies on the 670+546 nm red+green mixing line (< 0.01)", dist < 0.01, True)

# 3. paint model: red paint returns 9 in 10 of red light, 1 in 10 of the rest; green paint 9 in 10 of green, 1 in 10 of rest
def smooth(l, a, b, w=8):
    s = 1/(1+exp(-(l-a)/w)) * (1/(1+exp((l-b)/w)))
    return s
red = {l: 0.1 + 0.8*smooth(l, 600, 900) for l in L}
green = {l: 0.1 + 0.8*smooth(l, 495, 570) for l in L}
mix = {l: red[l]*green[l] for l in L}
white = {l: 1.0 for l in L}
Yw = XYZ(white)[1]
Yr, Yg, Ym = XYZ(red)[1]/Yw, XYZ(green)[1]/Yw, XYZ(mix)[1]/Yw
check("red paint: red light kept 9 in 10", round(red[650], 1), 0.9, 0.0)
check("red paint: green light kept 1 in 10", round(red[530], 1), 0.1, 0.0)
check("mix: red light survives 0.9 x 0.1 ~ 1 in 10", round(mix[650], 2), 0.09, 0.005)
check("mix: green light survives 0.1 x 0.9 ~ 1 in 10", round(mix[530], 2), 0.09, 0.005)
print(f"   brightness (luminance Y): red paint {Yr:.2f}, green paint {Yg:.2f}, mix {Ym:.3f}")
check("mix sends back about a tenth of the light (Y 0.06-0.12)", 0.06 <= Ym <= 0.12, True)
# light mix of the two paint colours instead (add): much brighter
check("light addition brighter than either paint", (Yr + Yg) > max(Yr, Yg), True)

# colour of the mix: Lab lightness and hue angle
def lab(X, Y, Z):
    Xn, Yn, Zn = XYZ(white)
    f = lambda t: t ** (1/3) if t > (6/29) ** 3 else t/(3*(6/29)**2) + 4/29
    fx, fy, fz = f(X/Xn), f(Y/Yn), f(Z/Zn)
    return 116*fy - 16, 500*(fx-fy), 200*(fy-fz)
import math
Lm, am, bm = lab(*XYZ(mix))
hm = math.degrees(math.atan2(bm, am)) % 360
print(f"   mix Lab: L*={Lm:.0f}, a*={am:.1f}, b*={bm:.1f}, hue {hm:.0f} deg")
check("mix is dark (L* < 45)", Lm < 45, True)
check("mix hue is a muddy brown/olive (hue 40-120 deg)", 40 <= hm <= 120, True)

# 4. Monte Carlo photons: each photon of a random colour bounces off both pigments
random.seed(1)
N = 200_000; back = 0; back_r = 0; n_r = 0
for _ in range(N):
    l = random.choice(L)
    if random.random() < red[l] and random.random() < green[l]:
        back += 1
        if l >= 620: back_r += 1
    if l >= 620: n_r += 1
check("simulated: share of photons back from the mix (~1 in 10)", round(back/N, 2), 0.09, 0.03)
check("simulated: red photons back (~1 in 10)", round(back_r/n_r, 2), 0.09, 0.01)

# 5. CTA: cyan ink + yellow ink: cyan absorbs red, yellow absorbs blue -> green remains
cyan = {l: 0.1 + 0.8*(1 - smooth(l, 590, 900)) for l in L}
yellow = {l: 0.1 + 0.8*smooth(l, 500, 900) for l in L}
cy = {l: cyan[l]*yellow[l] for l in L}
rgb = to_srgb_lin(*[v/Yw for v in XYZ(cy)])
hc = hue_light(rgb)[0]*360
print(f"   cyan x yellow hue {hc:.0f} deg (green = 120)")
check("CTA answer: cyan + yellow ink = green (hue 90-150)", 90 <= hc <= 150, True)

json.dump({"ok": ok, **{k: (v if not isinstance(v, bool) else v) for k, v in res.items()}},
          open(__file__.replace("verify.py", "verify_results.json"), "w"), indent=1)
print("ALL OK" if ok else "FAILED")
raise SystemExit(0 if ok else 1)
