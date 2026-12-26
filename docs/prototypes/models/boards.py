# SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
# The tenth paper (docs/models-proposal.md): its boards. Each row is one camera on one plan in the app's own 3D view:
# build 143 on the left, the models of models.js on the right.
#   python3 docs/prototypes/models/boards.py <folder of the pictures> <folder for the boards>
import os
import sys
from PIL import Image, ImageDraw, ImageFont

SRC, OUT = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, '..', '..', '..', 'www', 'fonts')
F = lambda w, s: ImageFont.truetype(os.path.join(FONTS, 'Inter-' + w + '.ttf'), s)
BG, INK, INK2, GREEN, LINE = (244, 242, 237), (28, 28, 30), (95, 95, 100), (46, 125, 50), (216, 212, 204)
CW, GAP, M = 1180, 36, 56

# a row: (left picture, its tag, right picture or None, its tag, the line under the row)
BOARDS = [
    ('1-now', 'Every model, as build 143 draws it', 'One long roof and one house, in the app\'s own 3D view. Nothing is changed in these pictures.', [
        ('now-roof', 'Now', None, '', 'On a roof, left to right: mumty with its tank, tank, tank on a stand, water heater, AC, dish, tin shed, bamboo shade, pots, duct, keep-out area, other object. The water heater is a wedge, the dish a ball on a stick.'),
        ('now-around', 'Now', 'now-house', 'Now', 'Left: the four tree forms of 5.3.0 (round, tall, wide, palm), our house, a neighbour, a pole, a hoarding. Right: our house from the front: plaster, two bands, a railing, a gate. No door, no window.'),
    ]),
    ('2-trees-street', 'Trees, and the street', 'The leaves stand on the outline the shade is counted with, so the picture and the shade stay one thing. The road is drawn where the plan says Road.', [
        ('now-trees', 'Now', 'new-trees', 'Proposed', 'Round, tall (Ashoka), wide (Neem, Peepal), palm. Proposed: leaves in place of a smooth crown, fronds with leaflets, a shadow with light in it.'),
        ('now-street', 'Now', 'new-street', 'Proposed', 'The sample site from the street. Proposed: the neem in leaf, the road with its edges, the pole with its cross arm and street light.'),
    ]),
    ('3-roof-objects', 'Roof objects, as they are made', 'Each keeps the size the plan gives it. The shade is counted from the same volume as before.', [
        ('now-heater', 'Now', 'new-heater', 'Proposed', 'Water heater: evacuated tubes under an insulated tank, on its stand. Dish: an offset dish with its arm and LNB, aimed south-east. AC: a guard over the fan.'),
        ('now-roof', 'Now', 'new-roof', 'Proposed', 'The whole row again. The tank, the stand, the shed, the pots and the duct are as before: they already read as what they are.'),
    ]),
]


def wrap(d, text, font, width):
    lines, cur = [], ''
    for w in text.split(' '):
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=font) <= width:
            cur = t
        else:
            lines.append(cur)
            cur = w
    return lines + [cur] if cur else lines


def pic(name, width):
    im = Image.open(os.path.join(SRC, name + '.png')).convert('RGB')
    return im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)


def board(k, key, title, sub, rows):
    fT, fS, fL, fC, fF = F('Bold', 46), F('Regular', 25), F('SemiBold', 21), F('Regular', 24), F('Regular', 19)
    W = M * 2 + CW * 2 + GAP
    tmp = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    subs = wrap(tmp, sub, fS, W - 2 * M)
    made = []
    for a, ta, b, tb, cap in rows:
        pa = pic(a, CW if b else W - 2 * M)
        pb = pic(b, CW) if b else None
        made.append((pa, ta, pb, tb, wrap(tmp, cap, fC, W - 2 * M)))
    H = 146 + len(subs) * 34 + sum(46 + max(p[0].height, p[2].height if p[2] else 0) + 18 + len(p[4]) * 33 + 34 for p in made) + 60
    im = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(im)
    d.text((M, 46), str(k) + '  ' + title, font=fT, fill=INK)
    for j, line in enumerate(subs):
        d.text((M, 110 + j * 34), line, font=fS, fill=INK2)
    y = 146 + len(subs) * 34
    for pa, ta, pb, tb, cap in made:
        x = M
        for p, tag in ((pa, ta), (pb, tb)):
            if p is None:
                continue
            new = tag == 'Proposed'
            tw = d.textlength(tag, font=fL)
            d.rounded_rectangle((x, y, x + tw + 28, y + 34), 17, fill=GREEN if new else (226, 223, 216))
            d.text((x + 14, y + 4), tag, font=fL, fill=(255, 255, 255) if new else (70, 70, 74))
            mask = Image.new('L', p.size, 0)
            ImageDraw.Draw(mask).rounded_rectangle((0, 0, p.width - 1, p.height - 1), 18, fill=255)
            im.paste(p, (x, y + 46), mask)
            d.rounded_rectangle((x, y + 46, x + p.width - 1, y + 46 + p.height - 1), 18, outline=GREEN if new else LINE, width=3 if new else 2)
            x += p.width + GAP
        hh = max(pa.height, pb.height if pb else 0)
        for j, line in enumerate(cap):
            d.text((M + 4, y + 46 + hh + 18 + j * 33), line, font=fC, fill=INK)
        y += 46 + hh + 18 + len(cap) * 33 + 34
    d.text((M, H - 46), '3D models proposal, 23 Dec 2026. Board ' + str(k) + ' of ' + str(len(BOARDS)) + '. The app\'s own 3D view; the proposed models are a trial drawn into it. Not built.', font=fF, fill=INK2)
    out = os.path.join(OUT, 'board-' + key + '.png')
    im.save(out)
    print(out, im.size)


os.makedirs(OUT, exist_ok=True)
for k, (key, title, sub, rows) in enumerate(BOARDS, 1):
    board(k, key, title, sub, rows)
