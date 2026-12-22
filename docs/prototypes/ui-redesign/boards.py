# SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
# The eighth paper (docs/ui-redesign-proposal.md): its boards, each a row of phone screens made by run.cjs, the app as
# it is beside the proposal, with a line under each.
#   python3 docs/prototypes/ui-redesign/boards.py <folder of the screens> <folder for the boards>
import os
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

SRC, OUT = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, '..', '..', '..', 'www', 'fonts')
F = lambda w, s: ImageFont.truetype(os.path.join(FONTS, 'Inter-' + w + '.ttf'), s)
BG, INK, INK2, GREEN, LINE = (244, 242, 237), (28, 28, 30), (95, 95, 100), (46, 125, 50), (216, 212, 204)
PW, PH, GAP, M = 560, 1123, 44, 56          # a phone on the board (412 x 826 on the screen), the gap, the margin

BOARDS = [
    ('1-solar', 'Solar: one Layout cell in place of three buttons', '6 kW on the standard house. Every number is the app\'s own.', [
        ('now-solar-a', 'Now', 'Size, results, tables. Whether the layout is automatic or manual is a grey label.'),
        ('now-solar-b', 'Now', 'One scroll down: Best position, Auto layout, Fit check. Three commands for one job. Tray content: 707 px in a 322 px window.'),
        ('new-solar', 'Proposed', 'Results first, then one Layout cell: its state, and an action only when there is a gain. Tray content: 401 px.'),
    ]),
    ('2-manual', 'A table in a manual position', '3 kW on the standard house. Table 1 moved towards the mumty.', [
        ('now-hand-ask', 'Now', 'After one manual move the whole layout is "manual". Every change of size, panel or facing asks this question.'),
        ('new-state-hand', 'Proposed', 'Only that table is locked. Layout shows the loss against the optimised position. Optimise moves it back. Undo restores.'),
        ('new-table', 'Proposed', 'The table\'s card opens with the same cell. No separate Best position chip.'),
    ]),
    ('3-layouts', 'Layout options, by result', '6 kW on the standard house: 11 panels.', [
        ('now-sets', 'Now', 'Sets lists the options by empty places. Shading, generation and steel are not shown.'),
        ('new-layout', 'Proposed', 'Each option with its plan, panels shaded on 21 Dec (amber), units a year*, columns and steel.'),
        ('new-solar-split', 'Proposed', 'Applied in one tap: 2 tables, 8 + 4 panels. Shadow-free, 60 units* more a year, 41 kg more steel.'),
    ]),
    ('4-sizes', 'Size comparison, before a size is promised', 'Compare replaces Other. On the narrow roof 6, 8 and 10 kW do not fit.', [
        ('new-compare', 'Proposed', 'Standard house: every size with panels, panels shaded on 21 Dec, solar access and units a year*.'),
        ('new-compare-narrow', 'Proposed', 'Narrow roof: sizes that do not fit are marked, with the space available.'),
        ('now-nofit', 'Now', '8 kW on the narrow roof: a message for 2.6 seconds, then an amber count. The size stays on 8 kW.'),
        ('new-nofit', 'Proposed', 'Layout states the shortfall. One tap sets the largest size that fits. Sizes that do not fit are struck out.'),
    ]),
    ('5-view', 'A larger 3D view', 'The panel gets a handle and two positions.', [
        ('now-view', 'Now', '3D view: 396 px of 826 (48%). Tray: 322 px (39%). Fixed.'),
        ('new-lowered', 'Proposed', 'Panel lowered: 3D view 638 px (77%). The results stay in view, in every tab.'),
        ('new-lowered-move', 'Proposed', 'A table is moved with the whole roof in view. The results update when the finger lifts.'),
    ]),
    ('6-measure', 'Measurement run', 'The sample site: 23 measurements pending in 17 rows.', [
        ('now-tomeasure', 'Now', 'One row opens one number. After Done, the list is three taps away: Share, Before you share, the row.'),
        ('now-pad', 'Now', 'The number pad covers 603 px (73%). 173 px of the 3D view remain.'),
        ('new-run', 'Proposed', 'The pad is as high as the tray and the tabs: the 3D view keeps its 396 px. The dimension is drawn on the model. Next opens the next number.'),
    ]),
    ('7-home-settings', 'Home and App settings', 'The pages stay as they are. What changes: today\'s visits, plan status, company settings.', [
        ('now-home', 'Now', 'Plans on this device.'),
        ('new-home', 'Proposed', 'Today\'s site visits from Arka first, with Start plan. Every plan with its status.'),
        ('new-settings', 'Proposed', 'Pending setup first. Company settings synced with Arka: the same on every device.'),
        ('new-settings-b', 'Proposed', 'Company settings are edited by the Owner only. Device settings stay local.'),
    ]),
    ('8-terms', 'Professional terms: the Sun tab as an example', 'The screen is the app\'s own. Only the words change: 20 phrases.', [
        ('now-sun-tall', 'Now', 'Built in 6.16.0: "On the view", "This day", "Shade free", "Panels that get shade", "What if a neighbour builds a floor", "Month by month".'),
        ('new-sun-tall', 'Proposed', 'View layers, Shadow-free period, Panels shaded, Shading by obstruction, Scenario, Monthly generation, elevation and azimuth.'),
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


def phone(path):
    im = Image.open(path).convert('RGB')
    hh = round(im.height * PW / im.width)
    im = im.resize((PW, hh), Image.LANCZOS)
    mask = Image.new('L', (PW, hh), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, PW - 1, hh - 1), 34, fill=255)
    return im, mask


def board(k, total, key, title, sub, items):
    fT, fS, fL, fC, fF = F('Bold', 46), F('Regular', 25), F('SemiBold', 21), F('Regular', 23), F('Regular', 19)
    n = len(items)
    phones = [phone(os.path.join(SRC, name + '.png')) for name, _, _ in items]
    ph_h = max(p[0].height for p in phones)
    W = max(M * 2 + PW * n + GAP * (n - 1), 1500)
    tmp = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    caps = [wrap(tmp, c, fC, PW - 8) for _, _, c in items]
    capH = max(len(c) for c in caps) * 31
    top = 178
    H = top + 46 + ph_h + 22 + capH + 74
    im = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(im)
    d.text((M, 46), str(k) + '  ' + title, font=fT, fill=INK)
    d.text((M, 110), sub, font=fS, fill=INK2)
    x = M
    for i, (name, kind, _) in enumerate(items):
        new = kind == 'Proposed'
        ph, mask = phones[i]
        tw = d.textlength(kind, font=fL)
        d.rounded_rectangle((x, top, x + tw + 28, top + 34), 17, fill=GREEN if new else (226, 223, 216))
        d.text((x + 14, top + 4), kind, font=fL, fill=(255, 255, 255) if new else (70, 70, 74))
        y = top + 46
        sh = Image.new('RGBA', (PW + 60, ph.height + 60), (0, 0, 0, 0))
        ImageDraw.Draw(sh).rounded_rectangle((30, 34, PW + 30, ph.height + 34), 34, fill=(60, 50, 30, 70))
        sh = sh.filter(ImageFilter.GaussianBlur(12))
        im.paste(sh, (x - 30, y - 30), sh)
        im.paste(ph, (x, y), mask)
        d.rounded_rectangle((x, y, x + PW - 1, y + ph.height - 1), 34, outline=GREEN if new else LINE, width=3 if new else 2)
        for j, line in enumerate(caps[i]):
            d.text((x + 4, y + ph_h + 22 + j * 31), line, font=fC, fill=INK)
        x += PW + GAP
    d.text((M, H - 46), 'UI redesign proposal, 22 Dec 2026. Board ' + str(k) + ' of ' + str(total) + '. Drawn over the app\'s own page. Not built. *Estimate.', font=fF, fill=INK2)
    out = os.path.join(OUT, 'board-' + key + '.png')
    im.save(out)
    print(out, im.size)


os.makedirs(OUT, exist_ok=True)
for k, (key, title, sub, items) in enumerate(BOARDS, 1):
    board(k, len(BOARDS), key, title, sub, items)
