"""Every number in the point-one Short ('Your computer thinks 0.1 + 0.2 = 0.30000000000000004'), computed."""
import math, random, struct, sys
from decimal import Decimal, getcontext
from fractions import Fraction as F

getcontext().prec = 80
ok = True
def check(name, got, want):
    global ok
    good = got == want
    ok &= good
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

check("repr(0.1 + 0.2)", repr(0.1 + 0.2), "0.30000000000000004")
s = "0.30000000000000004"
check("zeros between the 3 and the 4", s[3:-1].count("0"), 15)
check("0.1 + 0.2 == 0.3", 0.1 + 0.2 == 0.3, False)

# 0.1 in binary repeats 0011 forever: 0.0 0011 0011 ...
x = F(1, 10); bits = ""
for _ in range(24):
    x *= 2; b = int(x); bits += str(b); x -= b
print("  1/10 in binary: 0." + bits + "...")
check("1/10 binary digits (first 24)", bits, "000110011001100110011001")
check("an eighth is too big", F(1, 8) > F(1, 10), True)
check("a sixteenth fits", F(1, 16) < F(1, 10), True)
check("after 1/16, a thirty-second still fits", F(1, 16) + F(1, 32) < F(1, 10), True)
# never comes out even: 10 has a factor 5, so 1/10 is not k/2^n
check("1/10 = k/2^n for some n?", any((F(1, 10) * 2**n).denominator == 1 for n in range(2000)), False)
check("one third in decimal never ends", any((F(1, 3) * 10**n).denominator == 1 for n in range(2000)), False)

# 53 binary digits kept (IEEE 754 double)
import sys as _s
check("mantissa digits", _s.float_info.mant_dig, 53)
d01 = Decimal(0.1); d02 = Decimal(0.2); d03 = Decimal(0.3)
print("  stored 0.1 =", d01); print("  stored 0.2 =", d02); print("  stored 0.3 =", d03)
check("stored 0.1 is a hair above", d01 > Decimal("0.1"), True)
check("stored 0.2 is a hair above", d02 > Decimal("0.2"), True)
check("0.2's error is twice 0.1's", (d02 - Decimal("0.2")) == 2 * (d01 - Decimal("0.1")), True)
check("stored 0.3 is a hair below", d03 < Decimal("0.3"), True)
check("0.1 stored as 3602879701896397 / 2^55", F(0.1), F(3602879701896397, 2**55))
exact_sum = F(0.1) + F(0.2)
lo = F(0.3); hi = F(math.nextafter(0.3, 1))
print("  exact sum of the stored values =", Decimal(exact_sum.numerator) / Decimal(exact_sum.denominator))
check("exact sum lies between stored 0.3 and the next float", lo < exact_sum < hi, True)
check("exact sum is exactly halfway (a tie)", exact_sum - lo == hi - exact_sum, True)
check("result = the float just above 0.3", 0.1 + 0.2 == math.nextafter(0.3, 1), True)
check("the result is above 0.3", Decimal(0.1 + 0.2) > Decimal("0.3"), True)

# CTA: 0.5 + 0.25 exact, 0.1 + 0.7 not
check("0.5 + 0.25 == 0.75", 0.5 + 0.25 == 0.75, True)
check("0.75 exactly representable", F(0.75) == F(3, 4), True)
check("repr(0.1 + 0.7)", repr(0.1 + 0.7), "0.7999999999999999")
check("0.1 + 0.7 == 0.8", 0.1 + 0.7 == 0.8, False)

# Simulation: 100,000 random sums of one-decimal numbers a/10 + b/10 vs (a+b)/10
random.seed(10)
T = 100_000; bad = 0
for _ in range(T):
    a, b = random.randint(1, 9), random.randint(1, 9)
    bad += (a / 10 + b / 10) != (a + b) / 10
print(f"  sim: {bad/T:.1%} of random tenth + tenth sums don't match the direct value")
# all 81 pairs, exact
pairs = [(a, b) for a in range(1, 10) for b in range(1, 10)]
nbad = sum((a / 10 + b / 10) != (a + b) / 10 for a, b in pairs)
print(f"  exact: {nbad} of 81 pairs a/10 + b/10 miss")
# whole cents: integers are exact
check("cents: 10 + 20 == 30", 10 + 20 == 30, True)

print("ALL OK" if ok else "FAILED")
sys.exit(0 if ok else 1)
