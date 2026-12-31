"""Every number in the midnight-stream Short: stream delay vs antenna, and how a phone sets its clock (NTP)."""
import json, random
random.seed(31)
ok, res = True, {}
def check(name, got, want, tol=0.0):
    global ok
    good = abs(got - want) <= tol
    ok &= good; res[name] = round(got, 4)
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")
SEG = 6
check("start 3 segments back (s)", 3 * SEG, 18)
# simulate joining a live stream at a random moment: only finished segments are listed, and the player starts
# at the latest segment that begins at least 3 target durations before the end of the list
lags = []
for _ in range(200000):
    now = random.uniform(600, 1200); end = int(now // SEG) * SEG
    lags.append(now - (end - 3 * SEG))
check("smallest possible delay (s), 'at least 18'", min(lags), 18, 0.01)
res["mean delay, zero network time"] = round(sum(lags) / len(lags), 2)
check("YouTube TV minus antenna, Super Bowl LX (s)", 53 - 19, 34)
check("radio wave over 100 km (ms), 'a third of a millisecond'", 100 / 299792.458 * 1000, 1 / 3, 0.001)
# NTP: offset = ((t1-t0)+(t2-t3))/2; with an 80 ms round trip split any way, error <= 40 ms
worst = 0
for _ in range(200000):
    true_off = random.uniform(-5000, 5000); out = random.uniform(0, 80); back = 80 - out; proc = random.uniform(0, 5)
    t0 = 0.0; t1 = t0 + out + true_off; t2 = t1 + proc; t3 = t0 + out + proc + back
    worst = max(worst, abs(((t1 - t0) + (t2 - t3)) / 2 - true_off))
check("half of an 80 ms round trip (ms)", 80 / 2, 40)
check("worst error for any split of 80 ms (ms)", worst, 40, 0.1); ok &= worst <= 40 + 1e-6
res["drift over 18 h at 20 ppm (s)"] = round(18 * 3600 * 20e-6, 2)
json.dump(res, open(__file__.replace("verify.py", "verify_results.json"), "w"), indent=1)
raise SystemExit(0 if ok else 1)
