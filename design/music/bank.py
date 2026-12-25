# SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
"""the recorded notes: read, cut to their beginning, their true pitch measured. python3 -I bank.py -> bank.json"""
import re, os, json, warnings, sys
import numpy as np, scipy.io.wavfile as W
from concurrent.futures import ProcessPoolExecutor
warnings.filterwarnings('ignore')
WORK = os.environ.get('WORK', '/tmp/suryax-music')      # the recordings (s/), what was measured of them, what is made
D = WORK + '/s/'; SR = 44100
NOTE = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
# family: (pattern with groups note, octave, layer, [rr]), how many octaves its names lie under the usual ones is measured
FAM = {
 'piano': r'Steinway_B_Sus_JHPiano_Sus_Close_([A-G]#?)(\d)_vl(\d)_rr(\d)',
 'vln': r'VlnEns_susVib_([A-G]#?)(\d)_v(\d)()',
 'vla': r'ViolaEns_susvib_([A-G]#?)(\d)_v(\d)_(\d)',
 'vc': r'Cello_Section_susvib_susvib_([A-G]#?)(\d)_v(\d)_(\d)',
 'cb': r'BKCtbss_SusVib_([A-G]#?)(\d)_v(\d)_rr(\d)',
 'vlnp': r'VlnEns_Pizz_([A-G]#?)(\d)_v(\d)_rr(\d)',
 'vlap': r'ViolaEns_pizz_([A-G]#?)(\d)_v(\d)_rr(\d)',
 'vcp': r'Cello_Section_pizzT_pizzT_([A-G]#?)(\d)_v(\d)_RR(\d)',
 'cbp': r'BKCtbss_Pizz_([A-G]#?)(\d)_v(\d)_rr(\d)',
 'vlns': r'VlnEns_Spic_([A-G]#?)(\d)_v(\d)_rr(\d)',
 'vlas': r'Violas_spic_([A-G]#?)(\d)_v(\d)_rr(\d)',
 'vcs': r'Cello_Section_spic_spic_([A-G]#?)(\d)_v(\d)_RR(\d)',
 'harp': r'Concert_Harp_KSHarp_([A-G]#?)(\d)_(p|mp|mf|f)(\d)',
 'glock': r'glock_(medium|soft)_([A-G]#?)(\d)_(\d+)',
 'mar': r'Marimba_hit_Outrigger_([A-G]#?)(\d)_(soft|med)_(\d+)',
 'flute': r'Flute_susvib_.*?_([A-G]#?)(\d)_v(\d)()',
 'horn': r'MOHorn_sus_([A-G]#?)(\d)_v(\d)_(\d)',
}
LAY = {'p': 1, 'mp': 1, 'mf': 2, 'f': 3, 'soft': 1, 'medium': 2, 'med': 2}
def read(f):
    r, d = W.read(D + f)
    x = d.astype(np.float32) / (2147483648.0 if d.dtype == np.int32 else 32768.0)
    if x.ndim == 1: x = np.stack([x, x], 1)
    if r != SR:
        import scipy.signal as S
        from math import gcd
        g = gcd(SR, r); x = S.resample_poly(x, SR // g, r // g, axis=0).astype(np.float32)
    return x
def onset(x, db=-34):
    m = np.abs(x).max(1); n = 64; e = m[:len(m) // n * n].reshape(-1, n).max(1); p = e.max()
    i = int(np.argmax(e > p * 10 ** (db / 20)))
    return max(0, i * n - 220)
def yin(m, f0):
    lo, hi = SR / (f0 * 2.3), SR / (f0 * 0.44); N = int(max(4096, hi * 3)); out = []
    for s in range(int(0.12 * SR), max(int(0.12 * SR) + 1, min(len(m) - 2 * N, int(1.3 * SR))), max(1, N // 2)):
        w = m[s:s + 2 * N]
        if len(w) < 2 * N: break
        a = w[:N]; F = np.fft.rfft(w, 4 * N); G = np.fft.rfft(a, 4 * N); r = np.fft.irfft(F * np.conj(G))[:int(hi) + 2]
        c = np.concatenate([[0], np.cumsum(w ** 2)]); e = c[N:N + len(r)] - c[:len(r)]; d = e[0] + e - 2 * r; d[0] = 0
        q = np.cumsum(d); t = np.arange(len(d)); dn = np.where(q > 0, d * t / np.maximum(q, 1e-12), 1.0)
        a0, b0 = int(max(2, lo)), int(hi); seg = dn[a0:b0]
        if len(seg) < 3: continue
        k = np.argmin(seg); th = seg[k] + 0.08
        # the first dip nearly as deep as the deepest: the period, not twice it
        for j in range(1, len(seg) - 1):
            if seg[j] < th and seg[j] <= seg[j - 1] and seg[j] <= seg[j + 1]: k = j; break
        i = a0 + k
        if 1 <= i < len(dn) - 1:
            y0, y1, y2 = d[i - 1], d[i], d[i + 1]; den = y0 - 2 * y1 + y2; i = i + (0.5 * (y0 - y2) / den if abs(den) > 1e-12 else 0)
        out.append((SR / i, float(seg[k])))
    return out
def one(a):
    fam, f, note, octv, lay, rr = a
    x = read(f); i = onset(x, -40 if fam in ('vln', 'vla', 'vc', 'cb', 'horn', 'flute') else -30); y = x[i:]
    midi = 12 * (octv + 1) + NOTE[note]; best = None
    # the pitch class by its name is right: the octave of the name is the library's own
    m = y.mean(1); est = yin(m, 440 * 2 ** ((midi - 69) / 12)) + (yin(m, 440 * 2 ** ((midi + 12 - 69) / 12)) if True else [])
    c = []
    for h, q in est:
        n = 69 + 12 * np.log2(h / 440); off = (n - midi + 6) % 12 - 6
        if abs(off) < 0.9: c.append((round((n - midi - off) / 12), off, q))
    if c:
        o = max(set(k[0] for k in c), key=[k[0] for k in c].count); offs = [k[1] for k in c if k[0] == o]
        w = int(0.05 * SR); e = np.sqrt((y[:int(0.6 * SR)] ** 2).mean())
        return dict(fam=fam, f=f, name=midi, oct=int(o), cents=round(float(np.median(offs)) * 100, 1), lay=lay, rr=rr, at=int(i), secs=round(len(y) / SR, 2), rms=round(20 * np.log10(e + 1e-9), 1), peak=round(20 * np.log10(np.abs(y).max() + 1e-9), 1))
    return dict(fam=fam, f=f, name=midi, oct=None, cents=None, lay=lay, rr=rr, at=int(i), secs=round(len(y) / SR, 2), rms=None, peak=None)
if __name__ == '__main__':
    jobs = []
    for f in sorted(os.listdir(D)):
        for k, p in FAM.items():
            g = re.search(p, f)
            if not g: continue
            g = g.groups()
            if k == 'glock': lay, n, o, rr = g
            else: n, o, lay, rr = g
            jobs.append((k, f, n, int(o), LAY.get(lay) or int(lay), int(rr or 1))); break
    with ProcessPoolExecutor(2) as ex: out = list(ex.map(one, jobs, chunksize=8))
    json.dump(out, open(WORK + '/bank.json', 'w'), default=float)
    for k in FAM:
        q = [x for x in out if x['fam'] == k]; o = [x['oct'] for x in q]; c = [x['cents'] for x in q if x['cents'] is not None]
        print(k.ljust(6), len(q), 'octave', {v: o.count(v) for v in set(o)}, 'cents', (min(c), round(float(np.median(c)), 1), max(c)) if c else None, 'layers', sorted(set(x['lay'] for x in q)), 'rms', (min(x['rms'] for x in q if x['rms'] is not None), max(x['rms'] for x in q if x['rms'] is not None)) if c else None)
