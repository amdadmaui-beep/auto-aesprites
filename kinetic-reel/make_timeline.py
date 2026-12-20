"""Build timeline.json for the kinetic-reel engine from a caption plan and a whisper words.json.

usage: python make_timeline.py PLAN WORDS_JSON OUT_JSON [--duration S] [--theme ref|ave] [--footage DIR --fps N]

Plan syntax is documented at the top of plan_ref.txt.
Word timing: each token is matched to the next unused transcript word with the same letters,
searching forward from where the previous caption ended. `@time` overrides the lookup.
"""
import json, re, sys, argparse

BLOCK_DELAY = 0.05  # a caption block lands this long after whisper's first word start
LINE_STAGGER = 0.033  # lines of one block cascade top to bottom, 1 frame apart
SWAP_DELAY = 0.02  # swap-line words change this long after they are spoken
EXIT_GAP = 0.05  # a group starts its exit this long before the next caption enters
MIN_HOLD = 0.45  # the last word of a group stays readable at least this long: the next group's first words wait
WORD_GAP = 0.067  # words enter one by one as they are spoken, at least 2 frames apart (never as one block)


def norm(s):
    return re.sub(r"[^a-z0-9$]", "", s.lower())


class Words:
    def __init__(self, words):
        self.w = words
        self.used = [False] * len(words)
        self.ptr = 0

    def find(self, key, start, quiet=False):
        k = norm(key)
        for i in range(start, len(self.w)):
            if not self.used[i] and norm(self.w[i]["w"]) == k:
                self.used[i] = True
                return i
        if quiet:
            return None
        raise SystemExit(f"plan word '{key}' not found in transcript after index {start}")


def parse_token(tok, default_style="sm", default_colour=None):
    tok = re.sub(r"^\d>", "", tok)
    m = re.match(r"^(.*?)(@[0-9.]+)?$", tok)
    body, at = m.group(1), m.group(2)
    parts = body.split(":")
    spoken = parts[0]
    display = spoken
    if "=" in spoken:
        spoken, display = spoken.split("=", 1)
    display = display.replace("_", " ")  # display text may hold a phrase: from_the_time -> "from the time"
    style = parts[1] if len(parts) > 1 and parts[1] else default_style
    colour = parts[2] if len(parts) > 2 else default_colour
    return {"spoken": spoken, "text": display, "style": style, "colour": colour,
            "at": float(at[1:]) if at else None}


def parse_line(line):
    """A line is a list of items; an item is a token or a swap list of phrases."""
    items = []
    bm = re.search(r"(?:^|\s)(\d)>", line)
    block = int(bm.group(1)) if bm else 1
    for m in re.finditer(r"(?:\d>)?\[(.*?)\]([^\s]*)|(\S+)", line):
        if m.group(3):
            items.append({"kind": "word", **parse_token(m.group(3))})
            continue
        suffix = m.group(2)  # e.g. :lg or :hero:red@22.8
        sm = re.match(r"^:?([a-z]*)(?::([a-z]+))?(@[0-9.]+)?$", suffix or "")
        dstyle = (sm.group(1) or "sm") if sm else "sm"
        dcol = sm.group(2) if sm else None
        phrases = []
        for ph in m.group(1).split("|") if "|" in m.group(1) else m.group(1).split():
            toks = [parse_token(t, dstyle, dcol) for t in ph.split()]
            phrases.append(toks)
        items.append({"kind": "swap", "phrases": phrases})
    return block, items


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("plan"); ap.add_argument("words"); ap.add_argument("out")
    ap.add_argument("--duration", type=float, default=None)
    ap.add_argument("--theme", default="ref")
    ap.add_argument("--footage", default=None)
    ap.add_argument("--fps", type=float, default=30)
    ap.add_argument("--plate", default="demo")
    ap.add_argument("--masks", default=None, help="person mattes dir (relative to the timeline file) for depth=1 groups")
    ap.add_argument("--assets", default=None, help="images dir for photo cards / avatars (relative to the timeline file)")
    ap.add_argument("--beats", default=None, help="music beat grid 'first,period' in video seconds (hero words pulse on it)")
    ap.add_argument("--shots", default=None, help="shots.json from prep_footage.py: groups without y= are placed in their shot's caption zone")
    ap.add_argument("--zones", default="wide=.60,punch=.64,side=.75",
                    help="caption centre y per framing, below the speaker's chin (used with --shots)")
    ap.add_argument("--chins", default="wide=.45,punch=.49,side=.61",
                    help="lowest y of the speaker's face per framing: lines that drop in from above start below it")
    a = ap.parse_args()

    W = Words(json.load(open(a.words)))
    captions, fx, overlays = [], [], []

    for raw in open(a.plan):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        head, _, body = line.partition("|")
        hp = head.split()
        kind, kv = hp[0], dict(p.split("=", 1) for p in hp[1:] if "=" in p)
        if kind in ("FX", "O"):
            rest = {k: (float(v) if re.match(r"^[0-9.]+$", v) else v) for k, v in kv.items()}
            pos = [p for p in hp[1:] if "=" not in p]
            (fx if kind == "FX" else overlays).append({"type": pos[0], "t": float(pos[1]), **rest})
            continue
        start = W.ptr
        maxi = start - 1

        def timed(tok):
            nonlocal maxi
            if tok["at"] is not None:
                tok["t"] = tok["at"]
                W.find(tok["spoken"], start, quiet=True)  # consume it so later lookups skip it
            else:
                i = W.find(tok["spoken"], start)
                maxi = max(maxi, i)
                tok["t"] = W.w[i]["s"]
            del tok["at"]
            return tok

        if kind == "S":
            toks = [timed(parse_token(t, "single")) for t in body.split()]
            for t in toks:
                t["style"] = "single"
            captions.append({"type": "single", "x": float(kv.get("x", .5)), "y": float(kv["y"]) if "y" in kv else None,
                             "whip": int(kv.get("whip", 0)), "out": float(kv["out"]) if "out" in kv else None,
                             "words": toks})
        else:
            lines = []
            for ln in body.split("/"):
                ln = ln.strip()
                corners = ln.startswith("^")  # ^ spreads a small-word line to both top corners of the hero
                block, items = parse_line(ln.lstrip("^ "))
                ts = []
                for it in items:
                    if it["kind"] == "word":
                        ts.append(timed(it)["t"])
                    else:
                        for k, ph in enumerate(it["phrases"]):
                            for t in ph:
                                timed(t)
                            pt = min(t["t"] for t in ph)
                            for t in ph:
                                t["swap_at"] = round(pt + SWAP_DELAY, 3)
                            if k == 0:
                                swap_first = pt
                        if not any(i["kind"] == "word" for i in items):
                            ts.append(swap_first)
                lines.append({"block": block, "t": min(ts), "items": items, **({"corners": True} if corners else {})})
            blocks = {}
            for ln in lines:
                blocks.setdefault(ln["block"], []).append(ln)
            for bl in blocks.values():
                bt = min(ln["t"] for ln in bl) + BLOCK_DELAY
                for k, ln in enumerate(bl):
                    ln["in"] = round(bt + k * LINE_STAGGER, 3)
            # per-word entry: each word lands when it is spoken (+BLOCK_DELAY), in reading order, WORD_GAP apart
            prev = None
            for ln in lines:
                for it in ln["items"]:
                    if it["kind"] == "swap":
                        prev = max(prev or 0, it["phrases"][0][0]["swap_at"])
                        continue
                    wi = max(ln["in"], it["t"] + BLOCK_DELAY)
                    if prev is not None:
                        wi = max(wi, prev + WORD_GAP)
                    it["in"] = prev = round(wi, 3)
            captions.append({"type": "group", "x": float(kv.get("x", .5)), "y": float(kv["y"]) if "y" in kv else None,
                             "whip": int(kv.get("whip", 1)), "depth": int(kv.get("depth", 0)), "out": float(kv["out"]) if "out" in kv else None,
                             "enter": kv.get("enter"), "lines": lines, **({"out_fixed": True} if "out" in kv else {})})
        W.ptr = max(W.ptr, maxi + 1)

    # minimum hold: if a group's last word would be cut off by the next group's first words, those words wait
    for i in range(len(captions) - 1):
        c, n = captions[i], captions[i + 1]
        if c["type"] != "group" or n["type"] != "group" or c.get("out_fixed"):
            continue
        last = max(it["in"] for ln in c["lines"] for it in ln["items"] if it["kind"] == "word")
        floor, prev = last + MIN_HOLD, None
        for ln in n["lines"]:
            for it in ln["items"]:
                if it["kind"] != "word":
                    continue
                v = max(it["in"], floor if prev is None else max(floor, prev + WORD_GAP))
                it["in"] = prev = round(v, 3)
            ln["in"] = min([it["in"] for it in ln["items"] if it["kind"] == "word"] or [ln["in"]])
    for c in captions:
        if c["type"] == "single":
            ws = sorted(c["words"], key=lambda w: w["t"])
            for k, w in enumerate(ws):
                w["in"] = w["t"]
            c["in"] = ws[0]["in"]
        else:
            c["in"] = min(ln["in"] for ln in c["lines"])
    for i, c in enumerate(captions):
        if c["out"] is None:
            c["out"] = round(captions[i + 1]["in"] - EXIT_GAP, 3) if i + 1 < len(captions) else a.duration
        if c["type"] == "single":
            ws = sorted(c["words"], key=lambda w: w["t"])
            for k, w in enumerate(ws):
                w["out"] = ws[k + 1]["in"] if k + 1 < len(ws) else c["out"]
    # placement: keep the speaker's face clear. Without an explicit y, a caption sits in the zone of the shot
    # it starts in, and moves (under the cut's transition) when a later cut changes the framing.
    shots = json.load(open(a.shots))["shots"] if a.shots else []
    zones = {k: float(v) for k, v in (p.split("=") for p in a.zones.split(","))}
    shot_at = lambda t: next((s for s in shots if s[0] <= t < s[1]), shots[-1] if shots else None)
    chins = {k: float(v) for k, v in (p.split("=") for p in a.chins.split(","))}
    for c in captions:
        if shots and not c.get("depth"):
            c["chin"] = chins[shot_at(c["in"])[2]]
        if c["y"] is not None:
            continue
        if not shots:
            c["y"] = .45
            continue
        c["y"] = zones[shot_at(c["in"])[2]]
        if c["type"] == "single":
            for w in c["words"]:
                w["y"] = zones[shot_at(w["in"])[2]]
            continue
        moves, cur = [], c["y"]
        for s0, s1, fr in shots:
            if c["in"] < s0 < c["out"] and zones[fr] != cur:
                moves.append([s0, zones[fr]]); cur = zones[fr]
        if moves:
            c["moves"] = moves
    for c in captions:  # a word spoken right at the end still gets a few frames on screen before the exit
        if c["type"] == "group":
            for ln in c["lines"]:
                for it in ln["items"]:
                    if it["kind"] == "word":
                        it["in"] = min(it["in"], round(c["out"] - .2, 3))
    dur = a.duration or max(c["out"] for c in captions)
    beats = []
    if a.beats:
        b0, per = map(float, a.beats.split(","))
        while b0 < 0: b0 += per
        while b0 < dur: beats.append(round(b0, 3)); b0 += per
    tl = {"w": 720, "h": 1280, "fps": a.fps, "duration": dur, "theme": a.theme, 
          "plate": a.plate, "footage": a.footage, "masks": a.masks, "assets": a.assets, "beats": beats, "captions": captions, "fx": fx, "overlays": overlays}
    json.dump(tl, open(a.out, "w"), indent=1)
    print(f"{len(captions)} captions, {len(fx)} transitions, {len(overlays)} overlays, {dur:.2f}s -> {a.out}")


if __name__ == "__main__":
    main()
