"""What If You Could Run at 200 km/h? One function per shot. Each builds its whole set, keys every frame (1..n) and returns
nothing; render.py then renders any frames of it. Speeds are true to scale: 200 km/h = 55.6 m/s."""
from lib import *
import fx, world

VMAX = 200 / 3.6
RED, YEL, WHT = (.85, .015, .008), (1, .64, .03), (1, 1, 1)
SHOTS = [
    # name, first and end frame in the video (30 fps); cuts sit just before the line they belong to
    ('s1', 0, 79), ('s2', 79, 176), ('s3a', 176, 221), ('s3b', 221, 264), ('s4', 264, 339), ('s5', 339, 421), ('s6', 421, 482),
    ('s7', 482, 583), ('s8a', 583, 684), ('s8b', 684, 732), ('s9a', 732, 781), ('s9b', 781, 845), ('s10a', 845, 873), ('s10b', 873, 922), ('s10c', 922, 980)]
SPRINT = {'UpLeg': 1.28, 'Leg': 1.16, 'Arm': 1.22, 'ForeArm': 1.1}


def runner(name='ian', clip='09_03', wind=1., power=SPRINT, shoes='shoe|sneaker|tennis', slow=1.):
    """Load a person ready to sprint: captured run pushed to full stride, shoes measured to the ground, clothes in the wind."""
    P = Person(name); k = Clip(clip); P.power = power; P.fast(True); print('LIFT', name, round(P.ground(k, shoes), 3), 'low', [round(x, 3) for x in P.low], flush=True)
    for o in P.parts:
        if wind and re.search('tshirt|tank', o.name): flutter(o, .015 * wind, 7, 6, .002, cloth_weight(o), slow=slow, stream=1.6)
        elif wind and re.search('short', o.name): flutter(o, .013 * wind, 8, 6, .004, cloth_weight(o, .5), slow=slow, stream=1.6)
    P.face(browDownLeft=.35, browDownRight=.35, eyeSquintLeft=.4, eyeSquintRight=.4); return P, k


def go(P, k, n, v=VMAX, rate=2.6, x=0, y0=0, u0=0, lean=6, slow=1.):
    """Run for n frames; returns y(f)."""
    y = lambda f: y0 - v * slow * (f - 1) / FPS
    for f in range(0, n + 2): P.pose(f, k, u0 + rate * slow * f / FPS, x, y(f), lean=lean)
    return y


def done(P=None, d=2600, bloom=.12):
    for p in (P if isinstance(P, list) else [P] if P else []): p.fast(False)
    haze(dist=d); linear(); finish(bloom)


def drive(c, n, x, y0, v=27., turn=0):
    for f in range(0, n + 2): d = v * (f - 1) / FPS; c.key(f, x, y0 - d if not turn else y0 + d, spun=d, turn=turn)


def passing(c, n, x, f_at, v=27., y=lambda f: -VMAX * (f - 1) / FPS):
    """Car the runner overtakes exactly at frame f_at."""
    drive(c, n, x, y(f_at) + v * (f_at - 1) / FPS, v)


def s1(n):   # hook: he comes straight at us through traffic
    sky(az=-52); world.highway(-420, 200, 1, (-170, 60), (-175, 45), lamps=False); P, k = runner(); y = go(P, k, n)
    for m, x, f in (("white", -3.6, 17), ("blue", 3.6, 40), ('van', -3.6, 63)): passing(CarFile(m), n, x, f)
    c = Cam(28, 3.2)
    for f in range(0, n + 2): t = f / n; c.key(f, (1.25 - .5 * t, y(f) - 3.35 + .75 * ease(t), .52 + .12 * t), (-.05, y(f), 1.08), roll=-3, focus=(0, y(f) - .1, 1.4), shake=.05)
    done(P)


def s2(n):   # the fastest human: a real sprint on a track, 45 km/h
    sky('qwantani_mid_morning_puresky', az=-38); world.track(); v = 45 / 3.6; L, a = runner('leo', '09_03', .35); K, b = runner('kai', '09_06', .35); y = go(L, a, n, v, 2.25, .61, 0, .1, 8); go(K, b, n, v * .985, 2.2, -1.83, .55, .6, 8)
    c = Cam(35, 3.2); tag = Tag(c, '45 km/h', .26, YEL, f0=62, font=world.FONT)
    for f in range(0, n + 2): t = f / n; c.key(f, (3.9 - .5 * t, y(f) - 4.1 + .5 * t, 1.0), (-.35, y(f) + .1, 1.02), focus=(.6, y(f), 1.3), shake=.03); cam_at(c, f); tag.key(f, c.now @ V((0, 1.02, -3.0)))
    done([L, K])


def s3a(n):   # chase: he passes everything on the road, the speed sign says 200
    sky(az=-52); world.highway(-420, 80, 2, (-190, 30), (-190, 15)); P, k = runner(); y = go(P, k, n, u0=.3); g = -76.
    for m, x, f in (('van', -3.6, 12), ('blue', 3.6, 24), ('grey', -3.6, 38)): passing(CarFile(m), n, x, f)
    st = mat('gantry', (.5, .52, .54), .4, .8)
    for x in (-9.3, 7.8): tube('gp', (x, g - .4, 0), (x, g - .4, 7.6), .14, st)
    for z in (6.9, 7.5): tube('gb', (-9.3, g - .4, z), (7.8, g - .4, z), .08, st)
    world.led('200', 0, g, 6.6, 1.55, 1, color=(1, .16, .05), post=False, sub='km/h'); c = Cam(25, 4)
    for f in range(0, n + 2): t = f / n; c.key(f, (.95 - .3 * t, y(f) + 3.7 - .5 * t, 1.75), (-.15, y(f) - 6, 1.75), roll=2, focus=(0, y(f), 1.2), shake=.06)
    done(P)


def s3b(n):   # from the roadside: cars look slow, he is a blur
    sky(az=205); world.highway(-260, 260, 3, (-130, 130), (-120, 110)); P, k = runner(); mid = 23; y = go(P, k, n, y0=VMAX * (mid - 1) / FPS, u0=.2)
    for m, x, f in (('white', 3.6, 15), ('grey', 3.6, 30)): passing(CarFile(m), n, x, f, y=y)
    c = Cam(42, 4)
    for f in range(0, n + 2): ly = max(min(y(f - .6), 60), -60); c.key(f, (-7.7, -.5, 1.15), (0, ly, 1.05), focus=(0, y(f), 1.), shake=.02)
    done(P)


def gear(P, pack=True, helmet=(.60, .61, .62)):
    """Open-face helmet, goggles and (optionally) a parachute pack, fitted from the character's own measurements."""
    e = V(P.body['eye']); k = 1 / P.body['hs']; M = P.body.matrix_world; B0 = V((0, -.1245, .7284)); at = lambda p: M @ (e + (V(p) - B0) * k); sc = M.to_scale().x * k; bpy.context.view_layer.update()
    def shell(name, rx, ry, rz, keep, m, th):
        v, f, n1, n2 = [], [], 64, 40
        for j in range(n2 + 1):
            for i in range(n1): a, b = 2 * math.pi * i / n1, math.pi * j / n2 - math.pi / 2; v.append(at((rx * math.cos(b) * math.sin(a), -.057 - ry * math.cos(b) * math.cos(a), .737 + rz * math.sin(b))))
        for j in range(n2):
            for i in range(n1):
                a, b = math.degrees(2 * math.pi * (i + .5) / n1), math.degrees(math.pi * (j + .5) / n2 - math.pi / 2); a = a - 360 if a > 180 else a
                if keep(abs(a), b): f.append((j * n1 + i, j * n1 + (i + 1) % n1, (j + 1) * n1 + (i + 1) % n1, (j + 1) * n1 + i))
        o = mesh(name, v, f, m, True); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = th * sc; s.offset = 1; b = o.modifiers.new('b', 'BEVEL'); b.width = .002; b.segments = 2; return o
    out = [shell('helmet', .093, .112, .121, lambda a, b: b > 24 or (a > 66 and b > -38), mat('helmet', helmet, .42, 0, .3), .011)]
    out += [shell('frame', .0885, .119, .13, lambda a, b: a < 72 and -16 < b < 13, mat('frame', (.02, .02, .022), .5), .006), shell('lens', .090, .124, .13, lambda a, b: a < 60 and -12 < b < 9, mat('lens', (.03, .012, .004), .06, .6, 1.), .003)]
    head = P.rig.pose.bones['head']
    for o in out:   # rigidly attach to the head in the rest pose
        o.parent = P.rig; o.parent_type = 'BONE'; o.parent_bone = 'head'; o.matrix_world = Matrix(); bpy.context.view_layer.update(); T = P.rig.matrix_world @ head.bone.matrix_local @ Matrix.Translation((0, head.bone.length, 0)); o.matrix_parent_inverse = T.inverted(); o.matrix_basis = Matrix()
    for o in P.obs:
        if o.type == 'CURVES': o.hide_render = True   # hair is under the helmet
    hs = np.empty(len(P.body.data.vertices) * 3, np.float32); P.body.data.attributes['head_space'].data.foreach_get('vector', hs); q = (hs.reshape(-1, 3) - (0, -.057, .737)) / (.093, .112, .121); b = np.degrees(np.arcsin(np.clip(q[:, 2] / np.linalg.norm(q, axis=1), -1, 1))); a = np.degrees(np.arctan2(abs(q[:, 0]), -q[:, 1]))
    vg = P.body.vertex_groups.new(name='capped'); vg.add(np.nonzero((np.linalg.norm(q, axis=1) < 1.6) & ((b > 32) | ((a > 76) & (b > -28))))[0].tolist(), 1, 'REPLACE'); m = P.body.modifiers.new('capped', 'MASK'); m.vertex_group = 'capped'; m.invert_vertex_group = True   # no skull through the shell
    trim(P, pack)


def trim(P, pack):
    """Belt, shin bands and harness cut from the suit itself, so they follow the cloth and can never float; the pack is
    a stuffed box sunk into the measured back."""
    B = P.rig.data.bones; W = P.rig.matrix_world; hip = (W @ B['root'].head_local).z; sh = (W @ B['upperarm01.L'].head_local).z; mid = (W @ B['spine01'].head_local).y; suit = P.part('worksuit'); h = sh - hip
    def cut(name, x0, x1, z0, z1, side, thick, m, lift=0., sm=12):
        import bmesh
        o = suit.copy(); o.data = suit.data.copy(); o.name = name; link(o); o.shape_key_clear() if o.data.shape_keys else None; M = o.matrix_world; I = M.inverted(); Nt = M.to_3x3().transposed(); k = M.to_scale().x; bm = bmesh.new(); bm.from_mesh(o.data)
        for co, no in (((x0, 0, 0), (-1, 0, 0)), ((x1, 0, 0), (1, 0, 0)), ((0, 0, z0), (0, 0, -1)), ((0, 0, z1), (0, 0, 1))): bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=I @ V(co), plane_no=(Nt @ V(no)).normalized(), clear_outer=True)
        if side: bmesh.ops.delete(bm, geom=[f for f in bm.faces if ((M @ f.calc_center_median()).y - mid) * side < 0], context='FACES')
        print('CUT', name, len(bm.faces), flush=True); assert len(bm.faces) > 3, name; bm.to_mesh(o.data); bm.free(); o.data.materials.clear(); o.data.materials.append(m); o.data.shade_smooth()
        if sm: q = o.modifiers.new('sm', 'SMOOTH'); q.iterations = sm; q.factor = .5
        if lift: q = o.modifiers.new('l', 'DISPLACE'); q.mid_level = 0; q.strength = lift / k
        q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = thick / k; q.offset = 1; q = o.modifiers.new('b', 'BEVEL'); q.width = min(thick * .3, .022) / k; q.segments = 3; q.limit_method = 'ANGLE'; P.parts.append(o); return o
    grey = mat('yoke', (.045, .048, .055), .8); shin = (W @ B['lowerleg01.L'].head_local).z * .55; cut('belt', -1, 1, hip + .02, hip + .06, 0, .004, grey, .005, 2); cut('shin', -1, 1, shin, shin + .05, 0, .002, mat('reflect', (.55, .56, .58), .35), .003, 0)
    if not pack: return
    blk = mat('pack', (.016, .018, .022), .8); st = mat('strap', (.05, .052, .058), .7); org = mat('trim', (.65, .60, .52), .6)
    M = np.array(suit.matrix_world); q = coords(suit) @ M[:3, :3].T + M[:3, 3]; q = q[abs(q[:, 0]) < .10]; zs = np.linspace(hip + .22 * h, sh - .06, 9); by = [q[abs(q[:, 2] - z) < .02][:, 1].max() for z in zs]; s_, i_ = np.polyfit(zs, by, 1); ax = V((0, s_, 1)).normalized(); no = V((0, ax.z, -ax.y)); print('BACK', [round(float(v), 3) for v in by], flush=True)
    def bag(name, w, t, z0, z1, m, sink, p=5.):   # soft-cornered box on the back line, moved by the upper spine only
        N = 14; v, f = [], []; zc = (z0 + z1) / 2; c = V((0, s_ * zc + i_, zc)) + no * (t / 2 - sink); H = (z1 - z0) / 2
        for a in range(3):
            for sg in (-1, 1):
                b0 = len(v)
                for i in range(N + 1):
                    for j in range(N + 1): e = [0, 0, 0]; e[a] = sg; e[(a + 1) % 3] = 2 * i / N - 1; e[(a + 2) % 3] = 2 * j / N - 1; r = sum(abs(x) ** p for x in e) ** (-1 / p); v.append(c + V((1, 0, 0)) * e[0] * r * w / 2 + no * e[1] * r * t / 2 + ax * e[2] * r * H)
                f += [(b0 + i * (N + 1) + j, b0 + (i + 1) * (N + 1) + j, b0 + (i + 1) * (N + 1) + j + 1, b0 + i * (N + 1) + j + 1)[::sg] for i in range(N) for j in range(N)]
        o = mesh(name, [W.inverted() @ x for x in v], f, m, True); o.parent = P.rig; g = o.vertex_groups.new(name='spine02'); g.add(range(len(v)), 1, 'REPLACE'); k = o.modifiers.new('w', 'WELD'); k.merge_threshold = .0005; k = o.modifiers.new('a', 'ARMATURE'); k.object = P.rig; P.parts.append(o)
    a0, a1 = hip + .14 * h, sh - .01; bag('pack', .31, .19, a0, a1, blk, .05); bag('reserve', .285, .215, a0 + .52 * (a1 - a0), a1 - .012, blk, .05); bag('lower', .285, .205, a0 + .03, a0 + .47 * (a1 - a0), blk, .05); bag('piping', .318, .222, a0 + .485 * (a1 - a0), a0 + .505 * (a1 - a0), org, .05)
    for x0, x1 in ((.075, .118), (-.118, -.075)): cut('strap', x0, x1, hip + .30 * h, sh + .2, 0, .007, st, .009, 4)
    cut('chest', -.10, .10, hip + .70 * h, hip + .70 * h + .03, -1, .007, st, .012, 4)


def fall_pose(P, f, t, wob=1.):
    """Belly-to-earth arch with small corrections, limbs never still."""
    w = lambda i: math.sin(t * 5.1 + i * 2.1) * .05 * wob + math.sin(t * 8.3 + i) * .025 * wob; d = {}
    for sd, x, i in (('L', 1, 0), ('R', -1, 3)):
        d[f'upperarm01.{sd}'] = (x * .92, .26 + w(i), .22 + w(i + 1)); d[f'lowerarm01.{sd}'] = (x * .52, .34 + w(i + 1), .80); d[f'wrist.{sd}'] = (x * .35, .05 + w(i + 2), .95); d[f'upperleg01.{sd}'] = (x * .30, .16 + w(i), -1); d[f'lowerleg01.{sd}'] = (x * .20, .60 + w(i + 2) * 1.5, -.80); d[f'foot.{sd}'] = (x * .15, .35, -.9)
    P.aim(f, d, {'neck01': Euler((math.radians(-14), 0, 0)).to_quaternion(), 'head': Euler((math.radians(-34), 0, math.radians(7) * math.sin(t * 2)), 'XYZ').to_quaternion(), 'spine03': Euler((math.radians(-9), 0, 0)).to_quaternion()})


def fields(z=-2600., size=9000.):
    """Farmland seen from high up: patchwork of crops, hedges, woods and a few roads."""
    m = bpy.data.materials.new('fields'); m.use_nodes = True; g = G(m.node_tree); p = principled(m); P0 = g.n('ShaderNodeNewGeometry').outputs['Position']; at = lambda v, d: g.vmath('SCALE', v, scale=1 / d)
    pos = g.vmath('ADD', P0, g.vmath('SCALE', g.noise(at(P0, 1300), 1, 2).outputs[1], scale=260)); vo = g.n('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 1; g.put(vo.inputs[0], at(pos, 2300)); r = g.n('ShaderNodeSeparateColor'); g.put(r.inputs[0], vo.outputs['Color'])
    rot = g.n('ShaderNodeVectorRotate', rotation_type='Z_AXIS'); g.put(rot.inputs['Vector'], pos); g.put(rot.inputs['Angle'], g.math('MULTIPLY', r.outputs[0], 3.1)); v = rot.outputs[0]
    def brick(w, h, gap, off):   # field edges: random grey per field, and the line between fields
        b = g.n('ShaderNodeTexBrick', offset=off, squash=1.7, squash_frequency=3); g.put(b.inputs['Vector'], v)
        for k, x in (('Color1', (0, 0, 0, 1)), ('Color2', (1, 1, 1, 1)), ('Mortar', (.5, .5, .5, 1)), ('Scale', 1), ('Mortar Size', gap), ('Mortar Smooth', .2), ('Brick Width', w), ('Row Height', h)): b.inputs[k].default_value = x
        return b.outputs
    one = brick(430, 190, 3.5, .37); road = brick(2900, 1500, 3.2, .5); ra = g.n('ShaderNodeValToRGB'); ra.color_ramp.interpolation = 'CONSTANT'
    cols = [(.040, .068, .018), (.066, .092, .028), (.105, .108, .042), (.050, .082, .024), (.150, .128, .062), (.036, .058, .017), (.080, .066, .038), (.058, .094, .030)]
    for i, c in enumerate(cols): el = ra.color_ramp.elements[i] if i < 2 else ra.color_ramp.elements.new(i / len(cols)); el.position = i / len(cols); el.color = (*c, 1)
    g.put(ra.inputs[0], one[0]); fine = g.noise(at(P0, 55), 1, 8, .68).outputs[0]; big = g.noise(at(P0, 420), 1, 3).outputs[0]; c = g.vmath('SCALE', ra.outputs[0], scale=g.math('ADD', .45, g.math('ADD', g.math('MULTIPLY', fine, .6), g.math('MULTIPLY', big, .5))))
    leaf = g.mix(g.smooth(fine, .35, .65), (.008, .018, .006, 1), (.030, .050, .014, 1)); c = g.mix(g.math('MULTIPLY', one[1], g.smooth(fine, .38, .5)), c, leaf); wood = g.smooth(g.noise(at(P0, 1500), 1, 10, .62).outputs[0], .575, .59); c = g.mix(g.math('MULTIPLY', road[1], .8), g.mix(wood, c, leaf), (.20, .19, .175, 1))
    riv = g.math('SUBTRACT', 1, g.smooth(g.math('ABSOLUTE', g.math('SUBTRACT', g.noise(at(P0, 5200), 1, 5, .5).outputs[0], .47)), .0035, .0050)); c = g.mix(riv, c, (.030, .055, .065, 1)); c = g.vmath('SCALE', c, scale=g.math('SUBTRACT', 1.1, g.math('MULTIPLY', g.smooth(g.noise(at(P0, 1900), 1, 6, .55, 5.).outputs[0], .54, .60), .55)))   # cloud shadows
    g.put(p.inputs['Base Color'], c); g.put(p.inputs['Roughness'], g.mix(riv, (.95,) * 3 + (1,), (.15,) * 3 + (1,))); p.inputs['Specular IOR Level'].default_value = .15; g.put(p.inputs['Normal'], g.bump(g.math('ADD', g.math('MULTIPLY', wood, .8), g.math('MULTIPLY', fine, .6)), .7, 12.))
    return terrain('fields', -size * 3, size * 3, -size * 3, size * 3, 60, 60, lambda x, y: z + 320 * max(0, noise.noise(V((x / 7000, y / 7000, 2)))) * ease(math.hypot(x, y), 4000, 14000), m)


def falling(n, pack, wob=1., speed=1.):
    P = Person('sky'); P.fast(True); suit = P.part('worksuit'); q = coords(suit); hip = (P.rig.matrix_world @ P.rig.data.bones['root'].head_local).z; flutter(suit, .024, 9, 11, .010, np.where((abs(q[:, 0]) < .2) & (q[:, 2] > hip), .15 if pack else .5, 1.), stream=2.4, wind=(0, 1, 0), fold=.006); gear(P, pack)
    P.face(eyeSquintLeft=.3, eyeSquintRight=.3); P.rig.rotation_mode = 'XYZ'
    for f in range(0, n + 2): fall_pose(P, f, f / FPS * speed, wob)
    return P


def s4(n):   # a skydiver at the same speed
    sky(az=-125, strength=1.05); fields(); P = falling(n, True); hip = P.rig.data.bones['root'].head_local.z * P.rig.scale.z; c = Cam(30, 4.5)
    for f in range(0, n + 2):
        t = f / FPS; e = Euler((math.radians(90 + 5 * math.sin(t * 1.9)), math.radians(4 * math.sin(t * 1.4 + 1)), math.radians(8 * math.sin(t * .9)))); key(P.rig, f, rotation_euler=e, location=V((0, 0, .10 * math.sin(t * 2.3))) - e.to_matrix() @ V((0, 0, hip)))
        a = math.radians(-64 + 17 * f / n); c.key(f, (3.2 * math.cos(a), 3.2 * math.sin(a), .95 - .3 * f / n), (-.11, -.17, -.10), roll=-5 + 5 * f / n, shake=.09)
    pf = fx.Puffs(fx.puff_mat('cloud', (.95, .96, 1), 1.1, 1.8), c); r = random.Random(4)
    for i in range(4): a = r.uniform(1.6, 2.7); d = r.uniform(90, 190); pf.add(-6 + i * 20, (d * math.cos(a), d * math.sin(a), -70 - d * .25), (0, 0, 0), d * .12, d * .14, 80, .28, rise=VMAX)
    for _ in range(13):   # a layer of fair-weather clouds far below
        a, d, z = r.uniform(1.5, 3.1), r.uniform(1500, 7500), r.uniform(-1350, -1150)
        for _ in range(6): w = r.uniform(90, 210); pf.add(-3000, (d * math.cos(a) + r.gauss(0, 170), d * math.sin(a) + r.gauss(0, 170), z + r.uniform(0, 70) - VMAX * 100), (0, 0, 0), w, w, 20000, .95, .9, r.random() * 6, VMAX, 0)
    tag = Tag(c, '200 km/h', .24, YEL, f0=24, font=world.FONT)
    for f in range(0, n + 2): pf.key(f); q = c.o.matrix_basis; c.o.location = c.o.location; cam_at(c, f); tag.key(f, c.now @ V((0, 1.05, -3.0)))
    done(P, 38000)


def cam_at(c, f):
    """Read the camera's keyed place at frame f into c.now (without evaluating the whole scene)."""
    cb = c.o.animation_data.action.layers[0].strips[0].channelbags[0]; g = lambda p, i: cb.fcurves.find(p, index=i).evaluate(f); c.o.rotation_quaternion = [g('rotation_quaternion', i) for i in range(4)]; c.now = Matrix.Translation([g('location', i) for i in range(3)]) @ Quaternion([g('rotation_quaternion', i) for i in range(4)]).to_matrix().to_4x4()


def s5(n):   # the air as a wall: streamlines part around him, the push equals his weight
    sky(az=25); world.highway(-420, 200, 5, (-190, 40), (-190, 40)); P, k = runner(); y = go(P, k, n, u0=.1, lean=9); a = fx.airflow(64, 2, speed=16., width=.0055); c = Cam(38, 8)   # words stand in front of the air lines, so more depth in focus
    ar = fx.arrow('push', RED, .45, .07); ar.rotation_euler = -math.pi / 2, 0, 0; tag = Tag(c, 'AIR', .156, WHT, 14, 40, world.FONT); t2 = Tag(c, '= BODY WEIGHT', .129, YEL, 44, font=world.FONT)
    for f in range(0, n + 2):
        t = f / n; key(a, f, location=(0, y(f), 0)); b = .08 * math.sin(f * .55); L = max(.001, .95 * ease(f, 16, 26)); key(ar, f, location=(0, y(f) - .42 + b * .4, 1.24), scale=(min(1, L / .85) if L > .01 else 0, min(1, L / .85) if L > .01 else 0, L))
        c.key(f, (5.1 - .7 * ease(t), y(f) - 1.25 + .5 * t, 1.25), (0, y(f) - .28, 1.06), focus=(0, y(f), 1.2), shake=.04); cam_at(c, f); tag.key(f, c.now @ V((-.328, .234, -2.34))); t2.key(f, c.now @ V((0, .764, -2.34)))
    done(P)


def s6(n):   # skin rippling in slow motion
    sky(az=-58); world.highway(-420, 160, 6, (-60, 40), (-60, 20)); P, k = runner(slow=.35); E = V(P.body['eye'])
    hs = np.empty(len(P.body.data.vertices) * 3, np.float32); P.body.data.attributes['head_space'].data.foreach_get('vector', hs); q = hs.reshape(-1, 3) * (1, 1, 1); q[:, 0] = abs(q[:, 0]); w = np.zeros(len(q))
    for x, y_, z, r in ((.046, -.118, .672, .040), (.056, -.088, .640, .040), (.052, -.075, .690, .036), (.020, -.135, .628, .024)): w = np.maximum(w, 1 - (np.linalg.norm(q - (x, y_, z), axis=1) / r) ** 2)
    cheek = w * np.clip((.716 - q[:, 2]) / .02, 0, 1); print('CHEEK points', int((cheek > .2).sum()))
    flutter(P.body, .0058, 72, 4, .0008, cheek, .24, .5, (0, 1, 0), 0, 0, (.5, 1, .35)); P.face(eyeSquintLeft=.72, eyeSquintRight=.72, browDownLeft=.6, browDownRight=.6, mouthStretchLeft=.45, mouthStretchRight=.45, cheekSquintLeft=.4, cheekSquintRight=.4, noseSneerLeft=.25, noseSneerRight=.25, mouthClose=.0)
    y = go(P, k, n, u0=.2, slow=.35, v=VMAX); c = Cam(80, 2.8); sc = bpy.context.scene; hb = P.rig.pose.bones['head']; pos = []
    for f in range(0, n + 2): sc.frame_set(f); p = P.rig.matrix_world @ hb.matrix @ hb.bone.matrix_local.inverted() @ (P.body.matrix_parent_inverse @ P.body.matrix_basis @ E); pos.append(V((p.x, p.y - y(f), p.z)))
    m = sum(pos, V()) / len(pos)
    for f in range(0, n + 2): p = m.lerp(pos[f], .72) + V((0, y(f), 0)); t = f / n; c.key(f, p + V((.40 - .12 * t, -1.02 + .12 * t, -.03)), p + V((.006, 0, -.028)), roll=-4 + 3 * t, focus=p + V((.03, -.012, -.02)), shake=.012)
    done(P)


def s7(n):   # one footstep, slowed down so far that two hundredths of a second last two seconds
    sky(az=-40); world.highway(-120, 60, 7, (-40, 40), (-26, 14), tex='asphalt_02'); P, k = runner(slow=.06, wind=.8); a, b = touchdown(k); print('TOUCH', a, b); a += 1; b += 1 if b < 1 else 0; b = b if b > a else b + 1; sc = bpy.context.scene
    U = [a - .13 + (b - a + .27) * (lambda t: .62 * t + .38 * (t + .12 * math.sin(2 * math.pi * t)))(f / n) for f in range(0, n + 2)]; j = P.rig.pose.bones['toe1-1.L']; P.pose(0, k, (a + b) / 2, 0, 0, lean=6, travel=True); sc.frame_set(0); q = P.rig.matrix_world @ j.head; ox, oy = -q.x, -q.y; P.rig.animation_data_clear()
    for f in range(0, n + 2): P.pose(f, k, U[f], ox, oy, lean=6, travel=True)
    fa = next(f for f in range(n) if U[f] >= a); fb = next(f for f in range(n) if U[f] >= b); print('CONTACT frames', fa, fb); grit = mat('grit', (.10, .10, .105), .8); c = Cam(45, 5.6)
    fx.debris('grit', 420, (0, -.02, .004), fa, grit, (.3, 2.6), (.4, 2.7), .5, (.0010, .0042), slow=.16, seed=2, spot=.05); fx.debris('grit2', 260, (0, .03, .004), fb - 4, grit, (.3, 2.4), (.5, 3.2), 1.6, (.0010, .0038), slow=.16, seed=3, spot=.04)
    pf = fx.Puffs(fx.puff_mat('dust', (.62, .58, .52), .55, 2.4), c); r = random.Random(1)
    for i in range(16): w = r.random() * 6.28; pf.add(fa + r.uniform(0, 4) + (fb - fa - 2) * (i > 9), (r.gauss(0, .05), r.gauss(0, .08), .02), (math.cos(w) * .5, math.sin(w) * .5 + .5 * (i > 9), .10), .025, r.uniform(.10, .22), r.uniform(45, 75), r.uniform(.25, .5), .5, r.random() * 6, .02)
    tag = Tag(c, '0.02\nseconds', .046, YEL, 62, font=world.FONT)
    for f in range(0, n + 2): t = ease(f / n); c.key(f, (.92 - .16 * t, -.62 + .10 * t, .095 + .03 * t), (.0, .03, .135), focus=(.03, -.03, .06), shake=.004); pf.key(f); cam_at(c, f); tag.key(f, c.now @ V((-.142, .065, -1.02)))
    done(P)


def s8a(n):   # a real sprinter lands: five times body weight
    sky('qwantani_mid_morning_puresky', az=-38); world.track(8, 110); L, k = runner('leo', '09_03', .25, slow=.15); a, b = touchdown(k, 'Right'); a += 1; b += 1 if b < 1 else 0; b = b if b > a else b + 1; sc = bpy.context.scene
    U = [float(np.mean(np.interp(np.arange(f - 6, f + 7), (-10, 36, n + 8), (a - .24, a, b + .06)))) for f in range(0, n + 2)]; j = L.rig.pose.bones['toe1-1.R']; L.pose(0, k, (a + b) / 2, 0, 0, lean=7, travel=True); sc.frame_set(0); q = L.rig.matrix_world @ j.head; ox, oy = .61 - q.x, -q.y; L.rig.animation_data_clear()
    by = []
    for f in range(0, n + 2): L.pose(f, k, U[f], ox, oy, lean=7, travel=True); by.append(L.rig.location.y)
    fa = next(f for f in range(n) if U[f] >= a); fe = next((f for f in range(n) if U[f] >= b), n); print('LAND', fa, 'OFF', fe); c = Cam(35, 4); ar = fx.arrow('force', RED, .45, .062); tag = Tag(c, '5x BODY WEIGHT', .165, YEL, max(fa + 6, 50), font=world.FONT); gm = mat('crumb', (.30, .06, .035), .8); fx.debris('crumb', 260, (.61, 0, .004), fa, gm, (.3, 2.2), (.4, 2.2), .6, (.001, .0045), slow=.22, seed=5, spot=.05)
    for f in range(0, n + 2):
        g = ease(f, fa, fa + 9) * (1 + .03 * math.sin(f * .7)) * (1 - ease(f, fe - 4, fe + 3)) * .68; key(ar, f, location=(.34, -.32, g + .01), scale=(min(1, g / .62), min(1, g / .62), max(g, .001)) if g > .01 else (0, 0, 0)); t = ease(f / n); d = .6 * (by[f] - by[fa])
        c.key(f, (3.5 - .55 * t, -2.35 + .3 * t + d, .55), (.56, .02 + d, .98 + .10 * t), focus=(.7, by[f] - by[fa], .7), shake=.012); cam_at(c, f); tag.key(f, c.now @ V((0, 1.15, -3.0)))
    done(L)


def s8b(n):   # the same run without skin: which muscles take it
    sky(az=-52); world.highway(-420, 120, 9, (-120, 30), (-120, 30)); P, k = runner('muscle', wind=0, shoes='muscle'); sl = .30; y = go(P, k, n, slow=sl, u0=.52); c = Cam(37, 4); sc = bpy.context.scene; T = Tag(c, 'THIGH', .10, YEL, 5, font=world.FONT); C = Tag(c, 'CALF', .10, YEL, 14, font=world.FONT); st = mat('lead', (1, 1, 1), .5, Emission_Color=(1, 1, 1, 1), Emission_Strength=1.); st['haze'] = 1; ln = [tube('lead', (0, 0, 0), (0, 0, 1), .0045, st, 8) for _ in range(2)]
    for l in ln: l.visible_shadow = False; l.rotation_mode = 'QUATERNION'
    pt = []
    for f in range(0, n + 2): sc.frame_set(f); W = P.rig.matrix_world; b = P.rig.pose.bones; pt.append((W @ b['upperleg01.L'].head.lerp(b['upperleg01.L'].tail, .55), W @ b['lowerleg01.L'].head.lerp(b['lowerleg01.L'].tail, .3)))
    for f in range(0, n + 2):
        t = f / n; c.key(f, (2.4, y(f) - 1.4 + .5 * t, .62), (.02, y(f) + .24, .74), focus=(.1, y(f), .7), shake=.02); cam_at(c, f)
        for g, l, p, (dy, z), f0 in ((T, ln[0], pt[f][0], (.82, 1.04), 5), (C, ln[1], pt[f][1], (.90, .30), 14)):   # names stand still in the picture, only the pointer follows the muscle
            e = V((.12, y(f) + dy, z)); g.key(f, e); p = p + V((.06, .03, 0)); v = e + V((0, -.155 if g is T else -.125, 0)) - p; key(l, f, location=p, rotation_quaternion=v.to_track_quat('Z', 'Y'), scale=(1, 1, v.length) if f >= f0 + 2 else (0, 0, 0))
    done(P)


def skids(xs, y0, m):
    v, f = [], []
    for x in xs: i = len(v); v += [(x - .11, 0, .006), (x + .11, 0, .006), (x + .11, -1, .006), (x - .11, -1, .006)]; f.append((i, i + 1, i + 2, i + 3))
    o = mesh('skid', v, f, m); o.location.y = y0; return o


def skid_mat():
    m = mat('rubber', (.010, .010, .011), .62); g = G(m.node_tree); pos = g.n('ShaderNodeNewGeometry').outputs['Position']; p = g.vmath('MULTIPLY', pos, (1, .06, 1)); g.put(principled(m).inputs['Alpha'], g.math('MULTIPLY', g.smooth(g.noise(p, 26, 5, .6).outputs[0], .25, .6), .88)); return m


def brake(n, x, y0, v0, a, c, smoke_every=2, seed=3, carry=(.62, .8)):
    """Red car under full braking: nose dives, tyres smoke, black marks grow behind it. Returns y(f)."""
    R = CarFile('red'); W = [(w.location.copy(), r) for w, r in R.wheels]; tr = abs(W[0][0].x); yf = min(w.y for w, _ in W); yr = max(w.y for w, _ in W); stop = v0 / a
    y = lambda f: (lambda t: y0 - (v0 * t - .5 * a * t * t))(min((f - 1) / FPS, stop)); sk = skids((x - tr, x + tr), 0, skid_mat()); pf = fx.Puffs(fx.puff_mat('smoke', (.86, .87, .9), .8, 2.), c); r = random.Random(seed)
    for f in range(0, n + 2):
        tt = (f - 1) / FPS - stop; R.key(f, x, y(f), 1.7 * ease(f, -6, 5) if tt < 0 else 1.7 * math.exp(-tt * 5) * math.cos(tt * 11), spun=-y(f) * .35); key(sk, f, location=(x * 0, y0 + 40, 0), scale=(1, max(.01, y0 + 40 - (y(f) + yf)), 1))
        if f % smoke_every == 0 and tt < 0:
            for sx in (-1, 1):
                for wy in (yf, yr): pf.add(f, (x + sx * tr + r.gauss(0, .05), y(f) + wy + .2, .10), (sx * 1.5 + r.gauss(0, .4), -v0 * r.uniform(*carry), .5), .12, r.uniform(.8, 1.9), r.uniform(34, 62), r.uniform(.4, .75), .2, r.random() * 6, .9)
    return y, pf


def s9a(n):
    sky(az=-52); world.highway(-420, 160, 10, (-130, 60), (-120, 40), lamps=False); c = Cam(32, 4); y, pf = brake(n, 0, 0, VMAX, 8.6, c); drive(CarFile('white'), n, -3.6, 34, 26)
    for f in range(0, n + 2): t = f / n; c.key(f, (3.3 - .5 * t, y(f) - 6.9 + .5 * t, .95), (-.05, y(f) + .2, .72), roll=-3, focus=(.5, y(f) - 2, .6), shake=.07); pf.key(f)
    done()


def s9b(n):   # it stops only after 140 metres
    sky(az=-58); world.highway(-260, 700, 11, (-190, 60), (-172, 30)); c = Cam(33, 6); T = 1.52; D = 13.2; v0 = 2 * D / T; y, pf = brake(n, 0, -140 + 2.2 + D, v0, v0 / T, c, 2, 5, (.15, .4)); w = paint_mat('mark', (.95, .80, .10), .30); z = .008
    for d in range(10, 141, 10): quads('m', [(-1.75, 1.75, -d - .11, -d + .11)], z, w)
    for d in (50, 100, 120, 130): text(f'{d} m', 1.15, w, (3.25, -d + .1, z), extrude=0, font=world.FONT)
    text('140 m', 1.75, w, (0, -141.6, z), extrude=0, font=world.FONT)
    for f in range(0, n + 2): t = ease(f / n); c.key(f, (5.4 - 1.2 * t, -153.5 + 2.2 * t, 4.4 + 1.4 * t), (.75, -138.5 + .5 * t, .1), focus=(0, max(y(f), -140) if y(f) < -128 else -134, .7), shake=.05); pf.key(f)
    done()


def s10a(n):   # the wall
    sky(az=-40); world.highway(-300, 120, 12, (-90, 40), (-80, 20), lamps=False); P, k = runner(); wy = -VMAX * (n - 1) / FPS - 1.35; y = go(P, k, n, u0=.35); H = 3.6
    br = ground('bricks', 'red_brick_03', 1.7, (1, .92, .88), .18, .02); boxes('wall', [((-.6, wy - .3, H / 2), (15.6, .6, H))], br); boxes('cope', [((-.6, wy - .3, H + .06), (15.9, .78, .14))], ground('cope', 'concrete_wall_008', 1.6, (.9, .9, .88), .2, .01), .02); c = Cam(26, 4)
    for f in range(0, n + 2): t = f / n; c.key(f, (.85 - .2 * t, y(f) + 3.3 - .9 * t, 1.62), (-.12, y(f) - 5, 1.5), roll=3 - 4 * t, focus=(0, y(f), 1.2), shake=.08)
    done(P)


def track(x): return 16 + 5 * math.sin(x / 23)


def field_paint(g, pos, c, r):
    """Dry patches and a worn farm track across the field, so it reads as a real place from the air."""
    p = g.n('ShaderNodeSeparateXYZ'); g.put(p.inputs[0], pos); dry = g.smooth(g.noise(pos, .045, 5, .6).outputs[0], .48, .66); c = g.mix(g.math('MULTIPLY', dry, .55), c, (.115, .10, .04, 1))
    y = g.math('ADD', 16, g.math('MULTIPLY', 5, g.math('SINE', g.math('DIVIDE', p.outputs[0], 23)))); d = g.math('ABSOLUTE', g.math('SUBTRACT', p.outputs[1], y)); d = g.math('ADD', d, g.math('MULTIPLY', g.math('SUBTRACT', g.noise(pos, 1.3, 4).outputs[0], .5), .9))
    rut = g.math('MULTIPLY', g.math('SUBTRACT', 1, g.smooth(d, 1.15, 1.7)), g.smooth(d, .15, .55)); return g.mix(g.math('MULTIPLY', rut, .9), c, (.17, .118, .070, 1)), r


def meadow(seed=1, R=46, cam=(0, 0), near=22, grass=52000, clear=None):
    """Open field ringed by trees; also looks right from a hundred metres up. clear = (x0, x1, y0, y1) without grass, under a blanket."""
    r = random.Random(seed); h = lambda x, y: .55 * noise.noise(V((x / 19, y / 19, seed))) + .12 * noise.noise(V((x / 5, y / 5, seed))) + 1.5 * ease(math.hypot(x, y), R, R * 3) * (1 + noise.noise(V((x / 60, y / 60, 3))))
    terrain('meadow', -420, 420, -420, 420, 340, 340, h, ground('meadow', 'leafy_grass', 3.4, (.155, .245, .085), .5, .05, extra=field_paint)); fields(-6, 1500); world.hills(-1900, 1900, (330, 2300), seed, height=120)
    G1 = world.plants('grass_medium_01', '_LOD1$', .05, .8) + world.plants('grass_medium_02', '_[a-z]$|LOD1', .1, .9); world.leaf_light(G1); pts = []
    for _ in range(grass): a, d = r.random() * 6.283, near * r.random() ** .75; x, y = cam[0] + d * math.cos(a), cam[1] + d * math.sin(a); pts.append((x, y, h(x, y) - .02, r.random() * 6.3, r.uniform(.6, 1.35), r.randrange(len(G1))))
    for _ in range(grass // 2): a, d = r.random() * 6.283, near + (R * 2.2 - near) * r.random() ** .8; x, y = cam[0] + d * math.cos(a), cam[1] + d * math.sin(a); pts.append((x, y, h(x, y) - .04, r.random() * 6.3, r.uniform(1.2, 2.3), r.randrange(len(G1))))   # bigger, sparser tufts further out: no visible edge
    if clear: pts = [p for p in pts if not (clear[0] < p[0] < clear[1] and clear[2] < p[1] < clear[3])]
    scatter('grass', G1, pts); T = world.tree_set(); pts = []
    for _ in range(1500):
        a, d = r.random() * 6.283, r.uniform(R, 330); x, y = d * math.cos(a), d * math.sin(a)
        if noise.noise(V((x / 55, y / 55, seed + 9))) > -.05 or d < R + 14:
            if abs(y - track(x)) < 4: continue
            i = r.randrange(len(T)); pts.append((x, y, h(x, y) - .1, r.random() * 6.3, r.uniform(.8, 1.4) * T[i][1], i))
    scatter('trees', [t for t, _ in T], pts); S1 = world.plants('shrub_02', 'LOD1', .3, 3); world.leaf_light(S1); scatter('shrubs', S1, [(x, y, h(x, y) - .05, r.random() * 6, r.uniform(.6, 1.3), r.randrange(len(S1))) for _ in range(700) for a, d in [(r.random() * 6.283, r.uniform(R * .8, 200))] for x, y in [(d * math.cos(a), d * math.sin(a))]]); return h


def s10b(n):   # no parachute, ground coming up
    sky(az=200, strength=.9); meadow(3, 40, near=1, grass=50); P = falling(n, False, 2.4, 1.5); hip = P.rig.data.bones['root'].head_local.z * P.rig.scale.z; c = Cam(23, 4.5); z = lambda f: 118 - VMAX * (f - 1) / FPS
    for f in range(0, n + 2):
        t = f / FPS; e = Euler((math.radians(90 + 13 * math.sin(t * 3.1)), math.radians(12 * math.sin(t * 2.4 + 1)), math.radians(-10 + 26 * t))); key(P.rig, f, rotation_euler=e, location=V((0, 0, z(f))) - e.to_matrix() @ V((0, 0, hip)))
        c.key(f, (.75, 1.0, z(f) + 3.0 - .3 * t), (0, .10, z(f) - .3), roll=-8 + 10 * t, focus=(0, 0, z(f)), shake=.10)
    done(P, 3000)


def s10c(n):   # far away in the field: a thump and a cloud of dust, nothing else
    sky(az=-40, strength=1.); h = meadow(3, 40, (3, -19), 22, 170000); hit = 12; P = falling(n, False, 2., 1.); hip = P.rig.data.bones['root'].head_local.z * P.rig.scale.z; c = Cam(45, 5.6); z0 = h(0, 0)
    for f in range(0, n + 2): z = max(z0 + .1 + VMAX * (hit - f) / FPS, z0 - 3); e = Euler((math.radians(84), math.radians(8), math.radians(35))); key(P.rig, f, rotation_euler=e, location=V((0, 0, z)) - e.to_matrix() @ V((0, 0, hip)))
    dirt = mat('dirt', (.075, .045, .022), .95); fx.debris('clods', 420, (0, 0, z0 + .05), hit, dirt, (1, 7.5), (2.5, 10.5), 0, (.015, .085), seed=4, spot=.3); r = random.Random(6)
    dust = [fx.Puffs(fx.puff_mat('dust%d' % i, col, .95, 2.1), c) for i, col in enumerate(((.20, .155, .105), (.34, .28, .20), (.50, .43, .33)))]
    for i in range(34): a = r.random() * 6.283; s = r.uniform(.1, 1.9); up = r.uniform(1., 9.5) * (1 - s / 3); r.choice(dust).add(hit + r.uniform(0, 5), (r.gauss(0, .25), r.gauss(0, .25), z0 + .2), (math.cos(a) * s, math.sin(a) * s, up), .22, r.uniform(.45, 1.25), r.uniform(50, 100), r.uniform(.5, .95), .65, r.random() * 6, r.uniform(.1, .5), r.uniform(-.4, .4))   # the column
    for i in range(26): a = r.random() * 6.283; s = r.uniform(2., 7.); r.choice(dust[1:]).add(hit + r.uniform(0, 2), (math.cos(a) * .3, math.sin(a) * .3, z0 + .15), (math.cos(a) * s, math.sin(a) * s, r.uniform(.2, 1.)), .2, r.uniform(.35, .85), r.uniform(40, 80), r.uniform(.4, .75), .8, r.random() * 6, r.uniform(.05, .2), r.uniform(-.3, .3))   # the skirt along the grass
    for f in range(0, n + 2):
        t = f / n; k = .5 * math.exp(-max(f - hit, 0) / 6) * (f >= hit); c.key(f, (3 - .4 * t, -19 + 1.2 * t, h(3, -19) + 1.15), (0, 0, z0 + 2.9 - .7 * ease(t)), focus=(0, 0, z0 + 1), shake=.03 + k); [d.key(f) for d in dust]
    done(P); bpy.context.scene.view_settings.exposure = .5   # backlit field: lift it to match the other shots


def placed(fn, loc, turn):
    """Build something at the origin, then put all of it at loc turned by turn (radians)."""
    old = set(bpy.data.objects); fn(); e = link(bpy.data.objects.new('group', None))
    for o in [o for o in bpy.data.objects if o not in old and o is not e]: o.parent = e
    e.location = loc; e.rotation_euler = 0, 0, turn; return e
