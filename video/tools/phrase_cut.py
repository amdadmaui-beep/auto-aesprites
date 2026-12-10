# Cuts a clip from a source video by PHRASES instead of guessed times, and snaps every cut to
# the quietest moment next to the words (so no syllable is clipped; see .claude/skills/ave-qa).
# Each segment is "first words>>last words": it starts just before the first phrase is said and
# ends just after the last phrase (plus `tail` seconds of room, e.g. for a laugh).
# Usage: python -I phrase_cut.py <source.mp4> <words.json> <source16k.wav> <out.mp4> \
#            "first words>>last words[@tail]" [...]
# Prints each resolved cut, its audio level and the kept length.
import json, re, subprocess, sys, wave
import numpy as np

src, words_path, wav_path, out, *specs = sys.argv[1:]
words = json.load(open(words_path))
w = wave.open(wav_path)
audio = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
SR = 16000
norm = lambda s: re.sub(r"[^a-z0-9']", "", s.lower())
toks = [norm(x["w"]) for x in words]


def find(phrase, after=0.0, from_end=False):
    target = [norm(t) for t in phrase.split()]
    hits = [i for i in range(len(toks) - len(target) + 1)
            if toks[i:i + len(target)] == target and words[i]["s"] >= after]
    if not hits:
        sys.exit(f"phrase not found after {after:.2f}s: {phrase!r}")
    i = hits[0]
    return words[i]["s"], words[i + len(target) - 1]["e"]


def level(t):
    seg = audio[int(max(0, t - 0.02) * SR):int((t + 0.02) * SR)]
    return float(np.sqrt(np.mean(seg ** 2))) if len(seg) else 1.0


def quietest(lo, hi):
    ts = np.arange(lo, hi, 0.01)
    return float(min(ts, key=level))


speech = float(np.median([level((x["s"] + x["e"]) / 2) for x in words])) or 1e-6
segs, cursor = [], 0.0
for spec in specs:
    tail = 0.0
    if "@" in spec:
        spec, t = spec.rsplit("@", 1)
        tail = float(t)
    if re.fullmatch(r"[\d.]+-[\d.]+", spec):  # exact times, for a cut checked by hand
        a, b = (float(x) for x in spec.split("-"))
        segs.append((a, b))
        cursor = b
        print(f"  {a:7.2f} (level {level(a) / speech:.2f}) -> {b:7.2f} (level {level(b) / speech:.2f})  exact")
        continue
    first, last = spec.split(">>")
    s0, _ = find(first, cursor)
    _, e1 = find(last, s0)
    # Start: quietest point in the 0.35 s before the first word (Whisper starts run early/late).
    a = quietest(max(0, s0 - 0.35), s0 + 0.05)
    # End: quietest point after the last word (+ requested room for a laugh).
    b = quietest(e1 + tail, e1 + tail + 0.4)
    segs.append((round(a, 2), round(b, 2)))
    cursor = e1
    print(f"  {a:7.2f} (level {level(a) / speech:.2f}) -> {b:7.2f} (level {level(b) / speech:.2f})  '{first} ... {last}'")

# Pieces that touch or overlap (gap under 1 s) are one continuous take: merge them.
merged = []
for a, b in segs:
    if merged and a <= merged[-1][1] + 1.0:
        merged[-1] = (merged[-1][0], max(merged[-1][1], b))
    else:
        merged.append((a, b))
segs = merged

FADE = 0.03
parts, labels = [], []
for i, (a, b) in enumerate(segs):
    end_fade = 0.15 if i == len(segs) - 1 else FADE
    parts.append(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}];[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,"
                 f"afade=t=in:d={FADE},afade=t=out:st={b - a - end_fade:.3f}:d={end_fade}[a{i}]")
    labels.append(f"[v{i}][a{i}]")
graph = ";".join(parts) + f";{''.join(labels)}concat=n={len(segs)}:v=1:a=1[v][a]"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", graph, "-map", "[v]", "-map", "[a]",
                "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-c:a", "aac", "-b:a", "256k", "-ar", "48000",
                "-movflags", "+faststart", out], check=True)
total = sum(b - a for a, b in segs)
print(f"{len(segs)} segment(s), {total:.1f}s -> {out}")
print("segments:", " ".join(f"{a}-{b}" for a, b in segs))
