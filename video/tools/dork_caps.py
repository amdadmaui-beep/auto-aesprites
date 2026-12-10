# Dork Forest captions from a caps_align.py file: the Dork template (DorkClip.tsx) shows ONE line per
# caption that pops in word by word, *key* words orange, the clip's punchline (`boxed`) on an orange pill.
# So each "/" line becomes its own caption, "!" big lines become key words, and boxed words are keyed.
# Usage: python -I tools/dork_caps.py <aligned.json> <out.json>   (then list the box words in dork.ts `boxed`)
import json, sys
src, out = sys.argv[1], sys.argv[2]
caps = json.load(open(src, encoding="utf-8"))["captions"]
res = []
for c in caps:
    lines = c["text"].split("/")
    box = set((c.get("box") or "").split())
    k = 0
    for li, line in enumerate(lines):
        big = line.startswith("!") or (c.get("ring") and line.startswith("!"))
        words = line.lstrip("!").split()
        ws = c["ws"][k:k + len(words)]; k += len(words)
        if big or c.get("ring") and li == len(lines) - 1:
            words = ["*" + " ".join(w.replace("*", "") for w in words) + "*"]
            text = words[0]
        else:
            text = " ".join(("*" + w + "*") if w.strip('.,?!"\'') in box and "*" not in w else w for w in words)
        t0 = c["ls"][li] if li < len(c.get("ls", [])) else ws[0]
        res.append({"t0": round(t0, 2), "text": text, "ws": ws})
    res[-1]["t1"] = c["t1"]
for a, b in zip(res, res[1:]):
    a.setdefault("t1", b["t0"]); a["t1"] = min(a["t1"], b["t0"])
json.dump({"captions": res}, open(out, "w", encoding="utf-8"), indent=1)
print(len(res), "dork captions ->", out)
