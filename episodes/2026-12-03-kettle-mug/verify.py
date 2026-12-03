"""Every number in the kettle episode. Ideal heating (no losses), 20 C -> 100 C."""
ok = True
def check(name, got, want):
    global ok
    good = got == want
    ok &= good
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

C = 4.184       # kJ per kg per K (Wikipedia, Specific heat capacity: 4184 J/(kg K) at 20 C)
dT = 100 - 20
P = 3.0         # kW kettle
PRICE = 26.32   # p/kWh, Ofgem cap 1 Oct - 31 Dec 2026, direct debit average
check("degrees tap to boil", dT, 80)
mug, full = 0.25, 1.7
e_mug, e_full = mug * C * dT, full * C * dT
print("mug kJ", e_mug, "full kJ", e_full)
check("mug kJ", round(e_mug), 84)
check("full kJ", round(e_full), 569)
check("ratio ~7 (6.8)", round(e_full / e_mug, 1), 6.8)
t_mug, t_full = e_mug / P, e_full / P
print("seconds", t_mug, t_full)
check("mug seconds", round(t_mug), 28)
check("full: 3 min 10 s", (int(t_full // 60), round(t_full % 60)), (3, 10))
extra = full - mug
check("extra litres per boil", round(extra, 2), 1.45)
kwh_year = extra * C * dT * 4 * 365 / 3600
print("kWh/year", kwh_year)
check("kWh a year", round(kwh_year), 197)
gbp = kwh_year * PRICE / 100
print("GBP/year", gbp)
check("pounds a year", round(gbp), 52)
check("energy per litre per degree (kJ, 2 dp)", round(C, 2), 4.18)

# Simulation: 100,000 random days (1-8 mugs, fill level random between 1 mug and full)
import random
random.seed(3)
waste = []
for _ in range(100_000):
    mugs = random.randint(1, 8)
    w = sum((random.uniform(mug, full) - mug) * C * dT / 3600 for _ in range(mugs))
    waste.append(w)
print("sim avg wasted kWh/day with random overfill:", sum(waste) / len(waste))
# Check the sim of the stated case (always full, 4 mugs) matches the formula
sim4 = sum(extra * C * dT / 3600 for _ in range(4)) * 365
check("4 full kettles/day year kWh (sim) matches", round(sim4), 197)
print("ALL OK" if ok else "SOMETHING FAILED")
raise SystemExit(0 if ok else 1)
