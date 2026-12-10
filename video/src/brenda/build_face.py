# Build the cartoon's face track (30 fps) from Whisper word times + her voice level:
#   mouth: rest "" or a viseme (AH EE OH OO MBP FV L open), eyes: "" | blink | brows | side | laugh,
#   energy: 0..1 voice level (drives small talking bounces). Writes src/brenda/cartoon/magician_face.json.
# Run from video/: python -I src/brenda/build_face.py
import json, wave, re, numpy as np
FPS = 30
W = json.load(open("public/brenda/cartoon/words_magician.json"))["words"]
with wave.open("public/brenda/cartoon/magician_16k.wav") as wf:
    sr = wf.getframerate(); a = np.frombuffer(wf.readframes(wf.getnframes()), np.int16).astype(np.float32) / 32768
    if wf.getnchannels() == 2: a = a.reshape(-1, 2).mean(1)
N = int(64.0 * FPS) + 1
hop = sr // FPS
rms = np.array([np.sqrt(np.mean(a[i * hop:(i + 1) * hop] ** 2)) if i * hop < len(a) else 0 for i in range(N)])
rms = np.convolve(rms, [0.25, 0.5, 0.25], "same")
voiced = rms > np.percentile(rms[rms > 0], 30) * 0.9
energy = np.clip(rms / (np.percentile(rms, 97) + 1e-6), 0, 1)

# Lip sync from real pronunciation: every word of this bit written out in ARPAbet phonemes (hand-made lexicon, 99 words),
# each phoneme timed inside the word's voiced part, mapped to one of the face's mouth shapes, shown 1 frame early
# (mouths lead the sound), held at least 2 frames, and the mouth closes in every gap between words.
LEX = {
 "a": "AH", "and": "AE N D", "anything": "EH N IY TH IH NG", "artist": "AA R T IH S T", "as": "AE Z", "been": "B IH N",
 "berate": "B IH R EY T", "but": "B AH T", "by": "B AY", "cash": "K AE SH", "check": "CH EH K", "come": "K AH M",
 "comic": "K AA M IH K", "creative": "K R IY EY T IH V", "dated": "D EY T IH D", "deal": "D IY L", "did": "D IH D",
 "dinner": "D IH N ER", "disappear": "D IH S AH P IH R", "dont": "D OW N T", "dream": "D R IY M", "earned": "ER N D",
 "entirely": "EH N T AY ER L IY", "even": "IY V AH N", "for": "F AO R", "friends": "F R EH N D Z", "funny": "F AH N IY",
 "given": "G IH V AH N", "go": "G OW", "guys": "G AY Z", "had": "HH AE D", "hard": "HH AA R D", "has": "HH AE Z",
 "have": "HH AE V", "having": "HH AE V IH NG", "he": "HH IY", "hes": "HH IY Z", "health": "HH EH L TH", "his": "HH IH Z",
 "i": "AY", "im": "AY AE M", "in": "IH N", "indoor": "IH N D AO R", "insurance": "IH N SH UH R AH N S", "is": "IH Z",
 "issue": "IH SH UW", "it": "IH T", "know": "N OW", "lifestyle": "L AY F S T AY L", "like": "L AY K", "lot": "L AA T",
 "loud": "L AW D", "magician": "M AH JH IH SH AH N", "make": "M EY K", "me": "M IY", "mean": "M IY N", "men": "M EH N",
 "money": "M AH N IY", "my": "M AY", "never": "N EH V ER", "not": "N AA T", "nothing": "N AH TH IH NG", "of": "AH V",
 "people": "P IY P AH L", "plumbing": "P L AH M IH NG", "poor": "P UH R", "pursue": "P ER S UW",
 "rebellious": "R IH B EH L Y AH S", "respected": "R IH S P EH K T IH D", "sleeves": "S L IY V Z", "stand": "S T AE N D",
 "starving": "S T AA R V IH NG", "stuff": "S T AH F", "talented": "T AE L AH N T IH D", "that": "DH AE T", "the": "DH AH",
 "thing": "TH IH NG", "things": "TH IH NG Z", "though": "DH OW", "thought": "TH AO T", "times": "T AY M Z", "to": "T UW",
 "too": "T UW", "uh": "AH", "um": "AH M", "up": "AH P", "very": "V EH R IY", "voice": "V OY S", "was": "W AA Z",
 "we": "W IY", "weird": "W IH R D", "well": "W EH L", "what": "W AH T", "when": "W EH N", "while": "W AY L",
 "with": "W IH TH", "would": "W UH D", "yeah": "Y AE", "you": "Y UW",
}
# diphthongs split in two mouth shapes
SPLIT = {"AY": ["AA", "IY"], "AW": ["AA", "UW"], "OY": ["AO", "IY"], "OW": ["AO", "UW"], "EY": ["EH", "IY"]}
VIS = {"AA": "AH", "AE": "AH", "AH": "EH", "EH": "EH", "ER": "open", "IH": "EE", "IY": "EE", "Y": "EE",
       "AO": "OH", "UH": "OO", "UW": "OO", "W": "OO", "R": "OO",
       "M": "MBP", "B": "MBP", "P": "MBP", "F": "FV", "V": "FV",
       "L": "L", "TH": "TH", "DH": "TH", "T": "K", "D": "K", "N": "K",
       "S": "EE", "Z": "EE", "SH": "CH", "ZH": "CH", "CH": "CH", "JH": "CH", "K": "K", "G": "K", "NG": "K", "HH": "K"}
VOWELS = {"AA", "AE", "AH", "AO", "EH", "ER", "IH", "IY", "UH", "UW"}
DUR = lambda ph: 1.0 if ph in VOWELS else 0.55 if ph in ("P", "B", "T", "D", "K", "G") else 0.7
VOW = {"AH", "EE", "OH", "OO", "open", "EH"}

def phonemes(word):
    k = re.sub(r"[^a-z]", "", word.lower())
    seq = []
    for ph in LEX.get(k, "AH").split():
        seq += SPLIT.get(ph, [ph])
    return seq

thr = np.percentile(rms[rms > 0], 30) * 0.9
sm = np.convolve(rms, [0.25, 0.5, 0.25], "same")
mouth = [""] * N
for wi, wd in enumerate(W):
    s, e = wd["s"], wd["e"]
    f0, f1 = int(s * FPS), max(int(s * FPS) + 1, int(round(e * FPS)))
    v = [fr for fr in range(f0, min(f1, N)) if rms[fr] > thr]
    if v: f0, f1 = v[0], v[-1] + 1  # the word's voiced frames
    seq = phonemes(wd["w"])
    vi = [k for k, p_ in enumerate(seq) if p_ in VOWELS]
    # vowel centres on the loudness peaks inside the word (audio-locked), in order
    seg = sm[f0:f1]
    peaks = [k for k in range(1, len(seg) - 1) if seg[k] >= seg[k - 1] and seg[k] >= seg[k + 1]] or [int(np.argmax(seg))] if len(seg) else []
    peaks = sorted(peaks, key=lambda k: -seg[k])
    chosen = []
    for k in peaks:
        if all(abs(k - c) >= 2 for c in chosen): chosen.append(k)
        if len(chosen) == len(vi): break
    chosen = sorted(chosen)
    if len(chosen) < len(vi):  # not enough peaks: spread evenly
        chosen = [int(round((j + 0.5) * (f1 - f0) / max(1, len(vi)))) for j in range(len(vi))]
    target = [0.0] * len(seq)
    for j, k in enumerate(vi): target[k] = f0 + chosen[j]
    if not vi:
        for k in range(len(seq)): target[k] = f0 + k * max(1, (f1 - f0)) / max(1, len(seq))
    else:
        # consonants between two vowels sit in the loudness dip between their peaks
        for j in range(len(vi) - 1):
            a0, b0 = vi[j], vi[j + 1]
            cl = list(range(a0 + 1, b0))
            if not cl: continue
            lo, hi = int(target[a0]), int(target[b0])
            valley = lo + 1 + int(np.argmin(sm[lo + 1:hi])) if hi - lo > 2 else (lo + hi) // 2
            for q, k in enumerate(cl): target[k] = valley + (q - (len(cl) - 1) / 2)
        # leading consonants just before the first vowel (lips close early for M/B/P), trailing ones after the last
        lead = list(range(0, vi[0]))
        for q, k in enumerate(lead): target[k] = target[vi[0]] - (len(lead) - q) * 1.5 - (1 if seq[k] in ("M", "B", "P") else 0)
        trail = list(range(vi[-1] + 1, len(seq)))
        for q, k in enumerate(trail): target[k] = min(f1, target[vi[-1]] + 2 + q * 1.5)
    order = sorted(range(len(seq)), key=lambda k: target[k])
    for n_, k in enumerate(order):
        a_ = int(round(target[k])) - 1  # mouth leads the sound by 1 frame
        b_ = int(round(target[order[n_ + 1]])) - 1 if n_ + 1 < len(order) else f1
        if seq[k] in ("M", "B", "P", "F", "V"): b_ = max(b_, a_ + 2)  # closures/teeth visible for 2 frames
        for fr in range(max(0, a_), min(max(b_, a_ + 1), N)):
            mouth[fr] = VIS.get(seq[k], "open")
# quieter syllables open less
for fr in range(N):
    if mouth[fr] == "AH" and energy[fr] < 0.3: mouth[fr] = "EH"

def when(phrase, nth=0):
    ws = [re.sub(r"[^a-z]", "", x["w"].lower()) for x in W]; p = phrase.split(); hits = []
    for i in range(len(ws) - len(p) + 1):
        if ws[i:i + len(p)] == p: hits.append((W[i]["s"], W[i + len(p) - 1]["e"]))
    return hits[nth]

eyes = [""] * N
def put(a, b, v):
    for fr in range(int(a * FPS), min(N, int(b * FPS))): eyes[fr] = v
# expressions only on the punchlines (the user found one on every line too much); the rest is a relaxed face
EXPR = [
    ("side", when("that was weird"), 0.5), ("side", when("starving artist lifestyle"), 0.4),
    ("annoyed", when("he would berate me"), 0.3), ("side", when("that was his deal"), 0.6),
    ("brows", (when("i know")[0], when("i know", 2)[1]), 0.3), ("deadpan", when("i dont like poor people"), 0.0),
]
for v, (a0, a1), tail in EXPR: put(a0 - 0.1, a1 + tail, v)
# laughing face on the audience laughs while she is not talking
LAUGHS = [(14.4, 15.0), (33.8, 35.4), (44.6, 45.8), (47.3, 47.9), (58.5, 64)]  # measured from the audio (Nov 24)
talk_near = np.zeros(N, bool)  # any word within 0.25 s
for wd in W:
    talk_near[max(0, int((wd["s"] - 0.25) * FPS)):min(N, int((wd["e"] + 0.25) * FPS))] = True
for a0, a1 in LAUGHS:
    for fr in range(int(a0 * FPS), min(N, int(a1 * FPS))):
        if not talk_near[fr]: eyes[fr] = "laugh"
# the rest: neutral while talking, a smile when quiet, and a glance at the room at the start of a few lines
for k in range(N):
    if eyes[k] == "" and not talk_near[k]: eyes[k] = "smile"
for ph, look in [("and he had never", "lookL"), ("a lot of times", "lookR"), ("and you know i did", "lookL"),
                 ("when the check would come", "lookR"), ("i like funny", "lookL")]:
    a0 = when(ph)[0]
    for k in range(int(a0 * FPS), min(N, int((a0 + 1.2) * FPS))):
        if eyes[k] == "": eyes[k] = look

# ---- body choreography: [time, pose, stage x]. Gestures from the movement kit (out/brenda/_work/cartoon/prep_kit.py);
# the mic goes down on the big laughs. Walks happen when x changes.
W0 = lambda ph, n=0: round(when(ph, n)[0] - 0.12, 2)
POSES = [
    [0, "mic", 540], [W0("i um i"), "twohands", 540], [W0("dated a magician"), "shrug", 540],
    [W0("that was weird"), "palm", 540], [W0("um and he had"), "mic", 540], [W0("anything but a magician"), "across", 540],
    [W0("and hes very talented"), "mic", 540], [W0("respected by his friends"), "thumbs", 540],
    [W0("but you know he has"), "mic", 540], [W0("starving artist"), "shrug", 540], [14.1, "micdown", 540],
    [15.2, "point", 690], [W0("in a voice"), "wait", 690], [W0("he would berate me"), "self", 690],
    [W0("given up my dream"), "chest", 690], [W0("to pursue money"), "shrug", 690], [26.7, "micdown", 690],
    [28.04, "mic", 690], [W0("and you know i did"), "hip", 690], [W0("health insurance"), "count", 690],
    [W0("i did", 1), "hip", 690], [34.0, "micdown", 690],
    [35.2, "mic", 470], [W0("the weird thing is"), "wait", 470], [W0("even though im not"), "self", 470],
    [W0("when the check would come"), "mic", 470], [W0("i would have to make it"), "magic", 470],
    [W0("with nothing up my sleeves"), "shrug", 470], [44.1, "micdown", 470],
    [W0("that was his deal"), "across", 470], [W0("i know"), "palm", 470], [W0("i know", 1), "wait", 470],
    [49.5, "secret", 560], [W0("i like funny"), "count", 560], [W0("but i dont like"), "mic", 540],
    [W0("poor people"), "palm", 540], [58.7, "micdown", 540],
]
POSES.sort(key=lambda p: p[0])
for p_ in POSES: p_[2] = 540
# talking beats: in a mic stretch of 1.3 s or more, a small hand gesture (palm up / hand flick, alternating) on the
# loudest word, held ~0.7 s, then back to the mic pose, so she never stands frozen while talking
beats = []; alt = 0
for i, (t0, pose, x) in enumerate(POSES):
    t1 = POSES[i + 1][0] if i + 1 < len(POSES) else 59.6
    if pose != "mic" or t1 - t0 < 1.3: continue
    t = t0 + 0.35
    while t + 0.9 < t1:
        k0, k1 = int(t * FPS), int(min(t + 0.6, t1 - 0.8) * FPS)
        if k1 > k0 and any(mouth[k] for k in range(k0, k1)):
            pk = k0 + int(np.argmax(energy[k0:k1])); tb = round(pk / FPS - 0.12, 2)
            beats += [[tb, ["beatpalm", "beatflick"][alt % 2], 540], [round(tb + 0.7, 2), "mic", 540]]
            alt += 1; t = tb + 1.6
        else:
            t += 0.3
POSES = sorted(POSES + beats, key=lambda p: p[0])
# moving holds: while a gesture is held, switch to its second drawing (same gesture a moment later) on the stressed
# syllables, at most every 0.5 s, so the hand keeps moving like a real talker's
VAR = {"palm": "palm2", "shrug": "shrug2", "wait": "wait2", "self": "self2", "chest": "chest2", "hip": "hip2",
       "count": "count2", "magic": "magic2", "across": "across2", "mic": "mic2", "point": "point2", "secret": "secret2", "micdown": "micdown2"}
holds = []
for i, (t0, pose, x) in enumerate(POSES):
    t1 = POSES[i + 1][0] if i + 1 < len(POSES) else 59.6
    if pose not in VAR or t1 - t0 < 0.9: continue
    k0, k1 = int((t0 + 0.35) * FPS), int((t1 - 0.25) * FPS)
    if k1 - k0 < 6: continue
    pk = [k for k in range(k0 + 1, k1 - 1) if sm[k] >= sm[k - 1] and sm[k] >= sm[k + 1] and sm[k] > thr * 2]
    cur, last = pose, -99
    for k in pk:
        if (k - last) / FPS < 0.5: continue
        cur = VAR[pose] if cur == pose else pose
        holds.append([round(k / FPS - 0.1, 2), cur, x]); last = k
    if cur != pose: holds.append([round(t1 - 0.2, 2), pose, x])
POSES = sorted(POSES + holds, key=lambda p: p[0])  # no walking (user: the walk looked weird); she stays centred
# blinks: every 1.8-3.4 s (seeded), sometimes a double blink, and one just after each pose change.
# Per-frame lid amount 0..1 (half-closed frames on the way in and out); drawn over any expression except the laugh.
BLINK = [0.5, 1, 1, 0.5]
blink = np.zeros(N)
def add_blink(t0):
    fr = int(t0 * FPS)
    for k, v in enumerate(BLINK):
        if fr + k < N: blink[fr + k] = max(blink[fr + k], v)
rng = np.random.default_rng(7); t = 0.9
while t < 64:
    add_blink(t)
    if rng.random() < 0.2: add_blink(t + 0.27)  # double blink
    t += rng.uniform(1.8, 3.4)
for pt in [p[0] for p in POSES[1:] if not p[1].startswith("beat") and p[0] > 0.7]:  # pose changes (not beats)
    if blink[int((pt + 0.1) * FPS):int((pt + 0.6) * FPS)].max() == 0 and blink[int((pt - 0.6) * FPS):int(pt * FPS)].max() == 0:
        add_blink(pt + 0.12)
for fr in range(N):
    if eyes[fr] == "laugh": blink[fr] = 0
    if eyes[fr] == "blink": eyes[fr] = ""
json.dump({"poses": POSES, "mouth": mouth, "eyes": eyes, "blink": [float(x) for x in blink], "energy": [round(float(x), 2) for x in energy]},
          open("src/brenda/cartoon/magician_face.json", "w"), separators=(",", ":"))
from collections import Counter
print("mouth", Counter(mouth).most_common()); print("eyes", Counter(eyes).most_common()); print("blinks", int((np.diff((blink > 0.9).astype(int)) == 1).sum()))
