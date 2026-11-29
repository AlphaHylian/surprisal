"""Every number in the jpeg-long video, computed.
Usage: verify.py [kodak_dir]. Real-photo measurements use the Kodak test set (768x512, released by
Kodak for unrestricted use; https://r0k.us/graphics/kodak/): kodim03, 05, 07, 15, 19, 23. Missing
files are downloaded into kodak_dir (default build/kodak). JPEG encoding is Pillow's libjpeg."""
import glob, io, json, os, sys, urllib.request
import numpy as np
from PIL import Image
from scipy.fft import dctn, idctn

HERE = os.path.dirname(os.path.abspath(__file__))
KD = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "build", "kodak")
os.makedirs(KD, exist_ok=True)
NAMES = ["kodim03", "kodim05", "kodim07", "kodim15", "kodim19", "kodim23"]
for n in NAMES:
    p = os.path.join(KD, n + ".png")
    if not os.path.exists(p):
        try: urllib.request.urlretrieve(f"https://r0k.us/graphics/kodak/kodak/{n}.png", p)
        except Exception as e: print("   download failed", n, e)
ok = True; R = {}
def check(name, good, detail=""):
    global ok
    ok &= bool(good)
    print(f"{'OK ' if good else 'BAD'} {name} {detail}")
def jpg(im, q, sub=2):
    b = io.BytesIO(); im.save(b, "JPEG", quality=q, subsampling=sub); return b.getvalue()
def dec(d): return Image.open(io.BytesIO(d)).convert("RGB")
def psnr(a, b):
    a = np.asarray(a, float); b = np.asarray(b, float); return 10 * np.log10(255**2 / np.mean((a - b) ** 2))
Q50 = np.array([16,11,10,16,24,40,51,61,12,12,14,19,26,58,60,55,14,13,16,24,40,57,69,56,14,17,22,29,51,87,80,62,18,22,37,56,68,109,103,77,24,35,55,64,81,104,113,92,49,64,78,87,103,121,120,101,72,92,95,98,112,100,103,99]).reshape(8, 8)
def qtab(q):
    s = 5000 / q if q < 50 else 200 - 2 * q
    return np.clip(np.floor((Q50 * s + 50) / 100), 1, 255)
def yblocks(im):
    Y = np.asarray(im.convert("YCbCr"))[:, :, 0].astype(float) - 128
    h, w = (Y.shape[0] // 8) * 8, (Y.shape[1] // 8) * 8
    return Y[:h, :w].reshape(h // 8, 8, w // 8, 8).swapaxes(1, 2).reshape(-1, 8, 8)

# ---- chapter 1-2: the photo in numbers
check("12 MP x 3 bytes = 36 million bytes", 12_000_000 * 3 == 36_000_000)
check("a byte holds 0..255 (256 levels), 256^3 = 16.7 million colours", 256**3 == 16_777_216)
check("24 bits per pixel", 3 * 8 == 24)
par = Image.open(os.path.join(HERE, "photo", "kodim23.png")).convert("RGB")
raw = par.size[0] * par.size[1] * 3
check("parrot test photo 768 x 512 = 393,216 pixels, 1,179,648 bytes raw", par.size == (768, 512) and raw == 1_179_648)
sizes = {q: len(jpg(par, q)) for q in (95, 90, 75, 50, 25, 10)}
R["parrot_sizes"] = sizes
print("   parrot sizes:", {q: f"{s/1000:.0f} KB, {raw/s:.0f}x" for q, s in sizes.items()})
check("parrots at quality 90: about 77 KB, 15x smaller", 70_000 < sizes[90] < 85_000 and 14.5 < raw / sizes[90] < 16)
check("parrots at quality 75: about 42 KB, 28x smaller", 38_000 < sizes[75] < 45_000 and 27 < raw / sizes[75] < 29.5)
check("parrots at quality 10: about 12 KB, 100x smaller", 10_000 < sizes[10] < 13_000 and 97 < raw / sizes[10] < 106)
bpp75 = sizes[75] * 8 / (768 * 512)
check("quality 75: under 1 bit per pixel instead of 24", bpp75 < 1, f"{bpp75:.2f}")

pb = io.BytesIO(); par.save(pb, "PNG", optimize=True)
check("lossless (PNG) parrots: about 560 KB, only about 2x smaller", 540_000 < len(pb.getvalue()) < 575_000 and 2.0 < raw / len(pb.getvalue()) < 2.25, f"{len(pb.getvalue())}")
# ---- chapter 3: brightness and colour
c = np.array([0.299, 0.587, 0.114]); check("JFIF brightness weights 0.299 R + 0.587 G + 0.114 B sum to 1", abs(c.sum() - 1) < 1e-12)
check("green counts most (0.587), blue least (0.114)", c.argmax() == 1 and c.argmin() == 2)
check("4:2:0 = one colour sample per 2x2 = 4 pixels; 3 bytes -> 1 + 2/4 = 1.5 per pixel, half", 1 + 2 / 4 == 1.5)
a, b = jpg(par, 100, 0), jpg(par, 100, 2)
cut = 1 - len(b) / len(a)
check("parrots at quality 100: halving the colour makes the file 38% smaller", 0.36 < cut < 0.40, f"{len(a)} -> {len(b)}, {cut:.1%}")
p444, p420 = psnr(par, dec(a)), psnr(par, dec(b))
check("and the picture stays within 44 dB of the original (444: 50 dB)", p420 > 44, f"{p444:.1f} vs {p420:.1f} dB")

# ---- chapter 4: 64 patterns
rng = np.random.default_rng(0)
blk = rng.integers(0, 256, (8, 8)).astype(float) - 128
check("8 x 8 = 64 pixels = 64 patterns, DCT round trip exact", np.allclose(idctn(dctn(blk, norm="ortho"), norm="ortho"), blk))
B = yblocks(par)
co = dctn(B, axes=(1, 2), norm="ortho")
e = co**2; idx = np.add.outer(np.arange(8), np.arange(8))
low = e[:, idx <= 2].sum() / e.sum()
check("parrots: 6 lowest patterns (top-left corner) carry over 95% of all brightness energy", low > 0.95, f"{low:.1%}")
check("parrots: 6,144 brightness blocks", B.shape[0] == 6144)
ac = e[:, idx > 0].sum() / e.sum()
print(f"   share of energy outside the flat pattern: {ac:.1%}")

# ---- chapter 5: rounding
check("standard table: 16 top-left, 99 bottom-right", Q50[0, 0] == 16 and Q50[7, 7] == 99)
check("quality 75 table halves the quality-50 table (16 -> 8)", qtab(75)[0, 0] == 8 and qtab(75)[7, 7] == 50)
check("quality 10 table is 5x the quality-50 table (16 -> 80, 99 -> 255 capped)", qtab(10)[0, 0] == 80 and qtab(10)[7, 7] == 255)
QC = np.full((8, 8), 99); QC[:4, :4] = [[17, 18, 24, 47], [18, 21, 26, 66], [24, 26, 56, 99], [47, 66, 99, 99]]
check("standard colour table: 17 top-left, 99 in 51 of 64 cells", QC[0, 0] == 17 and (QC == 99).sum() == 51 and (QC >= Q50 - 100).all())
zs = {}
for n in NAMES:
    f = os.path.join(KD, n + ".png")
    if not os.path.exists(f): continue
    bb = yblocks(Image.open(f).convert("RGB")); cc = dctn(bb, axes=(1, 2), norm="ortho")
    zs[n] = {q: float((np.round(cc / qtab(q)) == 0).sum(axis=(1, 2)).mean()) for q in (90, 75, 50, 10)}
R["zeros"] = zs
for n, z in zs.items(): print(f"   {n}: zeros of 64 at q90/75/50/10: " + " / ".join(f"{z[q]:.1f}" for q in (90, 75, 50, 10)))
if len(zs) == 6:
    z75 = [z[75] for z in zs.values()]
    check("6 Kodak photos at quality 75: 43 to 56 of 64 round to zero on average", min(z75) >= 43 and max(z75) <= 56.5, f"{min(z75):.1f}-{max(z75):.1f}")
    check("parrots at quality 75: about 56 of 64 zero", 55.5 < zs["kodim23"][75] < 57, f"{zs['kodim23'][75]:.1f}")
# a real block (the one on screen): parrot head area
by, bx = 33, 56
blk = B[by * 96 + bx]; cq = np.round(dctn(blk, norm="ortho") / qtab(75))
nz = int((cq != 0).sum()); rec = idctn(cq * qtab(75), norm="ortho")
err = np.abs(rec - blk).mean()
R["block"] = {"pixels": (blk + 128).round().astype(int).tolist(), "q75": cq.astype(int).tolist(), "nonzero": nz, "mean_abs_err": float(err)}
print(f"   on-screen block (row {by}, col {bx}): {nz} nonzero of 64, mean error {err:.1f} of 255")
check("on-screen block: 12 numbers kept of 64, average pixel off by about 2 of 255", nz == 12 and 1.5 < err < 3)

# ---- chapter 6: packing
zz = sorted(((i, j) for i in range(8) for j in range(8)), key=lambda p: (p[0] + p[1], p[1] if (p[0] + p[1]) % 2 else p[0]))
check("zigzag visits all 64 cells low to high frequency", len(set(zz)) == 64 and zz[0] == (0, 0) and zz[-1] == (7, 7))
cqa = np.round(co / qtab(75)).reshape(-1, 64)[:, [i * 8 + j for i, j in zz]]
last = np.array([np.max(np.nonzero(r)[0]) if r.any() else -1 for r in cqa])
tail = (63 - last).mean()
check("parrots at q75: after the last nonzero number, a block has 50+ zeros on average, sent as one end-of-block code", tail > 50, f"{tail:.1f}")
# Huffman codes shown on screen: read the brightness AC table (class 1, id 0) out of a real libjpeg file
data = jpg(par, 75); k = 2; codes = {}
while k < len(data):
    mk, ln = data[k + 1], int.from_bytes(data[k + 2:k + 4], "big")
    if mk == 0xC4:
        seg = data[k + 4:k + 2 + ln]; p = 0
        while p < len(seg):
            tc_th = seg[p]; bits = list(seg[p + 1:p + 17]); n = sum(bits); vals = list(seg[p + 17:p + 17 + n]); p += 17 + n
            if tc_th == 0x10:
                code, vi = 0, 0
                for L, cnt in enumerate(bits, 1):
                    for _ in range(cnt):
                        codes[vals[vi]] = format(code, f"0{L}b"); code += 1; vi += 1
                    code <<= 1
    if mk == 0xDA: break
    k += 2 + ln
check("libjpeg brightness AC table: a lone +-1 = 00, end of block = 1010, 15 zeros + size-10 value = 1111111111111110",
      codes.get(0x01) == "00" and codes.get(0x00) == "1010" and codes.get(0xFA) == "1111111111111110", f"{codes.get(0x01)} {codes.get(0x00)} {codes.get(0xFA)}")
# ---- chapter 7: when you can tell
cur = par; g = {}
for k in range(1, 101):
    cur = dec(jpg(cur, 75))
    if k in (1, 10, 100): g[k] = psnr(par, cur)
check("re-saving at the same quality settles: 10 saves and 100 saves look the same", abs(g[10] - g[100]) < 0.2, f"{g[1]:.1f}, {g[10]:.1f}, {g[100]:.1f} dB")
cur = par; h = {}
for k in range(1, 101):
    cur = dec(jpg(cur, 60 + (k * 7) % 30))
    if k in (1, 10, 100): h[k] = psnr(par, cur)
check("re-saving with changing quality (60-89) keeps getting worse: 100 saves far below 1", h[100] < h[1] - 8, f"{h[1]:.1f}, {h[10]:.1f}, {h[100]:.1f} dB")
rms = lambda p: 255 / 10 ** (p / 20)
ratio = rms(h[100]) / rms(h[1])
check("after 100 shifting saves, the average pixel error is about 3x what one save gives", 2.7 < ratio < 3.3, f"{ratio:.2f}x (rms {rms(h[1]):.1f} -> {rms(h[100]):.1f})")
R["gen"] = {"same": g, "varying": h}
# ---- facts / CTA
check("standard approved 1992, DCT proposed 1972, paper 1974: 20 years from idea to standard", 1992 - 1972 == 20)
check("CTA: 4000 x 3000 photo, 4:2:0 keeps 2000 x 1500 = 3 million colour samples per channel", 2000 * 1500 == 3_000_000 and 4000 * 3000 // 4 == 3_000_000)
json.dump(R, open(os.path.join(HERE, "verify_results.json"), "w"), indent=1, default=str)
print("ALL OK" if ok else "SOME CHECKS FAILED")
