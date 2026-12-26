# SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
"""The drawn shadow of a post measured in the pictures of tools/look/shadow.js, against the sun of the NREL algorithm.
python3 tools/look/shadow-check.py <folder> [out.json]"""
import sys, json, math
import numpy as np, pandas as pd
from PIL import Image
from pvlib import solarposition
D = sys.argv[1]; R = json.load(open(D + '/shadow.json')); out = []
print('case                          sun by NREL (az, el)   shadow by NREL   drawn     direction off   length off')
for q in R:
    lin = lambda im: (lambda v: np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4))(np.asarray(im.convert('RGB'), float) / 255)[..., 1]
    a, b = [lin(Image.open('%s/%s-%s.png' % (D, q['id'], k))) for k in 'ab']; d = b - a; n = a.shape[0]
    m, dd = map(int, q['day'].split('-')); t = pd.DatetimeIndex([pd.Timestamp(2026, m, dd, tz='Asia/Kolkata') + pd.Timedelta(hours=q['time'])]); p = solarposition.get_solarposition(t, q['loc']['lat'], q['loc']['lon'], altitude=170, pressure=99300, temperature=25, delta_t=69.2, method='nrel_numpy'); az, el = float(p['azimuth'].iloc[0]), float(p['apparent_elevation'].iloc[0])   # the light as it arrives, bent by the air
    # the plan's y points to the bearing faces - 180; x is 90 degrees on from it, clockwise
    w = math.radians(az - (q['faces'] - 180)); s = np.array([math.sin(w), math.cos(w)]); H = q['post']['z1'] - q['post']['z0']; want = H / math.tan(math.radians(el))
    x0, y0, x1, y1 = q['box'][:4]; mm = (x1 - x0) / n; c = np.array(q['post']['c'][:2], float)
    # along the middle line of the shadow: where the light is half back (the middle of the sun's disc) is its end; the post's own half
    # width along that line comes off. At three places across it, its two edges: their middle gives the direction
    u = -s; v = np.array([-u[1], u[0]])
    def at(al, ac):
        P = c + al * u + ac * v; px, py = (P[0] - x0) / mm - 0.5, (y1 - P[1]) / mm - 0.5; i, j = int(math.floor(px)), int(math.floor(py)); fx, fy = px - i, py - j
        if i < 0 or j < 0 or i + 1 >= n or j + 1 >= n: return 0.0
        return (d[j, i] * (1 - fx) + d[j, i + 1] * fx) * (1 - fy) + (d[j + 1, i] * (1 - fx) + d[j + 1, i + 1] * fx) * fy
    own = 100 / max(abs(u[0]), abs(u[1])); line = lambda t: np.mean([at(t, k) for k in (-24, -8, 8, 24)])
    full = np.median([line(t) for t in np.linspace(own + 0.35 * want, own + 0.65 * want, 9)]) if want > 500 else max(line(t) for t in np.linspace(own + 40, own + want, 20))
    t = own + want + 900
    while t > own and line(t) < 0.5 * full: t -= 0.5
    L = t - own
    mids = []
    for al in (np.linspace(0.3, 0.9, 7) * want + own if want > 1500 else []):
        e = []
        for sg in (-1, 1):
            k = 0.0
            while k < 400 and at(al, sg * k) > 0.5 * full: k += 0.5
            e.append(sg * k)
        mids.append((al, sum(e) / 2))
    ang = math.degrees(math.atan(np.polyfit(*np.array(mids).T, 1)[0])) if mids else float('nan')
    out.append(dict(id=q['id'], az=az, el=el, want=want, drawn=float(L), off_deg=ang, off_mm=float(L - want), off_pct=float(100 * (L - want) / want), mm_px=mm))
    print('%-28s  %7.2f %6.2f       %7.0f mm   %7.0f mm    %+6.2f deg    %+5.0f mm (%+.1f %%)' % (q['id'], az, el, want, L, ang, L - want, 100 * (L - want) / want))
if len(sys.argv) > 2: json.dump(out, open(sys.argv[2], 'w'), indent=1)
