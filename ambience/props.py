"""Things more than one scene can use, built around the origin: pillow, lamp shade, sitting fox, trees, houses. Import after kit.reset()."""
import math, random
from kit import *
import kit, art

def pillow(w, d, h, m, n=9, uvs=1, seed=1, **k):
    """A soft cushion lying flat, centre at the origin."""
    q = random.Random(seed); vs = []; fs = []
    for s in (1, -1):
        for j in range(n):
            for i in range(n):
                u, v = i / (n - 1) * 2 - 1, j / (n - 1) * 2 - 1; r = max(0, (1 - abs(u) ** 3) * (1 - abs(v) ** 3)) ** .5; e = (abs(u * v)) ** 4; p = p2 = 1 - .09 * e      # rounded corners
                vs.append((u * w / 2 * p2, v * d / 2 * p, s * h / 2 * r + (q.uniform(-.02, .02) * h if r > .3 and s > 0 else 0)))
    for s in (0, 1):
        for j in range(n - 1):
            for i in range(n - 1): a = s * n * n + j * n + i; f = (a, a + 1, a + n + 1, a + n); fs.append(f if s == 0 else f[::-1])
    return mesh('pillow', vs, fs, m, uv=lambda p, _: ((p.x / w + .5) * uvs, (p.y / d + .5) * uvs * d / w), **k)

def cloth(name, nx, ny, f, m, uv):
    """A sheet of cloth: f(u, v) -> point, u and v from 0 to 1. uv(u, v) -> place in the picture."""
    vs = [f(i / (nx - 1), j / (ny - 1)) for j in range(ny) for i in range(nx)]; o = mesh(name, vs, [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)], m); l = o.data.uv_layers[0]
    for p in o.data.polygons:
        for li, vi in zip(p.loop_indices, p.vertices): l.data[li].uv = uv(vi % nx / (nx - 1), vi // nx / (ny - 1))
    return o

def fox_sitting(turn=1.05, scarf=True):
    """Our fox, sitting, back to -y, looking towards +y and turned to +x by `turn` radians. The tail hangs over an edge that is .38 in front of it (-y)."""
    fur = mat('furp', image=img_np('furp', art.fur(stripe=0)), rough=.95); pale = mat('furl', tint=(.86, .68, .5), rough=.95); dark = mat('sock', tint=(.06, .035, .03), rough=.9); nose = mat('nose', tint=(.03, .02, .02), rough=.35); f2 = lambda p, _: (p.x * 5 + p.y * 3, p.z * 5)
    tube('fbody', [(0, -.045, .0), (0, -.05, .06), (0, -.035, .15), (0, .0, .25), (0, .03, .33), (0, .045, .40)], [.10, .142, .135, .108, .082, .066], fur, 16, uv=f2)
    for s in (-1, 1):
        lathe('fhaunch', [(.03, -.10), (.075, -.07), (.092, 0), (.07, .065), (.025, .09)], 9, fur, (s * .105, .005, .085), (.45, s * .18, 0), uv=f2)
        tube('fleg', [(s * .05, .085, .26), (s * .052, .115, .12), (s * .052, .12, .0)], [.04, .028, .026], fur, 7, uv=f2); tube('fpaw', [(s * .052, .10, .018), (s * .052, .17, .014)], [.028, .02], dark, 7)
    tp = [(.05, -.13, .035), (.09, -.24, .045), (.125, -.35, .066), (.145, -.44, .05), (.155, -.49, -.03), (.152, -.495, -.12), (.145, -.485, -.20)]; tr = [.022, .040, .054, .063, .069, .068, .058]; tube('ftail', tp, tr, fur, 11, uv=f2); tube('ftip', [tp[-1], (.138, -.475, -.255), (.128, -.46, -.315)], [.0575, .042, .006], pale, 11)
    with rec() as hd:
        lathe('fhead', [(.016, -.062), (.055, -.05), (.078, -.014), (.076, .018), (.05, .05), (.014, .06)], 10, fur, uv=f2); tube('fmuz', [(0, -.035, -.018), (0, -.078, -.022), (0, -.132, -.03)], [.05, .035, .013], pale, 8); tube('fbrow', [(0, -.03, .008), (0, -.08, -.004), (0, -.128, -.018)], [.05, .027, .0125], fur, 8, uv=f2); box('fnose', (0, -.136, -.021), (.018, .013, .014), nose, bev=.003)
        for s in (-1, 1):
            tube('fcheek', [(s * .045, -.02, -.03), (s * .080, .012, -.040)], [.030, .006], pale, 8); mesh('fear', [(s * .010, -.002, .050), (s * .086, .0, .008), (s * .076, .016, .134), (s * .048, .060, .016)], [(0, 1, 2), (1, 3, 2), (3, 0, 2)], fur, uv=f2); mesh('fearin', [(s * .0235, -.006, .054), (s * .075, -.006, .030), (s * .0725, .007, .112)], [(0, 1, 2)], dark)
            lathe('feye', [(.004, -.014), (.0115, 0), (.004, .014)], 8, nose, (s * .0425, -.0600, .0095), (math.pi / 2 - .3, 0, s * .5))
    group(hd, (0, .045, .462), rot=(.05, 0, math.pi - turn), scale=1.24)
    if scarf:
        k = mat('scarf', image=img_np('scarf', art.knit(64, 32, 'a8322a', 31)), rough=.95); lathe('fscarf', [(.072, -.028), (.094, -.016), (.096, .010), (.078, .026)], 11, k, (0, .038, .375), (.12, .06, 0), size=.2); cloth('fscarft', 4, 5, lambda u, v: (-.045 + .052 * u, -.055 - .055 * v - .012 * math.sin(u * 3), .37 - .15 * v + .004 * math.sin(v * 9)), k, lambda u, v: (u * .3, v))

def ear_px(turn, loc, scale):       # where the ears are, for a small twitch
    M = Matrix.LocRotScale(V(loc), Euler((0, 0, 0)), V((scale,) * 3)) @ Matrix.LocRotScale(V((0, .045, .462)), Euler((.05, 0, math.pi - turn)), V((1.24,) * 3)); return [tuple(M @ V((s * .066, .014, .09))) for s in (-1, 1)]

def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in objs]; bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; o.name = name; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); return o
def copy(o, loc, rz=0, s=1, lean=0): q = bpy.data.objects.new(o.name, o.data); kit.ROOT.objects.link(q); q.location = loc; q.rotation_euler = (0, lean, rz); q.scale = (s, s, s) if not isinstance(s, tuple) else s; return q
def pine_tree(h, R, needles, bark, k=7, snow=None):
    with rec() as o:
        cyl('trunk', (0, 0, h * .08), h * .022, h * .2, bark, 5)
        for i in range(k):
            t = i / k; r = (h * .19 * (1 - t) ** .9 + .04) * R.uniform(.86, 1.12); z = h * (.10 + .80 * t); n = 12; ring = [(r * q * math.cos(a), r * q * math.sin(a), d * h) for a, q, d in ((2 * math.pi * j / n, (R.uniform(.55, .7), R.uniform(.88, 1.12))[j % 2], (.035, -.012)[j % 2]) for j in range(n))]
            mesh('pine', [*ring, (0, 0, h * (.10 + 1.3 / k))], [(j, (j + 1) % n, n) for j in range(n)], needles, (R.uniform(-.012, .012) * h, 0, z), (0, 0, R.random() * 6), size=1.2)      # ragged branches: long and short tips in turn
            if snow: lathe('psnow', [(r * .8, h * .045), (r * .42, h * .125), (.01, h * .24)], 7, snow, (0, 0, z), (0, 0, R.random() * 6), size=1.5, caps=False)
    return join(o, 'pinetree')
def leafball(name, c, s, m, R, k=42, flat=.8, lo=-.5):
    """A bunch of leaves: a small dark core and many single leaves standing off it."""
    vs = []; fs = []
    for _ in range(k):
        z = R.uniform(lo, 1); a = R.uniform(0, 6.283); q = math.sqrt(max(0, 1 - z * z)); n = V((q * math.cos(a), q * math.sin(a), z)); p = V(c) + V((n.x, n.y, n.z * flat)) * s * R.uniform(.72, 1); t = n.cross(V((R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(-1, 1)))).normalized(); w = s * R.uniform(.16, .30); i = len(vs); vs += [p - t * w * .6, p + t * w * .6, p + n * w * .9 + n.cross(t) * w * .7]; fs.append((i, i + 1, i + 2))
    mesh(name, vs, fs, m, size=1.2); lathe(name, [(s * .3, -s * .5 * flat), (s * .74, -s * .15 * flat), (s * .70, s * .3 * flat), (s * .2, s * .74 * flat)], 7, m, c, (0, 0, R.random() * 6), size=1.2)
def bare_tree(h, R, bark, leaves=None):
    """A leafless tree, or one with a few flat bunches of leaves."""
    with rec() as o:
        def limb(p, d, l, r, n):
            q = p + d * l * .5 + V((R.uniform(-.1, .1), R.uniform(-.1, .1), .05)) * l; e = p + d * l; tube('limb', [p, q, e], [r, r * .8, r * (.55 if n else .12)], bark, 5, caps=False)
            if n: [limb(q.lerp(e, 1 if j == 0 else R.uniform(.1, .9)), (d + V((R.uniform(-.85, .85), R.uniform(-.85, .85), R.uniform(.0, .5)))).normalized(), l * R.uniform(.5, .72), r * (.55 if j == 0 else .48), n - 1) for j in range(3)]
            elif leaves:
                leafball('leafb', p.lerp(e, .6), max(l, h * .10) * R.uniform(.95, 1.35), leaves, R, 30)
        limb(V((0, 0, -.2)), V((R.uniform(-.08, .08), 0, 1)).normalized(), h * .42, h * .028, 3)
    return join(o, 'tree')
def house_(w, d, h, wall, roof, chim, win, R, lit=.6, steep=.5):
    """A small house seen from -y; some windows are lit (light group glow)."""
    dark = mat('windark', tint=(.02, .03, .04), rough=.2); rf = w * steep; a = math.atan2(rf, w / 2); L = math.hypot(rf, w / 2) + .35
    prism('hb', [(-w / 2, 0), (w / 2, 0), (w / 2, h), (0, h + rf), (-w / 2, h)], d, wall, size=3)
    for s in (-1, 1): box('roof', (s * (w / 4 + .08), d / 2, h + rf / 2 + .02), (L, d + .6, .16), roof, (0, s * a, 0), size=3)
    box('chim', (w * .22, d * .5, h + rf * .8), (.45, .45, 1.2), chim, size=1)
    for x in (-.27, .27) if h < 3.6 else (-.3, 0, .3):
        for z in ((.5,) if h < 3.6 else (.28, .72)): on = R.random() < lit; quad('hw', (x * w, -.03, h * z), w * .15, min(1.5, h * .36), win if on else dark, lg='glow' if on else None)
    on = R.random() < lit * .6; quad('hw', (0, -.03, h + rf * .35), w * .12, rf * .36, win if on else dark, lg='glow' if on else None)
