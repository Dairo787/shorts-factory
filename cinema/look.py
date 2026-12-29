"""Our own skin, strand hair and fabric for MPFB people (the stock hairlines and dark skins did not hold up in close-ups)."""
import bpy, math, random
import numpy as np
from mathutils import Vector as V, kdtree, noise, geometry
EYE_Z, CX, CZ = .7284, -.055, .72   # base head (metres, Blender axes): eye height, skull centre depth (y), centre height
# hairline: angle from the front (degrees) -> lowest hair, as elevation seen from the skull centre
LINE = [(0, 39), (25, 41), (45, 41), (60, 34), (70, 16), (78, -4), (88, -6), (94, 24), (118, 26), (126, -8), (140, -28), (180, -36)]
STYLES = {  # top / side length in metres, comb: where the top hair goes (x, y, z), lift: how much it stands up
    'crop':  dict(top=.030, side=.009, comb=(.25, -.55, .2), lift=.55, clump=.55, mess=.35),
    'swept': dict(top=.050, side=.012, comb=(.1, 1., .35), lift=.62, clump=.6, mess=.3),
    'part':  dict(top=.045, side=.012, comb=(1., .15, .1), lift=.45, clump=.55, mess=.22),
    'buzz':  dict(top=.007, side=.005, comb=(0, .3, .1), lift=.9, clump=0, mess=.4),
    'curls': dict(top=.022, side=.010, comb=(0, 0, .3), lift=.9, clump=.8, mess=1.1)}


def _line(a): 
    for (a0, e0), (a1, e1) in zip(LINE, LINE[1:]):
        if a <= a1: t = (a - a0) / (a1 - a0); t = t * t * (3 - 2 * t); return e0 + (e1 - e0) * t
    return LINE[-1][1]


def cover(p):
    """0..1 hair cover at a point of the base head, and its elevation."""
    d = V((p[0], p[1] - CX, p[2] - CZ)); az = math.degrees(math.atan2(abs(d.x), -d.y)); el = math.degrees(math.atan2(d.z, math.hypot(d.x, d.y)))
    if p[2] < CZ - .09: return 0, el
    e = el - _line(az) + 2.5 * noise.noise(V(p) * 90) + 1.5 * noise.noise(V(p) * 300); t = min(max((e + 1.5) / 5, 0), 1); return t * t * (3 - 2 * t), el


def hair(body, style, root, tip, seed=1, n=60000):
    S = STYLES[style]; me = body.data; nv = len(me.vertices); get = lambda d: (lambda a: (d.foreach_get('co', a), a.reshape(-1, 3))[1])(np.empty(nv * 3, np.float32))
    co = get(me.shape_keys.key_blocks[0].data) if me.shape_keys else get(me.vertices)
    if me.shape_keys:   # the person's own shape = base + every active shape key (this is also what "rest_position" holds)
        b0 = co.copy()
        for k in me.shape_keys.key_blocks[1:]:
            if k.value and not k.mute: co += k.value * (get(k.data) - (b0 if k.relative_key == me.shape_keys.key_blocks[0] else get(k.relative_key.data)))
    uvl = me.uv_layers[0].data; rng = np.random.default_rng(seed)
    rig = body.find_armature(); eye = (rig.data.bones['eye.L'].head_local + rig.data.bones['eye.R'].head_local) / 2; eye = body.matrix_world.inverted() @ rig.matrix_world @ eye; top = co[:13380, 2].max(); sc = (.849 - EYE_Z) / (top - eye.z); raw = co; base = b0 if me.shape_keys else co; E0 = np.array(eye, np.float32); B0 = np.array((0, -.1245, EYE_Z), np.float32); co = (raw - E0) * sc + B0   # into the base head's space
    body['eye'] = [float(x) for x in eye]; body['hs'] = float(sc)   # lets shots find cheeks, helmet fit and so on
    print('HEAD eye', [round(x, 3) for x in eye], 'top', round(float(top), 3), 'scale', round(float(sc), 3), flush=True); assert .7 < sc < 1.4 and eye.z > top - .2, 'head not found'
    hs = me.attributes.get('head_space') or me.attributes.new('head_space', 'FLOAT_VECTOR', 'POINT'); hs.data.foreach_set('vector', co.astype(np.float32).ravel())
    at = me.attributes.get('haircover') or me.attributes.new('haircover', 'FLOAT', 'POINT'); cv = np.zeros(len(co), np.float32)
    for i in range(13380):
        if co[i, 2] > CZ - .1: cv[i] = cover(co[i])[0]
    at.data.foreach_set('value', cv); T = []
    for f in me.polygons:
        vs = list(f.vertices)
        if max(vs) < 13380 and max(cv[v] for v in vs) > 0:
            ls = list(f.loop_indices)
            for a, b, c in ((0, 1, 2), (0, 2, 3))[:len(vs) - 2]: T.append(([co[vs[k]] for k in (a, b, c)], [uvl[ls[k]].uv[:] for k in (a, b, c)], [base[vs[k]] for k in (a, b, c)]))
    P = np.array([t[0] for t in T]); U = np.array([t[1] for t in T]); PB = np.array([t[2] for t in T]); N = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); ar = np.linalg.norm(N, axis=1); N /= ar[:, None] + 1e-12
    k = rng.choice(len(T), n, p=ar / ar.sum()); r = rng.random((n, 2)); r[r.sum(1) > 1] = 1 - r[r.sum(1) > 1]; w = np.stack([1 - r.sum(1), r[:, 0], r[:, 1]], 1)
    X = (P[k] * w[:, :, None]).sum(1); Q = (U[k] * w[:, :, None]).sum(1); XB = (PB[k] * w[:, :, None]).sum(1); C = [cover(x) for x in X]; keep = [i for i in range(n) if rng.random() < C[i][0]]
    comb = V(S['comb']).normalized(); steps = 6; out = []; roots = []; shift = []; dirs = []
    for i in keep:
        x = V(X[i]); el = C[i][1]; top = min(max((el - 30) / 26, 0), 1); top = top * top * (3 - 2 * top); d = x - V((0, CX, CZ)); nr = d.normalized(); fr = min(max(-d.y / .08, 0), 1)
        L = (S['side'] + (S['top'] - S['side']) * top) * (.75 + .35 * rng.random()) * (.55 + .45 * C[i][0]); g = V((0, .55, -1)).lerp(comb, top); g = g - nr * g.dot(nr); g = g.normalized() if g.length > 1e-4 else V((0, 1, 0))
        j = V((noise.noise(x * 70), noise.noise(x * 70 + V((9, 0, 0))), noise.noise(x * 70 + V((0, 9, 0))))) * S['mess'] * 1.3 + V(rng.normal(0, .16, 3)); lift = S['lift'] * (.35 + .65 * top) * (1 + .35 * fr * top); p = x - nr * .0008; pts = [p]
        for s in range(1, steps): t = s / (steps - 1); q = (nr * lift * (1.25 - t) + g * (.35 + t) + j * (.3 + .7 * t)).normalized(); p = p + q * L / (steps - 1); pts.append(p)
        out.append(pts); roots.append(Q[i]); shift.append(XB[i] - ((X[i] - B0) / sc + E0))
    if S['clump']:   # strands gather into small locks towards their tips
        kd = kdtree.KDTree(len(out) // 28 + 1); C2 = list(range(0, len(out), 28))
        for m, c in enumerate(C2): kd.insert(out[c][0], m)
        kd.balance()
        for i, pts in enumerate(out):
            c = out[C2[kd.find(pts[0])[1]]]; off = pts[0] - c[0]
            for s in range(1, steps): t = (s / (steps - 1)) ** 1.4 * S['clump']; pts[s] = pts[s].lerp(c[s] + off * (1 - t), t)
    out = [[V((np.array(p, np.float32) - B0) / sc + E0 + d) for p in q] for q, d in zip(out, shift)]   # Blender's rest position is the unshaped base mesh
    hc = bpy.data.hair_curves.new(body.name + '_hair'); hc.add_curves([steps] * len(out)); hc.attributes['position'].data.foreach_set('vector', np.array([tuple(p) for s in out for p in s], np.float32).ravel())
    rad = hc.attributes.get('radius') or hc.attributes.new('radius', 'FLOAT', 'POINT'); rad.data.foreach_set('value', np.tile(np.array([.00006, .00006, .000055, .00005, .00004, .00002], np.float32), len(out)))
    hc.attributes.new('surface_uv_coordinate', 'FLOAT2', 'CURVE').data.foreach_set('vector', np.array(roots, np.float32).ravel())
    o = bpy.data.objects.new(body.name + '_hair', hc); bpy.context.scene.collection.objects.link(o); hc.surface = body; hc.surface_uv_map = me.uv_layers[0].name; o.parent = body
    ng = bpy.data.node_groups.new('follow skin', 'GeometryNodeTree'); ng.interface.new_socket('G', in_out='INPUT', socket_type='NodeSocketGeometry'); ng.interface.new_socket('G', in_out='OUTPUT', socket_type='NodeSocketGeometry')
    a, b, c = ng.nodes.new('NodeGroupInput'), ng.nodes.new('GeometryNodeDeformCurvesOnSurface'), ng.nodes.new('NodeGroupOutput'); ng.links.new(a.outputs[0], b.inputs[0]); ng.links.new(b.outputs[0], c.inputs[0]); o.modifiers.new('follow skin', 'NODES').node_group = ng
    m = bpy.data.materials.new('strands'); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']; h = nt.nodes.new('ShaderNodeHairInfo'); mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .55
    ml = nt.nodes.new('ShaderNodeMath'); ml.operation = 'MULTIPLY'; ml.inputs[1].default_value = .45; nt.links.new(h.outputs['Random'], ml.inputs[0]); nt.links.new(h.outputs['Intercept'], ad.inputs[0]); nt.links.new(ml.outputs[0], ad.inputs[2]); nt.links.new(ad.outputs[0], mx.inputs[0])
    mx.inputs[6].default_value = (*root, 1); mx.inputs[7].default_value = (*tip, 1); nt.links.new(mx.outputs[2], p.inputs['Base Color']); p.inputs['Roughness'].default_value = .42; p.inputs['Specular IOR Level'].default_value = .45; hc.materials.append(m)
    print('HAIR', style, len(out), 'strands', flush=True); return o


def skin(body, texture, tint=(1, 1, 1), gain=1., gamma=1., sat=1., scalp=(.02, .012, .008), rough=.47, sss=.12):
    """One skin shader for everyone: scanned colour, tint, pores, light scattering and hair shadow on the scalp."""
    m = bpy.data.materials.new('skin'); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']; n = nt.nodes.new; L = nt.links.new
    t = n('ShaderNodeTexImage'); t.image = bpy.data.images.load(texture); g = n('ShaderNodeGamma'); g.inputs[1].default_value = gamma; hs = n('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = sat; hs.inputs['Value'].default_value = gain
    mu = n('ShaderNodeMix'); mu.data_type = 'RGBA'; mu.blend_type = 'MULTIPLY'; mu.inputs[0].default_value = 1; mu.inputs[7].default_value = (*tint, 1); a = n('ShaderNodeAttribute'); a.attribute_name = 'haircover'; hx = n('ShaderNodeMix'); hx.data_type = 'RGBA'; hx.inputs[7].default_value = (*scalp, 1)
    k = n('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.inputs[1].default_value = .8; L(a.outputs['Fac'], k.inputs[0]); L(t.outputs[0], g.inputs[0]); L(g.outputs[0], hs.inputs['Color']); L(hs.outputs[0], mu.inputs[6]); L(mu.outputs[2], hx.inputs[6]); L(k.outputs[0], hx.inputs[0]); L(hx.outputs[2], p.inputs['Base Color'])
    tc = n('ShaderNodeTexCoord'); v = n('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 1100; ns = n('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 160; ns.inputs['Detail'].default_value = 6; L(tc.outputs['Object'], v.inputs[0]); L(tc.outputs['Object'], ns.inputs[0])
    b1 = n('ShaderNodeBump'); b1.inputs['Strength'].default_value = .22; b1.inputs['Distance'].default_value = .0004; b2 = n('ShaderNodeBump'); b2.inputs['Strength'].default_value = .25; b2.inputs['Distance'].default_value = .0012; lm = n('ShaderNodeRGBToBW'); L(t.outputs[0], lm.inputs[0]); b3 = n('ShaderNodeBump'); b3.inputs['Strength'].default_value = .3; b3.inputs['Distance'].default_value = .0015
    L(v.outputs[0], b1.inputs['Height']); L(ns.outputs[0], b2.inputs['Height']); L(lm.outputs[0], b3.inputs['Height']); L(b1.outputs[0], b2.inputs['Normal']); L(b2.outputs[0], b3.inputs['Normal']); L(b3.outputs[0], p.inputs['Normal'])
    rr = n('ShaderNodeMath'); rr.operation = 'MULTIPLY_ADD'; rr.inputs[1].default_value = .22; rr.inputs[2].default_value = rough - .11; L(ns.outputs[0], rr.inputs[0]); L(rr.outputs[0], p.inputs['Roughness']); p.inputs['Specular IOR Level'].default_value = .42
    p.inputs['Subsurface Weight'].default_value = sss; p.inputs['Subsurface Radius'].default_value = (1, .32, .16); p.inputs['Subsurface Scale'].default_value = .009
    for s in body.material_slots: s.material = m
    return m


def fabric(o, color, rough=.86, weave=1400, plain=False):
    """Plain dyed cloth: keeps the garment's fold map unless plain, adds a woven thread pattern and slight wear."""
    for s in o.material_slots:
        nt = s.material.node_tree
        for p in [x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED']:
            for k in ('Base Color', 'Roughness', 'Metallic', 'Specular IOR Level', 'Alpha') + (('Normal',) if plain else ()):
                for l in list(p.inputs[k].links): nt.links.remove(l)
            n = nt.nodes.new; L = nt.links.new; tc = n('ShaderNodeTexCoord'); ns = n('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 14; ns.inputs['Detail'].default_value = 6; mr = n('ShaderNodeMapRange'); mr.inputs[3].default_value = .78; mr.inputs[4].default_value = 1.18; vm = n('ShaderNodeVectorMath'); vm.operation = 'SCALE'; vm.inputs[0].default_value = color
            L(tc.outputs['Object'], ns.inputs[0]); L(ns.outputs[0], mr.inputs[0]); L(mr.outputs[0], vm.inputs['Scale']); L(vm.outputs[0], p.inputs['Base Color']); wv = []
            for d in ('X', 'Z'): w = n('ShaderNodeTexWave'); w.bands_direction = d; w.inputs['Scale'].default_value = weave / 6.28; w.inputs['Distortion'].default_value = .6; L(tc.outputs['Object'], w.inputs[0]); wv.append(w)
            ad = n('ShaderNodeMath'); L(wv[0].outputs['Fac'], ad.inputs[0]); L(wv[1].outputs['Fac'], ad.inputs[1]); b = n('ShaderNodeBump'); b.inputs['Strength'].default_value = .04 if plain else .14; b.inputs['Distance'].default_value = .0004; L(ad.outputs[0], b.inputs['Height'])
            if p.inputs['Normal'].links: L(p.inputs['Normal'].links[0].from_socket, b.inputs['Normal'])
            L(b.outputs[0], p.inputs['Normal']); p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = 0; p.inputs['Alpha'].default_value = 1; p.inputs['Specular IOR Level'].default_value = .25; p.inputs['Sheen Weight'].default_value = .06; p.inputs['Subsurface Weight'].default_value = 0
