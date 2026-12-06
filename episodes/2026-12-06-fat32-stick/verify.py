"""FAT32 vs exFAT: why a half-empty 32 GB stick refuses a 5 GB file.
FAT32 stores each file's size in a 4-byte (32-bit) field; exFAT uses 8 bytes (64 bits)."""
import random, struct

# 1. Each added bit doubles what you can count; 10 / 20 / 30 bits ~ thousand / million / billion
for bits, word, lo, hi in [(10, "thousand", 1e3, 1.1e3), (20, "million", 1e6, 1.1e6), (30, "billion", 1e9, 1.1e9)]:
    n = 2 ** bits
    print(f"{bits} bits: {n:,} values ({n-1:,} max)  ~ a {word}")
    assert lo <= n <= hi
for b in range(1, 64):
    assert 2 ** (b + 1) == 2 * 2 ** b   # doubling

# 2. 32-bit maximum
max32 = 2 ** 32 - 1
print(f"32 bits max: {max32:,}")
assert f"{max32:,}" == "4,294,967,295"
assert max32 == 4 * 1024 ** 3 - 1          # 4 GiB minus one byte

# 3. A 5 GB (decimal) movie does not fit in the 32-bit field; it does in 64 bits
movie = 5 * 10 ** 9
assert movie > max32
try:
    struct.pack("<I", movie); raise SystemExit("should not fit")
except struct.error:
    print("5,000,000,000 bytes does not fit in a 4-byte unsigned field")
struct.pack("<Q", movie)  # fits in 8 bytes
print(f"5 GB movie is {movie / max32:.2f}x the FAT32 limit")

# 4. 32 GB stick half empty: 16 GB free > 5 GB, so space is not the problem
stick, free = 32 * 10 ** 9, 16 * 10 ** 9
assert free == stick / 2 and free > movie

# 5. 64-bit maximum: 'past 18 billion billion bytes'
max64 = 2 ** 64 - 1
print(f"64 bits max: {max64:,}")
assert f"{max64:,}" == "18,446,744,073,709,551,615"
assert 18e18 < max64 < 19e18
assert max64 > 1000 * 10 ** 12 * 1000   # more than a million terabytes (no stick comes close)

# 6. Simulation: 200,000 random file sizes 0-10 GB; fits FAT32 iff size <= 2^32-1, and the 32-bit field
#    round-trips exactly then, while larger sizes wrap around (what would go wrong if stored anyway)
random.seed(1)
fit = 0
N = 200_000
for _ in range(N):
    s = random.randint(0, 10 * 10 ** 9)
    ok32 = s <= max32
    stored = s & 0xFFFFFFFF
    assert (stored == s) == ok32
    assert struct.unpack("<Q", struct.pack("<Q", s))[0] == s
    fit += ok32
print(f"simulation: {fit/N:.3f} of random 0-10 GB files fit FAT32 (expected {max32/1e10:.3f})")
assert abs(fit / N - (max32 + 1) / (10 * 10 ** 9 + 1)) < 0.005
# what a 5 GB size would wrap to in 32 bits
print(f"5 GB stored in 32 bits would read as {movie & 0xFFFFFFFF:,} bytes")
print("ALL CHECKS PASSED")
