# Places each phrase of our voiceover (src/vo_raw.mp3) at the reference's own start time, speeding a phrase
# up (atempo, max 1.35x) only where it would run into the next one. -> build/vo.wav + words.json (aligned).
import json, subprocess, os
R = json.load(open('src/ref_words.json')); V = json.load(open('src/vo_words.json'))
# phrase boundaries as word indices (same word order in both reads up to "saying")
CUTS = [0, 6, 12, 19, 24, 34, 35, 36, 37, 38, 44, 52, 55, 59]   # starts of phrases
ENDS = CUTS[1:] + [len(V)]
DUR = 20.39; SR = 48000
os.makedirs('build', exist_ok=True)
parts, words, filt, inputs = [], [], [], []
for k, (a, b) in enumerate(zip(CUTS, ENDS)):
    r0 = R[a][0]; nxt = R[CUTS[k + 1]][0] if k + 1 < len(CUTS) else DUR - 0.3
    v0, v1 = max(0, V[a][0] - 0.04), V[b - 1][1] + 0.08
    d = v1 - v0; slot = nxt - r0 - 0.04
    tempo = min(1.35, max(1.0, d / slot))
    f = f'build/ph{k}.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{v0:.3f}', '-t', f'{d:.3f}', '-i', 'src/vo_raw.mp3',
                    '-af', f'atempo={tempo:.4f},afade=t=in:d=0.01,afade=t=out:st={max(0, d / tempo - 0.04):.3f}:d=0.04', '-ar', str(SR), '-ac', '1', f], check=True)
    inputs += ['-i', f]; ms = int(r0 * 1000); filt.append(f'[{k}]adelay={ms}|{ms}[p{k}]')
    for s, e, w in V[a:b]:
        words.append([round(r0 + (s - v0) / tempo, 3), round(r0 + (e - v0) / tempo, 3), w])
    print(f'phrase {k}: ref {r0:.2f}s  ours {d:.2f}s  slot {slot:.2f}s  tempo {tempo:.2f}  "{" ".join(w for _, _, w in V[a:b])}"')
filt.append(''.join(f'[p{k}]' for k in range(len(CUTS))) + f'amix=inputs={len(CUTS)}:normalize=0,apad,atrim=0:{DUR}[o]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(filt), '-map', '[o]', '-ar', str(SR), 'build/vo.wav'], check=True)
json.dump(words, open('words.json', 'w'))
open('words.js', 'w').write('window.WORDS=' + json.dumps(words) + ';')
