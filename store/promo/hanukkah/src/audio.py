# Synthesizes the Hanukkah promo soundtrack: an original tune in D minor plus sound effects
# synced to hanukkah.html (bells as the candles light, the dreidel spin, coins, the logo slam).
# Usage: python3 audio.py out.wav
import sys, wave
import numpy as np

SR = 44100
DUR = 17.0
N = int(SR * DUR)
out = np.zeros((N, 2))
rnd = np.random.default_rng(8)


def add(t0, x, g=1.0, pan=0.0):
    i0 = int(t0 * SR); x = x[: max(0, N - i0)]
    out[i0:i0 + len(x), 0] += x * g * (1 - max(0, pan))
    out[i0:i0 + len(x), 1] += x * g * (1 + min(0, pan))


def midi(m): return 440 * 2 ** ((m - 69) / 12)


def tone(f, dur, decay, harm=((1, 1),), attack=0.004, vib=0.0):
    t = np.arange(int(dur * SR)) / SR
    e = np.minimum(1, t / attack) * np.exp(-t / decay)
    ph = 2 * np.pi * f * t + vib * np.sin(2 * np.pi * 5.5 * t)
    return e * sum(g * np.sin(ph * h) for h, g in harm)


def noise(dur, decay, color=0.0):
    n = int(dur * SR); w = rnd.uniform(-1, 1, n)
    if color: w = np.diff(w, prepend=0) * color + w * (1 - color)   # brighter
    return w * np.exp(-np.arange(n) / (decay * SR))


def sweep(f0, f1, dur, decay):
    n = int(dur * SR); k = np.arange(n) / n
    ph = np.cumsum(2 * np.pi * f0 * (f1 / f0) ** k / SR)
    return np.sin(ph) * np.exp(-np.arange(n) / (decay * SR))


def kick(t, g=0.9): add(t, sweep(130, 42, 0.3, 0.1), g)
def clap(t, g=0.25): add(t, noise(0.15, 0.04, 0.8), g)
def hat(t, g=0.07, pan=0.25): add(t, noise(0.05, 0.01, 1.0), g, pan)
def bell(t, m, g=0.15, pan=0.0): add(t, tone(midi(m), 1.2, 0.35, ((1, 1), (2.01, 0.5), (3.99, 0.2), (5.4, 0.08)), attack=0.002), g, pan)
def pluck(t, m, g=0.14, pan=0.0, d=0.25): add(t, tone(midi(m), d * 2.2, d, ((1, 1), (2, 0.5), (3, 0.3), (4, 0.12)), attack=0.003), g, pan)
def bass(t, m, d=0.4, g=0.3): add(t, tone(midi(m), d, 0.25, ((1, 1), (2, 0.4), (3, 0.1)), attack=0.008), g)
def pad(t, ms, dur, g=0.045):
    for k, m in enumerate(ms): add(t, tone(midi(m), dur, dur * 0.7, ((1, 1), (2, 0.25)), attack=0.4, vib=0.003), g, (k - 1) * 0.3)
def coin(t, g=0.09, pan=0.0):
    f = 2400 + rnd.uniform(0, 1500); add(t, tone(f, 0.25, 0.06, ((1, 1), (1.47, 0.6), (2.1, 0.3)), attack=0.001), g, pan)


# ---- intro (0–3.9): night pad, a bell for each flame ----
pad(0, [50, 57, 62], 4.2)
add(0.7, noise(0.5, 0.15, 0.2) * np.linspace(0, 1, int(0.5 * SR)) ** 2, 0.05)   # match strike
bell(0.75, 81, 0.13)
scale = [62, 64, 65, 67, 69, 70, 73, 74]           # D harmonic minor, up to the octave
for i, m in enumerate(scale): bell(1.35 + i * 0.3, m + 12, 0.12, pan=-0.6 + i * 0.17)

# ---- groove (3.9–17): 120 BPM, Dm – Gm – A – Dm ----
B = 0.5
chords = [(50, [62, 65, 69]), (55, [62, 67, 70]), (57, [61, 64, 69]), (50, [62, 65, 69])]
start = 3.9
bar = 0
t = start
while t < DUR - 0.2:
    root, ch = chords[bar % 4]
    for b in range(4):
        tb = t + b * B
        if tb >= DUR - 0.2: break
        kick(tb, 0.75 if b % 2 == 0 else 0.5)
        if b % 2: clap(tb)
        hat(tb + B / 2); hat(tb + B / 4, 0.04, -0.25); hat(tb + 3 * B / 4, 0.04, -0.25)
        bass(tb, root - 12 + (7 if b == 2 else 0))
        for k, m in enumerate(ch): pluck(tb + B / 2, m, 0.05, (k - 1) * 0.4, 0.12)
    pad(t, ch, 4 * B, 0.03)
    t += 4 * B; bar += 1

# melody (beats from start): an original line, two 4-bar phrases
mel = [(0, 69, 1), (1, 70, .5), (1.5, 69, .5), (2, 67, .5), (2.5, 65, .5), (3, 64, 1),
       (4, 67, .5), (4.5, 69, .5), (5, 70, 1), (6, 69, .5), (6.5, 67, .5), (7, 65, 1),
       (8, 64, .5), (8.5, 65, .5), (9, 67, .5), (9.5, 69, .5), (10, 73, 1), (11, 69, 1),
       (12, 74, 1.5), (13.5, 73, .5), (14, 74, 2),
       (16, 69, 1), (17, 70, .5), (17.5, 69, .5), (18, 67, .5), (18.5, 65, .5), (19, 64, 1),
       (20, 65, .5), (20.5, 67, .5), (21, 69, 1), (22, 73, .5), (22.5, 76, .5), (23, 74, 1)]
for b, m, d in mel:
    tb = start + b * B
    if tb < DUR - 0.3: add(tb, tone(midi(m + 12), d * B * 1.6, d * B * 0.7, ((1, 1), (2, 0.35), (3, 0.15)), attack=0.01, vib=0.004), 0.09)

# ---- dreidel (5–8.6) ----
add(5.45, sweep(180, 60, 0.25, 0.08), 0.5)                        # lands
n = int(1.6 * SR); tt = np.arange(n) / SR
whirr = rnd.uniform(-1, 1, n) * (0.5 + 0.5 * np.sin(2 * np.pi * (28 - 16 * tt / 1.6) * tt)) * np.linspace(1, 0.2, n)
add(5.4, whirr, 0.06)
add(7.0, sweep(500, 1200, 0.15, 0.08), 0.12)                    # gimel!
for i in range(22): coin(7.05 + i * 0.045 + rnd.uniform(0, 0.03), 0.08, rnd.uniform(-0.7, 0.7))

# ---- phone in (8.6), gelt rain clinks ----
add(8.55, noise(0.4, 0.12, 0.3) * np.linspace(0.2, 1, int(0.4 * SR)), 0.08)
for i in range(30): coin(8.9 + i * 0.27 + rnd.uniform(0, 0.1), 0.035, rnd.uniform(-0.8, 0.8))

# ---- end: logo slam (12.82), CTA pop (14.1) ----
add(12.5, noise(0.35, 0.3, 0.4) * np.linspace(0, 1, int(0.35 * SR)) ** 2, 0.12)
kick(12.82, 1.1); add(12.82, noise(1.4, 0.45, 0.9), 0.12)
for i, m in enumerate([74, 78, 81, 86]): bell(13.05 + i * 0.08, m, 0.08, (i - 1.5) * 0.4)
add(14.1, sweep(300, 900, 0.12, 0.05), 0.2)
pad(15.9, [62, 65, 69, 74], 1.1, 0.04)

# fade out and normalize
fade = np.ones(N); fl = int(0.6 * SR); fade[-fl:] = np.linspace(1, 0, fl)
out *= fade[:, None]
out = np.tanh(out / np.max(np.abs(out)) * 1.3) * 0.89
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype('<i2').tobytes())
print('wrote', sys.argv[1])
