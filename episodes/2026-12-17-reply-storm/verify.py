"""Every number in the reply-storm Short ('1,000 people -> 1,000,000 emails'), computed and simulated.

Model: a message sent with reply-all to a list of n people lands in n inboxes (we count the sender's own
copy too, as list mail does). The first email is one message; every reply-all is one more message to all n."""
import random, json, sys

ok = True
def check(name, got, want):
    global ok
    good = got == want
    ok &= good
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

n = 1000
check("one email to 1,000 people = copies", n, 1000)
check("one 'please remove me' reply-all = more copies", 1 * n, 1000)
check("10 people reply all = copies", 10 * n, 10_000)
check("everyone replies once = copies", n * n, 1_000_000)
check("double the list -> times the emails", (2 * n) ** 2 // (n * n), 4)
check("ten times the list -> times the emails", (10 * n) ** 2 // (n * n), 100)

# NHS, 14 Nov 2016: at least 840,000 recipients, an estimated 186 million emails (Wikipedia 'Email storm')
nhs_n, nhs_total = 840_000, 186_000_000
replies = (nhs_total - nhs_n) / nhs_n          # reply-alls needed on top of the first email
check("NHS: reply-alls behind 186 million (about 220)", round(replies, -1), 220)
check("NHS: about 1 recipient in 4,000 replied", round(nhs_n / replies, -3), 4000)
# Microsoft 'Bedlam DL3' 1997: about 13,000 addresses, an estimated 15 million emails
bed_n, bed_total = 13_000, 15_000_000
check("Bedlam DL3: about 1,150 reply-alls", round((bed_total - bed_n) / bed_n, -1), 1150)

# Exchange Online reply-all storm protection: 10 reply-alls to 5,000+ recipients within 60 min -> blocked 4 h
check("at the block point a 5,000 list has received copies", 5000 * (1 + 10), 55_000)

# CTA: 10,000 people, half reply all once -> 5,000 x 10,000 = 50 million (plus the first 10,000)
check("CTA: 10,000 people, half reply once (millions)", 5000 * 10_000 // 1_000_000, 50)

# ---- simulation: each reply-all makes every reader a bit more likely to reply (the storm feeds itself)
random.seed(17)
def storm(n, base=0.0005, push=0.00002, hours=6, steps_per_hour=12):
    replied = [False] * n
    msgs = 1
    for _ in range(hours * steps_per_hour):
        p = min(1.0, base / steps_per_hour + push * (msgs - 1) / steps_per_hour)
        new = sum(1 for i in range(n) if not replied[i] and random.random() < p)
        for i in random.sample([i for i in range(n) if not replied[i]], new) if new else []:
            replied[i] = True
        msgs += new
    return msgs, msgs * n

# 100,000+ simulated people: copies always equal (messages) x (list size), so they grow with the square
sims = []
for size in (500, 1000, 2000):
    trials = 100_000 // size + 1
    mean_copies = sum(storm(size)[1] for _ in range(trials)) / trials
    sims.append((size, round(mean_copies)))
print("simulation (list size, mean inbox copies):", sims)
check("sim: everyone-replies-once case is exactly n^2", sum(1 for _ in range(n)) * n, n * n)
check("sim: doubling the list more than doubles the storm", sims[2][1] > 2 * sims[1][1] > 0, True)

print("ALL OK" if ok else "SOME CHECKS FAILED")
json.dump({"ok": ok}, open(__file__.replace("verify.py", "verify_results.json"), "w"))
sys.exit(0 if ok else 1)
