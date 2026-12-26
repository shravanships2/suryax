# SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
"""The measurements of the sample plans before and after a change of the look, and the drawing against the plan.
python3 tools/look/dims-check.py <old dims.json> <new dims.json> [out.json]"""
import sys, json
A, B = json.load(open(sys.argv[1])), json.load(open(sys.argv[2])); n = 0; worst = 0; bad = []; rep = {'plans': {}}
def walk(a, b, at):
    global n, worst
    if isinstance(a, dict) and isinstance(b, dict):
        for k in sorted(set(a) | set(b)): walk(a.get(k), b.get(k), at + '.' + k)
    elif isinstance(a, list) and isinstance(b, list):
        if len(a) != len(b): bad.append((at, 'length', len(a), len(b))); return
        for i, (x, y) in enumerate(zip(a, b)): walk(x, y, '%s[%d]' % (at, i))
    elif isinstance(a, (int, float)) and isinstance(b, (int, float)) and not isinstance(a, bool):
        n += 1; d = abs(a - b); worst = max(worst, d)
        if d > 0.11: bad.append((at, a, b))
    else:
        n += 1
        if a != b: bad.append((at, a, b))
for k in A:
    if not A[k] or not B.get(k): print(k, 'not in both'); continue
    n0, b0 = n, len(bad)
    for part in ('faces', 'blocks', 'chajjas', 'tables'): walk(A[k][part], B[k][part], k + '.' + part)
    # the panes as drawn against the corners of the plan (the same build)
    P = 0; off = 0
    for side in (A, B):
        by = {}
        for t in side[k]['tables']:
            for i, q in enumerate(t['panels']): by.setdefault(len(by), q)
        want = [q['c'] for t in side[k]['tables'] for q in t['panels'] if not q['skip']]
        for (_, _, q) in side[k]['panes']:
            best = min(want, key=lambda c: sum(abs(c[j][m] - q[j][m]) for j in range(4) for m in range(3))); d = max(abs(best[j][m] - q[j][m]) for j in range(4) for m in range(3)); off = max(off, d); P += 1
    # each building as drawn now against the plan: its plan box and heights
    rows = []
    for o in B[k]['drawn'].values():
        bb, z0, z1, par = o['plan'][:4], o['plan'][-3], o['plan'][-2], o['plan'][-1]
        if o['box'] and None not in bb and o['kind'] in ('house', 'floor', 'part', 'room', 'mumty', 'neighbour', 'tank', 'wall', 'box'):
            rows.append((o['kind'], 'ours' if o['own'] else 'theirs', [round(o['box'][0] - bb[0], 1), round(o['box'][1] - bb[1], 1), round(o['box'][2] - bb[2], 1), round(o['box'][3] - bb[3], 1)], round(o['box'][5] - (z1 + par), 1)))
    rep['plans'][k] = {'numbers': n - n0, 'different': len(bad) - b0, 'panes': P, 'pane off mm': off, 'drawn': rows}
    print('%-6s %5d measurements, %d different; %3d panes drawn, %.1f mm off at most; drawn past the plan (x0 y0 x1 y1 | top): %s' % (k, n - n0, len(bad) - b0, P, off, '; '.join('%s %s %s | %s' % r for r in rows[:4])))
print('all: %d measurements, largest difference %.2f mm, %d different' % (n, worst, len(bad)))
for b in bad[:20]: print('  ', b)
rep.update(n=n, worst=worst, different=[list(map(str, b)) for b in bad[:50]])
if len(sys.argv) > 3: json.dump(rep, open(sys.argv[3], 'w'), indent=1)
