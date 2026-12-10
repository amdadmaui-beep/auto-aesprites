# Smooth 9:16 camera for the Patricia clips, the same idea as tools/smooth_crop.py (the Jackie clips): one framing
# per take, the crop holds still while she is near the middle and glides (eased, speed-limited) only when she
# drifts toward an edge. A zoom change happens only at a real cut (a trim join), where it hides the jump.
# Writes src/patricia/tracks.json: per clip, the takes (part time, y0, crop height) and the crop left edge (x0, source
# px) for every composition frame (29.97 fps) from the part start.
import json
import numpy as np

FPS = 30000 / 1001


def load(path):
    d = json.load(open(path))
    t = np.arange(len(d["x"])) * d["step"]
    x = np.array([np.nan if v is None else v for v in d["x"]], float)
    return t, x


def clean(t, x, win=7):
    ok = ~np.isnan(x)
    x = np.interp(t, t[ok], x[ok])
    return np.array([np.median(x[max(0, i - win // 2): i + win // 2 + 1]) for i in range(len(x))])


def glide(pos, cw, sw, x_lo=0, x_hi=None):
    """pos: subject centre per frame. Returns crop left edge per frame."""
    x_hi = sw - cw if x_hi is None else x_hi
    dead, edge = 0.12 * cw, 0.30 * cw  # free zone, and the point where the camera must catch up hard
    vmax, ease, gain = 5.0 * cw / 608, 0.12, 0.08
    c = float(np.median(pos[: int(FPS)]))
    v, out = 0.0, []
    for p in pos:
        err = p - c
        want = 0.0 if abs(err) <= dead else np.sign(err) * min(vmax, (abs(err) - dead) * gain)
        v += (want - v) * ease
        c += v
        if abs(p - c) > edge:  # never let her get near the frame edge
            c = p - np.sign(p - c) * edge
        out.append(min(x_hi, max(x_lo, c - cw / 2)))
    return out


def build(pos_t, pos_x, start, dur, takes, sw):
    """takes: [(from_clip_time, y0, h)] in clip time; returns dict for tracks.json."""
    n = int(round(dur * FPS))
    t = start + np.arange(n) / FPS
    p = np.interp(t, pos_t, pos_x)
    x0 = np.zeros(n)
    bounds = [tk[0] for tk in takes] + [1e9]
    out_takes = []
    for k, (a, y0, h, *lim) in enumerate(takes):
        cw = h * 9 / 16
        i0, i1 = np.searchsorted(t, a), np.searchsorted(t, bounds[k + 1])
        if i1 <= i0:
            continue
        x_lo, x_hi = (lim[0] if lim else 0), (lim[1] - cw if lim else sw - cw)
        x0[i0:i1] = glide(p[i0:i1], cw, sw, x_lo, x_hi)
        out_takes.append({"from": round(max(0.0, a - start), 3), "y0": y0, "h": h})
    return {"start": start, "takes": out_takes, "x0": [round(float(v), 1) for v in x0]}


tracks = {}
LP = (40, 1200)  # Laughter Party framing: crop 1200 tall from y 40 (head clear of the hook, knees in)
TIGHT = (150, 1000)
# Breakup, one uncut take (breakup_src.mp4, the original 78-232 s cut of the set).
bt, bx = load("src/patricia/breakup_pos.json"); bx = clean(bt, bx)
tracks["breakup"] = build(bt, bx, 2.8, 110.8, [(2.8, *LP)], 2560)
# Pandemic breakup: one continuous take.
tt, tx = load("src/patricia/tainted_pos.json"); tx = clean(tt, tx)
tracks["tainted"] = build(tt, tx, 0.2, 89.2, [(0.2, *LP)], 2560)

# Sex-ed book: one uncut take (sexed_full_src.mp4).
st, sx = load("src/patricia/sexed_full_pos.json"); sx = clean(st, sx)
tracks["sexed"] = build(st, sx, 0.45, 158.3, [(0.45, *LP)], 2560)

# Catcall (v3 source, see catcall_edl.json): one continuous camera for the whole clip (no hard cuts, user 2026-11-17).
# Worked out in the letterboxed panel's coordinates; after clip 16.77 the source shows the coach's zoomed view, so the
# same crop is converted with panel_map.json (x_zoom = s*x + tx) and the framing does not jump.
cm = json.load(open("src/patricia/catcall_manual.json"))
pm = json.load(open("src/patricia/panel_map.json"))
old_t = cm["t0"] + np.arange(len(cm["x"])) * cm["step"]
pts = []
for t, x in zip(old_t, cm["x"]):
    if t < 12.52: raw = t + 8.4; new = raw - 9.0; xl = x
    elif t < 17.22: raw = t - 12.52 + 37.15; new = raw - 25.23; xl = x
    else: raw = t - 17.22 + 49.4; new = raw - 32.18; xl = (x - pm["tx"]) / pm["s"]
    pts.append((new, xl))
pts.sort()
mt = np.array([p[0] for p in pts]); mx = np.array([p[1] for p in pts], float)
# Gentle camera through the crowd walk only (clip ~22-31): average her position over ~3 s there so it becomes one
# slow pan out and back. Elsewhere the camera follows her real position (no lag at the joins).
k = 1
sm = np.convolve(np.pad(mx, k, mode="edge"), np.ones(2 * k + 1) / (2 * k + 1), mode="valid")
mx = np.where((mt > 21.5) & (mt < 31.5), sm, mx)
H, Y0 = 894, 74
cw = H * 9 / 16
n = int(round(59.6 * FPS))
t = np.arange(n) / FPS
p = np.interp(t, mt, mx)
x_lb = np.array(glide(p, cw, 980, 0, 980 - cw))
# Per-frame map from the letterboxed panel to the frame actually shown: identity before the coach's zoom, the
# measured zoom animation during it (panel_anim.json), the final zoom after it (panel_map.json).
anim = {int(k2): v for k2, v in json.load(open("src/patricia/panel_anim.json")).items()}
first_anim = min(anim)
maps = []
for i in range(n):
    if i in anim: maps.append(anim[i])
    elif i < first_anim: maps.append([1.0, 0.0, 0.0])
    else: maps.append([pm["s"], pm["tx"], pm["ty"]])
maps = np.array(maps)
# The zoomed view only shows letterbox x up to ~745, so ease the camera's right limit down over the 2 s before
# the zoom (smoothstep) instead of jumping when it starts.
lim_hi = 745 - cw
r = np.clip((t - 14.6) / 2.0, 0, 1)
cap = (980 - cw) + (lim_hi - (980 - cw)) * (r * r * (3 - 2 * r))
x_lb = np.minimum(x_lb, cap)
tracks["catcall"] = {"start": 0.0, "takes": [{"from": 0.0, "y0": Y0, "h": H}], "base": {"y0": Y0, "h": H},
                     "x0": [round(float(v), 1) for v in x_lb], "map": [[round(float(a), 5), round(float(b), 2), round(float(c), 2)] for a, b, c in maps]}

json.dump(tracks, open("src/patricia/tracks.json", "w"))
for k, v in tracks.items():
    x = np.array(v["x0"])
    print(k, len(x), "frames, x0 range", int(x.min()), int(x.max()), "max step", round(float(np.abs(np.diff(x)).max()), 1))
