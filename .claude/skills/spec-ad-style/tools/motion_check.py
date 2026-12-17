# Finds "stiff" moments: frames where our motion energy jumps much harder than the reference's
# (pops, early cuts, blur switching on/off), plus brightness per frame to catch fades that are off.
# python motion_check.py <ref.mp4> <ours.mp4> [--all]
import subprocess, numpy as np, sys
def frames(src):
    p = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', src, '-vf', 'fps=30,scale=320:180,format=gray', '-f', 'rawvideo', '-'], capture_output=True)
    return np.frombuffer(p.stdout, np.uint8).reshape(-1, 180, 320).astype(np.float32)
r, c = frames(sys.argv[1]), frames(sys.argv[2]); n = min(len(r), len(c))
dr = np.abs(np.diff(r[:n], axis=0)).mean(axis=(1, 2)); dc = np.abs(np.diff(c[:n], axis=0)).mean(axis=(1, 2))
jr, jc = np.abs(np.diff(dr)), np.abs(np.diff(dc))
print(' t      motion ref/ours   jerk ref/ours   brightness ref/ours')
for i in range(len(jc)):
    flag = '  << stiff' if jc[i] > max(1.5, 2.5 * jr[i]) else ''
    if flag or '--all' in sys.argv or i % 15 == 0:
        print(f'{(i + 1) / 30:5.2f}   {dr[i]:6.2f} {dc[i]:6.2f}    {jr[i]:6.2f} {jc[i]:6.2f}    {r[i + 1].mean():5.1f} {c[i + 1].mean():5.1f}{flag}')
