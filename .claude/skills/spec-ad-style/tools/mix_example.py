# Gemini spec ad soundtrack: Mixkit mk-1168 (105 BPM, same tempo as the ref) + our SFX library.
# Times are film seconds. 'at' = where the sound's onset (align='on') or peak (align='peak') lands.
import subprocess, numpy as np, sys, os
SR = 48000; DUR = 11.1
HERE = os.path.dirname(os.path.abspath(__file__))
SFX = os.path.join(HERE, '../../../video/public/sfx')
def load(p, start=0.0, dur=None):
    cmd = ['ffmpeg', '-loglevel', 'error', '-ss', str(start), '-i', p] + (['-t', str(dur)] if dur else []) + ['-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).reshape(-1, 2).copy()
def db(x): return 10 ** (x / 20)
def env(points, n):  # piecewise-linear gain in dB over film time
    t = np.arange(n) / SR; ts, gs = zip(*points)
    return db(np.interp(t, ts, gs))[:, None]
N = int(DUR * SR)
mix = np.zeros((N, 2), np.float32)
# --- music: downbeat 27.57 s of the track lands on the flash (2.367 s); its section change follows it
MUSIC_START = 27.57 - 2.367
m = load(os.path.join(HERE, 'mk-1168.mp3'), MUSIC_START, DUR + 0.1)[:N]
m = np.pad(m, ((0, N - len(m)), (0, 0)))
mg = env([(0, -40), (0.35, -12), (2.12, -11), (2.32, -18), (2.37, -6), (9.15, -6), (9.45, -17), (9.56, -9), (9.9, -9), (11.1, -40)], N)
mix += m * mg
# --- effects: (file, at, align, offset of onset/peak inside the file, gain dB)
CUES = [
    ('trending-sfx/06-deep-whoosh.wav', 0.40, 0.16, -16),   # cursor flies in
    ('typography-sfx/04-blur-up.wav',   1.55, 0.03, -20),   # star smear
    ('trending-sfx/06-deep-whoosh.wav', 2.38, 0.16, -9),    # flash / astroid
    ('premium-sfx/06-bass-hit.wav',     2.367, 0.28, -8),   # flash hit
    ('saas-ui-sfx/01-phone-typing.wav', 3.53, 0.09, -20),   # prompt typed
    ('trending-sfx/06-deep-whoosh.wav', 4.48, 0.16, -15),   # star exits left
    ('premium-sfx/05-mac-click.wav',    5.50, 0.03, -12),   # send pressed
    ('typography-sfx/04-blur-up.wav',   5.64, 0.03, -16),   # bar drops away
    ('trending-sfx/05-sparkle.wav',     5.74, 0.06, -4),    # sparkle springs in
    ('saas-ui-sfx/01-phone-typing.wav', 5.95, 0.09, -22),   # answer typing
    ('saas-ui-sfx/01-phone-typing.wav', 6.30, 0.09, -24),
    ('typography-sfx/02-pop.wav',       6.27, 0.11, -16),   # cards appear
    ('saas-ui-sfx/08-click-digital-3.wav', 7.93, 0.04, -20),# cards land
    ('saas-ui-sfx/08-click-digital-3.wav', 8.04, 0.04, -22),
    ('trending-sfx/06-deep-whoosh.wav', 8.86, 0.16, -8),    # big star enters
    ('premium-sfx/06-bass-hit.wav',     9.56, 0.28, -4),    # logo hit
    ('trending-sfx/05-sparkle.wav',     9.74, 0.06, -6),    # logo sparkle lands
]
for f, at, off, g in CUES:
    s = load(os.path.join(SFX, f)) * db(g)
    i0 = int(round((at - off) * SR))
    a, b = max(0, i0), min(N, i0 + len(s))
    mix[a:b] += s[a - i0:b - i0]
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'soundtrack_raw.wav')
pk = np.abs(mix).max(); print('raw peak dBFS', round(20 * np.log10(pk), 1))
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', out], input=mix.tobytes())
print('wrote', out)
