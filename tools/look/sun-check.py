# SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
"""The engine's sun against the NREL Solar Position Algorithm (Reda and Andreas, 2003; pvlib's nrel_numpy).
node tools/look/sun-times.js > sun.json; python3 tools/look/sun-check.py sun.json [out.json]"""
import sys, json
import numpy as np, pandas as pd
from pvlib import solarposition
D = json.load(open(sys.argv[1])); L = D['loc']
def spa(rows):
    t = pd.DatetimeIndex([pd.Timestamp(2026, int(m), int(d), tz='Asia/Kolkata') + pd.Timedelta(hours=float(h)) for m, d, h in rows])
    # the height of the light as it arrives, bent by the air (from 6.21.0; to 6.20.0 the engine left that out)
    p = solarposition.get_solarposition(t, L['lat'], L['lon'], altitude=170, pressure=99300, temperature=25, method='nrel_numpy', delta_t=69.2)
    return p['azimuth'].values, p['apparent_elevation'].values, p['elevation'].values
def apart(a1, e1, a2, e2):
    a1, e1, a2, e2 = map(np.radians, (a1, e1, a2, e2))
    v = lambda a, e: np.array([np.cos(e) * np.sin(a), np.cos(e) * np.cos(a), np.sin(e)])
    return np.degrees(2 * np.arcsin(np.clip(np.linalg.norm(v(a1, e1) - v(a2, e2), axis=0) / 2, 0, 1)))
R = D['rows']; az, el, ap = spa([(r['m'], r['d'], r['h']) for r in R]); out = []
print('day     hour   engine az, el      NREL SPA az, el     apart   without the air')
for r, a, e, p in zip(R, az, el, ap):
    k = float(apart(r['az'], r['el'], a, e)); out.append(dict(r, spa_az=float(a), spa_el=float(e), apparent=float(p), apart=k))
    print('%-7s %5.1f  %7.2f %6.2f   %7.2f %6.2f   %.5f   %6.2f' % (r['name'], r['h'], r['az'], r['el'], a, e, k, p))
Y = np.array(D['year']); az, el, ap = spa(Y[:, :3]); k = apart(Y[:, 3], Y[:, 4], az, el)
print('the whole year, every 20 minutes with the sun up: %d moments, apart at most %.5f degrees, mean %.5f' % (len(k), k.max(), k.mean()))
if len(sys.argv) > 2: json.dump({'loc': L, 'rows': out, 'year': {'n': len(k), 'max': float(k.max()), 'mean': float(k.mean())}}, open(sys.argv[2], 'w'), indent=1)
