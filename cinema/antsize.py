"""What If You Were Shrunk to the Size of an Ant? One function per shot. The person keeps the normal size (1.75 units = 5 mm) and the world is
built 350 times larger, so skin, cloth and captured movement stay as good as in the other videos: 1 mm = .35 units, K units = 1 metre.
Table shots: the table top is z = 0, the person stands near (0, 0). Water is always clear, never blue."""
from lib import *
import fx, world, body
from heart import lamp, at_cam, done

K = 350.
RED, YEL, WHT = (.85, .015, .008), (1, .52, .004), (1, 1, 1)
SHOTS = [
    # name, first and end frame in the video (30 fps); cuts sit just before the line they belong to
    ('a1', 0, 68), ('a2a', 68, 106), ('a2b', 106, 151), ('a3', 151, 236), ('a4', 236, 322), ('a5', 322, 423), ('a6', 423, 493),
    ('a7', 493, 566), ('a8', 566, 649), ('a9', 649, 725), ('a10', 725, 814), ('a11', 814, 877), ('a12', 877, 1003)]


# ---------------------------------------------------------------- the giant kitchen
def scan_wood(name='table', big=95., fine=15., tint=(1, 1, 1), tex='wood_table_001', rough=.75):
    """Table wood that holds up at 1 mm: the scan at its true size, plus grain, pores and scratches from a second scan laid very small."""
    keep = {}
    def extra(g, pos, c, r):
        x = g.n('ShaderNodeTexImage', image=lib_img('fine_grained_wood'), projection='BOX', projection_blend=.25); g.put(x.inputs[0], g.vmath('SCALE', pos, scale=1 / fine)); b = g.n('ShaderNodeRGBToBW'); g.put(b.inputs[0], x.outputs[0])
        fib = g.noise(g.vmath('MULTIPLY', pos, (.5, 7, 7)), 1, 6, .65).outputs[0]; k = g.math('ADD', g.math('MULTIPLY', b.outputs[0], .55), g.math('MULTIPLY', fib, .45)); keep['h'] = k
        return g.vmath('SCALE', c, scale=g.math('ADD', .45, g.math('MULTIPLY', k, 1.25))), g.math('ADD', g.math('MULTIPLY', r, .10), g.math('ADD', .42, g.math('MULTIPLY', g.math('SUBTRACT', fib, .5), .5)), clamp=True)
    m = ground(name, tex, big, tint, .10, .012, rough, extra=extra); [setattr(x, 'interpolation', 'Cubic') for x in m.node_tree.nodes if x.type == 'TEX_IMAGE']; g = G(m.node_tree); p = principled(m); old = p.inputs['Normal'].links; g.put(p.inputs['Normal'], g.bump(keep['h'], .55, .05, old[0].from_socket if old else None)); return m


def lib_img(tex, k='diff'):
    import lib
    f = f'{A}/tex/{tex}/{k}.jpg'; return lib._img(f) if os.path.exists(f) else None


def table(edge=-75., deep=280., wide=490., legs=True, tint=(1.35, 1.45, 1.42)):
    """A 1.4 x 0.8 m kitchen table, top at z = 0, front edge along X at y = edge."""
    m = scan_wood(tint=tint); o = boxes('table', [((0, edge + deep / 2, -5), (wide, deep, 10))], m, 1.6); o.modifiers['b'].segments = 6
    if legs: boxes('legs', [((sx * (wide / 2 - 16), edge + (16 if sy < 0 else deep - 16), -132), (19, 19, 244)) for sx in (-1, 1) for sy in (-1, 1)], m, 1.2)
    return m


def free(px=0., py=0., rad=1.05, w=1.0):
    """Keep the floor clean around a person and between that person and the camera."""
    return lambda x, y: math.hypot(x - px, y - py) < rad or (abs(x - px) < w + .1 * abs(y - py) and y < py)


def crumbs(seed=1, n=300, R=16., clear=None, z=0., big=.34):
    """Grains of sugar and bread crumbs: the size of fists here."""
    r = random.Random(seed); objs = []
    sg = mat('sugar', (.95, .95, .93), .18, 0, 0, Transmission_Weight=.55, IOR=1.5); br = mat('crumb', (.52, .30, .13), .85, Subsurface_Weight=.15); g = G(br.node_tree); g.put(principled(br).inputs['Normal'], g.bump(g.noise(g.n('ShaderNodeTexCoord').outputs['Object'], 5, 5, .7).outputs[0], 1, .12))
    for i in range(3): o = boxes(f'sugar{i}', [((0, 0, .42), (1, .9 + .2 * i, .85))], sg, .07); o.rotation_euler = .12 * i, .1, 0; o.hide_render = True; objs.append(o)
    for i in range(4):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=.55); o = bpy.context.object; o.data.materials.append(br); o.data.shade_smooth(); o.hide_render = True; objs.append(o)
        for v in o.data.vertices: v.co *= .75 + .55 * noise.noise(v.co * 2.1 + V((i * 9, 0, 0))) + .30 * noise.noise(v.co * 6 + V((0, i * 9, 0))); v.co.z = v.co.z * .8 + .32
    P = []
    while len(P) < n:
        a, d = r.uniform(0, 6.283), R * r.random() ** .8; x, y = d * math.cos(a), d * math.sin(a)
        if clear and clear(x, y): continue
        P.append((x, y, z, r.uniform(0, 6.283), *((r.uniform(.05, .13), r.randrange(3)) if r.random() < .35 else (r.uniform(.06, .15) if r.random() < .7 else r.uniform(.15, big), r.randrange(3, 7)))))
    return scatter(f'crumbs{seed}', objs, P)


def lathe(name, prof, m, n=128, at=(0, 0, 0)):
    v = [(r * math.cos(6.28319 * k / n) + at[0], r * math.sin(6.28319 * k / n) + at[1], z + at[2]) for r, z in prof for k in range(n)]
    return mesh(name, v, [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(len(prof) - 1) for k in range(n)], m, True)


def pipe(name, pts, r, m, n=14):
    """A smooth tube through points; r = one radius or one for each point."""
    v, q, up = [], [V(p) for p in pts], V((.13, .21, 1)).normalized()
    for i, p in enumerate(q):
        t = (q[min(i + 1, len(q) - 1)] - q[max(i - 1, 0)]).normalized(); a = t.cross(up).normalized(); b = t.cross(a); w = r[i] if isinstance(r, (list, tuple)) else r; v += [p + (a * math.cos(6.28319 * k / n) + b * math.sin(6.28319 * k / n)) * w for k in range(n)]
    return mesh(name, v, [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(len(q) - 1) for k in range(n)], m, True)


def glaze(name, color):
    """Glazed ceramic: thin specks and an uneven coat, so a close view is not plastic."""
    m = mat(name, color, .22, 0, .6, Coat_Roughness=.05); g = G(m.node_tree); p = principled(m); c = g.n('ShaderNodeTexCoord').outputs['Object']; n = g.noise(c, 1.1, 6, .65).outputs[0]
    g.put(p.inputs['Base Color'], g.mix(g.smooth(n, .60, .72), g.mix(g.noise(c, .08, 3).outputs[0], (*[x * .75 for x in color], 1), (*[min(x * 1.25, 1) for x in color], 1)), (*[x * .35 for x in color], 1))); g.put(p.inputs['Normal'], g.bump(g.noise(c, .35, 4).outputs[0], .5, .06)); return m


def mug(at=(0, 0, 0), turn=0., color=(.05, .22, .30)):
    """A coffee mug, 82 mm wide and 95 mm high: a tower."""
    m = glaze('mug', color); R, H = 14.3, 33.; e = [(12.0, .0), (12.4, .25), (13.2, .9), (13.9, 2.2), (R, 4.5), (R, H - .7), (R - .15, H - .2), (R - .6, H), (R - 1.05, H - .2), (R - 1.2, H - .7), (R - 1.2, 3.)]
    a = lathe('mug', e, m, 160, at); T = [(R - .6 + 9.5 * math.sin(math.pi * i / 24) ** .75, 0, H * .20 + H * .60 * i / 24) for i in range(25)]; c, s = math.cos(turn), math.sin(turn)
    pipe('handle', [(x * c + at[0], x * s + at[1], z + at[2]) for x, _, z in T], 1.9, m, 24); mesh('coffee', [((R - 1.1) * math.cos(6.283 * k / 64) + at[0], (R - 1.1) * math.sin(6.283 * k / 64) + at[1], H - 4 + at[2]) for k in range(64)], [tuple(range(64))], mat('coffee', (.03, .012, .005), .08)); return a


def big(name, at, turn=0., k=K, pat='.'):
    """A library object at its true size next to a 5 mm person."""
    out = []; M = Matrix.Translation(at) @ Matrix.Rotation(turn, 4, 'Z') @ Matrix.Scale(k, 4)
    for o in ph(name, pat):
        if re.search(r'LOD[1-9]', o.name) or o.type != 'MESH': continue
        link(o); W = o.matrix_basis.copy(); o.parent = None; o.matrix_world = M @ W; out.append(o)
    return out


def tiles(z=0., edge=1.35, width=1.05):
    """Porcelain floor tiles with sandy grout: the gap between two tiles is a ditch here."""
    m = mat('porcelain', (.62, .55, .46), .34, 0, .25, Coat_Roughness=.12); g = G(m.node_tree); p = principled(m); c = g.n('ShaderNodeNewGeometry').outputs['Position']; vo = g.n('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 2.6; g.put(vo.inputs[0], c); sp = g.n('ShaderNodeSeparateColor'); g.put(sp.inputs[0], vo.outputs['Color'])
    col = g.mix(g.noise(c, .06, 5, .6).outputs[0], (.24, .22, .20, 1), (.42, .39, .35, 1)); col = g.mix(g.math('MULTIPLY', g.smooth(sp.outputs[0], .72, .80), g.math('SUBTRACT', 1, g.smooth(vo.outputs['Distance'], .15, .32))), col, (.16, .12, .09, 1)); n = g.noise(c, 3.2, 6, .7).outputs[0]
    g.put(p.inputs['Base Color'], g.vmath('SCALE', col, scale=g.math('ADD', .78, g.math('MULTIPLY', n, .4)))); g.put(p.inputs['Roughness'], g.math('ADD', .14, g.math('MULTIPLY', g.noise(c, .9, 5, .65).outputs[0], .42))); g.put(p.inputs['Normal'], g.bump(n, .35, .02))
    S = 105.; B = [((edge + width / 2 * sx + S / 2 * sx + (S + width) * i * sx, (S + width) * j + 11, z - 1.), (S, S, 2.)) for sx in (-1, 1) for i in range(3) for j in range(-3, 4)]; o = boxes('tiles', B, m, .35); o.modifiers['b'].segments = 5
    gr = mat('grout', (.33, .29, .25), .95); g = G(gr.node_tree); c = g.n('ShaderNodeNewGeometry').outputs['Position']; h = g.noise(c, 6, 6, .75).outputs[0]; g.put(principled(gr).inputs['Base Color'], g.mix(h, (.16, .13, .11, 1), (.50, .45, .39, 1))); g.put(principled(gr).inputs['Normal'], g.bump(h, 1, .10))
    return terrain('grout', edge - 1, edge + width + 1, -160, 160, 24, 1500, lambda x, y: z - .38 + .10 * noise.noise(V((x * 2.2, y * 2.2, 0))) + .05 * noise.noise(V((x * 7, y * 7, 3))), gr), quads('under', [(-900, 900, -900, 900)], z - 1.2, gr)


def light(az=-50, elev=38, sun=3.2, strength=.85, warm=(1, .96, .90)):
    """Daylight kitchen: the room picture is warm lamp light, so most of its orange is taken out."""
    o = sky('lythwood_lounge', az=az, strength=strength, sun=sun, warm=warm, elev=elev); nt = bpy.context.scene.world.node_tree; g = G(nt); b = nt.nodes['Background'].inputs[0]; h = g.n('ShaderNodeHueSaturation'); g.put(h.inputs['Color'], b.links[0].from_socket); h.inputs['Saturation'].default_value = .62; lp = g.n('ShaderNodeLightPath'); seen = g.math('MAXIMUM', lp.outputs['Is Camera Ray'], lp.outputs['Is Transmission Ray'])
    g.put(b, g.vmath('SCALE', g.mix(1, h.outputs[0], (.95, .99, 1.06, 1), 'MULTIPLY'), scale=g.math('SUBTRACT', 1, g.math('MULTIPLY', seen, .45)))); return o   # the room itself a little darker than its light, so walls are not burnt out


# ---------------------------------------------------------------- the person
def isles(o):
    """A number for each loose piece of a mesh, one per vertex."""
    p = np.arange(len(o.data.vertices)); e = np.empty(len(o.data.edges) * 2, np.int32); o.data.edges.foreach_get('vertices', e); e = e.reshape(-1, 2)
    while True:
        q = p.copy(); m = np.minimum(p[e[:, 0]], p[e[:, 1]]); np.minimum.at(q, e[:, 0], m); np.minimum.at(q, e[:, 1], m); q = q[q]
        if (q == p).all(): return p
        p = q


def small(name='max2', **face):
    P = Person(name); o = P.part('shoe'); z = coords(o) @ np.array(o.matrix_world)[2, :3] + o.matrix_world[2][3]; cut = np.nonzero(z > .135)[0]   # the socks of the shoe model came through the jeans: cut them off above the hem
    o.vertex_groups.new(name='sock').add([int(i) for i in cut], 1, 'REPLACE'); m = o.modifiers.new('sock', 'MASK'); m.vertex_group = 'sock'; m.invert_vertex_group = True; P.sock = z > .135; print('SOCKS', len(cut), 'of', len(z), 'shoe top', round(float(z.max()), 2), flush=True); P.fast(True); P.face(**{**dict(eyeWideLeft=.45, eyeWideRight=.45, browInnerUp=.5, browOuterUpLeft=.3, browOuterUpRight=.3), **face}); return P


def stage(P, at=(0, 0, 0), yaw=0., flip=False):
    """Put the captured action somewhere: every key of the person is then relative to this place."""
    e = link(bpy.data.objects.new('stage', None)); e.location = at; e.rotation_euler = 0, math.pi if flip else 0, yaw; P.rig.parent = e; P.stage = e; bpy.context.view_layer.update(); return e


def plant(P, k, t, n=14, **kw):
    """Measure the lowest shoe point over n moments of the action and let the body follow that line, so the soles stay on the ground (some
    captures were made on a floor that is not level). t(f) = capture time at frame f; a, b = first and last frame with ground contact."""
    kw.setdefault('travel', True); P.lift = 0; P.floor = lambda f: 0; o = P.part('shoe|sneaker'); o.hide_viewport = False; lo = []; inv = P.stage.matrix_world.inverted() if P.rig.parent else Matrix(); a, b = kw.pop('a', 1), kw.pop('b', 60); F = np.linspace(a, b, n)
    for f in F: P.pose(1, k, t(f), **{q: (v(f) if callable(v) else v) for q, v in kw.items()}); bpy.context.scene.frame_set(1); d = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); m = d.to_mesh(); q = np.empty(len(m.vertices) * 3, np.float32); m.vertices.foreach_get('co', q); q = q.reshape(-1, 3); M = np.array(inv @ d.matrix_world); lo.append(float((q @ M[2, :3] + M[2, 3]).min())); d.to_mesh_clear()
    lo = np.array(lo); ok = np.ones(n, bool)
    for _ in range(4): c = np.polyfit(F[ok], lo[ok], 1); ok = lo < np.polyval(c, F) + .012
    P.floor = lambda f: -float(np.polyval(c, min(max(f, a), b))); o.hide_viewport = True; P.rig.animation_data_clear(); print('PLANT', k.name, 'left over', np.round(lo - np.polyval(c, F), 3).tolist(), flush=True)
    for q in P.rig.pose.bones: q.rotation_quaternion = 1, 0, 0, 0


def act(P, k, t, n, stand=True, **kw):
    """Play a capture: t(f) = capture time in seconds. stand: put each sole flat on the ground. Returns hands and head in every frame (world)."""
    kw.setdefault('travel', True); z = kw.pop('z', lambda f: 0)
    for f in range(0, n + 2): P.pose(f, k, t(f), z=z(f) + P.floor(f), **{a: (b(f) if callable(b) else b) for a, b in kw.items()})
    if stand: feet(P, n)
    return follow(P, n)


def feet(P, n):
    """The captures leave one shoe in the air or bend its toe up. Every resting foot gets its sole flat at z = 0 of the stage: the leg is solved
    again from hip and ankle, and where a leg is too short the whole body comes down a little. A foot that is really lifted keeps its movement."""
    s = bpy.context.scene; B = P.rig.data.bones; pb = P.rig.pose.bones; sc = P.rig.scale.x; o = P.part('shoe|sneaker'); q = coords(o) @ np.array(o.matrix_local)[:3, :3].T + np.array(o.matrix_local)[:3, 3]; F = range(0, n + 2)
    ank = {sd: (B[f'foot.{sd}'].head_local.z - float(q[(q[:, 0] > 0) == (B[f'foot.{sd}'].head_local.x > 0)][:, 2].min())) * sc for sd in 'LR'}; rec = []; toes = [b for b in B.keys() if re.match(r'toe', b)]
    for f in F: s.frame_set(f); rec.append((P.rig.location.copy(), {b: pb[b].matrix.copy() for sd in 'LR' for b in (f'upperleg01.{sd}', f'upperleg02.{sd}', f'lowerleg01.{sd}', f'lowerleg02.{sd}', f'foot.{sd}')} | {f'hip.{sd}': pb[f'upperleg01.{sd}'].parent.matrix.copy() for sd in 'LR'}, {b: pb[b].rotation_quaternion.copy() for b in toes}))
    bl = lambda a, w: np.convolve(np.pad(a, len(w) // 2, 'edge'), w / w.sum(), 'valid'); ga = np.exp(-np.linspace(-2, 2, 9) ** 2); W, Z, need = {}, {}, np.zeros(n + 2)
    for sd in 'LR':
        z = np.array([(l + m[f'foot.{sd}'].translation * sc).z for l, m, _ in rec]); base = np.percentile(z, 15); W[sd] = bl(np.array([1 - ease(x - base, .03, .10) for x in z]), ga); Z[sd] = W[sd] * ank[sd] + (1 - W[sd]) * np.maximum(z - base + ank[sd], ank[sd])
        for f, (l, m, _) in enumerate(rec): h, k, a = (m[f'{b}.{sd}'].translation * sc for b in ('upperleg01', 'lowerleg01', 'foot')); reach = .992 * ((k - h).length + (a - k).length); d = math.hypot(a.x - h.x, a.y - h.y); need[f] = max(need[f], (l + h).z - Z[sd][f] - math.sqrt(max(reach * reach - d * d, 0)))
    wide = np.pad(need, 4, 'edge'); drop = bl(np.array([wide[i:i + 9].max() for i in range(n + 2)]), ga); last = {}
    def put(b, f, q):
        if b in last and last[b].dot(q) < 0: q.negate()
        last[b] = q.copy(); pb[b].rotation_mode = 'QUATERNION'; pb[b].rotation_quaternion = q; pb[b].keyframe_insert('rotation_quaternion', frame=f)
    for f, (l, m, tq) in enumerate(rec):
        l = l - V((0, 0, drop[f])); P.rig.location = l; P.rig.keyframe_insert('location', frame=f)
        for sd in 'LR':
            w = W[sd][f]; H, K, A_ = (m[f'{b}.{sd}'].translation for b in ('upperleg01', 'lowerleg01', 'foot')); T = V((A_.x, A_.y, (Z[sd][f] - l.z) / sc)); a, b = (K - H).length, (A_ - K).length; v = T - H; d = min(v.length, .9985 * (a + b)); u = v.normalized(); T = H + u * d
            pole = (K - H) - u * (K - H).dot(u); pole = (pole if pole.length > 1e-3 else V((0, -1, 0)) - u * -u.y).normalized(); x = (a * a - b * b + d * d) / (2 * d); K2 = H + u * x + pole * math.sqrt(max(a * a - x * x, 0)); r3 = lambda b_: m[b_].to_3x3().normalized()
            up_, lo_ = (K - H).rotation_difference(K2 - H).to_matrix(), (A_ - K).rotation_difference(T - K2).to_matrix(); foot = r3(f'foot.{sd}'); R0 = P.rest[f'foot.{sd}']; h = (foot @ R0.transposed()) @ V((0, -1, 0)); flat = Matrix.Rotation(math.atan2(h.x, -h.y), 3, 'Z') @ R0; foot = foot.to_quaternion().slerp(flat.to_quaternion(), w).to_matrix()
            for b_, par, wp, wn in ((f'upperleg01.{sd}', None, r3(f'hip.{sd}'), up_ @ r3(f'upperleg01.{sd}')), (f'lowerleg01.{sd}', 1, up_ @ r3(f'upperleg02.{sd}'), lo_ @ r3(f'lowerleg01.{sd}')), (f'foot.{sd}', 1, lo_ @ r3(f'lowerleg02.{sd}'), foot)): put(b_, f, ((wp @ (P.rest[B[b_].parent.name].transposed() @ P.rest[b_])).transposed() @ wn).to_quaternion())
            for t_ in toes:
                if t_.endswith(sd): put(t_, f, tq[t_].slerp(Quaternion(), w))
    o.hide_viewport = False; inv = P.stage.matrix_world.inverted() if P.rig.parent else Matrix(); out = []
    side = (coords(o)[:, 0] > 0)[~P.sock]
    for f in np.linspace(1, n, 7).astype(int): s.frame_set(int(f)); e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = e.to_mesh(); q = np.array([v.co for v in me.vertices]); M = np.array(inv @ e.matrix_world); zz = q @ M[2, :3] + M[2, 3]; out.append((int(f), *(round(float(zz[side == g_].min()), 3) for g_ in (True, False)))); e.to_mesh_clear()
    o.hide_viewport = True; print('FEET ankle', {a: round(b, 3) for a, b in ank.items()}, 'body down', drop.min().round(3), drop.max().round(3), 'soles left/right', out, flush=True)


def follow(P, n, bones=('finger3-1.L', 'finger3-1.R', 'head')):
    s = bpy.context.scene; out = []
    for f in range(0, n + 2): s.frame_set(f); M = P.rig.matrix_world; out.append([M @ P.rig.pose.bones[b].head for b in bones])
    return out


def play(k, t0, t1, n): return lambda f: t0 + (min(t1, k.dur) - t0) * f / n


# ---------------------------------------------------------------- insects
def ant(at, turn, n, size=.36, seed=0):
    """A real scanned ant standing on its six feet. Only the feelers and the body move a little: no walking."""
    o = join(glb('ant_a'), 'ant'); c = coords(o); lo, hi = c.min(0), c.max(0); o.data.transform(Matrix.Scale(size, 4) @ Matrix.Translation((-(lo[0] + hi[0]) / 2, 0, -lo[2]))); c = coords(o) / size; o.shape_key_add(name='Basis')
    w = np.clip((-c[:, 1] - 2.0) / 2.6, 0, 1) ** 1.3 * (c[:, 2] > 1.95); piv = np.array((0, -1.9, 2.55)); d = (c - piv) * w[:, None]; body_ = np.clip((c[:, 2] - .7) / 1.4, 0, 1)
    for nm, sel, ax in (('up_l', c[:, 0] < 0, (0, 0, 1)), ('up_r', c[:, 0] >= 0, (0, 0, 1)), ('side', c[:, 0] < 99, (1, 0, 0))):
        k = o.shape_key_add(name=nm); r = np.hypot(d[:, 1], d[:, 2]) * sel; q = (c + np.outer(r, ax) * .55) * size; k.data.foreach_set('co', q.astype(np.float32).ravel()); k.slider_min = -1
    k = o.shape_key_add(name='sway'); k.data.foreach_set('co', ((c + np.outer(body_, (.10, -.16, -.05))) * size).astype(np.float32).ravel()); k.slider_min = -1; K_ = o.data.shape_keys.key_blocks
    for f in range(0, n + 2):
        t = f / FPS + seed
        for nm, v in (('up_l', .55 * math.sin(t * 9.1) + .25 * math.sin(t * 17)), ('up_r', .55 * math.sin(t * 8.3 + 1.7) + .25 * math.sin(t * 15 + 1)), ('side', .5 * math.sin(t * 5.7)), ('sway', math.sin(t * 2.6))): K_[nm].value = v; K_[nm].keyframe_insert('value', frame=f)
    o.location = at; o.rotation_euler = 0, 0, turn; return o


def butterfly(n, size=.054, tilt=-28.):
    """A scanned lime butterfly, head towards -X, standing on z = 0 at x = 0; returns it and the place of its mouth."""
    o = join(glb('fly_a'), 'fly'); c = coords(o); I = isles(o); i = I[np.nonzero((c[:, 0] < -61) & (abs(c[:, 1]) < 1.5) & (c[:, 2] > -8) & (c[:, 2] < 1))[0][0]]; import bmesh; b = bmesh.new(); b.from_mesh(o.data); b.verts.ensure_lookup_table(); own = np.nonzero(I == i)[0]; assert len(own) < 120, len(own); bmesh.ops.delete(b, geom=[b.verts[int(j)] for j in own], context='VERTS'); b.to_mesh(o.data); b.free(); c = coords(o)   # its own rolled mouthpart goes: the straw takes its place
    H = V((-56., 0, -3.)); R = Matrix.Rotation(math.radians(tilt), 4, 'Y'); o.data.transform(Matrix.Scale(size, 4) @ R @ Matrix.Translation(-H)); q = coords(o); z = float(np.percentile(q[:, 2], .4)); o.data.transform(Matrix.Translation((0, 0, -z))); q = coords(o)
    w = np.clip((np.abs(c[:, 1]) - 3) / 6, 0, 1) * (c[:, 0] > -42); o.shape_key_add(name='Basis'); hinge = V((0, 0, -z)); ax = (R.to_3x3() @ V((1, 0, .1))).normalized(); out = q.copy()
    for s_ in (-1, 1):
        i = np.nonzero(w * (np.sign(c[:, 1]) == s_))[0]; M = np.array(Matrix.Rotation(math.radians(24 * s_), 3, ax)); p = q[i] - np.array(hinge); out[i] = q[i] + (p @ M.T - p) * w[i][:, None]
    k = o.shape_key_add(name='open'); k.data.foreach_set('co', out.astype(np.float32).ravel()); k.slider_min = -1
    for f in range(0, n + 2): k.value = .45 * math.sin(f / FPS * 3.1) + .12 * math.sin(f / FPS * 7); k.keyframe_insert('value', frame=f)
    print('FLY', q.min(0).round(2), q.max(0).round(2), 'mouth', tuple(round(x, 2) for x in hinge), flush=True); return o, hinge + (R @ (V((-59.6, 0, -.6)) - H)) * size


# ---------------------------------------------------------------- water
def water(name='water', rough=0., tint=(1, 1, 1)):
    """Clear water: real refraction, and light passes through to the ground instead of a black shadow."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; g = G(nt); p = principled(m); p.inputs['Base Color'].default_value = (*tint, 1); p.inputs['Roughness'].default_value = rough; p.inputs['Transmission Weight'].default_value = 1; p.inputs['IOR'].default_value = 1.333
    o = next(x for x in nt.nodes if x.type == 'OUTPUT_MATERIAL'); tr = g.n('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = .86, .88, .90, 1; mx = g.n('ShaderNodeMixShader'); g.put(mx.inputs[0], g.n('ShaderNodeLightPath').outputs['Is Shadow Ray']); g.put(mx.inputs[1], p.outputs[0]); g.put(mx.inputs[2], tr.outputs[0]); g.put(o.inputs[0], mx.outputs[0])
    c = bpy.context.scene.cycles; c.max_bounces = 10; c.transmission_bounces = 9; c.glossy_bounces = 4; return m


def ball(name, m, sub=6):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1); o = bpy.context.object; o.name = name; o.data.materials.append(m); o.data.shade_smooth(); return o


def seq(o, fn, n):
    """A shape for every frame: fn(f, unit points) gives the points. Neighbouring shapes are blended, so motion blur works."""
    c = coords(o); o.shape_key_add(name='Basis')
    for f in range(0, n + 2):
        k = o.shape_key_add(name=f'f{f}'); k.data.foreach_set('co', fn(f, c).astype(np.float32).ravel())
        for g_, v in ((f - 1, 0), (f, 1), (f + 1, 0)): k.value = v; k.keyframe_insert('value', frame=g_)


def sitting(c, r, b, wob=0., t=0., flat=.62):
    """Unit sphere -> a drop that sits on the table: b = height against width, the foot spreads a little."""
    a = b ** -.5; z = c[:, 2]; q = np.stack([c[:, 0] * a, c[:, 1] * a, z * b], 1) * r; foot = np.clip(-z - .35, 0, 1); q[:, :2] *= (1 + .16 * foot)[:, None]
    q *= (1 + wob * (np.sin(3 * c[:, 0] + t * 11) * np.sin(2.6 * c[:, 1] + t * 8.3) + .6 * np.sin(4 * z + t * 13)))[:, None]; q[:, 2] += r * b * flat; return q


class Blobs:
    """Water that melts together: balls of one metaball family. Key place and visible radius of each per frame."""
    def __init__(s, m, count, res=.045):
        s.O = []
        for i in range(count):
            d = bpy.data.metaballs.new('melt'); d.resolution = .2; d.render_resolution = res; d.threshold = .6; e = d.elements.new(); e.radius = 1 / .575; e.stiffness = 2; d.materials.append(m); s.O.append(link(bpy.data.objects.new('melt' if i == 0 else f'melt.{i:03d}', d))); s.O[-1].cycles.use_motion_blur = False   # its mesh is new in every frame: blur between two meshes gave dark flashes
    def key(s, f, i, p, r): key(s.O[i], f, location=p, scale=(r,) * 3 if isinstance(r, (int, float)) else r)


def coat(P, m, thick=.125, voxel=.034, upto=.775):
    """A thick skin of water over the body: the clothed body becomes a volume, grows by `thick`, melts into one surface and is smoothed."""
    vis = P.body; c = coords(vis)
    if vis.data.shape_keys:   # the person's own shape = base + every active shape key
        get = lambda k_: (lambda a: (k_.data.foreach_get('co', a), a.reshape(-1, 3))[1])(np.empty(len(c) * 3, np.float32)); kb = vis.data.shape_keys.key_blocks; c = get(kb[0])
        for k_ in kb[1:]:
            if abs(k_.value) > 1e-4 and not k_.mute: c = c + k_.value * (get(k_) - get(k_.relative_key))
    lo, hi = float(c[:13380, 2].min()), float(c[:13380, 2].max()); top = lo + (hi - lo) * upto; S_ = [vis] + [q for q in P.parts if q.type == 'MESH' and re.search('casualsuit|shoe', q.name)]; print('BODY', round(lo, 3), round(hi, 3), 'WET below', round(top, 3), flush=True)
    for o in S_: h = (o.matrix_world.inverted() @ vis.matrix_world @ V((0, 0, top))).z; o.vertex_groups.new(name='wet').add([int(i) for i in np.nonzero((c if o is vis else coords(o))[:, 2] < h)[0]], 1, 'REPLACE')
    ng = bpy.data.node_groups.new('coat', 'GeometryNodeTree'); ng.interface.new_socket('G', in_out='INPUT', socket_type='NodeSocketGeometry'); ng.interface.new_socket('G', in_out='OUTPUT', socket_type='NodeSocketGeometry'); g = G(ng); go = g.n('NodeGroupOutput'); J = g.n('GeometryNodeJoinGeometry')
    for o in S_:
        x = g.n('GeometryNodeObjectInfo', transform_space='RELATIVE'); x.inputs[0].default_value = o; src = x.outputs['Geometry']
        at = g.n('GeometryNodeInputNamedAttribute', data_type='FLOAT'); at.inputs[0].default_value = 'wet'; de = g.n('GeometryNodeDeleteGeometry', domain='POINT'); g.put(de.inputs[0], src); g.put(de.inputs[1], g.math('LESS_THAN', at.outputs[0], .5)); src = de.outputs[0]
        nt = ng.links; nt.new(src, J.inputs[0])
    pts = g.n('GeometryNodeMeshToPoints', mode='VERTICES'); g.put(pts.inputs['Mesh'], J.outputs[0]); pts.inputs['Radius'].default_value = thick; vol = g.n('GeometryNodePointsToVolume', resolution_mode='VOXEL_SIZE'); g.put(vol.inputs['Points'], pts.outputs[0]); vol.inputs['Voxel Size'].default_value = voxel; vol.inputs['Radius'].default_value = thick
    ms = g.n('GeometryNodeVolumeToMesh', resolution_mode='GRID'); g.put(ms.inputs['Volume'], vol.outputs[0]); ms.inputs['Threshold'].default_value = .1; bl = g.n('GeometryNodeBlurAttribute', data_type='FLOAT_VECTOR'); P0 = g.n('GeometryNodeInputPosition').outputs[0]; g.put(next(i for i in bl.inputs if i.name == 'Value' and i.enabled), P0); bl.inputs['Iterations'].default_value = 9
    T = g.n('GeometryNodeInputSceneTime').outputs[0]; nz = g.noise(g.vmath('ADD', P0, g.vmath('SCALE', (0, 0, 1), scale=g.math('MULTIPLY', T, .5))), 3.4, 2, .5, g.math('MULTIPLY', T, 1.3)); amp = g.math('MULTIPLY', g.math('SUBTRACT', nz.outputs[0], .42), .16); sp = g.n('GeometryNodeSetPosition'); g.put(sp.inputs['Geometry'], ms.outputs[0]); g.put(sp.inputs['Position'], next(o_ for o_ in bl.outputs if o_.enabled)); g.put(sp.inputs['Offset'], g.vmath('SCALE', g.n('GeometryNodeInputNormal').outputs[0], scale=amp))
    sh = g.n('GeometryNodeSetShadeSmooth'); g.put(sh.inputs[0], sp.outputs[0]); sm = g.n('GeometryNodeSetMaterial'); g.put(sm.inputs[0], sh.outputs[0]); sm.inputs['Material'].default_value = m; g.put(go.inputs[0], sm.outputs[0]); o = mesh('coat', [(0, 0, 0)], [], m); o.modifiers.new('coat', 'NODES').node_group = ng; return o


def soak(P, k=.42):
    """Wet cloth: darker and with a shine."""
    for o in P.parts:
        if re.search('casualsuit|shoe', o.name):
            for sl in o.material_slots:
                p = sl.material and principled(sl.material)
                if not p: continue
                g = G(sl.material.node_tree); b = p.inputs['Base Color']; src = b.links[0].from_socket if b.links else tuple(b.default_value); g.put(b, g.mix(1, src, (k, k, k, 1), 'MULTIPLY')); [sl.material.node_tree.links.remove(x) for x in list(p.inputs['Roughness'].links)]; p.inputs['Roughness'].default_value = .55


def up(c, v):
    """Raise the whole picture by v of its height (lens shift, the view stays the same): captions sit at 0.77 and must stay below the feet."""
    c.o.data.shift_y = -v; return c


def ready(P, exposure=.25, bloom=.12): P.fast(False); done(exposure, bloom)


# ---------------------------------------------------------------- shots
def a1(n):   # hook: he stands on a kitchen table, an ant is as big as a horse and the mug is a tower
    light(-62); P = small(); k = Take('81_01'); stage(P, (-.45, 0, 0), math.radians(20)); t = play(k, .75, 3.1, n); plant(P, k, t, b=n); act(P, k, t, n); table(); f0 = free(-.45, 0, 1.); crumbs(1, 330, 17, lambda x, y: f0(x, y) or math.hypot(x - 1.0, y - 2.0) < 2. or (abs(x - .5) < 1.8 and y < 0))
    mug((-15, 56, 0), 2.6); big('wooden_spoon', (62, 70, 2), .5); big('food_apple_01', (46, 105, 0), .8); ant((1.0, 2.0, 0), math.radians(-22), n, .37); c = up(Cam(33, .95), 0.055)
    for f in range(0, n + 2): u = ease(f / n, 0, 1); c.key(f, (-1.35 + .85 * u, -5.0 + 1.0 * u, .70 + .30 * u), (.20, .6, 1.24 - .06 * u), focus=(-.35, .1, 1.3), shake=.03)
    ready(P)


def limbs(P, f, t, wob=1., back=1):
    """Held falling pose: the air bends arms and legs away from the fall, never still. back = 1 belly down, -1 on the back."""
    w = lambda i: (math.sin(t * 5.1 + i * 2.1) * .06 + math.sin(t * 8.3 + i) * .03) * wob; d = {}; b = back
    for sd, x, i in (('L', 1, 0), ('R', -1, 3)):
        d[f'upperarm01.{sd}'] = (x * .90, b * (.28 + w(i)), .20 + w(i + 1)); d[f'lowerarm01.{sd}'] = (x * .50, b * (.36 + w(i + 1)), .74 + w(i)); d[f'wrist.{sd}'] = (x * .35, b * (.12 + w(i + 2)), .92)
        d[f'upperleg01.{sd}'] = (x * .28, b * (.18 if b > 0 else .55) + w(i + 1), -1); d[f'lowerleg01.{sd}'] = (x * .18, (.60 if b > 0 else .10) + w(i + 2) * 1.5, -.85); d[f'foot.{sd}'] = (x * .15, .30 if b > 0 else -.5, -.9)
    P.aim(f, d, {'neck01': Euler((math.radians(-13 * b), 0, 0)).to_quaternion(), 'head': Euler((math.radians(-28 if b > 0 else 8), 0, math.radians(8) * math.sin(t * 2))).to_quaternion(), 'spine03': Euler((math.radians(-8 * b), 0, 0)).to_quaternion()})


def tumble(P, n, at, rot, wob=1.6, speed=1.35, back=1):
    hip = P.rig.data.bones['root'].head_local.z * P.rig.scale.z; P.rig.rotation_mode = 'XYZ'
    for f in range(0, n + 2): limbs(P, f, f / FPS * speed, wob, back); e = Euler([math.radians(x) for x in rot(f)]); key(P.rig, f, rotation_euler=e, location=V(at(f)) - e.to_matrix() @ V((0, 0, hip)))


def a2a(n):   # past the edge of the table, the floor is as far down as from a skyscraper
    light(-70, 48, 3.4); P = small(eyeWideLeft=.8, eyeWideRight=.8); tumble(P, n, lambda f: (.1 + .15 * f / n, -2.5 - .4 * f / n, 1.7 - 10.5 * (f / n) ** 1.35), lambda f: (-72 - 62 * f / n, 8 * math.sin(f * .12), 12 + 38 * f / n), back=-1); table(0., 280.); fl = ground('floor', 'interior_tiles', K * 1.5, (.95, .88, .80), .08, .4, .6); quads('floor', [(-1500, 1500, -1500, 700)], -259, fl)
    big('painted_wooden_chair_01', (95, -215, -259), 2.6); crumbs(2, 90, 9, lambda x, y: y < 1.0); c = Cam(33, .8)
    for f in range(0, n + 2): u = f / n; c.key(f, (-.55 + .3 * u, -1.05, 7.0 - .5 * u), (.05, -2.95, -3.2), roll=-7 + 9 * u, focus=(.15, -2.6, 1.7 - 10.5 * u ** 1.35), shake=.05)
    ready(P)


def a2b(n):   # lands on both feet, knees bend, up again: nothing happened
    light(-45, 34, 3.2); P = small(); k = Take('77_01'); hit = 9; stage(P, (0, 0, 0), math.radians(24)); t = lambda f: 1.05 + (f / hit) * .25 if f < hit else 1.30 + .75 * ease(f, hit, hit + 8) - 1.50 * ease(f, hit + 9, n + 5); plant(P, k, t, a=hit + 9, b=n); act(P, k, t, n, z=lambda f: 2.4 * max(0, 1 - f / hit)); tiles(); crumbs(3, 260, 14, lambda x, y: abs(x - 1.9) < .8 or (abs(x - .25 * abs(y)) < 1.2 and y < .8))
    wood = scan_wood(tint=(.9, .85, .8)); boxes('leg', [((-34, 62, 122), (19, 19, 244)), ((150, 260, 122), (19, 19, 244))], wood, 1.2); big('painted_wooden_chair_01', (60, 210, 0), .6); c = up(Cam(35, .9), 0.065); pf = fx.Puffs(fx.puff_mat('dust', (.72, .66, .58), .9), c); r = random.Random(2)
    for i in range(22): a = r.uniform(0, 6.28); pf.add(hit - 1, (.25 * math.cos(a), .25 * math.sin(a), .06), (2.4 * math.cos(a), 2.4 * math.sin(a), .25), .08, r.uniform(.28, .5), r.uniform(22, 36), .30, 1.3)
    fx.debris('grit', 90, (0, 0, .02), hit, mat('grit', (.42, .36, .29), .9), (.6, 2.6), (.8, 2.8), size=(.008, .03), spot=.22)
    for f in range(0, n + 2): u = f / n; hop = .10 * math.exp(-max(f - hit, 0) / 5) * math.sin(max(f - hit, 0) * 1.4); c.key(f, (1.7 - .5 * u, -3.9 + .4 * u, .55 + .20 * u), (.10, 0, 1.12 + hop), focus=(0, -.1, 1), shake=.03); pf.key(f)
    ready(P)


def a3(n):   # slowed by the air: streams part around him and push up
    light(-60, 30, 3.0); P = small(eyeWideLeft=.6, eyeWideRight=.6); z = lambda f: -40 - 17 * f / FPS; at = lambda f: (0, 0, z(f)); rot = lambda f: (90 + 6 * math.sin(f * .07), 5 * math.sin(f * .05 + 1), 8 * math.sin(f * .03)); tumble(P, n, at, rot, 1.0, 1.); hip = P.rig.data.bones['root'].head_local.z * P.rig.scale.z
    table(26, 280.); fl = ground('floor', 'interior_tiles', K * 1.5, (.95, .88, .80), .08, .4, .6); quads('floor', [(-1500, 1500, -1500, 1500)], -259, fl); a = fx.airflow(80, 3, .40, 1.75, 1.6, 2.6, 2.4, 7., width=.0065); c = up(Cam(35, 2.4), 0.085); ar = fx.arrow('push', RED, .5, .085); tag = Tag(c, 'AIR', .16, YEL, 12, font=world.FONT)
    rim = tag.o.children[0]; rim.data.offset = 0   # a grown letter outline throws a spike at the notch of the R: 16 shifted copies give a clean edge
    for i in range(16): q = link(rim.copy()); q.parent = tag.o; q.location = rim.location + V((math.cos(i * math.pi / 8), math.sin(i * math.pi / 8), 0)) * .16 * .055; q.visible_shadow = False
    for f in range(0, n + 2):
        u = f / n; e = Euler([math.radians(x) for x in rot(f)]); key(a, f, rotation_euler=e, location=V(at(f)) - e.to_matrix() @ V((0, 0, hip))); L = max(.001, .85 * ease(f, 10, 22) + .06 * math.sin(f * .5)); key(ar, f, location=(0, -.1, z(f) - .34 + .04 * math.sin(f * .5)), scale=(min(1, L * 1.2), min(1, L * 1.2), L))
        g = math.radians(-22 + 26 * u); c.key(f, (4.6 * math.cos(g), 4.6 * math.sin(g), z(f) + .30), (0, .10, z(f) + .20), roll=-3 + 5 * u, focus=(0, 0, z(f)), shake=.05); at_cam(c, tag, f, .235, .46, 2.65)
    ready(P)


def bean(name='bean', L=1.75):
    o = ball(name, None, 6); c = coords(o); z = c[:, 2]; w = .15 * np.sin(c[:, 0] * 2.6); groove = np.exp(-((c[:, 1] - w) / .13) ** 2) * (z > 0) * np.clip(1.15 - np.abs(c[:, 0]) ** 6, 0, 1); q = np.stack([c[:, 0], c[:, 1] * .70, np.where(z > 0, z * .34, z * .58) - .20 * groove], 1) * L; o.data.vertices.foreach_set('co', q.astype(np.float32).ravel()); o.data.update()
    m = mat('bean', (.09, .035, .013), .36, 0, .35, Coat_Roughness=.25); g = G(m.node_tree); p = principled(m); x = g.n('ShaderNodeTexCoord').outputs['Object']; h = g.noise(g.vmath('MULTIPLY', x, (1, 2.2, 1)), 3.5, 7, .68).outputs[0]; g.put(p.inputs['Base Color'], g.mix(h, (.035, .012, .005, 1), (.23, .095, .035, 1))); g.put(p.inputs['Normal'], g.bump(h, .7, .05)); g.put(p.inputs['Roughness'], g.math('ADD', .22, g.math('MULTIPLY', h, .35))); o.data.materials.clear(); o.data.materials.append(m); return o


def a4(n):   # lifts a coffee bean much bigger than himself over his head
    light(-120, 36, 3.6); P = small(browInnerUp=.1, browDownLeft=.55, browDownRight=.55, eyeWideLeft=0, eyeWideRight=0, eyeSquintLeft=.45, eyeSquintRight=.45); k = Take('79_93'); rate = .45; dur = rate * n / FPS; hz = lambda t: min(k.X[min(int(t / k.dt), k.F - 1), k.ix[h], 2] for h in ('LeftHand', 'RightHand'))
    t0 = max(np.arange(.3, k.dur - dur, .05), key=lambda a: min(hz(a + dur * i / 20) for i in range(21))); print('LIFT WINDOW', round(float(t0), 2), [round(float(hz(t0 + dur * i / 10)), 2) for i in range(11)], flush=True); t = lambda f: t0 + rate * f / FPS
    plant(P, k, t, b=n); H = act(P, k, t, n, fist=8); o = bean(); o.rotation_mode = 'QUATERNION'; table(); crumbs(4, 300, 15, free()); mug((40, 85, 0), .4, (.50, .10, .06)); r = random.Random(8)
    for i, (x, y, a) in enumerate(((-3.6, 5.2, .7), (3.9, 7.5, 2.2), (-8.5, 13, 1.4), (7.5, 3.6, .2))): b = bean(f'bean{i}'); b.rotation_euler = (math.pi if i % 2 else 0) + .1, .1, a; b.location = x, y, -float((coords(b) @ np.array(b.rotation_euler.to_matrix())[2]).min()) - .01
    c = up(Cam(35, .9), 0.095)
    for f in range(0, n + 2):
        l, q, _ = H[f]; mid = (l + q) / 2; d = l - q; tilt = math.atan2(d.z, math.hypot(d.x, d.y)); key(o, f, location=(mid.x, mid.y + .05, mid.z + 1.20), rotation_quaternion=Euler((math.radians(78), -tilt, 0)).to_quaternion()); u = f / n
        c.key(f, (-2.4 + 1.5 * u, -6.7 + .6 * u, .55), (0, 0, 2.0), roll=1.5 - 3 * u, focus=(0, -.3, 1.4), shake=.035)
    ready(P)


def kitchen_below(H=875., X=-1150.):
    """The whole kitchen seen from its ceiling: floor, table with chairs, worktop with cupboards, window."""
    fl = ground('floor', 'interior_tiles', K * 1.5, (.95, .90, .84), .08, .4, .6); quads('floor', [(X, 900, -900, 900)], -H, fl); w = ground('wall', 'painted_plaster_wall', K * 1.6, (1.15, 1.10, 1.0), .05, .4); mesh('wall', [(X, -900, -H), (X, 900, -H), (X, 900, 0), (X, -900, 0)], [(0, 1, 2, 3)], w); mesh('wall2', [(X, 640, -H), (900, 640, -H), (900, 640, 0), (X, 640, 0)], [(0, 1, 2, 3)], w)
    z = -H; wood = ground('wood', 'wood_table_001', K, (1.5, 1.4, 1.3), .1, .2, .8); cx, cy = X + 395, -60; boxes('table', [((cx, cy, z + 254), (280, 440, 10))] + [((cx + sx * 124, cy + sy * 200, z + 124), (18, 18, 248)) for sx in (-1, 1) for sy in (-1, 1)], wood, 2)
    for x, y, a in ((cx + 205, cy - 105, 1.45 + math.pi), (cx + 210, cy + 105, 1.7 + math.pi)): big('painted_wooden_chair_01', (x, y, z), a)
    mug((cx + 60, cy + 110, z + 259), 1., (.70, .12, .05)); big('carved_wooden_plate', (cx + 30, cy - 30, z + 259)); big('food_apple_01', (cx + 20, cy - 25, z + 264), .4); big('croissant', (cx + 55, cy - 120, z + 260), .9)
    cab = mat('cupboard', (.10, .30, .30), .45, 0, .1); top = ground('worktop', 'fine_grained_wood', K * .9, (1.3, 1.2, 1.05), .06, .2, .6); boxes('cupboards', [((X + 100, -780 + 212 * i, z + 150), (190, 206, 270)) for i in range(7)], cab, 2.5); boxes('worktop', [((X + 104, -140, z + 296), (214, 1500, 14))], top, 2); boxes('grips', [((X + 200, -780 + 212 * i + 70, z + 235), (6, 5, 40)) for i in range(7)], mat('brass', (.75, .55, .25), .3, 1), 1)
    st = ground('splash', 'long_white_tiles', K * .8, (1, 1, 1), .04, .3, .6); mesh('splash', [(X + 3, -900, z + 303), (X + 3, 640, z + 303), (X + 3, 640, z + 470), (X + 3, -900, z + 470)], [(0, 1, 2, 3)], st); y0, y1, z0, z1 = -330, 30, z + 500, z + 790; mesh('window', [(X + 4, y0, z0), (X + 4, y1, z0), (X + 4, y1, z1), (X + 4, y0, z1)], [(0, 1, 2, 3)], mat('window', (.5, .6, .7), .5, Emission_Color=(.55, .78, 1, 1), Emission_Strength=1.7))
    ym, zm = (y0 + y1) / 2, (z0 + z1) / 2; boxes('frame', [((X + 9, ym, z0), (13, y1 - y0 + 16, 16)), ((X + 9, ym, z1), (13, y1 - y0 + 16, 16)), ((X + 8, y0, zm), (10, 16, z1 - z0)), ((X + 8, y1, zm), (10, 16, z1 - z0)), ((X + 8, ym, zm), (9, 11, z1 - z0)), ((X + 7, ym, zm), (7, y1 - y0, 9))], mat('frame', (.85, .85, .83), .4), .8)


def a5(n):   # walks upside down over the ceiling, the kitchen hangs below him
    light(-20, 30, 1.6, 1.0); P = small(browDownLeft=.1); k = Take('07_04'); e = stage(P, (0, 1.75, 0), 0, True); t = play(k, .12, 3.45, n); plant(P, k, t, b=n); H = act(P, k, t, n, stand=False); kitchen_below(); ce = ground('ceiling', 'painted_plaster_wall', 60., (1.25, 1.22, 1.16), .05, .05, 1.); boxes('ceiling', [((-200, 0, 4), (2100, 1800, 8))], ce)
    lamp((-250, -260, -330), (-800, -60, -875), 300, 5.5e6, (1, .97, .92)); lamp((6, -4, -4.5), (0, 0, -.8), 2.5, 240, (1, .98, .95)); c = Cam(24, 1.5)
    for f in range(0, n + 2): u = f / n; y = H[f][2].y; c.key(f, (3.75 - .25 * u, y - .75 + .9 * u, -1.05), (0, y - .02, -2.27), roll=1.5 - 3 * u, focus=(0, y, -.9), shake=.03)
    ready(P)


def a6(n):   # shivering on the table: warm air streams off him
    light(-135, 24, .9, .42, (.72, .84, 1)); P = small(browInnerUp=.9, eyeWideLeft=0, eyeWideRight=0, eyeSquintLeft=.3, eyeSquintRight=.3); k = Take('79_68'); stage(P, (0, 0, 0), math.radians(-14)); t = play(k, 2.5, 5.0, n); plant(P, k, t, b=n); act(P, k, t, n); table(tint=(1.2, 1.25, 1.35)); crumbs(6, 300, 15, free()); big('tea_set_01', (30, 95, 0), .5); lamp((-3.4, 2.6, 2.6), (0, 0, 1.1), 1.2, 210, (1, .55, .25)); lamp((2.6, -4.5, 3.2), (0, 0, 1.1), 2.2, 150, (.80, .89, 1))
    m = fx.puff_mat('heat', (1, .36, .07), 1.0, 2.6); g = G(m.node_tree); o = next(x for x in m.node_tree.nodes if x.type == 'OUTPUT_MATERIAL'); src = o.inputs[0].links[0].from_node; em = g.n('ShaderNodeEmission'); em.inputs[0].default_value = 1, .20, .025, 1; em.inputs[1].default_value = 1.0; g.put(src.inputs[2], em.outputs[0]); m['haze'] = 1; c = up(Cam(40, 1.5), 0.11); pf = fx.Puffs(m, c); r = random.Random(5); tag = Tag(c, 'HEAT', .16, YEL, 10, font=world.FONT)
    for i in range(260): a = r.uniform(0, 6.283); zz = r.uniform(.5, 1.72); pf.add(-34 + i * .41, (.20 * math.cos(a), .16 * math.sin(a) + .10, zz), (.50 * math.cos(a), .30 * math.sin(a) + .30, .55), .10, r.uniform(.26, .44), r.uniform(30, 50), .16, .7, r.random() * 6, .75)
    for f in range(0, n + 2): u = f / n; c.key(f, (1.0 - .35 * u, -4.7 + .7 * u, 1.40), (.05, .05, 1.22), roll=-1 + 2 * u, focus=(0, -.05, 1.35), shake=.03); at_cam(c, tag, f, .23, .56, 3.1); pf.key(f)
    ready(P, .35)


def a7(n):   # one bite in the hand, a mountain of food behind him
    light(-65, 40, 3.4); P = small(eyeWideLeft=.1, eyeWideRight=.1, browInnerUp=.2); k = Take('79_15'); stage(P, (0, 0, 0), math.radians(10)); t = play(k, 1.2, 4.2, n); plant(P, k, t, b=n); H = act(P, k, t, n); table(); crumbs(7, 420, 22, free(), big=.7); r = random.Random(3)
    bit = ball('bit', None, 4); q = coords(bit); q = np.array([V(p) * (.7 + .5 * noise.noise(V(p) * 2)) for p in q]) * (.085, .065, .06); bit.data.vertices.foreach_set('co', q.astype(np.float32).ravel()); bit.data.materials.clear(); bit.data.materials.append(mat('flake', (.62, .33, .11), .7, Subsurface_Weight=.2)); g = G(bit.data.materials[0].node_tree); g.put(principled(bit.data.materials[0]).inputs['Normal'], g.bump(g.noise(g.n('ShaderNodeTexCoord').outputs['Object'], 22, 5, .7).outputs[0], 1, .02))
    ra = body.fit(join(glb('raspberry'), 'rasp'), 6.6, 6.4, 7.0, (0, 0, 0)); lo = coords(ra)[:, 2].min()
    for i, (x, y, s_, ro) in enumerate(((-5.6, 7.5, 1., (2.7, .3, .4)), (4.6, 6.4, .92, (1.9, .2, 2.2)), (12.5, 10.5, 1.05, (.3, .4, 1.)), (-13.5, 14, 1.1, (1.5, 0, 4.)))): o = ra if i == 0 else link(ra.copy()); o.location = x, y, 3.0 * s_; o.scale = (s_,) * 3; o.rotation_euler = ro
    bl = body.fit(join(glb('blueberry'), 'blue'), 5.2, 5.2, 4.2, (0, 0, 0))
    for i, (x, y, s_, a) in enumerate(((.2, 8.6, 1., .4), (9.3, 13.5, 1.1, 2.), (-9.8, 9.2, .95, 4.))): o = bl if i == 0 else link(bl.copy()); o.location = x, y, 2.05 * s_; o.scale = (s_,) * 3; o.rotation_euler = .25, .2, a
    ck = join(glb('berrycake'), 'tart')
    for sl in ck.material_slots:
        for x in list(sl.material.node_tree.nodes):   # this scan is darker than fresh fruit
            for b in [q for q in x.inputs if q.type == 'RGBA' and q.links and q.links[0].from_node.type == 'TEX_IMAGE' and q.name in ('Base Color', 'Color')]: g = G(sl.material.node_tree); g.put(b, g.vmath('MULTIPLY', b.links[0].from_socket, (2.6, 2.0, 2.4)))
    lo, hi = coords(ck).min(0), coords(ck).max(0); ck.data.transform(Matrix.Scale(K, 4) @ Matrix.Translation((-(lo[0] + hi[0]) / 2, -(lo[1] + hi[1]) / 2, -lo[2]))); ck.location = 3, 33, 0; big('croissant', (-34, 52, 0), .5); big('strawberry_chocolate_cake', (52, 74, 0), .3); lamp((-8, 14, 40), (3, 33, 14), 14, 8e4, (1, .97, .92)); c = up(Cam(33, .7), 0.08)
    for f in range(0, n + 2):
        l, q, h = H[f]; key(bit, f, location=(l + q) / 2 + V((0, -.03, .03)), rotation_euler=(.2, .1 * math.sin(f * .1), .4)); u = ease(f / n, .04, .96); d = 4.2 + 6.0 * u
        c.key(f, (-.5 - 1.2 * u, -d, 1.35 + .5 * u), (.05, 2 * u, 1.35 + 2.0 * u), focus=(0, -.1 + 1.5 * u, 1.3), shake=.03)
    ready(P)


def a8(n):   # a single falling drop is as big as he is
    light(-110, 34, 3.2); P = small(eyeWideLeft=.9, eyeWideRight=.9, browInnerUp=.9); k = Take('79_73'); stage(P, (-1.02, -.25, 0), math.radians(40)); hit = 40; t = play(k, 2.7, 5.1, n); plant(P, k, t, b=n); act(P, k, t, n, tweak=None); w = water(); table(); crumbs(8, 300, 15, free(0, .8, 1.9, 1.7)); mug((34, 80, 0), 2.2, (.62, .58, .50)); D = V((.72, .75, 0)); R = 1.10; o = ball('drop', w)
    def shape(f, c):
        t_ = (f - hit) / FPS
        if t_ < 0: s_ = 1 + .05 * math.sin(f * .55); q = c * np.array((s_ ** -.5, s_ ** -.5, s_)) * R; q[:, 2] += R * .92 + 6.4 * (-t_ / (hit / FPS)) ** 1.0; return q + np.array(D)
        b = .80 - .30 * math.exp(-t_ * 2.4) * math.sin(min(t_ * 15, 99)); return sitting(c, R, b, .035 * math.exp(-t_ * 1.6), t_, .72) + np.array(D)
    seq(o, shape, n); fx.debris('spray', 80, (D.x, D.y, .1), hit + 1, w, (3.6, 6.2), (.8, 2.6), size=(.015, .06), g=6.5, spot=.5, seed=4); c = up(Cam(33, .85), 0.025)
    for f in range(0, n + 2): u = f / n; j = .09 * math.exp(-max(f - hit, 0) / 6) * math.sin(max(f - hit, 0) * 1.3) * (f >= hit); c.key(f, (.35 - .8 * u, -5.7 + .5 * u, .75 + .25 * u), (.06, 0, 1.55 - .33 * ease(f, 12, hit + 6) + j), roll=2 - 3 * u, focus=(-.3, 0, 1.2), shake=.03)
    ready(P)


def a9(n):   # his hands stick to a drop: he pulls, the water stretches and holds
    light(-20, 36, 3.2); P = small(browDownLeft=.5, browDownRight=.5, eyeWideLeft=.1, eyeWideRight=.1); k = Take('81_07'); stage(P, (-.35, .75, 0), math.radians(52)); t = play(k, 5.7, 7.9, n); plant(P, k, t, b=n, x=0, y=0); a = k.at(t(0)); off = -a[3] * P.legs / .9; H = act(P, k, t, n, y=-off, x=-a[1] * P.legs / .9); w = water(); table(); crumbs(9, 300, 15, free(-.4, .3, 2.6, 2.7)); big('lemon', (-28, 60, 0), .4); big('wooden_spoon', (45, 90, 2), 1.9)
    fw = P.stage.matrix_world.to_3x3() @ V((0, -1, 0)); m0 = (H[0][0] + H[0][1]) / 2; C0 = V((m0.x, m0.y, 0)) + fw * .86; B = Blobs(w, 2 + 2 * 6); print('PULL hands', [tuple(round(x, 2) for x in H[i][0]) for i in (0, n // 2, n)], 'drop', tuple(round(x, 2) for x in C0), flush=True); c = Cam(35, .9)
    for f in range(0, n + 2):
        u = f / n; mid = (H[f][0] + H[f][1]) / 2; pull = (V((mid.x, mid.y, 0)) - C0).length - .86; C = C0 - fw * .30 * max(pull, 0) + V((0, 0, .62)); wob = .03 * math.sin(f * .8); B.key(f, 0, C, (.90 + wob, .90 + wob, .80 - wob)); B.key(f, 1, C - V((0, 0, .36)), (.96, .96, .50))
        for i, h in enumerate(H[f][:2]):
            s0 = C - fw * .62 + (h - mid) * .6; s0.z = lerp(C.z, h.z, .45)
            for j in range(6): v = j / 5; thin = 1 - .45 * math.sin(math.pi * v) * min(max(pull, 0) / .7, 1); B.key(f, 2 + i * 6 + j, s0.lerp(h, v), (.27 - .09 * v) * thin)
        c.key(f, (-2.0 - .2 * u, -5.0 + .3 * u, 1.05), (.36 - .72 * u, .15, 1.02), roll=-2 + 3 * u, focus=(-.3, .2, .95), shake=.03)
    ready(P)


def a10(n):   # soaked: a thick coat of water, every step is heavy
    light(-75, 34, 3.4); P = small(browInnerUp=.8, eyeWideLeft=0, eyeWideRight=0, eyeSquintLeft=.4, eyeSquintRight=.4); k = Take('07_04'); stage(P, (0, 1.05, 0), math.radians(-14)); t = play(k, .3, 2.15, n); kw = dict(lean=15); plant(P, k, t, b=n, **kw); H = act(P, k, t, n, stand=False, **kw); w = water(); soak(P); coat(P, w); table(); crumbs(10, 300, 15, lambda x, y: abs(x) < 1.3 and y < 2.6); big('food_apple_01', (30, 70, 0), 2.); mug((-34, 95, 0), .4, (.55, .42, .16)); D = [ball(f'puddle{i}', w, 5) for i in range(7)]; r = random.Random(4)
    for i, o in enumerate(D): s_ = r.uniform(.10, .30); o.scale = s_ * 1.3, s_ * 1.2, s_ * .55; o.location = r.uniform(-.5, .5), 1.6 + i * .42, s_ * .22
    c = up(Cam(35, .9), 0.05)
    for f in range(0, n + 2): u = f / n; h = H[f][2]; c.key(f, (1.45 - .4 * u, h.y - 3.55, .72), (h.x * .8, h.y + .15, 1.0), roll=-2 + 3 * u, focus=(h.x, h.y, 1.1), shake=.035)
    ready(P)


def a11(n):   # inside the drop: it has closed around him
    light(-60, 34, 3.4, 1.0); P = small(eyeWideLeft=.7, eyeWideRight=.7, browInnerUp=.9); k = Take('79_02'); stage(P, (0, 0, 0), math.radians(-12)); t = play(k, 1.5, 4.6, n); P.floor = lambda f: 0; act(P, k, t, n, stand=False, z=lambda f: .30 + .06 * math.sin(f * .11), lean=lambda f: 10 + 4 * math.sin(f * .08), fist=5); w = water(); soak(P, .6); table(); crumbs(11, 300, 15, free(0, 0, 2.6, 1.8)); mug((-30, 80, 0), .4); big('lemon', (34, 70, 0), 1.); o = ball('drop', w); R = 1.98
    seq(o, lambda f, c: sitting(c, R, .93 + .02 * math.sin(f * .19), .012, f / FPS * .55, .66), n); bub = mat('bubble', (1, 1, 1), 0, 0, 0, Transmission_Weight=1., IOR=.76); r = random.Random(6); M = [H_ for H_ in follow(P, n, ('head',))]
    for i in range(16):
        b = ball(f'bubble{i}', bub, 3); f0 = r.uniform(-20, n - 8); s_ = r.uniform(.018, .05); a = r.uniform(-.16, .16); p0 = M[int(min(max(f0, 0), n))][0] + V((a, -.02, .22))
        for f in range(0, n + 2): v = f - f0; key(b, f, location=p0 + V((.05 * math.sin(v * .3 + i), -.004 * v, .016 * max(v, 0))), scale=(s_ * (0 < v < 40 and p0.z + .016 * v < 2.75),) * 3)
    c = up(Cam(35, 1.2), 0.055)
    for f in range(0, n + 2): u = ease(f / n); c.key(f, (-.9 + 1.2 * u, -7.4 + .8 * u, 1.35), (0, 0, 1.45), roll=1 - 2 * u, focus=(0, -.4, 1.25), shake=.03)
    ready(P)


def a12(n):   # payoff: a butterfly keeps away from the water and drinks through a long straw
    light(-70, 36, 3.3); P = small(browInnerUp=.7, eyeWideLeft=.3, eyeWideRight=.3); k = Take('81_01'); stage(P, (-1.55, .35, 0), math.radians(85)); t = play(k, 2.6, 5.4, n); plant(P, k, t, b=n); act(P, k, t, n); w = water(); table(); crumbs(12, 280, 16, lambda x, y: math.hypot(x - 1.5, y - 3) < 2.6 or free(-.5, .2, 2., 2.2)(x, y)); mug((-30, 84, 0), 2.4); big('lemon', (24, 90, 0), .3); fly, mouth = butterfly(n)
    turn = math.radians(56); fly.location = 1.35, 2.75, 0; fly.rotation_euler = 0, 0, turn; M = Matrix.Rotation(turn, 3, 'Z') @ mouth + fly.location; o = ball('drop', w); seq(o, lambda f, c: sitting(c, .98, .74 + .012 * math.sin(f * .23), .010, f / FPS * .6, .60), n)
    # the straw lives in the upright plane through the mouth and the drop: h = metres towards the drop, z = height
    tip = V((.16, .26, 1.02)); way = V((tip.x - M.x, tip.y - M.y, 0)); far = way.length; way.normalize(); N = 46; bz = lambda v: V((0, M.z)) * (1 - v) ** 3 + V((far * .50, M.z + .22)) * 3 * v * (1 - v) ** 2 + V((far * .97, M.z - .10)) * 3 * v * v * (1 - v) + V((far, tip.z)) * v ** 3; full = [tuple(bz(i / (N - 1))) for i in range(N)]; seg = [math.dist(full[i], full[i + 1]) for i in range(N - 1)]; ang = np.unwrap([math.atan2(full[i + 1][1] - full[i][1], full[i + 1][0] - full[i][0]) for i in range(N - 1)]); rad = [.070 - .038 * i / (N - 1) for i in range(N)]
    ms = mat('straw', (.030, .020, .014), .35, 0, .3); g = G(ms.node_tree); g.put(principled(ms).inputs['Normal'], g.bump(g.noise(g.n('ShaderNodeTexCoord').outputs['Object'], 14, 4).outputs[0], .5, .015))
    def straw(f):
        """Rolled up under the head like a watch spring, then it opens from the head outwards."""
        go = ease(f, 10, 54); h, z, out = 0., M.z, []
        for i in range(N):
            out.append(M + way * h + V((0, 0, z - M.z)))
            if i < N - 1: v = i / (N - 2); loose = ease(go * 1.55 - v * .55); curl = ang[0] - .9 - v * 2 * math.pi * 2.6 * (1 + .25 * v); a = curl + (ang[i] - curl) * loose; q = seg[i] * (1 - .30 * v * (1 - loose)); h += math.cos(a) * q; z += math.sin(a) * q
        return out
    print('STRAW from', tuple(round(x, 2) for x in M), 'ends', tuple(round(x, 2) for x in straw(n)[-1]), 'wanted', tuple(round(x, 2) for x in tip), flush=True); tube_ = pipe('straw', straw(0), rad, ms, 14); S_ = []
    for f in range(0, n + 2): q = pipe('tmp', straw(f), rad, None, 14); S_.append(coords(q).copy()); me = q.data; bpy.data.objects.remove(q); bpy.data.meshes.remove(me)
    seq(tube_, lambda f, c: S_[f], n); lamp((-4.5, -3.5, 5.5), (1.2, 2.5, 2.5), 3., 260, (1, .98, .95)); c = up(Cam(33, 1.1), 0.075)
    for f in range(0, n + 2): u = ease(f / n); c.key(f, (-1.3 + 1.1 * u, -8.7 + .8 * u, 1.7 + .3 * u), (.62 + .02 * u, .8, 2.35), roll=1.5 - 2.5 * u, focus=(.3, .7, 1.4), shake=.035)
    ready(P)
