# SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
# Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
# not for copying or redistribution without his written permission.
#
# Puts the pictures of the fourth paper (docs/best-of-proposal.md) on labelled boards: the three looks on one view,
# the look chosen, the sun map, the section with the worker in colour; and brings the three mock-up boards
# (mock/b24.html, b25.html, b26.html, captured by mock/shot.cjs) to the size kept in the repository.
#   python3 look4-boards.py <now dir> <proposed dir> <mock dir> <out dir>
# <now dir> holds the picture of look4-now.json (6.14), <proposed dir> those of look4-proposed.json (run-look3.cjs on
# the 6.13.1 steel), <mock dir> the captured boards b24.jpg, b25.jpg, b26.jpg.
import os, sys
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
F = os.environ.get('FONTS') or os.path.join(HERE, '..', '..', '..', 'www', 'fonts', '')
N = os.path.join(sys.argv[1], ''); P = os.path.join(sys.argv[2], ''); M = os.path.join(sys.argv[3], ''); OUT = os.path.join(sys.argv[4], '')
os.makedirs(OUT, exist_ok=True)
bold = ImageFont.truetype(F + 'Inter-Bold.ttf', 30); reg = ImageFont.truetype(F + 'Inter-Medium.ttf', 22); small = ImageFont.truetype(F + 'Inter-SemiBold.ttf', 20)


def tag(im, title, sub, green, corner='tl'):
    d = ImageDraw.Draw(im)
    tw = max(d.textlength(title, font=bold), d.textlength(sub, font=reg) if sub else 0) + 36
    h = 56 if not sub else 92
    y = im.height - 16 - h if corner in ('bl', 'br') else 16
    x = 16 if corner in ('bl', 'tl') else im.width - 16 - tw
    d.rounded_rectangle((x, y, x + tw, y + h), radius=14, fill=(46, 125, 50) if green else (40, 44, 52))
    d.text((x + 18, y + 8), title, font=bold, fill='white')
    if sub:
        d.text((x + 18, y + 46), sub, font=reg, fill=(230, 236, 230))
    return im


def stack(items, out, gap=12):
    ims = [tag(Image.open(a).convert('RGB'), t, s, g, c) for a, t, s, g, c in items]
    W = max(i.width for i in ims); H = sum(i.height for i in ims) + gap * (len(ims) - 1)
    s = Image.new('RGB', (W, H), 'white'); y = 0
    for i in ims:
        s.paste(i, (0, y)); y += i.height + gap
    s.save(OUT + out, quality=88)


# 20: one view, 6.14 and the three looks
stack([(N + 'now.jpg', '6.14 now', '', False, 'bl'),
       (P + 'a-white.jpg', 'A. The architect\'s white model', 'Everything round our house in white, on a studio floor', False, 'bl'),
       (P + 'b-real.jpg', 'B. Everything in colour', 'The neighbours in the colours the app gives them, the ground and the sky as today', False, 'bl'),
       (P + 'c-near.jpg', 'C. Proposed: our house real, the rest quiet', 'True steel, modules and light; the neighbours pale and plain; real sky and ground', True, 'bl')],
      '20-look-three-ways.jpg')
# 21: the same three at eye level on the roof
stack([(P + 'a-eye.jpg', 'A. White model: a studio, no sky', '', False, 'tl'),
       (P + 'b-eye.jpg', 'B. Everything in colour: heavy walls, a hard horizon', '', False, 'tl'),
       (P + 'c-eye.jpg', 'C. Proposed: standing on your roof', 'The real sky, walls lit by the floor, soft shade, the worker for scale', True, 'tl')],
      '21-look-eye-level.jpg')
# 22: the look chosen, far and near
stack([(P + 'c-wide.jpg', 'Proposed look: the whole site', 'The eye finds our house first; the neighbours keep their true size', True, 'tl'),
       (P + 'c-under.jpg', 'Proposed look: under the panels', 'What no picture from above can show: the room that stays', True, 'tl')],
      '22-look-chosen.jpg')
# 23: the sun map and three hours of the shortest day
m = tag(Image.open(P + 'c-map.jpg').convert('RGB'), 'Proposed: the roof\'s sun map', 'The year\'s direct sun on every spot at panel height; the white line is Table 1', True, 'bl')
ds = [Image.open(P + n + '.jpg').convert('RGB').resize((360, 280)) for n in ('d-09', 'd-12', 'd-15')]
s = Image.new('RGB', (1100, m.height + 12 + 280 + 46), 'white'); s.paste(m, (0, 0))
d = ImageDraw.Draw(s)
for i, (im, t) in enumerate(zip(ds, ('21 December, 9:30 am', '21 December, 12 noon', '21 December, 3 pm'))):
    x = i * 370; s.paste(im, (x, m.height + 12))
    d.text((x + 180 - d.textlength(t, font=small) / 2, m.height + 12 + 280 + 10), t, font=small, fill=(59, 66, 80))
s.save(OUT + '23-sun-map.jpg', quality=88)
# 27: the section, the worker in colour
tag(Image.open(P + 'section.jpg').convert('RGB'), 'The section, the worker in colour', 'He stays coloured in every picture (13 Dec)', True, 'tl').save(OUT + '27-section-worker.jpg', quality=88)
# 24 to 26: the mock-up boards
for src, out in (('b24.jpg', '24-presentation.jpg'), ('b25.jpg', '25-design-link.jpg'), ('b26.jpg', '26-draft-materials-hindi.jpg')):
    im = Image.open(M + src).convert('RGB')
    im = im.resize((1760, round(im.height * 1760 / im.width)), Image.LANCZOS)
    im.save(OUT + out, quality=86)
print('boards in', OUT)
