"""Every number in the download-bits Short ('100 megabits: 1 GB in 84 s, not 10'), computed."""
import sys

ok = True
def check(name, got, want):
    global ok
    good = got == want
    ok &= good
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

PLAN_MBIT = 100                      # advertised megabits per second
GAME_MB = 1000                       # 1 GB = 1,000 MB (decimal, as the download size is quoted)
BITS_PER_BYTE = 8

# Ethernet frame on the wire (Wikipedia, Ethernet frame): preamble+SFD 8, header 14, FCS 4, gap 12
WIRE = 8 + 14 + 1500 + 4 + 12
MSS = 1500 - 20 - 20                 # IPv4 header 20 + TCP header 20 (no options)

check("naive time if megabits were megabytes, s", GAME_MB / PLAN_MBIT, 10)
mbytes = PLAN_MBIT / BITS_PER_BYTE
check("100 megabits a second in megabytes", mbytes, 12.5)
check("1,000 MB / 12.5 MB/s, s", GAME_MB / mbytes, 80)
check("bytes on the wire per full packet", WIRE, 1538)
check("bytes of your game per packet", MSS, 1460)
eff = MSS / WIRE
check("share that is your game, % (rounded)", round(eff * 100), 95)
good = mbytes * eff
check("useful MB/s (one decimal)", round(good, 1), 11.9)
t = GAME_MB / good
check("time for 1 GB, s (rounded)", round(t), 84)
check("extra seconds over 80", round(t - 80), 4)

# Packet-level check: cut 1 GB into 1,460-byte pieces, send each as a 1,538-byte frame at 100 Mbit/s
N = 10**9
full, rest = divmod(N, MSS)
wire_bytes = full * WIRE + (rest + WIRE - MSS if rest else 0)
t_sim = wire_bytes * 8 / (PLAN_MBIT * 1e6)
print(f"   packets: {full + (1 if rest else 0):,}, wire bytes {wire_bytes:,}, time {t_sim:.2f} s")
check("packet-level time, s (rounded)", round(t_sim), 84)

# With TCP timestamps (Linux default, 12 more bytes of label) it's a bit worse: 'at least' 84
t_ts = GAME_MB / (mbytes * (MSS - 12) / WIRE)
print(f"   with TCP timestamps: {t_ts:.1f} s")
check("84 is the best case", t_ts > t, True)

# CTA: 500 megabits, 50 GB game
t_cta = 50_000 / (500 / 8 * eff)
print(f"   CTA: 500 Mbit/s, 50 GB -> {t_cta:.0f} s = {t_cta/60:.1f} min")
check("CTA answer, minutes (rounded)", round(t_cta / 60), 14)

print("ALL OK" if ok else "FAILED")
sys.exit(0 if ok else 1)
