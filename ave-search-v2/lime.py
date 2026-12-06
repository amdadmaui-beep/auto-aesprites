# python3 lime.py video.mp4 : fraction of each frame that is lime (#c8ff2e, within a tolerance), per frame
import sys, numpy as np, subprocess
v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-vf', 'scale=180:180', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                                 capture_output=True).stdout, np.uint8).reshape(-1, 180, 180, 3).astype(np.int16)
lime = np.array([200, 255, 46]); d = np.abs(v - lime).sum(-1); frac = (d < 70).mean((1, 2))
bad = [(i, round(float(x) * 100, 1)) for i, x in enumerate(frac) if x > .10 and not (261 <= i <= 276)]
print('max lime % outside f261-276:', round(float(max([x for i, x in enumerate(frac) if not 261 <= i <= 276])) * 100, 1))
print('frames over 10% (outside the bar moment):', bad[:40], '...' if len(bad) > 40 else '')
