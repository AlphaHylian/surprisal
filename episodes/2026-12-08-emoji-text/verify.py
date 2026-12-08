"""Every number in the emoji-text Short ('Put one emoji in your 160-character text...'), computed."""
import math, random, sys

ok = True
def check(name, got, want):
    global ok
    good = got == want
    ok &= good
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

PAYLOAD = 140  # bytes per SMS (Wikipedia SMS / GSM 03.38)
check("bits per text", PAYLOAD * 8, 1120)
check("GSM alphabet size 2^7", 2 ** 7, 128)
check("7-bit characters per text", PAYLOAD * 8 // 7, 160)
check("16-bit characters per text", PAYLOAD * 8 // 16, 70)
UDH = 6  # bytes of concatenation header
check("16-bit per part (multipart)", (PAYLOAD - UDH) * 8 // 16, 67)
check("7-bit per part (multipart)", (PAYLOAD - UDH) * 8 // 7, 153)
check("slots lost per part (70 -> 67)", 70 - 67, 3)
emoji = "\U0001F602"
units = len(emoji.encode("utf-16-le")) // 2
check("UTF-16 units for one emoji", units, 2)

def segments(text):
    gsm = all(ord(c) < 128 and c not in "`^{}[]~|\\" for c in text)  # plain letters/digits/punctuation stand-in
    if gsm:
        n = len(text)
        return 1 if n <= 160 else math.ceil(n / 153)
    n = len(text.encode("utf-16-le")) // 2
    return 1 if n <= 70 else math.ceil(n / 67)

msg = ("See you at 8 by the big tree near the station, I will bring the tickets and the snacks, "
       "text me if the train is late or if you want me to pick you up at home ok")
msg = (msg + " " * 160)[:160]
check("plain text length", len(msg), 160)
check("plain 160 chars: texts", segments(msg), 1)
check("with emoji: slots", len((msg + emoji).encode("utf-16-le")) // 2, 162)
check("with emoji: texts", segments(msg + emoji), 3)
check("emoji removed again: texts", segments(msg), 1)
check("one char over plain (161): texts", segments(msg + "x"), 2)
# CTA: with one emoji, how many other characters still fit in one text?
check("CTA: letters next to one emoji in one text", 70 - units, 68)
check("CTA check: 68 letters + emoji = 1 text", segments("a" * 68 + emoji), 1)
check("CTA check: 69 letters + emoji = 2 texts", segments("a" * 69 + emoji), 2)

# Simulation: 100,000 random texts of 1-160 plain characters, with and without an emoji at a random spot
random.seed(8)
alpha = "abcdefghijklmnopqrstuvwxyz ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,!?"
more = 0
t = 0
for _ in range(100_000):
    n = random.randint(1, 160)
    s = "".join(random.choice(alpha) for _ in range(n))
    i = random.randint(0, n)
    a, b = segments(s), segments(s[:i] + emoji + s[i:])
    assert a == 1
    t += b
    more += b > 1
print(f"  sim: random 1-160 char texts, one emoji splits {more/1e5:.1%} of them; average {t/1e5:.2f} texts")
# texts of 69+ characters split with an emoji: 92 of 160 lengths
check("lengths 1-160 that split with an emoji", sum(1 for n in range(1, 161) if n + 2 > 70), 92)
print("ALL OK" if ok else "FAILED")
sys.exit(0 if ok else 1)
