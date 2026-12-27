# SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
"""7.0.0: two building processes side by side, from the pictures and the counts of tools/dev/process.cjs (screenshots of the real app, with what each one took).

   python3 tools/dev/process-sheet.py <before.json> <before shots> <after.json> <after shots> <house> <out.jpg> [pictures a row]

The upper row is the first process, the lower row the second; over each picture the seconds, taps and digits until then. When a process has more pictures than a row takes, they are
taken at even steps of its time, the last always among them."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

a_json, a_dir, b_json, b_dir, house, out = sys.argv[1:7]
N = int(sys.argv[7]) if len(sys.argv) > 7 else 9
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../www/fonts')
font = lambda px, weight: ImageFont.truetype(os.path.join(FONT, 'Inter-Bold.ttf' if weight > 600 else 'Inter-Medium.ttf'), px)


W, H, GAP, HEAD, CAP, PAD = 228, 468, 12, 46, 24, 20
clock = lambda s: '%d:%02d' % (s // 60, s % 60)


def pick(shots):
    if len(shots) <= N:
        return shots
    # the buildings around are quick now: their picture is always among them
    last, got = shots[-1], [s for s in shots[:-1] if 'around' in s['file'] or 'building' in s['file']][-1:]
    for k in range(N - 1 - len(got)):
        t = shots[0]['seconds'] + (last['seconds'] - shots[0]['seconds']) * k / (N - 1)
        s = min((x for x in shots[:-1] if x not in got), key=lambda x: abs(x['seconds'] - t))
        got.append(s)
    return sorted(got, key=lambda x: x['file']) + [last]


rows = []
for name, f, d in (('Build 180', a_json, a_dir), ('7.0.0', b_json, b_dir)):
    r = next(x for x in json.load(open(f)) if x['house'] == house and x['shots'])
    rows.append((name, r, [(s, Image.open(os.path.join(d, s['file'])).convert('RGB').resize((W, H), Image.LANCZOS)) for s in pick(r['shots'])]))
wide = PAD * 2 + max(len(x[2]) for x in rows) * (W + GAP) - GAP
im = Image.new('RGB', (wide, PAD + 2 * (HEAD + CAP + H + PAD)), '#FFFFFF')
dr = ImageDraw.Draw(im)
y = PAD
for name, r, shots in rows:
    dr.text((PAD, y + 4), '%s: %d taps, %d digits, %d stop%s, %s' % (name, r['taps'], r['digits'], r['stops'], '' if r['stops'] == 1 else 's', clock(r['seconds'])), font=font(24, 700), fill='#1C1C1E')
    y += HEAD
    for k, (s, p) in enumerate(shots):
        x = PAD + k * (W + GAP)
        dr.text((x, y), '%s · %d tap%s · %d digits' % (clock(s['seconds']), s['taps'], '' if s['taps'] == 1 else 's', s['digits']), font=font(14, 500), fill='#5A5A60')
        im.paste(p, (x, y + CAP))
        dr.rectangle((x - 1, y + CAP - 1, x + W, y + CAP + H), outline='#C9C9CE')
    y += CAP + H + PAD
im.save(out, quality=66)
print(out, im.size, os.path.getsize(out) // 1024, 'KB')
