# Pair sheet: reference frame | our frame at each time, 2 pairs per row.
# python pair_sheet.py <ref.mp4> <ours.mp4> <out.jpg> 0.5,1.5,2.33,...
import subprocess, sys, os, tempfile
from PIL import Image, ImageDraw
ref, ours, out, ts = sys.argv[1], sys.argv[2], sys.argv[3], [float(x) for x in sys.argv[4].split(',')]
tmp = tempfile.mkdtemp()
def grab(src, t, fn):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(t), '-i', src, '-frames:v', '1', '-vf', 'scale=480:270', fn], check=True)
cols = 2; rows = (len(ts) + cols - 1) // cols
S = Image.new('RGB', (cols * 970, rows * 290), (40, 40, 40)); d = ImageDraw.Draw(S)
for k, t in enumerate(ts):
    a, b = os.path.join(tmp, f'r{k}.png'), os.path.join(tmp, f'c{k}.png'); grab(ref, t, a); grab(ours, t, b)
    x = (k % cols) * 970; y = (k // cols) * 290
    S.paste(Image.open(a), (x, y + 18)); S.paste(Image.open(b), (x + 485, y + 18))
    d.text((x + 4, y + 2), f'{t:.2f}s  REF', fill=(255, 255, 0)); d.text((x + 489, y + 2), f'{t:.2f}s  OURS', fill=(0, 255, 255))
S.save(out, quality=88); print('wrote', out)
