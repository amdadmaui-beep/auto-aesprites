# Cuts the program (her chosen lines, in order) out of the NASA video: build/prog.mp4 (1280x720, 30 fps) + build/prog.wav.
import json, subprocess, os
SRC = 'src/rubins.mp4'
EDL = [  # beat, source in, source out (s)
    ('hook',     5.10,  9.10),
    ('tiles',    9.10, 13.10),
    ('counter', 48.00, 51.55),
    ('text',    36.95, 40.30),
    ('face',    15.75, 22.30),
    ('stack',   40.32, 47.30),
    ('end',     29.55, 34.55),
]
os.makedirs('build', exist_ok=True)
parts, t = [], 0.0
for i, (b, a, z) in enumerate(EDL):
    f = f'build/seg{i}.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-t', str(z - a), '-i', SRC, '-vf', 'fps=30', '-af', 'afade=t=in:d=0.02,afade=t=out:st=%.3f:d=0.03' % (z - a - 0.03),
                    '-c:v', 'libx264', '-crf', '14', '-preset', 'fast', '-c:a', 'pcm_s16le', '-ar', '48000', f.replace('.mp4', '.mkv')], check=True)
    parts.append({'beat': b, 'src_in': a, 'src_out': z, 'start': round(t, 3), 'frames': round((z - a) * 30)})
    t += round((z - a) * 30) / 30
open('build/list.txt', 'w').write(''.join(f"file 'seg{i}.mkv'\n" for i in range(len(EDL))))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'build/list.txt', '-c:v', 'copy', '-c:a', 'pcm_s16le', 'build/prog.mkv'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'build/prog.mkv', '-vn', '-ac', '1', '-ar', '16000', 'build/prog16k.wav'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'build/prog.mkv', '-vn', '-ac', '2', '-ar', '48000', 'build/prog.wav'], check=True)
json.dump({'beats': parts, 'frames': round(t * 30)}, open('beats.json', 'w'), indent=1)
print(json.dumps(parts, indent=0), round(t * 30), 'frames')
