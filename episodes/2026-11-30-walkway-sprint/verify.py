"""Every number in the walkway-sprint Short, computed.
Walking 1.4 m/s (Wikipedia, Preferred walking speed: design guides use 1.4 m/s); walkway 0.5 m/s
(Wikipedia, Moving walkway: example speed 0.5 m/s); a 20 s sprint at 3 m/s.
Time saved by a burst = extra metres covered / the speed you'd otherwise be doing there
(sigh.github.io/puzzles/airport-walkway). Checked by formula and by a step-by-step simulation."""
import random
ok = True
def check(name, good, detail=""):
    global ok
    ok &= bool(good)
    print(f"{'OK ' if good else 'BAD'} {name} {detail}")

v, w, s, t = 1.4, 0.5, 3.0, 20.0
# sprint on the floor
d_floor = s * t
walk_floor = d_floor / v
saved_floor = walk_floor - t
check("floor sprint covers 60 m", d_floor == 60)
check("walking 60 m takes 43 s", round(walk_floor) == 43, f"{walk_floor:.2f}")
check("floor sprint saves 23 s", round(saved_floor) == 23, f"{saved_floor:.2f}")
# sprint on the walkway
d_belt = (s + w) * t
walk_belt = d_belt / (v + w)
saved_belt = walk_belt - t
check("3 + half = 3.5 m/s, 70 m on the belt", s + w == 3.5 and d_belt == 70)
check("walking on the belt 1.9 m/s", abs(v + w - 1.9) < 1e-12)
check("walking 70 m on the belt takes 37 s", round(walk_belt) == 37, f"{walk_belt:.2f}")
check("belt sprint saves only 17 s", round(saved_belt) == 17, f"{saved_belt:.2f}")
check("difference: 6 s more back on the floor", round(saved_floor - saved_belt) == 6, f"{saved_floor - saved_belt:.2f}")
# the mechanism: same extra 32 m either way
extra = (s - v) * t
check("sprint adds 1.6 m every second, 32 m in 20 s, either way", abs(s - v - 1.6) < 1e-12 and abs(extra - 32) < 1e-9
      and abs((d_floor - v * t) - extra) < 1e-9 and abs((d_belt - (v + w) * t) - extra) < 1e-9)
check("32 m at 1.4 = 23 s, at 1.9 = 17 s", round(extra / v) == 23 and round(extra / (v + w)) == 17)
# shoe: tie it for 15 s on the belt -> carried 7.5 m
tie = 15
check("tying a shoe 15 s on the belt: carried 7.5 m", w * tie == 7.5)

# simulation: a route of 100 m floor + 100 m walkway + 100 m floor, one 20 s sprint started at a random
# point; total time is always lowest when the whole sprint is on the floor. Also random speeds.
def total_time(sprint_start, v=v, w=w, s=s, t=t, dt=0.01, stop_at=None, stop_len=0.0):
    x, time, sprint_left, stopped = 0.0, 0.0, None, 0.0
    while x < 300:
        on_belt = 100 <= x < 200
        if sprint_left is None and x >= sprint_start:
            sprint_left = t
        if stop_at is not None and x >= stop_at and stopped < stop_len:
            speed = 0.0; stopped += dt
        elif sprint_left is not None and sprint_left > 0:
            speed = s; sprint_left -= dt
        else:
            speed = v
        x += (speed + (w if on_belt else 0.0)) * dt
        time += dt
    return time
on_floor = total_time(200.0)            # sprint starts as you step off
on_belt = total_time(100.0)             # sprint starts as you step on (70 m < 100 m, all on the belt)
check("simulated route: sprinting off the belt beats sprinting on it by ~6 s", 5.5 < on_belt - on_floor < 6.5, f"{on_belt - on_floor:.2f} s")
stop_floor = total_time(1e9, stop_at=90.0, stop_len=15)
stop_belt = total_time(1e9, stop_at=100.0, stop_len=15)
check("simulated: tie your shoe on the belt, arrive sooner", stop_belt < stop_floor, f"{stop_floor - stop_belt:.2f} s sooner")
rng = random.Random(7); wins = 0; N = 100_000
for _ in range(N):
    vv = rng.uniform(1.0, 1.7); ww = rng.uniform(0.3, 1.0); ss = vv + rng.uniform(0.2, 3.0); tt = rng.uniform(5, 40)
    a = tt * (ss / vv - 1); b = tt * ((ss + ww) / (vv + ww) - 1)
    wins += a > b
check("100,000 random walkers/belts/sprints: floor sprint saves more in every one", wins == N, f"{wins}/{N}")
print("ALL OK" if ok else "SOME CHECKS FAILED")
