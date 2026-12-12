"""Domino's Pizza spec ad by AVE Studio (16:9, 1920x1080, 30 fps).

Structure, cut points and motion curves are measured from the user's reference
reel (optical-flow speed per frame); every visual here is drawn from scratch:
vector pizzas, our own logo tile, our own website / menu mockups. Words are
timed from WORK/words.json ([[start, end, word], ...], from the voiceover).

Measured motion language reproduced here:
  * big moves: S-curve, accel ~0.45 s, decel ~0.65 s (longer settle)  -> ease_io()
  * whips: 3-4 frames at very high speed with heavy directional blur  -> whip()
  * long glide after a whip: exponential settle over ~1.8 s           -> glide()
  * words: blur + 18 px slide + fade over 7 frames, one per spoken word

Usage: python build.py render WORK [VOICE.wav] [MUSIC.mp3 START]
       python build.py stills WORK 1.0 5.0 ...
"""
import json, math, os, subprocess, sys
from functools import lru_cache

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H, FPS = 1920, 1080, 30
RED, BLUE, NAVY = (227, 24, 55), (0, 100, 145), (6, 20, 38)
WHITE, INK, PAPER = (255, 255, 255), (14, 14, 14), (246, 246, 244)
LIME = (200, 255, 46)
FONTS = os.path.join(ROOT, "ave-promo", "film", "fonts")
POP = None   # Poppins folder (WORK/fonts or before-after-reel work dir)

# ---- easing (fitted to the reference's measured speed curves) ---------------------------
def clamp(x, a=0.0, b=1.0):
    return a if x < a else b if x > b else x


def bez(p1x, p1y, p2x, p2y):
    """CSS-style cubic-bezier easing."""
    def f(t):
        t = clamp(t)
        lo, hi = 0.0, 1.0
        for _ in range(26):
            m = (lo + hi) / 2
            x = 3 * (1 - m) ** 2 * m * p1x + 3 * (1 - m) * m * m * p2x + m ** 3
            lo, hi = (m, hi) if x < t else (lo, m)
        m = (lo + hi) / 2
        return 3 * (1 - m) ** 2 * m * p1y + 3 * (1 - m) * m * m * p2y + m ** 3
    return f


ease_io = bez(0.62, 0.0, 0.18, 1.0)      # S-curve, decel longer than accel
ease_out = bez(0.16, 1.0, 0.3, 1.0)      # entries
ease_in = bez(0.7, 0.0, 0.84, 0.0)       # exits


def glide(t, tau=0.42):
    return 1 - math.exp(-max(t, 0) / tau)


def spring(t, w=14.0, z=0.55):
    if t <= 0:
        return 0.0
    wd = w * math.sqrt(1 - z * z)
    return 1 - math.exp(-z * w * t) * (math.cos(wd * t) + z * w / wd * math.sin(wd * t))


def prog(t, a, d):
    return clamp((t - a) / d)


# ---- type -------------------------------------------------------------------------------------
@lru_cache(None)
def font(kind, size):
    if kind.startswith("pop"):
        name = {"popb": "Bold", "popx": "Black", "popm": "Medium", "pops": "SemiBold"}[kind]
        return ImageFont.truetype(os.path.join(POP, f"Poppins-{name}.ttf"), size)
    files = {"xb": "InterDisplay-ExtraBold.otf", "b": "InterDisplay-Bold.otf", "sb": "InterDisplay-SemiBold.otf",
             "md": "InterDisplay-Medium.otf", "mono": "JetBrainsMono-normal-500.woff2"}
    return ImageFont.truetype(os.path.join(FONTS, files[kind]), size)


@lru_cache(None)
def word(s, kind, size, color, track=0.0):
    f = font(kind, size)
    asc, desc = f.getmetrics()
    ws = [f.getlength(c) for c in s]
    w = int(sum(ws) + track * size * max(len(s) - 1, 0)) + 16
    im = Image.new("RGBA", (w, asc + desc + 8), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    x = 4
    for c, cw in zip(s, ws):
        d.text((x, 4), c, font=f, fill=tuple(color) + (255,))
        x += cw + track * size
    bb = im.getbbox() or (0, 0, 1, 1)
    return im.crop((bb[0], 0, bb[2], im.height))


@lru_cache(None)
def key_word(s, size, col):
    """Highlighted word: heavy condensed caps (Anton), vertical gradient into the accent colour, accent glow."""
    f = ImageFont.truetype(os.path.join(POP, "Anton-Regular.ttf"), int(size * 1.12))
    s = s.upper()
    asc, desc = f.getmetrics()
    w = int(f.getlength(s)) + 16; h = asc + desc + 8
    m = Image.new("L", (w, h), 0); ImageDraw.Draw(m).text((8, 4), s, font=f, fill=255)
    hi = tuple(int(c + (255 - c) * 0.72) for c in col)
    g = np.linspace(0, 1, h)[:, None, None] ** 1.3
    grad = (np.array(hi, np.float32) * (1 - g) + np.array(col, np.float32) * g).repeat(w, 1)
    fill = Image.fromarray(np.dstack([grad, np.asarray(m, np.float32)]).astype(np.uint8), "RGBA")
    pad = 40
    out = Image.new("RGBA", (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
    solid = Image.new("RGBA", (w, h), col + (0,)); solid.putalpha(m)
    for r, a in ((18, 0.85), (6, 0.7)):
        gl = Image.new("RGBA", out.size, (0, 0, 0, 0)); gl.alpha_composite(solid, (pad, pad))
        gl = gl.filter(ImageFilter.GaussianBlur(r)); ga = np.asarray(gl).astype(np.float32); ga[..., 3] *= a
        out.alpha_composite(Image.fromarray(ga.astype(np.uint8)))
    out.alpha_composite(fill, (pad, pad))
    return out, pad, asc


@lru_cache(None)
def char_img(c, kind, size, color):
    """One letter at its true advance (no bbox crop), so per-letter layout keeps the font's spacing."""
    f = font(kind, size); asc, desc = f.getmetrics()
    im = Image.new("RGBA", (int(f.getlength(c)) + 12, asc + desc + 8), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((4, 4), c, font=f, fill=tuple(color) + (255,))
    return im


def expo(t):
    t = clamp(t)
    return 1.0 if t >= 1 else 1 - 2 ** (-10 * t)


def place(base, im, x, y, alpha=1.0, scale=1.0, blur=0.0, rot=0.0, anchor="lt", hblur=0):
    if alpha <= 0.004 or scale <= 0.005:
        return
    if rot:
        im = im.rotate(rot, resample=Image.BICUBIC, expand=True)
    if abs(scale - 1) > 1e-3:
        im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.BICUBIC)
    if blur > 0.4 or hblur > 1:
        p = int(max(blur * 2.5, hblur / 2)) + 2
        im2 = Image.new("RGBA", (im.width + 2 * p, im.height + 2 * p), (0, 0, 0, 0)); im2.alpha_composite(im, (p, p))
        im = im2
        if blur > 0.4:
            im = im.filter(ImageFilter.GaussianBlur(blur))
        if hblur > 1:
            a = np.asarray(im).astype(np.float32); im = Image.fromarray(cv2.blur(a, (int(hblur) | 1, 1)).astype(np.uint8))
        x -= p; y -= p
    if alpha < 0.999:
        a = np.asarray(im).astype(np.float32); a[..., 3] *= alpha; im = Image.fromarray(a.astype(np.uint8))
    if anchor == "c":
        x, y = x - im.width / 2, y - im.height / 2
    elif anchor == "ct":
        x = x - im.width / 2
    elif anchor == "lc":
        y = y - im.height / 2
    base.alpha_composite(im, (int(round(x)), int(round(y))))


def shadowed(im, r=24, a=0.22, oy=18):
    p = r * 2
    o = Image.new("RGBA", (im.width + 2 * p, im.height + 2 * p), (0, 0, 0, 0))
    sh = Image.new("L", o.size, 0); sh.paste(im.getchannel("A"), (p, p + oy))
    s = Image.new("RGBA", o.size, (20, 24, 40, 0)); s.putalpha(sh.filter(ImageFilter.GaussianBlur(r)).point(lambda v: int(v * a)))
    o.alpha_composite(s); o.alpha_composite(im, (p, p))
    return o


def rmask(w, h, r, ss=3):
    m = Image.new("L", (w * ss, h * ss), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, w * ss - 1, h * ss - 1), r * ss, fill=255)
    return m.resize((w, h), Image.LANCZOS)


# ---- our drawings ----------------------------------------------------------------------------
PHOTOS = None   # folder of openly licensed pizza photo cutouts (pepperoni.png, veggie.png, pepperoni2.png)
PHOTO_MAP = {"pepperoni": ("pepperoni2", 0), "veggie": ("veggie", 0), "bbq": ("pepperoni", 40),
             "hawaiian": ("pepperoni2", 130), "margarita": ("pepperoni", 200)}


@lru_cache(None)
def pizza(kind="pepperoni", size=560, seed=3):
    if PHOTOS and kind in PHOTO_MAP:
        name, rot = PHOTO_MAP[kind]
        rot = (rot + seed * 37) % 360
        p = os.path.join(PHOTOS, name + ".png")
        if os.path.exists(p):
            im = Image.open(p).convert("RGBA").rotate(rot, resample=Image.BICUBIC).resize((size, size), Image.LANCZOS)
            return shadowed(im, 30, 0.30, 24)
    return pizza_drawn(kind, size, seed)


@lru_cache(None)
def pizza_drawn(kind="pepperoni", size=560, seed=3):
    """Top-down vector pizza with lighting, drawn at 2x."""
    S = 2
    R = size * S // 2
    im = Image.new("RGBA", (2 * R, 2 * R), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    rng = np.random.default_rng(seed + hash(kind) % 97)
    d.ellipse((0, 0, 2 * R - 1, 2 * R - 1), fill=(196, 128, 58, 255))
    d.ellipse((R * .04, R * .04, 2 * R - R * .04, 2 * R - R * .04), fill=(222, 160, 82, 255))
    sauce = {"bbq": (110, 40, 22), "margarita": (196, 46, 30)}.get(kind, (184, 44, 26))
    d.ellipse((R * .13, R * .13, 2 * R - R * .13, 2 * R - R * .13), fill=sauce + (255,))
    # melted cheese blobs
    cheese = (250, 214, 120)
    for _ in range(90):
        a, r = rng.uniform(0, 2 * math.pi), R * .8 * math.sqrt(rng.uniform(0, 1))
        rr = R * rng.uniform(.07, .16)
        x, y = R + r * math.cos(a), R + r * math.sin(a)
        d.ellipse((x - rr, y - rr * .85, x + rr, y + rr * .85), fill=cheese + (int(rng.uniform(170, 240)),))
    tops = {
        "pepperoni": [((176, 34, 30), .12, 16, "disc")],
        "bbq": [((120, 58, 30), .07, 20, "chunk"), ((140, 40, 120), .05, 14, "ring")],
        "hawaiian": [((250, 222, 90), .07, 18, "chunk"), ((236, 150, 150), .08, 14, "chunk")],
        "margarita": [((250, 250, 240), .11, 9, "disc"), ((40, 130, 50), .06, 10, "leaf")],
        "veggie": [((40, 120, 40), .06, 16, "ring"), ((230, 70, 50), .05, 16, "chunk"), ((30, 30, 30), .03, 18, "ring")],
    }[kind]
    for col, sz, n, shape in tops:
        for _ in range(n):
            a, r = rng.uniform(0, 2 * math.pi), R * .72 * math.sqrt(rng.uniform(.05, 1))
            x, y = R + r * math.cos(a), R + r * math.sin(a)
            s_ = R * sz * rng.uniform(.85, 1.15)
            if shape == "disc":
                d.ellipse((x - s_, y - s_, x + s_, y + s_), fill=col + (255,))
                d.ellipse((x - s_ * .7, y - s_ * .7, x + s_ * .5, y + s_ * .5), fill=tuple(min(255, c + 22) for c in col) + (255,))
            elif shape == "ring":
                d.ellipse((x - s_, y - s_, x + s_, y + s_), outline=col + (255,), width=int(s_ * .35))
            elif shape == "leaf":
                d.ellipse((x - s_, y - s_ * .5, x + s_, y + s_ * .5), fill=col + (255,))
            else:
                ang = rng.uniform(0, 180)
                d.polygon([(x + s_ * math.cos(math.radians(ang + k * 90)), y + s_ * math.sin(math.radians(ang + k * 90)) * .8)
                           for k in range(4)], fill=col + (255,))
    # lighting: soft top-left highlight, rim shade
    yy, xx = np.mgrid[0:2 * R, 0:2 * R].astype(np.float32)
    dist = np.sqrt((xx - R) ** 2 + (yy - R) ** 2) / R
    hl = np.exp(-(((xx - R * .7) ** 2 + (yy - R * .6) ** 2) / (2 * (R * .5) ** 2))) * 0.18
    sh = np.clip((dist - .75) / .25, 0, 1) * 0.25
    a = np.asarray(im).astype(np.float32)
    a[..., :3] = np.clip(a[..., :3] * (1 - sh[..., None]) + 255 * hl[..., None], 0, 255)
    im = Image.fromarray(a.astype(np.uint8))
    return shadowed(im.resize((size, size), Image.LANCZOS), 30, 0.28, 24)


@lru_cache(None)
def logo_tile(h=220):
    """Our drawing of a two-colour domino tile mark."""
    S = 3
    w = int(h * 0.62)
    im = Image.new("RGBA", (w * S, h * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    r = int(w * S * .14)
    d.rounded_rectangle((0, 0, w * S - 1, h * S // 2 - 2), r, fill=BLUE + (255,))
    d.rounded_rectangle((0, h * S // 2 + 2, w * S - 1, h * S - 1), r, fill=RED + (255,))
    pr = w * S * .13
    for cx, cy in ((.5, .25), (.28, .68), (.72, .82)):
        d.ellipse((w * S * cx - pr, h * S * cy - pr, w * S * cx + pr, h * S * cy + pr), fill=WHITE + (255,))
    im = im.resize((w, h), Image.LANCZOS)
    return im.rotate(-30, resample=Image.BICUBIC, expand=True)


@lru_cache(None)
def website_card(w=1280, h=760):
    """Our own mock of a pizza-order site."""
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    body = Image.new("RGBA", (w, h), (250, 250, 250, 255)); body.putalpha(rmask(w, h, 28))
    im.alpha_composite(body)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w, 96), 28, fill=BLUE + (255,)); d.rectangle((0, 50, w, 96), fill=BLUE + (255,))
    lg = logo_tile(70); im.alpha_composite(lg, (24, 12))
    for k, s in enumerate(("Menu", "Deals", "Stores", "Track order")):
        t = word(s, "sb", 26, WHITE); im.alpha_composite(t, (w - 640 + k * 150, 32))
    d.rounded_rectangle((36, 130, w - 36, h - 36), 22, fill=(0, 90, 170, 255))
    im.alpha_composite(word("THE BIG", "popx", 74, WHITE), (80, 190))
    im.alpha_composite(word("WEEKEND DEAL", "popx", 74, (255, 214, 64)), (80, 280))
    im.alpha_composite(word("2 large pizzas + sides", "sb", 34, WHITE), (84, 392))
    d.rounded_rectangle((84, 470, 330, 540), 35, fill=RED + (255,))
    im.alpha_composite(word("Order now", "b", 30, WHITE), (118, 488))
    d.rounded_rectangle((w - 240, 160, w - 70, 230), 14, fill=RED + (255,))
    im.alpha_composite(word("NEW", "popx", 38, WHITE), (w - 200, 170))
    im.alpha_composite(pizza("pepperoni", 470, 5), (w - 620, 230))
    return shadowed(im, 36, 0.25, 26)


MENU = [("bbq", "BBQ Chicken"), ("pepperoni", "Pepperoni"), ("hawaiian", "Hawaiian"), ("margarita", "Margarita"),
        ("veggie", "Veggie Supreme"), ("pepperoni", "Meat Feast"), ("bbq", "BBQ Steak"), ("margarita", "Cheese Lovers")]


@lru_cache(None)
def menu_card(kind, name, hi=False, w=330, h=400):
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    b = Image.new("RGBA", (w, h), (255, 255, 255, 255)); b.putalpha(rmask(w, h, 24)); im.alpha_composite(b)
    d = ImageDraw.Draw(im)
    if hi:
        d.rounded_rectangle((2, 2, w - 3, h - 3), 24, outline=RED + (255,), width=6)
    im.alpha_composite(pizza(kind, 230, 7), (w // 2 - 160, -6))
    t = word(name, "b", 30, INK); im.alpha_composite(t, ((w - t.width) // 2, 262))
    d.rounded_rectangle((44, 318, w - 44, 372), 27, fill=RED + (255,))
    t = word("ADD TO CART", "b", 22, WHITE); im.alpha_composite(t, ((w - t.width) // 2, 330))
    return shadowed(im, 22, 0.16, 14)


@lru_cache(None)
def cursor(s=56):
    S = 4
    im = Image.new("RGBA", (s * S, s * S), (0, 0, 0, 0))
    ImageDraw.Draw(im).polygon([(8 * S, 4 * S), (8 * S, 44 * S), (18 * S, 34 * S), (26 * S, 52 * S), (32 * S, 49 * S),
                                (25 * S, 32 * S), (40 * S, 32 * S)], fill=INK + (255,), outline=WHITE + (255,))
    return im.resize((s, s), Image.LANCZOS)


SIDES = [("Garlic Bread", (226, 176, 92)), ("BBQ Wings", (150, 70, 36)), ("Choco Lava Cake", (92, 50, 30)),
         ("Peri Peri Fries", (240, 190, 70))]


@lru_cache(None)
def side_row(name, col, w=560, h=96):
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    b = Image.new("RGBA", (w, h), (34, 40, 52, 255)); b.putalpha(rmask(w, h, 20)); im.alpha_composite(b)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((16, 14, 84, 82), 16, fill=col + (255,))
    d.ellipse((30, 28, 70, 68), fill=tuple(min(255, c + 30) for c in col) + (255,))
    im.alpha_composite(word(name, "sb", 32, WHITE), (108, 28))
    d.rounded_rectangle((w - 70, 30, w - 30, 66), 18, fill=RED + (255,))
    im.alpha_composite(word("+", "b", 30, WHITE), (w - 59, 30))
    return im


# ---- backgrounds ----------------------------------------------------------------------------
@lru_cache(None)
def bg_dark(cx=0.5, cy=0.95):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    g = np.exp(-(((xx - W * cx) / (W * .55)) ** 2 + ((yy - H * cy) / (H * .7)) ** 2))
    col = np.array(NAVY, np.float32) * (1 - g[..., None]) + np.array((10, 120, 190), np.float32) * g[..., None] * 0.9
    return Image.fromarray(col.clip(0, 255).astype(np.uint8)).convert("RGBA")


@lru_cache(None)
def bg_white():
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    g = np.exp(-(((xx - W * .5) / (W * .7)) ** 2 + ((yy - H * .5) / (H * .8)) ** 2))
    col = np.array((232, 236, 242), np.float32) * (1 - g[..., None]) + np.array(WHITE, np.float32) * g[..., None]
    return Image.fromarray(col.astype(np.uint8)).convert("RGBA")


@lru_cache(None)
def bg_sky():
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    g = np.clip((xx / W) * 0.7 + (yy / H) * 0.3, 0, 1)
    col = np.array((252, 252, 252), np.float32) * (1 - g[..., None]) + np.array((175, 220, 245), np.float32) * g[..., None]
    return Image.fromarray(col.astype(np.uint8)).convert("RGBA")


# ===========================================================================
class Ad:
    def __init__(self, work):
        self.work = work
        self.words = json.load(open(os.path.join(work, "words.json")))
        self.T = self.timeline()

    def wt(self, txt, nth=0, default=0.0):
        """Start time of the nth word matching txt (case-insensitive, punctuation stripped)."""
        n = 0
        for a, b, w in self.words:
            if w.lower().strip(".,!?'\"") .replace("’", "'") == txt:
                if n == nth:
                    return a
                n += 1
        return default

    def timeline(self):
        g = self.wt
        T = dict(
            q0=g("craving"), crave=g("crave"), dom=g("domino's"), world=g("world's"), view=g("view"),
            bbq=g("bbq"), pep=g("pepperoni"), haw=g("hawaiian"), mar=g("margarita"), tasty=g("tasty"),
            sides=g("with", 1, 14.7), sat=g("satisfaction"), you=g("you", 0, 17.6), without=g("without"),
            end=self.words[-1][1])
        T["c1"] = T["crave"] - 0.2      # cut: dark question -> "Crave no more"
        T["c2"] = T["dom"] + 1.1         # -> white logo page
        T["c3"] = T["view"] + 1.1        # -> website card
        T["c4"] = T["bbq"] - 0.15        # -> menu grid
        T["c5"] = T["tasty"] - 0.05      # -> black "tasty toppings"
        T["c6"] = T["sides"] + 0.55      # -> sides list
        T["c7"] = T["sat"] - 0.05        # -> white end
        T["len"] = T["end"] + 0.9
        return T

    def words_between(self, a, b):
        return [(s, w) for s, e, w in self.words if a - 1e-3 <= s < b - 1e-3]

    # typed line: each word enters with blur + slide + fade (measured 7 frames)
    def line(self, base, t, words, x, y, kind, size, color, keys=(), keycol=RED, center=False, dur=0.24):
        if center and words:   # a centred line never runs past a 120 px margin: shrink the type to fit
            f = font(kind, size)
            est = sum(f.getlength(w) for _, w in words) + size * 0.26 * (len(words) - 1) + 16 * len(words)
            if est > W - 240:
                size = max(40, int(size * (W - 240) / est))
        f = font(kind, size)
        items = []
        for s, w in words:
            if w.lower().strip(".,!?") in keys:
                im, pad, ka = key_word(w.strip(".,!?"), size, keycol)
                items.append((s, w, (im, ka), pad, im.width - 2 * pad - 16))
            else:
                items.append((s, w, None, 0, int(sum(f.getlength(c) - size * 0.012 for c in w))))
        sp = size * 0.26
        total = sum(it[4] for it in items) + sp * (len(items) - 1)
        if center:
            x = x - total / 2
        h0 = sum(f.getmetrics()) + 8
        for s, w, im, pad, wd in items:
            if im is not None:      # key word: whole word lands with a blur-focus scale-in
                p = expo((t - s + 0.02) / 0.42)
                im, ka = im
                if p > 0:   # baseline-aligned with the regular words
                    top = y + f.getmetrics()[0] - ka - pad
                    place(base, im, x - 8 + wd / 2 + 8, top + im.height / 2 - (1 - p) * 10, alpha=clamp(p * 1.6), scale=1.25 - 0.25 * p,
                          blur=(1 - p) * 9, anchor="c")
            else:                   # other words: letters rise in one by one
                cx = x
                for j, ch in enumerate(w):
                    p = expo((t - s + 0.03 - j * 0.022) / 0.34)
                    if p > 0 and ch.strip():
                        place(base, char_img(ch, kind, size, color), cx - 4, y + (1 - p) * 16, alpha=clamp(p * 1.5), blur=(1 - p) * 7)
                    cx += f.getlength(ch) - size * 0.012
            x += wd + sp
        return total

    # ---- scenes ------------------------------------------------------------------------------
    def s_question(self, t):
        T = self.T
        im = bg_dark().copy()
        k = 1 + 0.04 * ease_io(prog(t, 0, T["c1"]))
        ws = self.words_between(T["q0"], T["crave"])
        out = ease_in(prog(t, T["c1"] - 0.35, 0.35))
        lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        self.line(lay, t, ws, W / 2, 470, "sb", 92, WHITE, keys=("buds?", "buds"), keycol=(120, 200, 255), center=True)
        place(im, lay, W / 2, H / 2, scale=k * (1 - 0.35 * out), alpha=1 - out, blur=out * 6, anchor="c")
        return im

    def s_crave(self, t):
        T = self.T
        im = bg_dark(0.5, 0.5).copy()
        a = T["c1"]
        # a slice swings in on a pendulum spring
        em = self.emoji_img()
        sw = spring(t - a, 9, 0.38)
        place(im, em, W / 2, 470, rot=(1 - sw) * 40, scale=(0.7 + 0.3 * clamp(sw, 0, 1.1)) * (1.08 - 0.08 * ease_io(prog(t, a, 1.2))),
              alpha=clamp(sw * 2) * 0.62, blur=1.2, anchor="c")
        ws = self.words_between(T["crave"], T["dom"])
        self.line(im, t, ws, W / 2, 790, "xb", 96, WHITE, center=True)
        return im

    @lru_cache(None)
    def emoji_img(self):
        f = ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf", 109)
        im = Image.new("RGBA", (160, 160), (0, 0, 0, 0))
        ImageDraw.Draw(im).text((8, 8), "\U0001F924", font=f, embedded_color=True)
        im = im.crop(im.getbbox())
        return im.resize((im.width * 6, im.height * 6), Image.LANCZOS)

    @lru_cache(None)
    def slice_img(self):
        p = pizza("pepperoni", 620, 9)
        m = Image.new("L", p.size, 0)
        c = p.width / 2
        ImageDraw.Draw(m).pieslice((0, 0, p.width, p.height), -115, -65, fill=255)
        s = Image.new("RGBA", p.size, (0, 0, 0, 0)); s.paste(p, (0, 0), m)
        return s.crop(s.getbbox())

    def s_logo(self, t):
        T = self.T
        im = bg_white().copy()
        a = T["c2"]
        # tile pops, wordmark letters track in, then a glitch split reveals two pizzas
        p = spring(t - a, 13, 0.5)
        tile = logo_tile(200)
        split = ease_io(prog(t, T["world"] - 0.55, 0.7))
        place(im, tile, W / 2 - 300 - split * 300, H / 2, scale=max(p, 0.01) * (1 - split * 0.6), alpha=1 - split, anchor="c")
        x = W / 2 - 150
        for k, ch in enumerate("DOMINO'S"):
            q = ease_out(prog(t, a + 0.15 + k * 0.04, 0.4))
            li = word(ch, "popx", 96, BLUE)
            if q > 0:
                place(im, li, x + (1 - q) * 60 + split * 400, H / 2 - 70, alpha=q * (1 - split), blur=(1 - q) * 8,
                      hblur=split * 60)
            x += li.width + 10
        q = ease_out(prog(t, a + 0.55, 0.45))
        place(im, word("P I Z Z A", "popb", 44, RED), W / 2 - 146 + split * 400, H / 2 + 40, alpha=q * (1 - split))
        if t >= T["world"] - 0.55:
            # two pizzas fly in from the split and part
            f = ease_io(prog(t, T["world"] - 0.4, 0.75))
            ang = (t - T["world"]) * 40
            place(im, pizza("pepperoni", 520, 1), W / 2 - 330 * f - 40, H / 2, rot=ang, scale=0.4 + 0.6 * f, alpha=f, anchor="c")
            place(im, pizza("veggie", 520, 2), W / 2 + 330 * f + 40, H / 2, rot=-ang, scale=0.4 + 0.6 * f, alpha=f, anchor="c")
            # search bar types the line on top
            sb = ease_out(prog(t, T["world"] + 0.1, 0.5))
            if sb > 0:
                bw = int(1100 * sb)
                bar = Image.new("RGBA", (max(bw, 2), 110), (0, 0, 0, 0))
                ImageDraw.Draw(bar).rounded_rectangle((0, 0, max(bw, 2) - 1, 109), 55, fill=(255, 255, 255, 238))
                bar = shadowed(bar, 22, 0.2, 10)
                place(im, bar, W / 2, H / 2, anchor="c")
                txt = " ".join(w for s, w in self.words_between(T["world"], T["view"]) if t >= s)
                ti = word(txt or " ", "sb", 46, INK)
                if ti.width > 960:
                    ti = ti.crop((ti.width - 960, 0, ti.width, ti.height))
                place(im, ti, W / 2 - 500, H / 2, alpha=sb, anchor="lc")
                ImageDraw.Draw(im).ellipse((W / 2 + 470, H / 2 - 22, W / 2 + 514, H / 2 + 22), outline=RED + (255,), width=6)
        return im

    def s_site(self, t):
        T = self.T
        im = bg_sky().copy()
        a = T["c3"]
        up = ease_io(prog(t, a, 0.6))
        push = ease_io(prog(t, a + 0.95, 0.75))
        pull = ease_io(prog(t, T["c4"] - 0.7, 0.6))
        k = (0.55 + 0.45 * up) * (1 + 0.55 * push) * (1 - 0.4 * pull)
        place(im, website_card(), W / 2 - 300 * push * (1 - pull), H / 2 + (1 - up) * 700 + 180 * push * (1 - pull),
              scale=k, anchor="c")
        return im

    def s_menu(self, t):
        T = self.T
        im = bg_sky().copy()
        a = T["c4"]
        keys = [(T["bbq"], 0), (T["pep"], 1), (T["haw"], 2), (T["mar"], 3)]
        hi = max([i for s, i in keys if t >= s] or [-1])
        # whip pan: the grid slides along the row as each flavour is called
        pan_target = [0, 0, -150, -300][hi] if hi >= 0 else 0
        prev_target = [0, 0, -150, -300][hi - 1] if hi > 0 else 0
        st = keys[hi][0] if hi >= 0 else a
        q = ease_io(prog(t, st, 0.35))
        pan = prev_target + (pan_target - prev_target) * q
        speed = abs(pan_target - prev_target) * (1 - abs(2 * q - 1)) / 0.35 / FPS
        for k, (kind, name) in enumerate(MENU):
            r, c = divmod(k, 4)
            e = ease_out(prog(t, a + 0.06 * k, 0.5))
            card = menu_card(kind, name, hi == k)
            x = 390 + c * 380 + pan
            y = 300 + r * 430 + (1 - e) * 120
            place(im, card, x, y, alpha=e, hblur=speed * 1.6, anchor="c")
        # cursor clicks the last called pizza
        if t >= T["mar"] + 0.15:
            cq = ease_io(prog(t, T["mar"] + 0.15, 0.4))
            cx, cy = 390 + 3 * 380 + pan + 60, 300 + 150
            place(im, cursor(), cx + (1 - cq) * 260, cy + (1 - cq) * 180, scale=1 - 0.15 * clamp((t - T["mar"] - 0.6) / 0.1) *
                  (1 - clamp((t - T["mar"] - 0.75) / 0.1)))
        return im

    def s_tasty(self, t):
        T = self.T
        im = Image.new("RGBA", (W, H), (5, 8, 14, 255))
        g = bg_dark(0.85, 1.1)
        place(im, g, 0, 0, alpha=ease_io(prog(t, T["c5"], 1.2)) * 0.8)
        ws = self.words_between(T["tasty"], T["sides"])
        k = 1 - 0.18 * glide(t - T["c5"], 1.2)          # slow pull back while it speaks
        lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        self.line(lay, t, ws, W / 2, 470, "xb", 100, WHITE, keys=("toppings", "right", "right."), center=True)
        place(im, lay, W / 2, H / 2, scale=k, anchor="c")
        return im

    def s_sides(self, t):
        T = self.T
        im = bg_dark(0.3, 0.2).copy()
        a = T["c6"]
        panel_w, panel_h = 640, 560
        p = Image.new("RGBA", (panel_w, panel_h), (0, 0, 0, 0))
        b = Image.new("RGBA", (panel_w, panel_h), (20, 24, 32, 240)); b.putalpha(rmask(panel_w, panel_h, 30)); p.alpha_composite(b)
        p.alpha_composite(word("SIDES", "popx", 40, WHITE), (40, 34))
        sc = glide(t - a - 0.2, 0.5) * 70
        for k, (n, col) in enumerate(SIDES):
            e = ease_out(prog(t, a + 0.12 + k * 0.1, 0.45))
            if e > 0:
                place(p, side_row(n, col), 40 + (1 - e) * 60, 110 + k * 108 - sc + 70, alpha=e)
        up = ease_io(prog(t, a, 0.55))
        place(im, shadowed(p, 30, 0.4), W / 2, H / 2 + (1 - up) * 500, anchor="c", hblur=0, blur=(1 - up) * 4)
        lay_words = self.words_between(T["sides"], T["sat"])
        self.line(im, t, lay_words, 140, 120, "sb", 56, WHITE, keys=("sides",), keycol=(120, 200, 255))
        return im

    def s_end(self, t):
        T = self.T
        im = bg_white().copy()
        a = T["c7"]
        if t < T["you"]:
            ws = self.words_between(T["sat"], T["you"])
            self.line(im, t, ws, W / 2, 470, "xb", 96, INK, keys=("assured.", "assured"), center=True)
            return im
        ws = [(s, w) for s, w in self.words_between(T["you"], T["end"] + 1)]
        before = [x for x in ws if x[0] < T["without"]]
        after = [x for x in ws if x[0] >= T["without"]]
        squash = ease_in(prog(t, T["end"] - 0.05, 0.35))
        y = 480
        lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        wb = self.line(lay, t, before[:3], 0, 0, "xb", 84, INK)
        tw = wb + 260 + 400
        x0 = W / 2 - tw / 2
        lay2 = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        self.line(lay2, t, before[:3], x0, y, "xb", 84, INK)
        sp = spring(t - (before[3][0] if len(before) > 3 else T["without"] - 0.4), 12, 0.45)
        place(lay2, logo_tile(170), x0 + wb + 130, y + 50, rot=(1 - clamp(sp, 0, 1.2)) * 220, scale=max(sp, 0.01), anchor="c")
        self.line(lay2, t, after, x0 + wb + 260, y, "md", 64, (90, 96, 110))
        place(im, lay2, W / 2, H / 2, scale=1.0, anchor="c")
        if squash > 0:
            arr = np.asarray(im).astype(np.float32)
            hh = max(4, int(H * (1 - squash * 0.985)))
            mid = cv2.resize(arr[H // 2 - 200:H // 2 + 200], (W, max(2, int(400 * (1 - squash * 0.98)))))
            im = bg_white().copy()
            b2 = Image.fromarray(cv2.blur(mid, (int(1 + 80 * squash) | 1, 1)).astype(np.uint8))
            im.alpha_composite(b2, (0, H // 2 - b2.height // 2))
        return im

    def s_card(self, t):
        T = self.T
        im = Image.new("RGBA", (W, H), INK + (255,))
        p = ease_out(prog(t, T["end"] + 0.3, 0.45))
        wm = Image.open(os.path.join(ROOT, "brand", "logos", "ave-wordmark-paper.png")).convert("RGBA")
        wm = wm.resize((int(wm.width * 90 / wm.height), 90), Image.LANCZOS)
        place(im, wm, W / 2, H / 2 - 30, alpha=p, scale=0.92 + 0.08 * p, anchor="c")
        place(im, word("SPEC AD  ·  NOT AFFILIATED WITH DOMINO'S", "mono", 22, (138, 135, 127), 0.1), W / 2, H / 2 + 60,
              alpha=p, anchor="ct")
        return im

    # ---- frame ---------------------------------------------------------------------------------
    def frame(self, fi):
        t = fi / FPS
        T = self.T
        cuts = [(0, self.s_question), (T["c1"], self.s_crave), (T["c2"], self.s_logo), (T["c3"], self.s_site),
                (T["c4"], self.s_menu), (T["c5"], self.s_tasty), (T["c6"], self.s_sides), (T["c7"], self.s_end),
                (T["end"] + 0.3, self.s_card)]
        k = max(i for i, (a, _) in enumerate(cuts) if t >= a)
        im = cuts[k][1](t)
        a = np.asarray(im.convert("RGB")).astype(np.float32)
        # measured whip transition: ~4 frames, heavy horizontal blur + push, at each cut
        for i, (c, _) in enumerate(cuts[1:-1], 1):
            d = t - c
            if -0.1 <= d < 0.13:
                kk = 1 - abs(d) / (0.1 if d < 0 else 0.13)
                a = np.roll(cv2.blur(a, (int(1 + 160 * kk) | 1, 1)), int(W * 0.18 * kk * (-1 if d < 0 else 1)), axis=1)
        rng = np.random.default_rng(int(round(fi * 8)))
        a = a + rng.standard_normal(a.shape[:2]).astype(np.float32)[..., None] * 2.2
        return np.clip(a, 0, 255).astype(np.uint8)


SR = 48000


def build_audio(work, out, voice=None, music=None, start=0.0):
    import soundfile as sf
    sys.path.insert(0, os.path.join(ROOT, "before-after-reel"))
    import build as v1
    ad = Ad(work)
    n = int((ad.T["len"]) * SR)
    mix = np.zeros((n, 2), np.float32)
    if voice:
        raw = subprocess.run(f'ffmpeg -v error -i "{voice}" -ac 1 -ar {SR} -f f32le -', shell=True, check=True,
                             capture_output=True).stdout
        v = np.frombuffer(raw, np.float32)[:n]
        v = v / (np.abs(v).max() + 1e-9) * 0.75
        mix[:len(v)] += v[:, None]
    else:
        v = np.zeros(n, np.float32)
    if music:
        raw = subprocess.run(f'ffmpeg -v error -ss {start} -i "{music}" -t {n / SR + 1} -ac 2 -ar {SR} -f f32le -', shell=True,
                             check=True, capture_output=True).stdout
        mu = np.frombuffer(raw, np.float32).reshape(-1, 2)[:n].copy()
        tt = np.arange(len(mu)) / SR
        mu *= np.clip((n / SR - tt) / 1.2, 0, 1)[:, None]
        mu = mu / (np.sqrt(np.mean(mu ** 2)) + 1e-9) * (np.sqrt(np.mean(v ** 2)) * 0.3 if voice else 0.08)
        mix[:len(mu)] += mu
    rng = np.random.default_rng(1)
    T = ad.T
    for t0, kind in ([(T[k], "whoosh") for k in ("c1", "c2", "c3", "c4", "c5", "c6", "c7")]
                     + [(T[k], "thock") for k in ("bbq", "pep", "haw", "mar")]
                     + [(T["c2"] + 0.05, "flash"), (T["mar"] + 0.62, "bloop"), (T["end"] - 0.05, "whoosh"), (T["end"] + 0.3, "ding")]):
        x, pre = v1.make_sfx(kind, rng)
        s = int((t0 - pre) * SR)
        s0 = max(s, 0); x = x[s0 - s:]
        e = min(n, s0 + len(x)); mix[s0:e] += (x[:e - s0] * 0.14)[:, None]
    sf.write(out, mix, SR)
    v1.loudnorm(out, out.replace(".wav", "_m.wav"))
    return out.replace(".wav", "_m.wav")


A = None


def _init(work):
    global A, POP, PHOTOS
    POP = os.path.join(work, "fonts")
    PHOTOS = os.path.join(work, "pizza")
    A = Ad(work)


SUB = 4   # sub-frames per output frame, spread over a 180-degree shutter (motion blur)


def _frame(fi):
    acc = sum(A.frame(max(0.0, fi - k * 0.5 / SUB)).astype(np.float32) for k in range(SUB))
    return (acc / SUB).round().astype(np.uint8).tobytes()


def render(work, voice=None, music=None, start=0.0, only=None):
    from multiprocessing import Pool
    if only is not None:
        _init(work)
        for fi in only:
            Image.fromarray(A.frame(fi)).save(os.path.join(work, f"d_{fi:04d}.png"))
        return
    _init(work)
    n = int(A.T["len"] * FPS)
    vid = os.path.join(work, "video.mp4")
    p = subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r {FPS} -i - -c:v libx264 -preset slow '
                         f'-crf 16 -pix_fmt yuv420p "{vid}"', shell=True, stdin=subprocess.PIPE)
    with Pool(3, initializer=_init, initargs=(work,)) as pool:
        for buf in pool.imap(_frame, range(n), chunksize=4):
            p.stdin.write(buf)
    p.stdin.close(); p.wait()
    aud = build_audio(work, os.path.join(work, "mix.wav"), voice, music, start)
    out = os.path.join(work, "AVE_Dominos_Spec.mp4")
    subprocess.run(f'ffmpeg -v error -y -i "{vid}" -i "{aud}" -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart "{out}"',
                   shell=True, check=True)
    print(out)


if __name__ == "__main__":
    cmd, work = sys.argv[1:3]
    if cmd == "render":
        a = sys.argv[3:]
        render(work, a[0] if a and a[0] != "-" else None, a[1] if len(a) > 1 else None, float(a[2]) if len(a) > 2 else 0.0)
    elif cmd == "stills":
        render(work, only=[int(round(float(x) * FPS)) for x in sys.argv[3:]])
