from PIL import Image, ImageDraw, ImageFont
F = '/home/claude/suryax/www/fonts/'
def font(w, s): return ImageFont.truetype(F + 'Inter-' + w + '.ttf', s)
INK, INK2, TINT = (31, 35, 42), (91, 96, 106), (46, 125, 50)
K = 1.5
def board(title, sub, items, out, first):
    pw, ph = int(412 * K), int(915 * K)
    gap, side, top, cap = int(30 * K), int(34 * K), int(140 * K), int(70 * K)
    W = side * 2 + len(items) * pw + (len(items) - 1) * gap
    H = top + cap + ph + int(36 * K)
    im = Image.new('RGB', (W, H), (246, 246, 248))
    d = ImageDraw.Draw(im)
    d.text((side, int(26 * K)), title, font=font('Bold', int(31 * K)), fill=INK)
    f2 = font('Regular', int(18 * K)); words = sub.split(' '); lines = ['']
    for w in words:
        t = (lines[-1] + ' ' + w).strip()
        if d.textlength(t, font=f2) > W - 2 * side: lines.append(w)
        else: lines[-1] = t
    for i, ln in enumerate(lines): d.text((side, int(68 * K) + i * int(25 * K)), ln, font=f2, fill=INK2)
    x = side
    for n, (name, t, s) in enumerate(items):
        ph_im = Image.open((__import__('os').environ.get('SHOTS', '/tmp/structures-shots/')) + name + '.png').convert('RGB').resize((pw, ph), Image.LANCZOS)
        mask = Image.new('L', (pw, ph), 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, pw - 1, ph - 1), int(24 * K), fill=255)
        fr = Image.new('RGB', (pw + 10, ph + 10), (214, 217, 223)); fm = Image.new('L', (pw + 10, ph + 10), 0); ImageDraw.Draw(fm).rounded_rectangle((0, 0, pw + 9, ph + 9), int(28 * K), fill=255)
        im.paste(fr, (x - 5, top + cap - 5), fm)
        im.paste(ph_im, (x, top + cap), mask)
        num = str(n + first); r = int(16 * K)
        d.ellipse((x, top, x + 2 * r, top + 2 * r), fill=TINT)
        tw = d.textlength(num, font=font('Bold', int(17 * K)))
        d.text((x + r - tw / 2, top + int(5 * K)), num, font=font('Bold', int(17 * K)), fill=(255, 255, 255))
        d.text((x + 2 * r + int(10 * K), top + int(2 * K)), t, font=font('SemiBold', int(19 * K)), fill=INK)
        d.text((x + 2 * r + int(10 * K), top + int(31 * K)), s, font=font('Regular', int(15 * K)), fill=INK2)
        x += pw + gap
    im.save(out, optimize=False)
    print(out, im.size)
board('Structures in App settings: proposed, not built',
      'App settings in four groups. Structures lists the types by supplier. Each type has its own page, and a plan picks its type. Pictures: the app\'s own 3D of your 5 kW set.',
      [('s1', 'App settings', 'Four groups; Structures under Equipment'), ('s2', 'Structures', 'Prefabricated kits, by supplier'),
       ('s3', 'A type', 'ASK 150 Hot dip: Ready, default'), ('s4', 'In a plan', 'Solar, Structure: pick the type')],
      (__import__('os').environ.get('BOARDS', '/tmp/structures-boards/')) + 'suryax-structures-1-settings.png', 1)
board('A new structure type: the questions first',
      'Copy a type and change what differs, or start blank. The answers decide which parts and sizes are asked next. Pictures drawn by the app from the sizes, in the coating\'s colour.',
      [('s5', 'Start', 'Copy ASK 150 Hot dip as ASK 140 Hot dip'), ('s6', 'Columns, rafter', 'Lipped C, plain C, tubes, strut, angle'),
       ('s7', 'Purlins, panels', 'Hat, C, strut, Z, rail; bolts or clamps'), ('s8', 'Bracing, foot', 'Side and rear bracing; the foot')],
      (__import__('os').environ.get('BOARDS', '/tmp/structures-boards/')) + 'suryax-structures-2-questions.png', 5)
board('The sizes of a part: the drawing shows what is what',
      'The section drawn to scale from the sizes typed, the size being typed in green, the code as on the invoice, the weight worked out. Your hot dip and ZAM columns as the app has them.',
      [('s9', 'Column, hot dip', 'C 150×60×15×2: typing the depth'), ('s10', 'Typing a size', 'The number pad shows the drawing'),
       ('s11', 'Column, ZAM', 'C 160×60×2: the thickness'), ('s12', 'Purlin', 'Hat 70, galvalume 0.9')],
      (__import__('os').environ.get('BOARDS', '/tmp/structures-boards/')) + 'suryax-structures-3-parts.png', 9)
board('The frame, a set and the checks',
      'The frame and the sets as on ASK\'s drawings: letters on the drawing, the one being typed in green, the tilt and panel heights worked out. A type is Ready only when its checks pass.',
      [('s13', 'Frame', 'One frame from the side'), ('s14', '4 kW set', 'From above: bays, purlin pieces, lap'),
       ('s15', 'Checks', 'Your 4 kW set: checks, parts list')],
      (__import__('os').environ.get('BOARDS', '/tmp/structures-boards/')) + 'suryax-structures-4-frame-sets.png', 13)
