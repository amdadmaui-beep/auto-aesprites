# build/mix.wav: aligned voiceover (build/vo.wav) + Mixkit music ducked under it + Mixkit SFX on the reference's cuts.
# Music: Mixkit #33 "Motivating Mornings" from 9.5 s so its drop (11.9 s) lands on the logo reveal (2.4 s).
import subprocess
A, DUR = 'src/sfx/', 612 / 30
EV = []   # no sound effects: voice + music only
inputs = ['-i', 'build/vo.wav', '-ss', '9.5', '-t', str(DUR), '-i', A + '33.mp3']
filt = ['[0]aresample=48000,highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,volume=3dB,asplit=2[v][vk]',
        f'[1]aresample=48000,volume=-13dB,afade=t=in:d=0.2,afade=t=out:st={DUR - 0.8}:d=0.8[m0]', '[m0][vk]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=280[m]']
for i, (t, f, g) in enumerate(EV, 2):
    inputs += ['-i', A + f]; ms = int(t * 1000); filt.append(f'[{i}]aresample=48000,volume={g}dB,adelay={ms}|{ms}[s{i}]')
filt.append('[v][m]' + ''.join(f'[s{i}]' for i in range(2, len(EV) + 2)) + f'amix=inputs={len(EV) + 2}:normalize=0,volume=6.2dB,alimiter=limit=0.89,apad,atrim=0:{DUR}[out]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(filt), '-map', '[out]', '-ac', '2', '-ar', '48000', 'build/mix.wav'], check=True)
