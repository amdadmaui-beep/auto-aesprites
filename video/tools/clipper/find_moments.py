# Clip engine, step 1: finds the best short-clip moments in a long podcast / stream.
# Runs fully local (no API): Whisper transcript + audio energy + the hook-question-payoff rules.
#   hook    = the first ~4 s open a question (question, bold claim, number, conflict, story start)
#   buildup = dense talk, no dead air
#   payoff  = a clean sentence end + a reaction (laugh / loud moment) at the end
# Usage: python -I find_moments.py <video file or URL> [--out DIR] [--top 12] [--min 18] [--max 75]
#        [--model medium.en] [--cpu] [--campaign summer_breaks]
# Writes to DIR (default video/out/whop/<name>/_work):
#   source.mp4 (URL input only), words.json (cached: re-runs skip Whisper), candidates.json
#   (edit start/end/hook there before cutting), candidates.md (the short list to read).
import sys, os, re, json, subprocess, argparse
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("src")
ap.add_argument("--out")
ap.add_argument("--top", type=int, default=12)
ap.add_argument("--min", type=float, default=18)
ap.add_argument("--max", type=float, default=75)
ap.add_argument("--model", default="medium.en")
ap.add_argument("--cpu", action="store_true")
ap.add_argument("--lang", default="en", help="Whisper language, e.g. tl for Tagalog (use a multilingual --model)")
ap.add_argument("--campaign", help="preset in tools/clipper/campaigns/<name>.json (sets --min/--max)")
a = ap.parse_args()

HERE = os.path.dirname(os.path.abspath(__file__))
if a.campaign:
    camp = json.load(open(os.path.join(HERE, "campaigns", a.campaign + ".json"), encoding="utf-8"))
    a.min, a.max = camp.get("min", a.min), camp.get("max", a.max)
VIDEO = os.path.dirname(os.path.dirname(HERE))
SR = 16000

# ---------- input ----------
src = a.src
is_url = src.startswith("http")
name = re.sub(r"[^A-Za-z0-9_-]+", "_", os.path.splitext(os.path.basename(src.split("?")[0]))[0])[:40] or "source"
out = a.out or os.path.join(VIDEO, "out", "whop", name, "_work")
os.makedirs(out, exist_ok=True)
if is_url:
    dst = os.path.join(out, "source.mp4")
    if not os.path.exists(dst):
        subprocess.run(["yt-dlp", "-f", "bv*[height<=1080]+ba/b[height<=1080]", "--merge-output-format", "mp4",
                        "-o", dst, src], check=True)
    src = dst

# ---------- audio + transcript ----------
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"],
                     capture_output=True, check=True).stdout
audio = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
dur = len(audio) / SR
wpath = os.path.join(out, "words.json")
if os.path.exists(wpath):
    words = json.load(open(wpath, encoding="utf-8"))
else:
    from faster_whisper import WhisperModel
    def run(device, ctype):
        m = WhisperModel(a.model, device=device, compute_type=ctype)
        segs, _ = m.transcribe(audio, language=a.lang, word_timestamps=True, vad_filter=True,
                               condition_on_previous_text=False)
        ws = []
        for s in segs:
            print(f"[{s.start:8.2f}-{s.end:8.2f}] {s.text.strip()}", flush=True)
            ws += [{"w": w.word.strip(), "s": round(w.start, 2), "e": round(w.end, 2)} for w in s.words if w.word.strip()]
        return ws
    try:
        if a.cpu: raise RuntimeError("cpu asked")
        words = run("cuda", "int8")
    except Exception as ex:
        print("GPU Whisper unavailable (", str(ex)[:80], ") -> CPU", flush=True)
        words = run("cpu", "int8")
    json.dump(words, open(wpath, "w", encoding="utf-8"))
if not words:
    sys.exit("no speech found")

# ---------- audio energy (0.25 s bins, z-scored over the whole file) ----------
B = 0.25
nb = int(dur / B)
rms = np.sqrt(np.mean(audio[:nb * int(B * SR)].reshape(nb, -1) ** 2, axis=1)) + 1e-6
db = 20 * np.log10(rms)
z = (db - np.median(db)) / (np.std(db) + 1e-6)
speech = np.zeros(nb, bool)
for w in words:
    speech[int(w["s"] / B):int(w["e"] / B) + 1] = True
def zmax(t0, t1):
    i0, i1 = max(0, int(t0 / B)), min(nb, int(t1 / B) + 1)
    return float(z[i0:i1].max()) if i1 > i0 else -9
def reaction(t0, t1):
    # loud audio with no transcribed words = laughter, shouting, crowd, hype
    i0, i1 = max(0, int(t0 / B)), min(nb, int(t1 / B) + 1)
    seg = z[i0:i1][~speech[i0:i1]]
    return float(seg.max()) if len(seg) else -9

# ---------- sentences ----------
sents, cur = [], []
for i, w in enumerate(words):
    cur.append(w)
    gap = words[i + 1]["s"] - w["e"] if i + 1 < len(words) else 9
    if re.search(r"[.?!]$", w["w"]) or gap > 0.8:
        sents.append({"s": cur[0]["s"], "e": cur[-1]["e"], "t": " ".join(x["w"] for x in cur), "words": cur})
        cur = []
if cur:
    sents.append({"s": cur[0]["s"], "e": cur[-1]["e"], "t": " ".join(x["w"] for x in cur), "words": cur})

# ---------- hook / payoff signals ----------
HOOK = re.compile(r"\b(why|how|what if|the reason|nobody|no one|never|worst|craziest|crazy|insane|best|biggest|"
                  r"secret|truth|honestly|i can'?t believe|you won'?t|here'?s|the problem|most people|everyone|"
                  r"stop|don'?t|should|wrong|lie[ds]?|fired|broke|died|dead|arrested|hate|fight|scared|"
                  r"million|billion|thousand|hundred|dollars|\$\d|\d+ ?%|percent|first time|one time|"
                  r"so i was|this guy|my (dad|mom|wife|girlfriend|boyfriend|ex|brother|sister)|"
                  r"imagine|guess what|bet|swear|actually|real talk)\b", re.I)
DANGLE = re.compile(r"^(and|but|so|because|which|that'?s|it'?s|it|he|she|they|them|him|her|yeah|yes|no|um|uh|"
                    r"right|exactly|okay|ok|like|well|anyway|also|or)\b", re.I)
WEAK_END = re.compile(r"\b(and|but|so|because|or|the|a|to|of|like|um|uh|just)\W*$|\.\.\.$|…$", re.I)
VAGUE = re.compile(r"\b(that|this|it|those|them|there)\b\W*$|\b(doing|did|do) (that|this|it)\b", re.I)

def score(i, j):
    S = sents[i:j + 1]
    t0, t1 = S[0]["s"], S[-1]["e"]
    L = t1 - t0
    ws = [w for s in S for w in s["words"]]
    head = " ".join(w["w"] for w in ws if w["s"] < t0 + 4.0)
    tail = S[-1]["t"]
    b = {}
    # hook (0-4)
    h = min(2, len(HOOK.findall(head))) + (1.0 if "?" in head else 0)
    h += 0.5 if zmax(t0, t0 + 3) > 0.8 else 0
    first = S[0]["t"].strip()
    fw = first.split()
    h -= 1.5 if DANGLE.match(first) else 0
    h -= 1.0 if first[:1].islower() else 0                     # starts mid-sentence
    h -= 1.0 if len(fw) < 4 else 0                             # "I don't know." / "The German one or?"
    h -= 0.75 if len(fw) <= 8 and VAGUE.search(first) else 0   # "when did they stop doing that?"
    b["hook"] = max(-2, min(4, h))
    # buildup (0-3): talk density, no dead air
    gaps = [ws[k + 1]["s"] - ws[k]["e"] for k in range(len(ws) - 1)]
    wps = len(ws) / max(L, 1)
    bu = 1.5 * min(1, wps / 2.6) + (1.0 if max(gaps or [0]) < 1.5 else 0) + (0.5 if any("?" in s["t"] for s in S[:max(1, len(S) // 3)]) else 0)
    bu -= 1.0 if max(gaps or [0]) > 3 else 0
    b["buildup"] = round(bu, 2)
    # payoff (0-4): reaction right at / after the end, clean ending, energy peak near the end
    nxt = sents[j + 1]["s"] if j + 1 < len(sents) else dur
    r = reaction(t1 - 1.0, min(nxt, t1 + 2.5))
    p = (2.0 if r > 1.2 else 1.0 if r > 0.6 else 0)
    p += 0.75 if re.search(r"[.!]$", tail) else 0
    p -= 1.0 if WEAK_END.search(tail) or tail.endswith("?") else 0
    p += 0.75 if zmax(t1 - 5, t1 + 1.5) > zmax(t0, t1 - 5) else 0
    b["payoff"] = round(p, 2)
    # length: sweet spot 25-55 s
    b["length"] = round(1.0 - max(0, 25 - L) / 20 - max(0, L - 55) / 40, 2)
    total = b["hook"] * 1.4 + b["buildup"] + b["payoff"] * 1.2 + b["length"]
    return total, b, r

cands = []
for i in range(len(sents)):
    if len(sents[i]["words"]) < 3:
        continue
    for j in range(i, len(sents)):
        L = sents[j]["e"] - sents[i]["s"]
        if L > a.max: break
        if L < a.min: continue
        tot, b, r = score(i, j)
        cands.append((tot, i, j, b, r))
cands.sort(key=lambda c: -c[0])

# ---------- pick the top non-overlapping clips ----------
picked = []
for tot, i, j, b, r in cands:
    s, e = sents[i]["s"], sents[j]["e"]
    if any(min(e, p["end"]) - max(s, p["start"]) > 0 for p in picked):
        continue
    prev_end = sents[i - 1]["e"] if i > 0 else 0
    nxt = sents[j + 1]["s"] if j + 1 < len(sents) else dur
    start = round(max(prev_end + 0.05, s - 0.15), 2)
    tail = 1.8 if r > 0.6 else 0.35            # keep the laugh / reaction
    end = round(min(nxt - 0.05, e + tail), 2)
    first = sents[i]["t"]
    hook = next((s2["t"] for s2 in sents[i:j + 1] if s2["t"].endswith("?") and 4 <= len(s2["t"].split()) <= 12), None)
    hook = hook or " ".join((first + " " + (sents[i + 1]["t"] if i + 1 <= j else "")).split()[:9])
    picked.append({"id": len(picked) + 1, "start": start, "end": end, "len": round(end - start, 1),
                   "score": round(tot, 2), "parts": b, "hook": hook.strip(" ,."),
                   "opens": first[:160], "ends": sents[j]["t"][-160:]})
    if len(picked) >= a.top:
        break
picked.sort(key=lambda p: -p["score"])
for k, p in enumerate(picked, 1):
    p["id"] = k

json.dump({"source": os.path.abspath(src), "duration": round(dur, 1), "clips": picked},
          open(os.path.join(out, "candidates.json"), "w", encoding="utf-8"), indent=1)
fmt = lambda t: f"{int(t // 60)}:{t % 60:04.1f}"
lines = [f"# Candidates: {os.path.basename(src)} ({fmt(dur)})", "",
         "Fill in Q (question the open raises) and P (its answer); drop any clip where you can't.", ""]
for p in picked:
    lines += [f"**{p['id']}. {fmt(p['start'])}-{fmt(p['end'])}** ({p['len']} s, score {p['score']}: "
              f"hook {p['parts']['hook']}, build {p['parts']['buildup']}, payoff {p['parts']['payoff']})",
              f"- opens: \"{p['opens']}\"", f"- ends: \"{p['ends']}\"", f"- text hook: {p['hook']}", ""]
open(os.path.join(out, "candidates.md"), "w", encoding="utf-8").write("\n".join(lines))
print(f"\n{len(picked)} candidates -> {os.path.join(out, 'candidates.md')}")
