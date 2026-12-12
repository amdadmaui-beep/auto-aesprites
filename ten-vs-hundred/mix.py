# Builds plates/audio.wav: Mixkit music bed + Mixkit sound effects on the cuts and caption hits.
# Music: "Motivating Mornings" by Ahjay Stelino (Mixkit #33), from 5.4 s so its drop lands on the
# cut back to the talking head at 6.5 s. SFX: Mixkit #1490, #1492, #1489, #2364, #3005, #2357.
import subprocess
A = 'plates/audio_src/'
MUSIC_IN, DUR = 5.4, 18.9
EV = [  # time s, file, gain dB
    (0.00, '1490-preview.mp3', -8),   # intro punch-in
    (0.85, '1492-preview.mp3', -6),   # blur exit into the tile cluster
    (1.05, '3005-preview.mp3', -10), (1.25, '3005-preview.mp3', -12), (1.45, '3005-preview.mp3', -14),
    (3.40, '1489-preview.mp3', -10),  # cluster collapses into the counter
    (3.58, '2357-preview.mp3', -8),
    (5.55, '1492-preview.mp3', -9),   # zoom cut to "right place"
    (5.62, '2364-preview.mp3', -12),  # ellipse
    (6.45, '1490-preview.mp3', -6),   # back to the talking head
    (7.60, '3005-preview.mp3', -8),   # PRIDE
    (8.30, '2357-preview.mp3', -9),   # VIDEOS + fan
    (9.55, '1492-preview.mp3', -6),   # flash + arc
    (10.35, '2364-preview.mp3', -12), # On investment
    (11.28, '1489-preview.mp3', -9),  # shrink to the landscape card
    (14.03, '3005-preview.mp3', -8),  # Scriptwriters card
    (15.06, '3005-preview.mp3', -8),  # Video Editor card
    (15.95, '1490-preview.mp3', -8),  # expand back
    (16.55, '2357-preview.mp3', -10), # TOP QUALITY
    (17.92, '2357-preview.mp3', -10), # DELIVERY
]
inputs = ['-ss', str(MUSIC_IN), '-t', str(DUR), '-i', A + '33.mp3']
filt = [f'[0]volume=-6dB,afade=t=in:d=0.15,afade=t=out:st={DUR - 0.6}:d=0.6[m]']
for i, (t, f, g) in enumerate(EV, 1):
    inputs += ['-i', A + f]
    ms = int(t * 1000)
    filt.append(f'[{i}]aresample=48000,volume={g}dB,adelay={ms}|{ms}[s{i}]')
filt.append(''.join(f'[s{i}]' for i in range(1, len(EV) + 1)) + f'[m]amix=inputs={len(EV) + 1}:normalize=0,'
            f'volume=3.3dB,alimiter=limit=0.89,apad,atrim=0:{DUR}[out]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(filt), '-map', '[out]',
                '-ac', '2', '-ar', '48000', 'plates/audio.wav'], check=True)
print('plates/audio.wav')
