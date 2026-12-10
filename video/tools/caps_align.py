# Usage: python -I tools/caps_align.py <words.json> <spec.json> <out.json>   (see .claude/skills/jackie-edit-style)
# Jackie-style captions from caption TEXT + Whisper word times (no index bookkeeping).
# spec.json: {"captions": [{"text": "LINE ONE/!BIG LINE", "box": "WORD", "fx": "...", "fxWord": "...", "ring": true}, ...],
#             "tags": [["first words", "last words", "LABEL"], ...]}
# Captions must follow the speech in order. Every shown word gets the time it is spoken (difflib
# alignment; unmatched words are interpolated). t0 = first word, each "/" line appears when its
# first word is said (ls), box stamps at the boxed word (boxAt). Timing rules as build_caps.py.
import difflib, json, re, sys

words = json.load(open(sys.argv[1], encoding="utf-8")); spec = json.load(open(sys.argv[2], encoding="utf-8")); out = sys.argv[3]
HOLD, BRIDGE, LINGER = 0.15, 0.5, 0.45
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower().replace("%", "percent"))
wt = [norm(w["w"]) for w in words]

disp = []  # (cap index, line index, token)
for ci, c in enumerate(spec["captions"]):
    for li, line in enumerate(c["text"].split("/")):
        for tok in line.lstrip("!").replace("*", "").split():
            disp.append((ci, li, tok))
dt = [norm(t) for _, _, t in disp]
idx = [None] * len(dt)
for a, b, n in difflib.SequenceMatcher(None, dt, wt, autojunk=False).get_matching_blocks():
    for k in range(n):
        idx[a + k] = b + k
times = [words[i]["s"] if i is not None else None for i in idx]
ends = [words[i]["e"] if i is not None else None for i in idx]
miss = [disp[k][2] for k in range(len(dt)) if idx[k] is None]
# interpolate unmatched words between their matched neighbours
for k in range(len(times)):
    if times[k] is None:
        prev = next((j for j in range(k - 1, -1, -1) if idx[j] is not None), None)
        nxt = next((j for j in range(k + 1, len(dt)) if idx[j] is not None), None)
        if prev is not None and nxt is not None:
            frac = (k - prev) / (nxt - prev)
            times[k] = words[idx[prev]]["s"] + frac * (words[idx[nxt]]["s"] - words[idx[prev]]["s"])
        else:
            times[k] = words[idx[prev]]["e"] if prev is not None else words[idx[nxt]]["s"]
        ends[k] = times[k] + 0.25

caps = []
for ci, c in enumerate(spec["captions"]):
    ks = [k for k in range(len(disp)) if disp[k][0] == ci]
    ws = [round(times[k], 2) for k in ks]
    nlines = len(c["text"].split("/"))
    ls = [round(min(times[k] for k in ks if disp[k][1] == li) - 0.02, 2) for li in range(nlines)]
    cap = {"t0": round(max(0, ws[0] - 0.02), 2), "end": max(ends[k] for k in ks), "text": c["text"], "ws": ws, "ls": ls}
    ls[0] = cap["t0"]
    for key in ("ring", "fx", "fxWord", "who"):
        if key in c: cap[key] = c[key]
    if "box" in c:
        cap["box"] = c["box"]
        first = c["box"].split()[0]
        bk = next(k for k in ks if norm(disp[k][2]) == norm(first))
        cap["boxAt"] = round(times[bk], 2)
    caps.append(cap)
for k, c in enumerate(caps):
    nxt = caps[k + 1]["t0"] if k + 1 < len(caps) else None
    t1 = c["end"] + HOLD
    if nxt is not None:
        t1 = nxt if nxt - c["end"] < BRIDGE else max(t1, min(c["end"] + LINGER, nxt))
    else:
        t1 = c["end"] + LINGER
    c["t1"] = round(max(t1, c["end"] + 0.12), 2)
for a, b in zip(caps, caps[1:]):
    if a["t1"] > b["t0"]:
        a["t1"] = round(max(a["end"], b["t0"]), 2); b["t0"] = a["t1"]; b["ls"][0] = b["t0"]
for c in caps:
    del c["end"]


def find(phrase, after=-1e9):
    t = [norm(x) for x in phrase.split()]
    for i in range(len(wt) - len(t) + 1):
        if wt[i:i + len(t)] == t and words[i]["s"] >= after:
            return i, i + len(t) - 1
    sys.exit(f"tag phrase not found: {phrase}")


tags = []
for a, b, label in spec.get("tags", []):
    i, _ = find(a); _, j = find(b, words[i]["s"])
    tags.append({"t0": round(words[i]["s"] - 0.1, 2), "t1": round(words[j]["e"] + 0.4, 2), "label": label})
for x, y in zip(tags, tags[1:]):
    if y["t0"] - x["t1"] < 1.5:
        x["t1"] = y["t0"]
json.dump({"captions": caps, "tags": tags}, open(out, "w", encoding="utf-8"), indent=1)
early = [c["text"] for c in caps if c["ls"][0] > c["ws"][0] + 0.01]
print(f"{len(caps)} captions, {len(tags)} tags, unmatched words: {miss or 'none'} -> {out}")
