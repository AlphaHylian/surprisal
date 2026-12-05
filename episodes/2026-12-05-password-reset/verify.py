"""Why a site can't send your password back: it stores a salted, slow hash (fingerprint), never the password."""
import hashlib, os, random, string

h = lambda s: hashlib.sha256(s.encode()).hexdigest()
a, b = h("hunter2"), h("hunter3")
print("sha256(hunter2) =", a)
print("sha256(hunter3) =", b)
assert len(a) == 64  # 64 hex characters = 256 bits
diff_chars = sum(x != y for x, y in zip(a, b))
diff_bits = bin(int(a, 16) ^ int(b, 16)).count("1")
print(f"one letter changed: {diff_chars}/64 characters differ, {diff_bits}/256 bits")
SHOW_A, SHOW_B = a[:8], b[:8]
print("on screen:", SHOW_A, SHOW_B)

# Simulation: change one character of 100,000 random passwords; average share of bits that flip.
rng = random.Random(5)
alpha = string.ascii_letters + string.digits
TR = 100_000
tot = 0; chars = 0
for _ in range(TR):
    p = "".join(rng.choice(alpha) for _ in range(rng.randrange(6, 15)))
    i = rng.randrange(len(p))
    q = p[:i] + rng.choice([c for c in alpha if c != p[i]]) + p[i + 1:]
    x, y = h(p), h(q)
    tot += bin(int(x, 16) ^ int(y, 16)).count("1")
    chars += sum(u != v for u, v in zip(x, y))
print(f"avg bits flipped: {tot/TR:.1f} of 256 ({tot/TR/256:.3f}); avg hex chars changed {chars/TR:.1f} of 64")
assert abs(tot / TR / 256 - 0.5) < 0.005
assert chars / TR > 59  # ~60 of 64 (each hex char stays the same 1/16 of the time)

# Login check: hash what you typed, compare
stored = h("hunter2")
assert h("hunter2") == stored and h("Hunter2") != stored

# Salt: 16 random bytes per user -> same password, different fingerprints
s1, s2 = bytes(range(16)), bytes(range(16, 32))  # fixed example salts (16 bytes each)
f1 = hashlib.sha256(s1 + b"hunter2").hexdigest(); f2 = hashlib.sha256(s2 + b"hunter2").hexdigest()
print("salted:", f1[:16], f2[:16]); assert f1 != f2
print("salt bits:", 16 * 8, "possible salts: 2^128 =", 2 ** 128)
# A precomputed table of the 10,000 most common passwords: unsalted, one table covers every user;
# salted, the attacker has to redo 10,000 hashes per account.
users = 1_000_000
print("unsalted work for 10,000 guesses vs 1M users:", 10_000, "hashes; salted:", f"{10_000*users:,}")

# bcrypt cost 12 = 2^12 rounds
assert 2 ** 12 == 4096
print("bcrypt cost 12 rounds:", 2 ** 12)
try:
    import bcrypt, time
    t0 = time.time(); hb = bcrypt.hashpw(b"hunter2", bcrypt.gensalt(12)); dt = time.time() - t0
    print(f"bcrypt cost 12 here: {dt*1000:.0f} ms; checks: {bcrypt.checkpw(b'hunter2', hb)}")
except ImportError:
    print("(bcrypt module not installed; skip timing)")
# the leaked table on screen: ana and cai use other passwords; ben and dee use hunter2 (same unsalted hash)
assert h("Tr0ub4dor&3")[:8] == "48486e15" and h("correct horse battery staple")[:8] == "c4bbcb1f"
assert h("hunter2")[:8] == "f52fbd32"
print("ALL OK")
