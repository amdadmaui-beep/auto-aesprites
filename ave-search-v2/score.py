# Score + SFX for the AVE search reel v2, synthesised on the reference's measured onsets.
# Writes build/score_raw.wav (48 kHz stereo) and beats.json. Loudness is set afterwards by ffmpeg loudnorm.
import json, numpy as np, wave
from scipy import signal
SR = 48000; DUR = 369 / 30; N = int(DUR * SR)
rng = np.random.default_rng(7)
ONS = [0.16, 2.30, 2.46, 3.23, 3.32, 4.11, 6.87, 7.57, 7.78, 8.75, 8.85, 9.10, 9.73, 9.91, 11.63, 11.82]
mus, sfx = np.zeros((N, 2), np.float32), np.zeros((N, 2), np.float32)
def tv(d): return np.arange(int(d * SR)) / SR
def add(bus, t0, x, g=1., pan=0.):
    if x.ndim == 1: x = np.stack([x * np.cos((pan + 1) * np.pi / 4) * 1.414, x * np.sin((pan + 1) * np.pi / 4) * 1.414], 1)
    i = int(round(t0 * SR)); 
    if i < 0: x = x[-i:]; i = 0
    j = min(N, i + len(x)); bus[i:j] += (x[:j - i] * g).astype(np.float32)
def lp(x, f, o=2): b, a = signal.butter(o, min(f, SR / 2 - 100) / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, o=2): b, a = signal.butter(o, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def bp(x, f1, f2, o=2): b, a = signal.butter(o, [f1 / (SR / 2), f2 / (SR / 2)], 'band'); return signal.lfilter(b, a, x)
def nz(d): return rng.standard_normal(int(d * SR))
def hz(n): return 440 * 2 ** ((n - 69) / 12)

# ---- music bed: warm pad in D major-ish, soft round kick on the pulse, light shaker ----
def pad(t0, t1, notes, g=.05):
    d = t1 - t0 + .8; t = tv(d); x = np.zeros_like(t)
    for k, n in enumerate(notes):
        f = hz(n); x += np.sin(2 * np.pi * f * t + .3 * np.sin(2 * np.pi * .3 * t + k)) + .3 * np.sin(2 * np.pi * 2 * f * t + k)
    env = np.minimum(1, t / .35) * np.minimum(1, np.maximum(0, d - t) / .8)
    x = lp(x * env, 1400); add(mus, t0, np.stack([x, np.roll(x, 240)], 1), g)
for t0, t1, ch in [(0.0, 2.30, [50, 57, 62, 66]), (2.30, 5.6, [47, 54, 59, 62, 66]), (5.6, 7.57, [43, 50, 55, 59, 62]), (7.57, 8.75, [45, 52, 57, 61]),
                   (8.75, 11.6, [50, 57, 62, 66, 69])]: pad(t0, t1, ch, .045)
def kick(t0, g=.55):
    t = tv(.5); f = 46 + 70 * np.exp(-t / .03); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .22)
    add(mus, t0, np.tanh(1.4 * x), g)
PULSE = [0.16, 1.06, 1.96, 2.30, 3.23, 4.11, 5.01, 5.93, 6.87, 7.78, 8.75, 9.73, 10.63, 11.63]
for t in PULSE: kick(t, .5 if t not in (2.30, 7.78, 8.75, 9.73, 11.63) else .7)
for k in range(int(2.3 / .45), int(11.55 / .45)):
    t = k * .45 + .225; x = hp(nz(.12), 6500) * np.exp(-tv(.12) / .03); add(mus, t, x, .035, .3 if k % 2 else -.3)
def bell(t0, n, g=.06, pan=0.):
    f = hz(n); t = tv(1.4); x = np.sin(2 * np.pi * f * t + 1.1 * np.sin(2 * np.pi * f * 3.5 * t) * np.exp(-t / .2)) * np.exp(-t / .45) * np.minimum(1, t / .003)
    add(mus, t0, x, g, pan)
for t, n in [(2.46, 78), (3.32, 81), (4.11, 74), (6.87, 78), (7.57, 76), (8.85, 83), (9.10, 81), (9.91, 78), (11.82, 74)]: bell(t, n, .05, .2)

# ---- SFX, one per change (creamy palette) ----
def bloop(t0, f0=520, f1=260, g=.35, d=.18):
    t = tv(d); f = f1 + (f0 - f1) * np.exp(-t / .03); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (d / 3)) * np.minimum(1, t / .002); add(sfx, t0, x, g)
def whoosh(t0, d=.45, f0=300, f1=3500, g=.32, deep=False):
    t = tv(d); x = nz(d); y = np.zeros_like(x); seg = 256
    for i in range(0, len(x), seg):
        u = i / len(x); fc = f0 * (f1 / f0) ** u if not deep else 1800 * (120 / 1800) ** u
        y[i:i + seg] = bp(x[max(0, i - 2048):i + seg], max(60, fc * .6), min(SR / 2 - 200, fc * 1.6))[-len(y[i:i + seg]):]
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5; add(sfx, t0 - d * .7, y * env, g)
def click(t0, g=.12):
    t = tv(.03); x = bp(nz(.03), 1800, 5000) * np.exp(-t / .004); add(sfx, t0, x, g, rng.uniform(-.2, .2))
def thock(t0, g=.5):
    t = tv(.35); x = np.sin(2 * np.pi * (140 + 60 * np.exp(-t / .02)) * t) * np.exp(-t / .09) + .3 * lp(nz(.35), 900) * np.exp(-t / .02); add(sfx, t0, x, g)
def swell(t0, t1, g=.25):
    d = t1 - t0; t = tv(d); x = sum(np.sin(2 * np.pi * hz(n) * t * (1 + .02 * t / d)) for n in (62, 66, 69, 74)) + .5 * hp(nz(d), 3000) * (t / d) ** 2
    add(sfx, t0, lp(x, 4000) * (t / d) ** 2.2, g)
def ding(t0, g=.22):
    t = tv(1.2); x = (np.sin(2 * np.pi * 1318 * t) + .5 * np.sin(2 * np.pi * 2636 * t) * np.exp(-t / .1)) * np.exp(-t / .35) * np.minimum(1, t / .002); add(sfx, t0, x, g)
def stutter(t0, g=.18):
    for k in range(5): t = tv(.022); x = np.sign(np.sin(2 * np.pi * (900 + 300 * k) * t)) * np.exp(-t / .01); add(sfx, t0 + k * .022, lp(x, 5000), g)
def hit(t0, g=.5):
    t = tv(.8); x = np.sin(2 * np.pi * np.cumsum(40 + 80 * np.exp(-t / .02)) / SR) * np.exp(-t / .3) + .2 * lp(nz(.8), 2000) * np.exp(-t / .05); add(sfx, t0, np.tanh(x * 1.3), g)

bloop(0.16, 600, 300, .30)              # eyes open
whoosh(2.30, .45, 400, 4200, .30)       # paper wipe-up, peak on the hit
bloop(3.23, 700, 420, .16); bloop(3.32, 760, 460, .14)   # side buttons pop
bloop(3.87, 380, 200, .26, .2)          # dot drops into the field
for k in range(8): click(4.97 + k * .033, .10)            # typing
thock(5.93, .45)                        # avatar lands
for k, t in enumerate([6.13, 6.20, 6.27, 6.33]): bloop(t, 900 + 60 * k, 600, .07, .08)   # chips
whoosh(6.87, .3, 600, 2400, .12)        # cards slide up
click(7.53, .22)                        # hand click
whoosh(7.70, .5, 0, 0, .34, deep=True)  # iris to dark
swell(8.35, 8.80, .26)                  # bar + bloom
whoosh(9.73, .3, 500, 3000, .18)        # card -> pill
ding(10.33, .2)                         # bubble
stutter(11.50, .16)                     # glitch
hit(11.60, .5)                          # hard cut to the end card
mix = mus * .9 + sfx
mix[:int(.01 * SR)] *= np.linspace(0, 1, int(.01 * SR))[:, None]; mix[-int(.4 * SR):] *= np.linspace(1, 0, int(.4 * SR))[:, None]
mix /= max(1e-6, np.abs(mix).max()) / .8
with wave.open('build/score_raw.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
json.dump({'bpm_halftime': 66.7, 'pulse': PULSE, 'onsets': ONS, 'transition_hits': {'wipe': 2.30, 'iris': [7.57, 7.78], 'bloom': [8.75, 8.85], 'pill': 9.73, 'cut': 11.63}}, open('beats.json', 'w'), indent=1)
print('ok', len(mix) / SR)
