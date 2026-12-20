"""Cut a landscape (or any) source into 9:16 footage frames for the kinetic-reel engine.

usage: python prep_footage.py SOURCE SHOTS.json OUT_DIR [--fps 30] [--push 0.04]

SHOTS.json: {"framings": {"wide": [cx, cy, h], ...}, "shots": [[start, end, "wide"], ...]}
  cx, cy: centre of the crop as fractions of the source; h: crop height as a fraction of the source
  height (1 = full height). The crop is 9:16. Each shot also gets a slow push-in of --push
  (the reference's subject-tracking drift). Writes OUT_DIR/00001.jpg … at --fps and OUT_DIR/../foot.mp4.
"""
import json, subprocess, sys, os, argparse, tempfile

ap = argparse.ArgumentParser()
ap.add_argument("src"); ap.add_argument("shots"); ap.add_argument("out")
ap.add_argument("--fps", type=float, default=30); ap.add_argument("--push", type=float, default=0.04)
a = ap.parse_args()

probe = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                        "-of", "csv=p=0", a.src], capture_output=True, text=True).stdout.strip().split(",")
SW, SH = int(probe[0]), int(probe[1])
cfg = json.load(open(a.shots))
os.makedirs(a.out, exist_ok=True)
tmp = tempfile.mkdtemp()
parts = []
for i, (t0, t1, kind) in enumerate(cfg["shots"]):
    cx, cy, h = cfg["framings"][kind]
    ch = round(SH * h / 2) * 2
    cw = round(ch * 9 / 16 / 2) * 2
    x = min(max(0, round(SW * cx - cw / 2)), SW - cw)
    y = min(max(0, round(SH * cy - ch / 2)), SH - ch)
    n = max(1, round(t1 * a.fps) - round(t0 * a.fps))  # cumulative rounding: no lip-sync drift across shots
    z = f"1+{a.push}*on/{n}"
    vf = (f"crop={cw}:{ch}:{x}:{y},scale=1080:1920,fps={a.fps},"
          f"zoompan=z='{z}':x='iw/2-(iw/zoom/2)':y='ih*0.42-(ih/zoom*0.42)':d=1:s=720x1280:fps={a.fps},setsar=1")
    p = os.path.join(tmp, f"p{i:03d}.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t0:.3f}", "-to", f"{t1:.3f}", "-i", a.src, "-vf", vf,
                    "-frames:v", str(n), "-an", "-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p", p], check=True)
    parts.append(p)
    print(f"shot {i}: {t0:.2f}-{t1:.2f} {kind} crop {cw}x{ch}+{x}+{y} ({n} frames)")
lst = os.path.join(tmp, "list.txt")
open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
foot = os.path.join(os.path.dirname(os.path.abspath(a.out)), "foot.mp4")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", foot], check=True)
for f in os.listdir(a.out):
    if f.endswith(".jpg"):
        os.remove(os.path.join(a.out, f))
subprocess.run(["ffmpeg", "-v", "error", "-i", foot, "-q:v", "2", os.path.join(a.out, "%05d.jpg")], check=True)
print(len([f for f in os.listdir(a.out) if f.endswith('.jpg')]), "frames ->", a.out)
