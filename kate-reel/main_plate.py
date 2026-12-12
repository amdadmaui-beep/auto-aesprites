# plates/main: 9:16 crop of the program per frame, inside each shot's picture area (some shots are letterboxed).
import subprocess, numpy as np
from PIL import Image, ImageEnhance
W, H = 1280, 720
raw = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', 'build/prog.mkv', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
n = 0
while True:
    buf = raw.stdout.read(W * H * 3)
    if len(buf) < W * H * 3: break
    f = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
    g = f.mean(2); rows = np.flatnonzero(g.mean(1) > 18); cols = np.flatnonzero(g.mean(0) > 18)
    y0, y1 = (rows[0], rows[-1] + 1) if len(rows) else (0, H); x0, x1 = (cols[0], cols[-1] + 1) if len(cols) else (0, W)
    if n < 30: y0, y1, x0, x1 = 134, 586, 216, 1064   # opening shot sits in a small window
    y0 += 4; y1 -= 4
    h = y1 - y0; w = int(h * 9 / 16); cx = (x0 + x1) // 2
    box = (max(x0, cx - w // 2), y0, max(x0, cx - w // 2) + w, y1)
    im = Image.fromarray(f).crop(box).resize((822, 1444), Image.LANCZOS)
    im = ImageEnhance.Color(ImageEnhance.Contrast(im).enhance(1.06)).enhance(1.1)
    im.save(f'plates/main/{n:04d}.jpg', quality=90); n += 1
print(n, 'main frames')
