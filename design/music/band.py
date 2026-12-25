# SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
"""the players: a note of a recorded instrument at a pitch, a length and a strength; buses, a hall, the master"""
import json, os, sys
import numpy as np, scipy.signal as S, scipy.fft as F
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bank as B
WORK = B.WORK
SR = 44100
DB = lambda d: 10 ** (d / 20)
raw = json.load(open(WORK + '/bank.json'))
OCT = {}
for k in B.FAM:
    o = [x['oct'] for x in raw if x['fam'] == k and x['oct'] is not None]; OCT[k] = max(set(o), key=o.count)
SET = {}
FIX = json.load(open(WORK + '/fix.json')) if os.path.exists(WORK + '/fix.json') else {}
for x in raw:
    c = [y['cents'] for y in raw if y['fam'] == x['fam'] and y['cents'] is not None]; m = float(np.median(c))
    x['midi'] = x['name'] + 12 * OCT[x['fam']]
    x['tune'] = x['cents'] if x['cents'] is not None and x['oct'] == OCT[x['fam']] and abs(x['cents'] - m) < 22 else m
    x['tune'] += FIX.get(x['f'], 0)      # (measured once more as it is played: tune.py)
    SET.setdefault(x['fam'], []).append(x)
SUST = ('vln', 'vla', 'vc', 'cb', 'flute', 'horn')
_cache = {}
def sample(x):
    """a recorded note: from its beginning, tuned by its file, brought to one loudness"""
    k = x['f']
    if k in _cache: return _cache[k]
    y = B.read(x['f'])[x['at']:]
    if x['fam'] in SUST:
        a, b = int(0.7 * SR), int(2.6 * SR); e = np.sqrt((y[a:min(b, len(y))] ** 2).mean())
    elif x['fam'] == 'piano': e = DB(-17.5)      # the maker says: do not touch the layers' levels
    else:
        n = int(0.35 * SR); e = np.sqrt((y[:n] ** 2).mean())
    y = y * (DB(-20) / max(e, 1e-6))
    _cache[k] = y
    return y
_pit = {}
def pitched(x, midi, secs):
    """that note at the pitch midi (float), at least secs long where the recording is"""
    r = 2 ** ((midi - x['midi'] - x['tune'] / 100) / 12); n = int(min(len(sample(x)), (secs + 0.1) * SR * r)); key = (x['f'], round(r, 5), n)
    if key in _pit: return _pit[key]
    y = sample(x)[:n]
    if abs(r - 1) > 1e-4:
        pad = 256; z = np.concatenate([y, np.zeros((pad, 2), np.float32)]); m = F.next_fast_len(int(round(len(z) / r))); z2 = z
        # the same length ratio exactly: pad the note so that a fast length gives the pitch
        want = int(round(m * r)); z2 = z[:want] if want <= len(z) else np.concatenate([z, np.zeros((want - len(z), 2), np.float32)])
        y = S.resample(z2, m, axis=0).astype(np.float32)
    _pit[key] = y
    return y
_rr = {}
def choose(fam, midi, lay):
    L = [x for x in SET[fam] if x['lay'] == lay] or SET[fam]
    d = min(abs(x['midi'] - midi) for x in L); c = sorted([x for x in L if abs(x['midi'] - midi) == d], key=lambda x: (x['midi'], x['rr'])); c = [x for x in c if x['midi'] == c[0]['midi']]
    i = _rr.get((fam, midi), 0); _rr[(fam, midi)] = i + 1
    return c[i % len(c)]
def env(n, a, d, r, swell=None):
    """a: seconds in, d: seconds held, r: seconds out (to -60 dB)"""
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)); e = np.sin(e * np.pi / 2) ** 2 if a > 0.004 else e
    if swell is not None: e = e * np.interp(t, [p[0] for p in swell], [p[1] for p in swell])
    e = np.where(t > d, e * np.exp(-(t - d) * 6.9 / max(r, 0.01)), e)
    return e.astype(np.float32)
def pan(y, p):
    """-1 left to 1 right, the recording's own width kept"""
    if not p: return y
    a = (p + 1) * np.pi / 4; return y * np.array([np.cos(a), np.sin(a)], np.float32) * 1.4142
class Bus:
    def __init__(s, secs): s.x = np.zeros((int(secs * SR), 2), np.float32)
    def add(s, y, t, g=1.0):
        i = int(round(t * SR))
        if i < 0: y = y[-i:]; i = 0
        n = min(len(y), len(s.x) - i)
        if n > 0: s.x[i:i + n] += y[:n] * g
def lp(x, f, o=2): return S.sosfilt(S.butter(o, f, 'low', fs=SR, output='sos'), x, axis=0).astype(np.float32)
def hp(x, f, o=2): return S.sosfilt(S.butter(o, f, 'high', fs=SR, output='sos'), x, axis=0).astype(np.float32)
def shelf(x, f, g, high):
    A = 10 ** (g / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / 2 * np.sqrt(2); c = np.cos(w); q = 2 * np.sqrt(A) * al
    if high: b = [A * ((A + 1) + (A - 1) * c + q), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - q)]; a = [(A + 1) - (A - 1) * c + q, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - q]
    else: b = [A * ((A + 1) - (A - 1) * c + q), 2 * A * ((A - 1) - (A + 1) * c), A * ((A + 1) - (A - 1) * c - q)]; a = [(A + 1) + (A - 1) * c + q, -2 * ((A - 1) + (A + 1) * c), (A + 1) + (A - 1) * c - q]
    return S.lfilter(np.array(b) / a[0], np.array(a) / a[0], x, axis=0).astype(np.float32)
def bell(x, f, g, Q=1.0):
    A = 10 ** (g / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * Q); c = np.cos(w); b = np.array([1 + al * A, -2 * c, 1 - al * A]); a = np.array([1 + al / A, -2 * c, 1 - al / A])
    return S.lfilter(b / a[0], a / a[0], x, axis=0).astype(np.float32)
def hall(t60=2.1, pre=0.022, seed=5, bright=1.0):
    """a hall: a few early reflections, then a tail that loses its highs first; two sides that differ"""
    rng = np.random.default_rng(seed); n = int((t60 * 1.35 + pre) * SR); t = np.arange(n) / SR; out = np.zeros((n, 2), np.float32)
    for f0, f1, k in [(40, 200, 1.12), (200, 700, 1.0), (700, 2000, 0.92), (2000, 5000, 0.62 * bright), (5000, 11000, 0.36 * bright)]:
        w = rng.standard_normal((n, 2)); w = S.sosfilt(S.butter(2, [f0, f1], 'band', fs=SR, output='sos'), w, axis=0); w /= np.sqrt((w ** 2).mean()); e = np.exp(-6.9 * t / (t60 * k)); g = {40: 0.7, 200: 1.0, 700: 0.9, 2000: 0.62, 5000: 0.3}[f0]
        out += (w * e[:, None] * g).astype(np.float32)
    build = np.clip((t - 0.004) / 0.05, 0, 1) ** 0.7; out *= build[:, None]
    p = int(pre * SR); out = np.concatenate([np.zeros((p, 2), np.float32), out])[:n]
    for d, g, q in [(0.011, .5, -.6), (0.017, .42, .5), (0.023, .38, -.2), (0.031, .34, .8), (0.041, .27, -.8), (0.053, .22, .3)]:
        i = int(d * SR); a = (q + 1) * np.pi / 4; out[i:i + 3] += np.array([np.cos(a), np.sin(a)], np.float32) * g * 9
    return out / np.sqrt((out ** 2).sum(0).mean())
def conv(x, ir):
    m = F.next_fast_len(len(x) + len(ir)); return F.irfft(F.rfft(x, m, axis=0) * F.rfft(ir, m, axis=0), m, axis=0)[:len(x)].astype(np.float32)
def comp(x, thr=-18, ratio=2.0, att=0.02, rel=0.18, knee=6):
    """a gentle compressor over both sides, the level read by its power"""
    import ctypes
    p = np.maximum((x ** 2).mean(1), 1e-10); L = 10 * np.log10(p); lib = clib(); g = np.empty(len(x), np.float32)
    lib.comp(L.astype(np.float32).ctypes.data_as(ctypes.c_void_p), g.ctypes.data_as(ctypes.c_void_p), len(x), ctypes.c_float(thr), ctypes.c_float(ratio), ctypes.c_float(np.exp(-1 / (att * SR))), ctypes.c_float(np.exp(-1 / (rel * SR))), ctypes.c_float(knee))
    return x * g[:, None], g
def limit(x, ceil=-1.2, look=0.004, rel=0.08):
    c = DB(ceil); p = np.abs(x).max(1); need = np.minimum(1, c / np.maximum(p, 1e-9)); n = int(look * SR)
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    m = minimum_filter1d(need, 2 * n + 1); g = np.empty_like(m); import ctypes
    lib = clib(); m = m.astype(np.float32); g = np.empty(len(m), np.float32); lib.rel(m.ctypes.data_as(ctypes.c_void_p), g.ctypes.data_as(ctypes.c_void_p), len(m), ctypes.c_float(np.exp(-1 / (rel * SR))))
    g = np.minimum(uniform_filter1d(g, n), m if False else 1)
    return np.clip(x * g[:, None], -c, c), g
_lib = None
def clib():
    global _lib
    if _lib is None:
        import ctypes, subprocess
        src = WORK + '/dyn.c'; so = WORK + '/dyn.so'
        open(src, 'w').write('''#include <math.h>
void comp(const float*L,float*g,int n,float thr,float ratio,float a,float r,float knee){float e=-90,s=0;for(int i=0;i<n;i++){float x=L[i];e=x>e?0.98f*e+0.02f*x:0.9995f*e+0.0005f*x;float o=e-thr,d;if(o<-knee/2)d=0;else if(o>knee/2)d=o*(1-1/ratio);else{float q=o+knee/2;d=q*q/(2*knee)*(1-1/ratio);}s=d>s?a*s+(1-a)*d:r*s+(1-r)*d;g[i]=powf(10.f,-s/20.f);}}
void rel(const float*m,float*g,int n,float r){float s=1;for(int i=0;i<n;i++){s=m[i]<s?m[i]:r*s+(1-r)*m[i];g[i]=s;}}
''')
        subprocess.check_call(['gcc', '-O3', '-march=native', '-shared', '-fPIC', '-o', so, src, '-lm']); _lib = ctypes.CDLL(so)
    return _lib
def write(f, x):
    import scipy.io.wavfile as W
    W.write(f, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
