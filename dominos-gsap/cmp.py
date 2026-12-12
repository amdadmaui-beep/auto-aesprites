# python3 cmp.py <clone_png_dir> <out.png> t1 t2 ...  : reference | clone pairs at the given times (s)
import sys, subprocess
from PIL import Image, ImageDraw
d, out, ts = sys.argv[1], sys.argv[2], [float(x) for x in sys.argv[3:]]
W, H = 480, 270; S = Image.new('RGB', (W * 2 * 3, H * ((len(ts) + 2) // 3)), 'white')
for i, t in enumerate(ts):
    n = round(t * 30)
    r = Image.open(f'../.reanimate/dominos/all/f{n + 1:04d}.png').convert('RGB').resize((W, H))
    c = Image.open(f'{d}/f{n:04d}.png').convert('RGB').resize((W, H))
    x, y = (i % 3) * 2 * W, (i // 3) * H
    S.paste(r, (x, y)); S.paste(c, (x + W, y)); ImageDraw.Draw(S).text((x + 4, y + 4), f'{t:.2f}s ref | clone', fill=(255, 0, 0))
S.save(out)
