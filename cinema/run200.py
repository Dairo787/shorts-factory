"""What If You Could Run at 200 km/h? One function per shot. Each builds its whole set, keys every frame (1..n) and returns
nothing; render.py then renders any frames of it. Speeds are true to scale: 200 km/h = 55.6 m/s."""
from lib import *
import fx, world

VMAX = 200 / 3.6
RED, YEL, WHT = (1, .12, .06), (1, .72, .08), (1, 1, 1)
SHOTS = [
    # name, first and end frame in the video (30 fps); cuts sit just before the line they belong to
    ('s1', 0, 79), ('s2', 79, 176), ('s3a', 176, 221), ('s3b', 221, 264), ('s4', 264, 339), ('s5', 339, 421), ('s6', 421, 482),
    ('s7', 482, 583), ('s8a', 583, 684), ('s8b', 684, 732), ('s9a', 732, 781), ('s9b', 781, 845), ('s10a', 845, 873), ('s10b', 873, 922), ('s10c', 922, 980)]
SPRINT = {'UpLeg': 1.28, 'Leg': 1.16, 'Arm': 1.22, 'ForeArm': 1.1}


def runner(name='max', clip='09_03', wind=1., power=SPRINT, shoes='shoe|sneaker|tennis', slow=1.):
    """Load a person ready to sprint: captured run pushed to full stride, shoes measured to the ground, clothes in the wind."""
    P = Person(name); k = Clip(clip); P.power = power; P.fast(True); print('LIFT', name, round(P.ground(k, shoes), 3), 'low', [round(x, 3) for x in P.low], flush=True)
    for o in P.parts:
        if wind and re.search('tshirt|tank', o.name): flutter(o, .017 * wind, 7, 6, .006, cloth_weight(o), slow=slow, stream=1.6)
        elif wind and re.search('short', o.name): flutter(o, .013 * wind, 8, 6, .004, cloth_weight(o, .5), slow=slow, stream=1.6)
    P.face(browDownLeft=.35, browDownRight=.35, eyeSquintLeft=.4, eyeSquintRight=.4); return P, k


def go(P, k, n, v=VMAX, rate=2.6, x=0, y0=0, u0=0, lean=6, slow=1.):
    """Run for n frames; returns y(f)."""
    y = lambda f: y0 - v * slow * (f - 1) / FPS
    for f in range(0, n + 2): P.pose(f, k, u0 + rate * slow * f / FPS, x, y(f), lean=lean, tweak={'head': Euler((math.radians(-lean - 5), 0, 0)).to_quaternion()})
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
    sky(az=-52); world.highway(-420, 200, 1, (-170, 60), (-175, 45)); P, k = runner(); y = go(P, k, n)
    for m, x, f in (('grey', -3.6, 17), ('white', 3.6, 40), ('van', -3.6, 63)): passing(CarFile(m), n, x, f)
    c = Cam(28, 3.2)
    for f in range(0, n + 2): t = f / n; c.key(f, (1.25 - .5 * t, y(f) - 3.35 + .75 * ease(t), .52 + .12 * t), (-.05, y(f), 1.08), roll=-3, focus=(0, y(f) - .1, 1.4), shake=.05)
    done(P)


def s2(n):   # the fastest human: a real sprint on a track, 45 km/h
    sky('qwantani_mid_morning_puresky', az=-38); world.track(); v = 45 / 3.6; L, a = runner('leo', '09_03', .35); K, b = runner('kai', '09_06', .35); y = go(L, a, n, v, 2.25, .61, 0, .1, 8); go(K, b, n, v * .985, 2.2, -1.83, .55, .6, 8)
    placed(lambda: world.led('45', 0, 0, 1.75, 1.25, -1, sub='km/h'), (-7.6, -24.5, 0), math.radians(40)); c = Cam(35, 3.2)
    for f in range(0, n + 2): t = f / n; c.key(f, (3.9 - .5 * t, y(f) - 4.1 + .5 * t, 1.0), (-.35, y(f) + .1, 1.02), focus=(.6, y(f), 1.3), shake=.03)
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


def gear(P, pack=True, helmet=(.62, .06, .02)):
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
    out = [shell('helmet', .093, .112, .121, lambda a, b: b > 24 or (a > 66 and b > -38), mat('helmet', helmet, .28, 0, 1.), .011)]
    out += [shell('frame', .0885, .119, .13, lambda a, b: a < 72 and -16 < b < 13, mat('frame', (.02, .02, .022), .5), .006), shell('lens', .090, .124, .13, lambda a, b: a < 60 and -12 < b < 9, mat('lens', (.03, .012, .004), .06, .6, 1.), .003)]
    head = P.rig.pose.bones['head']; spine = P.rig.pose.bones['spine01']
    def fix(o, b):   # rigidly attach to a bone in the rest pose
        o.parent = P.rig; o.parent_type = 'BONE'; o.parent_bone = b.name; o.matrix_world = Matrix(); bpy.context.view_layer.update(); T = P.rig.matrix_world @ b.bone.matrix_local @ Matrix.Translation((0, b.bone.length, 0)); o.matrix_parent_inverse = T.inverted(); o.matrix_basis = Matrix()
    for o in out: fix(o, head)
    if pack:
        a = P.rig.matrix_world @ spine.bone.head_local; m = mat('pack', (.018, .02, .025), .75); st = mat('strap', (.55, .10, .01), .7)
        for q, r, w in (((0, a.y + .235, a.z + .02), (.31, .15, .47), m), ((0, a.y + .315, a.z + .05), (.22, .03, .30), m), ((0, a.y + .333, a.z + .05), (.225, .012, .045), st)): o = boxes('pack', [(q, r)], w, .035 if r[1] > .05 else .008); o.data.shade_smooth(); fix(o, spine)


def fall_pose(P, f, t, wob=1.):
    """Belly-to-earth arch with small corrections, limbs never still."""
    w = lambda i: math.sin(t * 5.1 + i * 2.1) * .05 * wob + math.sin(t * 8.3 + i) * .025 * wob; d = {}
    for sd, x, i in (('L', 1, 0), ('R', -1, 3)):
        d[f'upperarm01.{sd}'] = (x * .92, .26 + w(i), .22 + w(i + 1)); d[f'lowerarm01.{sd}'] = (x * .52, .34 + w(i + 1), .80); d[f'wrist.{sd}'] = (x * .35, .05 + w(i + 2), .95); d[f'upperleg01.{sd}'] = (x * .30, .16 + w(i), -1); d[f'lowerleg01.{sd}'] = (x * .20, .72 + w(i + 2) * 1.5, -.75); d[f'foot.{sd}'] = (x * .15, .35, -.9)
    P.aim(f, d, {'head': Euler((math.radians(-24), 0, math.radians(6) * math.sin(t * 2)), 'XYZ').to_quaternion(), 'spine03': Euler((math.radians(-9), 0, 0)).to_quaternion()})


def fields(z=-2600., size=9000.):
    """Farmland seen from high up: patchwork of crops, hedges, woods and a few roads."""
    m = bpy.data.materials.new('fields'); m.use_nodes = True; g = G(m.node_tree); p = principled(m); pos = g.vmath('SCALE', g.n('ShaderNodeNewGeometry').outputs['Position'], scale=1 / 420); pos = g.vmath('ADD', pos, g.vmath('SCALE', g.noise(pos, .7, 3).outputs[1], scale=.55))
    vo = g.n('ShaderNodeTexVoronoi', distance='MANHATTAN'); g.put(vo.inputs[0], pos); ed = g.n('ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE'); g.put(ed.inputs[0], pos); r = g.n('ShaderNodeSeparateColor'); g.put(r.inputs[0], vo.outputs['Color'])
    ra = g.n('ShaderNodeValToRGB'); ra.color_ramp.interpolation = 'CONSTANT'; cols = [(.045, .085, .018), (.12, .12, .035), (.028, .060, .014), (.20, .155, .06), (.065, .11, .022), (.11, .075, .04), (.036, .075, .02)]
    for i, c in enumerate(cols): el = ra.color_ramp.elements[i] if i < 2 else ra.color_ramp.elements.new(i / len(cols)); el.position = i / len(cols); el.color = (*c, 1)
    g.put(ra.inputs[0], r.outputs[0]); fine = g.noise(pos, 26, 8, .7).outputs[0]; row = g.n('ShaderNodeTexWave'); g.put(row.inputs[0], pos); row.inputs['Scale'].default_value = 14; row.inputs['Distortion'].default_value = 1.2
    c = g.vmath('SCALE', ra.outputs[0], scale=g.math('ADD', .62, g.math('ADD', g.math('MULTIPLY', fine, .6), g.math('MULTIPLY', row.outputs[1], .12)))); wood = g.smooth(g.noise(pos, 1.7, 9, .62, 4.).outputs[0], .57, .60); c = g.mix(wood, c, g.mix(fine, (.008, .022, .006, 1), (.03, .055, .014, 1)))
    c = g.mix(g.math('SUBTRACT', 1, g.smooth(ed.outputs[0], .012, .035)), c, (.018, .036, .010, 1)); g.put(p.inputs['Base Color'], c); p.inputs['Roughness'].default_value = .95; p.inputs['Specular IOR Level'].default_value = .1; g.put(p.inputs['Normal'], g.bump(g.math('ADD', g.math('MULTIPLY', wood, 1.), g.math('MULTIPLY', fine, .5)), .8, 14.))
    return terrain('fields', -size * 3, size * 3, -size * 3, size * 3, 60, 60, lambda x, y: z + 320 * max(0, noise.noise(V((x / 7000, y / 7000, 2)))) * ease(math.hypot(x, y), 4000, 14000), m)


def falling(n, pack, wob=1., speed=1.):
    P = Person('sky'); P.fast(True); gear(P, pack); suit = P.part('worksuit'); flutter(suit, .024, 9, 11, .010, stream=2.4, wind=(0, 1, 0), fold=.006)
    P.face(eyeSquintLeft=.3, eyeSquintRight=.3); P.rig.rotation_mode = 'XYZ'
    for f in range(0, n + 2): fall_pose(P, f, f / FPS * speed, wob)
    return P


def s4(n):   # a skydiver at the same speed
    sky(az=-125, strength=1.05); fields(); P = falling(n, True); hip = P.rig.data.bones['root'].head_local.z * P.rig.scale.z; c = Cam(35, 4.5)
    for f in range(0, n + 2):
        t = f / FPS; e = Euler((math.radians(90 + 5 * math.sin(t * 1.9)), math.radians(4 * math.sin(t * 1.4 + 1)), math.radians(8 * math.sin(t * .9)))); key(P.rig, f, rotation_euler=e, location=V((0, 0, .10 * math.sin(t * 2.3))) - e.to_matrix() @ V((0, 0, hip)))
        a = math.radians(-58 + 17 * f / n); c.key(f, (3.15 * math.cos(a), 3.15 * math.sin(a), 1.75 - .35 * f / n), (0, -.12, -.12), roll=-5 + 5 * f / n, shake=.09)
    pf = fx.Puffs(fx.puff_mat('cloud', (.95, .96, 1), 1.1, 1.8), c); r = random.Random(4)
    for i in range(11): a = r.uniform(.6, 2.9); d = r.uniform(38, 150); pf.add(-10 + i * 8, (d * math.cos(a), d * math.sin(a), -62 - d * .35), (0, 0, 0), d * .16, d * .19, 80, .85, rise=VMAX)
    tag = Tag(c, '200 km/h', .24, YEL, f0=24, font=world.FONT)
    for f in range(0, n + 2): pf.key(f); q = c.o.matrix_basis; c.o.location = c.o.location; cam_at(c, f); tag.key(f, c.now @ V((0, .74, -3.0)))
    done(P, 16000)


def cam_at(c, f):
    """Read the camera's keyed place at frame f into c.now (without evaluating the whole scene)."""
    cb = c.o.animation_data.action.layers[0].strips[0].channelbags[0]; g = lambda p, i: cb.fcurves.find(p, index=i).evaluate(f); c.o.rotation_quaternion = [g('rotation_quaternion', i) for i in range(4)]; c.now = Matrix.Translation([g('location', i) for i in range(3)]) @ Quaternion([g('rotation_quaternion', i) for i in range(4)]).to_matrix().to_4x4()


def s5(n):   # the air as a wall: streamlines part around him, the push equals his weight
    sky(az=25); world.highway(-420, 200, 5, (-190, 40), (-190, 40)); P, k = runner(); y = go(P, k, n, u0=.1, lean=9); a = fx.airflow(90, 2, speed=16.); c = Cam(38, 4.5)
    ar = fx.arrow('push', RED, 1.4, .085); ar.rotation_euler = -math.pi / 2, 0, 0; tag = Tag(c, 'AIR', .19, WHT, 14, 40, world.FONT); t2 = Tag(c, '= BODY WEIGHT', .165, YEL, 44, font=world.FONT)
    for f in range(0, n + 2):
        t = f / n; key(a, f, location=(0, y(f), 0)); b = .08 * math.sin(f * .55); L = max(.001, .95 * ease(f, 16, 26)); key(ar, f, location=(0, y(f) - .42 + b * .4, 1.24), scale=(1 if L > .01 else 0, 1 if L > .01 else 0, L))
        c.key(f, (5.1 - .7 * ease(t), y(f) - 1.25 + .5 * t, 1.25), (0, y(f) - .28, 1.06), focus=(0, y(f), 1.2), shake=.04); cam_at(c, f); tag.key(f, (.05, y(f) - .98, 1.52)); t2.key(f, (.05, y(f) - .72, 2.07))
    done(P)


def s6(n):   # skin rippling in slow motion
    sky(az=-58); world.highway(-420, 160, 6, (-60, 40), (-60, 20)); P, k = runner(slow=.35); E = V(P.body['eye'])
    hs = np.empty(len(P.body.data.vertices) * 3, np.float32); P.body.data.attributes['head_space'].data.foreach_get('vector', hs); q = hs.reshape(-1, 3) * (1, 1, 1); q[:, 0] = abs(q[:, 0]); w = np.zeros(len(q))
    for x, y_, z, r in ((.046, -.118, .672, .040), (.056, -.088, .640, .040), (.052, -.075, .690, .036), (.020, -.135, .628, .024)): w = np.maximum(w, 1 - (np.linalg.norm(q - (x, y_, z), axis=1) / r) ** 2)
    cheek = w * np.clip((.716 - q[:, 2]) / .02, 0, 1); print('CHEEK points', int((cheek > .2).sum()))
    flutter(P.body, .0062, 62, 5.5, .0012, cheek, .9, .5, (0, 1, 0), 0); P.face(eyeSquintLeft=.72, eyeSquintRight=.72, browDownLeft=.6, browDownRight=.6, mouthStretchLeft=.45, mouthStretchRight=.45, cheekSquintLeft=.4, cheekSquintRight=.4, noseSneerLeft=.25, noseSneerRight=.25, mouthClose=.0)
    y = go(P, k, n, u0=.2, slow=.35, v=VMAX); c = Cam(80, 2.8); sc = bpy.context.scene; hb = P.rig.pose.bones['head']; pos = []
    for f in range(0, n + 2): sc.frame_set(f); p = P.rig.matrix_world @ hb.matrix @ hb.bone.matrix_local.inverted() @ (P.rig.matrix_world.inverted() @ P.body.matrix_world @ E); pos.append(V((p.x, p.y - y(f), p.z)))
    m = sum(pos, V()) / len(pos)
    for f in range(0, n + 2): p = m.lerp(pos[f], .72) + V((0, y(f), 0)); t = f / n; c.key(f, p + V((.40 - .12 * t, -1.02 + .12 * t, -.03)), p + V((.006, 0, -.028)), roll=-4 + 3 * t, focus=p + V((.03, -.012, -.02)), shake=.012)
    done(P)


def s7(n):   # one footstep, slowed down so far that two hundredths of a second last two seconds
    sky(az=-40); world.highway(-120, 60, 7, (-40, 40), (-26, 14)); P, k = runner(slow=.06, wind=.8); a, b = touchdown(k); print('TOUCH', a, b); a += 1; b += 1 if b < 1 else 0; b = b if b > a else b + 1; sc = bpy.context.scene
    U = [a - .13 + (b - a + .27) * (lambda t: .62 * t + .38 * (t + .12 * math.sin(2 * math.pi * t)))(f / n) for f in range(0, n + 2)]; j = P.rig.pose.bones['toe1-1.L']; P.pose(0, k, (a + b) / 2, 0, 0, lean=6, travel=True); sc.frame_set(0); q = P.rig.matrix_world @ j.head; ox, oy = -q.x, -q.y; P.rig.animation_data_clear()
    for f in range(0, n + 2): P.pose(f, k, U[f], ox, oy, lean=6, travel=True)
    fa = next(f for f in range(n) if U[f] >= a); fb = next(f for f in range(n) if U[f] >= b); print('CONTACT frames', fa, fb); grit = mat('grit', (.10, .10, .105), .8); c = Cam(45, 5.6)
    fx.debris('grit', 420, (0, -.02, .004), fa, grit, (.3, 2.6), (.4, 2.7), .5, (.0010, .0042), slow=.16, seed=2, spot=.05); fx.debris('grit2', 260, (0, .03, .004), fb - 4, grit, (.3, 2.4), (.5, 3.2), 1.6, (.0010, .0038), slow=.16, seed=3, spot=.04)
    pf = fx.Puffs(fx.puff_mat('dust', (.62, .58, .52), .55, 2.4), c); r = random.Random(1)
    for i in range(16): w = r.random() * 6.28; pf.add(fa + r.uniform(0, 4) + (fb - fa - 2) * (i > 9), (r.gauss(0, .05), r.gauss(0, .08), .02), (math.cos(w) * .5, math.sin(w) * .5 + .5 * (i > 9), .10), .025, r.uniform(.10, .22), r.uniform(45, 75), r.uniform(.25, .5), .5, r.random() * 6, .02)
    tag = Tag(c, '0.02 seconds', .058, YEL, 56, font=world.FONT)
    for f in range(0, n + 2): t = ease(f / n); c.key(f, (.92 - .16 * t, -.62 + .10 * t, .095 + .03 * t), (.0, .03, .135), focus=(.03, -.03, .06), shake=.004); pf.key(f); cam_at(c, f); tag.key(f, c.now @ V((0, .245, -1.02)))
    done(P)


def s8a(n):   # a real sprinter lands: five times body weight
    sky('qwantani_mid_morning_puresky', az=-38); world.track(8, 110); L, k = runner('leo', '09_03', .25, slow=.15); a, b = touchdown(k, 'Right'); a += 1; b += 1 if b < 1 else 0; b = b if b > a else b + 1; sc = bpy.context.scene
    U = [a - .30 + (b - a + .40) * (f / n + .10 * math.sin(2 * math.pi * f / n) / 6.28 * 3) for f in range(0, n + 2)]; j = L.rig.pose.bones['toe1-1.R']; L.pose(0, k, (a + b) / 2, 0, 0, lean=7, travel=True); sc.frame_set(0); q = L.rig.matrix_world @ j.head; ox, oy = .61 - q.x, -q.y; L.rig.animation_data_clear()
    for f in range(0, n + 2): L.pose(f, k, U[f], ox, oy, lean=7, travel=True)
    fa = next(f for f in range(n) if U[f] >= a); print('LAND', fa); c = Cam(35, 4); ar = fx.arrow('force', RED, 1.4, .06); tag = Tag(c, '5x BODY WEIGHT', .135, YEL, max(fa + 6, 50), font=world.FONT); gm = mat('crumb', (.30, .06, .035), .8); fx.debris('crumb', 260, (.61, 0, .004), fa, gm, (.3, 2.2), (.4, 2.2), .6, (.001, .0045), slow=.22, seed=5, spot=.05)
    for f in range(0, n + 2):
        g = ease(f, fa, fa + 9) * (1 + .03 * math.sin(f * .7)); key(ar, f, location=(.98, -.02, 1.10 * g + .01), scale=(1, 1, max(1.10 * g, .001)) if g > .01 else (0, 0, 0)); t = ease(f / n)
        c.key(f, (3.5 - .55 * t, -2.35 + .3 * t, .55), (.56, .12, .98 - .10 * t), focus=(.7, 0, .7), shake=.012); cam_at(c, f); tag.key(f, (1.0, -.05, 1.27))
    done(L)


def s8b(n):   # the same run without skin: which muscles take it
    sky(az=-52); world.highway(-420, 120, 9, (-120, 30), (-120, 30)); P, k = runner('muscle', wind=0, shoes='muscle'); sl = .30; y = go(P, k, n, slow=sl, u0=.52); c = Cam(42, 4); sc = bpy.context.scene; T = Tag(c, 'THIGH', .085, WHT, 6, font=world.FONT); C = Tag(c, 'CALF', .085, WHT, 20, font=world.FONT); st = mat('lead', (1, 1, 1), .5, Emission_Color=(1, 1, 1, 1), Emission_Strength=1.); st['haze'] = 1; ln = [tube('lead', (0, 0, 0), (0, 0, 1), .0035, st, 8) for _ in range(2)]
    pt = []
    for f in range(0, n + 2): sc.frame_set(f); W = P.rig.matrix_world; b = P.rig.pose.bones; pt.append((W @ b['upperleg01.L'].head.lerp(b['upperleg01.L'].tail, .55), W @ b['lowerleg01.L'].head.lerp(b['lowerleg01.L'].tail, .3)))
    for f in range(0, n + 2):
        t = f / n; c.key(f, (2.15, y(f) - 1.35 + .5 * t, .62), (.02, y(f) + .05, .72), focus=(.1, y(f), .7), shake=.02); cam_at(c, f)
        for g, l, p, d, f0 in ((T, ln[0], pt[f][0], (.30, .42, .24), 6), (C, ln[1], pt[f][1], (.30, .46, -.02), 20)):
            e = V((p.x, y(f), p.z)) + V(d); e = p.lerp(e, 1) if True else e; g.key(f, e + V((0, .16, 0))); v = e - (p + V((.07, .02, 0))); l.rotation_mode = 'QUATERNION'; key(l, f, location=p + V((.07, .02, 0)), rotation_quaternion=v.to_track_quat('Z', 'Y'), scale=(1, 1, v.length) if f >= f0 else (0, 0, 0))
    done(P)


def skids(xs, y0, m):
    v, f = [], []
    for x in xs: i = len(v); v += [(x - .11, 0, .006), (x + .11, 0, .006), (x + .11, -1, .006), (x - .11, -1, .006)]; f.append((i, i + 1, i + 2, i + 3))
    o = mesh('skid', v, f, m); o.location.y = y0; return o


def skid_mat():
    m = mat('rubber', (.010, .010, .011), .62); g = G(m.node_tree); pos = g.n('ShaderNodeNewGeometry').outputs['Position']; p = g.vmath('MULTIPLY', pos, (1, .06, 1)); g.put(principled(m).inputs['Alpha'], g.math('MULTIPLY', g.smooth(g.noise(p, 26, 5, .6).outputs[0], .25, .6), .88)); return m


def brake(n, x, y0, v0, a, c, smoke_every=2, seed=3):
    """Red car under full braking: nose dives, tyres smoke, black marks grow behind it. Returns y(f)."""
    R = CarFile('red'); W = [(w.location.copy(), r) for w, r in R.wheels]; tr = abs(W[0][0].x); yf = min(w.y for w, _ in W); yr = max(w.y for w, _ in W); stop = v0 / a
    y = lambda f: (lambda t: y0 - (v0 * t - .5 * a * t * t))(min((f - 1) / FPS, stop)); sk = skids((x - tr, x + tr), 0, skid_mat()); pf = fx.Puffs(fx.puff_mat('smoke', (.86, .87, .9), .8, 2.), c); r = random.Random(seed)
    for f in range(0, n + 2):
        tt = (f - 1) / FPS - stop; R.key(f, x, y(f), 1.7 * ease(f, -6, 5) if tt < 0 else 1.7 * math.exp(-tt * 5) * math.cos(tt * 11), spun=-y(f) * .35); key(sk, f, location=(x * 0, y0 + 40, 0), scale=(1, max(.01, y0 + 40 - (y(f) + yf)), 1))
        if f % smoke_every == 0 and tt < 0:
            for sx in (-1, 1):
                for wy in (yf, yr): pf.add(f, (x + sx * tr + r.gauss(0, .05), y(f) + wy + .2, .10), (sx * .9 + r.gauss(0, .3), -v0 * .10, .5), .10, r.uniform(.6, 1.25), r.uniform(20, 38), r.uniform(.35, .7), .8, r.random() * 6, .8)
    return y, pf


def s9a(n):
    sky(az=-52); world.highway(-420, 160, 10, (-130, 60), (-120, 40)); c = Cam(32, 4); y, pf = brake(n, 0, 0, VMAX, 8.6, c); drive(CarFile('white'), n, -3.6, 34, 26)
    for f in range(0, n + 2): t = f / n; c.key(f, (2.55 - .35 * t, y(f) - 4.6 + .5 * t, .50), (.1, y(f) - .7, .62), roll=-3, focus=(.5, y(f) - 2, .6), shake=.07); pf.key(f)
    done()


def s9b(n):   # it stops only after 140 metres
    sky(az=-58); world.highway(-260, 160, 11, (-190, 60), (-172, 30)); c = Cam(33, 6); T = 1.52; D = 13.2; v0 = 2 * D / T; y, pf = brake(n, 0, -140 + 2.2 + D, v0, v0 / T, c, 2, 5); w = paint_mat('mark', (.95, .80, .10), .30); z = .008
    for d in range(10, 141, 10): quads('m', [(-1.75, 1.75, -d - .11, -d + .11)], z, w)
    for d in (50, 100, 120, 130): text(f'{d} m', 1.5, w, (3.6, -d + .1, z), extrude=0, font=world.FONT)
    text('140 m', 1.75, w, (0, -141.6, z), extrude=0, font=world.FONT)
    for f in range(0, n + 2): t = ease(f / n); c.key(f, (5.4 - 1.2 * t, -153.5 + 2.2 * t, 4.4 + 1.4 * t), (.35, -138.5 + .5 * t, .1), focus=(0, max(y(f), -140) if y(f) < -128 else -134, .7), shake=.05); pf.key(f)
    done()


def s10a(n):   # the wall
    sky(az=-40); world.highway(-300, 120, 12, (-90, 40), (-80, 20)); P, k = runner(); wy = -VMAX * (n - 1) / FPS - 1.35; y = go(P, k, n, u0=.35); H = 3.6
    br = ground('bricks', 'red_brick_03', 1.7, (1, .92, .88), .18, .02); boxes('wall', [((-.6, wy - .3, H / 2), (15.6, .6, H))], br); boxes('cope', [((-.6, wy - .3, H + .06), (15.9, .78, .14))], ground('cope', 'concrete_wall_008', 1.6, (.9, .9, .88), .2, .01), .02); c = Cam(26, 4)
    for f in range(0, n + 2): t = f / n; c.key(f, (.85 - .2 * t, y(f) + 3.3 - .9 * t, 1.62), (-.12, y(f) - 5, 1.5), roll=3 - 4 * t, focus=(0, y(f), 1.2), shake=.08)
    done(P)


def meadow(seed=1, R=46, cam=(0, 0), near=22, grass=52000):
    """Open field ringed by trees; also looks right from a hundred metres up."""
    r = random.Random(seed); h = lambda x, y: .55 * noise.noise(V((x / 19, y / 19, seed))) + .12 * noise.noise(V((x / 5, y / 5, seed))) + 1.5 * ease(math.hypot(x, y), R, R * 3) * (1 + noise.noise(V((x / 60, y / 60, 3))))
    terrain('meadow', -420, 420, -420, 420, 340, 340, h, ground('meadow', 'leafy_grass', 3.4, (.84, .95, .60), .45, .04, second='sparse_grass')); fields(-6, 1500); world.hills(-1900, 1900, (330, 2300), seed, height=120)
    G1 = world.plants('grass_medium_01', '_LOD1$', .05, .8) + world.plants('grass_medium_02', '_[a-z]$|LOD1', .1, .9); world.leaf_light(G1); pts = []
    for _ in range(grass): a, d = r.random() * 6.283, near * r.random() ** .75; x, y = cam[0] + d * math.cos(a), cam[1] + d * math.sin(a); pts.append((x, y, h(x, y) - .02, r.random() * 6.3, r.uniform(.6, 1.35), r.randrange(len(G1))))
    scatter('grass', G1, pts); T = world.tree_set(); pts = []
    for _ in range(1500):
        a, d = r.random() * 6.283, r.uniform(R, 330); x, y = d * math.cos(a), d * math.sin(a)
        if noise.noise(V((x / 55, y / 55, seed + 9))) > -.05 or d < R + 14: i = r.randrange(len(T)); pts.append((x, y, h(x, y) - .1, r.random() * 6.3, r.uniform(.8, 1.4) * T[i][1], i))
    scatter('trees', [t for t, _ in T], pts); S1 = world.plants('shrub_02', 'LOD1', .3, 3); world.leaf_light(S1); scatter('shrubs', S1, [(x, y, h(x, y) - .05, r.random() * 6, r.uniform(.6, 1.3), r.randrange(len(S1))) for _ in range(700) for a, d in [(r.random() * 6.283, r.uniform(R * .8, 200))] for x, y in [(d * math.cos(a), d * math.sin(a))]]); return h


def s10b(n):   # no parachute, ground coming up
    sky(az=-125, strength=1.05); meadow(3, 40, near=1, grass=50); P = falling(n, False, 2.4, 1.5); hip = P.rig.data.bones['root'].head_local.z * P.rig.scale.z; c = Cam(28, 4.5); z = lambda f: 118 - VMAX * (f - 1) / FPS
    for f in range(0, n + 2):
        t = f / FPS; e = Euler((math.radians(90 + 13 * math.sin(t * 3.1)), math.radians(12 * math.sin(t * 2.4 + 1)), math.radians(-10 + 26 * t))); key(P.rig, f, rotation_euler=e, location=V((0, 0, z(f))) - e.to_matrix() @ V((0, 0, hip)))
        c.key(f, (.75, 1.0, z(f) + 3.0 - .3 * t), (0, -.12, z(f) - .3), roll=-8 + 10 * t, focus=(0, 0, z(f)), shake=.10)
    done(P, 3000)


def s10c(n):   # far away in the field: a thump and a cloud of dust, nothing else
    sky(az=-40, strength=1.); h = meadow(3, 40, (4, -27), 24); hit = 12; P = falling(n, False, 2., 1.); hip = P.rig.data.bones['root'].head_local.z * P.rig.scale.z; c = Cam(45, 5.6); z0 = h(0, 0)
    for f in range(0, n + 2): z = max(z0 + .1 + VMAX * (hit - f) / FPS, z0 - 3); e = Euler((math.radians(84), math.radians(8), math.radians(35))); key(P.rig, f, rotation_euler=e, location=V((0, 0, z)) - e.to_matrix() @ V((0, 0, hip)))
    dirt = mat('dirt', (.075, .045, .022), .95); fx.debris('clods', 420, (0, 0, z0 + .05), hit, dirt, (1, 7.5), (2.5, 10.5), 0, (.015, .085), seed=4, spot=.3); m = fx.puff_mat('dust', (.50, .40, .28), .95, 1.7); pf = fx.Puffs(m, c); r = random.Random(6)
    for i in range(46): a = r.random() * 6.283; s = r.uniform(.5, 5.5); up = r.uniform(.3, 6.5) * (1 - s / 8); pf.add(hit + r.uniform(0, 3), (r.gauss(0, .35), r.gauss(0, .35), z0 + .25), (math.cos(a) * s, math.sin(a) * s, up), .30, r.uniform(1.0, 2.5), r.uniform(48, 95), r.uniform(.5, .95), .9, r.random() * 6, .1)
    for f in range(0, n + 2):
        t = f / n; k = .5 * math.exp(-max(f - hit, 0) / 6) * (f >= hit); c.key(f, (4 - .4 * t, -27 + 1.2 * t, h(4, -27) + 1.25), (0, 0, z0 + 3.6 - .9 * ease(t)), focus=(0, 0, z0 + 1), shake=.03 + k); pf.key(f)
    done(P)


def placed(fn, loc, turn):
    """Build something at the origin, then put all of it at loc turned by turn (radians)."""
    old = set(bpy.data.objects); fn(); e = link(bpy.data.objects.new('group', None))
    for o in [o for o in bpy.data.objects if o not in old and o is not e]: o.parent = e
    e.location = loc; e.rotation_euler = 0, 0, turn; return e
