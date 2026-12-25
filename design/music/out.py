# SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
"""the parts one after the other in one file for the app, with where each stands; the two whole pieces to listen to"""
import json, os, subprocess, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import scipy.signal as S
from score import *
def kw(x):
    b1, a1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585]; b2, a2 = [1.0, -2.0, 1.0], [1, -1.99004745483398, 0.99007225036621]
    return S.lfilter(b2, a2, S.lfilter(b1, a1, x, axis=0), axis=0)          # (the filters of 48 kHz: at 44.1 a hair off)
def short(x, win=0.4, hop=0.1):
    y = kw(x) ** 2; c = np.concatenate([[0], np.cumsum(y.sum(1))]); w, h_ = int(win * SR), int(hop * SR); i = np.arange(0, max(1, len(x) - w), h_); return -0.691 + 10 * np.log10(np.maximum((c[i + w] - c[i]) / w, 1e-12))
def lufs(x):
    l = short(x); g = l[l > -70]; 
    if not len(g): return -99
    m = 10 * np.log10(np.mean(10 ** (g / 10))) - 10; g = g[g > m]; return 10 * np.log10(np.mean(10 ** (g / 10)))
BANDS = [(30, 60), (60, 120), (120, 250), (250, 500), (500, 1000), (1000, 2000), (2000, 4000), (4000, 8000), (8000, 14000)]
def bands(x):
    f, p = S.welch(x.mean(1), SR, nperseg=8192); t = p[(f > 30) & (f < 14000)].sum(); return [round(10 * np.log10(p[(f >= a) & (f < b)].sum() / t), 1) for a, b in BANDS]
def lay(parts, order):
    secs = sum(parts[k][1] for k in order) + TAIL; o = np.zeros((int(secs * SR), 2), np.float32); t = 0
    for k in order:
        x, d = parts[k]; i = int(round((t - LEAD) * SR)); x = x[max(0, -i):]; i = max(0, i); m = min(len(x), len(o) - i); o[i:i + m] += x[:m]; t += d
    return o, t
P = {'A4': partA(4), 'A3': partA(3), 'B': partB(), 'C': partC(), 'D': partD(), 'E': partE()}
KIND = sys.argv[1] if len(sys.argv) > 1 else 'full'; NAME = {'full': 'first-light', 'soft': 'first-light-soft'}[KIND]
M = {k: master(mix(p, only=SOFT if KIND == 'soft' else None), gain=2.0 if KIND == 'soft' else 0) for k, p in P.items()}
seq, at, t = [], {}, 0.0
for k, p in P.items():
    y = M[k]; body = LEAD + p.bars * 2; end = body + {'E': 1.6}.get(k, 3.2); y = y[:int(end * SR)].copy(); f = int((1.5 if k == 'E' else 1.6) * SR); y[-f:] *= (np.cos(np.linspace(0, np.pi / 2, f)) ** 2)[:, None]
    at[k] = dict(at=round(t, 4), secs=round(len(y) / SR, 4), bars=p.bars); seq += [y, np.zeros((int(0.1 * SR), 2), np.float32)]; t += len(y) / SR + int(0.1 * SR) / SR; M[k] = y
w = np.concatenate(seq); write(WORK + '/' + NAME + '-parts.wav', w); json.dump(dict(lead=LEAD, parts=at), open(WORK + '/' + NAME + '.json', 'w'), indent=1)
R = {k: (M[k], P[k].bars * 2) for k in P}
def whole(order, f):
    o, secs = lay(R, order); o = o[:int(secs * SR)]; m = int(0.5 * SR); o[-m:] *= np.linspace(1, 0, m)[:, None]; write(f, o * 0.95); return round(lufs(o * 0.95), 1), round(20 * np.log10(np.abs(o * 0.95).max()), 2), secs
print('one', whole(['A4', 'B', 'C', 'E'], WORK + '/' + NAME + '-24s.wav'), 'two', whole(['A3', 'B', 'C', 'D', 'E'], WORK + '/' + NAME + '-wiring-26s.wav'), 'three', whole(['A3', 'B', 'C', 'E'], WORK + '/' + NAME + '-22s.wav'))
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', WORK + '/' + NAME + '-parts.wav', '-c:a', 'libopus', '-b:a', '112k', '-vbr', 'on', '-application', 'audio', WORK + '/' + NAME + '.opus'])
import os; print(json.dumps(at), 'file', os.path.getsize(WORK + '/' + NAME + '.opus'), 'secs', round(len(w) / SR, 2))
print('bands', KIND, [float(v) for v in bands(np.concatenate([M[k][:int(P[k].bars * 2 * SR)] for k in ('A4', 'B', 'C')]))], {k: round(float(lufs(M[k][:int((LEAD + P[k].bars * 2) * SR)])), 1) for k in P})
