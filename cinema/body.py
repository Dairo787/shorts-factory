"""Inside the body: a beating heart, a see-through chest on any posed person, blood cells, pacemaker cells.
Units are metres, the heart is life size (about 12 cm) and stands upright: apex down, front towards -Y."""
from lib import *
import fx


# ---------------------------------------------------------------- the beat
def pulse(t, beats, rise=.09, hold=.11, fall=.26):
    """0..1 squeeze at time t (s) for a list of beat times; one beat never adds to the next."""
    v = 0
    for b in beats:
        d = t - b + rise
        if 0 <= d < rise + hold + fall: v = max(v, ease(d / rise) if d < rise else 1 - ease((d - rise - hold) / fall))
    return v


def every(bpm, on, a, b):
    """Beat times at bpm between a and b (s) with one beat exactly at time on."""
    p = 60 / bpm; k = math.ceil((a - on) / p); out = []
    while on + k * p <= b: out.append(on + k * p); k += 1
    return out


def wet(name, color, rough=.28, sss=.25, coat=.6, bump=.35, scale=90, vary=.35):
    """Living tissue: colour that varies, fine relief, light scattering and a wet film."""
    m = mat(name, color, rough); p = principled(m); g = G(m.node_tree); c = g.n('ShaderNodeTexCoord').outputs['Object']; n1 = g.noise(c, scale * .3, 5, .6).outputs[0]; n2 = g.noise(c, scale, 6, .65).outputs[0]
    g.put(p.inputs['Base Color'], g.vmath('SCALE', tuple(color), scale=g.math('MULTIPLY_ADD', n1, 2 * vary, 1 - vary))); g.put(p.inputs['Normal'], g.bump(n2, bump, .1 / scale))
    for k, v in (('Subsurface Weight', sss), ('Subsurface Scale', .004), ('Coat Weight', coat), ('Coat Roughness', .12)): p.inputs[k].default_value = v
    p.inputs['Subsurface Radius'].default_value = (1, .2, .1); return m


def squeeze(o, plane, apex, axis_xy=(0, 0)):
    """Give a heart mesh two shape keys: 'v' (lower chambers wring and pull up) and 'a' (upper chambers draw in).
    plane, apex = heights of the valve level and of the tip in the mesh's own space."""
    c = coords(o).astype(np.float64); o.shape_key_add(name='rest'); L = plane - apex; ax = np.array([*axis_xy, 0.]); s01 = lambda v: (lambda t: t * t * (3 - 2 * t))(np.clip(v, 0, 1))
    w = s01((plane + .18 * L - c[:, 2]) / (.45 * L)); h = np.clip((c[:, 2] - apex) / L, 0, 1); r = c - ax; ang = math.radians(13) * w * (1 - h); k = 1 - .17 * w
    v = c.copy(); v[:, 0] = ax[0] + (r[:, 0] * np.cos(ang) - r[:, 1] * np.sin(ang)) * k; v[:, 1] = ax[1] + (r[:, 0] * np.sin(ang) + r[:, 1] * np.cos(ang)) * k; v[:, 2] = c[:, 2] + .07 * L * w * (1 - h) - .035 * L * s01((c[:, 2] - plane + .35 * L) / (.35 * L)) * s01((plane + .6 * L - c[:, 2]) / (.4 * L))
    wa = s01((c[:, 2] - plane + .05 * L) / (.15 * L)) * s01((plane + .55 * L - c[:, 2]) / (.25 * L)); a = c.copy(); a[:, :2] = ax[:2] + r[:, :2] * (1 - .07 * wa)[:, None]
    for n, q in (('v', v), ('a', a)): kb = o.shape_key_add(name=n); kb.slider_max = 1.5; kb.data.foreach_set('co', q.astype(np.float32).ravel())
    return o


def beat(o, f, t, beats, k=1.):
    """Key the squeeze of a heart for frame f = time t: upper chambers first, lower chambers 0.13 s later."""
    for n, d in (('v', 0), ('a', -.13)):
        kb = o.data.shape_keys.key_blocks[n]; kb.value = k * pulse(t - d, beats); kb.keyframe_insert('value', frame=f)


# ---------------------------------------------------------------- see-through skin
class Window:
    """Makes skin and clothes of a person see-through in egg-shaped zones that travel with a bone. The far side of the body shows as
    dark tissue. zones = [(centre in standing body space, (rx, ry, rz))]. s.o is an empty at the first centre: parent organs to it."""
    def __init__(s, P, bone, zones, rim=(.55, .8, 1.), glow=.5):
        s.P, s.emp = P, []; B = P.rig.data.bones[bone]; sc = P.rig.scale.x
        for c, r in zones:
            e = link(bpy.data.objects.new('window', None)); e.parent = P.rig; e.parent_type = 'BONE'; e.parent_bone = bone
            M = (B.matrix_local @ Matrix.Translation((0, B.length, 0))).inverted() @ Matrix.Translation(V(c) / sc) @ Matrix.Scale(1 / sc, 4); e.matrix_basis = M;   # children of a bone sit at its tail
            s.emp.append((e, r))
        s.o = s.emp[0][0]; done = set()
        for o in P.parts:
            if o.type != 'MESH': continue
            for sl in o.material_slots:
                m = sl.material
                if m and m.name not in done and principled(m): done.add(m.name); s._cut(m, rim, glow)
    def _cut(s, m, rim, glow):
        g = G(m.node_tree); out = next(n for n in m.node_tree.nodes if n.type == 'OUTPUT_MATERIAL' and n.is_active_output); src = out.inputs['Surface'].links[0].from_socket; k = None
        for e, r in s.emp:
            c = g.n('ShaderNodeTexCoord', object=e).outputs['Object']; d = g.vmath('LENGTH', g.vmath('DIVIDE', c, tuple(r))); n = g.noise(c, 14, 3).outputs[0]; q = g.math('SUBTRACT', 1, g.smooth(g.math('ADD', d, g.math('MULTIPLY', g.math('SUBTRACT', n, .5), .10)), .90, 1.0)); k = q if k is None else g.math('MAXIMUM', k, q)
        s.k = k; ln = g.n('ShaderNodeLayerWeight'); ln.inputs[0].default_value = .35; film = g.n('ShaderNodeMixShader'); tr = g.n('ShaderNodeBsdfTransparent'); em = g.n('ShaderNodeEmission'); em.inputs[0].default_value = (*rim, 1); em.inputs[1].default_value = glow
        edge = g.math('MULTIPLY', g.math('MULTIPLY', k, g.math('SUBTRACT', 1, k)), 2.2); g.put(film.inputs[0], g.math('ADD', g.math('MULTIPLY', g.math('POWER', ln.outputs['Facing'], 3.), .5), edge, clamp=True)); g.put(film.inputs[1], tr.outputs[0]); g.put(film.inputs[2], em.outputs[0])
        back = g.n('ShaderNodeBsdfPrincipled'); back.inputs['Base Color'].default_value = (.10, .012, .010, 1); back.inputs['Roughness'].default_value = .45; geo = g.n('ShaderNodeNewGeometry')
        body = g.n('ShaderNodeMixShader'); g.put(body.inputs[0], geo.outputs['Backfacing']); g.put(body.inputs[1], film.outputs[0]); g.put(body.inputs[2], back.outputs[0])
        mx = g.n('ShaderNodeMixShader'); g.put(mx.inputs[0], k); g.put(mx.inputs[1], src); g.put(mx.inputs[2], body.outputs[0]); g.put(out.inputs['Surface'], mx.outputs[0])
    def hold(s, *obs):
        """Fasten organs (built around the heart's own origin) to the window's centre."""
        for o in obs: o.parent = s.o; o.matrix_parent_inverse = Matrix()


# ---------------------------------------------------------------- blood
def red_cell(name='rbc', r=1.):
    """One red blood cell: a round disc with a dent in both sides."""
    R, S = 40, 14; v, f = [(0, 0, .16 * r)], []
    prof = [(x, .5 * math.sqrt(max(1 - x * x, 0)) * (.207 + 2.003 * x * x - 1.123 * x ** 4) * 1.55) for x in [math.sin(math.pi / 2 * (i + 1) / S) for i in range(S)]]; ring = [(x, z) for x, z in prof] + [(x, -z) for x, z in prof[-2::-1]]
    for x, z in ring: v += [(x * r * math.cos(2 * math.pi * j / R), x * r * math.sin(2 * math.pi * j / R), z * r) for j in range(R)]
    v.append((0, 0, -.16 * r)); n = len(ring)
    f += [(0, 1 + j, 1 + (j + 1) % R) for j in range(R)] + [(1 + i * R + j, 1 + (i + 1) * R + j, 1 + (i + 1) * R + (j + 1) % R, 1 + i * R + (j + 1) % R) for i in range(n - 1) for j in range(R)] + [(len(v) - 1, 1 + (n - 1) * R + (j + 1) % R, 1 + (n - 1) * R + j) for j in range(R)]
    m = mat('blood cell', (.42, .010, .008), .34); p = principled(m); p.inputs['Subsurface Weight'].default_value = .5; p.inputs['Subsurface Radius'].default_value = (1, .12, .06); p.inputs['Subsurface Scale'].default_value = .35 * r; p.inputs['Coat Weight'].default_value = .35
    return mesh(name, v, f, m, True)


def vessel(R=1., L=26., bend=.0, m=None):
    """The inside of a big artery along -Y: soft folds along the flow and faint rings. path(s) = centre line."""
    path = lambda s: V((bend * math.sin(s * .16) * 2.2, -s, bend * (1 - math.cos(s * .13)) * 2)); N, K = 260, 96; v, f = [], []
    for i in range(N + 1):
        s = -3 + (L + 3) * i / N; c = path(s)
        for j in range(K): a = 2 * math.pi * j / K; q = V((math.cos(a), 0, math.sin(a))); d = R * (1 + .035 * noise.noise(V((q.x * 2.2, s * .16, q.z * 2.2))) * 2 + .012 * math.sin(a * 13 + 2 * noise.noise(V((s * .3, 1, 0))))); v.append(c + q * d)
        if i: f += [((i - 1) * K + j, (i - 1) * K + (j + 1) % K, i * K + (j + 1) % K, i * K + j) for j in range(K)]
    if not m: m = wet('artery wall', (.50, .085, .06), .33, .3, .7, .5, 7, .3); principled(m).inputs['Subsurface Scale'].default_value = .08
    return mesh('vessel', v, f, m, True), path


# ---------------------------------------------------------------- pacemaker cells
def cell_net(seed=4, n=26, spread=(1.5, .55, 1.9), size=.27):
    """A cluster of spindle-shaped cells joined by thin arms, as one soft skin. Returns (skin, nuclei, centres)."""
    r = random.Random(seed); C = [V((0, 0, 0))]
    for _ in range(4000):
        p = V([r.uniform(-a, a) for a in spread])
        if all((p - q).length > size * 2.05 for q in C): C.append(p)
        if len(C) >= n: break
    B = []; tubes = []; ball = lambda p, q: B.append((p, q))
    for i, c in enumerate(C):
        near = sorted((q for q in C if q is not c), key=lambda q: (q - c).length)[:3]; d = (near[0] - c).normalized()
        for k in range(-7, 8): t = k / 7; ball(c + d * t * size * 1.15 + V((0, 0, .03 * math.sin(t * 4 + i))), size * (.60 * (1 - t * t) ** .75 + .13))
        for q in near:
            for k in range(1, 18): t = k / 18; w = V((noise.noise(c * 3 + V((t * 2, 0, i))), noise.noise(c * 3 + V((0, t * 2, i))), noise.noise(c * 3 + V((i, 0, t * 2))))) * .16 * math.sin(t * math.pi); ball(c.lerp(q, t) + w, size * (.10 + .16 * (2 * t - 1) ** 4))
    mb = bpy.data.metaballs.new('cells'); mb.resolution = .055; mb.render_resolution = .055; mb.threshold = .45
    for p, q in B: e = mb.elements.new(); e.co = p; e.radius = q * 1.75
    o = link(bpy.data.objects.new('cells', mb)); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); o = link(bpy.data.objects.new('cells', me)); me.shade_smooth()
    nu = []
    for i, c in enumerate(C): bpy.ops.mesh.primitive_uv_sphere_add(radius=size * .27, location=c, segments=24, ring_count=14); s = bpy.context.object; s.scale = 1, 1, 1.35; s.rotation_euler = i, i * 2, 0; s.data.shade_smooth(); nu.append(s)
    return o, nu, C


def firing(name, base=(.75, .23, .13), hot=(1, .72, .22), centre=(0, 0, 0)):
    """Cell skin that lets light through and lights up in a wave. Returns (material, key(f, front, strength)): front = how far the wave got."""
    m = wet(name, base, .3, .55, .6, .4, 9, .25); p = principled(m); p.inputs['Subsurface Scale'].default_value = .12; g = G(m.node_tree); pos = g.n('ShaderNodeNewGeometry').outputs['Position']; d = g.vmath('DISTANCE', pos, tuple(centre)); fr = g.n('ShaderNodeValue').outputs[0]; st = g.n('ShaderNodeValue').outputs[0]
    x = g.math('SUBTRACT', fr, d); w = g.math('MULTIPLY', g.smooth(x, 0, .25), g.math('SUBTRACT', 1, g.smooth(x, .3, 1.7))); web = g.noise(pos, 7, 4).outputs[0]; g.put(p.inputs['Emission Color'], (*hot, 1)); g.put(p.inputs['Emission Strength'], g.math('MULTIPLY', st, g.math('MULTIPLY', w, g.math('MULTIPLY_ADD', web, 1.2, .3))))
    lw = g.n('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .4; g.put(p.inputs['Alpha'], g.math('MULTIPLY_ADD', lw.outputs['Facing'], .5, .55))
    def k(f, front, s=3.):
        for q, v in ((fr, front), (st, s)): q.default_value = v; q.keyframe_insert('default_value', frame=f)
    return m, k
