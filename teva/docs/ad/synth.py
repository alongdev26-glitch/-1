"""Small numpy synth shared by the ad soundtracks: instruments return mono float arrays at SR."""
import numpy as np

SR = 44100
rng = np.random.default_rng(7)


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)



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
