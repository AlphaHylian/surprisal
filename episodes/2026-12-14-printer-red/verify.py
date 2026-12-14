"""Every claim in the printer-red Short ('No red ink. Prints red.'), computed and simulated.

Model: light is split into its red, green and blue thirds. White paper sends back all three.
Each ink is a filter that removes (absorbs) one third: cyan removes red, magenta green, yellow blue.
Inks printed on top of each other multiply their filters; screens add light.
Checked twice: with the ideal 3-band model, and with a smooth 400-700 nm spectrum
(Gaussian-edged inks, CIE-like Gaussian eye sensors), so the result doesn't hinge on the toy model."""
import math, random, sys

ok = True
def check(name, got, want):
    global ok
    good = got == want
    ok &= good
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

INK = {"cyan": (0, 1, 1), "magenta": (1, 0, 1), "yellow": (1, 1, 0)}  # what each lets back (R, G, B)
def on_paper(*inks):
    r = g = b = 1
    for i in inks:
        f = INK[i]; r *= f[0]; g *= f[1]; b *= f[2]
    return (r, g, b)
NAME = {(1, 0, 0): "red", (0, 1, 0): "green", (0, 0, 1): "blue", (0, 0, 0): "black", (1, 1, 1): "white",
        (1, 1, 0): "yellow", (0, 1, 1): "cyan", (1, 0, 1): "magenta"}

check("paper alone", NAME[on_paper()], "white")
check("cyan removes", [c for c, v in zip("RGB", INK["cyan"]) if v == 0], ["R"])
check("magenta removes", [c for c, v in zip("RGB", INK["magenta"]) if v == 0], ["G"])
check("yellow removes", [c for c, v in zip("RGB", INK["yellow"]) if v == 0], ["B"])
check("magenta + yellow", NAME[on_paper("magenta", "yellow")], "red")
check("cyan + yellow", NAME[on_paper("cyan", "yellow")], "green")
check("cyan + magenta (CTA answer)", NAME[on_paper("cyan", "magenta")], "blue")
check("all three (ideal)", NAME[on_paper("cyan", "magenta", "yellow")], "black")
# screen: red light + green light
add = tuple(min(1, a + b) for a, b in zip((1, 0, 0), (0, 1, 0)))
check("red + green light", NAME[add], "yellow")
# CTA: out of yellow -> which of red, green, blue can it still make?
can = [c for c, pair in {"red": ("magenta", "yellow"), "green": ("cyan", "yellow"), "blue": ("cyan", "magenta")}.items() if "yellow" not in pair]
check("out of yellow, still prints", can, ["blue"])

# ---- smooth-spectrum check
L = list(range(400, 701, 2))
def g(x, mu, s): return math.exp(-0.5 * ((x - mu) / s) ** 2)
eye = {"R": lambda l: g(l, 600, 30), "G": lambda l: g(l, 545, 30), "B": lambda l: g(l, 450, 25)}
def ink_T(center, width=45, depth=0.92):  # absorbs a band around `center`
    return lambda l: 1 - depth * g(l, center, width)
T = {"cyan": ink_T(620), "magenta": ink_T(540), "yellow": ink_T(440)}
def seen(*inks):
    out = {}
    for ch, f in eye.items():
        num = sum(f(l) * math.prod(T[i](l) for i in inks) for l in L)
        out[ch] = num / sum(f(l) for l in L)
    return out
for combo, want in [(("magenta", "yellow"), "R"), (("cyan", "yellow"), "G"), (("cyan", "magenta"), "B")]:
    s = seen(*combo)
    top = max(s, key=s.get)
    print(f"   {combo}: R {s['R']:.2f} G {s['G']:.2f} B {s['B']:.2f}")
    check(f"smooth spectrum {'+'.join(combo)} strongest", top, want)
s = seen("cyan", "magenta", "yellow")
print(f"   all three, real-ish inks: R {s['R']:.2f} G {s['G']:.2f} B {s['B']:.2f} (dark, not zero: 'muddy dark')")
check("CMY together: dark but not black (some light left)", 0.02 < max(s.values()) < 0.35, True)

# random-ink robustness: 100,000 random ink shapes (centres +-25 nm, widths 30-70 nm, depths 0.7-0.98)
rnd = random.Random(7)
wins = 0; N = 100_000
Lc = list(range(400, 701, 10))
eyeC = {ch: [f(l) for l in Lc] for ch, f in eye.items()}
for _ in range(N):
    cm, wm, dm = 540 + rnd.uniform(-25, 25), rnd.uniform(30, 70), rnd.uniform(0.7, 0.98)
    cy, wy, dy = 440 + rnd.uniform(-25, 25), rnd.uniform(30, 70), rnd.uniform(0.7, 0.98)
    tr = [(1 - dm * g(l, cm, wm)) * (1 - dy * g(l, cy, wy)) for l in Lc]
    vals = {ch: sum(a * b for a, b in zip(e, tr)) / sum(e) for ch, e in eyeC.items()}
    wins += max(vals, key=vals.get) == "R"
print(f"   magenta+yellow reads as mostly red in {wins}/{N} random ink shapes")
check("magenta+yellow red in >99% of random inks", wins / N > 0.99, True)

print("ALL OK" if ok else "SOMETHING FAILED")
sys.exit(0 if ok else 1)
