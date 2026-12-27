# A scene of the app drawn by Blender (Cycles) with the app's own finishes, its true sun and its cameras:
# python3 scene2.py <dump.json> <cams.json> <out prefix> <w> <h> <samples> [names]
# cams: { name: {eye:[x,y,z], at:[..], fovY} } in metres of the app (x east, y north, z up). dump: LAB.dump2()
import sys, json, math, base64, os
sys.path.insert(0, '/tmp/look/blender')
import bpy, numpy as np
from mathutils import Vector
from lib import reset, render, world_sky
D = json.load(open(sys.argv[1])); CAMS = json.load(open(sys.argv[2])); OUT, W, H, SPP = sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6])
only = sys.argv[7].split(',') if len(sys.argv) > 7 else list(CAMS)
EV = float(os.environ.get('EV', '0'))
reset(); sc = bpy.context.scene
f32 = lambda s, k: np.frombuffer(base64.b64decode(s), np.float32).reshape(-1, k)
IM = {}
for k, q in D['pics'].items():
    a = np.frombuffer(base64.b64decode(q['d']), np.uint8).reshape(q['h'], q['w'], 4).astype(np.float32) / 255
    if q['up'] < 0: a = a[::-1]
    im = bpy.data.images.new(k, q['w'], q['h'], alpha=True, float_buffer=False); im.colorspace_settings.name = 'sRGB' if q['srgb'] else 'Non-Color'; im.alpha_mode = 'CHANNEL_PACKED'
    im.pixels.foreach_set(np.ascontiguousarray(a).ravel()); im.update(); im.pack(); IM[k] = im
MATS = {}
E = D.get('earth')
if E:
    a = np.frombuffer(base64.b64decode(E['d']), np.uint8).reshape(E['n'], E['n'], 4).astype(np.float32) / 255; a[..., 3] = 1
    im = bpy.data.images.new('earth', E['n'], E['n'], alpha=True, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; im.pixels.foreach_set(np.ascontiguousarray(a).ravel()); im.update(); im.pack(); IM['earth'] = im
def earth_mat():
    if 'earth' in MATS: return MATS['earth']
    m = bpy.data.materials.new('earth'); m.use_nodes = True; nt = m.node_tree; p = nt.nodes.get('Principled BSDF'); N = nt.nodes.new; L = nt.links.new; R, c = E['R'], E['c']
    g = N('ShaderNodeNewGeometry'); mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (0.5 / R, 0.5 / R, 1); mp.inputs['Location'].default_value = (0.5 - c[0] * 0.5 / R, 0.5 - c[1] * 0.5 / R, 0); L(g.outputs['Position'], mp.inputs[0])
    tx = N('ShaderNodeTexImage'); tx.image = IM['earth']; tx.extension = 'CLIP'; tx.interpolation = 'Cubic'; L(mp.outputs[0], tx.inputs[0])
    nz = N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 0.35; nz.inputs['Detail'].default_value = 9; nz.inputs['Roughness'].default_value = 0.65; L(g.outputs['Position'], nz.inputs['Vector']); rp = N('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = 0.38; rp.color_ramp.elements[0].color = (0.27, 0.26, 0.15, 1); rp.color_ramp.elements[1].position = 0.62; rp.color_ramp.elements[1].color = (0.50, 0.43, 0.30, 1); L(nz.outputs[0], rp.inputs[0])
    mx = N('ShaderNodeMixRGB'); L(tx.outputs['Alpha'], mx.inputs[0]); L(rp.outputs[0], mx.inputs[1]); L(tx.outputs['Color'], mx.inputs[2]); L(mx.outputs[0], p.inputs['Base Color']); p.inputs['Roughness'].default_value = 0.96; p.inputs['Specular IOR Level'].default_value = 0.1
    bw = N('ShaderNodeRGBToBW'); L(mx.outputs[0], bw.inputs[0]); bp = N('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.55; bp.inputs['Distance'].default_value = 0.05; L(bw.outputs[0], bp.inputs['Height']); L(bp.outputs[0], p.inputs['Normal'])
    MATS['earth'] = m; return m
def mat(q):
    key = json.dumps([q['k'], [round(v, 4) for v in q['c']], q['r'], q['m'], q['o'], q['t'], q['wear'], q.get('tile'), bool(q['col']), q['em']])
    if key in MATS: return MATS[key]
    m = bpy.data.materials.new('m%d %s' % (len(MATS), q['k'])); m.use_nodes = True; nt = m.node_tree; p = nt.nodes.get('Principled BSDF'); N = nt.nodes.new; L = nt.links.new; I = p.inputs
    def math2(op, a, b, c=None):
        n = N('ShaderNodeMath'); n.operation = op
        for i, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: L(v, n.inputs[i])
        return n.outputs[0]
    def vmul(a, b):
        n = N('ShaderNodeVectorMath'); n.operation = 'MULTIPLY'
        for i, v in enumerate((a, b)):
            if isinstance(v, (tuple, list)): n.inputs[i].default_value = v
            else: L(v, n.inputs[i])
        return n.outputs[0]
    glassy = q['k'].startswith('glass'); I['Roughness'].default_value = q['r']; I['Metallic'].default_value = q['m']; I['Specular IOR Level'].default_value = 0.5 if q['r'] < 0.7 else 0.3
    base = N('ShaderNodeRGB'); base.outputs[0].default_value = (*q['c'], 1); col = base.outputs[0]
    if q['t']:
        uv = N('ShaderNodeUVMap'); uv.uv_map = 'uv'; mp = N('ShaderNodeMapping'); r, o = D['pics'][q['t']]['rep'], D['pics'][q['t']]['off']; mp.inputs['Scale'].default_value = (r[0], r[1], 1); mp.inputs['Location'].default_value = (o[0], o[1], 0); L(uv.outputs[0], mp.inputs[0])
        tx = N('ShaderNodeTexImage'); tx.image = IM[q['t']]; tx.interpolation = 'Cubic'; L(mp.outputs[0], tx.inputs[0]); col = vmul(col, tx.outputs['Color'])
        if glassy:
            inv = math2('SUBTRACT', 1.0, tx.outputs['Alpha']); L(inv, I['Metallic']); I['Roughness'].default_value = 0.2; I['Coat Weight'].default_value = 1.0; I['Coat Roughness'].default_value = 0.05; I['Coat IOR'].default_value = 1.33
        elif q['a'] or q['o'] < 1:
            L(tx.outputs['Alpha'], I['Alpha'])
        if q['em']: L(vmul(tx.outputs['Color'], tuple(q['em'])), I['Emission Color']); I['Emission Strength'].default_value = 0.0   # light through the back: real light does that here
    if q['col']:
        vc = N('ShaderNodeVertexColor'); vc.layer_name = 'col'; col = vmul(col, vc.outputs[0])
    w = q['wear']; worn = D.get('worn')
    if w and worn:
        uv = N('ShaderNodeUVMap'); uv.uv_map = 'worn'
        def read(sx, sy, off=None):
            mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (sx, sy, 1); L(uv.outputs[0], mp.inputs[0])
            if off is not None: L(off, mp.inputs['Location'])
            tx = N('ShaderNodeTexImage'); tx.image = IM[worn]; L(mp.outputs[0], tx.inputs[0]); s = N('ShaderNodeSeparateColor'); L(tx.outputs['Color'], s.inputs[0]); return s.outputs[0], s.outputs[1]
        # 7.0.0: as www/js/look/surface.js has it: the joints of the floor as wide as they are, a tone of its own for each tile, the marks of the trowel
        tile = q.get('tile'); off = None; wid = None; joint = None
        if tile and q['uv']:
            fv = N('ShaderNodeUVMap'); fv.uv_map = 'uv'; sp = N('ShaderNodeSeparateXYZ'); L(fv.outputs[0], sp.inputs[0]); cb = N('ShaderNodeCombineXYZ'); far = []
            for i in (0, 1):
                x = math2('MULTIPLY', sp.outputs[i], 1000.0 / tile['pitch']); L(math2('FLOOR', x, None), cb.inputs[i]); far.append(math2('ABSOLUTE', math2('SUBTRACT', math2('FRACT', math2('ADD', x, 0.5), None), 0.5), None))
            wn = N('ShaderNodeTexWhiteNoise'); wn.noise_dimensions = '2D'; L(cb.outputs[0], wn.inputs[0]); wid = wn.outputs['Value']; oc = N('ShaderNodeCombineXYZ'); L(math2('MULTIPLY', wid, 3.7), oc.inputs[0]); L(math2('MULTIPLY', wid, 3.7), oc.inputs[1]); off = oc.outputs[0]
            joint = math2('LESS_THAN', math2('MINIMUM', far[0], far[1]), tile['joint'] / 2 / tile['pitch'])
        broad, _ = read(0.23, 0.23, off); relief = w.get('relief', 0) * float(os.environ.get('CALM', '1')); _, grain = read(*((0.83, 0.83) if relief else (1.9, 1.9)))
        t = math2('ADD', math2('MULTIPLY', math2('SUBTRACT', broad, 1.0), w['broad']), math2('MULTIPLY', math2('SUBTRACT', grain, 1.0), w['grain']))
        if wid is not None: t = math2('ADD', t, math2('MULTIPLY', math2('SUBTRACT', wid, 0.5), tile['tone']))
        lean = None
        if relief:
            def slope(k):
                mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (k, k, 1); L(uv.outputs[0], mp.inputs[0]); tx = N('ShaderNodeTexImage'); tx.image = IM[worn]; L(mp.outputs[0], tx.inputs[0]); s = N('ShaderNodeSeparateColor'); L(tx.outputs['Color'], s.inputs[0])
                return math2('SUBTRACT', s.outputs[2], 0.5), math2('SUBTRACT', tx.outputs['Alpha'], 0.5)
            a, b = slope(0.83), slope(0.23); lean = [math2('MULTIPLY', math2('ADD', a[i], math2('MULTIPLY', b[i], 0.7)), relief) for i in (0, 1)]; t = math2('ADD', t, math2('MULTIPLY', lean[1], 0.42))
        c3 = N('ShaderNodeCombineXYZ')
        for i, k in enumerate((0.88, 1.0, 1.14)): L(math2('MULTIPLY_ADD', t, k, 1.0), c3.inputs[i])
        col = vmul(col, c3.outputs[0])
        if joint is not None:
            j3 = N('ShaderNodeCombineXYZ'); jf = math2('SUBTRACT', 1.0, math2('MULTIPLY', joint, tile['dark']))
            for i in (0, 1, 2): L(jf, j3.inputs[i])
            col = vmul(col, j3.outputs[0])
        if w['dust']:
            g = N('ShaderNodeNewGeometry'); s3 = N('ShaderNodeSeparateXYZ'); L(g.outputs['True Normal'], s3.inputs[0]); mr = N('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'; mr.inputs['From Min'].default_value = 0.4; L(s3.outputs[2], mr.inputs[0])
            fac = math2('MULTIPLY', math2('MULTIPLY', mr.outputs[0], w['dust']), math2('MULTIPLY_ADD', broad, 1.2, 0.4)); mx = N('ShaderNodeMixRGB'); L(fac, mx.inputs[0]); L(col, mx.inputs[1]); mx.inputs[2].default_value = (0.42, 0.355, 0.27, 1); col = mx.outputs[0]
        bump = N('ShaderNodeBump'); bump.inputs['Strength'].default_value = min(1.0, w['bump'] * 3.0); bump.inputs['Distance'].default_value = 0.0016; L(grain, bump.inputs['Height'])
    # edges as they are made: a hair round, so that they catch the light
    bv = N('ShaderNodeBevel'); bv.samples = 4; bv.inputs['Radius'].default_value = 0.004 if q['r'] > 0.8 else 0.0015
    if w and worn and lean:
        # the plaster leans this way and that: the direction along the wall and the one up it
        sn = N('ShaderNodeSeparateXYZ'); L(bv.outputs[0], sn.inputs[0]); c4 = N('ShaderNodeCombineXYZ'); L(math2('MULTIPLY_ADD', sn.outputs[1], lean[0], sn.outputs[0]), c4.inputs[0]); L(math2('SUBTRACT', sn.outputs[1], math2('MULTIPLY', sn.outputs[0], lean[0])), c4.inputs[1]); L(math2('ADD', sn.outputs[2], lean[1]), c4.inputs[2])
        nz = N('ShaderNodeVectorMath'); nz.operation = 'NORMALIZE'; L(c4.outputs[0], nz.inputs[0]); L(nz.outputs[0], I['Normal'])
    elif w and worn and w['bump']: L(bv.outputs[0], bump.inputs['Normal']); L(bump.outputs[0], I['Normal'])
    elif not q['k'].startswith(('leaf', 'glass', 'back')): L(bv.outputs[0], I['Normal'])
    L(col, I['Base Color'])
    if q['k'].startswith('winGlass'): I['Roughness'].default_value = 0.03; I['Coat Weight'].default_value = 0.5
    MATS[key] = m; return m
for i, q in enumerate(D['meshes']):
    if q['o'] < 0.9 or (q['k'] == 'earth' and not E): continue
    P = f32(q['p'], 3); n = len(P) // 3; P = P[:n * 3]; T = P.reshape(-1, 3, 3); nn = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); ln = np.linalg.norm(nn, axis=1); ok = ln > 1e-10
    if not ok.any(): continue
    T = T[ok]; nn = nn[ok] / ln[ok][:, None]; n = len(T); me = bpy.data.meshes.new('q%d %s' % (i, q['k']))
    me.vertices.add(n * 3); me.vertices.foreach_set('co', T.ravel()); me.loops.add(n * 3); me.loops.foreach_set('vertex_index', np.arange(n * 3)); me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(n) * 3); me.polygons.foreach_set('loop_total', np.full(n, 3)); me.update(calc_edges=True)
    keep = np.repeat(ok, 3)
    if q['uv']: me.uv_layers.new(name='uv').data.foreach_set('uv', f32(q['uv'], 2)[:len(keep)][keep].ravel())
    if q['wear']:
        up = np.abs(nn[:, 2]) > 0.6; h = np.maximum(1e-6, np.hypot(nn[:, 0], nn[:, 1]))[:, None]; hn = nn[:, :2] / h; X = T.reshape(-1, 3); r3 = lambda v: np.repeat(v, 3, axis=0)
        u = np.where(r3(up), X[:, 0], X[:, 0] * r3(hn[:, 1]) - X[:, 1] * r3(hn[:, 0])); v = np.where(r3(up), -X[:, 1], X[:, 2])
        me.uv_layers.new(name='worn').data.foreach_set('uv', np.stack([u, v], 1).astype(np.float32).ravel()); lv = np.where(r3(up), 0.0, 1.0).astype(np.float32); me.uv_layers.new(name='level').data.foreach_set('uv', np.stack([lv, lv], 1).ravel())
    if q['col']:
        c = f32(q['col'], 3)[:len(keep)][keep]; ca = me.color_attributes.new('col', 'FLOAT_COLOR', 'CORNER'); ca.data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
    me.materials.append(earth_mat() if q['k'] == 'earth' else mat(q)); ob = bpy.data.objects.new(me.name, me)
    # one skin again: the bevel of an edge needs the faces beside it
    import bmesh
    if n < 60000: bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0002); bm.to_mesh(me); bm.free()
    me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); me.set_sharp_from_angle(angle=math.radians(24))
    sc.collection.objects.link(ob)
s = D['sun']; az, el = (math.degrees(math.atan2(s[0], s[1])) + 360) % 360, D['el']
world_sky(az=az, el=el, strength=0.05, sun_size=0.533)
if os.environ.get('GROUND', '1') == '1' and not E:
    gm = bpy.data.materials.new('ground'); gm.use_nodes = True; gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.42, 0.375, 0.256, 1); gm.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.95
    bpy.ops.mesh.primitive_plane_add(size=1600, location=(0, 0, -0.03)); bpy.context.object.data.materials.append(gm)
for name in only:
    c = CAMS[name]; cd = bpy.data.cameras.new(name); cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 24; cd.lens_unit = 'FOV'; cd.angle_y = math.radians(c['fovY']); cd.clip_start = 0.02; cd.clip_end = 2000
    co = bpy.data.objects.new(name, cd); sc.collection.objects.link(co); sc.camera = co; e, a = Vector(c['eye']), Vector(c['at']); co.location = e; co.rotation_euler = (e - a).to_track_quat('Z', 'Y').to_euler()
    render(OUT + name + '.png', W, H, SPP, exposure=EV); print('done', OUT + name + '.png', flush=True)
