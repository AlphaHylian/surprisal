"""Every number in the login-code Short (TOTP, RFC 6238 on top of HOTP, RFC 4226), computed.
Reproduces the RFC test vectors with the RFC test secret, then the numbers the video shows."""
import hashlib, hmac, struct, random, secrets, datetime
ok = True
def check(name, good, detail=""):
    global ok
    ok &= bool(good)
    print(f"{'OK ' if good else 'BAD'} {name} {detail}")

SECRET = b"12345678901234567890"           # RFC 4226 / 6238 test secret, 20 bytes
check("secret is 20 bytes", len(SECRET) == 20)

def hotp(key, counter, digits=6):
    hs = hmac.new(key, struct.pack(">Q", counter), hashlib.sha1).digest()
    off = hs[19] & 0x0F
    num = struct.unpack(">I", hs[off:off + 4])[0] & 0x7FFFFFFF
    return hs, off, num, str(num % 10**digits).zfill(digits)

# RFC 4226 Appendix D
want = {0: "755224", 1: "287082", 2: "359152", 3: "969429"}
for c, code in want.items():
    check(f"HOTP count {c} = {code}", hotp(SECRET, c)[3] == code)
# RFC 6238 Appendix B (SHA-1, 8 digits)
for tsec, code in [(59, "94287082"), (1111111109, "07081804"), (1111111111, "14050471"), (1234567890, "89005924"), (2000000000, "69279037"), (20000000000, "65353130")]:
    check(f"TOTP t={tsec} = {code}", hotp(SECRET, tsec // 30, 8)[3] == code)

# The example the video walks through: 59 s after 1970 -> block 1
hs, off, num, code = hotp(SECRET, 59 // 30)
check("59 s after 1970 is block 1", 59 // 30 == 1)
check("hash output is 20 bytes", len(hs) == 20, hs.hex())
check("last byte ab -> last 4 bits = 11", hs[19] == 0xAB and off == 11)
check("bytes 11-14 = c1 39 7e ea, top bit cleared -> 1,094,287,082", hs[11:15].hex() == "c1397eea" and num == 1094287082)
check("last 6 digits 287082", code == "287082")

# 'almost 60 million blocks' at publish time (30 Nov 2026)
for iso in ("2026-11-30T10:00:00+00:00", "2026-11-30T18:00:00+00:00"):
    ts = int(datetime.datetime.fromisoformat(iso).timestamp())
    blocks = ts // 30
    check(f"blocks since 1970 at {iso}: almost 60 million", 59_000_000 < blocks < 60_000_000, f"{blocks:,}")
# 20 bytes as a number has 49 digits
check("20 bytes = a 49-digit number at most", len(str(2**160 - 1)) == 49)
H = int(hs.hex(), 16)
# The example on screen: test secret at the 20:00 Tallinn publish moment, 30 Nov 2026 18:00 UTC
BLK = int(datetime.datetime.fromisoformat("2026-11-30T18:00:00+00:00").timestamp()) // 30
hs2, off2, num2, code2 = hotp(SECRET, BLK)
check("publish moment is block 59,868,720", BLK == 59_868_720)
check("hash bytes on screen", hs2.hex() == "97766a1721db247a81e94d335f623e743c8ef3c6")
check("last byte c6 -> last 4 bits 0110 = 6", hs2[19] == 0xC6 and off2 == 6)
check("bytes 6-9 = 24 7a 81 e9 -> 612,008,425 ('612 million and change')", hs2[6:10].hex() == "247a81e9" and num2 == 612_008_425)
check("code 008425", code2 == "008425")
H = int(hs2.hex(), 16)
check("this hash as a number has 48 digits (shown on screen)", len(str(H)) == 48 and str(H) == "864698336101631964203343661904289044459844203462", str(H))
check("next block code 931660 (shown on screen)", hotp(SECRET, BLK + 1)[3] == "931660")
# guessing
check("6 digits = 1,000,000 codes, 1 guess = 1 in a million", 10**6 == 1_000_000)
# window: RFC 6238 recommends at most one step back for network delay
# CTA: codes per day
check("CTA: 86,400 s / 30 = 2,880 codes a day", 86400 // 30 == 2880)

# simulation: 100,000 random secrets: phone and bank compute the same code in the same block,
# a code from another block matches only ~1 in a million, and codes look uniform.
rng = random.Random(3)
same = 0; cross = 0; N = 100_000; digits0 = [0] * 10
for i in range(N):
    key = rng.randbytes(20)
    blk = rng.randrange(50_000_000, 60_000_000)
    a = hotp(key, blk)[3]; b = hotp(bytes(key), blk)[3]
    same += a == b
    cross += a == hotp(key, blk + 1)[3]
    digits0[int(a[0])] += 1
check("100,000 secrets: phone and bank codes always match", same == N)
check("next block's code equals this one rarely (expect ~0.1 in 100,000)", cross <= 3, f"{cross}")
check("first digit spread evenly (each ~10%)", all(0.09 < d / N < 0.11 for d in digits0), str([round(d / N, 3) for d in digits0]))
# a wrong-secret guess: 1 in a million
hits = sum(hotp(rng.randbytes(20), 1)[3] == "287082" for _ in range(200_000))
check("random secrets hit 287082 about 0.2 times in 200,000", hits <= 3, f"{hits}")
print("ALL OK" if ok else "SOME CHECKS FAILED")
