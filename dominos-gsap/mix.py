# build/mix.wav: aligned voiceover (build/vo.wav) + Mixkit music ducked under it + Mixkit SFX on the reference's cuts.
# Music: Mixkit #33 "Motivating Mornings" from 9.5 s so its drop (11.9 s) lands on the logo reveal (2.4 s).
import subprocess
A, DUR = 'src/sfx/', 612 / 30
EV = [(1.45, '1489-preview.mp3', -14), (2.25, '1492-preview.mp3', -9), (2.45, '2357-preview.mp3', -13), (3.55, '1490-preview.mp3', -11),
      (4.3, '1492-preview.mp3', -12), (5.65, '1489-preview.mp3', -12), (6.08, '3005-preview.mp3', -12), (6.38, '1490-preview.mp3', -14),
      (7.2, '1492-preview.mp3', -15), (8.5, '1490-preview.mp3', -11), (10.72, '1489-preview.mp3', -13), (12.42, '2364-preview.mp3', -10),
      (12.6, '1492-preview.mp3', -9), (14.95, '1490-preview.mp3', -12), (16.05, '1489-preview.mp3', -14), (18.1, '2357-preview.mp3', -10),
      (19.0, '1492-preview.mp3', -10), (19.72, '3005-preview.mp3', -10)]
inputs = ['-i', 'build/vo.wav', '-ss', '9.5', '-t', str(DUR), '-i', A + '33.mp3']
filt = ['[0]aresample=48000,highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,volume=3dB,asplit=2[v][vk]',
        f'[1]aresample=48000,volume=-13dB,afade=t=in:d=0.2,afade=t=out:st={DUR - 0.8}:d=0.8[m0]', '[m0][vk]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=280[m]']
for i, (t, f, g) in enumerate(EV, 2):
    inputs += ['-i', A + f]; ms = int(t * 1000); filt.append(f'[{i}]aresample=48000,volume={g}dB,adelay={ms}|{ms}[s{i}]')
filt.append('[v][m]' + ''.join(f'[s{i}]' for i in range(2, len(EV) + 2)) + f'amix=inputs={len(EV) + 2}:normalize=0,volume=6.2dB,alimiter=limit=0.89,apad,atrim=0:{DUR}[out]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(filt), '-map', '[out]', '-ac', '2', '-ar', '48000', 'build/mix.wav'], check=True)
