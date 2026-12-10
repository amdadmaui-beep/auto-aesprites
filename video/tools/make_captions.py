# Builds caption + spelling data for a clip from its own word timings (Whisper, clip timeline).
# Rules (see .claude/skills/ave-qa): a caption never leaves before its last word ends,
# at most 6 words, breaks at sentence ends and pauses, fillers ("uh", "um") dropped.
# A run of spelled letters (R -U -M ...) becomes a "spell": the caption holds the lead-in
# words and each letter gets the time it is spoken, for the tile animation.
# Usage: python -I make_captions.py <words.json> <out.json> [--emph SECONDS=PHRASE ...] [--keep-case]
#   --keep-case: sentence-case captions (as transcribed) instead of ALL CAPS.
import json, re, sys

src, out = sys.argv[1], sys.argv[2]
emph, spell_words = [], []
args = sys.argv[3:]
for k, a in enumerate(args):
    if a == "--spell":
        spell_words.append(args[k + 1].upper())
    elif "=" in a and a[0].isdigit():
        t, phrase = a.split("=", 1)
        emph.append((float(t), phrase if "--keep-case" in sys.argv else phrase.upper()))

MAX_WORDS = 6
HOLD = 0.15       # caption stays this long after its last word ends
BRIDGE = 0.5      # a shorter gap to the next caption is bridged (no flicker)
LINGER = 0.45     # otherwise it lingers this long
SPELL_HOLD = 1.3  # the finished spelling stays readable this long
JOINERS = {"and", "or", "but", "cause", "because", "so", "that", "then", "if", "when", "to"}

words = [w for w in json.load(open(src)) if not re.fullmatch(r"(uh|um)[,.]?", w["w"].lower())]
is_letter = lambda w: re.fullmatch(r"-?[A-Za-z][.,]?", w["w"]) is not None

# 1. Letter runs: a word named with --spell becomes tiles (its lead-in caption holds until the
#    last letter is said); any other spelled run (P -A -T -Y) is joined back into one word.
merged, spells = [], []
i = 0
while i < len(words):
    if is_letter(words[i]) and i + 1 < len(words) and is_letter(words[i + 1]):
        j = i
        while j < len(words) and is_letter(words[j]):
            j += 1
        run = words[i:j]
        letters = [{"ch": re.sub(r"[^A-Za-z]", "", x["w"]).upper(), "t": round(x["s"], 2)} for x in run]
        word = "".join(l["ch"] for l in letters)
        tail = re.sub(r"[A-Za-z-]", "", run[-1]["w"])
        if word in spell_words:
            spells.append({"t0": letters[0]["t"], "t1": round(run[-1]["e"] + SPELL_HOLD, 2), "word": word, "letters": letters})
            merged.append({"w": "…", "s": run[0]["s"], "e": run[-1]["e"], "spell": True})
        else:
            merged.append({"w": "-".join(l["ch"] for l in letters) + tail, "s": run[0]["s"], "e": run[-1]["e"]})
        i = j
    else:
        merged.append(words[i])
        i += 1
words = merged

# 2. Clauses: break after , . ? ! or at a pause; a spelled word ends its clause.
clauses, cur = [], []
for k, w in enumerate(words):
    if cur and (w["s"] - cur[-1]["e"] > 0.35 or cur[-1]["w"][-1:] in ",.?!…"):
        clauses.append(cur)
        cur = []
    cur.append(w)
if cur:
    clauses.append(cur)

# 3. Long clauses split into balanced chunks at their widest inner pause.
def split(cl):
    if len(cl) <= MAX_WORDS:
        return [cl]
    n = -(-len(cl) // MAX_WORDS)
    size = len(cl) / n
    cuts, start = [], 0
    for p in range(1, n):
        ideal = round(p * size)
        # Prefer the widest pause, then a break before a joining word ("and", "or", "but"...).
        score = lambda q: cl[q]["s"] - cl[q - 1]["e"] + (0.25 if cl[q]["w"].lower().strip(",.") in JOINERS else 0) - 0.04 * abs(q - ideal)
        best = max(range(max(start + 2, ideal - 2), min(len(cl) - 1, ideal + 3)), key=score)
        cuts.append(best)
        start = best
    bounds = [0] + cuts + [len(cl)]
    return [cl[a:b] for a, b in zip(bounds, bounds[1:])]

pieces = [p for cl in clauses for p in split(cl)]

# 4. Short comma pieces join the next one when it fits ("NOW, JACKIE," + "IT'S RUMMY CUB,").
groups = []
for p in pieces:
    if (groups and len(groups[-1]) <= 3 and groups[-1][-1]["w"][-1:] == "," and len(groups[-1]) + len(p) <= MAX_WORDS
            and p[0]["s"] - groups[-1][-1]["e"] < 0.3 and not p[-1].get("spell")):
        groups[-1] = groups[-1] + p
    else:
        groups.append(p)

caps = []
for g in groups:
    text = " ".join(x["w"] for x in g if x["w"]).strip()
    text = text if "--keep-case" in sys.argv else text.upper()
    caps.append({"t0": round(max(0, g[0]["s"] - 0.05), 2), "end": g[-1]["e"], "text": text})
for k, c in enumerate(caps):
    nxt = caps[k + 1]["t0"] if k + 1 < len(caps) else None
    t1 = c["end"] + HOLD
    if nxt is not None:
        t1 = nxt if nxt - c["end"] < BRIDGE else max(t1, min(c["end"] + LINGER, nxt))
    else:
        t1 = c["end"] + LINGER
    c["t1"] = round(max(t1, c["end"] + 0.12), 2)
# Back-to-back captions: the earlier one stays until its own last word has ended, and the
# next one takes over exactly then (never two at once, never one gone early).
for a, b in zip(caps, caps[1:]):
    if a["t1"] > b["t0"]:
        a["t1"] = round(max(a["end"], b["t0"]), 2)
        b["t0"] = a["t1"]
for c in caps:
    del c["end"]
# Word starts vary ~0.2 s between transcripts: after a pause, show the caption a little early
# rather than risk it arriving after the first word.
for k, c in enumerate(caps):
    c["t0"] = round(max(caps[k - 1]["t1"] if k else 0.0, c["t0"] - 0.2), 2)
# Emphasis: wrap the phrase in *...* in the caption on screen at that time (red in the edit).
for t, phrase in emph:
    c = next((c for c in caps if c["t0"] <= t < c["t1"]), None)
    if c and phrase in c["text"] and "*" not in c["text"]:
        c["text"] = c["text"].replace(phrase, f"*{phrase}*", 1)
    else:
        print(f"emphasis not placed: {t}={phrase}", file=sys.stderr)
caps = [c for c in caps if c["text"]]
json.dump({"captions": caps, "spells": spells}, open(out, "w"), indent=1)
overlaps = [(a["t1"], b["t0"]) for a, b in zip(caps, caps[1:]) if a["t1"] > b["t0"] + 0.01]
print(f"{len(caps)} captions, {len(spells)} spelled word(s), {len(overlaps)} overlap(s) -> {out}")
for c in caps:
    print(f"  {c['t0']:6.2f}-{c['t1']:6.2f}  {c['text']}")
for s in spells:
    print(f"  SPELL {s['word']} {s['t0']}-{s['t1']}: " + " ".join(f"{l['ch']}@{l['t']}" for l in s["letters"]))
