# Cuts a side-by-side video-call podcast into a stacked 9:16 clip's parts:
#   <name>_top.mp4 (left caller), <name>_bot.mp4 (right caller), 1080x960 each,
#   colour-corrected per side, and <name>.wav, all joined from the kept segments.
# Usage: python -I podcast_cut.py <source.mp4> <out_dir> <name> <in-out> [<in-out> ...]
#   segments in source seconds, e.g. 3084.10-3087.62 3106.60-3162.60
import subprocess, sys

src, out, name, *segs = sys.argv[1:]
segs = [tuple(float(x) for x in s.split("-")) for s in segs]

# Each half is 960x1080; a 960x853 window scales to the 1080x960 panel (only 1.125x).
CROP_Y = 150
CLEAN = "hqdn3d=3:2:4:4"
# Measured on ep. #564: Jackie's room is dim and warm, Laurie's has a green cast.
GRADE = {
    "top": "eq=gamma=1.14:contrast=1.14:saturation=1.1,colorbalance=rm=-0.03:bm=0.02:rh=-0.02:bh=0.01,curves=master='0/0.02 0.5/0.52 1/0.97'",
    "bot": "eq=gamma=1.04:contrast=1.1:saturation=1.06,colorbalance=gs=-0.03:gm=-0.03:rm=0.015:bs=0.01,curves=master='0/0.02 0.5/0.5 1/0.97'",
}
X = {"top": 0, "bot": 960}

# Seek the input to just before the first segment (fast), then trim relative to that.
seek = max(0.0, min(a for a, _ in segs) - 2)
parts, labels = [], []
for i, (a, b) in enumerate(segs):
    a, b = a - seek, b - seek
    parts.append(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}];[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS[a{i}]")
    labels.append(f"[v{i}][a{i}]")
graph = ";".join(parts) + f";{''.join(labels)}concat=n={len(segs)}:v=1:a=1[v][a];[v]split=2[vt][vb]"
for side, tag in (("top", "vt"), ("bot", "vb")):
    graph += (f";[{tag}]crop=960:853:{X[side]}:{CROP_Y},{CLEAN},{GRADE[side]},"
              f"scale=1080:960:flags=lanczos,unsharp=5:5:0.7[{side}]")

subprocess.run(
    ["ffmpeg", "-v", "error", "-stats", "-y", "-ss", str(seek), "-i", src, "-filter_complex", graph,
     "-map", "[top]", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", f"{out}/{name}_top.mp4",
     "-map", "[bot]", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", f"{out}/{name}_bot.mp4",
     "-map", "[a]", "-c:a", "pcm_s16le", "-ar", "48000", f"{out}/{name}.wav"],
    check=True,
)
print("kept", round(sum(b - a for a, b in segs), 2), "s from", len(segs), "segments")
