"""Why Does Your Heart Keep Beating When You Never Tell It To? One function per shot, like run200.py: each builds its set, keys frames
0..n+1 and returns nothing. All beats come from BEATS, so picture and heart sounds share one clock."""
from lib import *
import fx, world, body
from body import every, pulse
from run200 import cam_at

RED, YEL, WHT = (.85, .015, .008), (1, .52, .004), (1, 1, 1)
SHOTS = [
    # name, first and end frame in the video (30 fps); cuts sit just before the line they belong to
    ('h1', 0, 82), ('h2', 82, 170), ('h3', 170, 249), ('h4', 249, 312), ('h5', 312, 420), ('h6a', 420, 474), ('h6b', 474, 509),
    ('h7', 509, 628), ('h8a', 628, 672), ('h8b', 672, 714), ('h8c', 714, 764), ('h9', 764, 843), ('h10', 843, 955)]
T0 = {n: a / FPS for n, a, _ in SHOTS}
# beat times in the video (s): 70 a minute, slow at rest, fast under stress, 92 for the new heart; each run is tied to a spoken word.
# In h5 one signal is slowed down (SIGNAL = start and end of its way), so the heart waits for it and squeezes when it arrives.
SIGNAL = (11.62, 13.46)
BEATS = (every(70, 1.03, 0, 5.6) + every(70, 9.10, 5.7, 10.35) + [10.62, 13.62] + every(70, 15.50, 14.0, 20.9) + every(70, 21.15, 21.0, 22.3)
         + every(48, 22.62, 22.4, 23.75) + every(130, 24.08, 23.8, 25.45) + every(80, 26.0, 25.5, 28.05) + every(92, 28.70, 28.04, 32))


def inside(top=(.55, .16, .10), low=(.05, .008, .007), strength=.5):
    """The warm dark of the body: light from above fading to deep red."""
    s = bpy.context.scene; w = bpy.data.worlds.new('inside'); s.world = w; w.use_nodes = True; g = G(w.node_tree); z = g.n('ShaderNodeSeparateXYZ'); g.put(z.inputs[0], g.n('ShaderNodeTexCoord').outputs['Generated'])
    b = w.node_tree.nodes['Background']; g.put(b.inputs[0], g.mix(g.smooth(z.outputs[2], -.6, .9), (*low, 1), (*top, 1))); b.inputs[1].default_value = strength


def lamp(loc, look, size, power, color=(1, 1, 1)):
    L = bpy.data.lights.new('lamp', 'AREA'); L.energy = power; L.size = size; L.color = color; o = link(bpy.data.objects.new('lamp', L)); o.location = loc; o.rotation_euler = (V(loc) - V(look)).to_track_quat('Z', 'Y').to_euler(); return o


def done(exposure=.25, bloom=.14):
    linear(); finish(bloom); bpy.context.scene.view_settings.exposure = exposure


HERE = os.path.dirname(os.path.abspath(__file__))


# ---------------------------------------------------------------- people with a see-through chest
def jersey(o):
    """Shorts seen from close by: soft folds, a fine knit and an elastic waistband instead of the coarse relief of the model."""
    for m in [sl.material for sl in o.material_slots if sl.material and not sl.material.get('jersey')]:
        m['jersey'] = 1; p = principled(m); g = G(m.node_tree)
        for n in list(m.node_tree.nodes):
            if n.type == 'DISPLACEMENT': n.inputs['Scale'].default_value = 0   # this one made the cloth look like rock
        c = g.n('ShaderNodeTexCoord').outputs['Generated']; z = g.n('ShaderNodeSeparateXYZ'); g.put(z.inputs[0], c); band = g.smooth(z.outputs[2], .922, .930); seam = g.math('SUBTRACT', 1, g.smooth(g.math('ABSOLUTE', g.math('SUBTRACT', z.outputs[2], .926)), .002, .008))
        fold = g.noise(g.vmath('MULTIPLY', c, (7, 4, 3)), 1.6, 3, .55, .6).outputs[0]; knit = g.noise(g.vmath('MULTIPLY', c, (1.9, 1.1, 1)), 260, 3, .6).outputs[0]; rib = g.math('MULTIPLY', band, g.math('SINE', g.math('MULTIPLY', z.outputs[2], 900)))
        nr = g.bump(fold, .75, .012); nr = g.bump(knit, .5, .0007, nr); nr = g.bump(g.math('SUBTRACT', g.math('MULTIPLY', rib, .3), seam), .8, .0012, nr); g.put(p.inputs['Normal'], nr)
        i = p.inputs['Base Color']; src = i.links[0].from_socket if i.links else tuple(i.default_value)[:3]; k = g.math('MULTIPLY', g.math('MULTIPLY_ADD', knit, .7, .65), g.math('MULTIPLY_ADD', fold, .5, .75)); k = g.math('MULTIPLY', k, g.math('SUBTRACT', 1, g.math('MULTIPLY', seam, .5))); g.put(i, g.vmath('SCALE', src, scale=g.math('MULTIPLY', k, g.math('MULTIPLY_ADD', band, .45, 1))))
        p.inputs['Roughness'].default_value = .85; p.inputs['Sheen Weight'].default_value = .2


def chest(P):
    """Measure the rib cage of a person in the standing rest pose: heart centre, front and back skin, half width."""
    bpy.context.view_layer.update(); off = [m for m in P.body.modifiers if m.type == 'MASK' and m.name != 'Hide helpers' and m.show_viewport]
    for m in off: m.show_viewport = False
    bpy.context.view_layer.update(); e = P.body.evaluated_get(bpy.context.evaluated_depsgraph_get()); q = e.to_mesh(); a = np.empty(len(q.vertices) * 3, np.float32); q.vertices.foreach_get('co', a); M = np.array(e.matrix_world); a = a.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]; e.to_mesh_clear()
    for m in off: m.show_viewport = True
    zh = P.rig.data.bones['upperarm01.L'].head_local.z * P.rig.scale.x - .135; q = a[(abs(a[:, 2] - zh) < .02) & (abs(a[:, 0]) < .05)]; f, b = float(q[:, 1].min()), float(q[:, 1].max()); w = float(a[(abs(a[:, 2] - zh + .07) < .015) & (abs(a[:, 0]) < .215)][:, 0].max())
    for o in P.parts:
        if 'short' in o.name: jersey(o)
    P.heart = V((.012, f + .083, zh)); P.f, P.b, P.w = f, b, w; print('CHEST', P.name, 'heart', [round(x, 3) for x in P.heart], 'front', round(f, 3), 'back', round(b, 3), 'half width', round(w, 3), 'top', round(float(a[:, 2].max()), 3), flush=True); return P


def see_through(P, extra=(), rim=(.55, .8, 1.), glow=.5, r=(.133, .20, .160), low=0., big=1.2, gap=(.092, .108), ghost=0.):
    """Open the chest of a posed person: ribs, lungs and a beating heart that all travel with the body. low = how far the opening sits
    below the heart (a camera at the feet looks in from below), big = the heart is drawn a little too large so it reads on a phone."""
    W = body.Window(P, [('spine02', P.heart, (9, 9, 9)), ('spine02', P.heart - V((0, 0, low)), r), *extra], rim, glow, skip=1, ghost=ghost); H = body.Heart(); H.o.scale = (big,) * 3; y = (P.f + P.b) / 2 - P.heart.y; R = body.ribs(2 * P.w * .84, (P.b - P.f) * .82, .355, (-P.heart.x, y, -.010), gap); L = [] if ghost else [body.lungs(2 * P.w * .74, (P.b - P.f) * .66, .25, (-P.heart.x, y + .010, .005))]; W.hold(H.o, R, *L); P.warm = H.glow('warm', V((.004, -.03, -.02)), .055, (1, .10, .05)); q = bpy.data.lights.new('in the chest', 'POINT'); q.energy = .55; q.shadow_soft_size = .03; q.color = (1, .80, .66); q = link(bpy.data.objects.new('in the chest', q)); q.location = -.045, -.105, .075; W.hold(q); P.H = H; P.W = W; return H


DOWN = {f'{b}.{sd}': (x * a, y, z) for sd, x in (('L', 1), ('R', -1)) for b, a, y, z in (('upperarm01', .17, .04, -1), ('lowerarm01', .09, -.12, -1), ('wrist', .02, -.12, -1), ('foot', .25, -.8, -.5))}


def lie(P, top, dirs, neck=13, head=(4, 0, 16), x=0.):
    """Lay a person on their back with the heart above the origin, head towards +Y, sunk a little into the bed (top = its height)."""
    P.rig.rotation_mode = 'XYZ'; P.rig.rotation_euler = -math.pi / 2, 0, 0; P.rig.location = x - P.heart.x, -P.heart.z, top + P.b - .022; q = lambda e: Euler([math.radians(v) for v in e]).to_quaternion(); P.aim(0, dirs, {'neck01': q((neck, 0, 0)), 'head': q(head)}, fist=20); P.hz = P.rig.location.z - P.heart.y; bpy.context.view_layer.update()


def breathe(P, f, t, rate=.25, k=.012):
    b = P.rig.pose.bones['spine02']; b.scale = (1 + k * (.5 - .5 * math.cos(6.283 * rate * t)),) * 3; b.keyframe_insert('scale', frame=f)


def sleeper(name='dan', top=.60):
    """Asleep on the back: one arm beside the body, the other up next to the pillow."""
    P = chest(Person(name)); P.face(eyeBlinkLeft=1, eyeBlinkRight=1); d = dict(DOWN); d.update({'upperarm01.L': (.95, .10, .22), 'lowerarm01.L': (.10, -.02, 1), 'wrist.L': (-.15, -.10, 1), 'upperarm01.R': (-.36, .05, -1), 'lowerarm01.R': (-.20, -.04, -1)}); lie(P, top, d); return P, top


def patient(top=.70):
    P = chest(Person('eli')); d = dict(DOWN); d.update({'upperarm01.L': (.30, .05, -1), 'upperarm01.R': (-.30, .05, -1), 'lowerarm01.L': (.05, -.05, -1), 'lowerarm01.R': (-.05, -.05, -1)}); lie(P, top, d, 17, (8, 0, -10)); return P, top


def dent(o, P, gap=.004, soft=3):
    """Press a pillow or mattress down where the body rests on it."""
    from mathutils.bvhtree import BVHTree
    dg = bpy.context.evaluated_depsgraph_get(); e = P.body.evaluated_get(dg); m = e.to_mesh(); M = e.matrix_world; T = BVHTree.FromPolygons([M @ v.co for v in m.vertices], [tuple(p.vertices) for p in m.polygons]); e.to_mesh_clear(); c = coords(o); lo = c[:, 2].min(); n = 0
    for i, p in enumerate(c):
        h = T.ray_cast(V((p[0], p[1], lo - .05)), V((0, 0, 1)))[0]
        if h and p[2] > h.z - gap: c[i, 2] = max(h.z - gap, lo + .004); n += 1
    o.data.vertices.foreach_set('co', c.ravel()); o.data.update(); s = o.modifiers.new('s', 'SMOOTH'); s.iterations = soft; s.factor = .5; print('DENT', o.name, n, flush=True)


def drape(name, m, thick=.012, puff=0.):
    """A cloth that was settled once by drape.py."""
    d = np.load(f'{HERE}/drapes/drape_{name}.npz'); o = mesh(name, d['v'], [tuple(int(i) for i in q) for q in d['f']], m, True); s = o.modifiers.new('t', 'SOLIDIFY'); s.thickness = thick; s.offset = 1
    if puff: t = bpy.data.textures.new('puff', 'CLOUDS'); t.noise_scale = .16; q = o.modifiers.new('p', 'DISPLACE'); q.texture = t; q.strength = puff; q.mid_level = .4
    s = o.modifiers.new('s', 'SUBSURF'); s.levels = 0; s.render_levels = 1; return o


def bedsheet(P, top, w, y0=-1.47, y1=.62, thick=.24, tint=(.92, .91, .88)):
    """A mattress under a stretched sheet: soft edges, small creases that run out from the body, pressed down where he lies."""
    def hf(x, y): e = max(abs(x) / (w / 2), abs(2 * (y - y0) / (y1 - y0) - 1)); d = math.hypot(x, max(abs(y + .35) - .6, 0)); return top - .002 + .004 * noise.fractal(V((x * 5, y * 5, 3)), 1, 2, 4) + .007 * noise.noise(V((x * 2 + y * 9, y * 3 - x * 7, 5))) * (1 - ease(d, .18, .5)) - .05 * ease(e, .93, 1.0) ** 2
    m = cloth('sheet', tint, 'cotton_jersey', .30, .0008); o = terrain('sheet', -w / 2, w / 2, y0, y1, 130, 190, hf, m); dent(o, P, .004, 3); boxes('mattress', [((0, (y0 + y1) / 2, top - .045 - thick / 2), (w - .004, y1 - y0 - .004, thick))], m, .03); return o


def cloth(name, tint, tex='rough_linen', size=.45, bump=.0012, var=.10):
    m = ground(name, tex, size, tint, var, bump, 1.); p = principled(m); p.inputs['Sheen Weight'].default_value = .12; p.inputs['Specular IOR Level'].default_value = .2; return m


def window_light(az, elev, at, energy=6., color=(1, .90, .76), size=(1.5, 1.9), dist=4., panes=(2, 3)):
    """Hard sun through a window: bars and wall outside the picture throw the window's shape on the bed."""
    a, e = math.radians(az), math.radians(elev); to = V((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))); q = to.to_track_quat('Z', 'Y'); W, Hh = size; B = []
    for sx in (-1, 1): B += [((sx * (W / 2 + 2), 0, 0), (4, 12, .02)), ((0, sx * (Hh / 2 + 2), 0), (W, 4, .02))]
    B += [((-W / 2 + W * i / panes[0], 0, 0), (.055, Hh, .02)) for i in range(1, panes[0])] + [((0, -Hh / 2 + Hh * i / panes[1], 0), (W, .045, .02)) for i in range(1, panes[1])]
    o = boxes('window', B, mat('window', (.8, .8, .8))); o.matrix_world = Matrix.Translation(V(at) + to * dist) @ q.to_matrix().to_4x4(); o.visible_camera = False; o.visible_diffuse = False; o.visible_glossy = False
    L = bpy.data.lights.new('sun2', 'SUN'); L.energy = energy; L.angle = math.radians(1.1); L.color = color; s = link(bpy.data.objects.new('sun2', L)); s.rotation_euler = q.to_euler(); return s


def at_cam(c, tag, f, y, w, d, x=0.):
    """Hold a label at a fixed place in the picture: y from the top 0..1, w = width as a part of the picture, x = shift, d = metres away."""
    if not hasattr(tag, 'w'): bpy.context.view_layer.update(); tag.w = tag.o.dimensions.x
    cam_at(c, f); Hh = 36 / c.o.data.lens * d; W = Hh * 9 / 16; tag.key(f, c.now @ V((x * W, (.5 - y) * Hh, -d))); tag.o.scale = tag.o.scale * (w * W / tag.w); tag.o.keyframe_insert('scale', frame=f)


def bedroom(P, top, quilt='bed'):
    """A tidy bed in the morning sun: mattress, dented pillow, duvet with real folds, oak headboard, wall, floor, bedside table."""
    bedsheet(P, top, 1.52)
    for x, tint in ((0, (.95, .94, .92)), (.72, (.80, .86, .92))): p = body.fit(body.plain('pillow'), .70, .46, .17, (x - .02, .43, top + .055)); p.data.materials.append(cloth('pillow', tint, 'cotton_jersey', .30, .0008)); dent(p, P, .003, 4)
    drape(quilt, cloth('duvet', (.20, .38, .62)), .028, .02); oak = ground('oak', 'oak_veneer_01', 1.1, (.95, .82, .66), .12, .002, .8); boxes('headboard', [((0, .74, top + .16), (1.75, .05, .75)), ((0, .74, top + .55), (1.80, .08, .04))], oak, .008); boxes('frame', [((0, -.42, top - .33), (1.60, 2.16, .16))], oak, .01)
    mesh('floor', [(-5, -5, 0), (5, -5, 0), (5, 1.2, 0), (-5, 1.2, 0)], [(0, 1, 2, 3)], ground('floor', 'laminate_floor_02', 1.7, (.95, .88, .80), .12, .002, .8)); mesh('wall', [(-5, .80, 0), (5, .80, 0), (5, .80, 3), (-5, .80, 3)], [(0, 1, 2, 3)], ground('wall', 'painted_plaster_wall', 1.8, (.93, .92, .88), .06, .003))
    boxes('rug', [((-1.35, -.5, .012), (.9, 1.7, .024))], cloth('rug', (.75, .70, .62), 'rough_linen', .9, .006), .008)


def thump(P, f, t, k=1.): P.warm(f, .22 + .75 * pulse(t, BEATS, .06, .08, .30)); return P.H.beat(f, t, BEATS, k)


# ---------------------------------------------------------------- shots
def h1(n):   # asleep in the morning sun, and the heart works on
    P, top = sleeper(); sky('hotel_room', az=200, strength=.62, sun=0); window_light(205, 40, (0, .02, top + .15), 3.6); bedroom(P, top); see_through(P, low=.045); c = Cam(35, 3.5, (.02, 200)); H = V((0, 0, P.hz))
    lamp((-1.6, -.9, 2.6), (0, 0, .8), 1.4, 9, (1, .93, .84))
    for f in range(0, n + 2): t = (f - 1) / FPS; u = ease(f / n); thump(P, f, t, 1.15); breathe(P, f, t); c.key(f, H + V((.34 - .20 * u, -.66 + .16 * u, 1.06 - .26 * u)), H + V((0, .035 - .02 * u, -.04)), roll=4 - 6 * u, focus=H + V((0, 0, .04)), shake=.012)
    done(.25, .12)


def studio(H, key_=9., rim=7., fill=2.):
    """Soft light for a heart close-up, in watts for a set 40 cm wide."""
    S = [lamp((-.30, -.42, .34), (0, 0, 0), .22, key_, (1, .93, .86)), lamp((.36, .16, .16), (0, 0, 0), .16, rim, (1, .55, .42)), lamp((-.30, .22, .10), (0, 0, -.02), .14, rim * .7, (.62, .70, 1)), lamp((.20, -.50, -.20), (0, 0, 0), .30, fill, (1, .78, .68))]; E = [o.data.energy for o in S]
    def dim(f, k):
        for o, e in zip(S, E): o.data.energy = e * k; o.data.keyframe_insert('energy', frame=f)
    return dim


def cavity(gap=(.17, .22), shift=0.):
    """The inside of the chest around a free-standing heart: lungs left and right, ribs behind, red depth."""
    body.ribs(.33, .25, .42, (0, .055, -.01), gap, 1.); L = body.lungs(.36, .20, .30, (shift, .078, .0)); body.wall(); inside((.42, .12, .085), (.05, .009, .008), .55); return L


def h2(n):   # the heart between the lungs: a light starts inside it
    H = body.Heart(); cavity(); dim = studio(H, 6, 6, 1.4); k = H.glow(r=.034, color=(1, .24, .015), soak=1.3); c = Cam(60, 9, (.01, 50)); t0 = T0['h2']; g = bpy.data.lights.new('spark', 'POINT'); g.color = (1, .30, .04); g.shadow_soft_size = .012; go = link(bpy.data.objects.new('spark', g)); go.location = H.sa + V((-.012, -.028, .006))
    for f in range(0, n + 2):
        t = t0 + (f - 1) / FPS; u = ease(f / n); H.beat(f, t, BEATS); on = ease(t, 3.75, 4.35); p = pulse(t + .15, BEATS, .06, .05, .5); e = on * (.5 + 1.7 * p); k(f, e, .8 + .7 * p); dim(f, 1 - .58 * on); g.energy = .009 * e; g.keyframe_insert('energy', frame=f)
        a = math.radians(-24 + 22 * u); d = .56 - .07 * u; c.key(f, (d * math.sin(a), -d * math.cos(a), .03 - .02 * u), (0, 0, -.030), roll=-3 + 4 * u, focus=(0, -.035, 0), shake=.004)
    done(.3, .2)


def h3(n):   # closer: the pacemaker cells in the wall of the upper right chamber
    H = body.Heart(); cavity(shift=-.022); dim = studio(H, 5, 6, 1.2); o, kc = H.cells(); k = H.glow(r=.017, color=(1, .24, .015)); c = Cam(60, 16, (.005, 50)); t0 = T0['h3']; S = H.sa; tag = Tag(c, 'PACEMAKER\nCELLS', .058, YEL, int((6.40 - t0) * FPS), font=world.FONT)
    for f in range(0, n + 2):
        t = t0 + (f - 1) / FPS; u = ease(f / n, 0, .82); H.beat(f, t, BEATS, .8); p = pulse(t + .15, BEATS, .06, .05, .5); kc(f, .18 + .50 * p); k(f, .5 + 1.5 * p, 1.); dim(f, .42 + .25 * u); d = .47 * (1 - u) + .155 * u; look = V((0, 0, -.02)).lerp(S + V((.004, 0, .004)), u); a = math.radians(-2 - 14 * u)
        c.key(f, look + V((d * math.sin(a), -d * math.cos(a), .012 + .012 * u)), look, roll=1 - 4 * u, focus=V((0, -.035, 0)).lerp(S, u), shake=.003 * (1 - .6 * u)); at_cam(c, tag, f, .15, .80, (c.o.location - V((0, -.035, 0)).lerp(S, u)).length * .82)
    done(.3, .2)


def h4(n):   # inside the group of cells: nothing touches them and they flash by themselves
    inside((.50, .17, .12), (.05, .008, .010), .55); o, nu, C = body.cell_net(4); m, k = body.firing('cells', (.72, .25, .16), (1, .46, .06)); o.data.materials.append(m)
    core = body.wet('nucleus', (.20, .03, .07), .4, .2, .3); [s.data.materials.append(core) for s in nu]
    far, nf, _ = body.cell_net(9, 20, (3.2, .5, 3.4), .33); [bpy.data.objects.remove(x) for x in nf]; far.location = (.4, 3.4, .2); m2, k2 = body.firing('far cells', (.42, .11, .08), (1, .46, .06)); far.data.materials.append(m2)
    r = random.Random(3); dust = mat('drift', (.9, .55, .4), .4, Emission_Color=(1, .5, .3, 1), Emission_Strength=.25); bits = []
    for i in range(46): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r.uniform(.005, .015), location=(r.uniform(-1.4, 1.4), r.uniform(-1.6, 1.5), r.uniform(-2, 2))); b = bpy.context.object; b.data.materials.append(dust); bits.append((b, b.location.copy(), r.uniform(0, 6)))
    lamp((-2.2, -2.6, 3.4), (0, 0, 0), 1.8, 190, (1, .86, .74)); lamp((2.6, 1.8, 1.2), (0, 0, 0), 1.2, 170, (1, .42, .30)); lamp((-1.6, 2.4, -2.4), (0, 0, 0), 1.5, 110, (.50, .5, 1)); glow = bpy.data.lights.new('spark', 'POINT'); glow.color = (1, .62, .22); glow.shadow_soft_size = .3; go = link(bpy.data.objects.new('spark', glow)); go.location = (.1, -.75, .15)
    B = [b for b in BEATS if T0['h4'] - .1 < b < T0['h4'] + n / FPS]; c = Cam(48, 1.6, (.01, 100))
    for f in range(0, n + 2):
        t = T0['h4'] + (f - 1) / FPS; last = max([b for b in B if b <= t], default=None); d = 9 if last is None else t - last
        k(f, d * 6.5 if d < 1 else -5, .8); k2(f, d * 6.5 - 2.4 if d < 1 else -5, .7); glow.energy = 16 * math.exp(-d * 6) if d < 1 else 0; glow.keyframe_insert('energy', frame=f)
        u = f / n; c.key(f, (-.95 + .75 * ease(u), -4.5 + .75 * u, .42 - .35 * u), (.02, 0, .12 - .08 * u), roll=-5 + 8 * u, focus=(0, -.15, .05), shake=.02)
        for b, p, a in bits: key(b, f, location=p + V((.05 * math.sin(a + f * .03), 0, .0035 * f)))
    done(.3, .16)


def h5(n):   # a glass heart: the signal runs from the top to the bottom, slowed down, then the squeeze
    H = body.Heart(clear=.86); kw = H.wiring(); cavity(); studio(H, 4.5, 6, 1.2); kg = H.glow(r=.020); c = Cam(60, 11, (.01, 50)); t0 = T0['h5']; tag = Tag(c, 'ELECTRICAL\nSIGNAL', .056, YEL, int((11.0 - t0) * FPS), font=world.FONT); S = H.sa
    for f in range(0, n + 2):
        t = t0 + (f - 1) / FPS; u = f / n; H.beat(f, t, BEATS); fr = (t - 10.50) / .30 if t < 11.3 else -.2 if t < SIGNAL[0] else (t - SIGNAL[0]) / (SIGNAL[1] - SIGNAL[0]); kw(f, min(fr, 2.)); kg(f, 1.6 * math.exp(-max(t - (10.45 if t < 11.3 else SIGNAL[0]), 0) * 3) * (t > SIGNAL[0] or 10.45 < t < 11.3) + .25)
        a = math.radians(-20 + 34 * ease(u)); d = .56 - .05 * u; c.key(f, (d * math.sin(a), -d * math.cos(a), .02), (0, 0, -.018), roll=2 - 4 * u, focus=(0, -.02, 0), shake=.003); at_cam(c, tag, f, .15, .80, d * .85)
    done(.3, .24)


def h6a(n):   # the squeeze, close and strong
    H = body.Heart(); cavity(); studio(H, 7.5, 7); kg = H.glow(r=.05, at=(0, -.02, -.02)); c = Cam(50, 9, (.01, 50)); t0 = T0['h6a']
    for f in range(0, n + 2):
        t = t0 + (f - 1) / FPS; u = f / n; v = H.beat(f, t, BEATS, 1.45); kg(f, .35 * pulse(t + .12, BEATS, .06, .02, .2), 1.); s = 1 - .02 * v; key(H.o, f, scale=(s, s, s), rotation_euler=(math.radians(3 * v), 0, math.radians(-5 * v)))
        a = math.radians(26 - 14 * u); d = .42 - .05 * ease(u); c.key(f, (d * math.sin(a), -d * math.cos(a), -.075 + .02 * u), (.002, 0, -.020), roll=-7 + 5 * u, focus=(.01, -.035, -.02), shake=.003 + .005 * v)
    done(.3, .16)


def h6b(n):   # riding inside the big artery as the heart pushes: blood cells rush past on every squeeze
    inside((.50, .10, .07), (.10, .015, .012), .55); o, path = body.vessel(1., 30, .55); r = random.Random(8); cell = body.red_cell('rbc', .105); cell.hide_render = True; L = 27.; N = 330; P = []
    for i in range(N):
        a = r.random() * 6.283; d = (.18 + .66 * math.sqrt(r.random())); e = link(bpy.data.objects.new('cell', cell.data)); q = Quaternion(V((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized(), r.uniform(-1.6, 1.6)); P.append((e, r.random() * L, d * math.cos(a), d * math.sin(a), 1.15 - .55 * d * d, r.uniform(-1, 1), q, r.uniform(.9, 1.12)))
    for y, p, col in ((-1.5, 26, (1, .82, .72)), (-7, 70, (1, .60, .45)), (-14, 150, (1, .5, .36)), (-22, 330, (1, .58, .42))): l = bpy.data.lights.new('l', 'POINT'); l.energy = p; l.color = col; l.shadow_soft_size = .35; x = link(bpy.data.objects.new('l', l)); x.location = path(-y) + V((-.45, 0, .6))
    c = Cam(23, 2.2, (.01, 100)); adv = 0; dt = 1 / FPS; S = {}
    q = bpy.data.lights.new('near', 'POINT'); q.energy = 16; q.color = (1, .80, .70); q.shadow_soft_size = .3; q.specular_factor = .3; near = link(bpy.data.objects.new('near', q)); near.parent = c.o; near.location = -.35, -.25, .5   # cells close to the lens are red, not black
    for f in range(-1, n + 3): t = T0['h6b'] + (f - 1) / FPS; S[f] = adv; adv += dt * (3.2 + 15 * pulse(t - .06, BEATS, .08, .10, .30))
    for f in range(0, n + 2):
        for e, s0, x, z, v, w, q, sc in P:
            s = (s0 + S[f] * v) % L - 1.2; hid = (s0 + S[f - 1] * v) % L > (s0 + S[f] * v) % L   # jumps back to the start behind the camera
            e.rotation_mode = 'QUATERNION'; key(e, f, location=path(s) + V((x, 0, z)), rotation_quaternion=Quaternion(V((z, .3, -x)).normalized() if x or z else V((1, 0, 0)), w * S[f] * .35) @ q, scale=(0, 0, 0) if hid else (sc,) * 3)
        u = f / n; k = pulse(T0['h6b'] + (f - 1) / FPS, BEATS); c.key(f, path(.2 + 1.3 * u) + V((.10, 0, .12 - .1 * u)), path(6.5 + 1.3 * u) + V((0, 0, -.12)), roll=-6 + 14 * u, focus=path(2.6), shake=.03 + .03 * k)
        o.scale = (1 + .045 * k, 1, 1 + .045 * k); o.keyframe_insert('scale', frame=f)
    done(.35, .16)


def day_sky(n, day):
    """Sky pictures of evening, noon and night faded into each other, with one moving sun. day(f) = hour 0..24."""
    s = bpy.context.scene; w = bpy.data.worlds.new('day'); s.world = w; w.use_nodes = True; g = G(w.node_tree); bg = w.node_tree.nodes['Background']; rot = g.n('ShaderNodeMapping'); g.put(rot.inputs['Vector'], g.n('ShaderNodeTexCoord').outputs['Generated']); im = lambda h: (lambda e: (g.put(e.inputs[0], rot.outputs[0]), e.outputs[0])[1])(g.n('ShaderNodeTexEnvironment', image=bpy.data.images.load(f'{A}/hdri/{h}.hdr')))
    noon, low, dark = im('kloofendal_48d_partly_cloudy_puresky'), im('qwantani_sunset_puresky'), im('qwantani_night_puresky')
    def mean(n_): i = n_.node.image; a = np.empty(i.size[0] * i.size[1] * 4, np.float32); i.pixels.foreach_get(a); return float(np.minimum(a.reshape(-1, 4)[:, :3], 4).mean())   # skies come at any brightness: measure them
    kl, kd = .42 / mean(low), .085 / mean(dark); print('SKIES', round(mean(noon), 3), round(kl, 3), round(kd, 3), flush=True)
    a, b = g.n('ShaderNodeValue').outputs[0], g.n('ShaderNodeValue').outputs[0]; g.put(bg.inputs[0], g.mix(b, g.mix(a, g.vmath('SCALE', noon, scale=.95), g.vmath('SCALE', low, scale=kl)), g.vmath('MULTIPLY', dark, (.55 * kd, .85 * kd, 1.6 * kd))))
    L = bpy.data.lights.new('sun', 'SUN'); L.angle = math.radians(.8); o = link(bpy.data.objects.new('sun', L)); o.rotation_mode = 'QUATERNION'
    for f in range(0, n + 2):
        h = day(f); u = (h - 6) / 12; el = math.radians(52) * math.sin(math.pi * min(max(u, -.05), 1.05)); az = math.radians(20 - 220 * u); lo = 1 - ease(math.degrees(el), 4, 26); nt = 1 - ease(min(h - 4.6, 19.9 - h), 0, 1.7)
        a.default_value = lo; b.default_value = nt; a.keyframe_insert('default_value', frame=f); b.keyframe_insert('default_value', frame=f); rot.inputs['Rotation'].default_value[2] = -u * 1.1; rot.inputs['Rotation'].keyframe_insert('default_value', index=2, frame=f)
        q = V((math.cos(az) * math.cos(el), math.sin(az) * math.cos(el), max(math.sin(el), .03))).to_track_quat('Z', 'Y')
        if o.rotation_quaternion.dot(q) < 0: q.negate()
        key(o, f, rotation_quaternion=q); L.energy = 4.6 * ease(math.degrees(el), -1, 16) * (1 - nt); L.color = (1, .93 - .38 * lo, .82 - .57 * lo); L.keyframe_insert('energy', frame=f); L.keyframe_insert('color', frame=f)


def standing(h, extra=(), yaw=0., P=None, **kw):
    P = chest(P or Person('dan')); P.rig.rotation_mode = 'XYZ'; P.rig.rotation_euler = 0, 0, yaw; low = 0; P.rig.location = 0, 0, h(0, 0) - .01; d = dict(DOWN); [d.pop('foot.' + x) for x in 'LR']; P.aim(0, d, {}, fist=22); see_through(P, extra, **kw); return P


def h7(n):   # one whole day in four seconds: the sun crosses the sky, the heart never stops
    h = s10_meadow(5, 40, (0, -2), 16, 60000); P = standing(h); z = P.heart.z + h(0, 0); c = Cam(38, 4.5); t0 = T0['h7']; day = lambda f: 4.9 + 15.0 * f / n; day_sky(n, day); w0 = int((19.02 - t0) * FPS) - 14; a = Tag(c, '70 BEATS\nA MINUTE', .062, YEL, 4, w0 - 4, world.FONT); b = Tag(c, 'A DAY', .062, YEL, w0, font=world.FONT); f1 = int((19.02 - t0) * FPS) + 22; N = []
    for i in range(25): v = round(100000 * i / 24, -2); L = fx.label(f'{int(v):,}', .078, WHT, font=world.FONT); N.append(L)
    bpy.context.view_layer.update(); wide = N[-1].dimensions.x
    fill = lamp((0, -3.4, z + .6), (0, 0, z), 1.6, 40, (.72, .84, 1))
    for f in range(0, n + 2):
        t = t0 + (f - 1) / FPS; u = f / n; thump(P, f, t, 1.15); breathe(P, f, t, .3, .010); c.key(f, (-.42 + .84 * ease(u), -1.72 + .22 * u, z + .03), (0, 0, z + .137), roll=1.5 - 3 * u, focus=(0, -.1, z), shake=.015); at_cam(c, a, f, .13, .66, 1.4); at_cam(c, b, f, .20, .38, 1.4); i = min(24, max(0, round(24 * ease(f, w0, f1)))); pop = min(1, max(0, (f - w0 + 1) / 4))
        for j, L in enumerate(N):
            for q in (L, *L.children): q.hide_render = j != i or f < w0; q.keyframe_insert('hide_render', frame=f)
            if abs(j - i) < 2: L.location = c.now @ V((0, .39 * 36 / 38 * 1.4, -1.4)); L.rotation_quaternion = c.o.rotation_quaternion.copy(); L.scale = (max(pop, .01) * .70 * 36 / 38 * 1.4 * 9 / 16 / wide,) * 3; [L.keyframe_insert(q, frame=f) for q in ('location', 'rotation_quaternion', 'scale')]
    haze(dist=2600); done(.35, .12)


def s10_meadow(*a, **k):
    from run200 import meadow
    return meadow(*a, **k)


def no_mouth(P):
    """Leave out the inside of the mouth: in a glass head it looks like a balloon. Inside = seen from there, nearly every way out ends on skin."""
    from mathutils.bvhtree import BVHTree
    o = P.body; k = o.shape_key_add(name='mix', from_mix=True); C = [v.co.copy() for v in k.data]; o.shape_key_remove(k); e = V(o['eye']); gi = o.vertex_groups['body'].index; own = [any(g.group == gi for g in v.groups) for v in o.data.vertices]
    F = [tuple(q.vertices) for q in o.data.polygons if all(own[i] for i in q.vertices)]; T = BVHTree.FromPolygons(C, F); N = {}
    for f in F:
        n = (C[f[2]] - C[f[0]]).cross(C[f[-1]] - C[f[1]])
        for i in f: N[i] = N.get(i, V((0, 0, 0))) + n
    r = random.Random(1); D = [V((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized() for _ in range(80)]
    def shut(i, n):   # nearly every way out ends on more skin
        q = [d if d.dot(n) > 0 else -d for d in D]; q = [d for d in q if d.dot(n) > .15]; return sum(T.ray_cast(C[i] + n * .0008 + d * .0004, d, .4)[0] is not None for d in q) > .93 * len(q)
    B = [i for i, n in N.items() if abs(C[i].x) < .060 and -.135 < C[i].z - e.z < -.012 and C[i].y > e.y - .012 and n.length > 0 and shut(i, n.normalized())]
    g = o.vertex_groups.new(name='mouth inside'); g.add(B, 1, 'REPLACE'); m = o.modifiers.new('no mouth', 'MASK'); m.vertex_group = g.name; m.invert_vertex_group = True; m.threshold = .5; print('MOUTH', len(B), 'points', [round(min(C[i][a] for i in B) - e[a], 3) for a in range(3)], [round(max(C[i][a] for i in B) - e[a], 3) for a in range(3)], flush=True)


def h8a(n):   # still the night of h7, and the body turns to glass: brain, nerves, heart
    day_sky(n, lambda f: 19.9); h = s10_meadow(5, 40, (0, -2), 16, 60000); P = Person('dan'); e = V(P.body['eye']); k = 1 / P.body['hs']; M = P.body.matrix_world; at = lambda p: M @ (e + (V(p) - V((0, -.1245, .7284))) * k); bpy.context.view_layer.update()
    chest(P); P = standing(h, (), math.radians(38), P, gap=(.10, .24), ghost=.10, rim=(.30, .62, 1.), glow=1.1); no_mouth(P); [setattr(o, 'hide_render', True) for o in P.obs if o.type == 'CURVES']; hp = P.heart; loc = lambda p: V(p) - hp; Hh = P.H; B = body.brain(loc(at((0, -.018, .797))), .124, .150, .108); P.W.hold(B)
    stem = body.nerve('stem', [loc(at(p)) for p in ((0, -.020, .745), (0, -.010, .710), (0, .002, .660))] + [loc((0, P.b - .055, hp.z + .16)), loc((0, P.b - .045, hp.z - .10)), loc((0, P.b - .060, hp.z - .45))], [.012, .010, .0085, .0075, .007, .006], body.wet('cord', (.85, .66, .50), .4, .2, .3)); P.W.hold(stem); T = []
    for sx in (-1, 1):
        top = body.smooth_line([loc(at((sx * .010, -.012, .715))), loc(at((sx * .021, -.042, .655))), loc((sx * .021, P.f + .052, hp.z + .205)), loc((sx * .020, P.f + .044, hp.z + .13)), V((sx * .020 - .008, -.030, .075)), Hh.front(-.020 + sx * .014, .045) + V((0, .004, 0)), Hh.front(-.030 + sx * .012, .018)]); T.append((top, 0, 1, .0042, .0030))
    o, kw = body.cords('nerves', T, (1, .62, .10), .5, .30, 6); P.W.hold(o); c = Cam(53, 6); t0 = T0['h8a']; z = hp.z + h(0, 0); tag = Tag(c, 'NERVES', .066, YEL, 9, font=world.FONT)
    lamp((-1.1, -1.5, z + .9), (0, 0, z + .15), .7, 34, (1, .90, .80)); lamp((1.2, .9, z + .5), (0, 0, z + .15), .6, 26, (.45, .68, 1))
    for f in range(0, n + 2):
        t = t0 + (f - 1) / FPS; u = f / n; thump(P, f, t); fr = ((t - t0) / .85 + .1) % 1.35 - .05; kw(f, fr); c.key(f, (.56 - .34 * ease(u), -1.44 + .03 * u, z + .18), (0, 0, z + .122), roll=-2 + 3 * u, focus=(0, -.05, z + .1), shake=.012); at_cam(c, tag, f, .075, .56, 1.2)
    haze(dist=2600); done(.35, .16)


def h8b(n):   # resting in the grass: slow
    sky('qwantani_mid_morning_puresky', az=-160, strength=1.05, sun=4.4, elev=48); h0 = s10_meadow(7, 40, (0, 0), 7, 42000, clear=(-.92, .92, -1.68, .84)); top = h0(0, 0) + .11; P = chest(Person('dan')); P.face(eyeBlinkLeft=1, eyeBlinkRight=1); d = dict(DOWN); d.update({'upperarm01.R': (-.42, .05, -1), 'lowerarm01.R': (-.25, -.02, -1), 'upperarm01.L': (.42, .05, -1), 'lowerarm01.L': (.25, -.02, -1)}); lie(P, top, d, 6, (0, 0, -14)); see_through(P, low=.035)
    X = lambda x, y: top - .012 + .010 * noise.fractal(V((x * 3.2, y * 2.6, 4)), 1, 2, 4) + .012 * noise.noise(V((x * 9, y * 1.7, 9))) * ease(abs(x), .2, .5) - .05 * ease(max(abs(x) - .78, abs(y + .42) - 1.12), 0, .09)
    m = cloth('plaid', (.92, .90, .84), 'rough_linen', .5, .002); g = G(m.node_tree); p = principled(m); pos = g.n('ShaderNodeNewGeometry').outputs['Position']; q = g.n('ShaderNodeSeparateXYZ'); g.put(q.inputs[0], pos); src = p.inputs['Base Color'].links[0].from_socket
    for ax in (0, 1): st = g.math('GREATER_THAN', g.math('FRACT', g.math('MULTIPLY', q.outputs[ax], 6.)), .5); src = g.mix(g.math('MULTIPLY', st, .72), src, (.60, .055, .045, 1), 'MULTIPLY')
    g.put(p.inputs['Base Color'], src); b = terrain('blanket', -.86, .86, -1.62, .78, 120, 160, X, m); b.modifiers.new('s', 'SOLIDIFY').thickness = -.008; dent(b, P, .003, 1); c = Cam(35, 4); H = V((0, 0, P.hz)); t0 = T0['h8b']; tag = Tag(c, 'SLOWER', .068, YEL, 3, font=world.FONT)
    for f in range(0, n + 2): t = t0 + (f - 1) / FPS; u = ease(f / n); thump(P, f, t); breathe(P, f, t, .22, .012); c.key(f, H + V((-.40 + .12 * u, -.52 + .08 * u, 1.18 - .06 * u)), H + V((0, .10, -.05)), roll=-8 + 4 * u, focus=H + V((0, 0, .03)), shake=.012); at_cam(c, tag, f, .11, .62, 1.0)
    haze(dist=2600); done(.25, .12)


def h8c(n):   # sprinting: fast
    from run200 import runner, go
    sky(az=-48); world.highway(-420, 200, 4, (-120, 40), (-120, 40)); P, k = runner(wind=.8, power=None); P.fast(False); chest(P); see_through(P, glow=.12); P.fast(True); u0 = .15; q = 1.25; k.period /= q; y = go(P, k, n, k.speed * q, 1 / k.period, u0=u0, lean=9); low = lambda j, u: k.X[int(k.a + u % 1 * k.p), k.ix[j + 'ToeBase'], 2]; print('STEPS', round(k.speed * q, 2), 'm/s, feet land at frames', sorted(f for j in ('Left', 'Right') for fl in [min(low(j, i / 60) for i in range(60)) + .03] for f in range(1, n + 1) if low(j, u0 + f / FPS / k.period) < fl <= low(j, u0 + (f - 1) / FPS / k.period)), flush=True); c = Cam(35, 3.5); t0 = T0['h8c']; tag = Tag(c, 'FASTER', .070, YEL, 3, font=world.FONT)
    for f in range(0, n + 2): t = t0 + (f - 1) / FPS; u = f / n; thump(P, f, t, 1.1); c.key(f, (.62 - .25 * u, y(f) - 1.95 + .15 * u, 1.30), (0, y(f), 1.33), roll=-3 + 3 * u, focus=(0, y(f) - .1, 1.35), shake=.05); at_cam(c, tag, f, .09, .58, 1.6)
    P.fast(False); haze(dist=2600); done(.25, .12)


def mound():
    """The covered chest under the surgical cloth: a smooth hill, flat on top."""
    N = 60; hf = lambda x, y: .26 * max(0, 1 - ((abs(x) / .46) ** 2.6 + (abs(y) / .70) ** 2.6)) ** .45; v = [(-.80 + 1.6 * i / N, -.85 + 1.7 * j / N, hf(-.80 + 1.6 * i / N, -.85 + 1.7 * j / N)) for j in range(N + 1) for i in range(N + 1)]
    return mesh('mound', v, [(j * (N + 1) + i, j * (N + 1) + i + 1, (j + 1) * (N + 1) + i + 1, (j + 1) * (N + 1) + i) for j in range(N) for i in range(N)], None, True)


def h9(n):   # operating light, clean cloth, scissors: the nerves to the heart are cut
    sky('surgery', az=60, strength=.42, sun=0); t0 = T0['h9']; blue = cloth('surgical', (.10, .34, .52), 'cotton_jersey', .22, .0006); drape('theatre', blue, .004, .007); z = .262; H = body.Heart(); H.o.rotation_euler = math.radians(-68), 0, 0; H.o.location = 0, .005, z + .010; C = V(H.o.location)
    import bmesh   # the opening: an oval with a folded hem, wide enough above the heart for the nerves
    E, rx, ry, cy = bpy.data.objects['theatre'], .105, .150, .030; bm = bmesh.new(); bm.from_mesh(E.data); bmesh.ops.delete(bm, geom=[q for q in bm.faces if (lambda m: (m.x / (rx + .013)) ** 2 + ((m.y - cy) / (ry + .013)) ** 2 < 1)(q.calc_center_median())], context='FACES'); bm.to_mesh(E.data); bm.free(); q = coords(E); K_ = 180
    edge = [(math.cos(6.2832 * i / K_), math.sin(6.2832 * i / K_)) for i in range(K_)]; zc = np.array([q[np.hypot(q[:, 0] - (rx + .02) * a, q[:, 1] - cy - (ry + .02) * b) < .03][:, 2].max() for a, b in edge]); zc = np.mean([np.roll(zc, k) for k in range(-12, 13)], 0); prof = [(.0015, -.016), (0, -.004), (.0006, .003), (.004, .0062), (.010, .0066), (.021, .0058), (.027, .0035), (.030, -.004)]
    mesh('hem', [((rx + dr) * a, cy + (ry + dr) * b, zc[i] + .006 + dz + .0008 * noise.noise(V((a * 9, b * 9, dr * 90)))) for i, (a, b) in enumerate(edge) for dr, dz in prof], [(i * 8 + j, (i + 1) % K_ * 8 + j, (i + 1) % K_ * 8 + j + 1, i * 8 + j + 1) for i in range(K_) for j in range(7)], blue, True)
    deep = link(bpy.data.objects.new('deep', None)); deep.rotation_euler = -math.pi / 2, 0, 0; deep.location = 0, .02, z - .035   # the same lungs and chest wall as in the close-ups, lying down
    for o in (body.lungs(.36, .20, .30, (0, .078, 0)), body.wall()): o.parent = deep
    steel = mat('steel', (.72, .74, .77), .20, 1.); g = G(steel.node_tree); g.put(principled(steel).inputs['Roughness'], g.math('MULTIPLY_ADD', g.noise(g.n('ShaderNodeTexCoord').outputs['Object'], 14, 5).outputs[0], .22, .12))
    cut = V((.004, .100, z + .042)); m = body.wet('nerve', (.95, .50, .05), .34, .25, .5, .3, 200); principled(m).inputs['Emission Color'].default_value = (1, .45, .03, 1); principled(m).inputs['Emission Strength'].default_value = .18; hit = int((27.45 - t0) * FPS); halves = []
    bpy.context.view_layer.update()
    for i, dx in enumerate((-.020, -.006, .009)):
        a = H.o.matrix_world @ H.front(-.024 + .016 * i, .030 - .004 * i); q = cut + V((dx, 0, .002 * (i - 1))); e = V((dx * 1.7, cy + ry + .085, z - .032)); up = V((0, 0, .012))   # the far ends run on under the cloth
        for p0, sg in ((a, 1), (e, -1)):
            w_ = lambda k: V((.006 * math.sin(5 * k + i * 2 + sg), 0, .003 * math.cos(4 * k + i))); pts = [p0, p0.lerp(q, .22) + up * .55 * sg + w_(1), p0.lerp(q, .45) + up * .9 * sg + w_(2), p0.lerp(q, .72) + up * .7 * max(sg, -.3) + w_(3), q]; o = body.nerve('nerve', pts, [.0010, .0019, .0023, .0022, .0021], m); sp = o.data.splines[0]; o.data.use_fill_caps = True; d = (p0 - q).normalized(); halves.append((sp, [V(x) for x in pts], d, i))
    parts = [body.plain('scissors_b', d_) for d_ in ('^[23]_', '^[13]_', '^[12]_')]; piv = None; S = link(bpy.data.objects.new('scissors', None)); K = .19 / 5.06; P0 = V((.287, 0, .24)); blades = []
    for o, sg in zip(parts, (-1, 1, 0)): o.rotation_mode = 'XYZ'; o.rotation_euler = 0, 0, 0; o.data.materials.append(steel); o.data.transform(Matrix.Scale(K, 4) @ Matrix.Translation(-P0)); o.parent = S; blades.append((o, sg))
    lamp((-.35, -.25, 1.25), (0, .03, z), .34, 23, (1, .97, .92)); lamp((.55, .45, 1.0), (0, .03, z), .28, 13, (.92, .96, 1)); lamp((.1, -.9, .6), (0, 0, z), .5, 6, (.85, .92, 1)); c = Cam(50, 11, (.01, 100)); tag = Tag(c, 'NERVES', .056, YEL, 14, font=world.FONT)
    for q in (tag.o, *tag.o.children):   # the operating lamps would wash the gold out
        w = principled(q.data.materials[0]); w.inputs['Specular IOR Level'].default_value = 0; w.inputs['Base Color'].default_value = [x * .15 for x in w.inputs['Base Color'].default_value[:3]] + [1]
    for f in range(0, n + 2):
        t = t0 + (f - 1) / FPS; u = f / n; H.beat(f, t, BEATS); r = ease(f, hit, hit + 5); wob = math.exp(-max(f - hit, 0) / 6) * math.sin(max(f - hit, 0) * 1.5)
        for sp, pts, d, i in halves:
            for j, (q, p) in enumerate(zip(sp.points, pts)): w = (j / 4) ** 1.6; s = p + (d * .020 * r + V((0, 0, -.012 * r + .006 * wob))) * w; q.co = (*s, 1); q.keyframe_insert('co', frame=f)
        come = ease(f, hit - 34, hit - 7); shut = ease(f, hit - 5, hit + 1); back = ease(f, hit + 10, hit + 30); ang = math.radians(15 * (1 - shut) + 5 * back); tip = cut + V((.045, .004, .003)) + V((.17, .02, .06)) * (1 - come) + V((.05, .01, .03)) * back
        key(S, f, location=tip, rotation_euler=(math.radians(-46), math.radians(-8), math.radians(6)))
        for o, sg in blades: key(o, f, rotation_euler=(0, sg * ang, 0))
        c.key(f, (-.10 + .10 * ease(u), -.40 + .06 * u, z + .50 - .03 * u), (.004, .004, z + .030), roll=-3 + 3 * u, focus=cut + V((0, -.02, -.01)), shake=.005); at_cam(c, tag, f, .085, .60, (c.o.location - cut).length * .80)
    done(.2, .14)


def monitor(at, turn, n, t0, bpm=92, size=(.40, .30)):
    """Bedside heart monitor: a trace that is drawn at every beat, a number and a small heart that blinks."""
    root = link(bpy.data.objects.new('monitor', None)); W, Hh = size; shell = mat('shell', (.80, .81, .80), .42, 0, .1); dark = mat('screen', (.004, .006, .008), .12, 0, 1.); boxes('case', [((0, .035, 0), (W + .05, .07, Hh + .06))], shell, .012).parent = root; boxes('screen', [((0, -.002, 0), (W, .004, Hh))], dark, .001).parent = root; boxes('knobs', [((W / 2 - .02 - .035 * i, -.004, -Hh / 2 - .014), (.022, .008, .010)) for i in range(5)], mat('knob', (.25, .30, .36), .5), .002).parent = root
    em = lambda c, k=3.: mat('led', (0, 0, 0), .5, Emission_Color=(*c, 1), Emission_Strength=k); green, cyan = em((.08, 1, .28), 4.), em((.10, .75, 1)); txt = lambda s, z, x, h, m: (lambda o: (setattr(o, 'parent', root), o)[1])(text(s, h, m, (x, -.006, z), (math.pi / 2, 0, 0), .0004, world.FONT)); txt(str(bpm), .062, .135, .085, green); txt('BPM', .012, .135, .022, green); txt('98', -.055, .135, .055, cyan); txt('%', -.098, .135, .022, cyan)
    hv = [(.0165 * math.sin(a) ** 3, (13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a)) * .00105) for a in [6.283 * i / 40 for i in range(40)]]; ht = mesh('blink', [(x, 0, z) for x, z in hv], [tuple(range(40))], em((1, .06, .08), 5.)); ht.parent = root; ht.location = .183, -.006, .115; x0, x1, span = -.185, .070, 2.4
    BB = every(bpm, 28.70, t0 - 4, t0 + 5)   # steady from before the cut
    def ecg(d): g = lambda m, s, a: a * math.exp(-((d - m) / s) ** 2); return g(-.17, .028, .12) + g(-.032, .010, -.12) + g(0, .013, 1.) + g(.034, .012, -.24) + g(.22, .045, .24)
    tr = []
    for z, col, fn in ((.060, green, lambda t: sum(ecg(t - b + .06) for b in BB if abs(t - b) < .7)), (-.065, cyan, lambda t: max([0] + [math.sin(min((t - b) / .42, 1) * math.pi) ** 1.3 * (.62 + .2 * math.cos((t - b) * 14)) for b in BB if 0 < t - b < .42]))):
        N = 260; c = bpy.data.curves.new('trace', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = .0016; c.bevel_resolution = 1; sp = c.splines.new('POLY'); sp.points.add(N - 1); c.materials.append(col); o = link(bpy.data.objects.new('trace', c)); o.parent = root; tr.append((sp, z, fn, N))
    def k(f):
        t = t0 + (f - 1) / FPS
        for sp, z, fn, N in tr:
            for i, q in enumerate(sp.points): u = i / (N - 1); q.co = (x0 + (x1 - x0) * u, -.006, z + .055 * (fn(t - span * (1 - u)) - .25), 1); q.keyframe_insert('co', frame=f)
        s = .8 + .45 * pulse(t, BEATS); key(ht, f, scale=(s, s, s))
    root.location = at; root.rotation_euler = 0, 0, turn; return k, root


def h10(n):   # weeks later: the new heart beats by itself, faster than before
    sky('hospital_room_2', az=60, strength=.80, sun=0); P, top = patient(); t0 = T0['h10']; bed = join(glb('icubed'), 'icubed'); c0 = coords(bed); lo, hi = c0.min(0), c0.max(0); k = 2.22 / (hi[1] - lo[1]); bed.data.transform(Matrix.Translation((0, -.42, 0)) @ Matrix.Rotation(BED_TURN, 4, 'Z') @ Matrix.Scale(k, 4) @ Matrix.Translation((-(lo[0] + hi[0]) / 2, -(lo[1] + hi[1]) / 2, -lo[2]))); bed.data.materials.clear(); bed.data.materials.append(mat('enamel', (.80, .82, .83), .35, 0, .3)); at = bed.data.attributes.get('custom_normal'); bed.data.attributes.remove(at) if at else None; bed.data.shade_smooth(); c1 = coords(bed); q = c1[(abs(c1[:, 0]) < .1) & (abs(c1[:, 1] + .5) < .3)]; print('BED', c1.min(0).round(3), c1.max(0).round(3), 'lying height', round(float(q[:, 2].max()), 3), flush=True)
    bedsheet(P, top, .88, tint=(.93, .94, .95), thick=.10); p = body.fit(body.plain('pillow'), .62, .42, .16, (0, .42, top + .055)); p.data.materials.append(cloth('pillow', (.95, .96, .97), 'cotton_jersey', .30, .0008)); dent(p, P, .003, 4)
    drape('ward', cloth('blanket', (.30, .50, .56), 'rough_linen', .5, .0014), .010); see_through(P, low=.065); mesh('floor', [(-6, -6, 0), (6, -6, 0), (6, 6, 0), (-6, 6, 0)], [(0, 1, 2, 3)], ground('lino', 'laminate_floor_02', 1.7, (.62, .80, .86), .10, .001, .7)); mesh('wall', [(-6, 1.9, 0), (6, 1.9, 0), (6, 1.9, 3.2), (-6, 1.9, 3.2)], [(0, 1, 2, 3)], ground('wall', 'painted_plaster_wall', 1.8, (1.25, 1.45, 1.45), .06, .003)); boxes('rail', [((0, 1.87, .95), (12, .05, .16))], ground('rail', 'oak_veneer_01', 1.1, (.95, .82, .66), .12, .002, .8), .01); km, mon = monitor((.46, .50, top + .37), math.radians(-14), n, t0); steel = mat('pole', (.75, .77, .8), .3, .9); tube('pole', (.47, .58, .05), (.47, .58, top + .37), .018, steel); boxes('foot', [((.50, .58, .05), (.45, .06, .04)), ((.50, .58, .05), (.06, .45, .04))], steel, .01)
    lamp((-1.5, -1.0, 2.7), (0, 0, top), 1.1, 36, (1, .96, .90)); lamp((1.6, -1.2, 2.3), (0, 0, top), 1.0, 14, (.86, .94, 1)); c = Cam(33, 4.5, (.02, 200)); H = V((0, 0, P.hz)); tag = Tag(c, 'NEW HEART', .066, YEL, 8, font=world.FONT)
    for f in range(0, n + 2): t = t0 + (f - 1) / FPS; u = ease(f / n); thump(P, f, t, 1.15); breathe(P, f, t, .27); km(f); c.key(f, H + V((-.52 + .30 * u, -.98 + .15 * u, .98 - .09 * u)), H + V((.12, .17 - .02 * u, .06)), roll=2 - 3 * u, focus=H + V((0, 0, .05)), shake=.012); at_cam(c, tag, f, .075, .70, .9)
    done(.25, .12)


BED_TURN = 0.
