# SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
"""The engine's sun against the NREL Solar Position Algorithm (Reda and Andreas, 2003; pvlib's nrel_numpy).
node tools/look/sun-times.js > sun.json; python3 tools/look/sun-check.py sun.json [out.json]"""
import sys, json
import numpy as np, pandas as pd
from pvlib import solarposition
D = json.load(open(sys.argv[1])); L = D['loc']
def spa(rows):
    t = pd.DatetimeIndex([pd.Timestamp(2026, int(m), int(d), tz='Asia/Kolkata') + pd.Timedelta(hours=float(h)) for m, d, h in rows])
    # the true (geometric) height: the engine leaves the bending of light by the air out, as its shadows are worked out from geometry
    p = solarposition.get_solarposition(t, L['lat'], L['lon'], altitude=170, pressure=98500, temperature=25, method='nrel_numpy')
    return p['azimuth'].values, p['elevation'].values, p['apparent_elevation'].values
def apart(a1, e1, a2, e2):
    a1, e1, a2, e2 = map(np.radians, (a1, e1, a2, e2))
    c = np.sin(e1) * np.sin(e2) + np.cos(e1) * np.cos(e2) * np.cos(a1 - a2)
    return np.degrees(np.arccos(np.clip(c, -1, 1)))
R = D['rows']; az, el, ap = spa([(r['m'], r['d'], r['h']) for r in R]); out = []
print('day     hour   engine az, el      NREL SPA az, el    apart   apparent el')
for r, a, e, p in zip(R, az, el, ap):
    k = float(apart(r['az'], r['el'], a, e)); out.append(dict(r, spa_az=float(a), spa_el=float(e), apparent=float(p), apart=k))
    print('%-7s %5.1f  %7.2f %6.2f   %7.2f %6.2f   %.3f   %6.2f' % (r['name'], r['h'], r['az'], r['el'], a, e, k, p))
Y = np.array(D['year']); az, el, ap = spa(Y[:, :3]); k = apart(Y[:, 3], Y[:, 4], az, el)
print('the whole year, every 20 minutes with the sun up: %d moments, apart at most %.3f degrees, mean %.3f' % (len(k), k.max(), k.mean()))
if len(sys.argv) > 2: json.dump({'loc': L, 'rows': out, 'year': {'n': len(k), 'max': float(k.max()), 'mean': float(k.mean())}}, open(sys.argv[2], 'w'), indent=1)
