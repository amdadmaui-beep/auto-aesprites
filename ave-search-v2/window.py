# python3 window.py clip.mp4 START : motion + brightness of a partial render vs the reference, frame by frame
import sys, numpy as np, subprocess
def dec(p, ss=None, n=None):
    a = ['ffmpeg', '-v', 'error'] + ['-i', p] + ['-vf', 'scale=90:90:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']
    v = np.frombuffer(subprocess.run(a, capture_output=True).stdout, np.uint8).reshape(-1, 90, 90, 3).astype(np.float32); return v
o = dec(sys.argv[1]); s0 = int(sys.argv[2]); r = dec('../.reanimate/ref8/ref.mp4')[s0:s0 + len(o)]
L = lambda v: (v[..., 0] * .299 + v[..., 1] * .587 + v[..., 2] * .114).mean((1, 2)); D = lambda v: np.abs(np.diff(v, axis=0)).mean((1, 2, 3))
rb, ob, rd, od = L(r), L(o), D(r), D(o)
print(' '.join(f'{s0 + i + 1}:{rd[i]:.0f}/{od[i]:.0f}' for i in range(len(od))))
print(' '.join(f'{s0 + i}:{rb[i]:.0f}/{ob[i]:.0f}' for i in range(len(ob))))
print('ref peak', s0 + 1 + int(rd.argmax()), 'ours peak', s0 + 1 + int(od.argmax()))
