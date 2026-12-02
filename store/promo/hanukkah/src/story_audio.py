# Soundtrack for story.html (the empty-shelf Hanukkah ad): original music plus synced effects.
# Usage: python3 story_audio.py out.wav
import sys, wave
import numpy as np

SR = 44100
DUR = 24.0
N = int(SR * DUR)
out = np.zeros((N, 2))
rnd = np.random.default_rng(12)


def add(t0, x, g=1.0, pan=0.0):
    i0 = int(t0 * SR); x = x[: max(0, N - i0)]
    out[i0:i0 + len(x), 0] += x * g * (1 - max(0, pan))
    out[i0:i0 + len(x), 1] += x * g * (1 + min(0, pan))


def midi(m): return 440 * 2 ** ((m - 69) / 12)


def tone(f, dur, decay, harm=((1, 1),), attack=0.004, vib=0.0, glide=1.0):
    t = np.arange(int(dur * SR)) / SR
    e = np.minimum(1, t / attack) * np.exp(-t / decay)
    fr = f * glide ** (t / dur)
    ph = 2 * np.pi * np.cumsum(fr) / SR + vib * np.sin(2 * np.pi * 5.5 * t)
    return e * sum(g * np.sin(ph * h) for h, g in harm)


def noise(dur, decay, bright=0.0):
    n = int(dur * SR); w = rnd.uniform(-1, 1, n)
    if bright: w = np.diff(w, prepend=0) * bright + w * (1 - bright)
    return w * np.exp(-np.arange(n) / (decay * SR))


def lowpass(x, k):
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x): acc += k * (v - acc); y[i] = acc
    return y


def sweep(f0, f1, dur, decay):
    n = int(dur * SR); k = np.arange(n) / n
    return np.sin(np.cumsum(2 * np.pi * f0 * (f1 / f0) ** k / SR)) * np.exp(-np.arange(n) / (decay * SR))


def kick(t, g=0.8): add(t, sweep(130, 42, 0.3, 0.1), g)
def clap(t, g=0.22): add(t, noise(0.15, 0.04, 0.8), g)
def hat(t, g=0.06, pan=0.25): add(t, noise(0.05, 0.01, 1.0), g, pan)
def bell(t, m, g=0.14, pan=0.0): add(t, tone(midi(m), 1.2, 0.35, ((1, 1), (2.01, 0.5), (3.99, 0.2), (5.4, 0.08)), attack=0.002), g, pan)
def pluck(t, m, g=0.12, pan=0.0, d=0.2): add(t, tone(midi(m), d * 2.2, d, ((1, 1), (2, 0.5), (3, 0.3), (4, 0.12)), attack=0.003), g, pan)
def bass(t, m, d=0.35, g=0.3): add(t, tone(midi(m), d, 0.2, ((1, 1), (2, 0.4), (3, 0.1)), attack=0.008), g)
def pop(t, g=0.25, f=500): add(t, sweep(f, f * 2.4, 0.09, 0.04), g)
def step(t, g=0.16): add(t, lowpass(noise(0.08, 0.02), 0.25), g * 3)
def click(t, g=0.09): add(t, noise(0.02, 0.004, 1.0), g, rnd.uniform(-0.3, 0.3))
def lead(t, m, d, g=0.085): add(t, tone(midi(m), d * 1.4, d * 0.7, ((1, 1), (2, 0.35), (3, 0.15)), attack=0.01, vib=0.004), g)
def groove(t0, t1, bpm, chords, melody=(), kickon=True):
    B = 60 / bpm; t = t0; bar = 0
    while t < t1 - 0.1:
        root, ch = chords[bar % len(chords)]
        for b in range(4):
            tb = t + b * B
            if tb >= t1 - 0.1: break
            if kickon: kick(tb, 0.7 if b % 2 == 0 else 0.45)
            if b % 2: clap(tb)
            hat(tb + B / 2); hat(tb + B / 4, 0.03, -0.25); hat(tb + 3 * B / 4, 0.03, -0.25)
            bass(tb, root - 12 + (7 if b == 2 else 0))
            for k, m in enumerate(ch): pluck(tb + B / 2, m, 0.045, (k - 1) * 0.4, 0.1)
        t += 4 * B; bar += 1
    for b, m, d in melody:
        tb = t0 + b * B
        if tb < t1 - 0.2: lead(tb, m + 12, d * B)


# ---- 0–5.7: playful intro (D major, light, no kick) ----
I, IV, V, vi = (50, [62, 66, 69]), (55, [62, 67, 71]), (57, [61, 64, 69]), (59, [62, 66, 71])
groove(0.1, 5.7, 120, [I, IV, V, I], [(0, 66, .5), (.5, 69, .5), (1, 74, 1), (2, 73, .5), (2.5, 71, .5), (3, 69, 1),
                                       (4, 67, .5), (4.5, 71, .5), (5, 74, 1), (6, 73, .5), (6.5, 71, .5), (7, 69, 1), (8, 66, .5), (8.5, 69, .5), (9, 71, .5), (9.5, 73, .5), (10, 74, 1)], kickon=False)
for i in range(9): step(0.2 + 0.349 * i + 0.17)                      # walking to the store
pop(0.75, 0.2)                                                         # speech bubble
bell(3.35, 88, 0.12); bell(3.5, 84, 0.12)                              # shop door bell
for i in range(3): step(4.0 + 0.349 * i + 0.17)                       # walking in
add(5.27, sweep(110, 50, 0.3, 0.12), 0.7); add(5.27, noise(0.2, 0.05), 0.15)   # stamp thud
# ---- 5.7: the sad trombone (sold out!) ----
for i, (m, d) in enumerate([(58, .35), (57, .35), (56, .35), (55, 1.1)]):
    add(5.75 + i * 0.36, tone(midi(m), d, d * 0.9, ((1, 1), (2, .6), (3, .4), (4, .2)), attack=0.03, vib=0.02 if i == 3 else 0.004, glide=0.97 if i == 3 else 1), 0.13)
add(5.75, noise(0.5, 0.2, 0.9), 0.04)
# ---- 8.35: the idea ----
for i, m in enumerate([74, 78, 81, 86]): bell(8.38 + i * 0.07, m, 0.1, (i - 1.5) * 0.3)
add(9.3, noise(0.3, 0.1, 0.5) * np.linspace(0.2, 1, int(0.3 * SR)), 0.07)   # phone out
# ---- 8.35–24: the happy groove ----
groove(8.35, 24, 124, [I, vi, IV, V], [(4, 69, .5), (4.5, 71, .5), (5, 73, .5), (5.5, 74, .5), (6, 76, 1), (7, 74, 1),
       (8, 78, 1.5), (9.5, 76, .5), (10, 74, 1), (11, 73, 1), (12, 71, .5), (12.5, 73, .5), (13, 74, .5), (13.5, 76, .5), (14, 78, 2),
       (16, 81, 1), (17, 78, .5), (17.5, 76, .5), (18, 74, 1), (19, 76, 1), (20, 78, 1.5), (21.5, 76, .5), (22, 74, 2),
       (24, 69, .5), (24.5, 71, .5), (25, 73, .5), (25.5, 74, .5), (26, 76, 1), (27, 78, 1), (28, 81, 1.5), (29.5, 78, .5), (30, 74, 2)])
# ---- app store ----
add(10.55, noise(0.4, 0.12, 0.3) * np.linspace(0.2, 1, int(0.4 * SR)), 0.08)
for i in range(8): click(11.1 + i * 1.1 / 8)
pop(12.3, 0.18, 700)
pop(13.12, 0.25, 400)                                                  # tap: install
n = int(1.3 * SR); tt = np.arange(n) / SR
add(13.3, np.sin(2 * np.pi * np.cumsum(300 + 500 * tt / 1.3) / SR) * 0.5 * (0.6 + 0.4 * np.sin(2 * np.pi * 12 * tt)), 0.05)
for i, m in enumerate([79, 83, 86]): bell(14.6 + i * 0.09, m, 0.11)  # installed
pop(15.12, 0.25, 400)                                                  # tap: open
add(15.35, sweep(300, 1400, 0.4, 0.3), 0.08)
# ---- family: confetti pops ----
for i in range(6): pop(16.35 + i * 0.13, 0.12, 600 + 120 * i)
add(16.35, noise(1.2, 0.4, 0.95), 0.05)
# ---- end: logo slam, CTA ----
add(19.9, noise(0.35, 0.3, 0.4) * np.linspace(0, 1, int(0.35 * SR)) ** 2, 0.1)
kick(20.22, 1.1); add(20.22, noise(1.4, 0.45, 0.9), 0.1)
for i, m in enumerate([74, 78, 81, 86]): bell(20.45 + i * 0.08, m, 0.08, (i - 1.5) * 0.4)
add(21.3, sweep(300, 900, 0.12, 0.05), 0.18)

fade = np.ones(N); fl = int(0.7 * SR); fade[-fl:] = np.linspace(1, 0, fl)
out *= fade[:, None]
out = np.tanh(out / np.max(np.abs(out)) * 1.3) * 0.89
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype('<i2').tobytes())
print('wrote', sys.argv[1])
