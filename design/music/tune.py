# SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
"""every note the piece plays, measured as it is played: is it the note that is written?"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, score as Z, band as A, bank as B
seen = {}; real = A.pitched
def spy(x, midi, secs):
    y = real(x, midi, secs); seen.setdefault((x['fam'], x['f'], midi), y); return y
Z.pitched = spy
parts = [Z.partA(4), Z.partA(3), Z.partB(), Z.partC(), Z.partD(), Z.partE()]
bad = []; per = {}
for (fam, f, midi), y in seen.items():
    m = y.mean(1); hz = 440 * 2 ** ((midi - 69) / 12); e = B.yin(m, hz)
    if not e: per.setdefault(fam, []).append(None); continue
    c = [1200 * np.log2(h / hz) for h, q in e if q < 0.35]
    if not c: per.setdefault(fam, []).append(None); continue
    v = float(np.median(c)); per.setdefault(fam, []).append(v)
    if abs(v) > 9: bad.append((fam, f.split('_')[-4:], midi, round(v)))
fix = {}
for (fam, f, midi), y in seen.items():
    if fam in ('cbp', 'vcp', 'vlnp', 'vlap', 'vlas', 'vcs', 'vlns'):
        e = [(1200 * np.log2(h / (440 * 2 ** ((midi - 69) / 12))), q) for h, q in B.yin(y.mean(1), 440 * 2 ** ((midi - 69) / 12))]; e = [c for c, q in e if q < 0.2 and abs(c) < 60]
        if len(e) >= 2: fix.setdefault(f, []).append(float(np.median(e)))
import json
FIX = B.WORK + '/fix.json'
if not os.path.exists(FIX): json.dump({k: float(np.median(v)) for k, v in fix.items()}, open(FIX, 'w')); print('kept', len(fix), 'corrections')
for k, v in per.items(): w = [abs(x) for x in v if x is not None]; print(k.ljust(6), len(v), 'notes, not measured', sum(x is None for x in v), 'off by (cents) median', round(float(np.median(w)), 1) if w else '-', 'most', round(max(w), 1) if w else '-')
for b in bad: print('  ?', b)
# noise: what is left in a note's recording under it, after it was brought to one loudness
for fam in A.SET:
    q = []
    for x in A.SET[fam]:
        if not any(k[1] == x['f'] for k in seen): continue
        y = A.sample(x); t = y[int(0.6 * len(y)):]; w = int(0.05 * A.SR); e = [np.sqrt((t[i:i + w] ** 2).mean()) for i in range(0, max(1, len(t) - w), w)]; q.append(20 * np.log10(min(e) + 1e-9))
    if q: print(fam.ljust(6), 'floor', round(max(q)), round(float(np.median(q))))
