"""Effects that are pure functions of time (no simulation caches): grit, puffs of dust or smoke, airflow, arrows, labels."""
from lib import *


def debris(name, n, origin, f0, m, speed=(1, 4), up=(1, 4), back=0, size=(.002, .008), g=9.81, slow=1., seed=0, spread=1., f1=9999, floor=0., spot=.04):
    """Loose bits thrown from origin at frame f0; each one falls, bounces once and rests. Baked per point with geometry nodes."""
    r = np.random.default_rng(seed); a = r.uniform(0, 2 * np.pi, n); s = r.uniform(*speed, n) * spread; v = np.stack([np.cos(a) * s, np.sin(a) * s + back, r.uniform(*up, n)], 1); p0 = np.array(origin) + np.stack([r.normal(0, spot, n), r.normal(0, spot, n), np.zeros(n)], 1)
    ico = bpy.data.meshes.new(name + 'bit'); import bmesh; b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=1, radius=1)
    for w in b.verts: w.co *= .7 + .6 * noise.random(); w.co.z *= .7
    b.to_mesh(ico); b.free(); ico.materials.append(m); bit = bpy.data.objects.new(name + 'bit', ico); col = bpy.data.collections.new(name + 'src'); col.objects.link(bit)
    me = bpy.data.meshes.new(name); me.vertices.add(n); me.vertices.foreach_set('co', p0.astype(np.float32).ravel())
    me.attributes.new('v', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', v.astype(np.float32).ravel()); me.attributes.new('sz', 'FLOAT', 'POINT').data.foreach_set('value', (size[0] + (size[1] - size[0]) * r.random(n) ** 2.5).astype(np.float32)); me.attributes.new('sp', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', r.normal(0, 14, (n, 3)).astype(np.float32).ravel())
    ob = link(bpy.data.objects.new(name, me)); ng = bpy.data.node_groups.new(name, 'GeometryNodeTree'); ng.interface.new_socket('G', in_out='INPUT', socket_type='NodeSocketGeometry'); ng.interface.new_socket('G', in_out='OUTPUT', socket_type='NodeSocketGeometry'); G_ = G(ng); gi, go = G_.n('NodeGroupInput'), G_.n('NodeGroupOutput')
    at = lambda k, t: (lambda x: (setattr(x.inputs[0], 'default_value', k), x.outputs[0])[1])(G_.n('GeometryNodeInputNamedAttribute', data_type=t))
    fr = G_.n('GeometryNodeInputSceneTime').outputs[1]; t = G_.math('MULTIPLY', G_.math('MAXIMUM', G_.math('SUBTRACT', fr, f0), 0), slow / FPS); V_ = at('v', 'FLOAT_VECTOR'); sx = G_.n('ShaderNodeSeparateXYZ'); G_.put(sx.inputs[0], V_); vz = sx.outputs[2]
    land = G_.math('DIVIDE', G_.math('MULTIPLY', vz, 2.), g); t1 = G_.math('MINIMUM', t, land); t2 = G_.math('SUBTRACT', t, t1); land2 = G_.math('MULTIPLY', land, .35); t2 = G_.math('MINIMUM', t2, land2)
    z1 = G_.math('SUBTRACT', G_.math('MULTIPLY', vz, t1), G_.math('MULTIPLY', G_.math('MULTIPLY', t1, t1), g / 2)); z2 = G_.math('SUBTRACT', G_.math('MULTIPLY', G_.math('MULTIPLY', vz, .35), t2), G_.math('MULTIPLY', G_.math('MULTIPLY', t2, t2), g / 2)); z = G_.math('MAXIMUM', G_.math('ADD', z1, z2), 0)
    h = G_.math('ADD', t1, G_.math('MULTIPLY', t2, .5)); cx = G_.n('ShaderNodeCombineXYZ'); G_.put(cx.inputs[0], G_.math('MULTIPLY', sx.outputs[0], h)); G_.put(cx.inputs[1], G_.math('MULTIPLY', sx.outputs[1], h)); G_.put(cx.inputs[2], z)
    sp = G_.n('GeometryNodeSetPosition'); G_.put(sp.inputs['Geometry'], gi.outputs[0]); G_.put(sp.inputs['Offset'], cx.outputs[0]); ci = G_.n('GeometryNodeCollectionInfo'); ci.inputs[0].default_value = col; ip = G_.n('GeometryNodeInstanceOnPoints'); G_.put(ip.inputs['Points'], sp.outputs[0]); G_.put(ip.inputs['Instance'], ci.outputs[0])
    on = G_.math('MULTIPLY', at('sz', 'FLOAT'), G_.math('GREATER_THAN', fr, f0 - .01)); G_.put(ip.inputs['Scale'], on); G_.put(ip.inputs['Rotation'], G_.vmath('SCALE', at('sp', 'FLOAT_VECTOR'), scale=G_.math('ADD', t1, t2))); G_.put(go.inputs[0], ip.outputs[0]); ob.modifiers.new('bits', 'NODES').node_group = ng; return ob


def puff_mat(name, color=(.8, .8, .8), dens=1., scale=2.2, soft=1.):
    """Soft smoke or dust card: noise edge, fades with the object colour alpha, lit by the sun and sky."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); g = G(nt); o = g.n('ShaderNodeOutputMaterial'); tc = g.n('ShaderNodeTexCoord'); oi = g.n('ShaderNodeObjectInfo'); c = g.vmath('SCALE', tc.outputs['Object'], scale=1.); r = g.vmath('LENGTH', c)
    seed = g.math('MULTIPLY', oi.outputs['Random'], 90); n = g.noise(c, scale, 4, .6, seed); n2 = g.noise(c, scale * .5, 3, .5, g.math('ADD', seed, 7)); e = g.math('ADD', r, g.math('MULTIPLY', g.math('SUBTRACT', n.outputs[0], .5), 1.25)); a = g.math('SUBTRACT', 1, g.smooth(e, .12, .95)); a = g.math('MULTIPLY', a, g.math('ADD', .25, g.math('MULTIPLY', n2.outputs[0], 1.2))); a = g.math('MULTIPLY', a, g.math('SUBTRACT', 1, g.smooth(r, .72, .98)))
    a = g.math('MULTIPLY', g.math('MULTIPLY', a, oi.outputs['Alpha']), dens, clamp=True); d = g.n('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = (*color, 1); tl = g.n('ShaderNodeBsdfTranslucent'); tl.inputs[0].default_value = (*color, 1); mx = g.n('ShaderNodeMixShader'); mx.inputs[0].default_value = .5; g.put(mx.inputs[1], d.outputs[0]); g.put(mx.inputs[2], tl.outputs[0])
    b = g.bump(n.outputs[0], .9, .35); g.put(d.inputs['Normal'], b); g.put(tl.inputs['Normal'], b); tr = g.n('ShaderNodeBsdfTransparent'); m2 = g.n('ShaderNodeMixShader'); g.put(m2.inputs[0], a); g.put(m2.inputs[1], tr.outputs[0]); g.put(m2.inputs[2], mx.outputs[0]); g.put(o.inputs[0], m2.outputs[0]); m.cycles.use_transparent_shadow = True if hasattr(m.cycles, 'use_transparent_shadow') else None; return m


class Puffs:
    """Cards that always face the camera: add(birth frame, position, velocity, start and end size, life in frames, peak alpha)."""
    def __init__(s, m, cam): s.m, s.cam, s.P = m, cam, []; s.me = mesh('card', [(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)], [(0, 1, 2, 3)], m); s.me.hide_render = True
    def add(s, f0, p, v=(0, 0, 0), r0=.1, r1=1., life=30, alpha=.6, drag=.9, rot=0, rise=0, spin=.4):
        o = link(bpy.data.objects.new('puff', s.me.data)); o.color = 1, 1, 1, 0; o.visible_glossy = False; o.visible_shadow = False; o.visible_diffuse = False; o.rotation_mode = 'QUATERNION'; s.P.append((o, f0, V(p), V(v), r0, r1, life, alpha, drag, rot, rise, spin))
    def key(s, f):
        q = s.cam.o.rotation_quaternion
        for o, f0, p, v, r0, r1, life, al, drag, rot, rise, spin in s.P:
            t = (f - f0) / life
            if t < -.1 or t > 1.1:
                if not o.get('off'): o.color = 1, 1, 1, 0; o.scale = 0, 0, 0; o['off'] = 1; o.keyframe_insert('color', frame=f); o.keyframe_insert('scale', frame=f)
                continue
            o['off'] = 0; T = max(t, 0) * life / FPS; k = (1 - math.exp(-drag * T * 3)) / (drag * 3); r = r0 + (r1 - r0) * (1 - (1 - min(max(t, 0), 1)) ** 2.2); o.location = p + v * k + V((0, 0, rise * T)); o.rotation_quaternion = q @ Quaternion((0, 0, 1), rot + spin * T); o.scale = (r,) * 3 if t >= 0 else (0,) * 3; o.color = 1, 1, 1, al * min(max(t, 0) * 7, 1) * (1 - min(max(t, 0), 1)) ** 1.3
            for k_ in ('location', 'rotation_quaternion', 'scale', 'color'): o.keyframe_insert(k_, frame=f)


def airflow(n=70, seed=0, R=.42, H=1.75, x=1.9, back=2.6, front=2.6, speed=9., color=(.75, .92, 1), strength=2.2, width=.007):
    """Wind lines that part around a standing or running person (body frame: person at the origin facing -Y). Returns one object
    to parent to the runner. Streaks flow from front to back and squeeze together at the chest."""
    r = random.Random(seed); v, f, uv = [], [], []
    for i in range(n):
        z0 = r.uniform(.25, H + .75); a = r.choice((-1, 1)); x0 = a * r.random() ** 1.3 * x + .001; ph = r.random(); w = width * r.uniform(.5, 1.5); pts = []
        for k in range(61):
            t = k / 60; y = -front + (front + back) * t; g_ = 1 / (1 + math.exp(-(y + .28) * 9)); wake = math.exp(-max(0, y - .5) / 1.7); rr = abs(x0); nx = a * math.sqrt(rr * rr + R * R * g_ * wake); over = max(0, z0 - H * .8) / (H * .4); nz = z0 + (.28 * g_ * wake) * min(over, 1); wob = .02 * max(0, y) * math.sin(y * 9 + ph * 20); pts.append((nx + wob, y, nz + wob * .6))
        for k, p in enumerate(pts):
            b = len(v); v += [(p[0], p[1], p[2] - w), (p[0], p[1], p[2] + w)]
            if k: f.append((b - 2, b - 1, b + 1, b)); u0, u1 = (k - 1) / 60 + ph * 7, k / 60 + ph * 7; uv += [(u0, 0), (u0, 1), (u1, 1), (u1, 0)]
    m = bpy.data.materials.new('air'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); g = G(nt); o = g.n('ShaderNodeOutputMaterial'); tc = g.n('ShaderNodeTexCoord'); s = g.n('ShaderNodeSeparateXYZ'); g.put(s.inputs[0], tc.outputs['UV']); t = g.n('ShaderNodeValue'); t.name = 'T'; ob_ = g.n('ShaderNodeSeparateXYZ'); g.put(ob_.inputs[0], tc.outputs['Object'])
    d = t.outputs[0].driver_add('default_value').driver; d.expression = f'frame/{FPS}'; u = g.math('FRACT', g.math('SUBTRACT', g.math('MULTIPLY', s.outputs[0], 1.6), g.math('MULTIPLY', t.outputs[0], speed / (front + back)))); a = g.math('MULTIPLY', g.smooth(u, .25, .95), g.math('SUBTRACT', 1, g.smooth(u, .95, 1.)))
    e = g.math('SUBTRACT', 1, g.math('POWER', g.math('ABSOLUTE', g.math('SUBTRACT', g.math('MULTIPLY', s.outputs[1], 2), 1)), 2)); ends = g.math('MULTIPLY', g.smooth(ob_.outputs[1], -front, -front + .9), g.math('SUBTRACT', 1, g.smooth(ob_.outputs[1], back - 1.3, back))); a = g.math('MULTIPLY', g.math('MULTIPLY', a, e), g.math('MULTIPLY', ends, .85), clamp=True)
    em = g.n('ShaderNodeEmission'); em.inputs[0].default_value = (*color, 1); em.inputs[1].default_value = strength; tr = g.n('ShaderNodeBsdfTransparent'); mx = g.n('ShaderNodeMixShader'); g.put(mx.inputs[0], a); g.put(mx.inputs[1], tr.outputs[0]); g.put(mx.inputs[2], em.outputs[0]); g.put(o.inputs[0], mx.outputs[0]); m['haze'] = 1
    ob = mesh('airflow', v, f, m, True, uv); ob.visible_shadow = False; ob.visible_diffuse = False; ob.visible_glossy = False; return ob


def arrow(name, color, glow=1.2, w=.10, L=1.):
    """Solid 3D arrow along +Z, tip at the origin, length L (scale z to grow). Rounded, glossy, slightly glowing."""
    m = mat(name, color, .45, 0, .15, Emission_Color=(*color, 1), Emission_Strength=glow); n = 40; head = w * 2.6; prof = [(0, 0), (w * 1.95, -head), (w * 1.95, -head - .015), (w, -head - .015), (w, -L), (0, -L)]; v, f = [], []
    for r_, z in prof: v += [(r_ * math.cos(k * 2 * math.pi / n), r_ * math.sin(k * 2 * math.pi / n), z) for k in range(n)]
    for i in range(len(prof) - 1): f += [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for k in range(n)]
    o = mesh(name, v, f, m); o.data.shade_smooth(); b = o.modifiers.new('b', 'BEVEL'); b.width = .012; b.segments = 3; b.limit_method = 'ANGLE'; o.visible_shadow = False; m['haze'] = 1; return o


def label(txt, size, color=(1, 1, 1), glow=.75, font=None):
    m = mat('label', [x * .35 for x in color], .5, Emission_Color=(*color, 1), Emission_Strength=glow); m['haze'] = 1; o = text(txt, size, m, (0, 0, 0), extrude=size * .06, font=font); o.data.bevel_depth = size * .012; o.visible_shadow = False; o.rotation_mode = 'QUATERNION'
    k = mat('outline', (.004, .004, .005), .9); k['haze'] = 1; b = text(txt, size, k, (0, 0, -size * .05), extrude=size * .02, font=font); b.data.offset = size * .055; b.parent = o; b.visible_shadow = False; return o   # dark edge: readable on sky, road and grass


def show(o, f0, f1=99999, pop=5):
    """Pop an object in at f0 (grows with a small overshoot) and hide it at f1."""
    s = o.scale.copy()
    for f, k in ((f0 - 1, 0), (f0 + pop * .6, 1.12), (f0 + pop, 1)): o.scale = s * k; o.keyframe_insert('scale', frame=f)
    if f1 < 9999: o.keyframe_insert('scale', frame=f1); o.scale = s * 0; o.keyframe_insert('scale', frame=f1 + 3)
    o.scale = s
