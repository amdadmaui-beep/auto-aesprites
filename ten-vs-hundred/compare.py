# python3 compare.py <clone_png_dir> <out_dir> [frames...]
# Per-frame mismatch (share of pixels off by > 40 grey levels) over the whole frame and per beat,
# plus ref|clone|diff sheets for the given frames (0-based).
import sys, os, json, numpy as np
from PIL import Image, ImageDraw
REF = '../.reanimate/clip/ref/all/f%03d.png'  # 1-based
cl, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
BEATS = [('A intro caption', 0, 29), ('B tile cluster', 30, 104), ('C counter', 105, 150), ('D right place', 151, 195),
         ('E captions', 196, 338), ('F land+stack', 339, 492), ('G captions', 493, 566)]
def load(p): return np.asarray(Image.open(p).convert('L'), dtype=np.int16)
mm = []
for n in range(567):
    r, c = load(REF % (n + 1)), load(f'{cl}/f{n:04d}.png')
    mm.append(float((np.abs(r - c) > 40).mean()))
res = {b: round(100 * float(np.mean(mm[a:z + 1])), 2) for b, a, z in BEATS}
res['ALL'] = round(100 * float(np.mean(mm)), 2)
json.dump({'per_beat_mismatch_pct': res, 'per_frame': [round(100 * v, 2) for v in mm]}, open(f'{out}/numbers.json', 'w'))
print(json.dumps(res, indent=1))
fr = [int(x) for x in sys.argv[3:]]
if fr:
    tiles = []
    for n in fr:
        r = Image.open(REF % (n + 1)).convert('RGB').crop((223, 290, 654, 1032))
        c = Image.open(f'{cl}/f{n:04d}.png').convert('RGB').crop((223, 290, 654, 1032))
        d = Image.fromarray((np.abs(np.asarray(r, int) - np.asarray(c, int)).clip(0, 255)).astype('uint8'))
        row = Image.new('RGB', (431 * 3, 742), 'white'); row.paste(r, (0, 0)); row.paste(c, (431, 0)); row.paste(d, (862, 0))
        ImageDraw.Draw(row).text((6, 6), f'n{n}  ref | clone | diff', fill=(255, 0, 0))
        tiles.append(row.resize((431 * 3 // 2, 742 // 2)))
    for k in range(0, len(tiles), 4):
        grp = tiles[k:k + 4]; sheet = Image.new('RGB', (grp[0].width * 2, grp[0].height * ((len(grp) + 1) // 2)), 'white')
        for j, t in enumerate(grp): sheet.paste(t, ((j % 2) * t.width, (j // 2) * t.height))
        sheet.save(f'{out}/sheet_{fr[k]:03d}.png')
