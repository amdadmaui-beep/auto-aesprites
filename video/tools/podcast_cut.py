# Cuts a side-by-side video-call podcast into a stacked 9:16 clip's parts:
#   <name>_top.mp4 (left caller), <name>_bot.mp4 (right caller), 1080x960 each,
#   colour-corrected per side, and <name>.wav, all joined from the kept segments.
# Usage: python -I podcast_cut.py [--no-grade] [--swap] <source.mp4> <out_dir> <name> <in-out> [<in-out> ...]
#   segments in source seconds, e.g. 3084.10-3087.62 3106.60-3162.60
#   --no-grade keeps the cameras' original look: no colour, denoise or sharpening (the client's
#   choice for The Jackie and Laurie Show); audio clean-up still applies.
#   --swap puts the right caller on top (ep. #565 has Jackie on the right; she stays the top panel).
#   --look dork896 / dork894: The Dork Forest (720p Zoom, Jackie right, logo top centre, name
#   tags at the bottom): crops that skip the logo and tags; no colour grade, just a clean, sharp
#   upscale. Implies --swap.
import subprocess, sys

args = sys.argv[1:]
graded = "--no-grade" not in args
dork = None
if "--look" in args:
    i = args.index("--look"); dork = args[i + 1]; del args[i:i + 2]
swap = "--swap" in args or dork
args = [a for a in args if a not in ("--no-grade", "--swap")]
src, out, name, *segs = args
segs = [tuple(float(x) for x in s.split("-")) for s in segs]

# Each half is 960x1080; a 960x853 window scales to the 1080x960 panel (only 1.125x).
CROP_Y = 150
CLEAN = "hqdn3d=2.5:2:3:3"  # before the lift, so the lift doesn't raise webcam noise
# Per camera first, measured on ep. #564 face crops (target skin R/G ~1.22, G/B ~1.18):
# Jackie: dark (luma 85), highlights stop at 165, skin magenta (G/B 0.96).
# Laurie: lifted blacks (p2 26), cool/green skin (R/G 1.13).
GRADE = {
    "top": "colorchannelmixer=rr=0.955:bb=0.89,colorlevels=rimin=0.04:gimin=0.04:bimin=0.04:rimax=0.70:gimax=0.70:bimax=0.70,eq=gamma=1.06",
    "bot": "colorchannelmixer=rr=1.054:bb=0.911,colorlevels=rimin=0.08:gimin=0.08:bimin=0.08:rimax=0.80:gimax=0.80:bimax=0.80",
}
# Then one shared finish so both feeds look like one production.
FINISH = "curves=master='0/0 0.25/0.225 0.75/0.785 1/1',vibrance=intensity=0.12"
# Dialogue: rumble cut, light denoise, slow gentle levelling between the two speakers.
AUDIO = "highpass=f=70,afftdn=nf=-30,dynaudnorm=f=400:g=31:m=4:p=0.9"
FADE = 0.03  # every join fades 30 ms out and in, so no cut clicks
X = {"top": 960, "bot": 0} if swap else {"top": 0, "bot": 960}
# Crop window (x, y, w, h) per panel, 1080:960 shaped.
BOX = {side: (X[side], CROP_Y, 960, 853) for side in X}
if dork:
    # Dork Forest, measured on 1280x720 frames: Jackie's panel 642-1280 with the logo to x 707 /
    # y 143 (so her window starts below it) and her tag from y 655; the guest window stops at x 572,
    # left of the logo.
    BOX = {"top": (642, 145, 572, 508), "bot": (0, 60, 572, 508)}
    # No colour grade (the user found one ugly): the cameras' own colours, and the effort goes
    # into the upscale from 720p instead: light denoise, lanczos, a little more sharpening.
    GRADE = {"top": "null", "bot": "null"}
    FINISH = "null"

# Seek the input to just before the first segment (fast), then trim relative to that.
seek = max(0.0, min(a for a, _ in segs) - 2)
parts, labels = [], []
for i, (a, b) in enumerate(segs):
    a, b = a - seek, b - seek
    fades = f"afade=t=in:d={FADE},afade=t=out:st={b - a - FADE:.3f}:d={FADE}"
    parts.append(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}];[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,{fades}[a{i}]")
    labels.append(f"[v{i}][a{i}]")
graph = ";".join(parts) + f";{''.join(labels)}concat=n={len(segs)}:v=1:a=1[v][ac];[ac]{AUDIO}[a];[v]split=2[vt][vb]"
for side, tag in (("top", "vt"), ("bot", "vb")):
    look = f"{CLEAN},{GRADE[side]},{FINISH}," if graded else ""
    sharpen = (",unsharp=5:5:0.7:3:3:0.0" if dork else ",unsharp=5:5:0.45") if graded else ""
    x, y, w, h = BOX[side]
    graph += f";[{tag}]crop={w}:{h}:{x}:{y},{look}scale=1080:960:flags=lanczos{sharpen}[{side}]"

subprocess.run(
    ["ffmpeg", "-v", "error", "-stats", "-y", "-ss", str(seek), "-i", src, "-filter_complex", graph,
     "-map", "[top]", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", f"{out}/{name}_top.mp4",
     "-map", "[bot]", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", f"{out}/{name}_bot.mp4",
     "-map", "[a]", "-c:a", "pcm_s16le", "-ar", "48000", f"{out}/{name}.wav"],
    check=True,
)
print("kept", round(sum(b - a for a, b in segs), 2), "s from", len(segs), "segments")
