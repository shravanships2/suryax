# SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
"""7.0.0: the pictures of the ready looks on the House appearance screen (www/img/looks/<id>.webp), made by Blender (Bharat, 27 Dec 2026:
"only use blender to render anything"): one small house, in the wall, border, roof floor and parapet top of each look, from www/js/engine/looks.js.
  node tools/look/looks/data.mjs > /tmp/looks.json
  python3 tools/look/looks/tiles.py /tmp/looks.json www/img/looks [samples] [only these ids]
A picture is shown at 98 by 56 px, so its joints, its borders and its coping are drawn larger than they are built (K). Made again when a look or a paint
changes. bpy 5.3 (pip install bpy); about 20 s for the seven on two processors."""
import json, math, os, sys, tempfile
import bpy
import numpy as np
from mathutils import Vector
from PIL import Image

looks = json.load(open(sys.argv[1])); out = sys.argv[2]; spp = int(sys.argv[3]) if len(sys.argv) > 3 else 96; only = sys.argv[4].split(',') if len(sys.argv) > 4 else None
W, H = 392, 224            # drawn at this size, kept at three quarters of it (3 points a px)
K = 2.0                    # how much larger the coping and the joints are than built
LX, LY, Z, PAR, T = 11.6, 7.2, 3.1, 0.95, 0.24

def scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = spp; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.cycles.seed = 7
    sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.view_settings.exposure = 0.0
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    wd = bpy.data.worlds.new('sky'); sc.world = wd; wd.use_nodes = True; bg = wd.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.66, 0.76, 0.92, 1); bg.inputs[1].default_value = 0.44
    # the sun over the right shoulder: the front in full light, the side wall in soft shade, the shadow of the parapet on the floor
    su = bpy.data.lights.new('sun', 'SUN'); su.energy = 3.3; su.angle = math.radians(1.6); su.color = (1.0, 0.92, 0.80); so = bpy.data.objects.new('sun', su); sc.collection.objects.link(so)
    so.rotation_euler = Vector((-0.42, 0.80, -0.78)).to_track_quat('-Z', 'Y').to_euler()
    cam = bpy.data.cameras.new('cam'); cam.lens = 60; cam.sensor_width = 36; co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    eye, at = Vector((-10.6, -20.6, 13.6)), Vector((LX / 2 - 0.35, LY / 2 - 0.1, 2.35)); co.location = eye; co.rotation_euler = (at - eye).to_track_quat('-Z', 'Y').to_euler()
    return sc

def paint(name, c, rough=0.85, tex=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = (*c, 1); p.inputs['Roughness'].default_value = rough; p.inputs['Specular IOR Level'].default_value = 0.25
    N, L = nt.nodes.new, nt.links.new
    if not tex: return m
    g = N('ShaderNodeNewGeometry'); kind = tex
    if kind == 'mosaic':
        v = N('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 2.6; L(g.outputs['Position'], v.inputs['Vector']); e = N('ShaderNodeTexVoronoi'); e.feature = 'DISTANCE_TO_EDGE'; e.inputs['Scale'].default_value = 2.6; L(g.outputs['Position'], e.inputs['Vector'])
        bw = N('ShaderNodeRGBToBW'); L(v.outputs['Color'], bw.inputs[0]); r = N('ShaderNodeValToRGB'); L(bw.outputs[0], r.inputs[0]); r.color_ramp.interpolation = 'CONSTANT'
        for i, (at, k) in enumerate(((0.0, (1.12, 1.12, 1.12)), (0.42, (0.98, 0.97, 0.95)), (0.58, (0.72, 0.79, 0.84)), (0.70, (1.05, 1.03, 0.98)))):
            el = r.color_ramp.elements[i] if i < 2 else r.color_ramp.elements.new(at); el.position = at; el.color = (*[min(1, a * b) for a, b in zip(c, k)], 1)
        mr = N('ShaderNodeMapRange'); mr.inputs[1].default_value = 0.02; mr.inputs[2].default_value = 0.05; L(e.outputs['Distance'], mr.inputs[0]); mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; L(mr.outputs[0], mx.inputs[0]); mx.inputs[6].default_value = (*[a * 0.45 for a in c], 1); L(r.outputs[0], mx.inputs[7]); L(mx.outputs[2], p.inputs['Base Color'])
        return m
    pitch, joint, dark, tone = tex
    b = N('ShaderNodeTexBrick'); b.offset = 0.0; b.inputs['Scale'].default_value = 1.0; b.inputs['Brick Width'].default_value = pitch; b.inputs['Row Height'].default_value = pitch; b.inputs['Mortar Size'].default_value = joint; b.inputs['Mortar Smooth'].default_value = 0.3
    b.inputs['Color1'].default_value = (*[a * (1 - tone) for a in c], 1); b.inputs['Color2'].default_value = (*[min(1, a * (1 + tone)) for a in c], 1); b.inputs['Mortar'].default_value = (*[a * dark for a in c], 1); L(g.outputs['Position'], b.inputs['Vector']); L(b.outputs['Color'], p.inputs['Base Color'])
    return m

def box(a, b, m, drop=None):
    (x0, y0, z0), (x1, y1, z1) = a, b; v = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    return mesh(v, f, m)
def mesh(v, f, m):
    me = bpy.data.meshes.new('m'); me.from_pydata(v, [], f); me.update(); ob = bpy.data.objects.new('o', me); me.materials.append(m); bpy.context.scene.collection.objects.link(ob); return ob
def ring(x0, y0, x1, y1, t, z0, z1, o, m):
    """four walls t thick, inside the outline, standing o out of it"""
    box((x0 - o, y0 - o, z0), (x1 + o, y0 + t, z1), m); box((x0 - o, y1 - t, z0), (x1 + o, y1 + o, z1), m); box((x0 - o, y0 + t, z0), (x0 + t, y1 - t, z1), m); box((x1 - t, y0 + t, z0), (x1 + o, y1 - t, z1), m)
def slope(x0, y0, x1, y1, t, z, o, fall, th, m):
    """clay tiles sloping out over the parapet, one round tile beside the other"""
    for (p, d, n, ln) in (((x0 - o, y0), (1, 0), (0, -1), x1 - x0 + 2 * o), ((x1, y0 - o), (0, 1), (1, 0), y1 - y0 + 2 * o), ((x1 + o, y1), (-1, 0), (0, 1), x1 - x0 + 2 * o), ((x0, y1 + o), (0, -1), (-1, 0), y1 - y0 + 2 * o)):
        k = max(1, round(ln / 0.30)); w = ln / k
        for i in range(k):
            s0, q = i * w, []
            for u, (oo, zz) in enumerate(((o, z - fall), (-t, z))):
                for j in range(7):
                    a = math.pi * j / 6; s = s0 + w / 2 - math.cos(a) * w * 0.49; q.append((p[0] + d[0] * s + n[0] * oo, p[1] + d[1] * s + n[1] * oo, zz + math.sin(a) * w * 0.34))
            f = [(j, j + 1, j + 8, j + 7) for j in range(6)] + [tuple(range(6, -1, -1))]; mesh(q, f, m)
        c = [(0, o, z - fall), (ln, o, z - fall), (ln, -t, z), (0, -t, z)]; v = [(p[0] + d[0] * s + n[0] * oo, p[1] + d[1] * s + n[1] * oo, zz + e) for e in (0, -th) for s, oo, zz in c]; mesh(v, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], m)

def top(x0, y0, x1, y1, t, z, L, edge, own):
    """the layers of the coping from the top down; gives how high the wall under them is"""
    for l in L['layers']:
        th, o = l['t'] / 1000 * (K if l['t'] < 100 else 1.25), l['out'] / 1000 * K
        if l.get('fall'): slope(x0, y0, x1, y1, t, z, o, l['fall'] / 1000 * K, 0.06, own); z -= 0.06; continue
        ring(x0, y0, x1, y1, t, z - th, z, o, own); z -= th
    return z

def house(L):
    wall, edge = paint('wall', L['wall']), paint('edge', L['edge'], 0.7); own = paint('own', L['top'], 0.8) if L['top'] else edge
    f = L['floor']; kind = {'tiles': (1.2, 0.05, 0.62, 0.05), 'terracotta': (0.6, 0.032, 0.62, 0.10), 'stone': (0.9, 0.04, 0.6, 0.10), 'mosaic': 'mosaic'}.get(f); floor = paint('floor', L['paint'], 0.45 if f == 'oxide' else 0.85, kind)
    wood, plinth = paint('wood', (0.13, 0.055, 0.025), 0.5), paint('plinth', [c * 0.72 for c in L['wall']])
    box((0, 0, 0), (LX, LY, Z), wall); box((0.01, 0.01, Z - 0.05), (LX - 0.01, LY - 0.01, Z), floor); box((T, T, Z), (LX - T, LY - T, Z + 0.012), floor)
    ring(0, 0, LX, LY, T, Z, top(0, 0, LX, LY, T, Z + PAR, L, edge, own), 0, wall)
    ring(0, 0, LX, LY, 0.05, Z - 0.17, Z + 0.03, 0.07, edge); ring(0, 0, LX, LY, 0.05, 0, 0.42, 0.05, plinth)
    # the stair room at the back, its door to the roof
    x0, y0, x1, y1, zt = LX - 3.2, LY - 3.0, LX, LY, Z + 2.55
    box((x0, y0, Z), (x1, y1, zt), wall); ring(x0, y0, x1, y1, 0.05, zt - 0.14, zt + 0.02, 0.10, edge); box((x0 + 0.02, y0 + 0.02, zt), (x1 - 0.02, y1 - 0.02, zt + 0.03), paint('cap', [c * 0.9 for c in L['wall']]))
    box((x0 + 0.5, y0 - 0.03, Z), (x0 + 1.45, y0 + 0.02, Z + 2.0), wood)
    # what it stands on: only its shadow is drawn
    g = box((-30, -30, -0.05), (40, 40, 0), paint('ground', (0.8, 0.8, 0.8))); g.is_shadow_catcher = True

def soft(im):
    """the shadow on the ground lighter: it says that the house stands, no more"""
    a = np.asarray(im).astype(np.uint16).copy(); dark = (a[..., :3].max(-1) < 40) & (a[..., 3] < 255); a[..., 3] = np.where(dark, a[..., 3] * 3 // 8, a[..., 3]); return Image.fromarray(a.astype(np.uint8), 'RGBA')

os.makedirs(out, exist_ok=True)
for L in looks:
    if only and L['id'] not in only: continue
    sc = scene(); house(L); p = os.path.join(tempfile.gettempdir(), 'look-%s.png' % L['id']); sc.render.filepath = p; bpy.ops.render.render(write_still=True)
    im = soft(Image.open(p).convert('RGBA')).resize((W * 3 // 4, H * 3 // 4), Image.LANCZOS); q = os.path.join(out, L['id'] + '.webp'); im.save(q, quality=86, method=6); print(q, im.size, os.path.getsize(q))
