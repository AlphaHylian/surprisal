"""Every number in the oven-clock Short: Europe's grid at 49.996 Hz in early 2018."""
import json
from datetime import date
import numpy as np

ok = True
res = {}
def check(name, got, want, tol=0.0):
    global ok
    good = abs(got - want) <= tol
    ok &= bool(good)
    res[name] = got
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

NOM = 50.0
f = 49.996                      # ENTSO-E: average mid-January to 6 March 2018 "around 49.996 Hz"
DAY = 86400
check("shortfall in swings per second", round(NOM - f, 3), 0.004, 1e-9)       # 'four thousandths'
loss_per_s = 1 - f / NOM        # clock seconds lost per real second
check("clock loses per day (s)", round(loss_per_s * DAY, 1), 6.9, 1e-9)
check("'7 seconds a day' (rounded)", round(loss_per_s * DAY), 7)
days = (date(2018, 3, 6) - date(2018, 1, 15)).days   # mid-January to 6 March
check("days from mid-January to 6 March", days, 50)
lost = loss_per_s * DAY * 50
check("lost over 50 days (s)", round(lost), 346)
check("= minutes (almost 6)", round(lost / 60, 2), 5.76, 1e-9)
# Swissgrid showed a time deviation of -346 s in early March 2018 (Hackaday, 9 Mar 2018) -> matches
check("matches Swissgrid -346 s", round(lost), 346)

# Correction: grid runs at 50.01 Hz while grid time lags (Swissgrid rule)
gain_per_day = (50.01 / NOM - 1) * DAY
check("gain per day at 50.01 (s)", round(gain_per_day, 2), 17.28, 1e-9)
check("days to win back 346 s", round(346 / gain_per_day, 1), 20.0, 1e-9)

# CTA: 49.99 Hz for one day -> seconds lost
check("CTA: 49.99 for a day loses (s)", round((1 - 49.99 / NOM) * DAY, 2), 17.28, 1e-9)

# Simulation: a clock that adds 1 s every 50 zero-crossing cycles, fed a noisy grid averaging 49.996
rng = np.random.default_rng(1)
sec = 50 * DAY                                   # 50 days, one sample per real second
freq = f + rng.normal(0, 0.01, sec)              # second-by-second noise around the mean
cycles = np.cumsum(freq)                         # wall-socket swings counted
clock = cycles[-1] / 50                          # clock seconds shown
check("simulated loss after 50 days (s), noisy grid", round(sec - clock), 346, 2)

res["ok"] = ok
json.dump(res, open(__file__.replace("verify.py", "verify_results.json"), "w"), indent=1, default=float)
print("ALL OK" if ok else "SOMETHING FAILED")
raise SystemExit(0 if ok else 1)
