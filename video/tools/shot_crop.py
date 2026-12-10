# Reframes a 16:9 clip to 9:16 (1080x1920) with ONE fixed crop per shot (no face-chasing, so no
# shake; see the steady-crop preference). Use it when reframe_916.py's tracker loses the speaker
# (e.g. a medium stage shot it locks onto the set), or to lock its per-shot crops.
# Usage: python -I shot_crop.py <in.mp4> <out.mp4> T0-T1=LEFT [T0-T1=LEFT ...]
#   shots in clip seconds, covering the whole clip in order; LEFT = crop left edge in source px
#   (crop width = source height * 9/16). reframe_916.py --debug prints shot cuts and lefts.
import subprocess, sys

src, out, *shots = sys.argv[1:]
probe = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height",
                        "-of", "csv=p=0", src], capture_output=True, text=True, check=True).stdout.split(",")
W, H = int(probe[0]), int(probe[1])
CW = int(round(H * 9 / 16)) // 2 * 2
parts, labels = [], []
for i, s in enumerate(shots):
    span, left = s.split("=")
    a, b = (float(x) for x in span.split("-"))
    left = max(0, min(W - CW, int(left)))
    parts.append(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS,crop={CW}:{H}:{left}:0,scale=1080:1920:flags=lanczos,setsar=1[v{i}]")
    labels.append(f"[v{i}]")
graph = ";".join(parts) + f";{''.join(labels)}concat=n={len(shots)}:v=1:a=0[v]"
subprocess.run(["ffmpeg", "-v", "error", "-stats", "-y", "-i", src, "-filter_complex", graph, "-map", "[v]", "-map", "0:a",
                "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-c:a", "copy", out], check=True)
print(f"{len(shots)} shots -> {out}")
