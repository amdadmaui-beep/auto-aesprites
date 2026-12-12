# python3 cmpf.py <clone_dir> <out.png> f1 f2 ... : reference row over rebuild row, frame by frame
import sys
from PIL import Image, ImageDraw
d, out, fs = sys.argv[1], sys.argv[2], [int(x) for x in sys.argv[3:]]
W, H = 256, 144; S = Image.new('RGB', (W * len(fs), H * 2), 'white')
for i, n in enumerate(fs):
    S.paste(Image.open(f'../.reanimate/dominos/all/f{n + 1:04d}.png').convert('RGB').resize((W, H)), (i * W, 0))
    S.paste(Image.open(f'{d}/f{n:04d}.png').convert('RGB').resize((W, H)), (i * W, H))
    ImageDraw.Draw(S).text((i * W + 3, 3), f'{n} {n/30:.2f}', fill=(255, 0, 0))
S.save(out)
