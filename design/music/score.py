# SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
"""First Light: the music of the 3D video. 120 to the minute, D major. Each shot of the video has its own part, a whole
number of bars (2 s each), with its own ringing out, so the parts can be laid one after the other in any order the
video needs: A round the roof (3 or 4 bars), B the structure (2), C the sun over the day (4, the top of the melody on
solar noon), D the wiring (2), E the last card. How it is made: README.md"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from band import *
BT = 0.5; TAIL = 4.5; LEAD = 0.15      # LEAD: a part begins that much before its shot, for the bows and hands that start before the beat
rng = np.random.default_rng(11)
N = dict(zip('C C# D D# E F F# G G# A A# B'.split(), range(12)))
def n(s): return 12 * (int(s[-1]) + 1) + N[s[:-1]]
def ns(s): return [n(x) for x in s.split()]
_early = {}
def early(x):
    """how long a bowed, plucked or blown note takes to speak, s: it is begun that much before its beat"""
    if x['f'] not in _early:
        y = np.abs(sample(x)[:int(0.5 * SR)]).max(1); w = int(0.006 * SR); e = np.sqrt(np.convolve(y ** 2, np.ones(w) / w, 'same')); top = e[:int(0.3 * SR)].max(); _early[x['f']] = float(min(0.11 if x['fam'] in SUST else 0.05, np.argmax(e > top * 0.5) / SR * (0.8 if x['fam'] in SUST else 1)))
    return _early[x['f']]
class Part:
    def __init__(p, bars):
        p.bars = bars; p.secs = LEAD + bars * 2 + TAIL; p.b = {}; p.lift = 0.0
    def bus(p, k):
        if k not in p.b: p.b[k] = Bus(p.secs)
        return p.b[k]
    def play(p, k, fam, midi, beat, beats, v=0, lay=1, pn=0, a=0.002, r=0.3, swell=None, j=0.004, tone=None):
        t = LEAD + beat * BT + (rng.normal(0, j) if j else 0); x = choose(fam, midi, lay); e = early(x) if fam not in ('piano', 'harp', 'glock', 'mar') else 0.0; t -= e; y = pitched(x, midi, beats * BT + e + r * 1.1 + 0.05)
        y = y * env(len(y), a, beats * BT + e, r, swell)[:, None]
        if tone: y = lp(y, tone, 1)
        p.bus(k).add(pan(y, pn), max(0, t), DB(v + p.lift + rng.normal(0, 0.5)))
    def hit(p, k, f, beat, v=0, pn=0, cut=None, lead=0.0, fade=0.08, tone=None, low=None):
        key = 'hit:' + f
        if key not in HIT:
            y = B.read(f); HIT[key] = y[B.onset(y, -34):] if not lead else y
        y = HIT[key]
        if cut: q = int(cut * SR); y = y[:q].copy(); m = min(q, int(fade * SR)); y[-m:] *= np.linspace(1, 0, m)[:, None] ** 2
        if tone: y = lp(y, tone, 1)
        if low: y = hp(y, low, 1)
        y = y * (DB(-6) / max(1e-6, np.abs(y).max()))
        p.bus(k).add(pan(y, pn), LEAD + beat * BT - lead + (rng.normal(0, 0.003) if not lead else 0), DB(v + p.lift + rng.normal(0, 0.6)))
HIT = {}
SH = 'Struck_Idiophones_Shaker_Small_Mid_Shaker'
def files(s):
    return sorted(f for f in os.listdir(WORK + '/s') if s in f)
F_ = lambda s: files(s)[0]
CH = {   # the chords: bass (contrabass), cello, violas, violins; the piano's inner notes
 'D':  dict(cb='D2', vc='D3 A3', va='E4 F#4', vn='A4 D5', pn='D3 A3 D4 E4 F#4', bs='D2'),
 'A/C#': dict(cb='C#2', vc='C#3 A3', va='E4 A4', vn='C#5', pn='C#3 A3 C#4 E4 A4', bs='C#2'),
 'Bm7': dict(cb='B1', vc='B2 F#3', va='D4 A4', vn='D5 F#4', pn='B2 F#3 A3 D4 F#4', bs='B1'),
 'G':  dict(cb='G1', vc='G2 D3', va='B3 A4', vn='D5 G4', pn='G2 D3 A3 B3 D4', bs='G1'),
 'A':  dict(cb='A1', vc='A2 E3', va='C#4 A4', vn='E5 C#5', pn='A2 E3 A3 C#4 E4', bs='A1'),
 'Em9': dict(cb='E2', vc='E3 B3', va='D4 G4', vn='B4 F#5', pn='E3 B3 D4 F#4 G4', bs='E2'),
 'A7s': dict(cb='A1', vc='A2 E3', va='D4 G4', vn='B4 E5', pn='A2 E3 G3 D4 E4', bs='A1'),
 'F#m7': dict(cb='F#1', vc='F#2 C#3', va='A3 E4', vn='A4 C#5', pn='F#2 C#3 A3 C#4 E4', bs='F#1'),
 'Gmaj7': dict(cb='G1', vc='G2 D3', va='B3 F#4', vn='D5 B4', pn='G2 D3 A3 B3 F#4', bs='G1'),
 'Gm6': dict(cb='G1', vc='G2 D3', va='A#3 E4', vn='D5 A#4', pn='G2 D3 A#3 D4 E4', bs='G1'),
 'D/F#': dict(cb='F#1', vc='F#2 D3', va='A3 F#4', vn='D5 A4', pn='F#2 D3 A3 D4 F#4', bs='F#1'),
}
def pad(P, ch, beat, beats, v=0, swell=None, who='cb vc va vn', lay=1, r=0.55, a=0.18):
    c = CH[ch]
    for w in who.split():
        fam, k = {'cb': ('cb', 'low'), 'vc': ('vc', 'str'), 'va': ('vla', 'str'), 'vn': ('vln', 'str')}[w]
        L = ns(c[w]); g = {'cb': -1, 'vc': -2, 'va': -3, 'vn': -4}[w] - (2 if len(L) > 1 else 0)
        for i, m in enumerate(L):
            q = {'cb': 0.08, 'vc': 0.3, 'va': 0.12, 'vn': -0.4}[w] + (0.08 * i if w != 'cb' else 0)
            P.play(k, fam, m, beat, beats, v + g, lay=min(lay, 3 if fam == 'vc' else 2) if fam != 'cb' else 1, pn=q, a=a, r=r, swell=swell, j=0.012)
def arp(P, ch, beat, beats, pat, v=-7, step=0.5, top=None, lay=2, hold=None):
    L = ns(CH[ch]['pn']); k = 0; t = 0
    while t < beats - 1e-6:
        i = pat[k % len(pat)]
        if i is not None:
            m = L[i] if i < len(L) else L[i - len(L)] + 12
            P.play('pno', 'piano', m, beat + t, (hold or beats) - (t if not hold else 0), v + (1.5 if k % 8 in (0, 3, 6) else 0) - 0.02 * max(0, m - 62), lay=lay, pn=-0.12 + 0.006 * (m - 60), r=0.4, j=0.005)
        k += 1; t += step
def bass(P, ch, beat, hits, v=-4, dbl=True):
    m = n(CH[ch]['bs'])
    for t, d, g in hits:
        P.play('bass', 'cbp', m, beat + t, d, v + g, r=0.25, j=0.004)
        if dbl: P.play('bass', 'vcp', m + 12, beat + t, d, v + g - 5, lay=1, pn=0.22, r=0.2, j=0.006)
def mel(P, line, beat, v=0, dbl=-9, lay=2, soft=False):
    """line: (note, when in eighths, how long in eighths)"""
    for i, (s, t, d) in enumerate(line):
        m = n(s)
        P.play('mel', 'piano', m, beat + t / 2, d / 2 * 1.35, v + (0.8 if t % 8 == 0 else 0), lay=3 if not soft else 2, pn=0.08, r=0.6, j=0.004)
        if dbl is not None: P.play('mel', 'piano', m - 12, beat + t / 2, d / 2 * 1.2, v + dbl, lay=2, pn=0.0, r=0.5, j=0.006)
def shaker(P, beat, beats, v=-20, six=False, acc=(0, 2)):
    d, u = files('ShakerDouble_Down'), files('ShakerDouble_Up'); st = 0.25 if six else 0.5; k = 0
    for i in range(int(round(beats / st))):
        t = i * st; on = abs(t % 1) < 1e-6; P.hit('shk', (d if i % 2 == 0 else u)[(i // 2) % 2], beat + t, v + (2.5 if on else 0) + (-3 if six and i % 2 else 0) + (1.0 if (t % 4) in (1, 3) else 0), pn=0.34, cut=0.2, low=900)
def kick(P, beat, hits, v=-6, f='BDrumNew_hit_v3'):
    L = files(f)
    for i, (t, g) in enumerate(hits): P.hit('kick', L[i % len(L)], beat + t, v + g, cut=0.62, fade=0.4)
def claps(P, beat, hits, v=-14):
    L = files('Claps_Clap_rr')
    for i, t in enumerate(hits): P.hit('clap', L[i % len(L)], beat + t, v, pn=-0.08, cut=0.5, low=260); P.hit('clap', L[(i + 3) % len(L)], beat + t + 0.012, v - 4, pn=0.25, cut=0.5, low=400)
def cym(P, end, secs, v=-18):
    """a swell that ends on the beat 'end'"""
    f = F_('susCymb1_cresc_%ss' % secs); y = B.read(f); e = np.abs(y).max(1); w = int(0.05 * SR); pk = int(np.argmax(np.convolve(e, np.ones(w) / w, 'same')))
    HIT.setdefault('hit:' + f, y); P.hit('cym', f, end, v, pn=-0.15, lead=pk / SR, cut=pk / SR + 1.6, fade=1.4, low=300)
def pizz(P, line, beat, v=-9, fam='vlnp', pn=-0.35, lay=1):
    for s, t, d in line: P.play('piz', fam, n(s), beat + t / 2, d / 2, v + (1.5 if t % 8 in (0, 3, 6) else 0), lay=lay, pn=pn, r=0.25, j=0.007)
def spic(P, ch, beat, beats, v=-9, who=('vlas', 'vcs'), step=0.5):
    c = CH[ch]; va, vc = ns(c['va']), ns(c['vc']); k = 0
    for i in range(int(round(beats / step))):
        t = i * step; g = 2.0 if (t * 2) % 8 in (0, 3, 6) else 0
        if 'vlas' in who: P.play('spi', 'vlas', va[i % len(va)], beat + t, step * 0.8, v + g, lay=1, pn=0.18, r=0.18, j=0.006)
        if 'vcs' in who: P.play('spi', 'vcs', vc[i % len(vc)], beat + t, step * 0.8, v + g - 1, lay=1, pn=0.36, r=0.2, j=0.006)
def harpup(P, notes, end, step=0.09, v=-8, grow=True):
    L = ns(notes)
    for i, m in enumerate(L): P.play('harp', 'harp', m, end - (len(L) - i) * step / BT * 1.0, 3, v + (-8 + 8 * i / len(L) if grow else 0), lay=2, pn=0.42 - 0.03 * i, r=1.4, j=0.004)
def marim(P, line, beat, v=-10):
    for s, t, d in line: P.play('mar', 'mar', n(s), beat + t / 4, d / 4, v + (2 if t % 4 == 0 else 0), lay=2, pn=-0.28, r=0.4, j=0.004)
def rev(P, ch, end, secs=1.4, v=-16):
    """the chord to come, drawn in backwards"""
    y = sum(pitched(choose('piano', m, 2), m, secs + 0.2)[:int(secs * SR)] for m in ns(CH[ch]['pn'])[1:]); y = conv(np.concatenate([y, np.zeros((int(0.4 * SR), 2), np.float32)]), hall(1.4, 0.01, 9)); y = y[::-1][-int(secs * SR):].copy(); y *= (np.linspace(0, 1, len(y)) ** 2.2)[:, None]; y *= DB(-14) / max(1e-6, np.sqrt((y[-int(0.3 * SR):] ** 2).mean())); m = int(0.012 * SR); y[-m:] *= np.linspace(1, 0, m)[:, None]
    P.bus('rev').add(hp(y, 180, 1), LEAD + end * BT - secs, DB(v + 10))
K332 = [(0, 0.9, 0), (1.5, 0.9, -3), (3, 0.8, -2)]
UP = [0, 1, 2, 3, 1, 2, 4, 3]; UP2 = [0, 1, 2, 4, 1, 2, 4, 3]

def partA(bars):
    P = Part(bars); full = bars == 4
    P.hit('air', F_('windchimes_slowAsc1'), 0, -23, pn=0.3, cut=4.2, fade=2.2, low=1500)
    kick(P, 0, [(0, -3)], v=-9, f='BDrumNew_hit_v2')
    harpup(P, 'D3 A3 D4 E4 F#4 A4 D5 E5 F#5 A5', 1.6, 0.075, v=-10)
    prog = ['D', 'A/C#', 'Bm7', 'G|A'] if full else ['D', 'Bm7', 'G|A']
    line = {'D': [('F#5', 0, 3), ('E5', 3, 3), ('D5', 6, 2)], 'A/C#': [('E5', 0, 3), ('C#5', 3, 3), ('A4', 6, 2)], 'Bm7': [('D5', 0, 3), ('F#5', 3, 3), ('E5', 6, 2)], 'G|A': [('D5', 0, 3), ('B4', 3, 1), ('C#5', 4, 2), ('E5', 6, 2)]}
    for i, c in enumerate(prog):
        t = i * 4; late = i - (len(prog) - 4)      # 0 to 3: how full the bar is, counted from the end
        P.lift = [-3.5, -2.2, -1.0, 0.0][late] if full else [0, -3.0, -1.4, 0.0][late]
        mel(P, line[c], t, v=-1.5 + 0.5 * late, dbl=-10)
        two = c.split('|')
        for h, q in enumerate(two):
            d = 4 / len(two); tt = t + h * d
            sw = [(0, 0.55 if i == 0 else 0.8), (d * BT * 0.6, 0.95), (d * BT, 1.0)]
            pad(P, q, tt, d + 0.1, v=-13 + 1.0 * late, swell=sw, who='cb vc va vn' if late >= 1 or i == 0 else 'cb vc va', a=0.5 if i == 0 else 0.16)
            arp(P, q, tt, d, UP if d == 4 else [0, 1, 2, 3], v=-9 + 0.4 * late)
            P.play('pno', 'piano', n(CH[q]['bs']) if n(CH[q]['bs']) >= 33 else n(CH[q]['bs']) + 12, tt, d, -8, lay=2, pn=-0.1, r=0.5)
        if late >= 1:
            for h, q in enumerate(two): bass(P, q, t + h * 2, K332 if len(two) == 1 else [(0, 0.9, 0), (1.5, 0.45, -3)], v=-5)
            shaker(P, t, 4, v=-23 + late, six=False)
        if late >= 2: kick(P, t, [(0, 0), (1.5, -4), (3, -3)], v=-8); 
        if late >= 1: pizz(P, [(s, k, 1) for s, k in {'A/C#': [('E5', 2), ('A4', 5), ('C#5', 7)], 'Bm7': [('F#5', 2), ('A4', 5), ('D5', 7)], 'G|A': [('G5', 2), ('A5', 5), ('E5', 7)], 'D': [('A5', 2), ('F#5', 5), ('A5', 7)]}[c]], t, v=-11)
        if late == 3: claps(P, t, [1, 3], v=-19)
    P.lift = 0; cym(P, bars * 4, 2, v=-20)
    return P
def partB():
    P = Part(2)
    kick(P, 0, [(0, 1)], v=-6)
    for i, c in enumerate(['Em9', 'A7s']):
        t = i * 4
        pad(P, c, t, 4.1, v=-12.5, swell=[(0, 0.8), (1, 0.9), (2, 1.05)], lay=1)
        spic(P, c, t, 4, v=-9)
        bass(P, c, t, K332, v=-4); P.play('pno', 'piano', n(CH[c]['bs']), t, 4, -6.5, lay=2, r=0.5)
        kick(P, t, [(1.5, -4), (3, -2)] + ([(3.5, -5)] if i else []), v=-7)
        claps(P, t, [1, 3], v=-17); shaker(P, t, 4, v=-22, six=True)
        c1 = ns(CH[c]['pn'])[1:]
        for q, g in [(0, 0), (1.5, -1.5), (3, -1)]:
            for m in c1: P.play('pno', 'piano', m, t + q, 1.1, -9.5 + g, lay=2, pn=-0.05, r=0.35, j=0.004)
        L = {'Em9': 'E5 B4 G4 B4 F#5 B4 G4 B4 E5 B4 G4 B4 F#5 B4 G5 B4', 'A7s': 'E5 B4 G4 B4 D5 B4 G4 B4 E5 A4 G4 A4 C#5 A4 E5 A4'}[c].split()
        marim(P, [(s, k, 1) for k, s in enumerate(L)], t, v=-12)
        pizz(P, {'Em9': [('B5', 2, 1), ('G5', 5, 1), ('B5', 7, 1)], 'A7s': [('A5', 2, 1), ('G5', 5, 1), ('E5', 7, 1)]}[c], t, v=-11)
    for m, t, d, g in [('G5', 0, 2, 0), ('F#5', 2, 2, 0), ('E5', 4, 2.5, 0.5), ('A5', 6.5, 1.5, 1.5)]: P.play('sing', 'vln', n(m), t, d + 0.1, -13.5 + g, lay=2, pn=-0.3, a=0.09, r=0.35, j=0.008)
    for q, g in [(0, 0), (1.5, -1), (3, -0.5), (4, 0), (5.5, -1), (7, 0.5)]: P.play('mel', 'piano', n('B5') if q < 4 else n('A5') if q < 7 else n('C#6'), q, 0.9, -11 + g, lay=3, pn=0.1, r=0.4)
    for k, v in [(3, -20), (3.25, -23), (3.5, -19), (3.75, -21)]: P.hit('kick', F_('Cajon_hit2_mp'), 4 + k, v + 3, pn=0.1, cut=0.4)
    cym(P, 8, 2, v=-17); harpup(P, 'A2 D3 E3 A3 D4 E4 A4 D5 E5 A5 D6', 8, 0.055, v=-9); rev(P, 'D', 8, 1.2, v=-20)
    return P
def partC():
    P = Part(4)
    P.hit('air', F_('windchimes_asc1'), 0, -25, pn=0.35, cut=2.6, fade=1.6, low=1500); P.hit('cym', F_('susCymb1_hit_mp1'), 0, -20, pn=-0.2, cut=3, fade=2.4, low=300)
    prog = [('D', 0, 4), ('F#m7', 4, 4), ('Gmaj7', 8, 4), ('Gm6', 12, 2), ('A7s', 14, 1), ('A', 15, 1)]
    amp = {0: -9.5, 4: -8.5, 8: -7.0, 12: -8.5, 14: -10, 15: -10}; LF = {0: 0, 4: 0.8, 8: 2.0, 12: -1.0, 14: -2.2, 15: -2.2}
    for c, t, d in prog:
        P.lift = LF[t]
        pad(P, c, t, d + 0.12, v=amp[t], swell=[(0, 0.85), (d * BT * 0.6, 1.0), (d * BT, 0.95 if t < 12 else 0.8)], lay=2 if t in (4, 8) else 1, a=0.14)
        arp(P, c, t, d, UP2 if d == 4 else [0, 1, 2, 3], v=-8 if t < 12 else -9.5)
        if t < 14: P.play('pno', 'piano', n(CH[c]['bs']) if n(CH[c]['bs']) >= 30 else n(CH[c]['bs']) + 12, t, d, -5.5 if t < 12 else -8, lay=2, r=0.5)
        if t < 12: bass(P, c, t, K332, v=-4); spic(P, c, t, d, v=-11 + (1 if t == 8 else 0))
        elif t == 12: bass(P, c, t, [(0, 1.4, -1)], v=-5)
        else: bass(P, c, t, [(0, 0.8, -4)], v=-6)
    P.lift = 0.8
    for t in (0, 4, 8): kick(P, t, [(0, 0 if t else 2), (1.5, -4), (3, -2)], v=-6.5); claps(P, t, [1, 3], v=-18); shaker(P, t, 4, v=-21.5, six=True)
    shaker(P, 12, 2, v=-24, six=False); kick(P, 12, [(0, -2)], v=-8, f='BDrumNew_hit_v2')
    P.hit('cym', F_('susCymb1_hit_mp1'), 8, -19, pn=-0.2, cut=3.5, fade=2.6, low=300); cym(P, 8, '1.5', v=-22)
    L = [('A4', 0, 3), ('D5', 3, 3), ('E5', 6, 2), ('F#5', 8, 3), ('E5', 11, 3), ('F#5', 14, 1), ('A5', 15, 1), ('B5', 16, 3), ('A5', 19, 3), ('F#5', 22, 2), ('G5', 24, 3), ('E5', 27, 1), ('D5', 28, 2), ('E5', 30, 2)]
    P.lift = 0
    for q in L: mel(P, [(q[0], q[1] % 8, q[2])], q[1] // 8 * 4, v=0.5 + {0: 0, 1: 0.8, 2: 1.8, 3: -1.5}[q[1] // 8], dbl=-7)
    for s, t, d in L:                                     # the violins and the flute sing along, behind the piano
        P.play('sing', 'vln', n(s), t / 2, d / 2 + 0.08, -15 + (2 if 14 <= t <= 22 else 0), lay=2, pn=-0.3, a=0.07, r=0.28, j=0.006)
        P.play('sing', 'flute', n(s) + (12 if n(s) < 74 else 0), t / 2, d / 2 + 0.05, -20 + (1.5 if 14 <= t <= 22 else 0), pn=0.2, a=0.06, r=0.25, j=0.008)
    for c, t, d, m in [('D', 0, 4, 'A3'), ('F#m7', 4, 4, 'A3'), ('Gmaj7', 8, 4, 'B3'), ('Gm6', 12, 2, 'A#3')]: P.play('horn', 'horn', n(m), t, d, -13, lay=2, pn=0.3, a=0.2, r=0.4, swell=[(0, 0.7), (1, 1), (2, 0.8)])
    P.play('glk', 'glock', n('B6'), 8, 3, -20, lay=1, pn=0.3, r=1.2); P.play('glk', 'glock', n('F#6'), 8.5, 3, -24, lay=1, pn=0.3, r=1.2)
    cym(P, 16, '1.5', v=-24)
    return P
def partD():
    P = Part(2)
    seq = [('D/F#', 0, 2), ('G', 2, 2), ('A7s', 4, 2), ('A', 6, 2)]
    for c, t, d in seq:
        pad(P, c, t, d + 0.1, v=-13 + t / 6, swell=[(0, 0.8), (d * BT, 1.0)], a=0.12)
        bass(P, c, t, [(0, 0.7, 0), (1.5, 0.45, -3)], v=-4.5); spic(P, c, t, d, v=-9 + t / 6, step=0.25)
        P.play('pno', 'piano', n(CH[c]['bs']) if n(CH[c]['bs']) >= 30 else n(CH[c]['bs']) + 12, t, d, -7, lay=2, r=0.4)
        for m in ns(CH[c]['pn'])[1:]: P.play('pno', 'piano', m, t, 1.4, -10, lay=2, r=0.35)
    A = 'A4 D5 F#5 A5 F#5 D5 F#5 D5 B4 D5 G5 A5 G5 D5 G5 D5 A4 D5 E5 G5 E5 D5 E5 D5 A4 C#5 E5 A5 E5 C#5 E5 A5'.split()
    marim(P, [(s, k, 1) for k, s in enumerate(A)], 0, v=-11)
    mel(P, [('A5', 0, 3), ('F#5', 3, 1), ('G5', 4, 3), ('B5', 7, 1), ('A5', 8, 3), ('G5', 11, 1), ('E5', 12, 4)], 0, v=-4, dbl=-10)
    pizz(P, [('A5', 1, 1), ('F#5', 2, 1), ('B5', 5, 1), ('G5', 6, 1), ('G5', 9, 1), ('E5', 10, 1), ('A5', 13, 1), ('E5', 14, 1)], 0, v=-11)
    shaker(P, 0, 8, v=-22, six=True); kick(P, 0, [(0, 0), (1.5, -4), (2, -3), (3.5, -4), (4, 0), (5.5, -4), (6, -2), (7, -3), (7.5, -4)], v=-7.5)
    cym(P, 8, 2, v=-18); rev(P, 'D', 8, 1.2, v=-20)
    return P
def partE():
    P = Part(2)
    kick(P, 0, [(0, 0)], v=-4, f='BDrumNew_hit_v5'); P.hit('cym', F_('susCymb1_hit_mp1'), 0, -17, pn=-0.2, cut=4, fade=3.2, low=300); P.hit('air', F_('triangle1_hit_mp.wav'), 0, -24, pn=0.4, cut=3, fade=2)
    for s, v in [('D1', -6), ('D2', -5), ('A2', -9), ('D3', -8), ('A3', -9), ('D4', -9), ('E4', -12), ('F#4', -9), ('A4', -8)]: P.play('pno', 'piano', n(s), 0, 6.5, v + 2.5, lay=3 if n(s) > 55 else 2, pn=-0.1 + 0.004 * (n(s) - 50), r=2.2, j=0.006)
    mel(P, [('F#5', 0, 12)], 0, v=2.5, dbl=-8)
    pad(P, 'D', 0, 7.5, v=-6, swell=[(0, 1.0), (0.5, 0.92), (1.5, 0.55), (2.6, 0.24), (3.9, 0.06)], a=0.06, r=0.8, lay=2)
    P.play('bass', 'cbp', n('D2'), 0, 5, -1, r=1.6, j=0.004); P.play('bass', 'vcp', n('D3'), 0, 4, -6, lay=2, pn=0.22, r=1.2)
    harpup(P, 'D4 F#4 A4 D5 F#5 A5 D6', 1.3, 0.08, v=-7, grow=False)
    mel(P, [('A5', 4, 2)], 0, v=-9, dbl=None); mel(P, [('D6', 6, 8)], 0, v=-9.5, dbl=None)
    P.play('glk', 'glock', n('A6'), 2, 4, -19, lay=1, pn=0.25, r=1.6); P.play('glk', 'glock', n('D7'), 3, 5, -18, lay=1, pn=0.3, r=1.8)
    return P
# ---------- the desk: level, tone, how much of the hall
MIX = {
 'mel': (0.5, 0.20), 'pno': (-4.0, 0.18), 'str': (3.0, 0.40), 'low': (0.5, 0.14), 'bass': (1.0, 0.08), 'kick': (3.5, 0.08), 'shk': (10.0, 0.08), 'clap': (8.5, 0.24), 'cym': (6.0, 0.18), 'air': (8.0, 0.30),
 'piz': (1.0, 0.22), 'spi': (-1.5, 0.24), 'harp': (-1.0, 0.30), 'mar': (-1.0, 0.20), 'rev': (0.0, 0.10), 'sing': (3.0, 0.42), 'horn': (2.0, 0.45), 'glk': (4.0, 0.40),
}
def tone(k, x):
    if k == 'mel': return shelf(bell(bell(hp(x, 150, 1), 330, -3.0, 0.8), 2600, 2.0, 0.8), 4200, 4.5, True)
    if k == 'pno': return shelf(bell(hp(x, 34, 1), 340, -4.0, 0.8), 3800, 3.0, True)
    if k == 'str': return shelf(bell(bell(hp(x, 150, 2), 420, -2.5, 0.8), 2600, 1.0, 0.8), 6500, 3.0, True)
    if k == 'low': return lp(hp(x, 38, 2), 1800, 1)
    if k == 'bass': return bell(bell(hp(x, 36, 2), 240, -1.5, 0.9), 1100, 3.5, 0.8)
    if k == 'kick': return shelf(bell(bell(hp(x, 34, 2), 58, 3.0, 1.0), 360, -4, 0.9), 2500, 4, True)
    if k in ('piz', 'mar'): return shelf(bell(hp(x, 170, 2), 450, -2.5, 0.8), 3500, 4, True)
    if k == 'harp': return shelf(bell(hp(x, 150, 2), 380, -2.5, 0.8), 3500, 4, True)
    if k == 'spi': return shelf(bell(hp(x, 170, 2), 420, -3.5, 0.8), 3200, 3.5, True)
    if k == 'sing': return shelf(bell(hp(x, 260, 2), 700, -2.0, 0.8), 5500, 2, True)
    if k == 'horn': return hp(x, 150, 2)
    return x
HALL = None
# the quiet version: the same piece by the piano, the strings and the harp alone
SOFT = {'mel': 0.5, 'pno': 2.0, 'str': 1.5, 'low': 1.5, 'harp': 0.5, 'glk': 0, 'air': -3, 'sing': 2.0, 'horn': 1.0, 'rev': -3, 'cym': -8, 'spi': -9, 'bass': -5}
def mix(P, stems=False, only=None):
    global HALL
    if HALL is None: HALL = hall()
    dry, wet, out = 0, 0, {}
    for k, b in P.b.items():
        g, s = MIX[k]
        if only is not None:
            if k not in only: continue
            g += only[k]
        x = tone(k, b.x) * DB(g)
        if stems: out[k] = x
        dry = dry + x; wet = wet + x * s
    y = dry + shelf(hp(conv(wet, HALL), 220, 1), 6500, 1, True) * DB(-6.5)
    return (y, out) if stems else y
def master(y, gain=0.0):
    """the last touch: a little glue, a little light, a ceiling. The same for every part, so they lie beside each other"""
    y = shelf(bell(bell(hp(y, 30, 2), 300, -1.5, 0.7), 3000, 1.0, 0.7), 6000, 2.0, True) * DB(gain); y, g = comp(y, thr=-21, ratio=2.0, att=0.03, rel=0.25); return limit(y * DB(5.0), -2.5)[0]
if __name__ == '__main__':
    import time; t0 = time.time()
    parts = {'A4': partA(4), 'A3': partA(3), 'B': partB(), 'C': partC(), 'D': partD(), 'E': partE()}
    np.savez(WORK + '/parts.npz', **{k: mix(p) for k, p in parts.items()}); print('made in', round(time.time() - t0, 1), 's', {k: p.bars for k, p in parts.items()})
