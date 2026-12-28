# SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
"""7.0.0: the pictures of the objects, step 2 of 2: rendered with Blender (Cycles) from the models written by export.cjs.
     python3 tools/kinds/render.py [folder of export.cjs, /tmp/kinds] [to, www/img/kinds] [kind ...]
   One light for all: a high key light from the front left, a soft sky, a soft shadow on the floor under the object; no background. 192 px: shown at 64 px or less."""
import base64, io, json, math, os, sys
import numpy as np
from PIL import Image
import bpy
from mathutils import Matrix, Vector

SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/kinds'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'www/img/kinds'
ONLY = sys.argv[3:]
PX, SAMPLES = 192, int(os.environ.get('SAMPLES', '96'))
os.makedirs(OUT, exist_ok=True)


def arr(b, n):
    return None if not b else np.frombuffer(base64.b64decode(b), dtype=np.float32).reshape(-1, n)


def y2z(a):                                             # three.js has y up, Blender z
    return np.stack([a[:, 0], -a[:, 2], a[:, 1]], axis=1)


def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.samples = SAMPLES
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 5
    s.cycles.transparent_max_bounces = 24
    s.render.resolution_x = s.render.resolution_y = PX
    s.render.film_transparent = True
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA'
    s.view_settings.view_transform = 'Standard'
    s.view_settings.look = 'None'
    w = bpy.data.worlds.new('sky')
    s.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
    bg.inputs[0].default_value = (0.97, 0.98, 1.0, 1)
    bg.inputs[1].default_value = 0.52
    return s


def image_of(pic, name):
    if not pic or 'url' not in pic:
        return None
    im = Image.open(io.BytesIO(base64.b64decode(pic['url'].split(',')[1]))).convert('RGBA')
    path = os.path.join(SRC, name + '.png')
    im.save(path)
    img = bpy.data.images.load(path, check_existing=False)
    img.colorspace_settings.name = 'sRGB' if pic.get('srgb') else 'Non-Color'
    img.alpha_mode = 'CHANNEL_PACKED'
    return img


def material(m, i, kind):
    mat = bpy.data.materials.new('%s_%d' % (kind, i))
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    b = nt.nodes.new('ShaderNodeBsdfPrincipled')
    nt.links.new(b.outputs[0], out.inputs[0])
    c = m['color'] or [0.8, 0.8, 0.8]
    b.inputs['Roughness'].default_value = 0.7 if m.get('rough') is None else max(0.12, m['rough'])
    b.inputs['Metallic'].default_value = m.get('metal') or 0
    rgb = nt.nodes.new('ShaderNodeRGB')
    rgb.outputs[0].default_value = (c[0], c[1], c[2], 1)
    last = rgb.outputs[0]
    key = ''
    try:
        key = json.loads(m.get('ud') or '{}').get('key', '')
    except ValueError:
        pass

    def coord():
        g = nt.nodes.new('ShaderNodeNewGeometry')
        return g.outputs['Position']

    def times(a, z):
        x = nt.nodes.new('ShaderNodeMix')
        x.data_type = 'RGBA'
        x.blend_type = 'MULTIPLY'
        x.inputs[0].default_value = 1
        nt.links.new(a, x.inputs[6])
        nt.links.new(z, x.inputs[7])
        return x.outputs[2]
    if m.get('vc'):
        v = nt.nodes.new('ShaderNodeVertexColor')
        v.layer_name = 'col'
        last = times(last, v.outputs[0])
    img = image_of(m.get('map'), '%s_%d' % (kind, i))
    if img:
        t = nt.nodes.new('ShaderNodeTexImage')
        t.image = img
        u = nt.nodes.new('ShaderNodeUVMap')
        u.uv_map = 'uv'
        mp = nt.nodes.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = (m['map']['rep'][0], m['map']['rep'][1], 1)
        mp.inputs['Location'].default_value = (m['map']['off'][0], m['map']['off'][1], 0)
        nt.links.new(u.outputs[0], mp.inputs[0])
        nt.links.new(mp.outputs[0], t.inputs[0])
        last = times(last, t.outputs[0])
        if m.get('alphaTest') or m.get('transparent'):
            if m.get('alphaTest'):
                g = nt.nodes.new('ShaderNodeMath')
                g.operation = 'GREATER_THAN'
                g.inputs[1].default_value = m['alphaTest']
                nt.links.new(t.outputs[1], g.inputs[0])
                nt.links.new(g.outputs[0], b.inputs['Alpha'])
            else:
                nt.links.new(t.outputs[1], b.inputs['Alpha'])
    elif m.get('transparent') and m.get('opacity') is not None:
        b.inputs['Alpha'].default_value = m['opacity']
    # what the app's own shaders draw on a plain colour, as far as it is seen at this size
    if key == 'tinC':                                   # the profiled sheet: its corrugation, along the fall of the roof
        w = nt.nodes.new('ShaderNodeTexWave')
        w.wave_type, w.bands_direction, w.wave_profile = 'BANDS', 'X', 'SIN'
        w.inputs['Scale'].default_value = 1.55
        nt.links.new(coord(), w.inputs[0])
        bp = nt.nodes.new('ShaderNodeBump')
        bp.inputs['Strength'].default_value = 0.9
        bp.inputs['Distance'].default_value = 0.05
        nt.links.new(w.outputs[1], bp.inputs['Height'])
        nt.links.new(bp.outputs[0], b.inputs['Normal'])
        rp = nt.nodes.new('ShaderNodeMapRange')
        rp.inputs[3].default_value, rp.inputs[4].default_value = 0.72, 1.0
        nt.links.new(w.outputs[1], rp.inputs[0])
        cb = nt.nodes.new('ShaderNodeCombineColor')
        for q in range(3):
            nt.links.new(rp.outputs[0], cb.inputs[q])
        last = times(last, cb.outputs[0])
    if key in ('slab-tiles',) and kind not in ('roof-concrete', 'slabstone', 'slabbrick'):      # the joints of a tiled roof, every 600 mm
        br = nt.nodes.new('ShaderNodeTexBrick')
        br.offset = 0
        br.inputs['Color1'].default_value = br.inputs['Color2'].default_value = (1, 1, 1, 1)
        br.inputs['Mortar'].default_value = (0.72, 0.71, 0.69, 1)
        br.inputs['Scale'].default_value = 1
        br.inputs['Mortar Size'].default_value = 0.022
        br.inputs['Brick Width'].default_value = br.inputs['Row Height'].default_value = 0.9
        nt.links.new(coord(), br.inputs[0])
        last = times(last, br.outputs[0])
    nt.links.new(last, b.inputs['Base Color'])
    if m['type'] == 'MeshBasicMaterial':                # a mark on the roof: its own colour, no light on it
        e = nt.nodes.new('ShaderNodeEmission')
        nt.links.new(last, e.inputs[0])
        tr = nt.nodes.new('ShaderNodeBsdfTransparent')
        mx = nt.nodes.new('ShaderNodeMixShader')
        al = b.inputs['Alpha']
        if al.is_linked:
            nt.links.new(al.links[0].from_socket, mx.inputs[0])
        else:
            mx.inputs[0].default_value = al.default_value
        nt.links.new(tr.outputs[0], mx.inputs[1])
        nt.links.new(e.outputs[0], mx.inputs[2])
        nt.links.new(mx.outputs[0], out.inputs[0])
    return mat


class Props:
    """what tells two kinds of the same form apart in their pictures: a door, a grille, a lid; what a part of the roof is used for. In metres, x and y from the middle of the thing."""

    def __init__(self, s, allp, kind):
        lo, hi = allp.min(axis=0), allp.max(axis=0)
        self.s, self.kind, self.c, self.lo, self.hi, self.pts, self.mats = s, kind, (lo + hi) / 2, lo, hi, [], {}

    def mat(self, rgb, rough=0.7, metal=0.0):
        k = (rgb, rough, metal)
        if k not in self.mats:
            m = bpy.data.materials.new('prop')
            m.use_nodes = True
            b = m.node_tree.nodes['Principled BSDF']
            b.inputs['Base Color'].default_value = (*rgb, 1)
            b.inputs['Roughness'].default_value, b.inputs['Metallic'].default_value = rough, metal
            self.mats[k] = m
        return self.mats[k]

    def put(self, verts, faces, m, smooth=False):
        me = bpy.data.meshes.new('prop')
        me.from_pydata([tuple(v) for v in verts], [], faces)
        me.materials.append(m)
        if smooth:
            me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), dtype=bool))
        self.s.collection.objects.link(bpy.data.objects.new('prop', me))
        self.pts.append(np.array(verts, dtype=float))

    def box(self, x0, y0, z0, x1, y1, z1, m):
        v = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
        self.put(v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m)

    def rod(self, a, b, r, m, n=20, r2=None):
        a, b = Vector(a), Vector(b)
        q = (b - a).normalized().to_track_quat('Z', 'Y')
        v = []
        for c, rr in ((a, r), (b, r if r2 is None else r2)):
            v += [c + q @ Vector((math.cos(2 * math.pi * i / n) * rr, math.sin(2 * math.pi * i / n) * rr, 0)) for i in range(n)]
        self.put(v, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))], m)

    def ball(self, c, r, m, n=18):
        v, f = [], []
        for i in range(n + 1):
            for j in range(2 * n):
                t, p = math.pi * i / n, math.pi * j / n
                k = 1 + 0.07 * math.sin(5 * p + 3 * t) * math.sin(4 * t)
                v.append((c[0] + r * k * math.sin(t) * math.cos(p), c[1] + r * k * math.sin(t) * math.sin(p), c[2] + r * k * math.cos(t)))
        for i in range(n):
            for j in range(2 * n):
                a, b = i * 2 * n + j, i * 2 * n + (j + 1) % (2 * n)
                f.append((a, a + 2 * n, b + 2 * n, b))
        self.put(v, f, m, True)

    def add(self):
        cx, cy, z, top, front, left = self.c[0], self.c[1], self.lo[2], self.hi[2], self.lo[1], self.lo[0]
        wood, frame, dark = self.mat((0.13, 0.065, 0.035)), self.mat((0.72, 0.71, 0.68)), self.mat((0.05, 0.055, 0.06), 0.4)
        steel, plaster = self.mat((0.42, 0.44, 0.46), 0.4, 0.6), self.mat((0.6, 0.58, 0.535))
        if self.kind == 'room':
            self.box(cx - 0.95, front - 0.03, z, cx + 0.0, front + 0.02, z + 2.08, frame)
            self.box(cx - 0.88, front - 0.05, z, cx - 0.07, front + 0.02, z + 2.0, wood)
            self.box(cx + 0.35, front - 0.03, z + 0.95, cx + 1.25, front + 0.02, z + 2.05, frame)
            self.box(cx + 0.42, front - 0.04, z + 1.02, cx + 1.18, front + 0.02, z + 1.98, self.mat((0.09, 0.13, 0.16), 0.15))
        elif self.kind == 'liftroom':
            self.box(cx - 0.62, front - 0.03, z + 0.55, cx + 0.62, front + 0.02, z + 1.95, frame)
            for i in range(8):
                self.box(cx - 0.55, front - 0.055, z + 0.63 + i * 0.16, cx + 0.55, front, z + 0.72 + i * 0.16, dark)
            # the hoist beam and hook over the shaft, as it is seen at the top of such a room
            self.box(left - 0.03, cy - 0.45, z + 0.0, left + 0.02, cy + 0.4, z + 2.0, wood)
        elif self.kind == 'mtank':
            self.box(cx - 0.62, cy - 0.32, top, cx + 0.02, cy + 0.32, top + 0.06, frame)
            self.box(cx - 0.54, cy - 0.24, top + 0.06, cx - 0.06, cy + 0.24, top + 0.09, steel)
            self.rod((cx + 0.55, front - 0.05, z + 0.22), (cx + 0.55, front - 0.05, top + 0.16), 0.03, steel)
            self.rod((cx + 0.55, front - 0.05, top + 0.16), (cx + 0.55, front + 0.4, top + 0.16), 0.03, steel)
        elif self.kind == 'dry':
            for sx in (-1.25, 1.25):
                self.rod((cx + sx, cy, z), (cx + sx, cy, z + 1.95), 0.035, steel)
                self.rod((cx + sx, cy - 0.35, z + 1.9), (cx + sx, cy + 0.35, z + 1.9), 0.025, steel)
            for sy in (-0.3, 0.3):
                self.rod((cx - 1.25, cy + sy, z + 1.92), (cx + 1.25, cy + sy, z + 1.92), 0.012, dark, 8)
            for x0, x1, h, sy, c in ((-1.05, -0.35, 1.05, -0.3, (0.75, 0.76, 0.78)), (-0.2, 0.45, 0.8, -0.3, (0.10, 0.28, 0.52)), (0.6, 1.1, 1.0, -0.3, (0.72, 0.42, 0.10)), (-0.75, 0.2, 1.1, 0.3, (0.50, 0.12, 0.12))):
                m, n = self.mat(c, 0.9), 14
                v = [(cx + x0 + (x1 - x0) * i / n, cy + sy + 0.035 * math.sin(i * 1.7) * t, z + 1.93 - h * t) for t in (0, 1) for i in range(n + 1)]
                self.put(v + [(a, b + 0.012, c2) for a, b, c2 in v], [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)] + [(2 * n + 2 + i, 3 * n + 3 + i, 3 * n + 4 + i, 2 * n + 3 + i) for i in range(n)], m, True)
        elif self.kind == 'sit':
            seat = self.mat((0.055, 0.16, 0.07), 0.5)
            for sx, turn in ((-0.72, 1), (0.72, -1)):
                x = cx + sx
                self.box(x - 0.26, cy - 0.26, z + 0.42, x + 0.26, cy + 0.26, z + 0.48, seat)
                bx = x - 0.26 if turn > 0 else x + 0.20
                self.box(bx, cy - 0.26, z + 0.48, bx + 0.06, cy + 0.26, z + 0.98, seat)
                for a in (-0.22, 0.18):
                    for b in (-0.22, 0.18):
                        self.box(x + a, cy + b, z, x + a + 0.05, cy + b + 0.05, z + 0.42, seat)
            t = self.mat((0.62, 0.60, 0.56), 0.5)
            self.rod((cx, cy, z + 0.55), (cx, cy, z + 0.6), 0.34, t, 36)
            self.rod((cx, cy, z), (cx, cy, z + 0.55), 0.04, steel)
            self.rod((cx, cy, z), (cx, cy, z + 0.03), 0.2, steel, 28)
        elif self.kind == 'pray':
            self.box(cx - 0.36, cy - 0.36, z, cx + 0.36, cy + 0.36, z + 0.12, plaster)
            self.box(cx - 0.25, cy - 0.25, z + 0.12, cx + 0.25, cy + 0.25, z + 0.66, plaster)
            self.box(cx - 0.32, cy - 0.32, z + 0.66, cx + 0.32, cy + 0.32, z + 0.78, plaster)
            self.box(cx - 0.12, cy - 0.27, z + 0.28, cx + 0.12, cy - 0.2, z + 0.54, dark)
            self.rod((cx, cy, z + 0.78), (cx, cy, z + 0.95), 0.02, wood, 8)
            for a, b, h, r in ((0, 0, 1.12, 0.2), (0.12, -0.06, 1.0, 0.14), (-0.12, 0.04, 1.02, 0.14)):
                self.ball((cx + a, cy + b, z + h), r, self.mat((0.055, 0.17, 0.045), 0.85))
        elif self.kind == 'roof-concrete':                # the slab with its edge, as cast
            x0, x1, y0, y1 = left - 0.07, self.hi[0] + 0.07, front - 0.07, self.hi[1] + 0.07
            self.box(x0, y0, top - 0.02, x1, y1, top + 0.15, self.mat((0.43, 0.43, 0.42), 0.9))
        elif self.kind == 'roof-brick':
            self.bricks(left - 0.08, self.hi[0] + 0.08, front - 0.08, self.hi[1] + 0.08, top)
        elif self.kind == 'roof-stone':
            self.stones(left - 0.1, self.hi[0] + 0.1, front - 0.12, self.hi[1] + 0.12, top)
        elif self.kind in ('slabstone', 'slabbrick'):     # the front half of one, the rest a concrete slab as cast
            x0, x1, y0, y1 = left - 0.07, self.hi[0] + 0.07, front - 0.07, self.hi[1] + 0.07
            ym = y0 + (y1 - y0) * 0.52
            self.box(x0, ym, top - 0.02, x1, y1, top + 0.15, self.mat((0.43, 0.43, 0.42), 0.9))
            (self.stones if self.kind == 'slabstone' else self.bricks)(x0 - 0.02, x1 + 0.02, y0 - 0.04, ym, top + 0.05)
        elif self.kind == 'duct':                         # the opening in the slab under its grill
            a, b = 0.45, 0.95
            slab, inside = self.mat((0.485, 0.472, 0.449), 0.9), self.mat((0.03, 0.03, 0.033), 0.9)
            z1 = z - 0.004
            for x0, y0, x1, y1 in ((-b, -b, b, -a), (-b, a, b, b), (-b, -a, -a, a), (a, -a, b, a)):
                self.box(cx + x0, cy + y0, z1 - 0.13, cx + x1, cy + y1, z1, slab)
            self.box(cx - a, cy - a, z1 - 0.6, cx + a, cy + a, z1 - 0.5, inside)
            for x0, y0, x1, y1 in ((-a - 0.01, -a, -a, a), (a, -a, a + 0.01, a), (-a, -a - 0.01, a, -a), (-a, a, a, a + 0.01)):
                self.box(cx + x0, cy + y0, z1 - 0.6, cx + x1, cy + y1, z1 - 0.13, self.mat((0.2, 0.19, 0.18), 0.95))
        return self.pts

    def bricks(self, x0, x1, y0, y1, top):               # bricks laid flat on steel joists, their heads at the edge
        L, G, rows = 0.29, 0.022, int(round((y1 - y0) / 0.145))       # a little larger than a brick of 230 x 115: it is seen at 58 px
        tones = [(0.40, 0.115, 0.062), (0.35, 0.098, 0.055), (0.44, 0.135, 0.075), (0.38, 0.108, 0.060), (0.32, 0.090, 0.052)]
        w = (y1 - y0) / rows
        for j in range(rows):
            x, i = x0 - (L / 2 if j % 2 else 0), 0
            while x < x1 - 0.02:
                a, b = max(x, x0) + G / 2, min(x + L, x1) - G / 2
                if b - a > 0.03:
                    self.box(a, y0 + j * w + G / 2, top + 0.02, b, y0 + (j + 1) * w - G / 2, top + 0.125, self.mat(tones[(i * 7919 + j * j * 611 + i * j * 37) % 97 % 5], 0.9))
                x, i = x + L, i + 1
        self.box(x0 + 0.012, y0 + 0.012, top + 0.02, x1 - 0.012, y1 - 0.012, top + 0.112, self.mat((0.50, 0.48, 0.44), 0.95))
        for k in range(5):                            # the heads of the joists the bricks lie on
            x = x0 + 0.22 + k * (x1 - x0 - 0.44) / 4
            self.box(x - 0.035, y0 - 0.02, top - 0.10, x + 0.035, y1, top + 0.02, self.mat((0.16, 0.155, 0.15), 0.6, 0.3))

    def stones(self, x0, x1, y0, y1, top):               # long slabs side by side, their joints pointed, on the walls
        n = 6
        w = (x1 - x0) / n
        tones = [(0.36, 0.20, 0.145), (0.42, 0.235, 0.17), (0.33, 0.185, 0.135), (0.40, 0.22, 0.155), (0.37, 0.21, 0.155), (0.43, 0.245, 0.18)]
        for i in range(n):
            self.box(x0 + i * w + 0.014, y0, top - 0.01, x0 + (i + 1) * w - 0.014, y1, top + 0.075, self.mat(tones[i], 0.85))
        self.box(x0 + 0.02, y0 + 0.03, top - 0.01, x1 - 0.02, y1 - 0.03, top + 0.055, self.mat((0.5, 0.49, 0.46), 0.95))


def render(kind):
    d = json.load(open(os.path.join(SRC, kind + '.json')))
    s = clear()
    mats = [material(m, i, kind) for i, m in enumerate(d['mats'])]
    pts = []
    for k, p in enumerate(d['parts']):
        if p['line'] or p['n'] < 3 or '"contact"' in d['mats'][p['m']]['ud']:      # the app's own soft shadow: Blender casts a real one
            continue
        pos, nor, uv, col = y2z(arr(p['pos'], 3)), arr(p['nor'], 3), arr(p['uv'], 2), arr(p['col'], 3)
        n = len(pos) // 3 * 3
        me = bpy.data.meshes.new('%s_%d' % (kind, k))
        me.from_pydata(pos[:n].tolist(), [], np.arange(n).reshape(-1, 3).tolist())
        if uv is not None:
            me.uv_layers.new(name='uv').data.foreach_set('uv', uv[:n].ravel())
        a = me.color_attributes.new(name='col', type='FLOAT_COLOR', domain='POINT')
        cc = np.ones((n, 4), dtype=np.float32)
        if col is not None:
            cc[:, :3] = col[:n]
        a.data.foreach_set('color', cc.ravel())
        me.polygons.foreach_set('use_smooth', np.ones(n // 3, dtype=bool))
        if nor is not None:
            nn = y2z(nor)[:n]
            ln = np.linalg.norm(nn, axis=1, keepdims=True)
            nn = np.where(ln > 1e-6, nn / np.maximum(ln, 1e-6), [[0, 0, 1]])
            me.normals_split_custom_set_from_vertices(nn.tolist())
        ob = bpy.data.objects.new(me.name, me)
        me.materials.append(mats[p['m']])
        s.collection.objects.link(ob)
        pts.append(pos[:n])
    allp = np.concatenate(pts)
    more = Props(s, allp, kind).add()
    if more:
        allp = np.concatenate([allp] + more)
    # the camera: the yaw and pitch of the app's picture, fitted to the points themselves (o.focus: to the box of the thing in view)
    o = d['opt']
    yaw, pitch = math.radians(o.get('yaw', -32)), math.radians(o.get('pitch', 26))
    dr = np.array([math.sin(yaw) * math.cos(pitch), -math.cos(yaw) * math.cos(pitch), math.sin(pitch)])
    b0, b1 = np.array(d['box'][0]), np.array(d['box'][1])
    if o.get('focus'):
        corners = np.array([[x, -z, y] for x in (b0[0], b1[0]) for y in (b0[1], b1[1]) for z in (b0[2], b1[2])])
        fit = corners
    else:
        fit = allp
    zax = Vector(dr).normalized()
    xax = Vector((0, 0, 1)).cross(zax).normalized()
    yax = zax.cross(xax)
    X, Y = fit @ np.array(xax), fit @ np.array(yax)
    margin = o.get('margin', 0.05)
    half = max(X.max() - X.min(), Y.max() - Y.min(), 0.2) / 2 * (1 + 2 * margin)
    cx, cy = (X.max() + X.min()) / 2, (Y.max() + Y.min()) / 2
    depth = (allp @ np.array(zax)).max() + 50
    cam = bpy.data.cameras.new('cam')
    cam.type = 'ORTHO'
    cam.ortho_scale = 2 * half
    cam.clip_end = 5000
    co = bpy.data.objects.new('cam', cam)
    m = Matrix((xax, yax, zax)).transposed().to_4x4()
    m.translation = xax * cx + yax * cy + zax * depth
    co.matrix_world = m
    s.collection.objects.link(co)
    s.camera = co
    sun = bpy.data.lights.new('key', 'SUN')
    sun.energy = 2.9
    sun.angle = math.radians(14)
    sun.color = (1.0, 0.94, 0.85)
    so = bpy.data.objects.new('key', sun)
    away = Vector((-0.92, -0.34, 1.0)).normalized()      # one side in the light, the other in half shade, the top the brightest: the form reads at 40 px
    so.rotation_mode = 'QUATERNION'
    so.rotation_quaternion = away.to_track_quat('Z', 'Y')
    s.collection.objects.link(so)
    fo = None
    if not o.get('focus'):
        r = 40 * half
        fl = bpy.data.meshes.new('floor')
        z = float(allp[:, 2].min()) - 0.002
        c = allp.mean(axis=0)
        fl.from_pydata([(c[0] - r, c[1] - r, z), (c[0] + r, c[1] - r, z), (c[0] + r, c[1] + r, z), (c[0] - r, c[1] + r, z)], [], [(0, 1, 2, 3)])
        fo = bpy.data.objects.new('floor', fl)
        fo.is_shadow_catcher = True
        s.collection.objects.link(fo)
    tmp = os.path.join(SRC, '_' + kind + '.png')
    s.render.filepath = tmp
    bpy.ops.render.render(write_still=True)
    im = Image.open(tmp).convert('RGBA')
    if fo:                                              # the shadow fades out before the edge of the picture: the thing alone gives the mask
        fo.hide_render = True
        s.cycles.samples, s.cycles.use_denoising = 16, False
        s.render.filepath = os.path.join(SRC, '_mask.png')
        bpy.ops.render.render(write_still=True)
        a = np.asarray(im).astype(np.float32)
        t = np.asarray(Image.open(os.path.join(SRC, '_mask.png')).convert('RGBA')).astype(np.float32)[:, :, 3] / 255
        yy, xx = np.mgrid[0:PX, 0:PX] / (PX - 1) * 2 - 1
        far = np.clip((1 - np.maximum(np.abs(xx), np.abs(yy))) / 0.42, 0, 1)
        far = far * far * (3 - 2 * far)
        a[:, :, 3] *= t + (1 - t) * far * 0.62
        im = Image.fromarray(a.round().clip(0, 255).astype(np.uint8), 'RGBA')
    f = os.path.join(OUT, kind + '.webp')
    im.save(f, 'WEBP', quality=86, method=6, exact=False)
    return os.path.getsize(f)


if __name__ == '__main__':
    kinds = ONLY or sorted(f[:-5] for f in os.listdir(SRC) if f.endswith('.json'))
    total = 0
    for k in kinds:
        n = render(k)
        total += n
        print(k, n, 'bytes', flush=True)
    print(len(kinds), 'pictures,', total, 'bytes')
