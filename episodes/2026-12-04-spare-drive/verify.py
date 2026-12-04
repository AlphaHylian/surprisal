"""One parity drive rebuilds any one lost drive (RAID 4/5 XOR parity)."""
import os, random
from functools import reduce

def xor(blocks):
    return bytes(reduce(lambda a, b: a ^ b, col) for col in zip(*blocks))

# The on-screen example: four drives, one byte each; the highlighted column is the first bit.
drives = [0b10110010, 0b01100101, 0b11010110, 0b10011100]
bits0 = [(d >> 7) & 1 for d in drives]
print("first bit of each drive:", bits0, "ones:", sum(bits0))
assert bits0 == [1, 0, 1, 1]
parity = drives[0] ^ drives[1] ^ drives[2] ^ drives[3]
print("parity byte:", format(parity, "08b"), "first bit:", parity >> 7)
assert parity >> 7 == 1  # three ones: odd -> 1
# with parity, the count of ones in every column is even
for k in range(8):
    col = [(d >> k) & 1 for d in drives + [parity]]
    assert sum(col) % 2 == 0
# drive 3 dies: the survivors' first bits plus parity
surv = [bits0[0], bits0[1], bits0[3], parity >> 7]
print("survivors' first bits + parity:", surv, "ones:", sum(surv), "-> missing bit", sum(surv) % 2)
assert sum(surv) == 3 and sum(surv) % 2 == bits0[2] == 1
rebuilt = drives[0] ^ drives[1] ^ drives[3] ^ parity
print("drive 3 rebuilt:", format(rebuilt, "08b"), "original:", format(drives[2], "08b"))
assert rebuilt == drives[2]

# Simulation: 100,000 random arrays of 4 data drives (64 bytes each); kill a random drive (data or parity).
rng = random.Random(7)
ok = 0
TRIALS = 100_000
for _ in range(TRIALS):
    data = [rng.randbytes(64) for _ in range(4)]
    allblocks = data + [xor(data)]
    dead = rng.randrange(5)
    survivors = [b for i, b in enumerate(allblocks) if i != dead]
    ok += xor(survivors) == allblocks[dead]
print(f"single failure rebuilt: {ok}/{TRIALS}")
assert ok == TRIALS

# Two failures: parity alone can't tell which drive held which bit.
fail2 = 0
for _ in range(10_000):
    data = [rng.randbytes(64) for _ in range(4)]
    allblocks = data + [xor(data)]
    a, b = rng.sample(range(5), 2)
    survivors = [x for i, x in enumerate(allblocks) if i not in (a, b)]
    # survivors only give the XOR of the two lost blocks; count how many (x, y) pairs fit for one byte
    target = xor(survivors)[0]
    pairs = sum(1 for x in range(256) for y in range(256) if x ^ y == target)
    fail2 += pairs > 1
print("two failures, ambiguous every time:", fail2 == 10_000, "(256 possible byte pairs fit each lost byte position)")

# Space: protect 4 drives with 1 extra = 25% more; a full copy (mirror) = 100% more
print("extra space parity:", 1 / 4, "mirror:", 4 / 4)
print("usable fraction with 5 drives (n-1)/n:", 4 / 5)
print("ALL CHECKS PASSED")
