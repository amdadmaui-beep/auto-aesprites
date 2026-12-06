#!/usr/bin/env python3
"""Frame-by-frame comparison of our render against the reference.
usage: python3 compare.py --ref REF.mp4 --ours OURS.mp4 --out compare/roundN [--sheets]
Both videos are scaled to 90x90. Per frame: (a) mean brightness (luma), (b) mean abs diff
from the previous frame (motion curve), (c) mean RGB. Reports the four targets."""
import argparse, json, os, subprocess, sys
import numpy as np

W = 90
def decode(path, w=W):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'scale={w}:{w}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, w, w, 3).astype(np.float32)

def curves(v):
    luma = v[..., 0] * .299 + v[..., 1] * .587 + v[..., 2] * .114
    bright = luma.mean((1, 2))
    diff = np.concatenate([[0.0], np.abs(np.diff(v, axis=0)).mean((1, 2, 3))])
    rgb = v.mean((1, 2))
    return bright, diff, rgb

TRANS = {'A wipe-up': (63, 72, (67, 68)), 'B iris': (224, 236, (229, 232)), 'C bloom': (256, 272, (266, 267)), 'hard cut': (344, 352, (348, 348))}
SHAPES = [('dark->light f63-69', 62, 70, 'up'), ('light->dark f226-233', 225, 234, 'down'), ('dark->bloom f258-270', 257, 271, 'up'), ('cut f348', 347, 349, 'down')]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--ref', required=True); ap.add_argument('--ours', required=True)
    ap.add_argument('--out', required=True); ap.add_argument('--sheets', action='store_true')
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    R, O = decode(a.ref), decode(a.ours)
    n = min(len(R), len(O))
    if len(R) != len(O): print(f'WARNING frame count differs: ref {len(R)} ours {len(O)}')
    rb, rd, rr = curves(R[:n]); ob, od, orgb = curves(O[:n])
    corr = float(np.corrcoef(rd[1:], od[1:])[0, 1])
    berr = np.abs(rb - ob); bmae = float(berr.mean())
    res = {'frames': n, 'motion_corr': round(corr, 4), 'brightness_mae': round(bmae, 2), 'peaks': {}, 'shapes': {}}
    ok = corr >= .90 and bmae <= 12
    for name, (lo, hi, (t0, t1)) in TRANS.items():
        pr = lo + int(np.argmax(rd[lo:hi + 1])); po = lo + int(np.argmax(od[lo:hi + 1]))
        good = (t0 - 1) <= po <= (t1 + 1) and abs(po - pr) <= 1
        res['peaks'][name] = {'ref': pr, 'ours': po, 'target': f'f{t0}-{t1}', 'pass': bool(good)}; ok &= good
    for name, f0, f1, d in SHAPES:
        dr, do = rb[f1] - rb[f0], ob[f1] - ob[f0]
        good = (do > 0) == (d == 'up') and abs(do) >= .6 * abs(dr)
        res['shapes'][name] = {'ref_delta': round(float(dr), 1), 'ours_delta': round(float(do), 1), 'pass': bool(good)}; ok &= good
    # worst ranges: 10-frame windows of normalised motion error + brightness error
    md = np.abs(rd / (rd.max() + 1e-6) - od / (od.max() + 1e-6)) * 100
    score = np.convolve(md + berr, np.ones(10) / 10, 'valid')
    worst = []
    for i in np.argsort(-score):
        if all(abs(i - w) >= 10 for w in worst): worst.append(int(i))
        if len(worst) == 3: break
    res['worst_ranges'] = [{'frames': f'f{w}-{w + 9}', 'score': round(float(score[w]), 1),
                            'bright_err': round(float(berr[w:w + 10].mean()), 1), 'motion_err': round(float(md[w:w + 10].mean()), 1)} for w in worst]
    res['pass_all'] = bool(ok)
    json.dump({'summary': res, 'ref_bright': rb.round(1).tolist(), 'ours_bright': ob.round(1).tolist(),
               'ref_diff': rd.round(2).tolist(), 'ours_diff': od.round(2).tolist(),
               'ref_rgb': rr.round(1).tolist(), 'ours_rgb': orgb.round(1).tolist()}, open(os.path.join(a.out, 'curves.json'), 'w'))
    print(json.dumps(res, indent=1))
    plot(rb, ob, rd, od, os.path.join(a.out, 'curves.png'))
    if a.sheets: sheets(a.ref, a.ours, a.out)

def plot(rb, ob, rd, od, path):
    import cv2
    H, Wd = 420, 1110; img = np.full((H, Wd, 3), 255, np.uint8); n = len(rb)
    def line(vals, top, h, vmax, col):
        pts = np.array([[int(10 + i * (Wd - 20) / (n - 1)), int(top + h - v / vmax * h)] for i, v in enumerate(vals)], np.int32)
        cv2.polylines(img, [pts], False, col, 1, cv2.LINE_AA)
    line(rb, 10, 180, 255, (60, 60, 220)); line(ob, 10, 180, 255, (40, 160, 40))
    m = max(rd.max(), od.max()); line(rd, 220, 180, m, (60, 60, 220)); line(od, 220, 180, m, (40, 160, 40))
    for f in range(0, n, 30): x = int(10 + f * (Wd - 20) / (n - 1)); cv2.line(img, (x, 0), (x, H), (225, 225, 225), 1); cv2.putText(img, str(f), (x + 2, 415), 0, .3, (120, 120, 120), 1)
    cv2.putText(img, 'brightness  red=ref green=ours', (14, 24), 0, .45, (0, 0, 0), 1); cv2.putText(img, 'motion (frame diff)', (14, 234), 0, .45, (0, 0, 0), 1)
    cv2.imwrite(path, img)

def sheets(ref, ours, out):
    def sbs(sel, name, cols, w):
        f = (f"[0:v]scale={w}:{w},setsar=1[a];[1:v]scale={w}:{w},setsar=1[b];[a][b]hstack,{sel},"
             f"drawtext=text='f%{{n}}':fontcolor=red:fontsize=14:x=4:y=4")
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', ref, '-i', ours, '-filter_complex', f + f',tile={cols}x{{rows}}'.replace('{rows}', '1'), '-frames:v', '1', os.path.join(out, name)], check=False)
    # 6 fps contact sheet: every 5th frame, ref | ours, with the true frame number burned in
    for k, (a0, a1) in enumerate([(0, 125), (125, 250), (250, 369)]):
        cmd = (f"[0:v]scale=180:180,setsar=1,drawtext=text='f%{{n}}':fontcolor=red:fontsize=13:x=3:y=3[a];[1:v]scale=180:180,setsar=1[b];[a][b]hstack,"
               f"select='between(n\\,{a0}\\,{a1 - 1})*not(mod(n\\,5))',tile=5x5:padding=2")
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', ref, '-i', ours, '-filter_complex', cmd, '-frames:v', '1', os.path.join(out, f'sheet6fps_{k}.jpg')], check=False)
    for a0, a1 in [(59, 70), (225, 235), (255, 280), (343, 356)]:
        cnt = a1 - a0 + 1; cols = 6
        cmd = (f"[0:v]scale=160:160,setsar=1,drawtext=text='f%{{n}}':fontcolor=red:fontsize=13:x=3:y=3[a];[1:v]scale=160:160,setsar=1[b];[a][b]hstack,"
               f"select='between(n\\,{a0}\\,{a1})',tile={cols}x{(cnt + cols - 1) // cols}:padding=2")
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', ref, '-i', ours, '-filter_complex', cmd, '-frames:v', '1', os.path.join(out, f'strip_f{a0}-{a1}.jpg')], check=False)

if __name__ == '__main__': main()
