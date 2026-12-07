"""Every number in the email-third Short ('A 25 MB email limit won't take your 20 MB file'), computed."""
import base64, math, random, sys

ok = True
def check(name, got, want):
    global ok
    good = got == want
    ok &= good
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

# Alphabet: A-Z, a-z, 0-9, +, / (RFC 2045 / Wikipedia Base64)
alpha = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"
check("alphabet size", len(alpha), 64)
check("bits per character (2^6 = 64)", int(math.log2(64)), 6)
check("3 bytes in bits", 3 * 8, 24)
check("6-bit pieces in 24 bits", 24 // 6, 4)

# 'Hi!' -> 'SGkh'
b = b"Hi!"
bits = "".join(f"{x:08b}" for x in b)
pieces = [bits[i:i + 6] for i in range(0, 24, 6)]
print("bits:", bits, "pieces:", pieces, "values:", [int(p, 2) for p in pieces])
check("Hi! encodes to", base64.b64encode(b).decode(), "SGkh")
check("Hi! by hand", "".join(alpha[int(p, 2)] for p in pieces), "SGkh")

# Overhead
check("a third bigger (4/3, %)", round((4 / 3 - 1) * 100), 33)
mime = 4 / 3 * 78 / 76          # 76 chars per line + CRLF
check("with line breaks (%)", round((mime - 1) * 100), 37)
check("20 MB leaves as (MB)", round(20 * mime), 27)
print("  exact:", 20 * mime, "  without breaks:", 20 * 4 / 3)
check("biggest file under 25 MB (MB)", round(25 / mime), 18)
print("  exact:", 25 / mime)
check("Microsoft example: 64 MB limit -> realistic max (MB)", round(64 * 3 / 4), 48)

# Simulation: real MIME base64 (encodebytes wraps at 76 chars) with CRLF line ends on random files
random.seed(1)
ratios = []
for _ in range(100_000):
    n = random.randint(3_000, 60_000)
    data = random.randbytes(n)
    enc = base64.encodebytes(data).replace(b"\n", b"\r\n")
    ratios.append(len(enc) / n)
avg = sum(ratios) / len(ratios)
print(f"simulated 100,000 files: mean ratio {avg:.4f}, min {min(ratios):.4f}, max {max(ratios):.4f}")
check("simulated overhead (%)", round((avg - 1) * 100), 37)
# A real 20 MB file
data = random.randbytes(20_000_000)
enc = base64.encodebytes(data).replace(b"\n", b"\r\n")
print("20,000,000 random bytes ->", len(enc), "bytes")
check("real 20 MB file encoded (MB, decimal)", round(len(enc) / 1e6), 27)
check("decodes back exactly", base64.decodebytes(enc.replace(b"\r\n", b"\n")) == data, True)

# CTA: 16 characters = 4 bits each -> file doubles (before line breaks): 40 MB
check("CTA: 16 chars -> bits", int(math.log2(16)), 4)
check("CTA: 20 MB with 16 characters (MB)", 20 * 8 // 4, 40)

print("ALL OK" if ok else "FAILED")
sys.exit(0 if ok else 1)
