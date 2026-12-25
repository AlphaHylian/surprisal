"""Every number in the fifty-hours Short, from the IANA time zone database: how long 25 December exists on Earth."""
import json, math
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo, available_timezones
ok, res = True, {}
def check(name, got, want, tol=0.0):
    global ok
    good = got == want if not isinstance(want, (int, float)) else abs(got - want) <= tol
    ok &= bool(good); res[name] = got
    print(f"{'OK ' if good else 'BAD'} {name}: {got} (script: {want})")
U = timezone.utc
def start(z, d=25, y=2026): return datetime(y, 12, d, tzinfo=z if not isinstance(z, str) else ZoneInfo(z)).astimezone(U)
H = lambda td: td.total_seconds() / 3600
first = start("Pacific/Kiritimati"); baker = timezone(timedelta(hours=-12))
check("starts on Kiritimati (UTC)", first.isoformat(), "2026-12-24T10:00:00+00:00")
offs = {z: H(datetime(2026, 12, 25, tzinfo=ZoneInfo(z)).utcoffset()) for z in available_timezones() if "/" in z and not z.startswith("Etc")}
check("largest offset in use", max(offs.values()), 14)
check("smallest place offset in the database (American Samoa; Baker is UTC-12)", min(offs.values()), -11)
for z, h in (("Asia/Tokyo", 5), ("Europe/Paris", 13), ("America/New_York", 19)):
    check(f"hours after Kiritimati: {z}", H(start(z) - first), h)
check("hours until it reaches Baker Island", H(start(baker) - first), 26)
check("whole life of the date (h)", H(start(baker, 26) - first), 50)
check("brute force: minutes when it is 25 Dec somewhere / 60", sum(
    any((datetime(2026, 12, 23, tzinfo=U) + timedelta(minutes=m + 60 * o)).day == 25 for o in range(-12, 15)) for m in range(5 * 1440)) / 60, 50)
check("Line Islands jumped 24 h at the 1995 change", H(datetime(1995, 2, 1, tzinfo=ZoneInfo("Pacific/Kiritimati")).utcoffset() - datetime(1994, 12, 1, tzinfo=ZoneInfo("Pacific/Kiritimati")).utcoffset()), 24)
check("offset before (h)", H(datetime(1994, 12, 1, tzinfo=ZoneInfo("Pacific/Kiritimati")).utcoffset()), -10)
check("Samoa minus American Samoa (h)", offs["Pacific/Apia"] - offs["Pacific/Pago_Pago"], 24)
def km(a, b, c, d):
    a, b, c, d = map(math.radians, (a, b, c, d))
    return 6371 * math.acos(math.sin(a) * math.sin(c) + math.cos(a) * math.cos(c) * math.cos(b - d))
check("Apia (APW) to Pago Pago (PPG), km", round(km(-13.83, -172.008, -14.331, -170.711)), 150, 5)
cnt = [len({(datetime(2026, 12, 24, tzinfo=U) + timedelta(minutes=m + 60 * o)).date() for o in range(-12, 15)}) for m in range(1440)]
check("most dates at once (CTA answer)", max(cnt), 3)
check("hours a day with three dates (CTA)", cnt.count(3) / 60, 2)
json.dump(res, open(__file__.replace("verify.py", "verify_results.json"), "w"), indent=1)
raise SystemExit(0 if ok else 1)
