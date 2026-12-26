#!/usr/bin/env python3
# crowd.py <picture of the app> <picture of Blender> [out.png]: a roof between tall houses, from above (the sample site at 10 am, both.js with PLAN=sample HOUR=10 ONLY=top),
# at sixteen places in the shade. The app's own colour grade is put on Blender's picture first (gradefn.py): without it the shade comes out a tenth too light in the comparison
import sys
sys.path.insert(0, '/tmp/look')
from PIL import Image
import numpy as np
from gradefn import grade
GREEN = (15, 53, 20, 255)
def on(p):
    a = Image.open(p).convert('RGBA'); b = Image.new('RGBA', a.size, GREEN); b.alpha_composite(a); return np.asarray(b.convert('RGB'))
AT = {'beside the wall': [(310, 280), (350, 285), (400, 290), (450, 295)], 'right': [(530, 300), (590, 305), (650, 310), (695, 315)],
      'front': [(250, 625), (300, 630), (350, 635), (620, 690)], 'back': [(540, 110), (600, 120), (690, 100)], 'gap': [(560, 380)]}
A, B = on(sys.argv[1]).astype(float), grade(on(sys.argv[2])).astype(float)
g = lambda I, x, y: I[y - 3:y + 4, x - 3:x + 4].reshape(-1, 3).mean(0)
D = [g(A, x, y) - g(B, x, y) for q in AT.values() for x, y in q]
for k, q in AT.items(): print(f'{k:16s}', np.mean([g(A, x, y) - g(B, x, y) for x, y in q], axis=0).round(0).astype(int))
print('mean', round(float(np.mean([np.abs(v).mean() for v in D])), 1), 'most', round(float(max(np.abs(v).mean() for v in D)), 1), '| whole picture', round(float(np.abs(A - B).mean()), 2))
if len(sys.argv) > 3: Image.fromarray(np.hstack([A, B]).astype(np.uint8)).save(sys.argv[3])
