"""Generate the original soundtrack for the teva promo ad (no samples, no copyrighted music).

Upbeat D major at 122 bpm: plucked hook, bouncing oom-pah bass, four-on-the-floor kick and claps,
whooshes on every scene change and small chimes when the badges pop in. Times match index.html.

    python3 make_sound.py teva-ad.wav
    ffmpeg -i teva-ad-silent.mp4 -i teva-ad.wav -c:v copy -c:a aac -b:a 192k -shortest teva-ad.mp4
"""
import sys
import wave

import numpy as np

SR = 44100
DUR = 28.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
L = np.zeros(N)
R = np.zeros(N)


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def add(sig, t, gain=1.0, pan=0.0):
    """Mix a mono signal in at time t (seconds); pan -1 (left) .. 1 (right)."""
    i = int(t * SR)
    if i >= N:
        return
    sig = sig[: N - i] * gain
    L[i : i + len(sig)] += sig * np.sqrt((1 - pan) / 2)
    R[i : i + len(sig)] += sig * np.sqrt((1 + pan) / 2)


def lowpass(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x))


def bandpass_sweep(x, f0, f1):
    """Noise whoosh: a resonant band that glides from f0 to f1 (done in short FFT blocks)."""
    out = np.zeros_like(x)
    blk = 1024
    for s in range(0, len(x), blk // 2):
        seg = x[s : s + blk]
        if len(seg) < 32:
            break
        w = np.hanning(len(seg))
        fc = f0 * (f1 / f0) ** (s / len(x))
        X = np.fft.rfft(seg * w)
        f = np.fft.rfftfreq(len(seg), 1 / SR)
        X *= np.exp(-((np.log2((f + 1) / fc)) ** 2) / 0.35)
        out[s : s + len(seg)] += np.fft.irfft(X, len(seg))
    return out


# ---------- instruments ----------

def pad(notes, length, attack=1.2, release=1.4):
    n = int((length + release) * SR)
    t = np.arange(n) / SR
    sig = np.zeros(n)
    for m in notes:
        for det in (-0.07, 0.0, 0.08):
            f = midi(m + det)
            for h in range(1, 7):
                sig += np.sin(2 * np.pi * f * h * t + h) / h ** 1.6
    env = np.minimum(t / attack, 1) * np.clip((length + release - t) / release, 0, 1)
    sig = lowpass(sig * env, 1400)
    return sig / (len(notes) * 9)


def pluck(m, length=1.6, bright=1.0):
    """Oud/harp-like pluck: harmonics where the high ones die faster."""
    n = int(length * SR)
    t = np.arange(n) / SR
    f = midi(m)
    sig = np.zeros(n)
    for h in range(1, 10):
        if f * h > 8000:
            break
        sig += np.sin(2 * np.pi * f * h * t) * np.exp(-t * (2.5 + h * 1.8 / bright)) / h ** 1.1
    sig *= np.minimum(t / 0.006, 1) ** 2
    return sig * 0.5


def bell(m, length=2.5):
    n = int(length * SR)
    t = np.arange(n) / SR
    f = midi(m)
    sig = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d)
              for r, a, d in ((1, 1, 1.6), (2.76, .45, 3), (5.4, .25, 5), (8.93, .12, 8)))
    return sig * np.minimum(t / 0.002, 1) * 0.35


def kick(gain=1.0):
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    f = 48 + 90 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 9) * gain


def frame_drum():
    """Hand-drum slap: low body plus a short noise skin."""
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * 180 * t) * np.exp(-t * 22)
    skin = lowpass(rng.standard_normal(n), 3500) * np.exp(-t * 35) * np.minimum(t / 0.002, 1)
    return body * 0.5 + skin * 0.35


def shaker():
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    x = rng.standard_normal(n)
    x = x - lowpass(x, 5000)
    return x * np.exp(-t * 40) * np.minimum(t / 0.01, 1) * 0.15


def whoosh(length=0.9, up=True):
    n = int(length * SR)
    t = np.arange(n) / SR
    x = bandpass_sweep(rng.standard_normal(n), 300 if up else 4000, 5000 if up else 300)
    env = np.sin(np.pi * t / length) ** 2 if up else np.exp(-t * 4)
    return x * env * 0.9


def boom():
    n = int(3.5 * SR)
    t = np.arange(n) / SR
    f = 38 + 60 * np.exp(-t * 6)
    low = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.4)
    air = lowpass(rng.standard_normal(n), 7000) * np.exp(-t * 2.2) * 0.12
    return low + air


# ---------- extra instruments for the upbeat groove ----------

def clap():
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    x = rng.standard_normal(n)
    x = lowpass(x, 6000) - lowpass(x, 900)
    env = np.zeros(n)
    for d in (0.0, 0.011, 0.022):  # three quick hits make a hand clap
        k = int(d * SR)
        env[k:] += np.exp(-(t[: n - k]) * 60)
    env += np.exp(-t * 14) * 0.35
    return x * env * 0.5


def bass(m, length=0.22):
    n = int(length * SR)
    t = np.arange(n) / SR
    f = midi(m)
    sig = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)
    env = np.minimum(t / 0.004, 1) * np.exp(-t * 7) * np.clip((length - t) / 0.03, 0, 1)
    return sig * env * 0.6


def hat(open_=False):
    n = int((0.18 if open_ else 0.06) * SR)
    t = np.arange(n) / SR
    x = rng.standard_normal(n)
    x = x - lowpass(x, 7000)
    return x * np.exp(-t * (18 if open_ else 70)) * 0.18


# ---------- score: bright D major, 122 bpm, scene changes every two bars ----------
BEAT = 19.6 / 40           # ten bars between 3.4s and 23.0s
E8 = BEAT / 2
T0 = 3.4
CH = {'D': [50, 57, 62, 66, 69], 'G': [43, 55, 59, 62, 67], 'A': [45, 57, 61, 64, 69],
      'Bm': [47, 54, 59, 62, 66], 'Em': [40, 52, 55, 59, 64]}
bars = ['D', 'G', 'Bm', 'A', 'D', 'G', 'Em', 'A', 'G', 'A']
_ = None
hook = [  # one row of eighth notes per bar; None is a rest (the bounce lives in the gaps)
    [74, _, 78, 81, _, 78, 76, 74], [79, _, 78, 76, _, 74, 71, _],
    [74, _, 78, _, 81, _, 83, 81], [81, 79, 78, 76, _, 73, 76, _],
    [74, _, 78, 81, _, 78, 76, 74], [79, _, 83, 81, _, 79, 78, _],
    [76, _, 79, _, 83, _, 79, 76], [78, 76, 73, 76, _, 81, _, _],
    [79, _, 83, _, 86, 83, 81, 79], [81, _, 85, _, 88, _, 86, 85],
]

# Intro: shimmering D chord, rising bells and a drum fill that lifts into the first scene.
add(pad(CH['D'], 3.6, attack=0.6), 0.0, 1.1, -0.15)
add(whoosh(1.2), 0.0, 0.45)
for i, m in enumerate([62, 66, 69, 74, 78, 81]):
    add(bell(m + 12, 1.6), 0.3 + i * 0.25, 0.7, -0.5 + i * 0.2)
for k in range(4):
    add(clap(), T0 - 4 * E8 + k * E8, 0.35 + k * 0.12, 0.2)
    add(kick(), T0 - 4 * E8 + k * E8, 0.3 + k * 0.1)
add(whoosh(0.8), T0 - 0.8, 0.5)

for b, name in enumerate(bars):
    bt = T0 + b * 4 * BEAT
    add(pad(CH[name], 4 * BEAT + 0.1, attack=0.15, release=0.4), bt, 0.42, -0.2)
    root = CH[name][0]
    for q in range(4):
        t = bt + q * BEAT
        add(kick(), t, 0.55)                                  # four on the floor
        add(bass(root), t, 0.9)                               # oom ...
        add(bass(root + 12), t + E8, 0.75)                    # ... pah
        add(hat(open_=(q == 3)), t + E8, 1.0, 0.35)
        add(hat(), t, 0.5, -0.35)
        if q in (1, 3):
            add(clap(), t, 0.85, 0.05)
    for k, m in enumerate(hook[b]):
        if m is not None:
            add(pluck(m, 0.9, bright=1.5), bt + k * E8, 0.5 if k % 2 == 0 else 0.38, 0.2)
            add(bell(m + 12, 0.6), bt + k * E8, 0.07, -0.3)   # sparkle doubling
    if b % 2 == 1:  # end of every scene: quick snare-clap roll
        for k in range(3):
            add(clap(), bt + 3 * BEAT + E8 + k * (E8 / 3), 0.25 + k * 0.1, -0.1)

# Scene changes: whoosh into each one.
for s in (3.4, 7.2, 11.2, 15.2, 19.2):
    add(whoosh(0.7), s - 0.55, 0.4)

# Badge pops: bright "bloop" chimes.
for s, m in ((5.0, 86), (5.4, 90), (8.9, 88), (12.9, 86), (16.8, 90), (17.2, 93), (20.8, 86)):
    add(bell(m, 0.9), s, 0.32, 0.5 if m > 88 else -0.5)

# CTA: big hit, the hook once more over a happy groove, final chord.
add(whoosh(1.2), 21.9, 0.6)
add(boom(), 23.0, 0.45)
add(pad([38, 50, 57, 62, 66, 69, 74], 4.4, attack=0.05, release=1.2), 23.0, 0.9)
for k, m in enumerate([74, 78, 81, 86, 81, 86]):
    add(bell(m, 1.4), 23.0 + 0.3 + k * 0.12, 0.3, -0.5 + k * 0.2)
cta = [74, _, 78, 81, _, 78, 81, 86, _, 85, 83, 81, _, 78, 76, 74]
for k in range(16):
    t = 23.0 + k * E8
    if k % 2 == 0:
        add(kick(), t, 0.5)
        add(bass(38 + (12 if k % 4 else 0)), t, 0.8)
    else:
        add(hat(), t, 1.0, 0.35)
    if k % 4 == 2:
        add(clap(), t, 0.8)
    if cta[k] is not None:
        add(pluck(cta[k], 0.9, bright=1.5), t, 0.5, 0.2)
end = 23.0 + 16 * E8
add(kick(1.2), end, 1.0)
add(clap(), end, 0.9)
add(bell(86, 3.0), end, 0.5)
add(bell(78, 3.0), end, 0.35, -0.3)
add(bell(74, 3.0), end, 0.35, 0.3)

# ---------- master ----------
fade = np.ones(N)
fi = int(0.05 * SR)
fade[:fi] = np.linspace(0, 1, fi)
fo = int(1.6 * SR)
fade[-fo:] = np.linspace(1, 0, fo) ** 1.5
mix = np.stack([L, R], 1) * fade[:, None]
mix = np.tanh(mix / np.abs(mix).max() * 1.6) / np.tanh(1.6) * 0.89  # gentle glue/limiting

with wave.open(sys.argv[1] if len(sys.argv) > 1 else "teva-ad.wav", "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())
