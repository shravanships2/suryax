# SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
# The ninth paper (docs/solar-training-proposal.md): its boards, 9 to 13 after the eight of the eighth paper. Each is a
# row of phone screens made by run.cjs, the app as it is beside the proposal, or a sheet made by sheets.cjs, with a line
# under each.
#   python3 docs/prototypes/solar-library/boards.py <folder of the screens> <folder for the boards>
import os
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

SRC, OUT = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, '..', '..', '..', 'www', 'fonts')
F = lambda w, s: ImageFont.truetype(os.path.join(FONTS, 'Inter-' + w + '.ttf'), s)
BG, INK, INK2, GREEN, LINE = (244, 242, 237), (28, 28, 30), (95, 95, 100), (46, 125, 50), (216, 212, 204)
PW, GAP, M = 560, 44, 56          # a phone on the board (412 x 826 on the screen), the gap, the margin
FIRST, TOTAL = 9, 13

# a screen: (file, Now or Proposed, the line under it, its width on the board when it is a sheet and not a phone)
BOARDS = [
    ('9-solar-tab', 'The Solar tab, whole', '6 kW on the standard house. Every number is the app\'s own. The proposed layout is the one Auto layout takes once steel is not weighed.', [
        ('now-solar', 'Now', 'Nine size chips in two rows, four tinted tiles, a tile for each table. One table of 12 with 2 panels shaded on 21 Dec. 707 px of content in a 322 px window.'),
        ('now-solar-c', 'Now', 'Two scrolls down: six cells, among them Structure, Structure type and Sets, and a paragraph of help.'),
        ('new-solar', 'Proposed', 'One result line. The system size as one control. The layout as one cell. The tables as a table: panels, panels shaded on 21 Dec, units a year*. 8 + 4 panels, shadow-free.'),
        ('new-solar-params', 'Proposed', 'Add table as the table\'s last row. The lightning arrester as a row. Four design parameters in place of six cells. 607 px of content.'),
    ]),
    ('10-solar-states', 'The Solar tab: a manual position, a size that does not fit', 'The same screen states both. No question sheet and no message that disappears.', [
        ('new-solar-manual', 'Proposed', '3 kW, Table 1 moved towards the mumty: the lock is on its row, Layout states the loss against the optimised position, Optimise restores it.'),
        ('new-solar-nofit', 'Proposed', '8 kW on the narrow roof: 10 of 14 panels placed. Sizes that do not fit are struck out. One tap sets the largest size that fits.'),
    ]),
    ('11-icons', 'Icons: one family, seven trade icons, objects by their own picture', 'Left, every icon of build 143 at its size on the screen. The proposed set is on every Proposed screen of boards 9 to 13.', [
        ('sheet-icons', 'Now and proposed', 'The family is Material Symbols Rounded (Apache 2.0). The view\'s four tools become one bar, each with its name: 3D, Plan, Structure, Irradiance.', 1420),
        ('now-add', 'Now', 'Add: 28 chips, each led by an icon of the old set.'),
        ('new-add', 'Proposed', 'Each object by a picture of the model the app draws. Better models (the second proposal) give better pictures here.'),
    ]),
    ('12-training', 'Training, in place of How to use', 'Four names for one thing today: Guides, Sample designs, Worked examples, Sample site.', [
        ('now-howto-a', 'Now', 'How to use opens on two blocks of text. The sheet is 2,844 px long: 4.6 screens.'),
        ('now-howto-b', 'Now', 'Eight guides, eight sample designs, nine worked examples: 25 rows in one list. Sample site is a fourth kind, in Home\'s menu.'),
        ('new-training', 'Proposed', 'Sample plans: three levels of three. Each with its plot, its roof, and what the engine made of it.'),
        ('new-guides', 'Proposed', 'Guides: six, in place of eight guides and two blocks of text.'),
    ]),
    ('13-sample-plans', 'Sample plans: nine households of Agra, from a plain roof to two roof levels', 'Each plan is built as plan data and laid out by the engine of build 143. The pictures are the app\'s own 3D view.', [
        ('sheet-plans', 'Proposed', 'Basic: the whole workflow on an open roof. Intermediate: constraints on the roof and beside it. Advanced: the year\'s shade, an existing plant, two roofs. The exercises take the place of Sample designs S1 to S8.', 1720),
        ('new-brief', 'Proposed', 'A sample plan opens unsaved with its brief: the site as noted on paper, the design, the exercises.'),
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


def shot(name, width):
    im = Image.open(os.path.join(SRC, name + '.png')).convert('RGB')
    w = width or PW
    hh = round(im.height * w / im.width)
    im = im.resize((w, hh), Image.LANCZOS)
    mask = Image.new('L', (w, hh), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, w - 1, hh - 1), 34 if not width else 22, fill=255)
    return im, mask


def board(k, key, title, sub, items):
    fT, fS, fL, fC, fF = F('Bold', 46), F('Regular', 25), F('SemiBold', 21), F('Regular', 23), F('Regular', 19)
    shots = [shot(it[0], it[3] if len(it) > 3 else None) for it in items]
    ph_h = max(p[0].height for p in shots)
    W = max(M * 2 + sum(p[0].width for p in shots) + GAP * (len(items) - 1), 1500)
    tmp = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    caps = [wrap(tmp, it[2], fC, shots[i][0].width - 8) for i, it in enumerate(items)]
    capH = max(len(c) for c in caps) * 31
    subs = wrap(tmp, sub, fS, W - 2 * M)
    top = 146 + len(subs) * 34
    H = top + 46 + ph_h + 22 + capH + 74
    im = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(im)
    d.text((M, 46), str(k) + '  ' + title, font=fT, fill=INK)
    for j, line in enumerate(subs):
        d.text((M, 110 + j * 34), line, font=fS, fill=INK2)
    x = M
    for i, it in enumerate(items):
        kind = it[1]
        new = kind == 'Proposed'
        ph, mask = shots[i]
        rad = 34 if len(it) < 4 else 22
        tw = d.textlength(kind, font=fL)
        d.rounded_rectangle((x, top, x + tw + 28, top + 34), 17, fill=GREEN if new else (226, 223, 216))
        d.text((x + 14, top + 4), kind, font=fL, fill=(255, 255, 255) if new else (70, 70, 74))
        y = top + 46
        sh = Image.new('RGBA', (ph.width + 60, ph.height + 60), (0, 0, 0, 0))
        ImageDraw.Draw(sh).rounded_rectangle((30, 34, ph.width + 30, ph.height + 34), rad, fill=(60, 50, 30, 70))
        sh = sh.filter(ImageFilter.GaussianBlur(12))
        im.paste(sh, (x - 30, y - 30), sh)
        im.paste(ph, (x, y), mask)
        d.rounded_rectangle((x, y, x + ph.width - 1, y + ph.height - 1), rad, outline=GREEN if new else LINE, width=3 if new else 2)
        for j, line in enumerate(caps[i]):
            d.text((x + 4, y + ph_h + 22 + j * 31), line, font=fC, fill=INK)
        x += ph.width + GAP
    d.text((M, H - 46), 'UI redesign proposal, part 2, 23 Dec 2026. Board ' + str(k) + ' of ' + str(TOTAL) + '. Drawn over the app\'s own page. Not built. *Estimate.', font=fF, fill=INK2)
    out = os.path.join(OUT, 'board-' + key + '.png')
    im.save(out)
    print(out, im.size)


os.makedirs(OUT, exist_ok=True)
for k, (key, title, sub, items) in enumerate(BOARDS, FIRST):
    board(k, key, title, sub, items)
