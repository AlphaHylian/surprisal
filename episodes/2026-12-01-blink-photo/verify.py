"""Every number in the blink-photo Short, computed and simulated.
Model (Piers Barnes & Nic Svenson, as given by Omni Calculator; rule of thumb as reported by kottke.org / SWPP):
a posing person blinks ~10 times a minute (15 in bad light), each blink 250 ms, so at a random instant
their eyes are shut with chance 10*0.25/60 = 1/24. Everyone open: (23/24)^n."""
import math, random
ok = True
def check(name, good, detail=""):
    global ok
    ok &= bool(good)
    print(f"{'OK ' if good else 'BAD'} {name} {detail}")

rate, dur = 10 / 60, 0.25
shut = rate * dur
check("2.5 s shut per minute", abs(10 * dur - 2.5) < 1e-12)
check("one moment in 24", abs(shut - 1 / 24) < 1e-12)
p1 = 1 - shut
check("one person open 23/24 = 96%", round(p1 * 100) == 96, f"{p1:.4f}")
p15 = p1 ** 15
check("15 people all open: 53%", round(p15 * 100) == 53, f"{p15:.4f}")
p30 = p1 ** 30
check("30 people all open: 28%", round(p30 * 100) == 28, f"{p30:.4f}")
fail = 1 - p15
check("one shot fails 47%", round(fail * 100) == 47, f"{fail:.4f}")
f5 = fail ** 5
check("all five fail: 2%", round(f5 * 100) == 2, f"{f5:.4f}")
check("at least one clean in 5: 98%", round((1 - f5) * 100) == 98, f"{1-f5:.4f}")
# the rule of thumb: n/3 shots in good light, n/2 in bad light (15 blinks/min), groups under 20
for n in range(3, 20):
    g = 1 - (1 - p1 ** n) ** math.ceil(n / 3)
    b = 1 - (1 - (1 - 15 / 60 * dur) ** n) ** math.ceil(n / 2)
    check(f"rule n={n}: good light {math.ceil(n/3)} shots -> {g:.1%}, bad light {math.ceil(n/2)} shots -> {b:.1%}", g > 0.85 and b > 0.9)
check("bad light: shut 1 in 16", abs(15 / 60 * dur - 1 / 16) < 1e-12)
# simulation: blinks as a Poisson process in continuous time, shutter fires at a random instant
rng = random.Random(7)
def eyes_closed():
    # eyes shut at instant t if a blink started within the last 0.25 s (Poisson, rate 1/6 per s)
    return rng.random() < 1 - math.exp(-rate * dur)
T = 100_000
one = sum(all(not eyes_closed() for _ in range(15)) for _ in range(T)) / T
check("simulated one shot of 15 clean ~53%", abs(one - p15) < 0.01, f"{one:.4f} (Poisson model, exact {math.exp(-rate*dur*15):.4f})")
five = sum(any(all(not eyes_closed() for _ in range(15)) for _ in range(5)) for _ in range(T)) / T
check("simulated 5 shots of 15, at least one clean ~98%", abs(five - (1 - f5)) < 0.01, f"{five:.4f}")
thirty = sum(all(not eyes_closed() for _ in range(30)) for _ in range(T)) / T
check("simulated one shot of 30 clean ~28%", abs(thirty - p30) < 0.01, f"{thirty:.4f}")
print("ALL OK" if ok else "SOME CHECKS FAILED")
