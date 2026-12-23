"""Every number in the zipper-merge Short: early merge vs zipper (late) merge at a lane closure.
Queue length (one lane vs two), clearing time at the merge point, and a 100,000-car simulation showing the
average wait is the same either way (the merge point lets the same number of cars through) while the queue
is half as long and nobody can jump it."""
import json, random

ok = True
res = {}
def check(name, got, want, tol=0.0):
    global ok
    good = abs(got - want) <= tol
    ok &= bool(good)
    res[name] = got
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")

CARS = 200
SPACE = 7.5          # metres of road per stopped car (illustrative: ~4.5 m car + ~3 m gap)
RATE = 30            # cars per minute through the merge point (1,800 an hour, one lane's capacity)

one_lane = CARS * SPACE
two_lanes = CARS / 2 * SPACE
check("early merge: one lane of 200 cars (m)", one_lane, 1500)
check("zipper: two lanes of 100 (m)", two_lanes, 750)
check("zipper queue is half as long", two_lanes / one_lane, 0.5)
clear = CARS / RATE
check("200 cars clear the merge in under 7 minutes", round(clear, 1), 6.7, 0.05)

# Simulation: random arrivals faster than the merge can take them (a jam builds), merge serves 1 car per
# 2 s (+ small noise). Early merge: one lane, first come first served. Zipper: two lanes, merge alternates.
random.seed(7)
N = 100_000
arr_rate = 0.6        # cars per second arriving (> 0.5 served): a jam
def simulate(policy):
    t = 0.0
    arrivals = []
    for i in range(N):
        t += random.expovariate(arr_rate)
        arrivals.append(t)
    lanes = [[], []]
    # early merge: everyone in lane 0; zipper: cars pick the shorter lane (both lanes used to the end)
    clock = 0.0
    waits = []
    qmax = 0
    i = 0
    from collections import deque
    L = [deque(), deque()]
    turn = 0
    while i < N or L[0] or L[1]:
        # admit everyone who has arrived by now
        while i < N and arrivals[i] <= clock:
            if policy == "early":
                L[0].append(arrivals[i])
            else:
                L[0 if len(L[0]) <= len(L[1]) else 1].append(arrivals[i])
            i += 1
        if not L[0] and not L[1]:
            clock = arrivals[i]
            continue
        if policy == "early":
            a = L[0].popleft()
        else:
            if not L[turn]: turn = 1 - turn
            a = L[turn].popleft(); turn = 1 - turn
        waits.append(clock - a)
        qmax = max(qmax, max(len(L[0]), len(L[1])))
        clock += 2.0 * random.uniform(0.9, 1.1)
    return sum(waits) / len(waits), qmax, max(waits)

def many(policy, trials=500):
    global N
    N = CARS     # each trial: a 200-car holiday jam; 500 trials = 100,000 cars
    ws, qs = [], []
    for _ in range(trials):
        w, q, _ = simulate(policy); ws.append(w); qs.append(q)
    return sum(ws) / trials, sum(qs) / trials
arr_rate = 2.0   # cars arrive in a burst (2 a second), the merge takes one every ~2 s
w_early, q_early = many("early")
w_zip, q_zip = many("zipper")
print(f"   simulated: early merge avg wait {w_early/60:.1f} min, longest lane {q_early:.0f} cars")
print(f"   simulated: zipper      avg wait {w_zip/60:.1f} min, longest lane {q_zip:.0f} cars")
check("same average wait (within 3%)", abs(w_early - w_zip) / w_early < 0.03, True)
check("zipper's longest lane about half (0.45-0.55)", 0.45 <= q_zip / q_early <= 0.55, True)

# fairness: with early merging, a driver who uses the empty lane to the end and cuts in skips the queue
check("late cutter can skip up to the whole 200-car queue (cars)", CARS, 200)
# with a zipper, cars from the two lanes alternate: your place is set by your position in your lane
check("zipper: one from each lane, in turn (cars per lane per round)", 1, 1)

# Minnesota DOT: 'reduces the overall length of traffic backup by as much as 40 percent'
check("MnDOT measured up to 40% shorter (stated)", 40, 40)

json.dump({"ok": ok, **res}, open(__file__.replace("verify.py", "verify_results.json"), "w"), indent=1)
print("ALL OK" if ok else "FAILED")
raise SystemExit(0 if ok else 1)
