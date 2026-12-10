# Word-synced captions: takes a clip's verified caption text (markup allowed) and a Whisper
# word-timing file of the same timeline, gives every shown word the time it is spoken, and
# re-chunks into short captions (max 4 words, 2 lines of ~16 chars). Each word appears on
# screen only when it is said, so a caption never runs ahead of the speaker.
# Usage: python -I word_captions.py <verified.json> <words.json> <out.json> [--lime "phrase|phrase"] [--big "phrase|phrase"] [--groups groups.txt]
#   --lime: phrases shown in lime; --big: phrases that get their own caption as big punch words.
import difflib, json, re, sys

src, words_path, out = sys.argv[1:4]
arg = lambda k: sys.argv[sys.argv.index(k) + 1].split("|") if k in sys.argv else []
lime_phr = [p.lower().split() for p in arg("--lime")]
big_words = [w.lower() for w in arg("--big")]
MAX_WORDS, LINE = 4, 16

caps = json.load(open(src, encoding="utf-8"))["captions"]
toks = []
# Strip markup but keep "!" punctuation: "!" only marks a big line when it starts a line.
for c in caps:
    for line in c["text"].split("/"):
        toks += line.lstrip("!").replace("*", "").split()
key = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
heard = json.load(open(words_path))
a, b = [key(t) for t in toks], [key(w["w"]) for w in heard]
times = [None] * len(toks)
for op, i1, i2, j1, j2 in difflib.SequenceMatcher(a=a, b=b, autojunk=False).get_opcodes():
    if op == "equal":
        for k in range(i2 - i1):
            times[i1 + k] = (heard[j1 + k]["s"], heard[j1 + k]["e"])
    elif op == "replace" and i2 - i1 == j2 - j1:
        for k in range(i2 - i1):
            times[i1 + k] = (heard[j1 + k]["s"], heard[j1 + k]["e"])
# Unmatched words: spread evenly between their matched neighbours.
k = 0
while k < len(toks):
    if times[k] is None:
        j = k
        while j < len(toks) and times[j] is None:
            j += 1
        lo = times[k - 1][1] if k else 0.0
        hi = times[j][0] if j < len(toks) else lo + 0.3 * (j - k)
        step = (hi - lo) / (j - k)
        for m in range(k, j):
            times[m] = (round(lo + step * (m - k), 3), round(lo + step * (m - k + 1), 3))
        print(f"interpolated: {' '.join(toks[k:j])} @ {lo:.2f}-{hi:.2f}", file=sys.stderr)
        k = j
    k += 1

lime = [False] * len(toks)
for ph in lime_phr:
    for s in range(len(toks) - len(ph) + 1):
        if [key(t) for t in toks[s:s + len(ph)]] == [key(p) for p in ph]:
            for m in range(s, s + len(ph)):
                lime[m] = True
            break

JOINERS = {"and", "or", "but", "cause", "because", "so", "that", "then", "if", "when", "to", "who", "like"}
bigs = [[key(w) for w in p.split()] for p in big_words]
is_big = [False] * len(toks)
for ph in bigs:
    for s0 in range(len(toks) - len(ph) + 1):
        if [key(t) for t in toks[s0:s0 + len(ph)]] == ph:
            for m in range(s0, s0 + len(ph)):
                is_big[m] = True
ends = lambda t: t.rstrip('"')[-1:] in ",.?!"
# 1. Clauses: break after punctuation, at a pause, and around big punch phrases.
clauses, cur = [], []
for i, t in enumerate(toks):
    gap = times[i][0] - times[i - 1][1] if i else 0
    if cur and (ends(toks[cur[-1]]) or gap > 0.35 or is_big[i] != is_big[cur[-1]]):
        clauses.append(cur)
        cur = []
    cur.append(i)
clauses.append(cur)
# 2. Long clauses: balanced pieces of <= MAX_WORDS, preferring a break before a joining word.
pieces = []
for cl in clauses:
    n = -(-len(cl) // MAX_WORDS)
    if n == 1 or is_big[cl[0]]:
        pieces.append(cl)
        continue
    size, cuts, st = len(cl) / n, [], 0
    for p_ in range(1, n):
        ideal = round(p_ * size)
        score = lambda q: (0.3 if key(toks[cl[q]]) in JOINERS else 0) + (times[cl[q]][0] - times[cl[q - 1]][1]) - 0.12 * abs(q - ideal)
        best = max(range(max(st + 1, ideal - 1), min(len(cl) - 1, ideal + 1) + 1), key=score)
        cuts.append(best)
        st = best
    bounds = [0] + cuts + [len(cl)]
    pieces += [cl[x:y] for x, y in zip(bounds, bounds[1:])]
# Hand-set groupings (--groups file, one caption per line) override steps 1-3.
if "--groups" in sys.argv:
    lines = [l.split() for l in open(sys.argv[sys.argv.index("--groups") + 1], encoding="utf-8").read().splitlines() if l.strip()]
    assert sum(map(len, lines)) == len(toks), f"groups have {sum(map(len, lines))} words, captions {len(toks)}"
    pieces, n0 = [], 0
    for l in lines:
        assert [key(w) for w in l] == [key(t) for t in toks[n0:n0 + len(l)]], f"group mismatch at: {' '.join(l)}"
        pieces.append(list(range(n0, n0 + len(l))))
        n0 += len(l)
# 3. A lone short word joins a neighbour with room: "right?" goes back, "Like," goes forward.
fits = lambda a_, b_: len(a_) + len(b_) <= MAX_WORDS and len(" ".join(toks[m] for m in a_ + b_)) <= 2 * LINE and not is_big[a_[0]] and not is_big[b_[0]]
merged = []
k = 0
while k < len(pieces):
    pc = pieces[k]
    if "--groups" in sys.argv:
        merged.append(pc)
    elif len(pc) == 1 and toks[pc[0]].rstrip('"').endswith("?") and merged and fits(merged[-1], pc) and times[pc[0]][0] - times[merged[-1][-1]][1] < 0.35:
        merged[-1] = merged[-1] + pc
    elif len(pc) == 1 and k + 1 < len(pieces) and fits(pc, pieces[k + 1]) and times[pieces[k + 1][0]][0] - times[pc[0]][1] < 0.35:
        pieces[k + 1] = pc + pieces[k + 1]
    else:
        merged.append(pc)
    k += 1

res = []
for n, ch in enumerate(merged):
    text = " ".join(toks[m] for m in ch)
    br = None
    if len(text) > LINE and len(ch) > 1:
        best = min(range(1, len(ch)), key=lambda s: abs(len(" ".join(toks[m] for m in ch[:s])) - len(" ".join(toks[m] for m in ch[s:]))))
        br = best
    t0 = times[ch[0]][0]
    end = times[ch[-1]][1]
    nxt = times[merged[n + 1][0]][0] if n + 1 < len(merged) else None
    # The next caption takes over exactly when its first word starts; after a pause, linger.
    t1 = end + 0.45 if nxt is None else (max(nxt, end) if nxt - end < 0.7 else end + 0.45)
    res.append({"t0": round(t0, 2), "t1": round(t1, 2), "big": is_big[ch[0]], "br": br,
                "words": [{"w": toks[m], "t": round(times[m][0], 2), "lime": lime[m]} for m in ch],
                "text": text})
json.dump({"captions": res}, open(out, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print(f"{len(res)} captions -> {out}")
for c in res:
    ws = c["words"]
    line = " ".join(("[" + w["w"] + "]" if w["lime"] else w["w"]) + ("/" if c["br"] == i + 1 else "") for i, w in enumerate(ws))
    print(f"  {c['t0']:6.2f}-{c['t1']:6.2f} {'BIG ' if c['big'] else ''}{line}")
