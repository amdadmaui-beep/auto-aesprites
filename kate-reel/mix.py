# plates/audio.wav: her voice (build/prog.wav) + Mixkit music bed ducked under it + Mixkit SFX on the cuts.
# Music: "Motivating Mornings" by Ahjay Stelino (Mixkit #33), from 0 s, its drop (11.9 s) lands on "world-class laboratory".
import subprocess
A = 'plates/audio_src/'
DUR = 1002 / 30
EV = [  # time s, file, gain dB
    (0.00, '1490-preview.mp3', -12),  # punch-in
    (3.80, '1492-preview.mp3', -10),  # blur exit into the experiment ring
    (4.05, '3005-preview.mp3', -14), (4.25, '3005-preview.mp3', -16), (4.45, '3005-preview.mp3', -18),
    (7.50, '1489-preview.mp3', -14),  # ring collapses into the counter
    (8.47, '2357-preview.mp3', -12),  # counter lands on 200
    (12.62, '1492-preview.mp3', -14), # zoom cut to "world-class laboratory"
    (12.70, '2364-preview.mp3', -16), # ellipse
    (14.85, '1490-preview.mp3', -11), # back to the card footage
    (16.80, '3005-preview.mp3', -12), # MORE EXPERIMENTS + fan
    (19.45, '1492-preview.mp3', -12), # PRODUCTIVE flash + arc
    (20.00, '2364-preview.mp3', -16), # "as we possibly can" pill
    (21.40, '1489-preview.mp3', -13), # shrink to the landscape card
    (24.00, '3005-preview.mp3', -12), # University campus card
    (27.05, '3005-preview.mp3', -12), # Space station card
    (27.85, '1490-preview.mp3', -12), # expand back
    (31.05, '2357-preview.mp3', -14), # SCIENTISTS
]
inputs = ['-i', 'build/prog.wav', '-t', str(DUR), '-i', A + '33.mp3']
filt = ['[0]aresample=48000,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,volume=4dB,asplit=2[v][vk]',
        f'[1]aresample=48000,volume=-15dB,afade=t=in:d=0.3,afade=t=out:st={DUR - 1.2}:d=1.2[m0]',
        '[m0][vk]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=300[m]']
for i, (t, f, g) in enumerate(EV, 2):
    inputs += ['-i', A + f]; ms = int(t * 1000)
    filt.append(f'[{i}]aresample=48000,volume={g}dB,adelay={ms}|{ms}[s{i}]')
filt.append('[v][m]' + ''.join(f'[s{i}]' for i in range(2, len(EV) + 2)) + f'amix=inputs={len(EV) + 2}:normalize=0,'
            f'volume=3.2dB,alimiter=limit=0.89,apad,atrim=0:{DUR}[out]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(filt), '-map', '[out]', '-ac', '2', '-ar', '48000', 'plates/audio.wav'], check=True)
print('plates/audio.wav')
