"""Compare caption entry times of a render (render.mjs --track) with reference events.

usage: python timing_check.py REF_EVENTS.json TRACK.json [--tol 0.08]
A reference event is [word, first visible time]. The clone time is the first tracked frame,
within 0.6 s of the reference time, in which that word is visible (opacity > 0.05).
"""
import json, sys, argparse

ap = argparse.ArgumentParser()
ap.add_argument("ref"); ap.add_argument("track"); ap.add_argument("--tol", type=float, default=0.08)
a = ap.parse_args()
ref = json.load(open(a.ref))["events"]
tr = json.load(open(a.track))
fr = tr["frames"]
rows, fails = [], 0
for word, rt in ref:
    ct, prev = None, 0
    for t, items in fr:
        vis = sum(1 for i in items if i[0] == word and i[3] > 0.05)
        # an entry: one more copy of the word is visible than in the previous frame; keep the one nearest the reference
        if vis > prev and abs(t - rt) <= 0.6 and (ct is None or abs(t - rt) < abs(ct - rt)):
            ct = t
        prev = vis
    err = None if ct is None else ct - rt
    ok = err is not None and abs(err) <= a.tol + 1e-6
    fails += not ok
    rows.append((word, rt, ct, err, ok))
print(f"| word | ref s | clone s | error ms | pass |\n|---|---|---|---|---|")
for w, rt, ct, err, ok in rows:
    print(f"| {w} | {rt:.2f} | {'-' if ct is None else f'{ct:.2f}'} | {'-' if err is None else f'{err*1000:+.0f}'} | {'yes' if ok else 'NO'} |")
errs = [abs(r[3]) for r in rows if r[3] is not None]
print(f"\n{len(rows)-fails}/{len(rows)} within ±{a.tol*1000:.0f} ms; mean |error| {sum(errs)/len(errs)*1000:.0f} ms; max {max(errs)*1000:.0f} ms")
sys.exit(1 if fails else 0)
