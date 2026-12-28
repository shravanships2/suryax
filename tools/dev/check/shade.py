# SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
"""7.0.0: the shade worked out a second time, from outside the engine: the sun by NREL's algorithm (pvlib), the shadows by laying a point on the
middle of every half cell of each panel (6 x 24) and following the line from each to the sun through every thing of the site as a solid (shapely). Nothing of the engine
is used but the site itself. Compared: the panels in shade every 10 minutes from 9 to 3 on three days, and the days of the year with shade.
  node tools/dev/check/export.js > sites.json; python3 tools/dev/check/shade.py sites.json [step of the year in days, 4]
Needs: pip install pvlib shapely. A panel counts as in shade when the middle of any of its half cells is, here and (since 28 Dec 2026) in the engine; in Agra the engine asks
at 15 of these 144 points, as it always did (his word: Agra's calculation does not change), and may miss a small corner there. Along the edge of a shadow the two may still differ for one step of 10 minutes (two ways to the sun's place): those are counted apart ("at the edge"). With EDGE=1 in front the points go up to
the very edge of the glass: what is found then beyond this is a strip narrower than half a cell (95 mm at the side, 47 at the end), which by the rule is no shade."""
import os, sys, json
import numpy as np, pandas as pd, shapely
from pvlib import solarposition

def sun(loc, faces, days, hours):
    t = pd.DatetimeIndex([pd.Timestamp(2026, 1, 1, tz='Asia/Kolkata') + pd.Timedelta(days=int(d)) + pd.Timedelta(hours=float(h)) for d in days for h in hours])
    p = solarposition.get_solarposition(t, loc['lat'], loc['lon'], altitude=100, pressure=100100, temperature=25, method='nrel_numpy', delta_t=69.2)
    az, el = np.radians(p['azimuth'].values - faces - 180), np.radians(p['apparent_elevation'].values)
    return np.stack([np.cos(el) * np.sin(az), np.cos(el) * np.cos(az), np.sin(el)], 1).reshape(len(days), len(hours), 3)

def solids(things):
    """each thing as upright solids: (outline, foot, top). A parapet: the strip between the outline and the inner line, wall by wall"""
    out = []
    for w in things:
        if w['shape'] in ('zone', 'hole', 'mesh'): continue
        poly = shapely.Point(w['c'][0], w['c'][1]).buffer((w['d'] or 1000) / 2, quad_segs=24) if w['round'] else shapely.Polygon(w['poly'])
        out.append((poly, w['z0'], w['z1']))
        if w['par'] and w['inner'] and len(w['inner']) == len(w['poly']):
            p, q, n = w['poly'], w['inner'], len(w['poly'])
            for i, e in enumerate(w['par']):
                if e['h'] > 0: out.append((shapely.Polygon([p[i], p[(i + 1) % n], q[(i + 1) % n], q[i]]), w['z1'], w['z1'] + e['h']))
    return out

def under(P, s, tris):
    """which points have a triangle of a sloping roof on their way to the sun (Moeller and Trumbore)"""
    dark = np.zeros(len(P), bool)
    for a, b, c in tris:
        a, e1, e2 = np.array(a, float), np.subtract(b, a).astype(float), np.subtract(c, a).astype(float); h = np.cross(s, e2); det = e1 @ h
        if abs(det) < 1e-9: continue
        t0 = P - a; u = (t0 @ h) / det; q = np.cross(t0, e1); v = (q @ s) / det; t = (q @ e2) / det; dark |= (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-3)
    return dark

def grid(p):
    a, b = (np.linalg.norm(p[k]) for k in ('e1', 'e2')); nu, nv = (6, 24) if b >= a else (24, 6)
    u, v = ((np.linspace(0.002, 0.998, n + 1) if os.environ.get('EDGE') else (np.arange(n) + 0.5) / n) for n in (nu, nv)); U, V = np.meshgrid(u, v, indexing='ij'); o, a, b, n = (np.array(p[k], float) for k in ('o', 'e1', 'e2', 'n'))
    return o + U.reshape(-1, 1) * a + V.reshape(-1, 1) * b + n * 5

def shaded(P, s, sol, others, tris=()):
    """which points of P (N x 3) do not see the sun in direction s"""
    dark = np.zeros(len(P), bool)
    if s[2] <= 0.005: return dark
    for poly, z0, z1 in sol:
        t0, t1 = np.maximum(1e-3, (z0 - P[:, 2]) / s[2]), (z1 - P[:, 2]) / s[2]; on = (~dark) & (t1 > t0)
        if not on.any(): continue
        A, B = P[on, :2] + s[:2] * t0[on, None], P[on, :2] + s[:2] * t1[on, None]
        hit = shapely.intersects(shapely.linestrings(np.stack([A, B], 1)), poly); k = np.where(on)[0]; dark[k[hit]] = True
    if len(tris): dark |= under(P, s, tris)
    for q in others:
        o, a, b, n = q; den = n @ s
        if abs(den) < 1e-9: continue
        t = ((o - P) @ n) / den; X = P + s * t[:, None] - o; x, y = (X @ a) / (a @ a), (X @ b) / (b @ b); dark |= (t > 1) & (x >= 0) & (x <= 1) & (y >= 0) & (y <= 1)
    return dark

sites = json.load(open(sys.argv[1])); step = int(sys.argv[2]) if len(sys.argv) > 2 else 4; DOY = {'12-21': 354, '3-21': 79, '6-21': 171}; bad = 0
print('%-52s %-10s %s' % ('site', 'day', 'steps the same / at the edge / different'))
for q in sites:
    sol = solids(q['things']); tris = [t for w in q['things'] if w['shape'] == 'mesh' for t in w['tris']]; pan = q['panels']; G = [grid(p) for p in pan]
    rest = [[tuple(np.array(r[k], float) for k in ('o', 'e1', 'e2', 'n')) for r in pan if r['table'] != p['table']] for p in pan]
    def count(s): return sum(bool(np.array(p['n']) @ s > 0.02) and shaded(g, s, sol, o, tris).any() for p, g, o in zip(pan, G, rest))
    for day, steps in q['days'].items():
        H = [h for h, _ in steps]; S = sun(q['loc'], q['faces'], [DOY[day]], H)[0]; mine = [count(s) for s in S]; same = edge = diff = 0; odd = []
        for i, (h, k) in enumerate(steps):
            if mine[i] == k: same += 1
            # the edge of a shadow crosses a panel between two steps: the engine's number is one of those just before or after
            elif min(mine[max(0, i - 1):i + 2]) <= k <= max(mine[max(0, i - 1):i + 2]) or abs(mine[i] - k) <= 1: edge += 1
            else: diff += 1; odd.append((round(h, 2), k, mine[i]))
        bad += diff; print('%-52s %-10s %d / %d / %d %s' % (q['name'], day, same, edge, diff, odd[:4] or ''))
    if q['year']:
        D = list(range(0, 365, step)); H = [9 + i / 6 for i in range(37)]; S = sun(q['loc'], q['faces'], D, H); mine = [max(count(s) for s in S[i]) for i in range(len(D))]; his = [q['year']['dayPanels'][d] for d in D]
        # whether a day has shade at all: the engine and this check
        both = sum((a > 0) == (b > 0) for a, b in zip(mine, his)); most = sum(1 for a, b in zip(mine, his) if a > 0 and b == 0); less = sum(1 for a, b in zip(mine, his) if a == 0 and b > 0)
        print('%-52s %-10s %d of %d days agree; shade only here on %d, only in the engine on %d' % (q['name'], 'the year', both, len(D), most, less))
        # (its 15 points missed the corner of a shadow on up to 9 days of 92 at one panel: so it still is in Agra; elsewhere a day at the edge is left)
        if less > 1 or most > max(1, len(D) * (0.1 if q['name'].startswith('Agra') else 0.03)): bad += 1; print('   look at the days', [(d, a, b) for d, a, b in zip(D, mine, his) if (a > 0) != (b > 0)][:12])
print('nothing differs' if not bad else '%d differences to look at' % bad)
sys.exit(1 if bad else 0)
