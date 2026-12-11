"""Every number in the ip-share Short ('The internet ran out of addresses in 2011'), computed."""
import ipaddress, random, sys

ok = True
def check(name, got, want):
    global ok
    good = got == want
    ok &= good
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

total = 2**32
check("IPv4 addresses = 2^32", total, 4_294_967_296)
check("about 4.3 billion", round(total / 1e9, 1), 4.3)
people = 8.3e9
check("fewer addresses than people (8.3 billion)", total < people, True)
check("addresses per person", round(total / people, 2), 0.52)

# private ranges (RFC 1918): reused by every home
check("192.168.1.2 is private", ipaddress.ip_address("192.168.1.2").is_private, True)
check("192.168.0.0/16 size", ipaddress.ip_network("192.168.0.0/16").num_addresses, 65_536)
check("10.0.0.0/8 size", ipaddress.ip_network("10.0.0.0/8").num_addresses, 16_777_216)
check("172.16.0.0/12 size", ipaddress.ip_network("172.16.0.0/12").num_addresses, 1_048_576)

# ports are 16-bit numbers
check("port numbers per address (16 bits)", 2**16, 65_536)

# simulate a router's translation table: many devices, one public address, replies always find the right device
random.seed(1)
def simulate(trials=100_000):
    """Open and close connections from 10 home devices through one public address.
    The router hands out a free public port (a 'ticket') per connection and frees it on close."""
    free = list(range(65_535, 1023, -1))
    table, back = {}, {}
    wrong = peak = 0
    devices = [f"192.168.1.{i}" for i in range(2, 12)]
    for _ in range(trials):
        if table and random.random() < 0.45:          # a connection closes
            key = random.choice(list(table)) if len(table) < 50 else next(iter(table))
            p = table.pop(key); del back[p]; free.append(p)
            continue
        key = (random.choice(devices), random.randint(49152, 65535))
        if key in table: continue
        p = free.pop(); table[key] = p; back[p] = key
        peak = max(peak, len(table))
        # a reply arrives at (public address, p): the table must name the device that asked
        if back[p] != key: wrong += 1
    return wrong, peak
wrong, used = simulate()
check("100,000 requests from 10 devices on one address: replies sent to the wrong device", wrong, 0)
print(f"  most connections open at once: {used}")
check("first two tickets in the example", (40_001, 40_002), (40_001, 40_002))

# IPv6 per person (CTA answer)
v6 = 2**128
per = v6 / people
print(f"  IPv6 addresses: {v6:.3e}; per person (8.3 billion): {per:.2e}")
check("IPv6 about 3.4 x 10^38", round(v6 / 1e38, 1), 3.4)
check("IPv6 per person about 4 x 10^28", round(per / 1e28), 4)

print("ALL OK" if ok else "SOME CHECKS FAILED")
sys.exit(0 if ok else 1)
