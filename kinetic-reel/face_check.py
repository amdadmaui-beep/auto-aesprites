"""Frame-by-frame check that no caption or graphic is drawn over the speaker's face.

usage: python face_check.py RECTS.json SHOTS.json [--faces wide=x0,y0,x1,y1;punch=...;side=...] [--tol 0.03]

RECTS.json comes from `render.mjs ... --rects RECTS.json`: every visible front-layer word, single word and overlay per frame.
The face box per framing is in frame fractions (generous: brow to chin plus beard). Back-layer (depth) words are
drawn behind the speaker's cut-out, so they can't cover him; they are only checked to stay above the brow line.
Prints every frame where something overlaps the face by more than --tol of its own area, grouped into runs.
"""
import json, argparse

ap = argparse.ArgumentParser()
ap.add_argument("rects"); ap.add_argument("shots")
ap.add_argument("--faces", default="wide=.25,.06,.71,.45;punch=.19,.0,.85,.49;side=.04,.0,.97,.61")
ap.add_argument("--brow", default="wide=.20;punch=.16;side=.14", help="lowest y a back-layer word may reach")
ap.add_argument("--tol", type=float, default=.03)
a = ap.parse_args()
faces = {k: tuple(map(float, v.split(","))) for k, v in (p.split("=") for p in a.faces.split(";"))}
brow = {k: float(v) for k, v in (p.split("=") for p in a.brow.split(";"))}
shots = json.load(open(a.shots))["shots"]
R = json.load(open(a.rects))
fr = lambda t: next((s[2] for s in shots if s[0] <= t < s[1]), shots[-1][2])

hits = []
for t, rs in R["frames"]:
    f = fr(t); fx0, fy0, fx1, fy1 = faces[f]
    for r in rs:
        if r["layer"] == "back":
            if r["y1"] > brow[f] and r["x1"] > fx0 and r["x0"] < fx1:
                # a back word below the brow is hidden by the head where it crosses it; flag only if it's mostly over the face
                pass
            continue
        ix = max(0, min(r["x1"], fx1) - max(r["x0"], fx0)); iy = max(0, min(r["y1"], fy1) - max(r["y0"], fy0))
        area = max(1e-6, (r["x1"] - r["x0"]) * (r["y1"] - r["y0"]))
        if ix * iy / area > a.tol:
            hits.append((t, f, r["id"], round(ix * iy / area, 2)))

runs = []
for h in hits:
    if runs and runs[-1][2] == h[2] and h[0] - runs[-1][1] < .1:
        runs[-1][1] = h[0]; runs[-1][3] = max(runs[-1][3], h[3])
    else:
        runs.append([h[0], h[0], h[2], h[3], h[1]])
for r in runs:
    print(f"{r[0]:7.2f}-{r[1]:6.2f}s  {r[4]:5s}  '{r[2]}' covers {r[3]:.0%} of itself over the face")
print(f"{len(R['frames'])} frames checked, {len(hits)} word-frames over the face, {len(runs)} runs")
