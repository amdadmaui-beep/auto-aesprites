"""Person mattes for the depth effect (captions passing behind the speaker).

usage: python make_masks.py FOOT_DIR MASK_DIR [--workers 3] [--size 360x640]
Writes MASK_DIR/00001.png … (white, alpha = person) at the footage resolution, using rembg u2net_human_seg
at --size for speed, lightly smoothed in time (3-frame median) so the edge does not flicker.
"""
import os, sys, argparse
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageFilter

ap = argparse.ArgumentParser()
ap.add_argument("foot"); ap.add_argument("out")
ap.add_argument("--workers", type=int, default=3); ap.add_argument("--size", default="360x640")
a = ap.parse_args()
SW, SH = map(int, a.size.split("x"))
os.makedirs(a.out, exist_ok=True)
files = sorted(f for f in os.listdir(a.foot) if f.endswith(".jpg"))
_s = None


def work(f):
    global _s
    from rembg import new_session, remove
    if _s is None:
        _s = new_session("u2net_human_seg")
    raw = os.path.join(a.out, f.replace(".jpg", ".raw.png"))
    if not os.path.exists(raw):
        im = Image.open(os.path.join(a.foot, f)).convert("RGB")
        m = remove(im.resize((SW, SH)), session=_s, only_mask=True)
        m.save(raw)
    return f


if __name__ == "__main__":
    with Pool(a.workers) as p:
        for i, _ in enumerate(p.imap(work, files, chunksize=8)):
            if i % 200 == 0:
                print(i, "/", len(files), flush=True)
    W, H = Image.open(os.path.join(a.foot, files[0])).size
    raws = [np.asarray(Image.open(os.path.join(a.out, f.replace(".jpg", ".raw.png")))) for f in files]
    for i, f in enumerate(files):
        stack = np.stack(raws[max(0, i - 1): i + 2])
        m = Image.fromarray(np.median(stack, axis=0).astype(np.uint8)).resize((W, H), Image.BILINEAR)
        m = m.filter(ImageFilter.GaussianBlur(1.5))
        # white with the matte as alpha, so the browser can use it directly as a CSS mask-image
        Image.merge("LA", (Image.new("L", m.size, 255), m)).save(os.path.join(a.out, f.replace(".jpg", ".png")))
    for f in files:
        os.remove(os.path.join(a.out, f.replace(".jpg", ".raw.png")))
    print("done", len(files), "masks ->", a.out)
