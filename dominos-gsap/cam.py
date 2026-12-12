# Per-frame camera of the reference: similarity transform (scale, rotation, tx, ty) between consecutive frames
# from ORB features + RANSAC (falls back to ECC on low-feature frames). Writes cam.json [{f, s, r, tx, ty, inl}].
import cv2, numpy as np, json
cap = cv2.VideoCapture('ref.mp4'); fr = []
while True:
    ok, im = cap.read()
    if not ok: break
    fr.append(cv2.cvtColor(cv2.resize(im, (640, 360)), cv2.COLOR_BGR2GRAY))
orb = cv2.ORB_create(1500, fastThreshold=7)
out = [{'f': 0, 's': 1, 'r': 0, 'tx': 0, 'ty': 0, 'inl': 0}]
for i in range(1, len(fr)):
    a, b = fr[i - 1], fr[i]
    ka, da = orb.detectAndCompute(a, None); kb, db = orb.detectAndCompute(b, None)
    M, inl = None, 0
    if da is not None and db is not None and len(ka) > 20 and len(kb) > 20:
        m = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True).match(da, db)
        if len(m) > 15:
            pa = np.float32([ka[x.queryIdx].pt for x in m]); pb = np.float32([kb[x.trainIdx].pt for x in m])
            M, mask = cv2.estimateAffinePartial2D(pa, pb, method=cv2.RANSAC, ransacReprojThreshold=2.5)
            inl = int(mask.sum()) if mask is not None else 0
    if M is None or inl < 12:
        try:
            W = np.eye(2, 3, dtype=np.float32)
            _, W = cv2.findTransformECC(a, b, W, cv2.MOTION_AFFINE, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 60, 1e-4), None, 5)
            M, inl = W, -1
        except cv2.error:
            M = np.eye(2, 3)
    s = float(np.hypot(M[0, 0], M[1, 0])); r = float(np.degrees(np.arctan2(M[1, 0], M[0, 0])))
    out.append({'f': i, 's': round(s, 5), 'r': round(r, 3), 'tx': round(float(M[0, 2]) * 2, 2), 'ty': round(float(M[1, 2]) * 2, 2), 'inl': inl})
json.dump(out, open('cam.json', 'w'))
for o in out:
    if abs(o['s'] - 1) > .004 or abs(o['tx']) > 2 or abs(o['ty']) > 2: print(o['f'], round(o['f'] / 30, 2), o['s'], o['tx'], o['ty'], o['inl'])
