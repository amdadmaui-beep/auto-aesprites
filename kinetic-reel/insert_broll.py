"""Cut B-roll cutaways into a prepared 9:16 footage frame sequence (from prep_footage.py).

usage: python insert_broll.py FOOT_DIR BROLL.json OUT_DIR [--fps 30] [--push 0.07]

BROLL.json: [{"t0": 2.333, "t1": 3.45, "src": "clip.mp4", "cx": 0.35, "from": 0.0}, ...]
  stills (.jpg/.png) work too: cx, cy, zoom (crop size, 1 = full height) and push pick the framing and the slow push-in
  t0, t1: where the cutaway sits on the edit's timeline (seconds; frames t0..t1 are replaced)
  src:    the B-roll file (any size or orientation; relative paths are resolved from BROLL.json's folder)
  cx:     horizontal centre of the 9:16 crop in the source (0..1, default 0.5)
  from:   where to start reading the source (seconds, default 0)
Each cutaway gets a slow push-in (--push) and a light grade (a touch darker, lower edges shaded) so white captions
stay readable on bright skies. OUT_DIR gets every frame of FOOT_DIR with the cutaway frames replaced.
"""
import argparse, json, os, shutil, subprocess, tempfile

ap = argparse.ArgumentParser()
ap.add_argument("foot"); ap.add_argument("spec"); ap.add_argument("out")
ap.add_argument("--fps", type=float, default=30); ap.add_argument("--push", type=float, default=0.07)
a = ap.parse_args()

frames = sorted(f for f in os.listdir(a.foot) if f.endswith(".jpg"))
if os.path.abspath(a.out) != os.path.abspath(a.foot):
    shutil.rmtree(a.out, ignore_errors=True); shutil.copytree(a.foot, a.out)
base = os.path.dirname(os.path.abspath(a.spec))
for b in json.load(open(a.spec)):
    src = b["src"] if os.path.isabs(b["src"]) else os.path.join(base, b["src"])
    n0, n1 = int(round(b["t0"] * a.fps)), int(round(b["t1"] * a.fps))  # frame k (0-based) shows time k/fps
    n1 = min(n1, len(frames))
    count, dur = n1 - n0, (n1 - n0) / a.fps
    still = src.lower().endswith((".jpg", ".jpeg", ".png", ".webp"))  # photo B-roll: loop the still, animate the push
    w, h = map(int, subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                                    "-of", "csv=p=0", src], capture_output=True, text=True).stdout.strip().split(","))
    # 9:16 window: full height when the source is wider than 9:16, otherwise full width
    ch = h if w / h >= 9 / 16 else int(w * 16 / 9)
    ch = int(ch * b.get("zoom", 1))  # zoom < 1 crops tighter (e.g. 0.6 = closer on a watch dial)
    cw = int(ch * 9 / 16)
    cx = min(max(b.get("cx", .5) * w, cw / 2), w - cw / 2)
    cy = min(max(b.get("cy", .5) * h, ch / 2), h - ch / 2)
    x0, y0 = int(cx - cw / 2), int(cy - ch / 2)
    push = f"1+{b.get('push', a.push)}*t/{dur:.3f}"
    vf = (f"fps={a.fps},crop={cw}:{ch}:{x0}:{y0},scale=w='720*({push})':h='1280*({push})':eval=frame,"
          f"crop=720:1280,eq=brightness=-0.03:saturation=0.95,vignette=angle=0.55")
    if b.get("grade") == "warm":  # golden grade for title-card B-roll (reference: warm amber shadows, lifted highlights)
        vf += ",colorbalance=rs=.08:gs=.03:bs=-.10:rm=.06:gm=.02:bm=-.08,eq=contrast=1.08:saturation=1.05"
    tmp = tempfile.mkdtemp()
    inp = ["-loop", "1", "-framerate", str(a.fps), "-i", src] if still else ["-ss", str(b.get("from", 0)), "-i", src]
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inp, "-vf", vf, "-frames:v", str(count),
                    "-q:v", "2", os.path.join(tmp, "%05d.jpg")], check=True)
    got = sorted(os.listdir(tmp))
    for k in range(count):
        shutil.copyfile(os.path.join(tmp, got[min(k, len(got) - 1)]), os.path.join(a.out, frames[n0 + k]))
    shutil.rmtree(tmp)
    print(f"{b['t0']:6.2f}-{b['t1']:6.2f}  {os.path.basename(src)}  {count} frames  crop {cw}x{ch}+{x0}+{y0}")
