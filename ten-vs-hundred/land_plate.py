# Re-cuts plates/land/ from the reference so the crop follows the landscape card's measured top edge.
import sys, os
from PIL import Image
REF = sys.argv[1] if len(sys.argv) > 1 else '../.reanimate/clip/ref/all/f%03d.png'
KEYS = [(349, 580), (419, 580), (421, 557), (423, 520), (425, 502), (427, 495), (429, 494), (431, 496), (435, 499), (445, 497),
        (451, 490), (453, 474), (455, 452), (457, 441), (459, 436), (461, 434), (466, 436)]
def K(n):
    if n <= KEYS[0][0]: return KEYS[0][1]
    for (a, va), (b, vb) in zip(KEYS, KEYS[1:]):
        if n <= b: return va + (vb - va) * (n - a) / (b - a)
    return KEYS[-1][1]
os.makedirs('plates/land', exist_ok=True)
for n in range(567):
    y = round(K(min(max(n, 349), 475)))
    Image.open(REF % (min(max(n, 349), 475) + 1)).convert('RGB').crop((278, y, 601, y + 152)).save(f'plates/land/{n:04d}.jpg', quality=92)
