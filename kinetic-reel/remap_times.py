"""Move a cut's times onto a tightened timeline (see tighten.py).

usage: python remap_times.py MAP.json plan IN.txt OUT.txt
       python remap_times.py MAP.json words IN.json OUT.json     (whisper words: s, e)
       python remap_times.py MAP.json shots IN.json OUT.json     (prep_footage shots.json)
       python remap_times.py MAP.json broll IN.json OUT.json     (insert_broll.py list: t0, t1)

In a plan, only time values are touched: @time tokens, FX/O positional times, and the keys below; items= entries
'label@time' (chips) and 'file@time@x@y@rot' (photos). Sizes, positions and scales are left alone.
"""
import json, re, sys
from tighten import remap

TIME_KEYS = {"out", "lat", "sat", "sat2", "nat", "kat", "vat", "move", "pan"}
mp, kind, src, dst = sys.argv[1:5]
keep = json.load(open(mp))["keep"]
R = lambda t: remap(float(t), keep)
fmt = lambda v: f"{v:g}"

if kind == "words":
    w = json.load(open(src))
    for x in w:
        x["s"], x["e"] = R(x["s"]), R(x["e"])
    json.dump(w, open(dst, "w"), indent=0)
elif kind == "shots":
    s = json.load(open(src))
    s["shots"] = [[R(a), R(b), f] for a, b, f in s["shots"] if R(b) - R(a) > 0.02]
    json.dump(s, open(dst, "w"))
elif kind == "broll":
    b = json.load(open(src))
    for x in b:
        x["t0"], x["t1"] = R(x["t0"]), R(x["t1"])
    json.dump(b, open(dst, "w"), indent=0)
else:
    out = []
    for line in open(src):
        st = line.strip()
        if not st or st.startswith("#"):
            out.append(line); continue
        head, bar, body = line.partition("|")
        parts = head.split()
        if parts[0] in ("FX", "O"):
            parts[2] = fmt(R(parts[2]))
        for i, p in enumerate(parts):
            k, eq, v = p.partition("=")
            if eq and k in TIME_KEYS and re.match(r"^[0-9.]+$", v):
                parts[i] = f"{k}={fmt(R(v))}"
            if eq and k == "items":
                its = []
                for it in v.split(","):
                    f = it.split("@")
                    if len(f) >= 2 and re.match(r"^[0-9.]+$", f[1]):
                        f[1] = fmt(R(f[1]))
                    its.append("@".join(f))
                parts[i] = "items=" + ",".join(its)
        body = re.sub(r"@([0-9.]+)", lambda m: "@" + fmt(R(m.group(1))), body)
        out.append(" ".join(parts) + (" |" + body if bar else "\n"))
    open(dst, "w").write("".join(out))
print("remapped", kind, "->", dst)
