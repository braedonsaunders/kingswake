"""Measures a recording: pitch, noise floor, bandwidth. Used to choose voices and to check takes."""
import subprocess
import numpy as np


def load(path, rate=16000):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(rate), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def db(x):
    return 20 * np.log10(max(float(x), 1e-6))


def frames(w, n=400):
    m = len(w) // n
    return np.sqrt((w[:m * n].reshape(m, n) ** 2).mean(1)) if m else np.zeros(1)


def pitch(w):
    out = []
    for i in range(0, len(w) - 1024, 640):
        f = w[i:i + 1024] * np.hanning(1024)
        if np.sqrt((f ** 2).mean()) < .015: continue
        a = np.correlate(f, f, 'full')[1023:]
        k = 40 + int(a[40:260].argmax())
        if a[k] > .5 * a[0]: out.append(16000 / k)
    return (float(np.median(out)), float(np.std(np.log2(out)) * 12)) if len(out) > 5 else (0, 0)


def measure(path):
    w = load(path)
    r = frames(w)
    s = np.abs(np.fft.rfft(load(path, 44100)[:44100 * 12])) ** 2
    c = np.cumsum(s) / max(s.sum(), 1e-9)
    f0, spread = pitch(w)
    return dict(seconds=round(len(w) / 16000, 2), f0=round(f0), spread=round(spread, 1),
                loud=round(db(np.percentile(r, 90)), 1), floor=round(db(np.percentile(r, 4)), 1),
                roll=round(float(np.searchsorted(c, .995) / len(s) * 22050)), peak=round(float(np.abs(w).max()), 2))
