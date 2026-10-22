# Trims an already-cut podcast clip (keeps its panels, look and audio) to the given
# segments of the CLIP's own timeline, and remaps its captions/spellings JSON to match.
# The previous files are kept in <dir>/untrimmed/. Joins get 30 ms audio fades.
# Usage: python -I trim_clip.py <clip_dir> <id> <captions.json> <in-out> [<in-out> ...]
#   e.g. trim_clip.py public/jackie/ep564 rummy src/jackie/ep564_rummy.json 0-61.20 78.87-95.2
# Prints the time map so other timings (punch-ins, SFX) can be moved by hand.
import json, os, shutil, subprocess, sys

d, cid, caps_path, *segs = sys.argv[1:]
segs = [tuple(float(x) for x in s.split("-")) for s in segs]
FADE = 0.03

bak = os.path.join(d, "untrimmed")
os.makedirs(bak, exist_ok=True)
for suffix in ("_top.mp4", "_bot.mp4", ".wav"):
    shutil.copy2(os.path.join(d, cid + suffix), os.path.join(bak, cid + suffix))
shutil.copy2(caps_path, os.path.join(bak, os.path.basename(caps_path)))


def cut(src, dst, kind):
    parts, labels = [], []
    for i, (a, b) in enumerate(segs):
        if kind == "v":
            parts.append(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS[s{i}]")
        else:
            parts.append(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d={FADE},afade=t=out:st={b - a - FADE:.3f}:d={FADE}[s{i}]")
        labels.append(f"[s{i}]")
    graph = ";".join(parts) + f";{''.join(labels)}concat=n={len(segs)}:v={1 if kind == 'v' else 0}:a={0 if kind == 'v' else 1}[o]"
    codec = ["-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p"] if kind == "v" else ["-c:a", "pcm_s16le", "-ar", "48000"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", graph, "-map", "[o]", *codec, dst], check=True)


for suffix, kind in (("_top.mp4", "v"), ("_bot.mp4", "v"), (".wav", "a")):
    cut(os.path.join(bak, cid + suffix), os.path.join(d, cid + suffix), kind)

starts, acc = [], 0.0
for a, b in segs:
    starts.append(acc)
    acc += b - a


def remap(t0, t1):
    """Map a span onto the trimmed timeline; None if its middle was cut out."""
    mid = (t0 + t1) / 2
    for (a, b), s in zip(segs, starts):
        if a <= mid <= b:
            return round(s + max(t0, a) - a, 2), round(s + min(t1, b) - a, 2)
    return None


data = json.load(open(caps_path, encoding="utf-8"))
caps = []
for c in data["captions"]:
    m = remap(c["t0"], c["t1"])
    if m:
        caps.append(dict(c, t0=m[0], t1=m[1]))
spells = []
for s in data["spells"]:
    m = remap(s["t0"], s["t1"])
    if m:
        shift = m[0] - s["t0"]
        spells.append(dict(s, t0=m[0], t1=m[1], letters=[dict(l, t=round(l["t"] + shift, 2)) for l in s["letters"]]))
json.dump({"captions": caps, "spells": spells}, open(caps_path, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print(f"new length {acc:.2f}s; captions {len(data['captions'])} -> {len(caps)}; spells {len(data['spells'])} -> {len(spells)}")
for (a, b), s in zip(segs, starts):
    print(f"  clip {a:.2f}-{b:.2f}  ->  {s:.2f}-{s + b - a:.2f}  (shift {s - a:+.2f})")
