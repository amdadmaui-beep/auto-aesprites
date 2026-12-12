# Fits an ellipse to the pizza in an openly licensed photo and unwarps it to a round 800 px cutout.
import sys, cv2, numpy as np
src, out = sys.argv[1], sys.argv[2]
im = cv2.imread(src); hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
m = ((hsv[..., 0] < 28) | (hsv[..., 0] > 165)) & (hsv[..., 1] > 70) & (hsv[..., 2] > 90)
m = cv2.morphologyEx(m.astype(np.uint8) * 255, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((15, 15), np.uint8))
cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
c = max(cs, key=cv2.contourArea); (cx, cy), (w, h), ang = cv2.fitEllipse(c)
print('ellipse', round(cx), round(cy), round(w), round(h), round(ang))
S = 800; r = S / 2 - 6
# affine map: ellipse -> circle
M = cv2.getRotationMatrix2D((cx, cy), ang, 1.0)
rot = cv2.warpAffine(im, M, (im.shape[1], im.shape[0]), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
sx, sy = 2 * r / w, 2 * r / h
A = np.array([[sx, 0, S / 2 - sx * cx], [0, sy, S / 2 - sy * cy]], np.float32)
disc = cv2.warpAffine(rot, A, (S, S), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
mask = np.zeros((S * 4, S * 4), np.uint8); cv2.circle(mask, (S * 2, S * 2), int(r * 4), 255, -1, cv2.LINE_AA)
mask = cv2.resize(mask, (S, S), interpolation=cv2.INTER_AREA)
cv2.imwrite(out, np.dstack([disc, mask]))
