# SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
# The eighth paper (docs/ui-redesign-proposal.md), its part on words: the texts the app's code holds, and those that
# carry a plain phrase the standard replaces ("by hand", "brings it back", "stands on", "the app", "best" ...).
# A count to size the work, not a verdict: each text is read by a person before it is changed.
#   python3 docs/prototypes/ui-redesign/words.py            counts by file
#   python3 docs/prototypes/ui-redesign/words.py sunui.js    the texts of one file that match
import os
import re
import sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'www', 'js')
APART = {'guide.js', 'doc.js', 'engine/examples.js'}       # the guides and the design PDF: read apart
MARKS = [r'\bby hand\b', r'\bby itself\b', r'\bthe app\b', r'\bbest\b', r'\bthings?\b', r'\bwhichever\b', r'\bgives?\b', r'\bbrings?\b', r'\bstands?\b',
         r'\bone more\b', r'\bas before\b', r'\bmakes?\b', r'\bmade\b', r'\bputs?\b', r'\btake[ns]?\b', r'\bgoes\b', r'\bcomes?\b', r'\bstays?\b',
         r'\bkeeps?\b|\bkept\b', r'\bturns?\b', r'\bslide\b', r'\broom\b', r'\bwhat if\b', r'\bthis day\b', r'\bround\b', r'\bfinger\b', r'\bfar\b',
         r'\bleft\b', r'\bany more\b', r'\bright now\b', r'\bnot yet\b', r'\bown\b', r'\bstill\b', r'\bagain\b']


def texts(path):
    s = open(path, encoding='utf8').read()
    s = re.sub(r'/\*[\s\S]*?\*/', '', s)
    s = re.sub(r'(^|[^:\'"])//[^\n]*', r'\1', s)
    out = []
    for a, b, c in re.findall(r"'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\"|`((?:[^`\\]|\\.)*)`", s):
        t = (a or b or c).replace("\\'", "'").replace('\\u2019', "'").replace('\\u00a0', ' ')
        if len(t) < 4 or ' ' not in t.strip() or not re.search(r'[A-Za-z]{3}', t):
            continue
        if re.match(r'^[a-z0-9_\-:.#\[\]=" >+*,()]+$', t):          # selectors and class lists
            continue
        out.append(t)
    return out


files = [f for f in sorted(os.listdir(ROOT)) if f.endswith('.js')] + ['engine/' + f for f in sorted(os.listdir(os.path.join(ROOT, 'engine'))) if f.endswith('.js')]
want = sys.argv[1:]
total = hits = apart = 0
for f in files:
    L = texts(os.path.join(ROOT, f))
    total += len(L)
    if f in APART:
        apart += len(L)
        continue
    H = [t for t in L if any(re.search(k, t, re.I) for k in MARKS)]
    hits += len(H)
    if f in want:
        print('==', f, len(H), 'of', len(L))
        for t in dict.fromkeys(H):
            print('  ', t[:220])
    elif not want and L:
        print(f.ljust(22), str(len(L)).rjust(5), 'texts,', str(len(H)).rjust(4), 'with a plain phrase')
print('all files:', total, 'texts;', hits, 'with a plain phrase outside the guides and the PDF;', apart, 'texts in the guides and the PDF, read apart')
