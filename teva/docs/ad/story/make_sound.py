"""Soundtrack + Hebrew voiceover for the story ad (story/index.html). Times match the shots there.

Music follows the story: quiet B minor while the boy struggles, a lift when dad brings the app,
an upbeat D major groove over the app and the learning montage, a warm swell at the bar mitzvah,
and a bright end card. The music ducks under the voiceover clips in vo/ (generated with Gemini TTS).

    python3 make_sound.py story.wav
"""
import os
import sys
import wave

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from synth import *  # noqa: E402,F401,F403

HERE = os.path.dirname(os.path.abspath(__file__))
DUR = 43.4
N = int(SR * DUR)
L = np.zeros(N)
R = np.zeros(N)


def add(sig, t, gain=1.0, pan=0.0, L=L, R=R):
    i = int(t * SR)
    if i >= N:
        return
    sig = sig[: N - i] * gain
    L[i : i + len(sig)] += sig * np.sqrt((1 - pan) / 2)
    R[i : i + len(sig)] += sig * np.sqrt((1 + pan) / 2)


_ = None
CH = {'D': [50, 57, 62, 66, 69], 'G': [43, 55, 59, 62, 67], 'A': [45, 57, 61, 64, 69],
      'Bm': [47, 54, 59, 62, 66], 'Em': [40, 52, 55, 59, 64], 'F#': [42, 54, 58, 61, 66]}

# 1–2. The struggle (0–10.6): sparse, slow, B minor.
for t, name, ln in ((0.0, 'Bm', 3.2), (3.0, 'G', 3.2), (6.0, 'Em', 2.4), (8.2, 'F#', 2.6)):
    add(pad(CH[name], ln, attack=1.0, release=1.2), t, 0.75, -0.2)
for t, m in ((0.6, 71), (1.6, 74), (2.6, 73), (3.6, 71), (4.8, 67), (5.8, 66),
             (7.0, 64), (7.6, 67), (8.6, 66), (9.6, 70)):
    add(bell(m, 2.2), t, 0.32, 0.25)
    add(pluck(m - 12, 1.6, bright=0.6), t, 0.22, -0.2)

# 3. Lift (10.6–14.2): riser into the golden flash, a D major sparkle and the logo chime.
add(whoosh(1.4), 9.6, 0.5)
add(pad(CH['D'], 3.8, attack=0.4, release=0.8), 10.6, 0.8, -0.1)
for k, m in enumerate([62, 66, 69, 74, 78, 81, 86]):
    add(bell(m + 12 if m < 74 else m, 1.6), 11.6 + k * 0.09, 0.3, -0.6 + k * 0.2)
add(bell(86, 2.5), 11.8, 0.4)
add(whoosh(0.9), 13.4, 0.45)
for k in range(4):
    add(clap(), 14.2 - 4 * 0.245 + k * 0.245, 0.3 + k * 0.1, 0.2)

# 4–5. App + montage (14.2–31): upbeat groove, 122 bpm, eight bars.
BEAT = 0.49
E8 = BEAT / 2
T0 = 14.2
bars = ['D', 'G', 'Bm', 'A', 'D', 'G', 'Em', 'A']
hook = [
    [74, _, 78, 81, _, 78, 76, 74], [79, _, 78, 76, _, 74, 71, _],
    [74, _, 78, _, 81, _, 83, 81], [81, 79, 78, 76, _, 73, 76, _],
    [74, _, 78, 81, _, 78, 76, 74], [79, _, 83, 81, _, 79, 78, _],
    [76, _, 79, _, 83, _, 79, 76], [78, 76, 73, 76, _, 81, _, _],
]
for b, name in enumerate(bars):
    bt = T0 + b * 4 * BEAT
    add(pad(CH[name], 4 * BEAT + 0.1, attack=0.15, release=0.4), bt, 0.4, -0.2)
    root = CH[name][0]
    for q in range(4):
        t = bt + q * BEAT
        add(kick(), t, 0.5)
        add(bass(root), t, 0.85)
        add(bass(root + 12), t + E8, 0.7)
        add(hat(open_=(q == 3)), t + E8, 1.0, 0.35)
        add(hat(), t, 0.5, -0.35)
        if q in (1, 3):
            add(clap(), t, 0.8, 0.05)
    for k, m in enumerate(hook[b]):
        if m is not None:
            add(pluck(m, 0.9, bright=1.5), bt + k * E8, 0.48 if k % 2 == 0 else 0.36, 0.2)
            add(bell(m + 12, 0.6), bt + k * E8, 0.06, -0.3)
# Montage cuts land on chimes; then a short roll into the bar mitzvah.
for s, m in ((22.3, 86), (24.4, 88), (26.5, 90), (28.6, 93)):
    add(bell(m, 1.0), s, 0.28)
end = T0 + 8 * 4 * BEAT
for k in range(6):
    add(clap(), end + k * (E8 / 2), 0.2 + k * 0.08, -0.1)
add(whoosh(1.0), 30.2, 0.5)

# 6. Bar mitzvah (31–37.4): warm swell, no drums, a singing bell line.
add(boom(), 31.0, 0.35)
for t, name, ln in ((31.0, 'D', 1.8), (32.6, 'G', 1.8), (34.2, 'Bm', 1.6), (35.8, 'A', 1.8)):
    add(pad(CH[name] + [CH[name][2] + 12], ln, attack=0.5, release=1.0), t, 0.95, -0.1)
for t, m in ((31.2, 74), (31.8, 78), (32.6, 79), (33.4, 78), (34.2, 74), (35.0, 76), (35.8, 73), (36.6, 76)):
    add(bell(m, 2.4), t, 0.34, 0.2)
    add(pluck(m, 1.4, bright=1.0), t, 0.25, -0.2)

# 7. End card (37.4–43.4): bright hit, a bar of the hook, final chord.
add(whoosh(0.8), 36.7, 0.5)
add(kick(1.2), 37.4, 0.8)
add(pad([38, 50, 57, 62, 66, 69, 74], 4.6, attack=0.05, release=1.4), 37.4, 0.9)
cta = [74, _, 78, 81, _, 78, 81, 86, _, 85, 83, 81, _, 78, 76, 74]
for k in range(16):
    t = 37.4 + k * E8
    if k % 2 == 0:
        add(kick(), t, 0.45)
        add(bass(38 + (12 if k % 4 else 0)), t, 0.75)
    else:
        add(hat(), t, 1.0, 0.35)
    if k % 4 == 2:
        add(clap(), t, 0.7)
    if cta[k] is not None:
        add(pluck(cta[k], 0.9, bright=1.5), t, 0.45, 0.2)
fin = 37.4 + 16 * E8
add(kick(1.2), fin, 0.9)
for m, p in ((86, 0), (78, -0.3), (74, 0.3)):
    add(bell(m, 3.0), fin, 0.4, p)

# ---------- voiceover + ducking ----------
VO = {'1': 1.0, '2': 6.6, '3': 14.7, '4': 22.5, '5': 31.8, '6': 38.0}
voice = np.zeros(N)
for k, t in VO.items():
    with wave.open(os.path.join(HERE, 'vo', f'{k}.wav')) as w:
        sr, ch = w.getframerate(), w.getnchannels()
        x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float) / 32768
    if ch == 2:
        x = x.reshape(-1, 2).mean(1)
    x = np.interp(np.arange(int(len(x) * SR / sr)) / SR, np.arange(len(x)) / sr, x)
    x /= np.abs(x).max()
    i = int(t * SR)
    voice[i : i + len(x)] += x[: N - i]

# Duck the music by ~9 dB while the narrator speaks (smoothed so it breathes, not pumps).
active = np.convolve(np.abs(voice) > 0.02, np.ones(int(0.25 * SR)), 'same') > 0
win = int(0.12 * SR)
duck = 1 - 0.65 * np.convolve(active.astype(float), np.ones(win) / win, 'same')
music = np.stack([L, R], 1) * duck[:, None]
music = music / np.abs(music).max() * 0.55
mix = music + voice[:, None] * 0.8

fade = np.ones(N)
fade[: int(0.05 * SR)] = np.linspace(0, 1, int(0.05 * SR))
fo = int(1.8 * SR)
fade[-fo:] = np.linspace(1, 0, fo) ** 1.5
mix *= fade[:, None]
mix = np.tanh(mix / np.abs(mix).max() * 1.4) / np.tanh(1.4) * 0.9

with wave.open(sys.argv[1] if len(sys.argv) > 1 else 'story.wav', 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())
