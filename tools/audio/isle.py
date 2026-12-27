"""The voices of the Manitou Islands, made from nothing: air in stone pipes, wood on a dry hinge, a wet barrel organ.

  python isle.py        writes the takes to WORK/original. Then: python sounds.py isle-howl isle-kettle ... builds them.

Every voice goes through the same thing, a pipe in the rock some forty metres long with the lake at the far end.
"""
import json, subprocess
import numpy as np
from eleven import GAME, WORK
from hear import load

RATE, OUT = 44100, WORK / 'original'
rng = np.random.default_rng(1904)


def T(s): return np.arange(int(s * RATE)) / RATE
def tone(f): return np.cumsum(f) / RATE * 2 * np.pi
def ease(t, *points):
    """A smooth line through (time, value) points."""
    x, y = zip(*points)
    k = np.clip(np.searchsorted(x, t, 'right') - 1, 0, len(x) - 2)
    x, y = np.array(x, float), np.array(y, float)
    u = np.clip((t - x[k]) / np.maximum(1e-6, x[k + 1] - x[k]), 0, 1)
    return y[k] + (y[k + 1] - y[k]) * u * u * (3 - 2 * u)
def drift(n, hz):
    """Slow noise, about one wide, changing hz times a second."""
    m = int(n / RATE * hz) + 4
    return np.interp(np.arange(n) / RATE * hz, np.arange(m), rng.standard_normal(m))
def through(w, curve):
    """A filter given as gain over frequency."""
    n = len(w) + RATE // 2
    return np.fft.irfft(np.fft.rfft(w, n) * curve(np.fft.rfftfreq(n, 1 / RATE)), n)[:len(w)]
def band(w, f, q): return through(w, lambda x: 1 / np.sqrt(1 + (q * (x / f - f / np.maximum(x, 1))) ** 2))
def low(w, f, n=2): return through(w, lambda x: 1 / (1 + (x / f) ** 2) ** (n / 2))
def high(w, f, n=2): return through(w, lambda x: (x / f) ** n / (1 + (x / f) ** 2) ** (n / 2))
def noise(n): return rng.standard_normal(n)
def norm(w): return w / max(1e-9, np.abs(w).max())


def rock(w, wet=.6, tail=2.6, root=62, dull=2600, hum=.13):
    """Up the pipe: a long dull echo that hums at the pipe's own notes."""
    n = int(tail * RATE)
    t = np.arange(n) / RATE
    e = low(noise(n), dull) * np.exp(-t * 3.2 / tail * 1.6)
    for k in range(1, 9): e += hum / k ** .7 * np.sin(2 * np.pi * root * (2 * k - 1) * t + k) * np.exp(-t * (2.2 + .5 * k)) * np.std(e)
    e[: int(.004 * RATE)] *= np.linspace(0, 1, int(.004 * RATE))
    e /= np.sqrt((e ** 2).sum())
    m = len(w) + n
    out = np.fft.irfft(np.fft.rfft(w, m) * np.fft.rfft(e, m), m)
    dry = np.concatenate([w, np.zeros(n)])
    return dry * (1 - wet) + out * wet * np.std(w) / max(1e-9, np.std(out[: len(w)])) * 1.1


def vocal(f0, forms, breath=.12, rough=.02):
    """A throat: buzz and breath through moving formants. forms: list of (freq line, width, gain)."""
    n = len(f0)
    ph = tone(f0 * (1 + rough * drift(n, 30)))
    buzz = sum(np.sin(k * ph) / k ** 1.05 for k in range(1, 42))
    src = buzz + breath * 9 * high(noise(n), 300) / 3
    out, step = np.zeros(n + 4096), 1024
    win = np.hanning(2048)
    x = np.fft.rfftfreq(4096, 1 / RATE)
    for i in range(0, n - 2048, step):
        g = sum(a / (1 + ((x - f[i]) / b) ** 2) for f, b, a in forms)
        out[i:i + 4096] += np.fft.irfft(np.fft.rfft(src[i:i + 2048] * win, 4096) * g)
    return out[:n]


def kettle(i):
    """Swell under the floor: a breath in, a run of gulps, a breath out."""
    n = int(4.4 * RATE); t = T(4.4)[:n]
    air = band(noise(n), 190 + 25 * i, 5) * ease(t, (0, 0), (.9, 1), (1.6, .25), (2.4, .2), (3.2, .9), (4.3, 0)) * 1.4
    air += .5 * band(noise(n), 560, 4) * ease(t, (0, 0), (.8, .6), (1.7, 0), (2.6, 0), (3.1, .7), (4, 0))
    w = air * .5
    for _ in range(34):
        at, f, d = 1.1 + 2 * rng.beta(1.6, 1.8), 130 * 2 ** (rng.random() * 2.1), .05 + .12 * rng.random()
        m = int(d * 3 * RATE); u = np.arange(m) / RATE; a = int(at * RATE)
        if a + m < n: w[a:a + m] += (.2 + .5 * rng.random()) * np.sin(tone(f * (1 + .45 * u / d))) * np.exp(-u / d * 1.7) * np.minimum(1, u / .006)
    return rock(low(w, 2400), .5, 2, 74)


def oldman(i):
    """A door the size of a barn on a hinge nobody has greased since 1920."""
    L = [4.6, 3.8, 5.2][i]; t = T(L); n = len(t)
    f = ease(t, (0, 88), (.25 * L, 118 - 10 * i), (.55 * L, 74), (.8 * L, 97), (L, 58))
    f *= 1 + .05 * drift(n, 9)
    grip = np.clip(.75 + .5 * drift(n, 13), .1, 1.4)
    w = vocal(f, [(np.full(n, 330.) + 60 * drift(n, 3), 70, 1), (ease(t, (0, 700), (L / 2, 980), (L, 620)), 90, .6), (np.full(n, 2300.), 200, .1)], .05, .05)
    w *= grip * ease(t, (0, 0), (.12 * L, 1), (.5 * L, .55), (.7 * L, 1), (L, 0))
    return rock(norm(w), .5, 2.8, 58, 2600, .1)


def pipe(f, d, chiff=.12):
    """One stopped organ pipe with a leak in it."""
    n = int((d + .12) * RATE); t = np.arange(n) / RATE
    ph = tone(f * (1 + .004 * np.sin(2 * np.pi * 5.2 * t + f)))
    w = np.sin(ph) + .32 * np.sin(3 * ph) + .12 * np.sin(2 * ph) + .09 * np.sin(5 * ph) + .03 * np.sin(7 * ph)
    e = np.minimum(1, t / .035) * np.clip((d + .07 - t) / .07, 0, 1)
    return (w + chiff * band(noise(n), min(9000, 2.6 * f), 3) * np.exp(-t * 26) * 2 + .02 * band(noise(n), 2 * f, 4)) * e


def midi(m): return 440 * 2 ** ((m - 69) / 12)
# A waltz in A minor, sixteen bars of eight and then eight to turn round on. (note, beats) by bars.
AIR = [[(76, 2), (74, 1)], [(72, 2), (71, 1)], [(69, 1), (72, 1), (76, 1)], [(81, 3)], [(80, 2), (77, 1)], [(76, 2), (74, 1)], [(71, 1), (74, 1), (77, 1)], [(76, 3)],
       [(76, 2), (74, 1)], [(72, 2), (71, 1)], [(69, 1), (72, 1), (76, 1)], [(84, 2), (81, 1)], [(83, 1), (80, 1), (76, 1)], [(77, 1), (74, 1), (71, 1)], [(69, 3)], [(69, 2), (76, 1)],
       [(77, 2), (81, 1)], [(84, 2), (81, 1)], [(79, 2), (76, 1)], [(79, 3)], [(77, 1), (76, 1), (74, 1)], [(72, 1), (71, 1), (69, 1)], [(68, 1), (71, 1), (74, 1)], [(76, 3)]]
BASS = [(45, 60, 64), (45, 60, 64), (45, 60, 64), (45, 60, 64), (40, 59, 62), (40, 59, 62), (40, 56, 62), (45, 60, 64), (45, 60, 64), (45, 60, 64), (45, 60, 64), (41, 57, 60), (40, 56, 62), (40, 56, 62), (45, 60, 64), (45, 60, 64),
        (41, 57, 60), (41, 57, 60), (43, 59, 62), (48, 60, 64), (41, 57, 62), (45, 60, 64), (40, 56, 62), (40, 56, 59)]


def organ(bars, beat=.42, age=1.):
    """Bars of it on a small street organ. age: how out of tune and short of breath."""
    n = int(len(bars) * 3 * beat * RATE); w = np.zeros(n + RATE)
    sour = {m: (1 + .006 * age * rng.standard_normal()) for m in range(30, 100)}
    def put(m, at, d, v):
        x = pipe(midi(m) * sour[m], d) * v; a = int(at * RATE); w[a:a + len(x)] += x[: len(w) - a]
    for i, b in enumerate(bars):
        at = i * 3 * beat; r, x, y = BASS[b]
        put(r, at, beat * .8, .55)
        for k in (1, 2): put(x, at + k * beat, beat * .42, .26); put(y, at + k * beat, beat * .42, .24)
        u = at
        for m, k in AIR[b]:
            put(m, u, beat * k * .93, .62); put(m + 12, u, beat * k * .93, .13); u += beat * k
    w[:RATE] += w[n:]; w = w[:n]
    # The cylinder is turned by the swell, and the swell does not count.
    t = np.arange(n) / n * 2 * np.pi
    bend = (np.sin(t * 5) * .011 + np.sin(t * 8 + 1) * .007) * age * RATE * .11
    w = np.interp((np.arange(n) + bend) % n, np.arange(n + 1), np.append(w, w[0]))
    return w * (1 - .16 * age * (.5 + .5 * np.sin(t * 13 + 2)) ** 3)


def fiddler(i):
    """Three bars, from below, and then it goes back and does them again. It never gets to the fourth."""
    w = organ([0, 1, 2] if i == 0 else [8, 9, 10], .46, 1.6)
    w = w * ease(T(len(w) / RATE)[: len(w)], (0, 1), (len(w) / RATE * .86, 1), (len(w) / RATE, .0))
    n = len(w); w *= 1 + .3 * drift(n, 6) * .5
    return rock(low(high(w, 260), 1300, 3), .8, 3, 62, 1500)


def miner(i):
    """Knock. And then knock, knock. Iron on wood on rock, a long way down."""
    n = int(3.4 * RATE); w = np.zeros(n)
    for at, v in [(.05, 1), (1.45 + .12 * i, .8), (1.98 + .1 * i, .95)]:
        m = int(.5 * RATE); u = np.arange(m) / RATE
        x = np.sin(2 * np.pi * 84 * u * (1 - .15 * u)) * np.exp(-u * 17) + .6 * np.sin(2 * np.pi * 213 * u) * np.exp(-u * 30) + .35 * np.sin(2 * np.pi * 447 * u) * np.exp(-u * 46) + .5 * low(noise(m), 900) * np.exp(-u * 90)
        a = int(at * RATE); w[a:a + m] += v * x
    return rock(w, .5, 2.4, 66, 2200, .2)


def caller(i, whisper=False):
    """Two notes, the second lower, as anybody calls anybody in to supper."""
    L = 2.5; t = T(L); n = len(t); k = [1, .89, 1.12][i]
    f = ease(t, (0, 236 * k), (.18, 262 * k), (.85, 258 * k), (1.1, 208 * k), (2.0, 200 * k), (L, 176 * k)) * (1 + .012 * np.sin(2 * np.pi * 5.3 * t))
    F1 = ease(t, (0, 480), (.4, 640), (1, 420), (L, 340)); F2 = ease(t, (0, 900), (.4, 1080), (1, 1500), (1.5, 860), (L, 760))
    e = ease(t, (0, 0), (.16, 1), (.8, .9), (1.0, .35), (1.2, .85), (1.9, .6), (L, 0))
    if whisper:
        w = np.zeros(n); src = high(noise(n), 180); step = 512; x = np.fft.rfftfreq(2048, 1 / RATE); win = np.hanning(1024)
        for a in range(0, n - 2048, step):
            g = 1 / (1 + ((x - F1[a] * 1.15) / 90) ** 2) + .8 / (1 + ((x - F2[a] * 1.2) / 130) ** 2) + .35 / (1 + ((x - 2900) / 300) ** 2)
            w[a:a + 2048] += np.fft.irfft(np.fft.rfft(src[a:a + 1024] * win, 2048) * g)
        return rock(norm(w * e), .28, 1.2, 90, 4000)
    w = vocal(f, [(F1, 75, 1), (F2, 95, .5), (np.full(n, 2700.), 170, .16)], .5, .012)
    return rock(low(norm(w * e), 2400), .6, 3.4, 70, 2400, .07)


def beast(key, i, slow):
    """A call out of the game's own bank, slowed down until it is something else."""
    at = json.loads((GAME / 'public/sound/fx/index.json').read_text())[key]['at']; a, d = at[i % len(at)]
    x = load(GAME / f'public/sound/fx/{key}.mp3', RATE)[int(a * RATE):int((a + d) * RATE)]
    return np.interp(np.arange(0, len(x) - 1, slow), np.arange(len(x)), x)


def howl(i):
    """What people row away from. All five at once and a mile off, falling."""
    L = [8.5, 7.2, 9.0][i]; t = T(L); n = len(t); w = np.zeros(n)
    for k in range(9):
        r = rng.random(6); base = [110, 147, 156, 220, 233, 311, 330, 440, 466][k] * (1 + .03 * (r[0] - .5))
        a, b = .05 * L + .42 * L * r[1], L * (.7 + .28 * r[2])
        f = base * ease(t, (0, .7), (a + .35, .82), (a + 1.1, 1.12 + .12 * r[3]), ((a + b) / 2, 1.0), (b, .48 + .2 * r[4])) * (1 + .02 * np.sin(2 * np.pi * (4.4 + 2 * r[0]) * t + k) + .012 * drift(n, 8))
        e = ease(t, (0, 0), (a, 0), (a + 1.0, 1), ((a + b) / 2, .75), (b, 0), (L, 0))
        F1 = ease(t, (0, 420), (a + 1, 780 + 90 * r[5]), (b, 380)); F2 = ease(t, (0, 800), (a + 1, 1250 + 200 * r[3]), (b, 760))
        w += norm(vocal(f, [(F1, 110, 1), (F2, 140, .7), (np.full(n, 2600.), 260, .22)], .05, .02)) * e / (1 + k * .06)
    air = sum(band(noise(n), f * (1 + .02 * drift(n, 1).mean()), 14) * (.6 + .4 * drift(n, 2)) for f in (233, 349, 523, 740, 1180)) * ease(t, (0, 0), (.3 * L, 1), (.6 * L, .7), (L, 0))
    growl = band(noise(n), 95, 1.4) * (1 + .7 * np.sin(tone(np.full(n, 23.) + 3 * drift(n, 2)))) * ease(t, (0, 0), (.2 * L, 1), (.7 * L, .8), (L, 0))
    # And in among them things that did call on the lake once, heard far too slowly.
    for k, (key, slow, at) in enumerate([[('loon', .3, .5), ('wolf', .42, 2.2), ('moose', .5, 4)], [('wolf', .36, .2), ('loon', .24, 1.6), ('heron', .3, 3.4)], [('moose', .4, .4), ('loon', .34, 2), ('wolf', .5, 4.4)]][i]):
        x = beast(key, i, slow); a = int(at * RATE); x = x[: max(0, n - a)]; w[a:a + len(x)] += 1.5 * norm(x) * np.abs(w).max() * ease(np.arange(len(x)) / RATE, (0, 0), (.4, 1), (max(.5, len(x) / RATE - .8), .8), (max(.6, len(x) / RATE), 0))
    w = norm(w) + .16 * norm(air) + .22 * norm(growl)
    return rock(low(w, 2800), .42, 3.6, 49, 2300, .05)


def breath(i):
    """Air shoved up a pipe the width of a barrel."""
    L = 2.9 + .4 * i; t = T(L); n = len(t); c = ease(t, (0, 150), (L * .4, 260 + 30 * i), (L, 120))
    w = sum(band(noise(n), f, 3.5) * g for f, g in [(150, 1), (330, .6), (690, .28), (1500, .1)]) * (c / 260)
    return rock(norm(w * ease(t, (0, 0), (L * .3, 1), (L * .55, .75), (L, 0))), .35, 1.6, 60, 3400, .04)


def squelch(i):
    """A boot with some of the lake still in it."""
    n = int(.42 * RATE); t = np.arange(n) / RATE; w = np.zeros(n)
    for k in range(5 + i % 3):
        a = int((.02 + .2 * rng.random()) * RATE); m = int(.09 * RATE); u = np.arange(m) / RATE; f = 260 * 2 ** (1.6 * rng.random())
        w[a:a + m] += np.sin(tone(f * (1 + 5 * u))) * np.exp(-u * 48) * np.minimum(1, u / .004) * (.4 + .6 * rng.random())
    w += .7 * band(noise(n), 900 + 160 * i, 2) * np.exp(-((t - .07) / .05) ** 2) + .4 * band(noise(n), 2400, 2) * np.exp(-((t - .19) / .05) ** 2)
    return low(w, 4200)


def write(name, w):
    w = norm(w) * .9
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-q:a', '1', str(OUT / f'{name}.mp3')], input=w.astype(np.float32).tobytes(), check=True)
    print(name, round(len(w) / RATE, 1))


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for name, make, n in [('kettle', kettle, 3), ('oldman', oldman, 3), ('fiddler', fiddler, 2), ('miner', miner, 2), ('caller', caller, 3), ('howl', howl, 3), ('breath', breath, 3), ('squelch', squelch, 6)]:
        for i in range(n): write(f'isle-{name}{i}', make(i))
    for i in range(3): write(f'isle-name{i}', caller(i, True))
    # The whole tune, twice as long as anybody stays. The end is handed over to the beginning by sounds.py, which this allows for.
    w = organ(list(range(24)), .42, .9)
    w = low(w, 3600) * .75 + .3 * norm(rock(w, .9, 1.4, 90, 2600))[: len(w)] * np.abs(w).max()
    t = np.linspace(0, np.pi / 2, int(1.6 * RATE))
    write('isle-organ', np.concatenate([w, w[: len(t)] * np.maximum(.05, (1 - np.sin(t)) / np.maximum(1e-6, np.cos(t)))]))
