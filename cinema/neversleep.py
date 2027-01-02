"""What If You Never Slept Again? One function per shot, like heart.py. The same man (max) everywhere; one living room by day and night, one bed,
one red car. Cuts sit 0.1 s before the line they belong to."""
from lib import *
import fx, world, body
from heart import DOWN, at_cam, lie, bedroom, breathe, chest, cloth, done, inside, lamp, no_mouth, sleeper, window_light
from antsize import act, lathe, light, plant, stage, up
from run200 import cam_at

YEL, WHT = (1, .52, .004), (1, 1, 1)
SHOTS = [
    ('n1', 0, 54), ('n2', 54, 186), ('n3', 186, 272), ('n4', 272, 358), ('n5', 358, 458), ('n6', 458, 547), ('n7', 547, 643), ('n8', 643, 712),
    ('n9', 712, 765), ('n10', 765, 877), ('n11', 877, 966)]


def label(c, tag, f, y, w, d):   # y = place in the finished picture, also when the lens is shifted with up()
    at_cam(c, tag, f, y - c.o.data.shift_y, w, d)


def tag(c, words, f0):
    t = Tag(c, words, .06, YEL, f0, font=world.FONT); principled(t.o.data.materials[0]).inputs['Base Color'].default_value = 0, 0, 0, 1; [setattr(principled(o.data.materials[0]).inputs['Specular IOR Level'], 'default_value', 0) for o in (t.o, *t.o.children)]   # only its own light: lamps and sun would bleach it
    rim = t.o.children[0]; rim.data.offset = 0   # a grown outline tears at the 8 and the D: 16 shifted copies give a clean edge
    for i in range(16): q = link(rim.copy()); q.parent = t.o; q.location = rim.location + V((math.cos(i * math.pi / 8), math.sin(i * math.pi / 8), 0)) * .06 * .055; q.visible_shadow = False
    return t


# ---------------------------------------------------------------- the man
def man(**face):
    P = Person('max'); P.sock = np.zeros(len(P.part('shoe').data.vertices), bool); P.fast(True); P.face(**{**dict(browInnerUp=.35, eyeWideLeft=.15, eyeWideRight=.15), **face}); return P


def even_legs(P):
    """Give the legs the skin colour of the arms: the mean colour of the skin picture is measured on both."""
    o = P.body; me = o.data; g_ = {g.index: g.name for g in o.vertex_groups}; part = np.zeros(len(me.vertices), int)
    for v in me.vertices:
        gs = [q for q in v.groups if g_[q.group] in P.rig.data.bones]
        if gs: nm = g_[max(gs, key=lambda q: q.weight).group]; part[v.index] = 1 if re.match('(upper|lower)leg|foot|toe', nm) else 2 if re.match('(upper|lower)arm', nm) else 0
    for i, sl in enumerate(o.material_slots):
        m = sl.material; p = principled(m) if m else None; tx = [n for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image and n.image.colorspace_settings.name == 'sRGB'] if p else []
        if not tx or not p.inputs['Base Color'].links: continue
        im = tx[0].image; w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(h, w, 4)[..., :3]; uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2) % 1; vi = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', vi); c = a[(uv[:, 1] * (h - 1)).astype(int), (uv[:, 0] * (w - 1)).astype(int)]; c = np.where(c < .04, c / 12.9, ((c + .055) / 1.055) ** 2.4); L, A_ = (c[part[vi] == k].mean(0) for k in (1, 2)); gain = A_ / L; assert np.isfinite(gain).all(), ('no skin found', np.bincount(part), sorted(g_.values())[:40]); print('LEGS', im.name, L.round(3), 'ARMS', A_.round(3), 'GAIN', gain.round(2), flush=True)
        at = me.attributes.get('leg') or me.attributes.new('leg', 'FLOAT', 'POINT'); at.data.foreach_set('value', (part == 1).astype(np.float32)); g = G(m.node_tree); q = g.n('ShaderNodeAttribute'); q.attribute_name = 'leg'; bc = p.inputs['Base Color']; old = bc.links[0].from_socket; g.put(bc, g.mix(q.outputs['Fac'], old, g.vmath('MULTIPLY', old, tuple(float(x) for x in gain))))


def lids(P, f, v):
    """Key both eyelids, 0 open to 1 closed."""
    P.face(eyeBlinkLeft=v, eyeBlinkRight=v)
    for o in P.parts:
        if o.type == 'MESH' and o.data.shape_keys: [k.keyframe_insert('value', frame=f) for k in o.data.shape_keys.key_blocks if re.search('eyeBlink(Left|Right)$', k.name)]


def wet_eyes(P):
    for m in P.part('high-poly').material_slots: p = principled(m.material); p.inputs['Coat Weight'].default_value = 1; p.inputs['Coat Roughness'].default_value = .02; p.inputs['Roughness'].default_value = .18
    for m in P.part('eyelash').material_slots: p = principled(m.material); p.inputs['Roughness'].default_value = 1; p.inputs['Specular IOR Level'].default_value = 0   # no white sparks on the lashes


def carried(P, p, n, bone='head'):
    """Where a point of the standing body (p, in metres) is in every frame when it travels with a bone."""
    s = bpy.context.scene; B = P.rig.data.bones[bone].matrix_local.inverted() @ (V(p) / P.rig.scale.x); out = []
    for f in range(0, n + 2): s.frame_set(f); out.append(P.rig.matrix_world @ (P.rig.pose.bones[bone].matrix @ B))
    return out


def abed(yaw=62.):
    """On his back under the duvet, arms beside the body, head turned on the pillow towards the night table. Also used by drape.py (awake)."""
    P = chest(Person('max')); P.part('shoe').hide_render = True; d = dict(DOWN); d.update({'upperarm01.L': (.34, .05, -1), 'lowerarm01.L': (.16, -.05, -1), 'upperarm01.R': (-.34, .05, -1), 'lowerarm01.R': (-.16, -.05, -1)}); lie(P, .60, d, 11, (4, 0, yaw)); return P, .60


def glass_head(n, yaw, k, t0, rate=1.):
    """The man as glass from head to chest, his brain at its real place behind the eyes. Returns the brain, its bright and red parts as key functions, and the head's way."""
    P = Person('max'); e = V(P.body['eye']); s = 1 / P.body['hs']; M = P.body.matrix_world.copy(); at = lambda p: M @ (e + (V(p) - V((0, -.1245, .7284))) * s); bpy.context.view_layer.update(); chest(P); c0 = at((0, -.033, .780)); loc = lambda p: at(p) - c0
    W = body.Window(P, [('head', c0, (9, 9, 9))], (.30, .62, 1.), 1.1, ghost=.10); no_mouth(P)
    for o in P.obs:
        if o.type == 'CURVES' or re.search('eyebrow|eyelash|short', o.name): o.hide_render = True
    B = body.brain((0, 0, 0), .112, .138, .098); W.hold(B); m = B.data.materials[0]; g = G(m.node_tree); out = next(x for x in m.node_tree.nodes if x.type == 'OUTPUT_MATERIAL' and x.is_active_output); src = out.inputs[0].links[0].from_socket; pos = g.n('ShaderNodeTexCoord').outputs['Object']
    ln = g.n('ShaderNodeLayerWeight'); ln.inputs[0].default_value = .4; keep = g.n('ShaderNodeValue'); keep.outputs[0].default_value = 1.; mx = g.n('ShaderNodeMixShader'); g.put(mx.inputs[0], g.math('ADD', keep.outputs[0], g.math('MULTIPLY', ln.outputs['Facing'], .5), clamp=True)); g.put(mx.inputs[1], g.n('ShaderNodeBsdfTransparent').outputs[0]); g.put(mx.inputs[2], src); g.put(out.inputs[0], mx.outputs[0])
    way = [(at((0, -.016, .735)), 'head'), (at((0, -.006, .700)), 'head'), (V((0, P.b - .052, P.heart.z + .235)), 'neck01'), (V((0, P.b - .050, P.heart.z + .13)), 'spine01'), (V((0, P.b - .045, P.heart.z - .08)), 'spine02'), (V((0, P.b - .05, P.heart.z - .40)), 'spine03')]
    for f in range(0, n + 2): P.pose(f, k, t0 + rate * (f - 1) / FPS, yaw=yaw, travel=True)
    cord = [carried(P, *x[:1], n, x[1]) for x in way]; stem = body.nerve('stem', [x[1] for x in cord], [.0105, .0085, .0072, .0068, .0065, .006], body.wet('cord', (.46, .36, .30), .5, .2, .1)); sp = stem.data.splines[0].points   # the cord bends with the neck
    for f in range(0, n + 2):
        for q, x in zip(sp, cord): q.co = (*x[f], 1); q.keyframe_insert('co', frame=f)
    H = carried(P, c0, n); P.fast(False); return P, W, B, m, g, src, pos, keep, H   # H = middle of the brain in every frame


# ---------------------------------------------------------------- the living room, straight or bent
def grid(name, o, u, v, nu, nv, m, hole=None, wave=None):
    """A flat wall as a fine net, so it can bend. hole = (u0, u1, v0, v1) in metres stays open; wave(u) moves it out of its plane."""
    o, u, v = V(o), V(u), V(v); q = u.cross(v).normalized(); P = [o + u * (i / nu) + v * (j / nv) + (q * wave(u.length * i / nu) if wave else V((0, 0, 0))) for j in range(nv + 1) for i in range(nu + 1)]; F = []
    for j in range(nv):
        for i in range(nu):
            a, b = (i + .5) / nu * u.length, (j + .5) / nv * v.length
            if not (hole and hole[0] < a < hole[1] and hole[2] < b < hole[3]): F.append((j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i))
    return mesh(name, P, F, m, True)


def pinned(m):
    """Let a surface pattern travel with the wall when the wall bends."""
    if not m or not m.node_tree or m.get('pinned'): return
    m['pinned'] = 1; nt = m.node_tree; L = [l for n in nt.nodes if n.type == 'NEW_GEOMETRY' for l in n.outputs['Position'].links]
    if L:
        a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'at_rest'
        for to in [l.to_socket for l in L]: nt.links.new(a.outputs['Vector'], to)


def bend(obs, amount, n):
    """The whole room sways like a reflection in water, except near the man at the origin. amount(f) = 0..1."""
    ng = bpy.data.node_groups.new('bend', 'GeometryNodeTree'); ng.interface.new_socket('G', in_out='INPUT', socket_type='NodeSocketGeometry'); ng.interface.new_socket('G', in_out='OUTPUT', socket_type='NodeSocketGeometry'); g = G(ng); gi, go = g.n('NodeGroupInput'), g.n('NodeGroupOutput')
    p = g.n('GeometryNodeInputPosition').outputs[0]; st = g.n('GeometryNodeStoreNamedAttribute', data_type='FLOAT_VECTOR', domain='POINT'); st.inputs['Name'].default_value = 'at_rest'; g.put(st.inputs['Geometry'], gi.outputs[0]); g.put(st.inputs['Value'], p)
    A_ = g.n('ShaderNodeValue'); t = g.n('GeometryNodeInputSceneTime').outputs[0]; q = g.n('ShaderNodeSeparateXYZ'); g.put(q.inputs[0], p); x, y, z = q.outputs; near = g.smooth(g.vmath('LENGTH', g.vmath('MULTIPLY', p, (1, 1, 0))), .5, 1.5)
    def wave(a, *terms): v = g.math('ADD', g.math('ADD', g.math('MULTIPLY', x, terms[0]), g.math('MULTIPLY', z, terms[1])), g.math('ADD', g.math('MULTIPLY', t, terms[2]), terms[3])); return g.math('MULTIPLY', g.math('SINE', v), a)
    cx = g.n('ShaderNodeCombineXYZ'); g.put(cx.inputs[0], g.math('ADD', wave(.17, .3, 3.0, 2.1, 0), wave(.065, 1.1, 7.1, -3.2, 1))); g.put(cx.inputs[1], wave(.10, 2.4, 2.9, 1.5, 2)); g.put(cx.inputs[2], g.math('ADD', wave(.13, 2.6, .4, 1.8, .7), wave(.045, 6.3, 0, -2.6, 0)))
    sp = g.n('GeometryNodeSetPosition'); g.put(sp.inputs['Geometry'], st.outputs[0]); g.put(sp.inputs['Offset'], g.vmath('SCALE', cx.outputs[0], scale=g.math('MULTIPLY', near, A_.outputs[0]))); g.put(go.inputs[0], sp.outputs[0])
    for f in range(0, n + 2): A_.outputs[0].default_value = amount(f); A_.outputs[0].keyframe_insert('default_value', frame=f)
    for o in obs:
        if len(o.data.polygons) < 1500: s = o.modifiers.new('fine', 'SUBSURF'); s.subdivision_type = 'SIMPLE'; s.levels = s.render_levels = 4
        o.modifiers.new('bend', 'NODES').node_group = ng; [pinned(s.material) for s in o.material_slots]


def book_row(x0, x1, y, z, seed):
    r = random.Random(seed); x = x0; out = []; C = ((.42, .05, .04), (.05, .16, .34), (.07, .24, .15), (.55, .38, .12), (.60, .56, .48), (.18, .08, .22)); B = {i: [] for i in range(len(C))}
    while x < x1: w, h = r.uniform(.022, .048), r.uniform(.19, .27); B[r.randrange(len(C))].append(((x + w / 2, y, z + h / 2), (w - .002, .17, h))); x += w
    return [boxes('books', b, cloth(f'book{i}', C[i], 'rough_linen', .3, .0008), .003) for i, b in B.items() if b]


def room(night=False):
    """His living room, 5 m wide: striped wallpaper (it shows every bend), window with curtains on the left, bookshelf and floor lamp on the right. The man stands at the origin and faces -Y."""
    def paper(g, pos, c, r):
        q = g.n('ShaderNodeSeparateXYZ'); g.put(q.inputs[0], pos); u = g.math('FLOORED_MODULO', g.math('ADD', g.math('ADD', q.outputs[0], q.outputs[1]), 40), .30); a = g.math('MULTIPLY', g.smooth(u, .148, .152), g.math('SUBTRACT', 1, g.smooth(u, .296, .30))); return g.mix(g.math('MULTIPLY', a, .8), c, (.115, .235, .245, 1)), r
    wl = ground('wallpaper', 'painted_plaster_wall', 1.8, (.70, .74, .68), .05, .002, extra=paper); white = mat('trim', (.74, .73, .70), .45); fl = ground('floor', 'laminate_floor_02', 1.7, (.95, .84, .72), .12, .002, .8); X, Y, Z = 2.5, 2.3, 2.7
    O = [grid('floor', (-X, -4.2, 0), (2 * X, 0, 0), (0, Y + 4.2, 0), 70, 90, fl), grid('back', (-X, Y, 0), (2 * X, 0, 0), (0, 0, Z), 100, 54, wl, (.85, 1.95, .95, 2.15)), grid('left', (-X, -4.2, 0), (0, Y + 4.2, 0), (0, 0, Z), 100, 54, wl), grid('right', (X, -4.2, 0), (0, Y + 4.2, 0), (0, 0, Z), 100, 54, wl), grid('ceiling', (-X, -4.2, Z), (2 * X, 0, 0), (0, Y + 4.2, 0), 50, 60, ground('ceiling', 'painted_plaster_wall', 1.8, (1, .99, .96), .05, .002))]
    O.append(boxes('skirting', [((0, Y - .012, .06), (2 * X, .024, .12)), ((-X + .012, -.95, .06), (.024, 6.5, .12)), ((X - .012, -.95, .06), (.024, 6.5, .12))], white, .004)); wx, wz, W, Hh = -X + 1.4, 1.55, 1.1, 1.2
    O.append(boxes('window', [((wx + sx * (W / 2 + .02), Y - .01, wz), (.08, .10, Hh + .16)) for sx in (-1, 1)] + [((wx, Y - .01, wz + sz * (Hh / 2 + .02)), (W + .12, .10, .08)) for sz in (-1, 1)] + [((wx, Y + .02, wz), (.045, .05, Hh)), ((wx, Y + .02, wz + .1), (W, .05, .04)), ((wx, Y - .08, wz - Hh / 2 - .04), (W + .24, .22, .035))], white, .006))
    img = _sky_card('qwantani_night_puresky' if night else 'kloofendal_48d_partly_cloudy_puresky', (wx, Y + 1.2, 1.9), 4.2, 3.4, .22 if night else 1.15, (.45, .62, 1) if night else (1, 1, 1)); O.append(img)
    cu = cloth('curtain', (.62, .30, .10), 'rough_linen', .5, .001); O += [grid('curtain', (wx + s * (W / 2 + .13) - .17, Y - .13, .10), (.34, 0, 0), (0, 0, 2.32), 60, 40, cu, wave=lambda a: .035 * math.sin(a * 74)) for s in (-1, 1)]; O.append(tube('rail', (wx - .95, Y - .13, 2.44), (wx + .95, Y - .13, 2.44), .013, mat('brass', (.55, .38, .16), .3, 1)))
    oak = ground('oak', 'oak_veneer_01', 1.1, (.80, .62, .44), .12, .002, .8); O.append(boxes('shelf', [((1.35, Y - .13, h), (1.25, .25, .035)) for h in (1.05, 1.45, 1.85)] + [((1.35 + s * .625, Y - .13, 1.45), (.03, .25, .86)) for s in (-1, 1)], oak, .003)); O += book_row(.80, 1.62, Y - .13, 1.07, 3) + book_row(1.05, 1.92, Y - .13, 1.47, 5) + book_row(.78, 1.35, Y - .13, 1.87, 8)
    pole = mat('pole', (.10, .09, .08), .35, .8); O.append(tube('pole', (2.05, 1.62, .02), (2.05, 1.62, 1.55), .013, pole)); O.append(lathe('foot', [(0, .03), (.14, .025), (.15, 0)], pole, 48, (2.05, 1.62, 0))); sh = mat('shade', (.90, .80, .62), .8, Emission_Color=(1, .60, .26, 1), Emission_Strength=1.6 if night else .45); O.append(lathe('shade', [(.21, 1.42), (.205, 1.50), (.17, 1.68), (.145, 1.78)], sh, 64, (2.05, 1.62, 0)))
    for o in ph('painted_wooden_chair_01'):
        if o.type == 'MESH' and not re.search('LOD[1-9]', o.name): link(o); bpy.context.view_layer.update(); w = o.matrix_world.copy(); o.parent = None; o.data.transform(Matrix.Translation((-1.75, .85, 0)) @ Matrix.Rotation(.7, 4, 'Z') @ w); o.matrix_world = Matrix(); O.append(o)
    return O


def _sky_card(hdri, at, w, h, power, tint):
    """What the window shows: a piece of a real sky, lit by itself."""
    m = bpy.data.materials.new('outside'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); g = G(nt); i = g.n('ShaderNodeTexImage', image=bpy.data.images.load(f'{A}/hdri/{hdri}.hdr')); a = np.empty(i.image.size[0] * i.image.size[1] * 4, np.float32); i.image.pixels.foreach_get(a); mean = float(np.minimum(a.reshape(-1, 4)[:, :3], 4).mean()); e = g.n('ShaderNodeEmission'); g.put(e.inputs[0], g.mix(1, i.outputs[0], (*tint, 1), 'MULTIPLY')); e.inputs[1].default_value = power * .8 / mean; g.put(g.n('ShaderNodeOutputMaterial').inputs[0], e.outputs[0])
    x, y, z = at; return mesh('outside', [(x - w / 2, y, z - h / 2), (x + w / 2, y, z - h / 2), (x + w / 2, y, z + h / 2), (x - w / 2, y, z + h / 2)], [(0, 1, 2, 3)], m, uv=[(.30, .53), (.42, .53), (.42, .68), (.30, .68)])


def day_room():
    light(-68, 34, 0, .46); lamp((-1.1, 1.95, 1.75), (.3, -.6, .9), .9, 95, (.84, .92, 1)); lamp((2.1, -2.4, 2.45), (0, 0, 1.3), .8, 52, (1, .90, .78)); lamp((-2.3, -1.6, 1.9), (0, 0, 1.1), .9, 26, (.80, .90, 1)); lamp((.9, -2.6, .6), (0, 0, .45), .8, 25, (.82, .92, 1))   # the last one lifts the legs out of the orange light of the floor


# ---------------------------------------------------------------- the clock
def clock(at, turn, times, n, k=1.):
    """Alarm clock on its feet; times(f) = seconds since midnight. Hands of the model stand at 5:50:04, their axle is at the middle of the dial."""
    obs = [link(o) for o in ph('alarm_clock_01') if re.match('alarm_clock|rig', o.name)]; bpy.context.view_layer.update(); root = link(bpy.data.objects.new('clock', None)); H = {}; piv = V((0, 0, .0655))
    for o in obs:
        if o.type != 'MESH': continue
        w = o.matrix_world.copy(); [o.modifiers.remove(x) for x in list(o.modifiers) if x.type == 'ARMATURE']; o.parent = None; o.animation_data_clear(); o.data = o.data.copy(); o.data.transform(w); h = re.search('(hour|minute|second)_hand', o.name)
        if h: q = coords(o) - np.array(piv); far = q[np.argmax(np.hypot(q[:, 0], q[:, 2]))]; o.data.transform(Matrix.Rotation(-math.atan2(far[0], far[2]), 4, 'Y') @ Matrix.Translation(-piv)); H[h[1]] = o; print('HAND', h[1], round(math.degrees(math.atan2(far[0], far[2])), 1), flush=True)   # now every hand points at 12
        o.matrix_world = Matrix.Translation(piv) if h else Matrix(); o.parent = root; o.matrix_parent_inverse = Matrix()
    root.location = at; root.rotation_euler = 0, 0, turn; root.scale = (k,) * 3
    for f in range(0, n + 2):
        t = times(f)
        for h, per in (('hour', 43200), ('minute', 3600), ('second', 60)): key(H[h], f, rotation_euler=(0, math.tau * (t if h == 'second' else 60 * (t // 60)) / per, 0))
    return root


def nightstand(at, turn=0.):
    for o in ph('painted_wooden_nightstand'):
        if o.type == 'MESH': link(o); w = o.matrix_basis.copy(); o.parent = None; o.matrix_world = Matrix.Translation(at) @ Matrix.Rotation(turn, 4, 'Z') @ w


# ---------------------------------------------------------------- road and car
def dusk(az, level=.40, sun=1.4, elev=5, warm=(1, .55, .28), hdri='qwantani_sunset_puresky'):
    sky(hdri, az=az, strength=1, sun=sun, warm=warm, elev=elev); w = bpy.context.scene.world.node_tree; i = next(x.image for x in w.nodes if x.type == 'TEX_ENVIRONMENT'); a = np.empty(i.size[0] * i.size[1] * 4, np.float32); i.pixels.foreach_get(a); w.nodes['Background'].inputs[1].default_value = level / float(np.minimum(a.reshape(-1, 4)[:, :3], 4).mean())


def red_car(lights=True, beam=900):
    C = CarFile('red')
    for s in C.body.material_slots:
        k = {'Headlight': ((1, .86, .66), 14), 'Brakelight': ((1, .02, .01), 5)}.get(s.material.name.split('.')[0]) if lights else None
        if k: p = principled(s.material); [s.material.node_tree.links.remove(l) for q in ('Emission Color', 'Emission Strength') for l in list(p.inputs[q].links)]; p.inputs['Emission Color'].default_value = (*k[0], 1); p.inputs['Emission Strength'].default_value = k[1]
    for sx in (-1, 1) if lights and beam else ():
        L = bpy.data.lights.new('beam', 'SPOT'); L.energy = beam; L.color = 1, .84, .62; L.spot_size = math.radians(62); L.spot_blend = .8; L.shadow_soft_size = .06; o = link(bpy.data.objects.new('beam', L)); o.parent = C.sprung; o.location = sx * .70, -2.25, .68; o.rotation_euler = math.radians(83), 0, math.pi
    return C


def steer(C, n, x, v, y0=0., roll=.9):
    """Drive with v m/s towards -Y along x(t): the nose follows the path, the body leans outwards. Returns y(f)."""
    y = lambda f: y0 - v * (f - 1) / FPS; d = 1 / FPS
    for f in range(0, n + 2): t = (f - 1) / FPS; vx = (x(t + d) - x(t - d)) / (2 * d); ax = (x(t + 2 * d) + x(t - 2 * d) - 2 * x(t)) / (4 * d * d); C.key(f, x(t), y(f), turn=math.atan2(vx, v)); C.sprung.rotation_euler.y = math.radians(max(-3.5, min(3.5, -ax * roll))); C.sprung.keyframe_insert('rotation_euler', frame=f)
    return y


# ---------------------------------------------------------------- shots
def n1(n):   # hook: three o'clock at night, wide awake
    P, top = abed(64); P.face(eyeWideLeft=.8, eyeWideRight=.8, browInnerUp=.6, browOuterUpLeft=.35, browOuterUpRight=.35); wet_eyes(P); inside((.10, .17, .36), (.008, .014, .04), .42); window_light(-38, 30, (.05, .35, top + .2), 3.6, (.56, .74, 1)); bedroom(P, top, 'awake')
    nightstand((1.10, .10, 0), 0); clock((1.00, .13, .616), math.radians(82), lambda f: 10800 + f // 30, n); lamp((2.0, -.5, 1.5), (1.0, .1, .7), .4, 4.5, (.66, .80, 1)); lamp((-.9, .2, 1.9), (0, .4, .8), .5, 6, (.50, .66, 1)); c = up(Cam(92, 22, (.02, 200)), .14)
    for f in range(0, n + 2): u = ease(f / n); breathe(P, f, f / FPS, .3); c.key(f, (2.75 - .15 * u, -.15 + .03 * u, 1.14 - .02 * u), (.45, .32, .76), roll=1 - 2 * u, focus=(.48, .30, .78), shake=.006)
    done(.55, .14)


def n2(n):   # dusk: a car weaves over the lines of its lane
    dusk(112, .42, 1.6, 6); world.highway(-190, 620, 21, (-100, 60), (-110, 60), lamps=False); C = red_car(); x = lambda t: 1.75 * math.sin(math.tau * (t + .15) / 2.9); y = steer(C, n, x, 15.); c = up(Cam(34, 6), .06); T = tag(c, '24 HOURS', 8)
    for f in range(0, n + 2): u = f / n; c.key(f, (2.3 - 1.8 * u, y(f) - 14.6 + 1.6 * ease(u), 6.0 - 1.5 * u), (.1, y(f) + 1.0, .75), roll=-1.5 + 3 * u, focus=(0, y(f), .8), shake=.05); label(c, T, f, .13, .74, 6.)
    haze((.50, .36, .34), 1700); done(.55, .2)


def n3(n):   # the glass head: two small almond shapes deep in the brain flash red
    inside((.05, .08, .16), (.006, .010, .022), .6); O = room(True); P, W, B, m, g, src, pos, keep, H = glass_head(n, math.radians(-26), Take('77_02'), 2.35, .15); keep.outputs[0].default_value = .34; tone = principled(m).inputs['Base Color']; g.put(tone, g.vmath('MULTIPLY', tone.links[0].from_socket, (.42, .58, .95))); k = lambda f: body.pulse((f - 1) / FPS, [.50 + .46 * i for i in range(7)], .12, .05, .28)
    em = mat('alarm', (.25, .004, .002), .4, Emission_Color=(1, .012, .004, 1), Emission_Strength=1.); D = []; c1 = V((.0235, -.022, -.010))
    for sx in (-1, 1):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=1); o = bpy.context.object; o.data.transform(Matrix.Translation((sx * c1.x, c1.y, c1.z)) @ Euler((.35, 0, sx * -.5)).to_matrix().to_4x4() @ Matrix.Diagonal((.0085, .0140, .0095, 1))); [setattr(v, 'co', v.co + V((0, 0, .0018 * (v.co.y - c1.y) / .014))) for v in o.data.vertices]; o.data.shade_smooth(); o.data.materials.append(em); W.hold(o); q = bpy.data.lights.new('alarm', 'POINT'); q.color = 1, .04, .015; q.shadow_soft_size = .012; D.append(q); o = link(bpy.data.objects.new('alarm', q)); W.hold(o); o.location = sx * c1.x, c1.y - .004, c1.z + .016
    d = g.math('MINIMUM', *(g.vmath('LENGTH', g.vmath('SUBTRACT', pos, (sx * c1.x, c1.y, c1.z))) for sx in (-1, 1))); r, s = g.n('ShaderNodeValue'), g.n('ShaderNodeValue'); p = principled(m); p.inputs['Emission Color'].default_value = 1, .015, .005, 1; g.put(p.inputs['Emission Strength'], g.math('MULTIPLY', s.outputs[0], g.math('SUBTRACT', 1, g.smooth(g.math('DIVIDE', d, r.outputs[0]), 0, 1)))); pe = principled(em)
    c = Cam(52, 5.6, (.02, 200)); T = tag(c, 'AMYGDALA', 6); lamp((-1.1, -1.5, 2.3), (0, 0, 1.7), .7, 22, (1, .90, .80)); lamp((1.2, .9, 2.0), (0, 0, 1.7), .6, 22, (.45, .68, 1))
    for f in range(0, n + 2):
        v = k(f); w = ease(f / n, 0, .9); pe.inputs['Emission Strength'].default_value = .7 + (1.8 + 1.4 * w) * v; pe.inputs['Emission Strength'].keyframe_insert('default_value', frame=f); r.outputs[0].default_value = .028 + .050 * w * (.5 + .5 * v); s.outputs[0].default_value = (.15 + .75 * w) * (.15 + .85 * v)
        for z in (r, s): z.outputs[0].keyframe_insert('default_value', frame=f)
        for q in D: q.energy = .006 + (.030 + .05 * w) * v; q.keyframe_insert('energy', frame=f)
        u = ease(f / n); h = H[f] * .7 + H[1] * .3; c.key(f, h + V((.20 - .12 * u, -.86 + .17 * u, .02)), h + V((0, -.02, -.055)), roll=-2 + 3 * u, focus=H[f] + V((0, -.03, -.02)), shake=.008); label(c, T, f, .12, .72, .62)
    done(.4, .16)


def n4(n):   # the room bends like a reflection, he stays straight
    day_room(); O = room(); P = man(browInnerUp=.7, eyeWideLeft=.4, eyeWideRight=.4); even_legs(P); k = Take('77_02'); stage(P); t = lambda f: 1.2 + (f - 1) / FPS; plant(P, k, t, b=n); act(P, k, t, n); bend(O, lambda f: ease(f / n, .02, .55), n); c = up(Cam(33, 4), .075); T = tag(c, '48 HOURS', 5)
    for f in range(0, n + 2): u = ease(f / n); c.key(f, (-.55 + .35 * u, -3.95 + .45 * u, 1.30), (0, 0, 1.0), roll=-1.5 + 3 * u, focus=(0, 0, 1.4), shake=.025); label(c, T, f, .12, .72, 2.6)
    P.fast(False); done(.30, .12)


def flock(n, N=46, seed=7):
    """Butterflies that come out of the back wall, circle him and dissolve. They never pass in front of him."""
    src = join(glb('fly_a'), 'fly'); a = coords(src); s = .155 / float(np.ptp(a[:, 1])); src.data.transform(Matrix.Scale(s, 4) @ Matrix.Translation((30, 0, 3))); q = coords(src); w = np.clip((np.abs(a[:, 1]) - 2) / 5, 0, 1); print('FLY', len(q), q.min(0).round(3), q.max(0).round(3), flush=True); r = random.Random(seed); kinds = []; 
    def tr(q, d): c, z = np.cos(np.radians(d)), np.sin(np.radians(d)); y = np.abs(q[:, 1]); t = q.copy(); t[:, 1] = np.sign(q[:, 1]) * (y * c - q[:, 2] * z); t[:, 2] = y * z + q[:, 2] * c; return q + (t - q) * w[:, None]   # both wings up (d > 0) or down
    up_, dn = tr(q, 62.).astype(np.float32), tr(q, -34.).astype(np.float32)
    for s_ in src.material_slots:
        m = s_.material; g = G(m.node_tree); out = next(x for x in m.node_tree.nodes if x.type == 'OUTPUT_MATERIAL' and x.is_active_output); sh = out.inputs[0].links[0].from_socket; oi = g.n('ShaderNodeObjectInfo'); nz = g.noise(g.n('ShaderNodeTexCoord').outputs['Object'], 70, 4, .6).outputs[0]; nz = g.math('ADD', g.math('MULTIPLY', g.math('SUBTRACT', nz, .5), 1.7), .5, clamp=True); al = oi.outputs['Alpha']; on = g.smooth(g.math('SUBTRACT', g.math('MULTIPLY', al, 1.1), nz), 0, .04); rim = g.math('MULTIPLY', g.math('SUBTRACT', 1, g.smooth(g.math('SUBTRACT', g.math('MULTIPLY', al, 1.1), nz), .03, .14)), g.math('SUBTRACT', 1, g.smooth(al, .93, .99)))
        em = g.n('ShaderNodeEmission'); em.inputs[0].default_value = 1, .45, .08, 1; em.inputs[1].default_value = 3; a1, a2 = g.n('ShaderNodeMixShader'), g.n('ShaderNodeMixShader'); g.put(a1.inputs[0], rim); g.put(a1.inputs[1], sh); g.put(a1.inputs[2], em.outputs[0]); g.put(a2.inputs[0], on); g.put(a2.inputs[1], g.n('ShaderNodeBsdfTransparent').outputs[0]); g.put(a2.inputs[2], a1.outputs[0]); g.put(out.inputs[0], a2.outputs[0])
        p = principled(m); bc = p.inputs['Base Color'] if p else None
        if bc and bc.links: old = bc.links[0].from_socket; g.put(bc, g.mix(1, g.mix(g.math('GREATER_THAN', oi.outputs['Random'], .5), (1, .30, .015, 1), (1, .55, .03, 1)), old, 'MULTIPLY')); g.put(p.inputs['Emission Color'], bc.links[0].from_socket); p.inputs['Emission Strength'].default_value = .35
        if p: [p.inputs[x].links and m.node_tree.links.remove(p.inputs[x].links[0]) for x in ('Metallic', 'Roughness')]; p.inputs['Metallic'].default_value = 0; p.inputs['Roughness'].default_value = .9; p.inputs['Specular IOR Level'].default_value = .1   # no gold foil
    for i in range(9):
        o = src.copy(); o.data = src.data.copy(); o.shape_key_add(name='Basis'); K = [o.shape_key_add(name=x) for x in ('up', 'down')]; [kb.data.foreach_set('co', v.ravel()) for kb, v in zip(K, (up_, dn))]; rate, ph0 = r.uniform(5., 7.), r.random() * 6.3
        for f in range(0, n + 2): v = math.sin(f / FPS * rate * 6.283 / 2 + ph0); K[0].value = max(v, 0); K[1].value = max(-v, 0); [x.keyframe_insert('value', frame=f) for x in K]
        kinds.append(o.data)
    src.hide_render = True; bpy.data.objects.remove(src)
    for i in range(N):
        o = link(bpy.data.objects.new('fly', kinds[i % 9])); o.rotation_mode = 'QUATERNION'; f0 = r.uniform(-52, 14); sd = r.choice((-1, 1)); wx, wz = sd * r.uniform(.2, 1.7), r.uniform(.8, 2.2); R0 = r.uniform(.66, 1.30); th = math.pi / 2 - sd * r.uniform(.45, 1.75); om = r.uniform(.5, .95) / FPS * (1 if i % 2 else -1); z0 = r.uniform(.70, 2.30); wob = r.random() * 6.3; f1 = r.uniform(58, 84); big = r.uniform(.8, 1.25)
        def at(f):
            s = ease((f - f0) / 62); a = math.pi / 2 + 1.95 * math.sin((th - math.pi / 2) / 1.95 + om * (f - f0 - 30)); p = V((R0 * math.cos(a), R0 * math.sin(a) + .05, z0 + .10 * math.sin(f * .11 + wob)))   # they swing from side to side behind him and stay beside his body
            return V((wx, 2.62, wz)).lerp(p, s) + V((.02 * math.sin(f * .9 + wob), 0, .025 * math.sin(f * .7 + 2 * wob)))
        for f in range(0, n + 2):
            p = at(f); v = at(f + 1) - at(f - 1); v = v if v.length > 1e-4 else V((0, -1, 0)); v.z *= .5; qn = v.to_track_quat('-X', 'Z')
            if o.rotation_quaternion.dot(qn) < 0: qn.negate()
            al = 1 - ease((f - f1) / 11); key(o, f, location=p, rotation_quaternion=qn, scale=(big if f > f0 - 2 and al > .002 else 0,) * 3, color=(1, 1, 1, al))


def n5(n):   # butterflies that are not there
    day_room(); room(); P = man(browInnerUp=.6, eyeWideLeft=.45, eyeWideRight=.45, browOuterUpLeft=.4, browOuterUpRight=.4); even_legs(P); k = Take('77_02'); stage(P); t = lambda f: 4.25 + (f - 1) / FPS; plant(P, k, t, b=n); act(P, k, t, n); flock(n); bpy.context.scene.render.motion_blur_shutter = .25; c = up(Cam(30, 4.5), .10)
    for f in range(0, n + 2): u = ease(f / n); c.key(f, (1.35 - .60 * u, -3.0 - .10 * u, 1.15 + .15 * u), (.03, .05, 1.10), roll=2 - 3 * u, focus=(0, 0, 1.6), shake=.025)
    P.fast(False); done(.30, .12)


def germ(r=1.):
    """One spiky germ: a rough ball with knobbed hairs."""
    a, b = body.wet('germ', (.16, .42, .07), .42, .35, .5, .6, 3, .4), body.wet('germ spikes', (.50, .62, .10), .4, .3, .4, .3, 5, .2); [setattr(principled(m).inputs['Subsurface Scale'], 'default_value', .06) for m in (a, b)]
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5, radius=1); o = bpy.context.object; o.data.materials.append(a); O = [o]
    for v in o.data.vertices: v.co *= .82 + .10 * noise.noise(v.co * 2.6) + .05 * noise.noise(v.co * 7)
    for i in range(46): z = 1 - 2 * (i + .5) / 46; t = i * 2.39996; d = V((math.sqrt(1 - z * z) * math.cos(t), math.sqrt(1 - z * z) * math.sin(t), z)); O.append(tube('s', d * .75, d * 1.14, .035, b, 10)); bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=9, radius=.085, location=d * 1.16); q = bpy.context.object; q.data.transform(q.matrix_world); q.matrix_world = Matrix(); q.data.materials.append(b); O.append(q)
    o = join(O, 'germ'); o.data.shade_smooth(); o.data.transform(Matrix.Scale(r, 4)); return o


def white_cell(R):
    """A pale, ruffled white blood cell. Shape keys: reach (an arm that grows towards +X and the lens) and two slow wobbles."""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=7, radius=1); o = bpy.context.object; o.name = 'white cell'; m = body.wet('white cell', (.84, .81, .76), .46, .45, .25, .12, 9, .08); principled(m).inputs['Subsurface Scale'].default_value = .10; principled(m).inputs['Subsurface Radius'].default_value = 1, .85, .75; principled(m).inputs['Emission Color'].default_value = .80, .88, 1, 1; principled(m).inputs['Emission Strength'].default_value = .05; o.data.materials.append(m); o.data.shade_smooth(); q = coords(o); D = [V(p).normalized() for p in q]
    lump = lambda d, s: 1 + .12 * noise.noise(d * 2.2 + V((s, 0, 0))) + .10 * noise.noise(d * 4.6 + V((0, s, 0))) + .035 * noise.noise(d * 9 + V((s, s, 0)))
    base = np.array([d * lump(d, 0) * R for d in D]); o.data.vertices.foreach_set('co', base.astype(np.float32).ravel()); o.shape_key_add(name='Basis'); ax = V((.82, .50, .06)).normalized(); arm = []
    for d, p in zip(D, base): c = max(d.dot(ax), 0); side = d - ax * d.dot(ax); f = ease(c, .45, .93); arm.append(np.array(V(p) + ax * R * 1.35 * f - side * R * .22 * f + V((0, 0, R * .25)) * f * f + V((0, 0, R * .16 * noise.noise(d * 4))) * f))
    for nm, v in (('reach', np.array(arm)), ('a', np.array([d * lump(d, 3.1) * R for d in D])), ('b', np.array([d * lump(d, 6.7) * R for d in D]))): k = o.shape_key_add(name=nm); k.slider_min = -1; k.slider_max = 2; k.data.foreach_set('co', v.astype(np.float32).ravel())
    return o


def nucleus(W, R):
    """Make the white cell clear like jelly, with the dark nucleus of three joined lobes inside."""
    m = W.data.materials[0]; p = principled(m); g = G(m.node_tree); lw = g.n('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; g.put(p.inputs['Alpha'], g.math('ADD', .16, g.math('MULTIPLY', lw.outputs['Facing'], 1.0), clamp=True)); mb = bpy.data.metaballs.new('nucleus'); mb.resolution = mb.render_resolution = R * .05; o = link(bpy.data.objects.new('nucleus', mb))
    for x, y, z, k in ((-.42, .05, .18, .50), (-.05, .12, -.22, .46), (.34, .08, .14, .50), (-.24, .10, -.03, .30), (.15, .10, -.05, .30)): e = mb.elements.new(); e.co = V((x, y, z)) * R; e.radius = k * R * 1.25
    mb.materials.append(body.wet('nucleus', (.17, .06, .30), .5, .3, .3, .4, 8, .15)); o.parent = W


def n6(n):   # inside an artery: germs slip past a white blood cell that is too slow
    inside((.50, .10, .07), (.10, .015, .012), .55); o, path = body.vessel(1., 30, .45); principled(o.data.materials[0]).inputs['Coat Weight'].default_value = .18; principled(o.data.materials[0]).inputs['Roughness'].default_value = .5; r = random.Random(12); cell = body.red_cell('rbc', .105); cell.hide_render = True; G_ = germ(1.); G_.hide_render = True; Q = []
    for _ in range(6000):   # the middle stays free for the cell and the germs; all red cells keep their distance and the same speed
        a = r.random() * 6.283; d = .30 + .56 * math.sqrt(r.random()); x, z, s0 = d * math.cos(a), d * math.sin(a), r.random() * 20
        if z > -.44 or any((x - q[2]) ** 2 + (z - q[3]) ** 2 + min(abs(s0 - q[1]), 20 - abs(s0 - q[1])) ** 2 < .30 ** 2 for q in Q): continue
        Q.append((link(bpy.data.objects.new('cell', cell.data)), s0, x, z, 1., r.uniform(-1, 1), r.uniform(.9, 1.1)))
        if len(Q) == 130: break
    print('CELLS', len(Q), flush=True)
    W = white_cell(.36); nucleus(W, .36); at = path(3.05) + V((-.33, 0, -.02)); W.location = at; K = W.data.shape_keys.key_blocks; F = [(5.2, .34, .08, 1.00, .135), (6.4, .10, .06, 1.05, .12), (7.0, .52, -.16, 1.1, .13), (8.2, .22, -.06, 1.12, .14), (9.4, .46, .10, 1.05, .11), (10.5, .12, .0, 1.1, .13), (11.5, .40, .02, 1.1, .12)]; GO = [(link(bpy.data.objects.new('germ', G_.data)), *x) for x in F]
    for y, p, col in ((-1.0, 9, (1, .90, .86)), (-4.4, 15, (1, .72, .60)), (-8, 30, (1, .55, .40)), (-15, 80, (1, .42, .28)), (-23, 150, (1, .42, .28))): l = bpy.data.lights.new('l', 'POINT'); l.energy = p; l.color = col; l.shadow_soft_size = .3; l.specular_factor = .2; x = link(bpy.data.objects.new('l', l)); x.location = path(-y) + V((.25, 0, .45))
    lamp(at + V((.15, 1.5, .55)), at, .45, 10, (.95, .97, 1)); c = up(Cam(27, 5.6, (.01, 100)), .05); T = tag(c, 'WHITE\nBLOOD CELL', 34)
    for f in range(0, n + 2):
        t = f / FPS; u = ease(f / n)
        for e, s0, x, z, v, w, sc in Q:
            s = (s0 - 1.15 * v * t) % 20 + .9; s2 = (s0 - 1.15 * v * (t - 1 / FPS)) % 20 + .9; e.rotation_mode = 'XYZ'; key(e, f, location=path(s) + V((x, 0, z)), rotation_euler=(w * 2 + t * w, s0 + t * .8 * w, w * 5), scale=(0,) * 3 if s > s2 else (sc,) * 3)
        for i, (e, s0, x, z, v, rr) in enumerate(GO): s = s0 - 1.55 * v * t; q = ease((5.0 - s) / 1.5); key(e, f, location=path(max(s, -1)) + V((lerp(x, max(x, .62), q), 0, z + .04 * math.sin(t * 2 + i) - .16 * ease((2.0 - s) / 1.4))), rotation_euler=(t * .9 + i, t * .6 + 2 * i, i), scale=(rr if s > .35 else 0,) * 3)
        K['reach'].value = ease(t, .7, 2.7) * .95 + .05 * math.sin(t * 5); K['a'].value = .5 + .5 * math.sin(t * 1.9); K['b'].value = .5 * math.sin(t * 1.3 + 1); [K[x].keyframe_insert('value', frame=f) for x in ('reach', 'a', 'b')]
        c.key(f, path(.35 + .35 * u) + V((.10 - .06 * u, 0, .12)), path(4.2) + V((.02, 0, -.02)), roll=-5 + 8 * u, focus=path(2.95), shake=.02); label(c, T, f, .12, .66, .85)
    done(.35, .14)


def n7(n):   # the glass head from the side: the glowing brain goes dark in one wave, and comes back
    inside((.05, .08, .16), (.006, .010, .022), .6); room(True); P, W, B, m, g, src, pos, keep, H = glass_head(n, math.radians(70), Take('77_02'), 1.3); keep.outputs[0].default_value = .62; q = g.n('ShaderNodeSeparateXYZ'); g.put(q.inputs[0], pos); a, b, tm = (g.n('ShaderNodeValue') for _ in range(3))
    on = g.math('MAXIMUM', g.smooth(g.math('SUBTRACT', q.outputs[1], a.outputs[0]), -.012, .012), g.smooth(g.math('SUBTRACT', b.outputs[0], q.outputs[1]), -.012, .012)); nz = g.noise(pos, 46, 3, .55, tm.outputs[0]).outputs[0]; net = g.math('SUBTRACT', 1, g.smooth(g.math('ABSOLUTE', g.math('SUBTRACT', nz, .5)), 0, .075)); spots = g.smooth(g.noise(pos, 20, 2, .5, g.math('ADD', tm.outputs[0], 9)).outputs[0], .45, .68); p = principled(m); p.inputs['Emission Color'].default_value = 1, .20, .012, 1; g.put(p.inputs['Emission Strength'], g.math('MULTIPLY', on, g.math('ADD', .10, g.math('MULTIPLY', g.math('ADD', net, g.math('MULTIPLY', spots, .5)), 1.05))))
    old = p.inputs['Base Color'].links[0].from_socket; g.put(p.inputs['Base Color'], g.mix(on, g.vmath('MULTIPLY', old, (.16, .22, .42)), g.vmath('MULTIPLY', old, (.55, .30, .20)))); L = bpy.data.lights.new('thought', 'POINT'); L.color = 1, .45, .12; L.shadow_soft_size = .04; o = link(bpy.data.objects.new('thought', L)); W.hold(o); o.location = 0, 0, -.075
    c = Cam(50, 5.6, (.02, 200)); T = tag(c, 'MICROSLEEP', 38); lamp((-1.3, -1.4, 2.2), (0, 0, 1.7), .7, 20, (1, .90, .80)); lamp((1.2, .9, 2.0), (0, 0, 1.7), .6, 24, (.45, .68, 1))
    for f in range(0, n + 2):
        u = ease(f / n); a.outputs[0].default_value = lerp(-.11, .11, ease(f, 28, 46)); b.outputs[0].default_value = lerp(-.11, .11, ease(f, 68, 86)); tm.outputs[0].default_value = f / FPS * .9; [z.outputs[0].keyframe_insert('default_value', frame=f) for z in (a, b, tm)]
        L.energy = .30 * max(1 - ease(f, 28, 46), ease(f, 68, 86)) + .004; L.keyframe_insert('energy', frame=f); h = H[f] * .7 + H[1] * .3; c.key(f, h + V((-.34 + .24 * u, -.84 + .07 * u, -.06 + .07 * u)), h + V((.015, -.02, -.055)), roll=2 - 3 * u, focus=H[f] + V((0, -.05, 0)), shake=.008); label(c, T, f, .12, .76, .68)
    done(.4, .16)


def n8(n):   # three ticks of the clock, and behind it his eyes fall shut
    P, top = abed(44); P.face(browInnerUp=.2); wet_eyes(P); sky('hotel_room', az=200, strength=.26, sun=0); window_light(-64, 24, (.05, .35, top + .2), 3.0, (1, .80, .58)); bedroom(P, top, 'awake'); nightstand((1.10, .10, 0), 0); t0 = 5 * 3600 + 17 * 60 + 20.; tick = lambda f: sum(ease(f, x, x + 2) for x in (4, 34, 64)); clock((1.00, .02, .616), math.radians(62), lambda f: t0 + tick(f), n)
    lamp((2.1, -.9, 1.5), (.9, .1, .7), .6, 5, (1, .96, .90)); c = up(Cam(92, 22, (.02, 200)), .14)
    for f in range(0, n + 2): u = ease(f / n); lids(P, f, .12 + .88 * (ease(f, 16, 27) - ease(f, 52, 58))); breathe(P, f, f / FPS, .25); c.key(f, (2.62 - .12 * u, -.95 + .05 * u, 1.12 - .02 * u), (.5, .25, .76), roll=-1 + 1.5 * u, focus=(.48, .25, .78), shake=.005)
    done(.3, .12)


def n9(n):   # eyes wide open, a light moves over them, and they do not follow
    inside((.055, .045, .06), (.010, .008, .012), .8); P = man(browInnerUp=.15, eyeWideLeft=.7, eyeWideRight=.7, eyeBlinkLeft=0, eyeBlinkRight=0); wet_eyes(P); k = Take('77_02'); la = P.part('eyelash'); M = P.body.matrix_world; z0 = (M @ V(P.body['eye'])).z
    low = la.vertex_groups.new(name='low'); low.add([v.index for v in la.data.vertices if (la.matrix_world @ v.co).z < z0 - .003], 1, 'REPLACE'); q = la.modifiers.new('no lower lashes', 'MASK'); q.vertex_group = 'low'; q.invert_vertex_group = True; print('LASH', len(la.data.vertices), len([v for v in la.data.vertices if (la.matrix_world @ v.co).z < z0 - .003]), flush=True)   # so close, the lit lid between the clumps looks like teeth
    for m in P.part('high-poly').material_slots: i = principled(m.material).inputs['Base Color']; g = G(m.material.node_tree); h = g.n('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = .62; h.inputs['Value'].default_value = 1.35; g.put(h.inputs['Color'], i.links[0].from_socket); g.put(i, h.outputs[0])
    for f in range(0, n + 2): P.pose(f, k, 2.2 + (f - 1) / FPS * .05, travel=True)   # asleep with open eyes: almost still
    H = carried(P, P.body.matrix_world @ V(P.body['eye']), n); e = H[1].copy(); g_ = carried(P, P.body.matrix_world @ (V(P.body['eye']) + V((0, -1, 0))), n)[n // 2] - H[n // 2]; yw = math.atan2(g_.x, -g_.y); R_ = Matrix.Rotation(yw, 3, 'Z'); print('GAZE', round(math.degrees(yw), 1), flush=True); r = random.Random(4)
    for i in range(16): bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=r.uniform(.02, .05), location=e + R_ @ V((r.uniform(-1.6, 1.6), r.uniform(3.2, 5.5), r.uniform(-1.1, 1.4)))); bpy.context.object.data.materials.append(mat('far light', (0, 0, 0), .5, Emission_Color=(*r.choice(((1, .48, .14), (1, .70, .40), (.95, .10, .04), (.45, .65, 1))), 1), Emission_Strength=r.uniform(5, 14)))
    S = lamp(e + V((0, -1, .3)), e, .30, 1, (1, .84, .62)); lamp(e + R_ @ V((-.7, -.8, .5)), e, .5, 10, (.66, .80, 1)); lamp(e + R_ @ V((.9, .5, .3)), e, .4, 6, (1, .42, .16)); c = up(Cam(74, 7, (.02, 100)), .14); bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=.05); spark = bpy.context.object; spark.data.materials.append(mat('spark', (0, 0, 0), .5, Emission_Color=(1, .80, .55, 1), Emission_Strength=40.))   # its mirror image travels over both eyes
    for f in range(0, n + 2):
        s = ((f + 4) % 27) / 27; a = -1.25 + 2.5 * s; q = e + R_ @ V((.85 * math.sin(a), -.85 * math.cos(a), .34)); key(S, f, location=q, rotation_euler=(q - e).to_track_quat('Z', 'Y').to_euler()); S.data.energy = .3 + 13 * math.sin(math.pi * s) ** 1.5; S.data.keyframe_insert('energy', frame=f); key(spark, f, location=e + R_ @ V((.75 * math.sin(a), -.75 * math.cos(a), .24)), scale=(max(math.sin(math.pi * s), .001),) * 3)   # grows and fades, so it never jumps from one side to the other
        u = ease(f / n); h = H[f]; c.key(f, h + R_ @ V((.09 - .06 * u, -.67 + .03 * u, .012)), h + V((0, 0, -.004)), roll=1.5 - 2 * u, focus=H[f], shake=.004)
    P.fast(False); done(.45, .16)


YD = .9144
def football(x0, m_line, y0=0.):
    """A full-size American football field beside the road: x0 = the side line next to the road, y0 = the 50 yard line."""
    W = 53.33 * YD; L = 50 * YD; EZ = 10 * YD; z = .03; x1 = x0 - W; xm = (x0 + x1) / 2
    def mow(g, pos, c, r): q = g.n('ShaderNodeSeparateXYZ'); g.put(q.inputs[0], pos); u = g.math('FLOORED_MODULO', g.math('ADD', q.outputs[1], 500 * YD - y0), 10 * YD); a = g.smooth(u, 5 * YD - .05, 5 * YD + .05); return g.mix(g.math('MULTIPLY', a, .55), c, g.vmath('SCALE', c, scale=1.75)), r
    gm = ground('turf', 'leafy_grass', 2.6, (.16, .33, .09), .14, .02, extra=mow); terrain('field', x1 - 6, x0 + 2.4, y0 - L - EZ - 5, y0 + L + EZ + 5, 2, 2, lambda x, y: 0, gm)
    for s, col in ((-1, (.20, .004, .004)), (1, (.012, .045, .26))): ez = paint_mat('end zone', col, .25); quads('ez', [(x1, x0, *sorted((y0 + s * L, y0 + s * (L + EZ))))], z * .6, ez)
    w = .16; R = [(x1, x0, y0 + d * YD - w, y0 + d * YD + w) for d in range(-50, 51, 5)] + [(x - .3, x + .3, y0 - L - EZ, y0 + L + EZ) for x in (x0, x1)] + [(x1, x0, y - .3, y + .3) for y in (y0 - L - EZ, y0 + L + EZ)]; R += [(xm + sx * 2.82 - .5, xm + sx * 2.82 + .5, y0 + d * YD - .07, y0 + d * YD + .07) for sx in (-1, 1) for d in range(-49, 50)]; quads('lines', R, z, m_line)
    for d in range(-40, 41, 10):
        for x in (x0 - 8.5, x1 + 8.5): text(str(50 - abs(d)), 5.2, m_line, (x, y0 + d * YD, z + .004), extrude=0, font=world.FONT)
    yl = mat('goal', (.85, .55, .02), .4)
    for s in (-1, 1): y = y0 + s * (L + EZ); [tube('goal', a, b, .13, yl, 10) for a, b in (((xm, y + s * 1.5, 0), (xm, y + s * 1.5, 3)), ((xm, y + s * 1.5, 3), (xm, y, 3)), ((xm - 2.82, y, 3.05), (xm + 2.82, y, 3.05)), ((xm - 2.82, y, 3), (xm - 2.82, y, 10)), ((xm + 2.82, y, 3), (xm + 2.82, y, 10)))]
    return x1


def clear(x0, x1, y0, y1, flat=-.35):
    """Take trees, bushes and grass off a piece of land and level it."""
    for o in bpy.context.scene.objects:
        if o.type != 'MESH': continue
        if o.name in ('trees', 'shrubs', 'grass') and 'sz' in o.data.attributes:
            c = coords(o); a = np.empty(len(c), np.float32); o.data.attributes['sz'].data.foreach_get('value', a); a[(c[:, 0] > x0) & (c[:, 0] < x1) & (c[:, 1] > y0) & (c[:, 1] < y1)] = 0; o.data.attributes['sz'].data.foreach_set('value', a)
        elif o.name.startswith('fieldR'): c = coords(o); d = np.maximum(np.maximum(x0 - c[:, 0], c[:, 0] - x1), np.maximum(y0 - c[:, 1], c[:, 1] - y1)); k = np.clip(d / 14, 0, 1); c[:, 2] = flat + (c[:, 2] - flat) * k; o.data.vertices.foreach_set('co', c.ravel()); o.data.update()


def n10(n):   # from the air: the car drives past a whole football field, a yellow line grows behind it
    sky('qwantani_mid_morning_puresky', az=205, strength=.9, sun=4.2, elev=34); world.highway(-260, 620, 23, (-90, 90), (-60, 60), lamps=False); L = 50 * YD; clear(-70, -9, -L - 14, L + 14, -.04); football(-13.5, paint_mat('chalk', (.86, .86, .84), .22)); C = red_car(False); f0, f1 = 8, 103; v = 2 * L / ((f1 - f0) / FPS); y0 = L + v * (f0 - 1) / FPS; y = steer(C, n, lambda t: 0., v, y0)
    ye = mat('trail', (.10, .05, 0), .9, Emission_Color=(1, .60, 0, 1), Emission_Strength=.9); tr = mesh('trail', [(-1.1, 0, .03), (1.1, 0, .03), (1.1, -1, .03), (-1.1, -1, .03)], [(0, 1, 2, 3)], ye); tr.location.y = L; quads('ends', [(-13.5, 2.2, s * L - .35, s * L + .35) for s in (-1, 1)], .045, ye); c = up(Cam(24, 11), .05); T = tag(c, '100 YARDS', 62); print('SPEED', round(v * 2.23694, 1), 'mph', flush=True)
    for f in range(0, n + 2): u = ease(f / n, .02, .97); yb = min(max(y(f) + 2.2, -L), L - .01); key(tr, f, scale=(1, L - yb, 1)); c.key(f, V((-6.5, y(f) - 14, 6.5)).lerp(V((-27, -L - 64, 64)), u), V((-2.2, y(f) + 1, .3)).lerp(V((-26, -L + 30, 0)), u), roll=0, focus=(0, y(f), .7), shake=.12); label(c, T, f, .12, .78, 12.)
    haze(dist=1500); done(.2, .12)


def n11(n):   # payoff: it drifts off the road, and at the last moment swerves back
    dusk(158, .75, 3.4, 13, (1, .74, .46)); world.highway(-330, 150, 27, (-200, 40), (-190, 40), lamps=False)
    for o in list(bpy.data.objects):
        if o.name.startswith('railR'): bpy.data.objects.remove(o)
    C = red_car(True, 0); x = lambda t: -3.6 - 5.3 * ease(t, .15, 1.95) + 5.0 * ease(t, 1.98, 2.95); v = 25.; y = steer(C, n, x, v, 0., .45); c = up(Cam(27, 4.5), .06); wh = mat('post', (.75, .75, .73), .5); rf = mat('post light', (.9, .25, .02), .3, Emission_Color=(1, .22, .01, 1), Emission_Strength=1.2); Y = np.arange(-200, 40, 12.); boxes('posts', [((-11.35, q, .45), (.11, .11, .95)) for q in Y], wh, .01); boxes('reflectors', [((-11.35, q + .06, .78), (.12, .02, .14)) for q in Y], rf)
    r = random.Random(3); W = [(w.location.copy(), q) for w, q in C.wheels]; tr = abs(W[0][0].x); ys = sorted({round(w.y, 2) for w, _ in W}); D = [fx.Puffs(fx.puff_mat(f'dust{i}', q, .9, 2.1), c) for i, q in enumerate(((.42, .33, .24), (.60, .50, .38)))]
    for f in range(0, n + 2):
        t = (f - 1) / FPS; xr = x(t) - tr
        if xr < -8.95:
            for wy in (ys[0], ys[-1]):
                for _ in range(2): r.choice(D).add(f, (xr + r.gauss(0, .12), y(f) + wy + .2, .10), (r.uniform(-1.6, .5), -v * r.uniform(.45, .75), r.uniform(.4, 1.5)), .14, r.uniform(.7, 1.6), r.uniform(24, 48), r.uniform(.45, .8), .35, r.random() * 6, .7)
    stone = mat('stones', (.30, .26, .21), .9); fx.debris('stones', 260, (x(1.75) - tr, y(1.75 * FPS + 1), .04), int(1.55 * FPS), stone, (2, 9), (1, 5.5), 0, (.012, .045), seed=6, spot=1.2)
    for f in range(0, n + 2): t = (f - 1) / FPS; u = f / n; xl = sum(x(t - .05 * i) for i in range(12)) / 12; c.key(f, (xl + 1.9 - .6 * u, y(f) + 9.0 - .8 * ease(u), 2.1 + .1 * u), (x(t) * .5 + xl * .5 - .35, y(f) - 1.5, .70), roll=-1.5 + 3 * ease(t, 1.9, 2.5), focus=(x(t), y(f) + 1.5, .7), shake=.06); [d.key(f) for d in D]
    haze((.74, .58, .46), 2300); done(.35, .16)
