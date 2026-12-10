# Tyrrell-style caption blocks: stacks of 1-4 lines, each line appearing when its first word
# is spoken. Takes a word-timed caption file (tools/word_captions.py output) and a blocks file:
# blocks separated by blank lines, one caption line per row, "# " big white line,
# "* " big lime line, "! " punch word in a lime box, "#"-only comment lines ignored.
# Usage: python -I block_captions.py <wordtimes.json> <blocks.txt> <out.json>
import json, re, sys

src, blocks_path, out = sys.argv[1:4]
key = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
words = [w for c in json.load(open(src, encoding="utf-8"))["captions"] for w in c["words"]]
blocks, cur = [], []
for raw in open(blocks_path, encoding="utf-8").read().splitlines():
    if raw.startswith("# Caption") or raw.startswith("# Prefixes"):
        continue
    if not raw.strip():
        if cur:
            blocks.append(cur)
        cur = []
        continue
    kind = {"# ": "big", "* ": "lime", "! ": "punch"}.get(raw[:2], "small")
    cur.append({"kind": kind, "text": raw[2:] if kind != "small" else raw})
if cur:
    blocks.append(cur)

n = 0
res = []
for b in blocks:
    for line in b:
        toks = line["text"].split()
        got = [key(w["w"]) for w in words[n:n + len(toks)]]
        assert got == [key(t) for t in toks], f"mismatch at '{line['text']}': transcript has {' '.join(w['w'] for w in words[n:n + len(toks)])}"
        line["t"] = words[n]["t"]
        line["last"] = words[n + len(toks) - 1]["t"]
        n += len(toks)
    res.append({"t0": b[0]["t"], "lines": b, "text": " ".join(l["text"] for l in b)})
assert n == len(words), f"blocks cover {n} of {len(words)} words"
for k, c in enumerate(res):
    last = c["lines"][-1]["last"]
    nxt = res[k + 1]["t0"] if k + 1 < len(res) else None
    # Stay up until the next block, or ~0.9 s past the last word's start after a pause.
    c["t1"] = round(nxt if nxt is not None and nxt - last < 1.4 else last + 0.9, 2)
    c["t0"] = round(c["t0"], 2)
    for l in c["lines"]:
        del l["last"]
json.dump({"captions": res}, open(out, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print(f"{len(res)} blocks -> {out}")
for c in res:
    print(f"  {c['t0']:6.2f}-{c['t1']:6.2f}  " + " / ".join(f"{l['kind'][0].upper() if l['kind'] != 'small' else ''}{l['text']}@{l['t']}" for l in c["lines"]))
