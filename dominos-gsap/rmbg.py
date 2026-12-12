# Background removal (rembg, isnet-general-use) + tight circular trim -> plates/cut_<name>.png (800 px)
import sys, numpy as np, cv2
from PIL import Image
from rembg import remove, new_session
sess = new_session('isnet-general-use')
for src, name in zip(sys.argv[1::2], sys.argv[2::2]):
    im = Image.open(src).convert('RGB'); im.thumbnail((1600, 1600))
    a = np.asarray(remove(im, session=sess)).copy()
    alpha = a[..., 3]
    # keep the pizza: crust/topping colours only (drops wooden boards, boxes, cups the model kept)
    hsv = cv2.cvtColor(a[..., :3], cv2.COLOR_RGB2HSV)
    food = ((hsv[..., 1] > 35) | (hsv[..., 2] > 170)) & (alpha > 128)
    m = cv2.morphologyEx(food.astype(np.uint8) * 255, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    c = max(cs, key=cv2.contourArea)
    (cx, cy), (w, h), ang = cv2.fitEllipse(c)
    S = 800; r = S / 2 - 4
    M = cv2.getRotationMatrix2D((cx, cy), ang, 1.0)
    rot = cv2.warpAffine(a, M, (a.shape[1], a.shape[0]), flags=cv2.INTER_CUBIC)
    sx, sy = 2 * r / w, 2 * r / h
    A = np.array([[sx, 0, S / 2 - sx * cx], [0, sy, S / 2 - sy * cy]], np.float32)
    d = cv2.warpAffine(rot, A, (S, S), flags=cv2.INTER_CUBIC)
    circ = np.zeros((S * 4, S * 4), np.uint8); cv2.circle(circ, (S * 2, S * 2), int(r * 4 + 6), 255, -1, cv2.LINE_AA)
    circ = cv2.resize(circ, (S, S), interpolation=cv2.INTER_AREA)
    d[..., 3] = np.minimum(d[..., 3], circ)
    Image.fromarray(d).save(f'plates/cut_{name}.png'); print(name, 'ellipse', round(w), round(h))
