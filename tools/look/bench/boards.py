# boards4.py <n>: the boards of a round (the clean style of 26 Dec, 12:42) for the judge and for the owner
import sys, os
sys.path.insert(0, '/tmp/look')
import numpy as np
from gradefn import grade
from PIL import Image, ImageDraw, ImageFont
n = sys.argv[1]; R = '/tmp/look/w2/round%s/' % n; O = R + 'boards/'; os.makedirs(O, exist_ok=True)
F = lambda s: ImageFont.load_default(s)
def pic(p, w, h, under=None, g=False):
    if not os.path.exists(p): return None
    a = Image.open(p).convert('RGBA')
    if g: v = np.asarray(a).copy(); v[..., :3] = grade(v[..., :3]); a = Image.fromarray(v)
    if under and os.path.exists(under):   # where Blender has nothing: the app's own backdrop
        u = Image.open(under).convert('RGBA').resize(a.size); c = Image.new('RGBA', a.size, u.getpixel((3, 3))); c.alpha_composite(a); a = c
    if a.getextrema()[3][0] < 255: c = Image.new('RGBA', a.size, (15, 53, 20, 255)); c.alpha_composite(a); a = c
    a = a.convert('RGB'); k = max(w / a.width, h / a.height); a = a.resize((round(a.width * k), round(a.height * k)), Image.LANCZOS); x, y = (a.width - w) // 2, (a.height - h) // 2; return a.crop((x, y, x + w, y + h))
def board(name, cols, rows, w, h, head=None):
    H = h + 26; top = 34 if head else 0; o = Image.new('RGB', (cols * (w + 8) - 8, top + len(rows) * H), 'white'); d = ImageDraw.Draw(o)
    if head:
        for i, t in enumerate(head): d.text((i * (w + 8) + 4, 6), t, fill='black', font=F(20))
    for j, row in enumerate(rows):
        for i, (im, t) in enumerate(row):
            if im is not None: o.paste(im, (i * (w + 8), top + j * H))
            d.text((i * (w + 8) + 4, top + j * H + h + 3), t, fill='black', font=F(17))
    o.save(O + name, quality=91); print(O + name, o.size)
w, h = 640, 480; A = lambda f, m: pic(R + '%s/a-%s.png' % (f, m), w, h); B = lambda f, m: pic(R + '%s/b-%s.png' % (f, m), w, h, R + '%s/a-%s.png' % (f, m), True); G = lambda f, m: pic('/tmp/look/w2/old-%s/a-%s.png' % (f, m), w, h)
board('1-house.jpg', 3, [[(G('ref', m), 'before'), (A('ref', m), 'APP ' + t), (B('ref', m), 'Blender ' + t)] for m, t in (('hero', 'from above'), ('low', 'from low'), ('front', 'the front'), ('under', 'under the table'))], w, h, ['Before (build 167)', 'App now, live 3D', 'Blender, same scene'])
S = lambda k: pic('/tmp/look/ref/spin/%s.png' % k, w, h); C = lambda k: pic('/tmp/look/ref/close/%s.png' % k, w, h); P = lambda k: pic(R + 'spin/%s.png' % k, w, h)
board('2-reference.jpg', 3, [[(S('000'), 'his reference'), (S('009'), 'his reference'), (S('020'), 'his reference')], [(P('r-000'), 'APP'), (P('r-009'), 'APP'), (P('r-020'), 'APP')], [(C('glass'), 'his reference'), (C('front'), 'his reference'), (C('under'), 'his reference')], [(P('c-glass'), 'APP'), (P('c-front'), 'APP'), (P('c-under'), 'APP')]], w, h)
board('3-sites.jpg', 3, [[(A(p, 'site'), 'APP site ' + p), (A(p, 'roof'), 'APP roof ' + p), (A(p, 'street'), 'APP street ' + p)] for p in ('b3', 'a1', 'i1', 'a3')], w, h)
Q = lambda v, t: pic(R + 'hr/h-%s-%s.png' % (v, t), 480, 360)
board('4-hours.jpg', 4, [[(Q('street', '0730'), 'APP 21 Dec, 7:18'), (Q('street', '0900'), '9:00'), (Q('street', '1640'), '16:24'), (Q('street', '1710'), '17:06')], [(Q('above', '0730'), 'APP 21 Dec, 7:18'), (Q('above', '0900'), '9:00'), (Q('above', '1640'), '16:24'), (Q('above', '1770'), '17:42, after sunset')]], 480, 360)
D = lambda m: pic(R + 'doors/%s.png' % m, w, h)
board('5-doors.jpg', 3, [[(D('d-front-shut'), 'APP front door'), (D('d-front-open'), 'open'), (D('d-stair-open'), 'APP stair room door, open')], [(D('d-gate-shut'), 'APP gate'), (D('d-gate-open'), 'open'), (D('d-stair-shut'), 'APP stair room door')]], w, h)
if os.path.exists(R + 'b3/b-site.png'): board('6-blender.jpg', 2, [[(pic(R + 'b3/a-site.png', 960, 720), 'APP site b3'), (pic(R + 'b3/b-site.png', 960, 720, R + 'b3/a-site.png', True), 'Blender site b3')]], 960, 720)
T = lambda m: pic(R + 'still/%s-24.png' % m, 960, 720)
board('7-near.jpg', 2, [[(T('hero'), 'APP'), (T('foot'), 'APP a foot of the table')], [(T('floor'), 'APP under the table'), (T('tank'), 'APP the tank')]], 960, 720)
