"""Every number in the paper-fold Short ('42 folds = the Moon'), computed."""
import math, sys

ok = True
def check(name, got, want):
    global ok
    good = got == want
    ok &= good
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

t_mm = 0.1                       # sheet thickness, mm (stated assumption: a sheet of printer paper)
th = lambda n: t_mm * 2 ** n     # thickness after n folds, mm
MOON_KM = 384_399                # mean Earth-Moon distance (Wikipedia, Lunar distance)
KARMAN_KM = 100                  # FAI edge of space
SUN_KM = 149_597_870.7           # 1 au

check("1 fold, mm", th(1), 0.2)
check("7 folds: layers", 2 ** 7, 128)
check("7 folds, mm (about a centimetre)", round(th(7), 1), 12.8)
check("10 folds, cm (about 10)", round(th(10) / 10), 10)
check("20 folds, m", round(th(20) / 1000), 105)
check("30 folds, km", round(th(30) / 1e6), 107)
check("30 folds past the 100 km edge of space", th(30) / 1e6 > KARMAN_KM, True)
check("29 folds still below it", th(29) / 1e6 < KARMAN_KM, True)
check("41 folds short of the Moon", th(41) / 1e6 < MOON_KM, True)
check("42 folds past the Moon", th(42) / 1e6 > MOON_KM, True)
check("42 folds, thousand km", round(th(42) / 1e9), 440)
check("folds to reach the Moon (first n)", next(n for n in range(100) if th(n) / 1e6 >= MOON_KM), 42)

# Gallivan's limit: L = (pi t / 6)(2^n + 4)(2^n - 1), single-direction folding
def L(n, t):
    return math.pi * t / 6 * (2 ** n + 4) * (2 ** n - 1)
L42_m = L(42, t_mm / 1000)
LY_M = 9_460_730_472_580_800
ly = L42_m / LY_M
print(f"   paper for 42 folds of 0.1 mm paper: {L42_m:.3e} m = {ly:,.0f} light-years")
check("42-fold strip over 100,000 light-years", ly > 100_000, True)
check("longer than the Milky Way's disk (87,400 ly)", ly > 87_400, True)
# a quick sanity number: 7 folds of 0.1 mm paper need only
print(f"   7 folds need {L(7, t_mm/1000):.2f} m, 12 folds {L(12, t_mm/1000)/1000:.2f} km (with 0.1 mm paper)")

# comment question: folds to reach the Sun
sun_n = next(n for n in range(100) if th(n) / 1e6 >= SUN_KM)
check("folds to reach the Sun", sun_n, 51)
print("ALL OK" if ok else "SOME CHECKS FAILED")
sys.exit(0 if ok else 1)
