"""Generate the original soundtrack for the teva promo ad (no samples, no copyrighted music).

Warm pad + plucked melody in the Ahava Rabbah (freygish) mode on D, a soft frame-drum groove,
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


# ---------- score ----------
# Ahava Rabbah on D: D Eb F# G A Bb C. Tonic D major; Gm and Cm colour it.
D, Gm, Cm = [50, 57, 62, 66, 69], [43, 55, 58, 62, 67], [48, 55, 60, 63, 67]
sections = [  # (start, end, pad chord, melody notes cycled as eighths)
    (0.0, 3.4, D, None),
    (3.4, 7.2, Gm, [67, 70, 74, 75, 74, 70, 69, 67]),
    (7.2, 11.2, Cm, [72, 75, 79, 78, 75, 74, 72, 70]),
    (11.2, 15.2, D, [74, 75, 78, 79, 81, 79, 78, 75]),
    (15.2, 19.2, Gm, [79, 78, 75, 74, 70, 74, 75, 78]),
    (19.2, 21.1, Cm, [72, 75, 79, 75, 72, 70, 69, 67]),
    (21.1, 23.0, D, [66, 69, 74, 75, 78, 75, 74, 69]),
    (23.0, 28.0, D, None),
]

for start, end, chord, mel in sections:
    add(pad(chord, end - start + 0.4, attack=0.9 if start else 2.0), max(start - 0.3, 0), 0.9, -0.15)
    add(pad([c + 12 for c in chord[2:]], end - start + 0.4), max(start - 0.3, 0), 0.35, 0.35)
    if mel:
        step = 0.25
        k = 0
        t = start
        while t < end - 0.05:
            note = mel[k % len(mel)]
            if k % 8 == 7 and k // 8 % 2:  # small ornament: a grace note above
                add(pluck(note + 1, 0.4), t - 0.06, 0.25, 0.25)
            accent = 1.0 if k % 4 == 0 else 0.7
            add(pluck(note), t, 0.42 * accent, 0.25 if k % 2 else -0.05)
            k += 1
            t += step

# Intro: a rising bell line over the opening pad, then the logo shimmer.
for i, m in enumerate([62, 66, 69, 74, 78]):
    add(bell(m + 12), 0.35 + i * 0.32, 0.5, -0.4 + i * 0.2)
add(whoosh(1.2), 0.0, 0.5)

# Groove from the first feature scene to the CTA.
beat = 0.5
t = 3.4
i = 0
while t < 23.0 - 0.1:
    if i % 4 == 0:
        add(kick(), t, 0.85)
    if i % 4 == 2:
        add(frame_drum(), t, 0.7, 0.1)
    if i % 8 == 7:
        add(frame_drum(), t + 0.25, 0.4, -0.2)
    add(shaker(), t + 0.25, 0.6, 0.4)
    if i % 2:
        add(shaker(), t, 0.3, -0.4)
    t += beat
    i += 1

# Scene changes: whoosh into each one.
for s in (3.4, 7.2, 11.2, 15.2, 19.2):
    add(whoosh(0.9), s - 0.7, 0.55, 0.0)
    add(kick(1.1), s, 0.5)

# Badge pops: bright chimes from the mode.
for s, m in ((5.0, 86), (5.4, 81), (8.9, 82), (12.9, 86), (16.8, 81), (17.2, 86), (20.8, 78)):
    add(bell(m, 1.2), s, 0.3, 0.5 if m > 82 else -0.5)

# CTA: impact, rising whoosh, chord swell and a bell motif under the button.
add(whoosh(1.4), 21.8, 0.7)
add(boom(), 23.0, 0.9)
add(pad([38, 50, 57, 62, 66, 69, 74], 4.8, attack=0.3, release=1.0), 23.0, 1.1)
for j, (dt, m) in enumerate(((0.4, 74), (0.5, 78), (0.6, 81), (0.7, 86), (0.8, 81), (0.9, 86))):
    add(bell(m, 2.0), 23.0 + dt, 0.25, -0.5 + j * 0.2)
for j, m in enumerate([74, 75, 78, 79, 81, 79, 78, 74]):
    add(pluck(m, 2.0, bright=1.4), 24.2 + j * 0.3, 0.45, 0.15)
add(bell(86, 3.5), 26.6, 0.45)
add(bell(74, 3.5), 26.6, 0.35, -0.3)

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
