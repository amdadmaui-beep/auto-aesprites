# Clip engine, step 2: cuts the chosen candidates into ready-to-post 9:16 clips.
# Steady crop (one framing per camera shot, no jitter), word-by-word captions with the spoken
# word highlighted, a text hook in the first seconds, loudness -14 LUFS. All ffmpeg, no Remotion.
# Usage: python -I cut_clips.py <_work dir> [--ids 1,3,5 | --top N] [--layout auto|face|blur|stack]
#        [--cam X:Y:W:H] [--hook-secs 3.5] [--no-hook] [--nvenc]
#        [--campaign summer_breaks] [--label "NAME"] [--hook-must "Emma Roberts"] [--no-censor]
#   Swear words are starred (f*****g) unless --no-censor. A campaign preset adds its label,
#   forces its name into the hook, and writes the post caption into clip_NN.txt.
#   Reads <_work>/candidates.json + words.json (from find_moments.py). Edit start/end/hook there first.
#   layouts: face  = 9:16 crop that holds on the speaker (podcasts)
#            blur  = whole frame in the middle over a blurred copy (gameplay, wide shots)
#            stack = streamer facecam on top (--cam = its box in source px), gameplay below
#            auto  = face if a face is found in most of the clip, else blur
# Writes <_work>/../clips/clip_NN.mp4 and clip_NN.txt (the spoken text, for a caption check).
import sys, os, re, json, shutil, subprocess, argparse
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("work")
ap.add_argument("--ids")
ap.add_argument("--top", type=int)
ap.add_argument("--layout", default="auto")
ap.add_argument("--cam")
ap.add_argument("--hook-secs", type=float, default=3.5)
ap.add_argument("--no-hook", action="store_true")
ap.add_argument("--nvenc", action="store_true")
ap.add_argument("--campaign", help="preset in tools/clipper/campaigns/<name>.json (label, hook name, post caption)")
ap.add_argument("--label", help="small name label shown the whole clip, e.g. 'EMMA ROBERTS'")
ap.add_argument("--hook-must", help="text every hook must contain; added in front when missing")
ap.add_argument("--no-censor", action="store_true", help="show swear words in full")
a = ap.parse_args()

HERE = os.path.dirname(os.path.abspath(__file__))
camp = {}
if a.campaign:
    camp = json.load(open(os.path.join(HERE, "campaigns", a.campaign + ".json"), encoding="utf-8"))
label = a.label or camp.get("label")
hook_must = a.hook_must or camp.get("hook_must")
SWEAR = re.compile(r"\b(f)(uck\w*)|\b(s)(hit\w*)|\b(b)(itch\w*)|\b(c)(unt\w*)|\b(d)(ick\w*)|\b(a)(sshole\w*)", re.I)
def censor(s):
    if a.no_censor: return s
    return SWEAR.sub(lambda m: next(g for g in m.groups() if g) + "*" * (len(m.group(0)) - 2) + m.group(0)[-1], s)
FONT = os.path.join(os.path.dirname(os.path.dirname(HERE)), "public", "fonts", "google", "Montserrat.ttf")
work = os.path.abspath(a.work)
data = json.load(open(os.path.join(work, "candidates.json"), encoding="utf-8"))
words = json.load(open(os.path.join(work, "words.json"), encoding="utf-8"))
src = data["source"]
clips = data["clips"]
if a.ids:
    want = [int(x) for x in a.ids.split(",")]
    clips = [c for c in clips if c["id"] in want]
elif a.top:
    clips = clips[:a.top]
outdir = os.path.join(os.path.dirname(work), "clips")
os.makedirs(outdir, exist_ok=True)
os.makedirs(os.path.join(work, "fonts"), exist_ok=True)
shutil.copy(FONT, os.path.join(work, "fonts", "Montserrat.ttf"))

import cv2
face_det = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
if face_det.empty():
    # OpenCV 5 dropped the Haar cascades: re-run under OpenCV 4 via uv (same args).
    if os.environ.get("CLIPPER_UV"):
        sys.exit("no Haar face cascade in this OpenCV; install opencv-python-headless 4.x")
    os.environ["CLIPPER_UV"] = "1"
    sys.exit(subprocess.run(["uv", "run", "--no-project", "--with", "opencv-python-headless==4.10.0.84", "--with", "numpy<2.1",
                             "python", "-I", os.path.abspath(__file__), *sys.argv[1:]]).returncode)
cap = cv2.VideoCapture(src)
W, H = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
CW = int(round(H * 9 / 16)) // 2 * 2

def analyse(t0, t1):
    """Camera cuts + largest-face x per sample, at 4 fps."""
    cap.set(cv2.CAP_PROP_POS_MSEC, t0 * 1000)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    step = max(1, int(round(fps / 4)))
    sc = 640 / W
    samples, prev, k, t = [], None, 0, t0
    while t < t1:
        ok, fr = cap.read()
        if not ok: break
        t = t0 + k / fps
        if k % step == 0:
            small = cv2.resize(fr, (640, int(H * sc)))
            g = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
            tiny = cv2.resize(g, (80, 45)).astype(np.float32)
            d = float(np.mean(np.abs(tiny - prev))) if prev is not None else 0
            prev = tiny
            fs = face_det.detectMultiScale(g, 1.15, 5, minSize=(28, 28))
            fx = None
            if len(fs):
                x, y, w, h = max(fs, key=lambda f: f[2] * f[3])
                fx = (x + w / 2) / sc
            samples.append((t - t0, d, fx))
        k += 1
    return samples

def face_crop_expr(samples, length):
    """One steady crop x per camera shot, as an ffmpeg time expression."""
    cuts = [0.0] + [s[0] for s in samples if s[1] > 28] + [length + 1]
    def main_face(xs):
        # The face seen most often, not the average: with two people (video call, two-shot)
        # the average lands between them and cuts both faces in half.
        bins = {}
        for x in xs:
            bins.setdefault(int(x // (CW / 2)), []).append(x)
        best = max(bins.values(), key=len)
        return float(np.median(best))
    allx = [s[2] for s in samples if s[2] is not None]
    default = main_face(allx) if allx else W / 2
    shots = []
    for s0, s1 in zip(cuts, cuts[1:]):
        xs = [s[2] for s in samples if s0 <= s[0] < s1 and s[2] is not None]
        cx = main_face(xs) if len(xs) >= 2 else default
        shots.append((s1, int(min(max(cx - CW / 2, 0), W - CW))))
    expr = str(shots[-1][1])
    for s1, x in reversed(shots[:-1]):
        expr = f"if(lt(t\\,{s1:.2f})\\,{x}\\,{expr})"
    return expr

def ass_time(t):
    t = max(0, t)
    return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"

def build_ass(clip, cap_y, path):
    t0, t1 = clip["start"], clip["end"]
    ws = [w for w in words if w["s"] >= t0 - 0.05 and w["e"] <= t1 + 0.05]
    chunks, cur = [], []
    for i, w in enumerate(ws):
        cur.append(w)
        gap = ws[i + 1]["s"] - w["e"] if i + 1 < len(ws) else 9
        if len(cur) >= 3 or len(" ".join(x["w"] for x in cur)) >= 14 or re.search(r"[.?!,]$", w["w"]) or gap > 0.4:
            chunks.append(cur); cur = []
    if cur: chunks.append(cur)
    hdr = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Montserrat,84,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,1,0,0,0,100,100,0,0,1,7,3,5,60,60,0,1
Style: Hook,Montserrat,72,&H00000000,&H00000000,&H00FFFFFF,&H00FFFFFF,1,0,0,0,100,100,0,0,3,20,0,5,80,80,0,1
Style: Label,Montserrat,40,&H00FFFFFF,&H00FFFFFF,&H50000000,&H50000000,1,0,0,0,100,100,2,0,3,12,0,5,60,60,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    ev = []
    clean = lambda s: censor(re.sub(r"[{}\\]", "", s)).upper()
    for ci, ch in enumerate(chunks):
        end_chunk = chunks[ci + 1][0]["s"] if ci + 1 < len(chunks) else ch[-1]["e"] + 0.4
        end_chunk = min(end_chunk, ch[-1]["e"] + 0.6)
        for wi, w in enumerate(ch):
            ws_ = w["s"] if wi else min(w["s"], ch[0]["s"])
            we = ch[wi + 1]["s"] if wi + 1 < len(ch) else end_chunk
            txt = " ".join(("{\\c&H00E6FF&}" + clean(x["w"]) + "{\\c&HFFFFFF&}") if k == wi else clean(x["w"])
                           for k, x in enumerate(ch))
            ev.append(f"Dialogue: 0,{ass_time(ws_ - t0)},{ass_time(we - t0)},Cap,,0,0,0,,{{\\pos(540,{cap_y})}}{txt}")
    if not a.no_hook and clip.get("hook"):
        hook = censor(re.sub(r"[{}\\]", "", clip["hook"]))
        if hook_must and hook_must.lower() not in hook.lower():
            hook = f"{hook_must}: {hook[0].lower() + hook[1:]}"
        clip["hook_used"] = hook
        ev.append(f"Dialogue: 1,{ass_time(0)},{ass_time(min(a.hook_secs, t1 - t0))},Hook,,0,0,0,,{{\\pos(540,340)\\fad(80,150)}}{hook}")
    if label:
        ev.append(f"Dialogue: 2,{ass_time(0)},{ass_time(t1 - t0)},Label,,0,0,0,,{{\\pos(540,170)}}{re.sub(r'[{}\\\\]', '', label)}")
    open(path, "w", encoding="utf-8").write(hdr + "\n".join(ev) + "\n")
    return " ".join(w["w"] for w in ws)

for clip in clips:
    t0, t1 = clip["start"], clip["end"]
    L = t1 - t0
    layout = a.layout
    if layout in ("auto", "face"):
        samples = analyse(t0, t1)
        hit = sum(s[2] is not None for s in samples) / max(1, len(samples))
        if layout == "auto":
            layout = "face" if hit >= 0.5 else "blur"
    if layout == "face":
        vf = f"[0:v]crop={CW}:{H}:'{face_crop_expr(samples, L)}':0,scale=1080:1920:flags=lanczos,setsar=1[v0]"
        cap_y = 1340
    elif layout == "stack":
        if not a.cam: sys.exit("--layout stack needs --cam X:Y:W:H (the facecam box in source pixels)")
        cx, cy, cw, ch = a.cam.split(":")
        vf = (f"[0:v]split[a][b];[a]crop={cw}:{ch}:{cx}:{cy},scale=1080:768:force_original_aspect_ratio=increase,crop=1080:768[top];"
              f"[b]scale=-2:1152,crop=1080:1152[bot];[top][bot]vstack,setsar=1[v0]")
        cap_y = 768
    else:  # blur
        vf = ("[0:v]split[a][b];[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=30:3,"
              "eq=brightness=-0.12[bg];[b]scale=1080:-2[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,setsar=1[v0]")
        cap_y = 1420
    n = f"clip_{clip['id']:02d}"
    ass = f"{n}.ass"
    text = build_ass(clip, cap_y, os.path.join(work, ass))
    post = ""
    if camp.get("post_caption"):
        phrase = camp["phrases"][(clip["id"] - 1) % len(camp["phrases"])] if camp.get("phrases") else ""
        post = f"\nPOST CAPTION (copy):\n{phrase}. Watch live on Fanatics Live.\n{camp['post_caption']}\n" if phrase else f"\nPOST CAPTION:\n{camp['post_caption']}\n"
    open(os.path.join(outdir, n + ".txt"), "w", encoding="utf-8").write(
        f"{n}  {t0:.2f}-{t1:.2f}  layout={layout}\nhook: {clip.get('hook_used', clip.get('hook', ''))}\n{post}\nSPOKEN TEXT (check the captions against this):\n{text}\n")
    vf += f";[v0]ass={ass}:fontsdir=fonts,fps=30[v]"
    enc = (["-c:v", "h264_nvenc", "-preset", "p5", "-cq", "21"] if a.nvenc
           else ["-c:v", "libx264", "-preset", "veryfast", "-crf", "20"])
    cmd = ["ffmpeg", "-v", "error", "-stats", "-y", "-ss", f"{t0:.3f}", "-i", src, "-t", f"{L:.3f}",
           "-filter_complex", vf, "-map", "[v]", "-map", "0:a:0",
           "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,afade=t=out:st=%.2f:d=0.15" % max(0, L - 0.15),
           *enc, "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
           "-movflags", "+faststart", os.path.join(outdir, n + ".mp4")]
    print(f"{n}: {L:.1f} s, layout {layout}", flush=True)
    subprocess.run(cmd, check=True, cwd=work)
print("done ->", outdir)
