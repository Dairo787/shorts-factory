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


def squeeze(o, base, apex):
    """Give a mesh in heart space two shape keys: 'v' (lower chambers wring and pull up) and 'a' (upper chambers draw in).
    base = middle of the valve level, apex = tip. It depends only on the place in space, so vessels, nerves and cells built on
    the heart move with it exactly."""
    ax = (V(apex) - V(base)); L = ax.length; R = np.array(ax.normalized().rotation_difference(V((0, 0, -1))).to_matrix()); c0 = coords(o).astype(np.float64); c = (c0 - np.array(base)) @ R.T; s01 = lambda v: (lambda t: t * t * (3 - 2 * t))(np.clip(v, 0, 1))
    if not o.data.shape_keys: o.shape_key_add(name='rest')
    r = np.hypot(c[:, 0], c[:, 1]); near = 1 - s01((r - .75 * L) / (.5 * L)); w = s01((.18 * L - c[:, 2]) / (.45 * L)) * near; h = np.clip((c[:, 2] + L) / L, 0, 1); ang = math.radians(12) * w * (1 - h); k = 1 - .16 * w
    v = c.copy(); v[:, 0] = (c[:, 0] * np.cos(ang) - c[:, 1] * np.sin(ang)) * k; v[:, 1] = (c[:, 0] * np.sin(ang) + c[:, 1] * np.cos(ang)) * k; v[:, 2] += .08 * L * w * (1 - h) - .035 * L * s01((c[:, 2] + .35 * L) / (.35 * L)) * s01((.6 * L - c[:, 2]) / (.4 * L)) * near
    wa = s01((c[:, 2] + .05 * L) / (.15 * L)) * s01((.62 * L - c[:, 2]) / (.25 * L)) * near; u = c.copy(); u[:, :2] *= (1 - .075 * wa)[:, None]
    for n, q in (('v', v), ('a', u)): kb = o.shape_key_add(name=n); kb.slider_max = 1.5; kb.data.foreach_set('co', (q @ R + np.array(base)).astype(np.float32).ravel())
    return o


def cords(name, T, base=(.85, .55, .12), rest=.25, tail=.42, power=16):
    """Soft cords with a signal that runs along them. T = [(points, way at start, way at end, radius at start, radius at end)].
    Returns (mesh, key(f, front)); front = way reached so far."""
    v, f, at = [], [], []
    for line, a, b, w0, w1 in T:
        n = 8; i0 = len(v)
        for i, p in enumerate(line):
            d = (line[min(i + 1, len(line) - 1)] - line[max(i - 1, 0)]).normalized(); x = d.orthogonal().normalized() if i == 0 else (x - d * x.dot(d)).normalized(); y = d.cross(x); u = i / (len(line) - 1); w = w0 + (w1 - w0) * u
            v += [p + (x * math.cos(6.283 * j / n) + y * math.sin(6.283 * j / n)) * w for j in range(n)]; at += [a + (b - a) * u] * n
        f += [(i0 + i * n + j, i0 + i * n + (j + 1) % n, i0 + (i + 1) * n + (j + 1) % n, i0 + (i + 1) * n + j) for i in range(len(line) - 1) for j in range(n)]
    m = mat(name, base, .4, 0, .4); o = mesh(name, v, f, m, True); o.data.attributes.new('way', 'FLOAT', 'POINT').data.foreach_set('value', at); g = G(m.node_tree); p = principled(m); a = g.n('ShaderNodeAttribute', attribute_name='way').outputs['Fac']; fr = g.n('ShaderNodeValue').outputs[0]; fr.default_value = -9; x = g.math('SUBTRACT', fr, a)
    hot = g.math('MULTIPLY', g.smooth(x, -.015, .03), g.math('SUBTRACT', 1, g.smooth(x, .06, tail))); g.put(p.inputs['Emission Color'], g.mix(hot, (1, .52, .10, 1), (1, .46, .05, 1))); g.put(p.inputs['Emission Strength'], g.math('MULTIPLY_ADD', hot, power, rest))
    def k(f_, front): fr.default_value = front; fr.keyframe_insert('default_value', frame=f_)
    return o, k


def smooth_line(pts, k=12):
    pts = [V(p) for p in pts]; P = [pts[0]] + pts + [pts[-1]]; out = []
    for i in range(1, len(P) - 2):
        for q in range(k): t = q / k; out.append(.5 * (2 * P[i] + (P[i + 1] - P[i - 1]) * t + (2 * P[i - 1] - 5 * P[i] + 4 * P[i + 1] - P[i + 2]) * t * t + (-P[i - 1] + 3 * P[i] - 3 * P[i + 1] + P[i + 2]) * t ** 3))
    return out + [pts[-1]]


class Heart:
    """The life-size heart: textured model, wet film, beating shape keys. s.o is its handle (origin = middle of the heart, front -Y).
    All positions below are metres in heart space; +x is the left side of the body, the right side of the picture."""
    K = .155 / 305.1   # model units to metres: 15.5 cm with the cut vessels
    def __init__(s, clear=0., bright=1.):
        s.o = link(bpy.data.objects.new('heart', None)); s.parts = []; obs = glb('heart_e'); P = np.concatenate([coords(o) for o in obs]); mid = V((P.min(0) + P.max(0)) / 2); k = .155 / float(np.ptp(P[:, 2])); import bmesh
        main = max(obs, key=lambda o: np.ptp(coords(o)[:, 2]))
        for o in obs:
            o.data.transform(Matrix.Scale(k, 4) @ Matrix.Translation(-mid)); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.00004); bm.to_mesh(o.data); bm.free()
            at = o.data.attributes.get('custom_normal'); o.data.attributes.remove(at) if at else None; o.data.shade_smooth()
        c = coords(main); low = c[c[:, 2] < c[:, 2].min() + .006].mean(0); s.apex = V(low); s.base = V((-.008, .004, -.010)); s.main = main; from mathutils.bvhtree import BVHTree
        s.tree = BVHTree.FromPolygons([V(p) for p in c], [tuple(p.vertices) for p in main.data.polygons]); s.sa = s.front(-.040, .022); print('HEART', len(c), 'points, apex', [round(x, 3) for x in s.apex], 'pacemaker', [round(x, 3) for x in s.sa], flush=True)
        s.mats = []
        for o in obs:
            s.add(o); n = len(o.data.polygons); d = o.modifiers.new('s', 'SUBSURF'); d.levels = 0; d.render_levels = max(0, min(2, int(math.log(max(400000 / n, 1), 4))))
            for sl in o.material_slots:
                if sl.material and sl.material not in s.mats: s.mats.append(sl.material); s._wet(sl.material, clear, bright)
    def front(s, x, z):
        """Point of the heart's front surface seen from straight ahead at (x, z)."""
        h = s.tree.ray_cast(V((x, -1, z)), V((0, 1, 0)))[0]; return h if h else s.tree.find_nearest(V((x, -.05, z)))[0]
    def add(s, o): squeeze(o, s.base, s.apex); o.parent = s.o; o.matrix_parent_inverse = Matrix(); s.parts.append(o); return o
    def _wet(s, m, clear, bright):
        p = principled(m); g = G(m.node_tree); c = g.n('ShaderNodeTexCoord').outputs['Object']; b = p.inputs['Base Color']; src = b.links[0].from_socket if b.links else tuple(b.default_value)[:3]
        n = g.noise(c, 130, 6, .6).outputs[0]; f = g.vmath('SCALE', src, scale=g.math('MULTIPLY_ADD', g.noise(c, 45, 4).outputs[0], .5, .72 * bright)); f = g.mix(.22, f, (.50, .045, .03, 1)); g.put(b, f)
        old = p.inputs['Normal'].links[0].from_socket if p.inputs['Normal'].links else None; g.put(p.inputs['Normal'], g.bump(n, .35, .0012, old))
        for k in ('Roughness', 'Metallic', 'Specular IOR Level'):
            for l in list(p.inputs[k].links): m.node_tree.links.remove(l)
        for k, v in (('Roughness', .38), ('Metallic', 0), ('Specular IOR Level', .45), ('Coat Weight', .55), ('Coat Roughness', .14), ('Subsurface Weight', .18), ('Subsurface Scale', .003)): p.inputs[k].default_value = v
        p.inputs['Subsurface Radius'].default_value = (1, .25, .15)
        if clear:   # glassy: the middle lets you look inside, the edges stay
            lw = g.n('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .45; a = g.math('MULTIPLY_ADD', g.math('POWER', lw.outputs['Facing'], 1.6), .95 * clear, 1 - clear, clamp=True); g.put(p.inputs['Alpha'], a); p.inputs['Subsurface Weight'].default_value = 0
    def glow(s, name='glow', at=None, r=.03, color=(1, .62, .18), soak=0.):
        """Light in the tissue around a point. Returns key(f, strength, radius factor).
        soak darkens the tissue where it glows: on pale tissue the light turns white instead of coloured."""
        at = at or s.sa; V_ = []
        for m in s.mats:
            p = principled(m); g = G(m.node_tree); c = g.n('ShaderNodeTexCoord').outputs['Object']; st, rr = g.n('ShaderNodeValue').outputs[0], g.n('ShaderNodeValue').outputs[0]; rr.default_value = 1; d = g.math('DIVIDE', g.vmath('DISTANCE', c, tuple(at)), g.math('MULTIPLY', rr, r)); e = g.math('EXPONENT', g.math('MULTIPLY', g.math('MULTIPLY', d, d), -2.2))
            g.put(p.inputs['Emission Color'], (*color, 1)); g.put(p.inputs['Emission Strength'], g.math('MULTIPLY', e, st)); V_ += [(st, rr)]
            if soak:
                b = p.inputs['Base Color']; old = b.links[0].from_socket if b.links else tuple(b.default_value)
                g.put(b, g.mix(g.math('MULTIPLY', g.math('MULTIPLY', e, st), soak, clamp=True), old, (.10, .012, .002, 1)))
        for o in s.parts:
            c = coords(o); print('GLOW', o.name, [round(x, 3) for r in o.matrix_world for x in r], 'near', round(float(np.linalg.norm(c - np.array(at), axis=1).min()), 4), 'uv', len(o.data.uv_layers), 'attrs', [x.name for x in o.data.attributes], [x.material.name for x in o.material_slots], flush=True)
        for m in s.mats: print('GLOWMAT', m.name, m.use_nodes, [(l.from_node.name, l.from_socket.name, l.to_node.name, l.to_socket.name) for l in m.node_tree.links if l.to_node.type in ('BSDF_PRINCIPLED', 'OUTPUT_MATERIAL', 'MIX_SHADER', 'GROUP')], flush=True)
        def k(f, strength, rad=1.):
            for a, b in V_:
                for q, v in ((a, strength), (b, rad)): q.default_value = v; q.keyframe_insert('default_value', frame=f)
        return k
    def beat(s, f, t, beats, k=1.):
        """Key the squeeze for frame f = time t: upper chambers first, lower chambers 0.13 s later."""
        v, a = k * pulse(t, beats), k * pulse(t + .13, beats)
        for o in s.parts:
            for n, x in (('v', v), ('a', a)): kb = o.data.shape_keys.key_blocks[n]; kb.value = x; kb.keyframe_insert('value', frame=f)
        return v
    def cells(s, n=80, r=(.0075, .0125), seed=2):
        """The pacemaker cells: small spindles half sunk in the wall of the upper right chamber. Returns the mesh, with its own light."""
        rd = random.Random(seed); v, f = [], []; ax = V((.35, 0, 1)).normalized(); N1, N2 = 10, 8; pts = []
        for _ in range(4000):
            a, d = rd.random() * 6.283, math.sqrt(rd.random()); q = s.sa + V((r[0] * d * math.cos(a), 0, r[1] * d * math.sin(a))); q = s.front(q.x, q.z)
            if all((q - p).length > .00185 for p in pts): pts.append(q)
            if len(pts) >= n: break
        for q in pts:
            nr = s.tree.find_nearest(q)[1]; nr = nr if nr.y < 0 else -nr; t = (ax + V((rd.gauss(0, .25), 0, rd.gauss(0, .2)))); t = (t - nr * t.dot(nr)).normalized(); b = nr.cross(t); L, W = rd.uniform(.0019, .0027), rd.uniform(.0007, .00095); i0 = len(v)
            for i in range(N2 + 1):
                u = -1 + 2 * i / N2; w = W * (1 - u * u) ** .75 + .00012
                for j in range(N1): a = 6.283 * j / N1; v.append(q + nr * .0003 + t * u * L + (b * math.cos(a) + nr * math.sin(a)) * w)
            f += [(i0 + i * N1 + j, i0 + i * N1 + (j + 1) % N1, i0 + (i + 1) * N1 + (j + 1) % N1, i0 + (i + 1) * N1 + j) for i in range(N2) for j in range(N1)]
        s.cm = wet('pacemaker cells', (.95, .42, .06), .3, .3, .6, .2, 300); p = principled(s.cm); p.inputs['Emission Color'].default_value = (1, .42, .04, 1); o = s.add(mesh('pacemaker cells', v, f, s.cm, True))
        def k(fr, e): q = principled(s.cm).inputs['Emission Strength']; q.default_value = e; q.keyframe_insert('default_value', frame=fr)
        return o, k
    def wiring(s):
        """The heart's own wires, inside the walls: from the pacemaker cells to the middle, down between the lower chambers, around the
        tip and up the outer walls. Returns key(f, front): front = how far the signal got (0 start, 1 everywhere)."""
        sa, ap = s.sa, s.apex; inn = lambda x, z, d: s.front(x, z) + V((0, d, 0)); av = V((-.006, -.006, -.012)); hi = V((.004, -.008, -.024)); T = []
        def run(pts, a, b, w0, w1):   # smooth line through pts, reached between a and b
            out = smooth_line(pts); T.append((out, a, b, w0, w1)); return out
        for x, z in ((-.030, .010), (-.022, .020), (-.036, -.004)): run([sa + V((0, .003, 0)), inn(x, z, .006), av], 0, .30, .0011, .0009)
        run([sa + V((0, .003, 0)), inn(-.020, .030, .008), inn(.012, .034, .012), inn(.030, .026, .010)], .02, .30, .0009, .0005); run([av, hi], .34, .44, .0016, .0016)
        m = lambda t, x, d: hi.lerp(ap, t) + V((x, d, 0)); left = run([hi, m(.35, .006, -.004), m(.70, .006, -.002), m(.93, .000, .003)], .44, .72, .0014, .0010); right = run([hi, m(.30, -.008, -.010), m(.62, -.012, -.010), m(.88, -.008, -.004)], .44, .72, .0013, .0010); rd = random.Random(5)
        for line, side in ((left, 1), (right, -1)):
            for j in range(9):
                i = int(len(line) * (.38 + .62 * j / 8)) - 1; p = line[i]; t0 = .44 + .28 * i / len(line); up = rd.uniform(.012, .045) * (.5 + .5 * j / 8); q = p + V((side * (.018 + .012 * rd.random()), rd.uniform(-.012, .012), up)); h, nr, _, _ = s.tree.find_nearest(q); e = h - nr * .003 if nr else q; mid = (p + e) / 2 + V((side * .004, 0, -.008)); br = run([p, mid, e], t0, min(1, t0 + .30), .0008, .0003)
                for _ in range(2): c = br[rd.randint(10, 18)]; e2 = c + V((rd.uniform(-.010, .012) * side, rd.uniform(-.006, .006), rd.uniform(.003, .016))); run([c, (c + e2) / 2 + V((0, 0, -.002)), e2], min(.95, t0 + .15), min(1, t0 + .34), .0004, .0002)
        o, k = cords('wiring', T, power=4.); s.add(o); s.way = T; return k


# ---------------------------------------------------------------- the other organs, all in heart space
def fit(o, w, d, h, at, turn=0):
    """Scale a mesh to width, depth, height (metres) and put its middle at a place."""
    if turn: o.data.transform(Matrix.Rotation(math.radians(turn), 4, 'Z'))
    c = coords(o); lo, hi = c.min(0), c.max(0); S = [a / max(b, 1e-6) for a, b in zip((w, d, h), hi - lo)]; o.data.transform(Matrix.Translation(at) @ Matrix.Diagonal((*S, 1)) @ Matrix.Translation(-V((lo + hi) / 2))); return o


def plain(name, drop='^$'):
    o = join(glb(name, drop), name); o.data.materials.clear(); at = o.data.attributes.get('custom_normal'); o.data.attributes.remove(at) if at else None; o.data.shade_smooth(); return o


def weld(o, dist=.00025):
    """Join split edges, so that shading and rounding run over the whole organ."""
    import bmesh
    at = o.data.attributes.get('custom_normal'); o.data.attributes.remove(at) if at else None; bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=dist); bm.to_mesh(o.data); bm.free(); o.data.shade_smooth(); return o


def wall(r=(.215, .15, .30), at=(0, .02, -.01)):
    """The back wall of the chest behind the organs: wet muscle with bands that follow the ribs."""
    v, f, N, M = [], [], 96, 64
    for j in range(M + 1):
        for i in range(N + 1): a, b = math.pi * i / N, math.pi * (j / M - .5); q = V((-math.cos(a) * math.cos(b), math.sin(a) * math.cos(b), math.sin(b))); d = 1 + .03 * noise.noise(q * 5) + .015 * math.sin(q.z * 42 + 3 * abs(q.x)); v.append(V((q.x * r[0], q.y * r[1], q.z * r[2])) * d + V(at))
    f = [(j * (N + 1) + i, j * (N + 1) + i + 1, (j + 1) * (N + 1) + i + 1, (j + 1) * (N + 1) + i) for j in range(M) for i in range(N)]
    m = wet('chest wall', (.15, .016, .014), .42, .2, .35, .6, 55, .5); g = G(m.node_tree); p = principled(m); c = g.vmath('MULTIPLY', g.n('ShaderNodeTexCoord').outputs['Object'], (1, 1, 7)); src = p.inputs['Base Color'].links[0].from_socket; g.put(p.inputs['Base Color'], g.mix(g.smooth(g.noise(c, 38, 5, .6).outputs[0], .48, .72), src, (.24, .055, .04, 1))); return mesh('chest wall', v, f, m, True)


def ribs(w=.285, d=.205, h=.36, at=(0, .040, -.005), gap=(.078, .092), fade=.94):
    """Rib cage around the heart; the front turns to glass where it would hide the heart (gap = half width and height)."""
    o = weld(fit(plain('ribs_a'), w, d, h, at)); m = wet('bone', (.52, .40, .26), .55, .12, .10, .6, 60, .35); o.data.materials.append(m); g = G(m.node_tree); p = principled(m); p.inputs['Subsurface Radius'].default_value = (1, .7, .45); c = g.n('ShaderNodeTexCoord').outputs['Object']; x = g.n('ShaderNodeSeparateXYZ'); g.put(x.inputs[0], c)
    if gap: r = g.vmath('LENGTH', g.vmath('DIVIDE', g.vmath('MULTIPLY', c, (1, 0, 1)), (gap[0], 1, gap[1]))); k = g.math('MULTIPLY', g.math('SUBTRACT', 1, g.smooth(r, .82, 1.06)), g.math('SUBTRACT', 1, g.smooth(x.outputs[1], .0, .03))); g.put(p.inputs['Alpha'], g.math('SUBTRACT', 1, g.math('MULTIPLY', k, fade)))
    return o


def lungs(w=.255, d=.165, h=.255, at=(0, .040, .012)):
    obs = glb('lungs_a'); kind = [mat('lobe', (1, 1, 1)), mat('airway', (1, 1, 1))]
    for x in obs: x.data.materials.clear(); x.data.materials.append(kind[len(x.data.polygons) >= 9000])
    for x in obs:   # the two big lobes are coarse, the airways inside are not: round only the lobes
        if len(x.data.polygons) < 9000: weld(x, .001); s_ = x.modifiers.new('s', 'SUBSURF'); s_.levels = 2; x.data = bpy.data.meshes.new_from_object(x.evaluated_get((bpy.context.view_layer.update(), bpy.context.evaluated_depsgraph_get())[1])); x.modifiers.clear()
    o = join(obs, 'lungs_a'); fit(o, w, d, h, at); air = [i for i, m in enumerate(o.data.materials) if m.name.startswith('airway')]
    if air:   # the ringed airways look like a string of beads next to the heart: leave them out
        import bmesh
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[q for q in bm.faces if q.material_index in air], context='FACES'); bm.to_mesh(o.data); bm.free()
    o.data.materials.clear(); o.data.polygons.foreach_set('material_index', [0] * len(o.data.polygons)); o.data.shade_smooth(); print('LUNGS', len(o.data.polygons), flush=True); m = wet('lung', (.46, .115, .10), .58, .3, .10, .7, 90, .5); o.data.materials.append(m); g = G(m.node_tree); p = principled(m); c = g.n('ShaderNodeTexCoord').outputs['Object']; vo = g.n('ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE'); vo.inputs['Scale'].default_value = 210; g.put(vo.inputs[0], c); src = p.inputs['Base Color'].links[0].from_socket
    g.put(p.inputs['Base Color'], g.mix(g.math('MULTIPLY', g.math('SUBTRACT', 1, g.smooth(vo.outputs[0], 0, .13)), .30), src, (.20, .030, .030, 1))); return o   # fine net between the lung lobules


def brain(at, w=.135, d=.165, h=.135):
    o = weld(fit(plain('brain_b'), w, d, h, at, 180)); o.data.materials.append(wet('brain', (.80, .47, .42), .36, .3, .5, .3, 60, .18)); return o


def nerve(name, pts, r=.0016, m=None, res=14):
    """A nerve or any soft cord through pts; r may be a list."""
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = 4; c.resolution_u = res; sp = c.splines.new('NURBS'); sp.points.add(len(pts) - 1); sp.use_endpoint_u = True; sp.order_u = 4; R = r if isinstance(r, (list, tuple)) else [r] * len(pts)
    for q, p, x in zip(sp.points, pts, R): q.co = (*V(p), 1); q.radius = x
    if m: c.materials.append(m)
    return link(bpy.data.objects.new(name, c))


# ---------------------------------------------------------------- see-through skin
class Window:
    """Makes skin and clothes of a person see-through in egg-shaped zones that travel with a bone. The far side of the body shows as
    dark tissue. zones = [(bone, centre in standing body space, (rx, ry, rz))]. s.o is an empty at the first centre: parent organs to it.
    skip = the first zones only carry organs and cut nothing. ghost = 0..1: no opening, the whole skin turns to glass and keeps this much of itself."""
    def __init__(s, P, zones, rim=(.55, .8, 1.), glow=.5, skip=0, ghost=0.):
        s.P, s.emp, s.ghost = P, [], ghost; sc = P.rig.scale.x
        for bone, c, r in zones:
            B = P.rig.data.bones[bone]
            e = link(bpy.data.objects.new('window', None)); e.parent = P.rig; e.parent_type = 'BONE'; e.parent_bone = bone
            M = (B.matrix_local @ Matrix.Translation((0, B.length, 0))).inverted() @ Matrix.Translation(V(c) / sc) @ Matrix.Scale(1 / sc, 4); e.matrix_basis = M;   # children of a bone sit at its tail
            s.emp.append((e, r))
        s.o = s.emp[0][0]; s.emp = s.emp[skip:]; done = set()
        for o in P.parts:
            if o.type != 'MESH' or not (o is P.body or re.search('tank|shirt|gown', o.name)): continue
            for sl in o.material_slots:
                m = sl.material
                if m and m.name not in done and principled(m): done.add(m.name); s._cut(m, rim, glow)
    def _cut(s, m, rim, glow):
        g = G(m.node_tree); out = next(n for n in m.node_tree.nodes if n.type == 'OUTPUT_MATERIAL' and n.is_active_output); src = out.inputs['Surface'].links[0].from_socket; k = None
        if s.ghost:
            ln = g.n('ShaderNodeLayerWeight'); ln.inputs[0].default_value = .5; skin, mx = g.n('ShaderNodeMixShader'), g.n('ShaderNodeMixShader'); em = g.n('ShaderNodeEmission'); em.inputs[0].default_value = (*rim, 1); em.inputs[1].default_value = glow; skin.inputs[0].default_value = s.ghost
            g.put(skin.inputs[1], g.n('ShaderNodeBsdfTransparent').outputs[0]); g.put(skin.inputs[2], src); g.put(mx.inputs[0], g.math('MULTIPLY', g.math('POWER', ln.outputs['Facing'], 2.4), .9)); g.put(mx.inputs[1], skin.outputs[0]); g.put(mx.inputs[2], em.outputs[0]); g.put(out.inputs['Surface'], mx.outputs[0]); return
        for e, r in s.emp:
            c = g.n('ShaderNodeTexCoord', object=e).outputs['Object']; d = g.vmath('LENGTH', g.vmath('DIVIDE', c, tuple(r))); n = g.noise(c, 14, 3).outputs[0]; q = g.math('SUBTRACT', 1, g.smooth(g.math('ADD', d, g.math('MULTIPLY', g.math('SUBTRACT', n, .5), .10)), .90, 1.0)); k = q if k is None else g.math('MAXIMUM', k, q)
        s.k = k; ln = g.n('ShaderNodeLayerWeight'); ln.inputs[0].default_value = .35; film = g.n('ShaderNodeMixShader'); tr = g.n('ShaderNodeBsdfTransparent'); em = g.n('ShaderNodeEmission'); em.inputs[0].default_value = (*rim, 1); em.inputs[1].default_value = glow
        edge = g.math('MULTIPLY', g.math('MULTIPLY', k, g.math('SUBTRACT', 1, k)), 2.2); g.put(film.inputs[0], g.math('ADD', g.math('MULTIPLY', g.math('POWER', ln.outputs['Facing'], 3.), .5), edge, clamp=True)); g.put(film.inputs[1], tr.outputs[0]); g.put(film.inputs[2], em.outputs[0])
        back = g.n('ShaderNodeBsdfPrincipled'); back.inputs['Base Color'].default_value = (.22, .028, .022, 1); back.inputs['Roughness'].default_value = .45; geo = g.n('ShaderNodeNewGeometry')
        body = g.n('ShaderNodeMixShader'); g.put(body.inputs[0], g.math('MULTIPLY', geo.outputs['Backfacing'], g.n('ShaderNodeLightPath').outputs['Is Camera Ray']))   # only the eye sees the far wall: light must be able to get in from everywhere
        g.put(body.inputs[1], film.outputs[0]); g.put(body.inputs[2], back.outputs[0])
        mx = g.n('ShaderNodeMixShader'); g.put(mx.inputs[0], k); g.put(mx.inputs[1], src); g.put(mx.inputs[2], body.outputs[0]); g.put(out.inputs['Surface'], mx.outputs[0])
    def hold(s, *obs):
        """Fasten organs (built around the heart's own origin) to the window's centre."""
        for o in obs: o.parent = s.o; o.matrix_parent_inverse = Matrix()


# ---------------------------------------------------------------- blood
def red_cell(name='rbc', r=1.):
    """One red blood cell: a round disc with a dent in both sides."""
    R, S = 40, 14; v, f = [(0, 0, .115 * r)], []
    prof = [(x, .5 * math.sqrt(max(1 - x * x, 0)) * (.207 + 2.003 * x * x - 1.123 * x ** 4) * 1.12) for x in [math.sin(math.pi / 2 * (i + 1) / S) for i in range(S)]]; ring = [(x, z) for x, z in prof] + [(x, -z) for x, z in prof[-2::-1]]
    for x, z in ring: v += [(x * r * math.cos(2 * math.pi * j / R), x * r * math.sin(2 * math.pi * j / R), z * r) for j in range(R)]
    v.append((0, 0, -.115 * r)); n = len(ring)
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
def cell_net(seed=4, n=26, spread=(1.5, .55, 1.9), size=.27, voxel=.028):
    """A cluster of spindle-shaped cells joined by thin arms, fused into one soft skin. Returns (skin, nuclei, centres)."""
    r = random.Random(seed); C = [V((0, 0, 0))]; v, f = [], []
    for _ in range(4000):
        p = V([r.uniform(-a, a) for a in spread])
        if all(((p - q) * 1).length > size * 2.7 for q in C): C.append(p)
        if len(C) >= n: break
    def hose(line, rad, k=14):
        i0 = len(v)
        for i, p in enumerate(line):
            d = (line[min(i + 1, len(line) - 1)] - line[max(i - 1, 0)]).normalized(); x = d.orthogonal().normalized(); y = d.cross(x); v.extend(p + (x * math.cos(6.283 * j / k) + y * math.sin(6.283 * j / k)) * rad(i / (len(line) - 1)) for j in range(k))
        f.extend((i0 + i * k + j, i0 + i * k + (j + 1) % k, i0 + (i + 1) * k + (j + 1) % k, i0 + (i + 1) * k + j) for i in range(len(line) - 1) for j in range(k)); f.append(tuple(range(i0, i0 + k))[::-1]); f.append(tuple(range(i0 + (len(line) - 1) * k, i0 + len(line) * k)))
    bend = lambda c, i, t: V((noise.noise(c * 3 + V((t * 1.7, 0, i))), noise.noise(c * 3 + V((0, t * 1.7, i))), noise.noise(c * 3 + V((i, 0, t * 1.7)))))
    for i, c in enumerate(C):
        near = sorted((q for q in C if q is not c), key=lambda q: (q - c).length)[:4]; d = (near[0] - c).normalized(); W = size * r.uniform(.46, .60); L = size * r.uniform(1.35, 1.7)
        hose([c + d * L * (2 * k / 20 - 1) + bend(c, i, k / 9) * .05 for k in range(21)], lambda u, W=W: W * max(1 - (2 * u - 1) ** 2, 0) ** .7 * (1 + .10 * math.sin(u * 9 + i)) + .022)   # the body of the cell
        for q in near:
            if (q - c).length < size * 6: hose([c.lerp(q, k / 24) + bend(c, i, k / 12) * .30 * math.sin(k / 24 * math.pi) for k in range(25)], lambda u: size * (.135 + .24 * abs(2 * u - 1) ** 4))
    o = mesh('cells', v, f); m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; q = o.modifiers.new('s', 'SMOOTH'); q.iterations = 9; q.factor = .5; me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); o = link(bpy.data.objects.new('cells', me)); me.materials.clear(); me.shade_smooth(); nu = []
    for i, c in enumerate(C): bpy.ops.mesh.primitive_uv_sphere_add(radius=size * .24, location=c, segments=24, ring_count=14); s = bpy.context.object; s.scale = 1, 1, 1.35; s.rotation_euler = i, i * 2, 0; s.data.shade_smooth(); s.data.materials.clear(); nu.append(s)
    return o, nu, C


def firing(name, base=(.75, .23, .13), hot=(1, .72, .22), centre=(0, 0, 0)):
    """Cell skin that lets light through and lights up in a wave. Returns (material, key(f, front, strength)): front = how far the wave got."""
    m = wet(name, base, .45, .6, .22, .5, 14, .35); p = principled(m); p.inputs['Subsurface Scale'].default_value = .12; g = G(m.node_tree); pos = g.n('ShaderNodeNewGeometry').outputs['Position']; d = g.vmath('DISTANCE', pos, tuple(centre)); fr = g.n('ShaderNodeValue').outputs[0]; st = g.n('ShaderNodeValue').outputs[0]
    x = g.math('SUBTRACT', fr, d); w = g.math('MULTIPLY', g.smooth(x, 0, .25), g.math('SUBTRACT', 1, g.smooth(x, .3, 1.7))); web = g.noise(pos, 7, 4).outputs[0]; g.put(p.inputs['Emission Color'], (*hot, 1)); g.put(p.inputs['Emission Strength'], g.math('MULTIPLY', st, g.math('MULTIPLY', w, g.math('MULTIPLY_ADD', web, 1.2, .3))))
    lw = g.n('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .4; g.put(p.inputs['Alpha'], g.math('MULTIPLY_ADD', lw.outputs['Facing'], .5, .55))
    def k(f, front, s=3.):
        for q, v in ((fr, front), (st, s)): q.default_value = v; q.keyframe_insert('default_value', frame=f)
    return m, k
