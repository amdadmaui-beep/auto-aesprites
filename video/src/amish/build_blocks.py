# Amish copy of src/patricia/build_blocks.py (Patricia EXTRA words removed).
# Blocks file + Whisper words (source timeline) -> clip caption JSON with per-word start/end. ("##" = comment)
import json, re, sys
blocks_path, words_path, out, off, until = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]), float(sys.argv[5])
key = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
W = [w for w in json.load(open(words_path))["words"] if off <= w["s"] < until]
# Heard by medium.en and large-v3 on the full clip but not in the first transcript (source timeline).
# Heard by medium.en and large-v3 on the export but missing from the small.en transcript (source timeline).
EXTRA = []
W = sorted(W + [w for w in EXTRA if off <= w["s"] < until], key=lambda w: w["s"]); EXTRA = []
W += [w for w in EXTRA if off <= w["s"] < until]
blocks, cur = [], []
for raw in open(blocks_path, encoding="utf-8").read().splitlines():
    if raw.startswith("##"):
        continue
    if not raw.strip():
        if cur: blocks.append(cur)
        cur = []; continue
    kind = {"# ": "big", "* ": "lime", "! ": "punch", "~ ": "dim"}.get(raw[:2], "small")
    cur.append({"kind": kind, "text": raw[2:] if kind != "small" else raw})
if cur: blocks.append(cur)
import difflib
toks = [(bi, li, t) for bi, b in enumerate(blocks) for li, l in enumerate(b) for t in l["text"].split()]
A, B = [key(t[2]) for t in toks], [key(w["w"]) for w in W]
tm = [None] * len(toks)
for op, i1, i2, j1, j2 in difflib.SequenceMatcher(a=A, b=B, autojunk=False).get_opcodes():
    if op == "equal" or (op == "replace" and i2 - i1 == j2 - j1):
        for k in range(i2 - i1):
            tm[i1 + k] = (W[j1 + k]["s"] - off, W[j1 + k]["e"] - off)
    else:
        print(op, "shown:", " ".join(t[2] for t in toks[i1:i2]), "| heard:", " ".join(w["w"] for w in W[j1:j2]))
k = 0
while k < len(toks):  # unmatched shown words: spread between neighbours
    if tm[k] is None:
        j = k
        while tm[j] is None: j += 1
        lo, hi = tm[k - 1][1], tm[j][0]
        for m in range(k, j):
            tm[m] = (lo + (hi - lo) * (m - k) / (j - k), lo + (hi - lo) * (m - k + 1) / (j - k))
        print("interpolated:", " ".join(t[2] for t in toks[k:j]), f"{lo:.2f}-{hi:.2f}")
        k = j
    k += 1
PIN = {}
for i, t in enumerate(toks):
    if t[2] in PIN: tm[i] = PIN[t[2]]
n = 0
res = []
for b in blocks:
    for line in b:
        ws = line["text"].split()
        line["words"] = [{"w": t, "t": round(tm[n + i][0], 2), "e": round(tm[n + i][1], 2)} for i, t in enumerate(ws)]
        line["t"] = line["words"][0]["t"]
        n += len(ws)
    res.append({"t0": b[0]["t"], "lines": b})
print(f"blocks cover {n} of {len(W)} words")
for k, c in enumerate(res):
    end = c["lines"][-1]["words"][-1]["e"]
    nxt = res[k + 1]["t0"] if k + 1 < len(res) else None
    # Up until the next block; after a pause, linger 0.7 s past the last word (never less than +0.12).
    c["t1"] = round(nxt if nxt is not None and nxt - end < 1.0 else end + 0.7, 2)
    assert c["t1"] >= end + 0.12 or (nxt is not None and c["t1"] == nxt), c
    c["text"] = " ".join(("*" + l["text"] + "*") if l["kind"] != "small" else l["text"] for l in c["lines"])
# Optional 6th arg: after a pause, bring a block up this many seconds early (never over the previous one).
lead = float(sys.argv[6]) if len(sys.argv) > 6 else 0.0
for k in range(1, len(res)):
    res[k]["t0"] = round(max(res[k - 1]["t1"], res[k]["t0"] - lead), 2)
res[0]["t0"] = 0.0  # the first word starts right at the top of the clip
# Censor strong swears on screen (user rule): FUCKED -> F*CKED. Matching above uses the real word.
CENSOR = [(r"FUCK", "F*CK"), (r"SHIT", "SH*T"), (r"BITCH", "B*TCH")]
def censor(s):
    for a, b in CENSOR:
        s = re.sub(a, b, s)
    return s
for c in res:
    c["text"] = censor(c["text"])
    for l in c["lines"]:
        l["text"] = censor(l["text"])
        for w in l["words"]:
            w["w"] = censor(w["w"])
json.dump({"captions": res}, open(out, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
for c in res:
    print(f"{c['t0']:6.2f}-{c['t1']:6.2f} {c['text']}")
