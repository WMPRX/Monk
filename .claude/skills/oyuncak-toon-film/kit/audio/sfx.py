"""Synthesised foley/FX palette of the style. Every function returns mono float32 @44.1k. No samples, no licences."""
import numpy as np
from scipy.signal import butter, sosfilt
SR = 44100; R = np.random.default_rng(7)
def T(d): return np.arange(int(d * SR)) / SR
def env(t, a, d, p=1.0): return np.minimum(t / max(a, 1e-4), 1) * np.exp(-np.maximum(t - a, 0) / d) ** p
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [max(lo, 15) / (SR / 2), min(hi, SR * .49) / (SR / 2)], 'band', output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f / (SR / 2), 'low', output='sos'), x)
def noise(n): return R.standard_normal(n)
def nrm(x, g=1.0): return (x / (np.abs(x).max() + 1e-9) * g).astype('float32')
def sweepn(d, f0, f1, q=.5, shape=None, blocks=60):
    n = int(d * SR); x = noise(n + SR // 10); out = np.zeros(n); w = n // blocks; win = np.hanning(2 * w)
    for i in range(blocks + 1):
        c = f0 * (f1 / f0) ** (i / blocks); a = max(0, (i - 1) * w); b = min(n, a + 2 * w)
        if b > a: out[a:b] += bp(x[a:b + 0], c * (1 - q * .7), c * (1 + q))[:b - a] * win[:b - a]
    return out * (shape(np.linspace(0, 1, n)) if shape else 1)
def whoosh(d=.35, f0=500, f1=2600): return nrm(sweepn(d, f0, f1, .6, lambda u: np.sin(np.pi * u ** .8) ** 1.6), .8)
def riser(d=1.0): t = T(d); return nrm(sweepn(d, 180, 5200, .5, lambda u: u ** 2.4) + .5 * np.sin(2 * np.pi * np.cumsum(60 * 2 ** (3 * t / d)) / SR) * (t / d) ** 2)
def boom(d=2.2, f=46): t = T(d); return nrm(np.sin(2 * np.pi * np.cumsum(f * (1 + 2.6 * np.exp(-t * 26))) / SR) * env(t, .002, .5) + .55 * lp(noise(len(t)), 900) * env(t, .001, .09) + .22 * lp(noise(len(t)), 240) * env(t, .02, .8))
def impact(d=2.4): t = T(d); return nrm(np.tanh(2.4 * boom(d, 41)) + .55 * bp(noise(len(t)), 900, 7000) * env(t, .001, .13) + .3 * bp(noise(len(t)), 300, 2400) * env(t, .01, .55))
def thud(d=.5): t = T(d); return nrm(np.sin(2 * np.pi * np.cumsum(78 * (1 + 1.4 * np.exp(-t * 50))) / SR) * env(t, .002, .085) + .5 * lp(noise(len(t)), 1300) * env(t, .001, .03))
def knock(d=.25, f=420): t = T(d); return nrm(sum(a * np.sin(2 * np.pi * f * k * t) * env(t, .001, .035 / k) for a, k in ((1, 1), (.6, 2.3), (.3, 3.9))) + .4 * bp(noise(len(t)), 800, 4000) * env(t, .0005, .008))
def click(d=.12): t = T(d); return nrm(bp(noise(len(t)), 1800, 9000) * env(t, .0003, .006) + .8 * np.sin(2 * np.pi * 950 * t) * env(t, .0005, .012) + np.where(t > .045, 1, 0) * .5 * np.sin(2 * np.pi * 1400 * t) * env(np.maximum(t - .045, 0), .0004, .008))
def clunk(d=.6): t = T(d); return nrm(click(d) * .7 + .9 * np.sin(2 * np.pi * 118 * t) * env(t, .002, .09) + .3 * np.sin(2 * np.pi * 311 * t) * env(t, .001, .16))
def powerdown(d=1.0): t = T(d); f = 230 * np.exp(-t * 2.6) + 28; p = np.cumsum(f) / SR; return nrm((np.sin(2 * np.pi * p) + .4 * np.sin(4 * np.pi * p) + .2 * np.sin(6 * np.pi * p)) * (1 - t / d) ** 1.2 * np.minimum(t / .01, 1))
def ting(d=1.6, f=2100): t = T(d); return nrm(sum(a * np.sin(2 * np.pi * f * k * t + k) * np.exp(-t * (2.2 + 1.6 * k)) for a, k in ((1, 1), (.55, 2.76), (.35, 5.4), (.5, .5))) * np.minimum(t / .001, 1))
def shimmer(d=1.4, seed=2): r = np.random.default_rng(seed); out = np.zeros(int((d + 1.2) * SR)); [out.__setitem__(slice(i, i + len(g)), out[i:i + len(g)] + g) for i, g in ((int(r.random() ** 1.3 * d * SR), ting(.9, 1500 * 2 ** (r.integers(0, 20) / 12)) * (.2 + .6 * r.random())) for _ in range(22))]; return nrm(out)
def heartbeat(d=1.0, f=52): t = T(d); b = lambda s: np.where(t >= s, np.sin(2 * np.pi * f * np.maximum(t - s, 0) * (1 + .8 * np.exp(-np.maximum(t - s, 0) * 40))) * env(np.maximum(t - s, 0), .006, .07), 0); return nrm(b(0) + .7 * b(.22))
def drone(d=3.0, f=55): t = T(d); return nrm((np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.498 * t + .4) + .25 * np.sin(2 * np.pi * f * 2.01 * t)) * np.minimum(t / .5, 1) * np.minimum((d - t) / .4, 1) + .12 * lp(noise(len(t)), 300))
def steam(d=.8): t = T(d); return nrm(bp(noise(len(t)), 2500, 9000) * np.minimum(t / .08, 1) * np.exp(-t * 3))
def rattle(d=.8, n=11, seed=4):
    r = np.random.default_rng(seed); out = np.zeros(int((d + .3) * SR))
    for k in range(n): i = int((k / n) ** .8 * d * SR); g = knock(.2, 500 + 900 * r.random()) * (1 - k / n) ** .8 * (.5 + .5 * r.random()); out[i:i + len(g)] += g
    return nrm(out)
def wind(d=2.0, seed=1): r = np.random.default_rng(seed); t = T(d); x = bp(r.standard_normal(len(t)), 200, 1100); return nrm(x * (.6 + .4 * np.sin(2 * np.pi * .7 * t + 1)) * np.minimum(t / .3, 1) * np.minimum((d - t) / .3, 1))
def blink(d=.09): t = T(d); return nrm(np.sin(2 * np.pi * (1250 - 5200 * t) * t) * env(t, .002, .018))
def reverb(x, d=1.1, wet=.22): n = int(d * SR); h = noise(n) * np.exp(-np.arange(n) / SR * 6.2 / d); h = lp(h, 5200); h /= np.sqrt((h ** 2).sum()); m = len(x) + n; y = np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(h, m), m); y[:len(x)] += x * (1 / max(wet, .01)); return (y * wet).astype('float32')
def plop(d=.45): t = T(d); return nrm(np.sin(2 * np.pi * np.cumsum(260 + 900 * np.clip(t / .09, 0, 1) ** 2) / SR) * env(t, .004, .045) + .35 * lp(noise(len(t)), 2200) * env(t, .002, .05))
def splash(d=1.2): t = T(d); return nrm(bp(noise(len(t)), 500, 6500) * env(t, .012, .20) + .6 * bp(noise(len(t)), 1800, 9000) * env(np.maximum(t - .10, 0), .08, .28) * (t > .10) + .5 * lp(noise(len(t)), 400) * env(t, .004, .10))
def boing(d=.5, f=210): t = T(d); return nrm(np.sin(2 * np.pi * np.cumsum(f * (1 + .9 * np.clip(t / .12, 0, 1)) * (1 + .12 * np.sin(2 * np.pi * 17 * t))) / SR) * env(t, .004, .13))
def slide(d=.8, f0=1500, f1=480): t = T(d); return nrm(np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** (t / d) * (1 + .012 * np.sin(2 * np.pi * 7 * t))) / SR) * np.minimum(t / .04, 1) * np.minimum((d - t) / .06, 1))
def sea(d=6.0, seed=3): r = np.random.default_rng(seed); t = T(d); w = .5 + .5 * np.sin(2 * np.pi * .16 * t - 1.2) ** 3; return nrm((lp(r.standard_normal(len(t)), 420) * 2.2 * (.6 + .4 * w) + bp(r.standard_normal(len(t)), 900, 5200) * .5 * w) * np.minimum(t / .5, 1) * np.minimum((d - t) / .5, 1))
def hum(d=2.0, f=100): t = T(d); return nrm(sum(a * np.sin(2 * np.pi * f * k * t + k) for a, k in ((1, 1), (.6, 2), (.28, 3), (.16, 5))) * (1 + .06 * np.sin(2 * np.pi * 7.3 * t)) * np.minimum(t / .12, 1) * np.minimum((d - t) / .06, 1))
def roll(d=1.0, f=320, tur=7.0, seed=6):
    """Yuvarlanan nesne: f govde tonu (tas ~420, ahsap ~210), tur saniyedeki temas sayisi."""
    r = np.random.default_rng(seed); t = T(d); out = lp(r.standard_normal(len(t)), f * 2) * .5 * (.6 + .4 * np.sin(2 * np.pi * tur * t)); i = 0
    while i < len(t) - 1: g = knock(.09, f * (.85 + .3 * r.random())) * (.35 + .5 * r.random()); n = min(len(g), len(t) - i); out[i:i + n] += g[:n]; i += int(SR / tur * (.75 + .5 * r.random()))
    return nrm(out * np.minimum(t / .04, 1) * np.minimum((d - t) / .08, 1))
def bite(d=.4, seed=8):
    r = np.random.default_rng(seed); t = T(d); out = lp(r.standard_normal(len(t)), 700) * env(t, .02, .06) * .9
    for k in range(9): s = .012 + .017 * k + .006 * r.random(); u = np.maximum(t - s, 0); out += (t > s) * bp(r.standard_normal(len(t)), 1200, 5200) * env(u, .001, .008) * (.9 - .07 * k)
    return nrm(out)
def scuff(d=.25): t = T(d); return nrm(bp(noise(len(t)), 700, 3600) * np.minimum(t / .03, 1) * np.exp(-t * 16))
