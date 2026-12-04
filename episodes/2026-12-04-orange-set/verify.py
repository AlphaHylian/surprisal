"""Monopoly: orange vs dark blue. Simulate landing frequencies with the standard US rules.
Board (Wikipedia, Monopoly (game)): 0 Go, 10 Jail, 30 Go To Jail.
Orange: 16 St. James, 18 Tennessee, 19 New York. Dark blue: 37 Park Place, 39 Boardwalk.
Chance at 7, 22, 36; Community Chest at 2, 17, 33. Railroads 5, 15, 25, 35. Utilities 12, 28.
Chance 16 cards: Go, Illinois(24), St. Charles(11), nearest utility, nearest railroad x2,
back 3, Go to Jail, Reading RR(5), Boardwalk(39), 6 non-moving. Community Chest: Go, Jail, 14 non-moving.
Three doubles in a row -> jail. Jail: try for doubles up to 3 turns (then pay and move by the 3rd roll),
also checked with the 'pay at once' strategy.
"""
import random
from fractions import Fraction
from itertools import product

ORANGE = [16, 18, 19]
BLUE = [37, 39]
CHANCE = {7, 22, 36}
CHEST = {2, 17, 33}

def nearest(pos, targets):
    for d in range(1, 41):
        if (pos + d) % 40 in targets:
            return (pos + d) % 40

def simulate(turns, strategy, seed):
    rng = random.Random(seed)
    counts = [0] * 40
    chance = list(range(16)); chest = list(range(16))
    rng.shuffle(chance); rng.shuffle(chest)
    ci = cc = 0
    pos, in_jail, jail_turns = 0, False, 0
    landings = 0
    for _ in range(turns):
        doubles = 0
        while True:
            a, b = rng.randint(1, 6), rng.randint(1, 6)
            if in_jail:
                if strategy == "pay" or a == b or jail_turns == 2:
                    in_jail = False; jail_turns = 0
                    roll_again = False  # leaving jail with doubles does not give another roll (common rule)
                else:
                    jail_turns += 1
                    counts[10] += 1; landings += 1
                    break
            else:
                if a == b:
                    doubles += 1
                    if doubles == 3:
                        pos = 10; in_jail = True; counts[10] += 1; landings += 1
                        break
                roll_again = a == b
            pos = (pos + a + b) % 40
            if pos == 30:
                pos = 10; in_jail = True
            elif pos in CHANCE:
                card = chance[ci % 16]; ci += 1
                if card == 0: pos = 0
                elif card == 1: pos = 24
                elif card == 2: pos = 11
                elif card == 3: pos = nearest(pos, {12, 28})
                elif card in (4, 5): pos = nearest(pos, {5, 15, 25, 35})
                elif card == 6:
                    pos = (pos - 3) % 40
                    if pos in CHEST:
                        c2 = chest[cc % 16]; cc += 1
                        if c2 == 0: pos = 0
                        elif c2 == 1: pos = 10; in_jail = True
                elif card == 7: pos = 10; in_jail = True
                elif card == 8: pos = 5
                elif card == 9: pos = 39
            elif pos in CHEST:
                card = chest[cc % 16]; cc += 1
                if card == 0: pos = 0
                elif card == 1: pos = 10; in_jail = True
            counts[pos] += 1; landings += 1
            if in_jail or not roll_again:
                break
    return counts, landings

# exact dice facts
two = {}
for a, b in product(range(1, 7), repeat=2):
    two[a + b] = two.get(a + b, 0) + 1
p = {s: Fraction(c, 36) for s, c in two.items()}
print("P(7) =", p[7], "P(6)=P(8) =", p[6], " P(9) =", p[9])
from_jail_orange = p[6] + p[8] + p[9]
print("from jail, one roll lands on orange:", from_jail_orange, float(from_jail_orange))  # 14/36
print("from jail 7 ->", 10 + 7, "(Community Chest)")
# Go To Jail (30) to dark blue: 37 needs 7 from 30, but you go to jail, never from 30.
for strat in ("stay", "pay"):
    counts, L = simulate(2_000_000, strat, 1 if strat == "stay" else 2)
    f = [c / L for c in counts]
    orange = sum(f[i] for i in ORANGE); blue = sum(f[i] for i in BLUE)
    top = sorted(range(40), key=lambda i: -f[i])[:6]
    print(f"[{strat}] jail {f[10]:.4f}  orange set {orange:.4f}  dark blue {blue:.4f}  ratio {orange/blue:.2f}")
    print(f"   per square: StJ {f[16]:.4f} Ten {f[18]:.4f} NY {f[19]:.4f} | Park {f[37]:.4f} Board {f[39]:.4f} | top {[(i, round(f[i],4)) for i in top]}")
    print(f"   per property: orange avg {orange/3:.4f}, blue avg {blue/2:.4f}; Park Place rank {sorted(range(40), key=lambda i: -f[i]).index(37)+1} of 40")
    # in a game of ~4 players, landings by opponents per 100 opponent turns

# Per 100 player turns (rent is paid per landing; jail waiting turns are not landings here)
print("--- per 100 turns, landings that stop on a square (excluding turns spent waiting in jail) ---")
for strat in ("stay", "pay"):
    counts, L = simulate(2_000_000, strat, 3 if strat == "stay" else 4)
    T = 2_000_000
    # remove waiting-in-jail entries: recount by re-simulating is costly; jail is not a property, so
    # orange/blue counts are exact; share of real landings = counts / (L - waiting)
    o = sum(counts[i] for i in ORANGE) / T * 100
    b = sum(counts[i] for i in BLUE) / T * 100
    so = [counts[i] / T * 100 for i in ORANGE]; sb = [counts[i] / T * 100 for i in BLUE]
    print(f"[{strat}] orange {o:.2f} per 100 turns, dark blue {b:.2f}, ratio {o/b:.2f}; squares orange {[round(x,2) for x in so]} blue {[round(x,2) for x in sb]}")
    assert min(so) > max(sb), "every orange square should beat every blue square"
    assert 1.7 < o / b < 1.95
print("ALL CHECKS PASSED")
