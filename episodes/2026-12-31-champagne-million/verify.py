"""Every number in the champagne-million Short: how many bubbles one 100 mL glass can make.
Inputs (measured, sources in script.json): 7.4 g/L dissolved CO2 just after pouring a flute, 100 mL poured,
Henry's constant 2.1 g/L/bar at 10 C, about 80% of the CO2 leaves straight through the surface.
Assumption, said and shown as such: an average bubble 0.5 mm wide."""
import json, math, random
from datetime import datetime, timedelta
random.seed(31)
ok, res = True, {}
def check(name, got, want, tol):
    global ok
    good = abs(got - want) <= tol
    ok &= good; res[name] = round(got, 4)
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")
def count(c0=7.4, vol=0.1, floor=2.1, share=0.2, d=0.5, T=283.15):
    """bubbles, litres of gas released"""
    litres = (c0 - floor) * vol / 44.01 * 0.083145 * T / 1.0   # ideal gas at 1 bar
    return share * litres * 1e6 / (math.pi / 6 * d ** 3), litres
check("dissolved CO2 in the glass (g), 'three quarters of a gram'", 7.4 * 0.1, 0.75, 0.02)
n_all, l_all = count(floor=0, share=1)
check("as gas (L), 'nearly 4 glasses' of 0.1 L", l_all / 0.1, 4, 0.15)
check("all of it as bubbles (millions)", n_all / 1e6, 6, 0.1)
n_floor, _ = count(share=1)
check("after what never leaves (millions)", n_floor / 1e6, 4.3, 0.05)
n, _ = count()
check("one fifth of that, 'about 870,000'", n, 870000, 5000)
check("naive / full-model million, '6 times too many'", n_all / 1e6, 6, 0.1)
check("twice as wide: bubbles divide by", n / count(d=1.0)[0], 8, 1e-9)
for start in (datetime(2026, 12, 31, 12), datetime(2027, 1, 1)):
    e = start + timedelta(seconds=1e6); print(e); ok &= (e.month, e.day) == (1, 12)
# how firm is "about a million"? vary every input
s = sorted(count(random.uniform(7, 8), 0.1, random.uniform(1.9, 2.5), random.uniform(.15, .25), random.uniform(.42, .58))[0] for _ in range(200000))
res["90% range (inputs varied)"] = [round(s[10000]), round(s[190000])]
print("90% range", res["90% range (inputs varied)"]); ok &= s[10000] < 1e6 < s[190000]
json.dump(res, open(__file__.replace("verify.py", "verify_results.json"), "w"), indent=1)
raise SystemExit(0 if ok else 1)
