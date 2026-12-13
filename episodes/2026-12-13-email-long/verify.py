"""Every number in the email-long long-form (Base64, attachments and the 25 MB limit), computed."""
import base64, math, os, random, sys

ok = True
def check(name, got, want):
    global ok
    good = got == want
    ok &= good
    print(f"{'OK ' if good else 'BAD'} {name}: {got!r} (script: {want!r})")

MB = 1_000_000
# --- the pipe built for text
check("7-bit ASCII characters", 2 ** 7, 128)
check("printable ASCII incl. space (32..126)", len(range(32, 127)), 95)
alpha = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"
check("Base64 alphabet size", len(alpha), 64)
check("2^6", 2 ** 6, 64)
check("3 bytes = 24 bits = 4 x 6", (3 * 8, 24 // 6), (24, 4))

# --- Hi! by hand
b = "Hi!".encode()
check("H, i, ! byte values", list(b), [72, 105, 33])
bits = "".join(f"{x:08b}" for x in b)
check("H bits", bits[:8], "01001000")
groups = [int(bits[i:i + 6], 2) for i in range(0, 24, 6)]
check("6-bit groups", groups, [18, 6, 36, 33])
check("letters", "".join(alpha[g] for g in groups), "SGkh")
check("library agrees", base64.b64encode(b).decode(), "SGkh")
check("Hi -> padding", base64.b64encode(b"Hi").decode(), "SGk=")
check("H -> padding", base64.b64encode(b"H").decode(), "SA==")
check("worst padding waste: 1 byte -> 4 chars", len(base64.b64encode(b"H")), 4)

# --- the extra third and the line breaks
grow = 4 / 3
check("4/3 growth, %", round((grow - 1) * 100), 33)
lines = 78 / 76
total = grow * lines
check("with 76-char lines + CRLF, % bigger", round((total - 1) * 100), 37)
check("20 MB leaves as (one decimal)", round(20 * total, 1), 27.4)
check("biggest file under 25 MB (one decimal)", round(25 / total, 1), 18.3)
check("Microsoft: 64 MB limit -> realistic ~48 MB", round(64 * 3 / 4), 48)
# exact encode of a 20,000,000-byte file with MIME line breaks
data = os.urandom(20 * MB)
enc = base64.encodebytes(data)            # 76-char lines, LF only
mime = len(enc) + enc.count(b"\n")        # CRLF: one more byte per line
check("20,000,000-byte file -> MIME bytes", mime, 27_368_424)
check("round trip exact", base64.decodebytes(enc) == data, True)
# largest file that fits in 25,000,000 MIME bytes
def mime_len(n):
    c = 4 * math.ceil(n / 3)
    return c + 2 * math.ceil(c / 76)
lo, hi = 0, 25 * MB
while lo < hi:
    mid = (lo + hi + 1) // 2
    if mime_len(mid) <= 25 * MB: lo = mid
    else: hi = mid - 1
print(f"   largest file in 25 MB of MIME: {lo:,} bytes")
check("largest file, MB (one decimal)", round(lo / MB, 1), 18.3)
random.seed(1)
ratios = []
for _ in range(100_000):
    n = random.randint(1000, 200_000)
    ratios.append(mime_len(n) / n)
print(f"   100,000 random sizes: mean ratio {sum(ratios)/len(ratios):.4f}")
check("simulated mean growth, % (rounded)", round((sum(ratios) / len(ratios) - 1) * 100), 37)

# --- why not more characters?
check("7 bits a char: 7 bytes = 56 bits = 8 chars, % bigger", round((8 / 7 - 1) * 100), 14)
check("85^5 >= 2^32", 85 ** 5 >= 2 ** 32, True)
check("85^5", 85 ** 5, 4_437_053_125)
check("84^5 < 2^32 (84 wouldn't do)", 84 ** 5 < 2 ** 32, True)
check("Ascii85 overhead, %", round((5 / 4 - 1) * 100), 25)
check("hex (16 chars): 4 bits each, doubles: 20 MB ->", 20 * 2, 40)
check("hex: 2 chars per byte", 8 // 4, 2)
# quoted-printable: one odd byte = 3 characters ('=' + 2 hex digits)
check("QP: one byte as =XX, characters", len("=E9"), 3)
import quopri
rnd = os.urandom(1_000_000)
qp_random = len(quopri.encodestring(rnd)) / len(rnd)
print(f"   quoted-printable on random bytes: x{qp_random:.2f}")
check("QP more than doubles a random (photo-like) file", qp_random > 2, True)
check("QP on plain English text stays small (<5% bigger)", len(quopri.encodestring(b"Meet me at the cafe at noon, bring the photos. " * 1000)) / 48000 < 1.05, True)

# --- base64url & data URL
check("base64url swaps + and / for - and _", base64.urlsafe_b64encode(bytes([251, 255])).decode(), "-_8=")
check("std for the same bytes", base64.b64encode(bytes([251, 255])).decode(), "+/8=")
img_kb = 30
check("30 KB image as data URL, KB", 40, round(img_kb * 4 / 3))

# --- CTA: Ascii85, 25 MB, no line breaks
check("CTA: Ascii85 fits 25 x 4/5 MB", 25 * 4 / 5, 20.0)

check("20 MB x 4/3 (one decimal)", round(20 * 4 / 3, 1), 26.7)
check("2^32 in billions (one decimal)", round(2 ** 32 / 1e9, 1), 4.3)
import zlib
z = zlib.compress(data[:20 * MB], 9)
print(f"   zip of 20 MB random bytes: {len(z):,} bytes")
check("zipping random bytes makes it slightly bigger", len(z) > 20 * MB and len(z) < 20.1 * MB, True)
check("7-bit symbols", 2 ** 7, 128)
check("byte values", 2 ** 8, 256)
check("decode: S = 18 = 010010", f"{alpha.index('S'):06b}", "010010")
check("letters + digits", 26 + 26 + 10, 62)

print("ALL OK" if ok else "FAILED")
sys.exit(0 if ok else 1)
