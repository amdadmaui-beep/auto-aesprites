"""Daisy Dukes animated scene: key the Gemini art, composite the 7 storyboard frames, build the sheet.

Inputs:  video/public/jackie/toon/dukes/0*.jpg|png (green-screen art + backgrounds)
Outputs: video/public/jackie/toon/dukes/layers/*.png (keyed layers, reused by the Remotion build)
         video/out/jackie/storyboards/frames/*.png and the storyboard sheet
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter, ImageDraw, ImageFont, ImageEnhance

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "public/jackie/toon/dukes"
LAY = SRC / "layers"
OUT = ROOT / "out/jackie/storyboards"
FR = OUT / "dukes_frames"
for p in (LAY, FR):
    p.mkdir(parents=True, exist_ok=True)
W, H = 1080, 1920
FONT = "C:/Windows/Fonts/ariblk.ttf"
ACCENT = (255, 214, 64)


def key(im: Image.Image) -> Image.Image:
    a = np.asarray(im.convert("RGB")).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    score = g - np.maximum(r, b)
    alpha = np.clip(1 - (score - 18) / 50, 0, 1)
    m = np.maximum(r, b)
    a[..., 1] = np.where(score > 0, np.minimum(g, m + score * 0.15), g)  # despill
    out = Image.fromarray(np.dstack([a, alpha * 255]).astype(np.uint8), "RGBA")
    al = out.getchannel("A").filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    out.putalpha(al)
    return out


def trim(im: Image.Image) -> Image.Image:
    return im.crop(im.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox())


def load(name):
    return Image.open(SRC / name).convert("RGB")


# ---------- layers ----------
L = {}
L["jackie_seated"] = trim(key(load("01_jackie_seated.jpg")))
ex = load("02_jackie_expressions.jpg")
q = ex.width // 2
for i, n in enumerate(["smile", "blink", "shock", "deadpan"]):
    x, y = (i % 2) * q, (i // 2) * q
    L[f"jackie_head_{n}"] = key(ex.crop((x, y, x + q, y + q)))
arm = load("03_mouths_arm.jpg")
L["jackie_point_arm"] = trim(key(arm.crop((0, int(arm.height * 0.55), arm.width, arm.height))))
L["dad_hips"] = trim(key(load("04_dad_hands_on_hips.jpg")))
L["dad_raised"] = trim(key(load("05_dad_hand_raised.jpg")))
L["pockets"] = key(load("06_pockets_insert.jpg"))
for k, v in L.items():
    v.save(LAY / f"{k}.png")

bg_rest = load("07_bg_restaurant.jpg").resize((W, H), Image.LANCZOS)
booth_src = next(SRC.glob("08_bg_booth*"))
bg_booth = Image.open(booth_src).convert("RGB").resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(2.2))
bg_rest.save(LAY / "bg_restaurant.png")
bg_booth.save(LAY / "bg_booth.png")
TABLE_Y = int(H * 0.735)  # table top in the booth background


def place(canvas, layer, height, cx, top=None, bottom=None):
    s = height / layer.height
    lay = layer.resize((max(1, int(layer.width * s)), int(height)), Image.LANCZOS)
    y = top if top is not None else bottom - lay.height
    canvas.alpha_composite(lay, (int(cx - lay.width / 2), int(y)))


def glow(canvas, cx, cy, r, col=(255, 220, 160), a=110):
    g = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(g)
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=col + (a,))
    canvas.alpha_composite(g.filter(ImageFilter.GaussianBlur(r * 0.45)))


def caption(canvas, lines, y=1560):
    d = ImageDraw.Draw(canvas)
    size = 86
    while size > 40 and max(d.textlength(t, font=ImageFont.truetype(FONT, size)) for t, _ in lines) > W - 120:
        size -= 2
    f = ImageFont.truetype(FONT, size)
    for i, (txt, hot) in enumerate(lines):
        tw = d.textlength(txt, font=f)
        d.text(((W - tw) / 2, y + i * 104), txt, font=f, fill=ACCENT if hot else (255, 255, 255),
               stroke_width=10, stroke_fill=(15, 12, 10))


def booth_frame(head=None, zoom=1.0):
    c = bg_booth.convert("RGBA")
    if head is None:
        place(c, L["jackie_seated"], 1500 * zoom, W * 0.48, bottom=TABLE_Y + 380)
    else:
        place(c, L[head], 1500 * zoom, W * 0.5, bottom=H + 40)
    if head is None:
        c.alpha_composite(bg_booth.convert("RGBA").crop((0, TABLE_Y, W, H)), (0, TABLE_Y))
    return c


frames = []
# 1  Jackie in the booth, looking at the door
f = booth_frame(); caption(f, [("HE IS WEARING", False), ("A PAIR", False)]); frames.append(f)
# 2  Dad in the doorway, chest-up, backlit
f = bg_rest.convert("RGBA"); glow(f, W * 0.5, 560, 520)
place(f, L["dad_hips"], 3300, W * 0.5, top=330)
caption(f, [("OF JEAN SHORTS", False), ("THAT HE MADE HIMSELF,", False)]); frames.append(f)
# 3  tilt down onto the shorts
f = bg_rest.convert("RGBA"); glow(f, W * 0.5, 300, 520)
place(f, L["dad_hips"], 3300, W * 0.5, top=-1250)
caption(f, [("TOO...", False), ("HIGH.", True)]); frames.append(f)
# 4  Jackie close-up: the shocked take
f = bg_booth.convert("RGBA"); place(f, L["jackie_head_shock"], 1750, W * 0.5, bottom=H + 60)
caption(f, [("DAISY", True), ("DUKES!", True)], y=1380); frames.append(f)
# 5  Dad shows off
f = bg_rest.convert("RGBA"); glow(f, W * 0.5, 700, 480)
place(f, L["dad_raised"], 2300, W * 0.5, top=180)
caption(f, [("DAISY", True), ("DUKES!", True)]); frames.append(f)
# 6  pockets insert + her pointing finger
f = bg_rest.filter(ImageFilter.GaussianBlur(9)).convert("RGBA")
place(f, L["pockets"], 2000, W * 0.5, top=-40)
place(f, L["jackie_point_arm"], 430, W * 0.20, top=560)
caption(f, [("I CAN SEE", False), ("THE POCKETS!", True)]); frames.append(f)
# 7  wide two-shot: Dad by the door, Jackie in the foreground
f = bg_rest.convert("RGBA"); glow(f, W * 0.5, 500, 300, a=80)
place(f, L["dad_hips"], 780, W * 0.5, bottom=1080)
place(f, L["jackie_seated"], 1150, W * 0.22, bottom=H + 120)
caption(f, [("THEY", False), ("MATCH!", True)]); frames.append(f)

for i, fr in enumerate(frames, 1):
    fr.convert("RGB").save(FR / f"shot{i}.png")

# ---------- sheet ----------
shots = [
    ("1", "0.00-1.63", "Jackie in the booth, 8:30 a.m. Looks up at the door, polite smile, one blink.", "Medium, static"),
    ("2", "1.63-4.27", "Dad in the doorway, backlit. Chest-up: we don't see the shorts yet. Chin lifts.", "Slow push-in"),
    ("3", "4.27-5.63", "Camera tilts down his body and lands on the cut-offs exactly on \"high\".", "Tilt down"),
    ("4", "5.63-6.39", "Jackie close-up: eyes pop, brows shoot up. Quick squash and stretch on the take.", "Hard cut"),
    ("5", "6.39-7.35", "Dad lifts his hand and pops a hip, proud. Frayed threads swing.", "Medium"),
    ("6", "7.35-10.25", "The pocket linings. Her finger points in and wiggles once. Hold through the laugh.", "Insert"),
    ("7", "10.25-11.30", "Wide: Dad beaming by the door, Jackie in the foreground. Deadpan on \"match\".", "Wide, hold 0.5 s"),
]
TW, TH = 360, 640
cols = 4
pad, head = 30, 150
rows = 2
SW = pad + cols * (TW + pad)
SH = head + rows * (TH + 210) + pad
sheet = Image.new("RGB", (SW, SH), (14, 13, 12))
d = ImageDraw.Draw(sheet)
d.text((pad, 34), "Jackie, animated: \"Dad's Daisy Dukes\"  storyboard v1", font=ImageFont.truetype(FONT, 46), fill=(242, 240, 236))
d.text((pad, 98), "Horcrux 2014 audio, 11.3 s, 1080x1920, 30 fps. Real art keyed and placed; motion notes under each frame.",
       font=ImageFont.truetype("C:/Windows/Fonts/arial.ttf", 26), fill=(170, 168, 160))
small = ImageFont.truetype("C:/Windows/Fonts/arial.ttf", 21)
bold = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 24)


def wrap(text, font, width):
    words, lines, cur = text.split(), [], ""
    for w_ in words:
        t = (cur + " " + w_).strip()
        if d.textlength(t, font=font) <= width:
            cur = t
        else:
            lines.append(cur); cur = w_
    lines.append(cur)
    return lines


for i, (fr, (n, t, desc, cam)) in enumerate(zip(frames, shots)):
    cx, cy = pad + (i % cols) * (TW + pad), head + (i // cols) * (TH + 210)
    sheet.paste(fr.convert("RGB").resize((TW, TH), Image.LANCZOS), (cx, cy))
    d.text((cx, cy + TH + 10), f"{n}   {t} s   {cam}", font=bold, fill=(200, 255, 46))
    for j, ln in enumerate(wrap(desc, small, TW)):
        d.text((cx, cy + TH + 44 + j * 26), ln, font=small, fill=(230, 228, 222))
name = OUT / "Jackie - Horcrux - Daisy Dukes animated - storyboard v1.jpg"
sheet.save(name, quality=92)
print(name)
