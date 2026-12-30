"""Why Does Your Heart Keep Beating When You Never Tell It To? One function per shot, like run200.py: each builds its set, keys frames
0..n+1 and returns nothing. All beats come from BEATS, so picture and heart sounds share one clock."""
from lib import *
import fx, world, body
from body import every, pulse

RED, YEL, WHT = (.85, .015, .008), (1, .64, .03), (1, 1, 1)
SHOTS = [
    # name, first and end frame in the video (30 fps); cuts sit just before the line they belong to
    ('h1', 0, 82), ('h2', 82, 170), ('h3', 170, 249), ('h4', 249, 312), ('h5', 312, 420), ('h6a', 420, 474), ('h6b', 474, 509),
    ('h7', 509, 628), ('h8a', 628, 672), ('h8b', 672, 714), ('h8c', 714, 764), ('h9', 764, 843), ('h10', 843, 955)]
T0 = {n: a / FPS for n, a, _ in SHOTS}
# beat times in the video (s): 70 a minute, slow at rest, fast under stress, 92 for the new heart; each run is tied to a spoken word
BEATS = (every(70, 1.03, 0, 5.6) + every(70, 9.10, 5.7, 10.35) + every(70, 13.62, 10.45, 13.9) + every(70, 15.50, 14.0, 20.9) + every(70, 21.15, 21.0, 22.3)
         + every(48, 22.62, 22.4, 23.75) + every(130, 24.08, 23.8, 25.45) + every(80, 26.0, 25.5, 28.05) + every(92, 28.70, 28.1, 32))


def inside(top=(.55, .16, .10), low=(.05, .008, .007), strength=.5):
    """The warm dark of the body: light from above fading to deep red."""
    s = bpy.context.scene; w = bpy.data.worlds.new('inside'); s.world = w; w.use_nodes = True; g = G(w.node_tree); z = g.n('ShaderNodeSeparateXYZ'); g.put(z.inputs[0], g.n('ShaderNodeTexCoord').outputs['Generated'])
    b = w.node_tree.nodes['Background']; g.put(b.inputs[0], g.mix(g.smooth(z.outputs[2], -.6, .9), (*low, 1), (*top, 1))); b.inputs[1].default_value = strength


def lamp(loc, look, size, power, color=(1, 1, 1)):
    L = bpy.data.lights.new('lamp', 'AREA'); L.energy = power; L.size = size; L.color = color; o = link(bpy.data.objects.new('lamp', L)); o.location = loc; o.rotation_euler = (V(loc) - V(look)).to_track_quat('Z', 'Y').to_euler(); return o


def done(exposure=.25, bloom=.14):
    linear(); finish(bloom); bpy.context.scene.view_settings.exposure = exposure


def h4(n):   # inside the group of cells: nothing touches them and they flash by themselves
    inside((.60, .20, .13), (.05, .008, .008), .55); o, nu, C = body.cell_net(4); m, k = body.firing('cells'); o.data.materials.append(m)
    core = body.wet('nucleus', (.16, .02, .05), .4, .2, .3); [s.data.materials.append(core) for s in nu]
    far, _, _ = body.cell_net(9, 20, (3.2, .5, 3.4), .33); far.location = (.4, 3.4, .2); m2, k2 = body.firing('far cells', (.45, .10, .07)); far.data.materials.append(m2)
    r = random.Random(3); dust = mat('drift', (.9, .55, .4), .4, Emission_Color=(1, .5, .3, 1), Emission_Strength=.25); bits = []
    for i in range(46): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r.uniform(.006, .02), location=(r.uniform(-1.4, 1.4), r.uniform(-2.2, 1.5), r.uniform(-2, 2))); b = bpy.context.object; b.data.materials.append(dust); bits.append((b, b.location.copy(), r.uniform(0, 6)))
    lamp((-2.2, -2.6, 3.4), (0, 0, 0), 1.8, 210, (1, .86, .74)); lamp((2.6, 1.8, 1.2), (0, 0, 0), 1.2, 170, (1, .42, .30)); lamp((-1.6, 2.4, -2.4), (0, 0, 0), 1.5, 90, (.55, .5, 1)); glow = bpy.data.lights.new('spark', 'POINT'); glow.color = (1, .66, .25); glow.shadow_soft_size = .3; go = link(bpy.data.objects.new('spark', glow)); go.location = (.1, -.75, .15)
    B = [b for b in BEATS if T0['h4'] - .1 < b < T0['h4'] + n / FPS]; c = Cam(48, .9, (.01, 100))
    for f in range(0, n + 2):
        t = T0['h4'] + (f - 1) / FPS; last = max([b for b in B if b <= t], default=None); d = 9 if last is None else t - last
        k(f, d * 7.5 if d < 1 else -5, 7.); k2(f, d * 7.5 - 2.6 if d < 1 else -5, 5.); glow.energy = 70 * math.exp(-d * 7) if d < 1 else 0; glow.keyframe_insert('energy', frame=f)
        u = f / n; c.key(f, (-.95 + .75 * ease(u), -4.5 + .75 * u, .42 - .35 * u), (.02, 0, .12 - .08 * u), roll=-5 + 8 * u, focus=(0, -.15, .05), shake=.02)
        for b, p, a in bits: key(b, f, location=p + V((.05 * math.sin(a + f * .03), 0, .0035 * f)))
    done(.3, .3)


def h6b(n):   # riding inside the big artery as the heart pushes: blood cells rush past on every squeeze
    inside((.50, .10, .07), (.10, .015, .012), .55); o, path = body.vessel(1., 30, .55); r = random.Random(8); cell = body.red_cell('rbc', .105); cell.hide_render = True; L = 27.; N = 330; P = []
    for i in range(N):
        a = r.random() * 6.283; d = math.sqrt(r.random()) * .84; e = link(bpy.data.objects.new('cell', cell.data)); q = Quaternion(V((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized(), r.uniform(-1.6, 1.6)); P.append((e, r.random() * L, d * math.cos(a), d * math.sin(a), 1.15 - .55 * d * d, r.uniform(-1, 1), q, r.uniform(.9, 1.12)))
    for y, p, col in ((-1.5, 26, (1, .82, .72)), (-7, 70, (1, .60, .45)), (-14, 150, (1, .5, .36)), (-22, 330, (1, .58, .42))): l = bpy.data.lights.new('l', 'POINT'); l.energy = p; l.color = col; l.shadow_soft_size = .35; x = link(bpy.data.objects.new('l', l)); x.location = path(-y) + V((-.45, 0, .6))
    c = Cam(23, 2.2, (.01, 100)); adv = 0; dt = 1 / FPS; S = {}
    for f in range(-1, n + 3): t = T0['h6b'] + (f - 1) / FPS; S[f] = adv; adv += dt * (3.2 + 15 * pulse(t - .06, BEATS, .08, .10, .30))
    for f in range(0, n + 2):
        for e, s0, x, z, v, w, q, sc in P:
            s = (s0 + S[f] * v) % L - 1.2; hid = (s0 + S[f - 1] * v) % L > (s0 + S[f] * v) % L   # jumps back to the start behind the camera
            e.rotation_mode = 'QUATERNION'; key(e, f, location=path(s) + V((x, 0, z)), rotation_quaternion=Quaternion(V((z, .3, -x)).normalized() if x or z else V((1, 0, 0)), w * S[f] * .35) @ q, scale=(0, 0, 0) if hid else (sc,) * 3)
        u = f / n; k = pulse(T0['h6b'] + (f - 1) / FPS, BEATS); c.key(f, path(.2 + 1.3 * u) + V((.10, 0, .12 - .1 * u)), path(6.5 + 1.3 * u) + V((0, 0, -.12)), roll=-6 + 14 * u, focus=path(2.6), shake=.03 + .03 * k)
        o.scale = (1 + .045 * k, 1, 1 + .045 * k); o.keyframe_insert('scale', frame=f)
    done(.35, .16)
