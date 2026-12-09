"""Every number in the rgb-pixel Short ('Your screen makes almost 17 million colors with just 3 tiny lights'), computed."""
import random, sys

ok = True
def check(name, got, want):
    global ok
    good = got == want
    ok &= good
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

check("levels per light with 8 bits", 2 ** 8, 256)
check("brightness range top", 2 ** 8 - 1, 255)
check("mixes 256^3", 256 ** 3, 16_777_216)
check("same as 2^24", 2 ** 24, 16_777_216)
check("rounded, millions (say: almost 17 million)", round(256 ** 3 / 1e6), 17)
check("16.7 million would be truncation, 16.8 is the rounding", round(256 ** 3 / 1e6, 1), 16.8)
check("bits per pixel", 3 * 8, 24)
check("hex FF", int("FF", 16), 255)
check("hex 88", int("88", 16), 136)
check("hex 88 is about half of 255 (%)", round(100 * 0x88 / 255), 53)
check("FF8800 split", tuple(int("FF8800"[i:i+2], 16) for i in (0, 2, 4)), (255, 136, 0))
check("FFFF00 = full red + full green, no blue", tuple(int("FFFF00"[i:i+2], 16) for i in (0, 2, 4)), (255, 255, 0))
check("CTA 00FFFF = no red, full green, full blue (cyan)", tuple(int("00FFFF"[i:i+2], 16) for i in (0, 2, 4)), (0, 255, 255))

# Simulation: 1,000,000 random 24-bit codes, all valid and distinct mixes land in the 16,777,216 space,
# and hex round-trips exactly.
random.seed(9)
seen = set()
N = 1_000_000
for _ in range(N):
    r, g, b = (random.randrange(256) for _ in range(3))
    code = f"{r:02X}{g:02X}{b:02X}"
    assert (int(code[0:2], 16), int(code[2:4], 16), int(code[4:6], 16)) == (r, g, b)
    v = (r << 16) | (g << 8) | b
    assert 0 <= v < 2 ** 24
    seen.add(v)
exp_distinct = 2**24 * (1 - (1 - 2**-24) ** N)
print(f"  sim: {N:,} random codes round-trip; distinct {len(seen):,} (expected ~{exp_distinct:,.0f} of 16,777,216)")
ok &= abs(len(seen) - exp_distinct) < 2000
print("ALL OK" if ok else "FAILED")
sys.exit(0 if ok else 1)
