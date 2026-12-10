# Builds src/reddoor/warehouse_caps.json for RedDoorWarehouse.tsx (v2 cut, Dec 1).
# Opens on the real Eric's phone call (context), then the fake Eric in aisle L, the shoes, the neck, the CCTV.
# Audio edges were checked on the waveform (Whisper's word times run up to 0.5 s early in this episode).
# Words come from out/samples/red-door/_work/words.json (Whisper large-v3, tl), fixed by hand, then re-timed on the
# finished cut's own audio. Captions are phrases (not 1-3 word chunks); quoted voices are marked for their own style.
import json, re, subprocess, difflib
import numpy as np

W = json.load(open("out/samples/red-door/_work/words.json", encoding="utf-8"))
# (audio start, audio end, file, words chosen on Whisper's own times (sel start, sel end))
SEGS = [
    (1687.20, 1692.25, "C", (1687.0, 1692.2)),    # "Oh, akala ko ba nandito ka na sa aisle M?" sabi ni Eric sa kabilang linya
    (1699.12, 1702.55, "C", (1699.0, 1702.1)),    # "Nakatambay ako dito sa labas ng gate. Basang-basa na ako sa ulan."
    (1707.05, 1708.60, "C", (1707.0, 1708.5)),    # Nanlamig ang buong katawan ko.
    (1713.20, 1723.40, "A", (1713.20, 1723.18)),  # Eric's voice again in the next aisle: "Sino yung kausap mo sa phone, pre?"
    (1733.53, 1736.20, "A", (1733.22, 1736.20)),  # heavy footsteps, one foot dragging
    (1740.50, 1746.41, "B", (1740.50, 1746.35)),  # whisper: "Pre, asan ka na? ..."
    (1752.58, 1757.55, "B", (1752.58, 1757.45)),  # peeked under, saw his shoes
    (1762.88, 1771.80, "B", (1762.88, 1771.80)),  # worn on the wrong feet
    (1793.80, 1806.83, "B", (1793.30, 1806.75)),  # he stopped, neck cracked, walked to the main door
    (1907.78, 1919.95, "B", (1907.69, 1919.62)),  # CCTV zoom, all three froze
    (1936.35, 1948.45, "B", (1937.30, 1948.45)),  # body facing away, face still toward where I hid
    (1949.85, 1954.62, "B", (1949.85, 1953.98)),  # cleared my locker, immediate resignation
    (1961.68, 1963.30, "B", (1961.80, 1962.95)),  # "Creepy nun ha?"
]
FIX = {"Kinakaladgad": "kinakaladkad", "kinakaladgad": "kinakaladkad", "zinom": "zinoom", "paan": "paa", "Pinaklear": "Pina-clear"}
EXTRA = {10: [("Nakatalikod", 1937.30 - 0.74, 1937.30)]}  # the clean take's first word (Whisper lost it)
# quoted voices: (segment, first word, last word, voice)
VOICES = [(0, "Oh,", "M?", "real"), (1, "Nakatambay", "ulan.", "real"), (3, "Sino", "pre?", "fake"), (5, "Pre,", "'ko?", "fake")]
# big emphasis words: they replace the caption line for a moment
EMPH = {"baliktad": 0, "binabali": 0, "nakatalikod": 0, "nagtatago.": 0}
RED = {"eric", "nanlamig", "kinakaladkad", "sapatos", "kaliwang", "kanang", "leeg", "entity", "mukha", "nakaharap", "resignation", "l", "m?"}

out, t_out, segs = [], 0.0, []
for i, (a, b, fl, (sa, sb)) in enumerate(SEGS):
    ws = [(x["w"], x["s"], x["e"]) for x in W if sa <= x["s"] < sb] + EXTRA.get(i, [])
    ws.sort(key=lambda w: w[1])
    voice, vi = None, [v for v in VOICES if v[0] == i]
    for w, s, e in ws:
        w = FIX.get(w, w)
        if i == 5 and w == "ako?": w = "'ko?"  # he says "mo 'ko"
        if w.startswith("-") and out:
            out[-1]["w"] += w; continue
        start_q = any(v[1] == w and voice is None for v in vi)
        if start_q: voice = next(v[3] for v in vi if v[1] == w)
        out.append({"w": w, "s": t_out + max(0.0, s - sa), "e": t_out + max(0.0, e - sa), "seg": i, "voice": voice})
        if voice and any(v[2] == w for v in vi): voice = None
    segs.append({"i": i, "from": a, "to": b, "file": fl, "at": round(t_out, 3)})
    t_out += b - a

# re-time every word on the cut's own audio
SR = 16000
pcm = b"".join(subprocess.run(["ffmpeg", "-v", "error", "-ss", str(a), "-t", str(b - a), "-i", "public/reddoor/ep109.m4a",
                               "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout for a, b, _, _ in SEGS)
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
from faster_whisper import WhisperModel
m = WhisperModel("large-v3", device="cuda", compute_type="int8")
sg, _ = m.transcribe(audio, language="tl", word_timestamps=True, condition_on_previous_text=False,
                     initial_prompt="Eric, Kuya Romy, aisle M, aisle L, pallet, CCTV, footage, entity, resignation, zinoom, kinakaladkad")
heard = [(w.word.strip(), w.start, w.end) for x in sg for w in x.words if w.word.strip()]
nz = lambda t: re.sub(r"[^a-z0-9]", "", t.lower())
sm = difflib.SequenceMatcher(a=[nz(w["w"]) for w in out], b=[nz(h[0]) for h in heard], autojunk=False)
new = [None] * len(out)
for op, i1, i2, j1, j2 in sm.get_opcodes():
    if op in ("equal", "replace") and (i2 - i1) == (j2 - j1):
        for k in range(i2 - i1): new[i1 + k] = (heard[j1 + k][1], heard[j1 + k][2])
    elif op == "replace" and j2 > j1:
        a0, b0 = heard[j1][1], heard[j2 - 1][2]
        for k in range(i2 - i1): new[i1 + k] = (a0 + (b0 - a0) * k / (i2 - i1), a0 + (b0 - a0) * (k + 1) / (i2 - i1))
matched = sum(x is not None for x in new)
for k, w in enumerate(out):
    if new[k] is None:
        near = min((j for j in range(len(new)) if new[j] is not None), key=lambda j: abs(j - k))
        d = new[near][0] - out[near]["s"]; new[k] = (w["s"] + d, w["e"] + d)
for w, (a, b) in zip(out, new):
    w["s"], w["e"] = round(float(a), 3), round(float(b), 3)
print(f"re-timed {matched}/{len(out)} words on the cut audio")

# phrases: break on sentence punctuation or a new sentence, pauses > .45 s, voice/segment changes, or 8 words
caps, cur = [], []
for w in out:
    if cur and (len(cur) == 8 or (w["w"][:1].isupper() and w["w"] not in ("Eric", "M?", "L", "Kuya", "Romy")) or w["seg"] != cur[-1]["seg"] or w["voice"] != cur[-1]["voice"] or w["s"] - cur[-1]["e"] > 1.2
                or re.search(r"[.?!]$", cur[-1]["w"]) or (re.search(r",$", cur[-1]["w"]) and len(cur) >= 3)):
        caps.append(cur); cur = []
    cur.append(w)
caps.append(cur)
merged = []  # a 1-2 word tail that isn't a new sentence joins the phrase before it
for c in caps:
    p = merged[-1] if merged else None
    if p and len(c) <= 3 and not c[0]["w"][:1].isupper() and c[0]["voice"] == p[-1]["voice"] and c[0]["seg"] == p[-1]["seg"]             and not re.search(r"[.?!]$", p[-1]["w"]) and len(p) + len(c) <= 12:
        p.extend(c)
    else:
        merged.append(c)
caps = merged
C = []
for c in caps:
    C.append({"s": c[0]["s"], "e": c[-1]["e"], "voice": c[0]["voice"],
              "words": [{"w": x["w"], "s": x["s"], "e": x["e"],
                         "red": nz(x["w"]) in {nz(r) for r in RED},
                         "big": x["w"].lower() in EMPH and not EMPH.__setitem__(x["w"].lower(), 1) if EMPH.get(x["w"].lower()) == 0 else False}
                        for x in c]})
json.dump({"segs": segs, "talkEnd": round(t_out, 3), "caps": C}, open("src/reddoor/warehouse_caps.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("talk", round(t_out, 2), "s,", len(C), "phrases")
for c in C:
    tag = {"real": "[ERIC-phone] ", "fake": "[ERIC?] "}.get(c["voice"], "")
    print(f'{c["s"]:6.2f} {tag}' + " ".join(("##" + x["w"].upper()) if x["big"] else ("*" + x["w"] + "*") if x["red"] else x["w"] for x in c["words"]))
