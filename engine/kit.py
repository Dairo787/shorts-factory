"""Glow cinema kit: scene, materials, faceless puppets and acting tools for wordless stories (Blender 4.5, Cycles).
World: metres, Z up, 30 fps. A puppet looks along its yaw (0 = +X). Every frame is a pure function of the frame
number, so any cloud machine can render any frame of a shot."""
import bpy, math, os, random
import numpy as np
from mathutils import Vector as V, Matrix, Quaternion
FPS = 30
CREAM = (1.0, .80, .52); MOON = (.55, .70, 1.0)
C = lambda h: tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4))   # "8a5a2b" to linear colour


# ------------------------------------------------------------------ scene
def reset(w=1080, spp=48):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; r = s.render; c = s.cycles
    r.engine = 'CYCLES'; r.fps = FPS; r.resolution_x, r.resolution_y = w, w * 16 // 9
    c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .03
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
    c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 2; c.transparent_max_bounces = 24
    c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4
    r.use_motion_blur = True; r.motion_blur_shutter = .35; r.use_persistent_data = True
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    r.image_settings.file_format = 'PNG'; r.image_settings.compression = 40
    return s


def link(o):
    bpy.context.scene.collection.objects.link(o); return o


def world(top, low, strength=1.0):
    """Night sky: colour at the horizon to colour at the top. Drawn for the camera, weaker for the light."""
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; n = w.node_tree; N = n.nodes; bg = N['Background']
    t = N.new('ShaderNodeTexCoord'); s = N.new('ShaderNodeSeparateXYZ'); r = N.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].color = (*low, 1); r.color_ramp.elements[1].color = (*top, 1); r.color_ramp.elements[1].position = .55
    n.links.new(t.outputs['Generated'], s.inputs[0]); n.links.new(s.outputs[2], r.inputs[0]); n.links.new(r.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = strength
    return w


def finish(bloom=.35, exposure=0):
    """Lens bloom. Dark corners and grain are added in the cut."""
    s = bpy.context.scene; s.view_settings.exposure = exposure; s.use_nodes = True; nt = s.node_tree; N = nt.nodes; N.clear()
    a = N.new('CompositorNodeRLayers'); g = N.new('CompositorNodeGlare'); g.glare_type = 'BLOOM'; g.quality = 'HIGH'; o = N.new('CompositorNodeComposite')
    for k, v in (('Threshold', .9), ('Strength', bloom), ('Size', .6)): g.inputs[k].default_value = v
    nt.links.new(a.outputs[0], g.inputs[0]); nt.links.new(g.outputs[0], o.inputs[0])


# ------------------------------------------------------------------ acting curves
def ease(t): t = min(1, max(0, t)); return t * t * t * (t * (6 * t - 15) + 10)


def track(keys, f):
    """Value at frame f from [(frame, value), ...]; values are numbers or tuples; movement starts and stops softly."""
    if f <= keys[0][0]: return keys[0][1]
    for (a, x), (b, y) in zip(keys, keys[1:]):
        if f <= b:
            k = ease((f - a) / (b - a)); return x + (y - x) * k if not isinstance(x, (tuple, list, V)) else tuple(p + (q - p) * k for p, q in zip(x, y))
    return keys[-1][1]


def key(o, path, fn, n, idx=-1):
    """Key a property on every frame 0..n+1 from a function of the frame."""
    for f in range(0, n + 2):
        v = fn(f); setattr(o, path, v) if idx < 0 else getattr(o, path).__setitem__(idx, v); o.keyframe_insert(path, index=idx, frame=f)


# ------------------------------------------------------------------ materials
def mat(name, col, rough=.8, var=.12, scale=6, bump=.15, stretch=(1, 1, 1), spec=.3, metal=0, dirt=0, bscale=None):
    """Painted surface with uneven colour and a little relief, in object space."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links; p = N['Principled BSDF']
    p.inputs['Roughness'].default_value = rough; p.inputs['Specular IOR Level'].default_value = spec; p.inputs['Metallic'].default_value = metal
    t = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch; L.new(t.outputs['Object'], mp.inputs[0])
    a = N.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value = scale; a.inputs['Detail'].default_value = 6; a.inputs['Roughness'].default_value = .62; L.new(mp.outputs[0], a.inputs[0])
    i = N.new('ShaderNodeObjectInfo'); r = N.new('ShaderNodeMath'); r.operation = 'MULTIPLY_ADD'; r.inputs[1].default_value = var * 1.2; r.inputs[2].default_value = 1 - var * 2.1; L.new(i.outputs['Random'], r.inputs[0])
    s = N.new('ShaderNodeMath'); s.operation = 'MULTIPLY_ADD'; s.inputs[1].default_value = var * 3; L.new(a.outputs[0], s.inputs[0]); L.new(r.outputs[0], s.inputs[2])
    h = N.new('ShaderNodeHueSaturation'); h.inputs['Color'].default_value = (*col, 1); L.new(s.outputs[0], h.inputs['Value']); out = h.outputs[0]
    if dirt:   # big soft stains
        d = N.new('ShaderNodeTexNoise'); d.inputs['Scale'].default_value = 1.3; d.inputs['Detail'].default_value = 8; d.inputs['Roughness'].default_value = .68; L.new(t.outputs['Object'], d.inputs[0])
        q = N.new('ShaderNodeMapRange'); q.inputs[1].default_value = .35; q.inputs[2].default_value = .7; q.inputs[3].default_value = 1 - dirt; q.inputs[4].default_value = 1; L.new(d.outputs[0], q.inputs[0])
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; L.new(out, x.inputs[6]); L.new(q.outputs[0], x.inputs[7]); out = x.outputs[2]
    L.new(out, p.inputs['Base Color'])
    if bump:
        b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = bump; b.inputs['Distance'].default_value = .02
        if bscale: e = N.new('ShaderNodeTexNoise'); e.inputs['Scale'].default_value = bscale; e.inputs['Detail'].default_value = 5; L.new(mp.outputs[0], e.inputs[0]); L.new(e.outputs[0], b.inputs['Height'])
        else: L.new(a.outputs[0], b.inputs['Height'])
        L.new(b.outputs[0], p.inputs['Normal'])
    return m


def glow(name, col, power):
    m = bpy.data.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes; N.clear(); e = N.new('ShaderNodeEmission'); o = N.new('ShaderNodeOutputMaterial')
    e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = power; m.node_tree.links.new(e.outputs[0], o.inputs[0]); return m


def skin(name, col, body=True):
    """Puppet surface. The signature is a thin bright line on the edge that faces the lamp: it is drawn by the shader
    from the view angle and the lamp direction, with the same width in centimetres on a head and on an arm (attribute rimw)."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links; p = N['Principled BSDF']
    p.inputs['Base Color'].default_value = (*(c * (.30 if body and max(col) < .1 else 1) for c in col), 1); p.inputs['Roughness'].default_value = .62 if body else .95; p.inputs['Specular IOR Level'].default_value = .08 if body else .1
    g = N.new('ShaderNodeNewGeometry'); at = N.new('ShaderNodeAttribute'); at.attribute_name = 'rimw'
    dv = N.new('ShaderNodeVectorMath'); dv.operation = 'DOT_PRODUCT'; L.new(g.outputs['Normal'], dv.inputs[0]); L.new(g.outputs['Incoming'], dv.inputs[1])
    ab = N.new('ShaderNodeMath'); ab.operation = 'ABSOLUTE'; L.new(dv.outputs['Value'], ab.inputs[0])
    sub = N.new('ShaderNodeMath'); sub.operation = 'SUBTRACT'; L.new(at.outputs['Fac'], sub.inputs[0]); tg = N.new('ShaderNodeTangent'); tg.direction_type = 'UV_MAP'; tg.uv_map = 'axis'; ax = N.new('ShaderNodeAttribute'); ax.attribute_name = 'axial'
    td = N.new('ShaderNodeVectorMath'); td.operation = 'DOT_PRODUCT'; L.new(tg.outputs[0], td.inputs[0]); L.new(g.outputs['Incoming'], td.inputs[1]); sq = N.new('ShaderNodeMath'); sq.operation = 'MULTIPLY'; L.new(td.outputs['Value'], sq.inputs[0]); L.new(td.outputs['Value'], sq.inputs[1])
    sa = N.new('ShaderNodeMath'); sa.operation = 'MULTIPLY_ADD'; L.new(sq.outputs[0], sa.inputs[0]); mn = N.new('ShaderNodeMath'); mn.operation = 'MULTIPLY'; mn.inputs[1].default_value = -1; L.new(ax.outputs['Fac'], mn.inputs[0]); L.new(mn.outputs[0], sa.inputs[1]); sa.inputs[2].default_value = 1
    rt = N.new('ShaderNodeMath'); rt.operation = 'SQRT'; L.new(sa.outputs[0], rt.inputs[0]); mx = N.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'; mx.inputs[1].default_value = .22; L.new(rt.outputs[0], mx.inputs[0]); dvd = N.new('ShaderNodeMath'); dvd.operation = 'DIVIDE'; L.new(ab.outputs[0], dvd.inputs[0]); L.new(mx.outputs[0], dvd.inputs[1]); L.new(dvd.outputs[0], sub.inputs[1])
    ed = N.new('ShaderNodeMapRange'); ed.interpolation_type = 'SMOOTHSTEP'; ed.inputs[1].default_value = 0; ed.inputs[2].default_value = .10; L.new(sub.outputs[0], ed.inputs[0])
    tot = None
    for k in ('key', 'cool'):
        d = N.new('ShaderNodeCombineXYZ'); d.name = k + '_dir'; ln = N.new('ShaderNodeVectorMath'); ln.operation = 'DOT_PRODUCT'; L.new(g.outputs['Normal'], ln.inputs[0]); L.new(d.outputs[0], ln.inputs[1])
        q = N.new('ShaderNodeMapRange'); q.interpolation_type = 'SMOOTHSTEP'; q.inputs[1].default_value = .12; q.inputs[2].default_value = .55; L.new(ln.outputs['Value'], q.inputs[0])
        v = N.new('ShaderNodeValue'); v.name = k + '_pow'; v.outputs[0].default_value = 0
        a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY'; L.new(q.outputs[0], a.inputs[0]); L.new(v.outputs[0], a.inputs[1])
        b = N.new('ShaderNodeMath'); b.operation = 'MULTIPLY'; L.new(a.outputs[0], b.inputs[0]); L.new(ed.outputs[0], b.inputs[1])
        c = N.new('ShaderNodeVectorMath'); c.operation = 'SCALE'; c.name = k + '_col'; c.inputs[0].default_value = CREAM if k == 'key' else MOON; L.new(b.outputs[0], c.inputs['Scale'])
        if tot: s = N.new('ShaderNodeVectorMath'); s.operation = 'ADD'; L.new(tot.outputs[0], s.inputs[0]); L.new(c.outputs[0], s.inputs[1]); tot = s
        else: tot = c
    lp = N.new('ShaderNodeLightPath'); L.new(tot.outputs[0], p.inputs['Emission Color']); L.new(lp.outputs['Is Camera Ray'], p.inputs['Emission Strength'])
    if not body:   # knit: soft relief
        t = N.new('ShaderNodeTexCoord'); x = N.new('ShaderNodeTexNoise'); x.inputs['Scale'].default_value = 26; b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .12; b.inputs['Distance'].default_value = .01
        L.new(t.outputs['Object'], x.inputs[0]); L.new(x.outputs[0], b.inputs['Height']); L.new(b.outputs[0], p.inputs['Normal'])
    return m


# ------------------------------------------------------------------ geometry
def mesh(name, verts, faces, m=None, smooth=False):
    d = bpy.data.meshes.new(name); d.from_pydata([tuple(v) for v in verts], [], faces); d.update()
    if smooth: d.polygons.foreach_set('use_smooth', [True] * len(d.polygons))
    o = link(bpy.data.objects.new(name, d)); m and d.materials.append(m); return o


def box(name, size, loc, m, rot=(0, 0, 0), bevel=.008):
    x, y, z = (a / 2 for a in size); vs = [(i * x, j * y, k * z) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]
    o = mesh(name, vs, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m); o.location = loc; o.rotation_euler = rot
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = min(bevel, min(size) * .45); b.segments = 2; b.harden_normals = True; o.data.polygons.foreach_set('use_smooth', [True] * 6)
    return o


def lathe(name, prof, m, loc=(0, 0, 0), seg=40, rot=(0, 0, 0)):
    """Turned shape from [(radius, height), ...]."""
    vs = [(r * math.cos(2 * math.pi * j / seg), r * math.sin(2 * math.pi * j / seg), z) for r, z in prof for j in range(seg)]
    fs = [(i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j) for i in range(len(prof) - 1) for j in range(seg)]
    o = mesh(name, vs, fs, m, True); o.location = loc; o.rotation_euler = rot; return o


def tube(name, pts, r, m, seg=14):
    """Round bar through the points."""
    P = [V(p) for p in pts]; vs = []
    for i, p in enumerate(P): q = frame((P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(), V((0, 1, 0))); vs += [p + q @ V((r * math.cos(2 * math.pi * j / seg), 0, -r * math.sin(2 * math.pi * j / seg))) for j in range(seg)]
    n = len(P); return mesh(name, vs, [(i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j) for i in range(n - 1) for j in range(seg)] + [tuple(range(seg)), tuple((n - 1) * seg + j for j in range(seg))], m, True)


def ball(name, r, loc, m, scale=(1, 1, 1)):
    o = lathe(name, [(r * math.sin(math.pi * i / 24) + 1e-5, -r * math.cos(math.pi * i / 24)) for i in range(25)], m, loc); o.scale = scale; return o


def lamp(name, loc, power, col=(1, .62, .28), size=.05, kind='POINT', to=None, spot=None):
    l = bpy.data.lights.new(name, kind); l.energy = power; l.color = col; o = link(bpy.data.objects.new(name, l)); o.location = loc
    if kind == 'AREA': l.size = size
    elif kind == 'SUN': l.angle = size
    else: l.shadow_soft_size = size
    if spot: l.spot_size, l.spot_blend = math.radians(spot), .6
    if to is not None: o.rotation_euler = (V(to) - V(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o


def halo(name, loc, r, col, power, cam):
    """Soft glowing air around a lamp: a card that faces the camera."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links; N.clear()
    t = N.new('ShaderNodeTexCoord'); g = N.new('ShaderNodeVectorMath'); g.operation = 'LENGTH'; L.new(t.outputs['Object'], g.inputs[0])
    a = N.new('ShaderNodeMapRange'); a.inputs[1].default_value = 0; a.inputs[2].default_value = 1; a.inputs[3].default_value = 1; a.inputs[4].default_value = 0; L.new(g.outputs['Value'], a.inputs[0])
    p = N.new('ShaderNodeMath'); p.operation = 'POWER'; p.inputs[1].default_value = 3.2; L.new(a.outputs[0], p.inputs[0])
    v = N.new('ShaderNodeValue'); v.name = 'pow'; v.outputs[0].default_value = power; q = N.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; L.new(p.outputs[0], q.inputs[0]); L.new(v.outputs[0], q.inputs[1])
    e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); L.new(q.outputs[0], e.inputs[1]); b = N.new('ShaderNodeBsdfTransparent'); s = N.new('ShaderNodeAddShader'); o = N.new('ShaderNodeOutputMaterial')
    L.new(e.outputs[0], s.inputs[0]); L.new(b.outputs[0], s.inputs[1]); L.new(s.outputs[0], o.inputs[0])
    h = mesh(name, [(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)], [(0, 1, 2, 3)], m); h.location = loc; h.scale = (r,) * 3
    c = h.constraints.new('COPY_ROTATION'); c.target = cam; h.visible_shadow = h.visible_diffuse = h.visible_glossy = False; return h


def camera(keys, n, fstop=2.8, shake=.004):
    """Camera from [(frame, position, looks at, lens mm), ...] with soft moves; focus follows the look point."""
    d = bpy.data.cameras.new('cam'); o = link(bpy.data.objects.new('cam', d)); s = bpy.context.scene; s.camera = o; d.sensor_fit = 'VERTICAL'; d.sensor_height = 36; d.clip_end = 300
    d.dof.use_dof = True; d.dof.aperture_fstop = fstop; o.rotation_mode = 'QUATERNION'; last = None
    for f in range(0, n + 2):
        p, a = V(track([(k[0], k[1]) for k in keys], f)), V(track([(k[0], k[2]) for k in keys], f)); t = f / FPS
        a = a + V((math.sin(t * 1.3) + .5 * math.sin(t * 2.9), 0, math.cos(t * 1.1) + .5 * math.sin(t * 2.3))) * shake
        q = (a - p).to_track_quat('-Z', 'Y'); last and q.make_compatible(last); last = q.copy(); o.location = p; o.rotation_quaternion = q; d.lens = track([(k[0], k[3]) for k in keys], f)
        foc = track([(k[0], k[4] if len(k) > 4 else (V(k[2]) - V(k[1])).length) for k in keys], f); d.dof.focus_distance = foc
        o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_quaternion', frame=f); d.keyframe_insert('lens', frame=f); d.dof.keyframe_insert('focus_distance', frame=f)
    return o


# ------------------------------------------------------------------ puppet
BONES = ['sp1', 'sp2', 'head'] + [b + s for s in 'LR' for b in ('ua', 'fa', 'ha', 'th', 'sh', 'ft')]


def frame(y, hint):
    """Rotation whose Y axis is y and whose X axis is as near as possible to hint."""
    y = y.normalized(); z = hint.cross(y); z = z.normalized() if z.length > 1e-6 else V((0, 0, 1)).cross(y).normalized(); x = y.cross(z); return Matrix((x, y, z)).transposed()


class Person:
    """Faceless puppet. h = height in metres, child = bigger head. look = dict(top, legs, sleeve, coat, hair, hat, ...)."""
    def __init__(s, name, h=1.75, child=False, top=(.3, .3, .3), legs=None, sleeve=1.0, coat=0, hair=None, hat=None, collar=False, scarf=None, wide=1.0, white=False, body=C('10131f'), trim=None, pack=None, phones=None, hood=False, snowy=0, caps=(-1, 1)):
        s.name, s.h = name, h; H = h; s.rh = H * (.112 if child else .094)
        s.L = dict(hip=.465 * H, spine=.315 * H, neck=.022 * H, sw=.074 * H * wide, hw=.040 * H, ua=.155 * H, fa=.150 * H, th=.218 * H, sh=.212 * H, ank=.035 * H)
        s.rarm, s.rleg = .0225 * H, .0275 * H; L = s.L; s.vs, s.fs, s.mi, s.w, s.rw, s.ax, s.uv = [], [], [], [], [], [], []
        s.mats = [skin(name + '_body', body), skin(name + '_top', top, False), skin(name + '_legs', legs, False) if legs else None, skin(name + '_hair', tuple(c * white for c in (.34, .335, .33)) if white else body), skin(name + '_hat', hat[1], False) if hat else None, skin(name + '_scarf', scarf, False) if scarf else None, skin(name + '_trim', trim, False) if trim else None, skin(name + '_pack', pack, False) if pack else None, skin(name + '_phones', phones, False) if phones else None, mat(name + '_snow', (.82, .87, .96), .8, .02, 5, .3, bscale=60) if snowy else None]
        hz = L['hip']; ck = hz + L['spine']; s.rest = {}
        def bone(n, a, b, hint=(1, 0, 0)): m = frame(V(b) - V(a), V(hint)).to_4x4(); m.translation = a; s.rest[n] = m
        bone('sp1', (0, 0, hz), (0, 0, hz + L['spine'] / 2)); bone('sp2', (0, 0, hz + L['spine'] / 2), (0, 0, ck)); bone('head', (0, 0, ck + L['neck']), (0, 0, ck + 1))
        sz = ck - s.rarm * 1.5; s.sz = sz - hz
        for S, y in (('L', 1), ('R', -1)):
            a = V((0, y * L['sw'], sz)); b = a - V((0, 0, L['ua'])); c = b - V((0, 0, L['fa'])); bone('ua' + S, a, b); bone('fa' + S, b, c); bone('ha' + S, c, c - V((0, 0, .1)))
            a = V((0, y * L['hw'], hz)); b = a - V((0, 0, L['th'])); c = b - V((0, 0, L['sh'])); bone('th' + S, a, b); bone('sh' + S, b, c); bone('ft' + S, c, c + V((.1, 0, 0)), (0, 0, 1))
            s.limb(['ua' + S, 'fa' + S], [V((0, y * L['sw'], sz)), V((0, y * L['sw'], sz - L['ua'])), V((0, y * L['sw'], sz - L['ua'] - L['fa']))], s.rarm, 0)
            s.blob('ha' + S, V((0, y * L['sw'], sz - L['ua'] - L['fa'] - s.rarm * .8)), (s.rarm * 1.45, s.rarm * 1.28, s.rarm * 1.6), 0)
            s.blob('ha' + S, V((s.rarm * 1.25, y * L['sw'] * .985, sz - L['ua'] - L['fa'] - s.rarm * .35)), (s.rarm * .55, s.rarm * .5, s.rarm * .9), 0, .6)   # thumb
            s.limb(['th' + S, 'sh' + S], [V((0, y * L['hw'], hz)), V((0, y * L['hw'], hz - L['th'])), V((0, y * L['hw'], hz - L['th'] - L['sh']))], s.rleg, 0)
            s.foot('ft' + S, V((0, y * L['hw'], L['ank'])))
            if sleeve: k = sleeve * .93 * (L['ua'] + L['fa']); P = [V((0, y * L['sw'] * .96, sz + s.rarm * .25)), V((0, y * L['sw'], sz - L['ua'])), V((0, y * L['sw'], sz - k))]; s.limb(['ua' + S, 'fa' + S], P if k > L['ua'] * 1.05 else [P[0], V((0, y * L['sw'], sz - k))], s.rarm * 1.5, 1, flat=True)
            if legs: s.limb(['th' + S, 'sh' + S], [V((0, y * L['hw'], hz)), V((0, y * L['hw'], hz - L['th'])), V((0, y * L['hw'], hz - L['th'] - L['sh'] * .86))], s.rleg * 1.35, 2, flat=True)
        w0 = L['sw'] + s.rarm * .35; low = hz - (.062 if legs else .040) * H - coat * H; bw = .084 if legs else .074; T = []   # torso: profile (height, half depth, half width)
        for t in range(0, 31):
            u = t / 30; z = low + (ck + .012 * H - low) * u; v = max(0, min(1, (z - hz) / L['spine'])); d = .050 * H + .006 * H * math.sin(v * math.pi); w = (bw + (.087 - bw) * v) * H * wide; d += .006 * H * (1 - v) * bool(legs)
            if z < hz: d += (hz - z) * .10; w += (hz - z) * .12
            top_ = max(0, (z - (ck - .055 * H)) / (.067 * H)); k = math.sqrt(max(0, 1 - top_ ** 2.4)) if top_ > 0 else 1; T.append((z, max(d * (.35 + .65 * k), .02 * H), max(w * (.30 + .70 * k), .022 * H)))
        s.torso(T, 1); s.limb(['sp2', 'head'], [V((0, 0, ck - .02 * H)), V((0, 0, ck + L['neck'])), V((0, 0, ck + L['neck'] + s.rh * .5))], .021 * H, 0)
        s.hc = V((0, 0, ck + L['neck'] + s.rh * .93)); s.blob('head', s.hc, (s.rh,) * 3, 0, seg=40)
        if collar: s.ring('sp2', V((0, 0, ck + .012 * H)), .034 * H, .016 * H, 1)
        if scarf: s.ring('sp2', V((.004 * H, 0, ck + .006 * H)), .040 * H, .021 * H, 5); s.slab(.060, -.022, -.165, .004, .008, .021, 5)
        if hood: s.blob('sp2', V((-.045 * H, 0, ck + .004 * H)), (.045 * H, .070 * H, .040 * H), 1)
        if pack:   # school bag on the back with two straps
            s.slab(-.092, 0, -.235, -.010, .046, .078, 7); s.slab(-.146, 0, -.220, -.125, .020, .058, 7)
            for y in (-1, 1): s.horn_ = [V((x * H, y * .050 * H, ck + z * H)) for x, z in ((-.05, -.03), (-.01, .012), (.045, -.01), (.058, -.08), (.052, -.15), (.0, -.20))]; [s.blob('sp2', a.lerp(b, i / 5), (.010 * H, .013 * H, .012 * H), 7, .5, 10) for a, b in zip(s.horn_, s.horn_[1:]) for i in range(5)]
        if phones:   # headphones over the hair
            for i in range(25): a = math.pi * i / 24; s.blob('head', s.hc + V((0, math.cos(a), math.sin(a))) * s.rh * 1.07, (s.rh * .11, s.rh * .09, s.rh * .09), 8, .6, 10)
            for y in (-1, 1): s.blob('head', s.hc + V((0, y * s.rh * 1.02, -.02 * s.rh)), (s.rh * .34, s.rh * .17, s.rh * .38), 8, .8)
        if snowy:   # snow lies snugly on the head or the cap, and on the shoulders
            c, r = s.hc, s.rh; R = []; a0 = math.radians(58 if hat else 42)
            for i in range(12):
                a = a0 * (1 - i / 11); k = 1.03 + .13 * snowy * (1 - (a / a0) ** 3); q = r * k
                R.append([c + (V((1.04 * 1.10 * q * math.sin(a) ** .8 * math.cos(2 * math.pi * j / 32) + r * .09, 1.10 * q * math.sin(a) ** .8 * math.sin(2 * math.pi * j / 32), r * .32 + r * .74 * (k + .02) * math.cos(a) ** .8)) if hat else V((q * math.sin(a) * math.cos(2 * math.pi * j / 32), q * math.sin(a) * math.sin(2 * math.pi * j / 32), q * math.cos(a)))) for j in range(32)])
            s.rings(R, 9, [{'head': 1}] * 12, 0, seg=32)
            s.capz = ck - .022 * H
            if snowy > .5:
                for y in caps: s.blob('sp2', V((-.004 * H, y * .066 * H, ck - .022 * H)), (.034 * H, .034 * H, .026 * H), 9, 0)
        s.hairdo(hair, hat); s.build()

    # geometry with weights
    def add(s, vs, fs, mi, w, rw, ax=0, uv=None):
        k = len(s.vs); s.ax += [ax] * len(vs); s.uv += uv or [[(0, 0)] * len(f) for f in fs]; s.vs += [tuple(v) for v in vs]; s.fs += [tuple(k + i for i in f) for f in fs]; s.mi += [mi] * len(fs); s.w += w; s.rw += [rw] * len(vs) if not isinstance(rw, list) else rw
    def rim(s, r, f=1.0): q = min(.92, f * .0044 * (s.h / 1.75) ** .5 / r); return math.sqrt(1 - (1 - q) ** 2)
    def rings(s, R, mi, W, rw, cap=True, seg=24, ax=0):
        n = len(R); vs = [v for r in R for v in r]; fs = [(i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j) for i in range(n - 1) for j in range(seg)]
        uv = [[(i / n, j / seg), (i / n, (j + 1) / seg), ((i + 1) / n, (j + 1) / seg), ((i + 1) / n, j / seg)] for i in range(n - 1) for j in range(seg)]
        if cap: fs += [tuple(range(seg))[::-1], tuple((n - 1) * seg + j for j in range(seg))]; uv += [[(math.cos(a / seg * 6.283), math.sin(a / seg * 6.283)) for a in range(seg)]] * 2
        s.add(vs, fs, mi, W if len(W) == len(vs) else [w for w in W for _ in range(seg)], rw, ax, uv)
    def limb(s, bones, P, r, mi, flat=False, seg=24):
        """Vertical tube through the points P; weights blend softly round each joint."""
        Z = [p.z for p in P]; top, bot = Z[0], Z[-1]; sg = 1 if bot < top else -1; Ln = abs(top - bot); zs = [r * (1 - math.cos(a * math.pi / 12)) - r for a in range(7)] + [Ln * i / 34 for i in range(1, 34)]
        zs += [Ln] if flat else [Ln + r * math.sin(a * math.pi / 12) for a in range(7)]; R, W = [], []
        for d in zs:
            rr = math.sqrt(max(0, r * r - d * d)) if d < 0 else r if d <= Ln else math.sqrt(max(0, r * r - (d - Ln) ** 2)); rr = max(rr, r * .02); z = top - sg * d; c = V((0, 0, z)); q = P[0]
            for a, b in zip(P, P[1:]):
                if min(a.z, b.z) - 1e-9 <= z <= max(a.z, b.z) + 1e-9: q = a.lerp(b, (z - a.z) / (b.z - a.z)); break
            else: q = P[0] if d < 0 else P[-1]
            R.append([V((q.x + rr * math.cos(2 * math.pi * j / seg), q.y + rr * math.sin(2 * math.pi * j / seg), z)) for j in range(seg)])
            if len(P) == 2: W.append({bones[0]: 1})
            else: j = abs(top - Z[1]); k = ease((d - j + r * 1.5) / (3 * r)); W.append({bones[0]: 1 - k, bones[1]: k})
        s.rings(R, mi, W, s.rim(r), ax=1)
    def torso(s, T, mi, seg=36):
        hz = s.L['hip']; mid = s.L['spine'] / 2; R, W = [], []
        for z, d, w in T:
            R.append([V((d * math.cos(2 * math.pi * j / seg), w * math.sin(2 * math.pi * j / seg), z)) for j in range(seg)]); k = ease((z - hz - mid * .3) / (mid * 1.4)); g = .92 * ease((hz + .012 * s.h - z) / (.060 * s.h))   # the hem goes with the thighs, like cloth
            for v in R[-1]: q = ease(.5 + v.y / (.075 * s.h)); W.append({'sp1': (1 - k) * (1 - g), 'sp2': k * (1 - g), 'thL': g * q, 'thR': g * (1 - q)})
        s.rings(R, mi, W, s.rim(.055 * s.h), seg=seg, ax=1)
    def blob(s, bone, c, r, mi, f=1.0, seg=24):
        R = [[c + V((r[0] * math.sin(math.pi * i / 20) * math.cos(2 * math.pi * j / seg), r[1] * math.sin(math.pi * i / 20) * math.sin(2 * math.pi * j / seg), -r[2] * math.cos(math.pi * i / 20))) for j in range(seg)] for i in range(21)]; s.rings(R, mi, [{bone: 1}] * 21, s.rim(max(r[0], r[1]), f), False, seg)
    def slab(s, cx, cy, z0, z1, dx, dy, mi):
        """Soft box on the upper body with rounded corners; sizes in body heights, z from the neck."""
        H, R = s.h, []
        for i in range(15):
            v = -math.cos(math.pi * i / 14); k = max(.02, (1 - min(1, abs(v)) ** 5)) ** .4 * (1 - .10 * max(0, v))
            R.append([V((cx * H + dx * H * k * math.copysign(abs(math.cos(a)) ** .5, math.cos(a)), cy * H + dy * H * k * math.copysign(abs(math.sin(a)) ** .5, math.sin(a)), s.L['hip'] + s.L['spine'] + ((z0 + z1) / 2 + v * (z1 - z0) / 2) * H)) for a in (2 * math.pi * j / 32 for j in range(32))])
        s.rings(R, mi, [{'sp2': 1}] * 15, s.rim(min(dx, dy) * H), seg=32)
    def foot(s, bone, a):
        r = s.rleg * 1.12; n = 18; R = []; lx = s.h * .098
        for i in range(n + 1):
            u = i / n; x = -r * .9 + (lx + r * .9) * u; q = math.sqrt(max(0, 1 - abs(2 * u - 1) ** 3.2)) + .03; ht = r * (1.18 - .38 * u) * q; wd = r * (.92 + .16 * u) * q; z0 = r * .80
            R.append([a + V((x, -wd * math.cos(2 * math.pi * j / 24), -s.L['ank'] + z0 * .0 + max(0.0, r * .95 + ht * math.sin(2 * math.pi * j / 24)))) for j in range(24)])
        s.rings(R, 0, [{bone: 1}] * (n + 1), s.rim(r, .45))
    def ring(s, bone, c, R0, r, mi, seg=32):
        vs = [c + V(((R0 + r * math.cos(b)) * math.cos(a), (R0 + r * math.cos(b)) * math.sin(a), r * 1.15 * math.sin(b))) for a in (2 * math.pi * i / seg for i in range(seg)) for b in (2 * math.pi * j / 14 for j in range(14))]
        s.add(vs, [(i * 14 + j, ((i + 1) % seg) * 14 + j, ((i + 1) % seg) * 14 + (j + 1) % 14, i * 14 + (j + 1) % 14) for i in range(seg) for j in range(14)], mi, [{bone: 1}] * len(vs), s.rim(r, .8))
    def horn(s, pts, r0, mi):
        """Tapered curved lock of hair through pts."""
        n = 14; R = []
        for i in range(n + 1):
            u = i / n; k = u * (len(pts) - 1); a = min(int(k), len(pts) - 2); g = lambda q: V(pts[max(0, min(len(pts) - 1, q))]); t = k - a; p0, p1, p2, p3 = g(a - 1), g(a), g(a + 1), g(a + 2)
            c = .5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3); d = (p2 - p1).normalized(); m = frame(d, V((0, 1, 0))); r = r0 * (1 - u) ** .7 + r0 * .04
            R.append([c + m @ V((r * math.cos(2 * math.pi * j / 12), 0, r * math.sin(2 * math.pi * j / 12))) for j in range(12)])
        s.rings(R, mi, [{'head': 1}] * (n + 1), s.rim(r0, .8), seg=12)
    def hairdo(s, hair, hat):
        c, r = s.hc, s.rh; rnd = random.Random(7)
        if hair == 'cowlick': s.horn([c + V(p) * r for p in ((-.15, 0, .85), (-.28, .02, 1.28), (.05, .04, 1.55), (.42, .02, 1.42))], r * .15, 3); s.horn([c + V(p) * r for p in ((-.35, .05, .82), (-.62, .08, 1.14), (-.60, .08, 1.36))], r * .11, 3)
        if hair == 'bun': s.blob('head', c + V((-.45, 0, .98)) * r, (r * .36,) * 3, 3)
        if hair == 'curls':
            for i in range(70):
                a = math.acos(1 - rnd.random() * .95); b = i * 2.39996; d = V((math.sin(a) * math.cos(b) - .15, math.sin(a) * math.sin(b), math.cos(a))); s.blob('head', c + d.normalized() * r * .96, (r * .2,) * 3, 3, .7, 12)
        if hair == 'sides':   # short hair round the back of the head, below a cap
            R = []
            for i in range(121):
                u = i / 120; b = math.radians(70 + 220 * u); e = min(1, (min(u, 1 - u) * 9 + .02)) ** .5; ring = []; g = math.sin(math.pi * u)   # longer at the neck than at the ears
                for j in range(20):
                    p = 2 * math.pi * j / 20; z = -.10 - .10 * g + (.40 + .10 * g) * e * math.cos(p) - .05 * (1 - e); w = math.sqrt(1 - z * z); up = max(-.35, math.sin(p)); k = 1 + (.105 * up + .026 * max(0, up) * math.sin(b * 34 + 3 * z)) * e; ring.append(c + V((math.cos(b) * w, math.sin(b) * w, z)) * r * k)
                R.append(ring)
            s.rings(R, 3, [{'head': 1}] * 121, s.rim(r * .3, .5), seg=20)
        if hat and hat[0] == 'cap':   # flat cap: soft crown, short peak
            R = []
            for i in range(15): u = i / 14; a = u * math.pi / 2; q = r * 1.10 * math.cos(a) ** .55 if i < 14 else .002; R.append([c + V((q * math.cos(2 * math.pi * j / 32) * 1.04 + r * .10 * u, q * math.sin(2 * math.pi * j / 32), r * .30 + r * .74 * math.sin(a) + .10 * r * math.cos(2 * math.pi * j / 32) * (1 - u))) for j in range(32)])
            s.rings(R, 4, [{'head': 1}] * 15, s.rim(r), seg=32)
            s.blob('head', c + V((1.02, 0, .40)) * r, (r * .52, r * .74, r * .075), 4, .6)
        if hat and hat[0] == 'bucket':   # straight crown, brim all round
            R = [[c + V((q * math.cos(2 * math.pi * j / 32), q * math.sin(2 * math.pi * j / 32), z)) * 1 for j in range(32)] for q, z in ((r * 1.36, r * .26), (r * 1.09, r * .50), (r * .98, r * .98), (r * .80, r * 1.14), (r * .02, r * 1.19))]
            s.rings(R, 4, [{'head': 1}] * 5, s.rim(r), seg=32)
        if hat and hat[0] == 'beanie':
            R = [[c + V((q * math.cos(2 * math.pi * j / 32), q * math.sin(2 * math.pi * j / 32), z)) for j in range(32)] for q, z in ((r * 1.07 * math.cos(a), r * .16 + r * 1.0 * math.sin(a)) for a in (i * math.pi / 2 / 14 for i in range(15)))]
            s.rings(R, 4, [{'head': 1}] * 15, s.rim(r), seg=32); s.ring('head', c + V((0, 0, .20)) * r, r * 1.0, r * .13, 4); s.blob('head', c + V((0, 0, 1.24)) * r, (r * .24,) * 3, 4)
    def build(s):
        used = [i for i, m in enumerate(s.mats) if m]; ix = {i: k for k, i in enumerate(used)}; o = mesh(s.name, s.vs, s.fs, None, True)
        for i in used: o.data.materials.append(s.mats[i])
        o.data.polygons.foreach_set('material_index', [ix[i] for i in s.mi]); o.data.attributes.new('rimw', 'FLOAT', 'POINT').data.foreach_set('value', s.rw); o.data.attributes.new('axial', 'FLOAT', 'POINT').data.foreach_set('value', [float(a) for a in s.ax]); o.data.uv_layers.new(name='axis').data.foreach_set('uv', [x for f in s.uv for q in f for x in q])
        ar = bpy.data.armatures.new(s.name); s.rig = link(bpy.data.objects.new(s.name + '_rig', ar)); bpy.context.view_layer.objects.active = s.rig; bpy.ops.object.mode_set(mode='EDIT')
        for n in BONES: b = ar.edit_bones.new(n); b.head = (0, 0, 0); b.tail = (0, .1, 0); b.matrix = s.rest[n]
        bpy.ops.object.mode_set(mode='OBJECT'); g = {n: o.vertex_groups.new(name=n) for n in BONES}; bag = {}
        for i, w in enumerate(s.w):
            for b, x in w.items():
                if x > .001: bag.setdefault((b, round(x, 3)), []).append(i)
        for (b, x), ids in bag.items(): g[b].add(ids, x, 'REPLACE')
        m = o.modifiers.new('a', 'ARMATURE'); m.object = s.rig; m.use_deform_preserve_volume = True; o.parent = s.rig; s.obj = o
        for b in s.rig.pose.bones: b.rotation_mode = 'QUATERNION'
        s.prev = {}; s.log = {}

    # acting
    def rimlight(s, fn, n, k='key', col=None):
        """fn(frame) gives (direction to the lamp, strength)."""
        for m in filter(None, s.mats):
            N = m.node_tree.nodes
            if k + '_dir' not in N: continue
            d, p = N[k + '_dir'], N[k + '_pow']
            if col: N[k + '_col'].inputs[0].default_value = col
            for f in range(0, n + 2):
                v, w = fn(f); v = V(v).normalized()
                for i in range(3): d.inputs[i].default_value = v[i]; d.inputs[i].keyframe_insert('default_value', frame=f)
                p.outputs[0].default_value = w; p.outputs[0].keyframe_insert('default_value', frame=f)
    def pose(s, f, P):
        """Key one frame. P: pos (x, y, floor z), yaw, hip (0 = straight legs, + = lower), lean, side, twist, head (pitch, yaw, roll),
        feet {L/R: (x, y, z, yaw, pitch)}, hands {L/R: world point or None}, swing {L/R: angle}, elbow {L/R: outward 0..1}, round (bent upper back)."""
        L = s.L; yaw = P['yaw']; F = V((math.cos(yaw), math.sin(yaw), 0)); S = V((-F.y, F.x, 0)); U = V((0, 0, 1)); M = {}
        hip = V(P['pos']) + U * (L['hip'] - P.get('hip', 0)) + F * P.get('shift', 0) + S * P.get('sway', 0); ln, sd, tw, rd = P.get('lean', 0), P.get('side', 0), P.get('twist', 0), P.get('round', 0)
        drop = 0   # bend the knees as much as the farther foot needs, so no foot ever leaves its place
        for k, y in (('L', 1), ('R', -1)):
            ft = P['feet'][k]; pt = max(0, ft[4]); ff = V((math.cos(ft[3]), math.sin(ft[3]), 0)); an = V((ft[0], ft[1], ft[2] + L['ank'] + math.sin(pt) * s.h * .07)) + ff * (1 - math.cos(pt)) * s.h * .07; a = hip + S * y * L['hw']; h2 = (a.x - an.x) ** 2 + (a.y - an.y) ** 2
            drop = max(drop, a.z - an.z - math.sqrt(max(.0004, ((L['th'] + L['sh']) * .996) ** 2 - h2)))
        hip = hip - U * drop
        def up(a): return (U * math.cos(a) * math.cos(sd) + F * math.sin(a) + S * math.sin(sd)).normalized()
        rot = lambda v, a: Quaternion(U, a) @ v; u1, u2 = up(ln), up(ln + rd); f1, f2 = rot(F, tw * .3), rot(F, tw); mid = hip + u1 * L['spine'] / 2; ck = mid + u2 * L['spine'] / 2
        def put(n, y, h, at): m = frame(y, h).to_4x4(); m.translation = at; M[n] = m
        put('sp1', u1, f1, hip); put('sp2', u2, f2, mid); hp, hy, hr = P.get('head', (0, 0, 0)); hf = rot(F, tw * .5 + hy); hs = V((-hf.y, hf.x, 0)); hu = (U * math.cos(hp) + hf * math.sin(hp) + hs * math.sin(hr)).normalized(); hb = ck + u2 * L['neck']; put('head', hu, hf, hb); s2 = u2.cross(f2).normalized(); f2p = s2.cross(u2)
        out = {'head': hb + hu * s.rh * .93}; s.log.setdefault('sp2', {})[f] = M['sp2'] @ s.rest['sp2'].inverted()
        for k, y in (('L', 1), ('R', -1)):
            a = mid + u2 * (s.sz - L['spine'] / 2) + s2 * y * L['sw']; tgt = P.get('hands', {}).get(k); sw = P.get('swing', {}).get(k, 0); el = P.get('elbow', {}).get(k, .25); l1, l2 = L['ua'], L['fa']
            idle = a + (-U * math.cos(sw) + f2p * math.sin(sw)) * (l1 + l2) * .975 + s2 * y * .035 * s.h
            if tgt is not None: w = tgt[3] if len(tgt) > 3 else 1; t = idle.lerp(V(tgt[:3]), w)
            else: t = idle
            d = t - a; D = min(max(d.length, abs(l1 - l2) + .02), (l1 + l2) * .998); d = d.normalized(); t = a + d * D; c = (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D); pole = (-f2p * (1 - el) + s2 * y * el * 1.4 - U * .55); pole = (pole - d * pole.dot(d)).normalized(); e = a + d * l1 * c + pole * l1 * math.sqrt(max(0, 1 - c * c))
            put('ua' + k, e - a, f2p, a); put('fa' + k, t - e, f2p, e); hd = P.get('palm', {}).get(k); put('ha' + k, V(hd) if hd else t - e, f2p, t); out['h' + k] = t + (t - e).normalized() * s.rarm * .7
            a = hip + f1.cross(U) * -y * L['hw']; ft = P['feet'][k]; an = V((ft[0], ft[1], ft[2] + L['ank'])); fy, pt = ft[3], ft[4]; ff = V((math.cos(fy), math.sin(fy), 0)); fd = ff * math.cos(pt) - U * math.sin(pt)
            if pt > 0: an = an + U * math.sin(pt) * s.h * .07 + ff * (1 - math.cos(pt)) * s.h * .07   # roll over the toe
            d = an - a; l1, l2 = L['th'], L['sh']; D = min(max(d.length, .06), (l1 + l2) * .9995); d = d.normalized(); kn = P.get('knee', 0); c = (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D); pole = (ff + F) * .5 + S * y * kn; pole = (pole - d * pole.dot(d)).normalized(); e = a + d * l1 * c + pole * l1 * math.sqrt(max(0, 1 - c * c)); t = a + d * D
            put('th' + k, e - a, ff, a); put('sh' + k, t - e, ff, e); put('ft' + k, fd, U, t)
            if (an - t).length > .02: s.log.setdefault('reach', []).append((f, k, round((an - t).length, 3)))
        for n in BONES:
            b = s.rig.pose.bones[n]; m = s.rest[n].inverted() @ M[n]; q = m.to_quaternion(); n in s.prev and q.make_compatible(s.prev[n]); s.prev[n] = q.copy(); b.location = m.translation; b.rotation_quaternion = q
            b.keyframe_insert('location', frame=f); b.keyframe_insert('rotation_quaternion', frame=f)
        s.log.setdefault('feet', {})[f] = {k: tuple(P['feet'][k][:3]) for k in 'LR'}; s.log.setdefault('head', {})[f] = tuple(out['head']); s.log.setdefault('hands', {})[f] = (tuple(out['hL']), tuple(out['hR'])); return out


class Walk:
    """Footsteps on a path with planted feet. pts = ground points; s(frame) = distance walked; ground(x, y) = floor height."""
    def __init__(s, pts, keys, step, ground=lambda x, y: 0, wide=.05, lift=.07):
        s.p = [V((*p, 0)) for p in pts]; s.d = [0]; [s.d.append(s.d[-1] + (b - a).length) for a, b in zip(s.p, s.p[1:])]; s.keys, s.st, s.g, s.w, s.lift = keys, step, ground, wide, lift
        s.a, s.b = keys[0][1], keys[-1][1]
        # where he stops (the first pause, else the end) the free foot is just passing the other one, so he can put it down beside it
        s.rest = next(((a, b, x) for (a, x), (b, y) in zip(keys, keys[1:]) if x == y), (keys[-1][0], 1e9, keys[-1][1])); s.o = s.rest[2]; s.hi = s.b + step * (s.b == s.o)
    def dist(s, f):   # constant pace with soft start and stop
        K = s.keys
        for (a, x), (b, y) in zip(K, K[1:]):
            if f <= b or (b, y) == K[-1]:
                if x == y: return x
                t = min(1, max(0, (f - a) / (b - a))); r = min(.45, 9 / (b - a)); q = t * t / (2 * r) if t < r else t - r / 2 if t < 1 - r else 1 - r - (1 - t) ** 2 / (2 * r); return x + (y - x) * q / (1 - r)
    def at(s, d):
        d = max(0, d); i = max(0, min(len(s.p) - 2, sum(x <= d for x in s.d) - 1)); a, b = s.p[i], s.p[i + 1]; t = (d - s.d[i]) / max(1e-6, s.d[i + 1] - s.d[i]); return a + (b - a) * t   # a step may land a little beyond the end
    def yaw(s, d): q = s.at(min(s.d[-1], d + .22)) - s.at(max(0, d - .22)); return math.atan2(q.y, q.x)
    def __call__(s, f, bounce=.018, lean=.05, arm=.42):
        d = s.dist(f); L = s.st; feet = {}; v = (s.dist(f + 1) - s.dist(f - 1)) / 2 * FPS; m = min(1, abs(v) / .5)
        for k, o in (('L', 0), ('R', 1)):
            n = math.floor((d - (s.o + o * L) + .6 * L) / (2 * L)); P = s.o + o * L + n * 2 * L; u = (d - P - .6 * L) / (.8 * L); P0, P1 = (min(s.hi, max(s.a, x)) for x in (P, P + 2 * L)); y0, y1 = s.yaw(P0), s.yaw(P1); sg = 1 if k == 'L' else -1
            A, B = s.at(P0) + V((-math.sin(y0), math.cos(y0), 0)) * s.w * sg, s.at(P1) + V((-math.sin(y1), math.cos(y1), 0)) * s.w * sg; za, zb = s.g(A.x, A.y), s.g(B.x, B.y)
            if u <= 0 or P0 == P1: x = A; z = za; y = y0; roll = .55 * max(0, (d - P0 - .25 * L) / (.35 * L)) if P1 > P0 else 0; pt = min(.6, roll) * (P1 > P0)
            else: e = ease(u) * .6 + u * .4; x = A.lerp(B, e); z = za + (zb - za) * ease(min(1, u * 1.5)) + (s.lift + abs(zb - za) * .35) * math.sin(math.pi * u) ** .8; y = y0 + (y1 - y0) * e; pt = .6 * (1 - u) ** 2 - .32 * math.sin(math.pi * u) * u; r = ease((f - s.rest[0] + 3) / 9) * (1 - ease((f - s.rest[1]) / 6)); pt *= 1 - r; q = s.g(x.x, x.y); z = q + (z - q) * (1 - r)
            feet[k] = (x.x, x.y, z, y, pt)
        c = s.at(d); zf = sum(s.g(*s.at(d + q * L)[:2]) for q in (-.5, -.25, 0, .25, .5)) / 5; ph = math.pi * (d - s.a) / L
        zf = min(zf, min(feet['L'][2], feet['R'][2]) + .16)
        return dict(pos=(c.x, c.y, zf), yaw=s.yaw(d), feet=feet, hip=.012 + m * (.020 + bounce * (1 - math.cos(2 * ph)) / 2), lean=lean * m, twist=.10 * m * math.cos(ph), sway=.012 * m * math.sin(ph), swing={'L': -arm * m * math.cos(ph), 'R': arm * m * math.cos(ph)}, head=(.03 * m, -.05 * m * math.cos(ph), 0))


def stand(x, y, z, yaw, wide=.06, **k):
    s = V((-math.sin(yaw), math.cos(yaw))); t = k.pop('turn', .18); o = k.pop('ahead', .0); f = V((math.cos(yaw), math.sin(yaw)))
    return dict(pos=(x, y, z), yaw=yaw, hip=k.pop('hip', .012), feet={'L': (x + s.x * wide + f.x * o, y + s.y * wide + f.y * o, z, yaw + t, 0), 'R': (x - s.x * wide - f.x * o, y - s.y * wide - f.y * o, z, yaw - t, 0)}, **k)


def breathe(P, f, amp=1.0, seed=0):
    t = f / FPS + seed; P = dict(P); P['lean'] = P.get('lean', 0) + .010 * amp * math.sin(t * 2.0); h = P.get('head', (0, 0, 0)); P['head'] = (h[0] + .015 * amp * math.sin(t * 1.3 + 1), h[1] + .02 * amp * math.sin(t * .8), h[2]); P['sway'] = P.get('sway', 0) + .004 * amp * math.sin(t * 1.1); return P
