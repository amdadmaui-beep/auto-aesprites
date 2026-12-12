# Reference camera per scene as an exact similarity transform per frame (A_t = M_t . A_{t-1}), smoothed,
# exported to curves.js: CAM[scene] = {f0, s:[...], r:[...], x:[...], y:[...]}  (x,y in 1280x720 px).
import json, numpy as np
from scipy.signal import savgol_filter
C = json.load(open('cam.json'))
SC = {'s1': (0, 58), 's2': (58, 72), 's3': (72, 112), 's4a': (112, 130), 's4b': (130, 183), 's5': (183, 258), 's6': (258, 387), 's7': (387, 460), 's8': (460, 495), 's9': (495, 598)}
out = {}
for k, (a, b) in SC.items():
    A = np.eye(3); S, R, X, Y = [1.0], [0.0], [0.0], [0.0]
    for f in range(a + 1, b):
        c = C[f]; s = c['s'] if .55 < c['s'] < 1.8 else 1.0; r = np.radians(c['r'] if abs(c['r']) < 25 else 0)
        M = np.array([[s * np.cos(r), -s * np.sin(r), c['tx']], [s * np.sin(r), s * np.cos(r), c['ty']], [0, 0, 1]])
        A = M @ A
        S.append(float(np.hypot(A[0, 0], A[1, 0]))); R.append(float(np.degrees(np.arctan2(A[1, 0], A[0, 0])))); X.append(float(A[0, 2])); Y.append(float(A[1, 2]))
    def sm(v):
        v = np.array(v); n = len(v); w = min(n - (1 - n % 2), 7)
        return savgol_filter(v, w, 2).tolist() if w >= 5 else v.tolist()
    out[k] = {'f0': a, 's': [round(v, 4) for v in sm(S)], 'r': [round(v, 3) for v in sm(R)], 'x': [round(v, 1) for v in sm(X)], 'y': [round(v, 1) for v in sm(Y)]}
open('/home/user/auto-aesprites/dominos-gsap/curves.js', 'w').write('window.CAM=' + json.dumps(out) + ';')
for k, v in out.items(): print(k, 'frames', len(v['s']), 's', v['s'][0], '->', min(v['s']), max(v['s']), v['s'][-1], ' x end', v['x'][-1], ' y end', v['y'][-1])
