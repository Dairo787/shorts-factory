"""What passes the train window: long strips of land at different distances, seen straight from the side. One strip = one period of the loop or a whole part of it.
Each strip is saved as out_NAME.npz: amb (lit by the sky), glow (its own lights), a (cover), with its size in metres."""
import bpy, os, sys, math, random, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from kit import *
import kit, props
from props import *
def strip(out, name, L, z0, z1, ppm, build, chunk=3600, spp=24):
    """build() makes the land from x = 0 to L (it must fit together at the ends)."""
    t0 = time.time(); reset(); S = bpy.context.scene; VL = S.view_layers[0]
    for g in ('amb', 'glow'): VL.lightgroups.add(name=g)
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (.55, .75, 1, 1); b.inputs[1].default_value = .8; w.lightgroup = 'amb'; light('sun', 'SUN', (0, 0, 50), 1.6, (.75, .88, 1), 'amb', .5, target=(18, 40, 0))
    build(); c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); kit.ROOT.objects.link(o); S.camera = o; c.type = 'ORTHO'; c.sensor_fit = 'HORIZONTAL'; c.clip_end = 2000; o.rotation_euler = (math.pi / 2, 0, 0); H = round((z1 - z0) * ppm); W = round(L * ppm); n = math.ceil(W / chunk); parts = {k: [] for k in ('amb', 'glow', 'a')}
    for i in range(n):
        x0, x1 = W * i // n, W * (i + 1) // n; c.ortho_scale = (x1 - x0) / ppm; o.location = ((x0 + x1) / 2 / ppm, -300, (z0 + z1) / 2); cycles(x1 - x0, H, spp, 3); S.render.film_transparent = True
        for k, a in light_passes(out, ['amb', 'glow'], {'a': 'Alpha'}).items(): parts[k].append(a)
    np.savez_compressed(f'{out}/out_{name}.npz', **{k: np.concatenate(v, 1).astype(np.float16) for k, v in parts.items()}, L=L, z0=z0, z1=z1, ppm=ppm); print('strip', name, W, H, round(time.time() - t0), 's', flush=True)
def land(xs, ys, f, m, size, name='land'): vs = [(x, y, f(x, y)) for y in ys for x in xs]; n = len(xs); return mesh(name, vs, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(ys) - 1) for i in range(n - 1)], m, size=size)
def wave(L, seed, ks, p=1.):     # smooth, and the same at 0 and L
    r = random.Random(seed); c = [(k, r.uniform(0, 6.28), k ** -p) for k in ks]; s = sum(a for *_, a in c); return lambda x: sum(a * math.sin(2 * math.pi * k * x / L + ph) for k, ph, a in c) / s
WATER = -4.0
def hills():
    L = 1920
    for d, (base, amp, seed, col) in enumerate(((58, 26, 3, (.50, .62, .66)), (30, 22, 9, (.30, .42, .40)))):
        g = wave(L, seed, (1, 2, 3, 5, 7, 11, 17), .8); r = random.Random(seed); m = mat(f'hill{d}', 'snow_floor', 128, col, val=.8); n = 120; ys = (0, 30, 60, 95); H = [[base + amp * g(x * L / n) * 1.6 + r.uniform(-1, 1) * 3 for x in range(n)] for _ in ys]; o = 300 - 150 * d
        q = land([i * L / n for i in range(n + 1)], range(4), lambda x, j: -5 + (H[j][round(x * n / L) % n] + 5) * (0, .45, .8, 1)[j], m, 60)
        for v in q.data.vertices: v.co.y = ys[round(v.co.y)] + o
def shore():
    L = 1920; R = random.Random(12); bark = mat('bark', 'pine_bark', 64, (.8, .7, .65)); nd = [mat(f'nd{i}', 'snow_floor', 48, c) for i, c in enumerate(((.16, .30, .26), (.20, .34, .24), (.13, .25, .25)))]; lf = [mat(f'lf{i}', 'snow_floor', 48, c) for i, c in enumerate(((.52, .30, .12), (.42, .34, .14), (.30, .32, .16)))]
    win = mat('win', tint=(1, .55, .17), emit=2.6, emit_only=True); wl = [mat(f'hw{i}', 'wood_planks', 64, c, val=1.3) for i, c in enumerate(((.62, .30, .22), (.72, .66, .55), (.50, .52, .50), (.66, .48, .26)))]; rf = [mat(f'rf{i}', 'snow_floor', 48, c) for i, c in enumerate(((.24, .16, .15), (.20, .22, .26)))]; stone = mat('st', 'castle_wall_slates', 96, (.7, .7, .72))
    g = wave(L, 4, (2, 3, 5, 9, 14)); top = lambda x, y: WATER + .5 + y * (.10 + .05 * g(x)) + .6 * g(x * 1.0) ** 2; n = 240; land([i * L / n for i in range(n + 1)], [-3 + 6 * i for i in range(10)], lambda x, y: -6 if y < 0 else top(x, y), mat('gr', 'snow_floor', 128, (.30, .36, .20)), 12)
    pines = [pine_tree(h, R, nd[i % 3], bark, 6) for i, h in enumerate((8, 10, 12, 9, 13))]; trees = [bare_tree(h, R, bark, lf[i % 3]) for i, h in enumerate((7, 9, 8))]; [setattr(o, 'location', (0, 0, -500)) for o in pines + trees]; V_ = [(150, 420), (880, 1180), (1560, 1660)]; LONE = (62, 478, 548, 640, 716, 790, 1262, 1330, 1408, 1480, 1745, 1830); inv = lambda x: any(a < x < b for a, b in V_)
    for i in range(900):
        x = R.uniform(6, L - 6); y = R.uniform(2, 50)
        if inv(x) and (y < 30 or R.random() < .5) or y < 17 and any(abs(x - q) < 8 for q in LONE): continue
        t = R.choice(pines) if R.random() < .72 else R.choice(trees); copy(t, (x, y, top(x, y) - .2), R.random() * 6, R.uniform(.7, 1.15))
    lampm = mat('lampm', tint=(1, .62, .25), emit=14, emit_only=True)
    for a, b in V_:
        x = a + 8
        while x < b - 8:
            y = R.choice((4, 5, 14, 24)); w = R.uniform(5, 8); 
            with rec() as o: house_(w, R.uniform(6, 9), R.choice((2.8, 3.2, 5.2)), R.choice(wl), R.choice(rf), stone, win, R, .62, R.uniform(.45, .7))
            group(o, (x, y, top(x, y)), R.uniform(-.35, .35)); x += R.uniform(5.5, 12) if y < 6 else R.uniform(2, 6)
        for x in range(a, b, 19): z = top(x, 1); cyl('lp', (x, 1, z + 1.8), .07, 3.6, rf[1], 5); box('lh', (x, .9, z + 3.7), (.42, .42, .5), lampm, lg='glow'); light('ll', 'POINT', (x, .2, z + 3.4), 260, (1, .58, .24), 'glow', .3)
        box('quay', ((a + b) / 2, -.6, WATER + .3), (b - a, 1.2, 1.5), stone, size=3)
    for i, x in enumerate(LONE):      # single farms between the villages, so a light is never far away
        with rec() as o: house_(R.uniform(6, 9), 7, R.choice((2.8, 3.2)), R.choice(wl), R.choice(rf), stone, win, R, .8, R.uniform(.45, .7))
        group(o, (x, 7, top(x, 7)), R.uniform(-.3, .3)); z = top(x + 6, 1); cyl('lp', (x + 6, 1, z + 1.8), .07, 3.6, rf[1], 5); box('lh', (x + 6, .9, z + 3.7), (.42, .42, .5), lampm, lg='glow'); light('ll', 'POINT', (x + 6, .2, z + 3.4), 200, (1, .58, .24), 'glow', .3)
    with rec() as ch: box('nave', (0, 4, 3), (6, 12, 6), wl[1], size=4); box('tower', (-4.6, 2, 6.5), (3.6, 3.6, 13), wl[1], size=4); lathe('spire', [(2.9, 0), (.05, 9)], 4, rf[1], (-4.6, 2, 13), caps=False, size=3); [box('roof', (s * 1.9, 4, 7.4), (4.9, 12.5, .2), rf[0], (0, s * .8, 0), size=3) for s in (-1, 1)]; [quad('cw', (x, -2.05, 3), .9, 2.6, win, lg='glow') for x in (-1.6, 0, 1.6)]; quad('cw', (-4.6, .15, 9.5), 1.1, 1.9, win, lg='glow')
    group(ch, (1040, 20, top(1040, 20)), .1)
def mid():
    """On the lake: a landing stage with a lamp, a sailing boat, a small island with a light, a boat house."""
    L = 1920; R = random.Random(7); wood = mat('wood', 'weathered_brown_planks', 96, (.7, .6, .55)); win = mat('win', tint=(1, .55, .17), emit=2.6, emit_only=True); lampm = mat('lampm', tint=(1, .62, .25), emit=14, emit_only=True); stone = mat('st', 'castle_wall_slates', 96, (.5, .52, .52)); white = mat('white', tint=(.75, .74, .68), rough=.6); red = mat('red', tint=(.5, .1, .07), rough=.6); nd = mat('nd', 'snow_floor', 48, (.16, .28, .22)); bark = mat('bark', 'pine_bark', 64, (.8, .7, .65)); roof = mat('rf', 'snow_floor', 48, (.24, .17, .16)); gr = mat('gr', 'snow_floor', 96, (.28, .34, .19)); W_ = WATER
    def lamp(x, y, z, h, e=90): cyl('lp', (x, y, z + h / 2), .05, h, wood, 5); box('lh', (x, y, z + h + .12), (.24, .24, .3), lampm, lg='glow'); light('ll', 'POINT', (x, y - .6, z + h), e, (1, .58, .24), 'glow', .2)
    def boat(x, s=1, mast=True):
        with rec() as o:
            prism('hull', [(-2.2, .55), (-1.9, -.1), (1.7, -.1), (2.6, .7)], 1.4, white, size=2); prism('hullr', [(-1.95, .02), (-1.9, -.12), (1.7, -.12), (1.78, .02)], 1.42, red, (0, -.01, 0)); box('cab', (-.3, .7, .85), (1.5, 1, .55), wood); quad('cabw', (-.3, .18, .88), .9, .22, win, lg='glow')
            if mast: cyl('mast', (.3, .7, 3.2), .045, 5.6, wood, 5); tube('st1', [(.3, .7, 6), (2.5, .7, .7)], .012, wood, 3); tube('st2', [(.3, .7, 6), (-2.1, .7, .6)], .012, wood, 3); tube('boom', [(.3, .7, 1.45), (-1.9, .7, 1.5)], .09, white, 6); box('mlh', (.3, .7, 6.1), (.12, .12, .16), lampm, lg='glow')
        group(o, (x, 0, W_), scale=s)
    for x0 in (560, 1330):      # landing stages
        for i in range(9): [cyl('pile', (x0 + i * 2.2, y, W_ + .1), .10, 2.2, wood, 6) for y in (0, 1.6)]
        box('deck', (x0 + 8.8, .8, W_ + .95), (19, 2, .14), wood, grain='x', size=2); lamp(x0 + .6, .3, W_ + 1, 2.3); lamp(x0 + 16.8, .3, W_ + 1, 2.3)
    [boat(x, s, m) for x, s, m in ((700, 1.1, True), (985, 1., False), (1810, 1.2, True))]
    def ferry(x):      # a small lake steamer with rows of lit windows
        with rec() as o:
            prism('hull', [(-8.6, 1.5), (-7.8, -.2), (7.2, -.2), (9.2, 1.9)], 3, white, size=3); prism('hullr', [(-7.95, .1), (-7.8, -.22), (7.2, -.22), (7.5, .1)], 3.02, red, (0, -.01, 0)); box('dk1', (-.4, 1.5, 2.3), (13, 2.4, 1.5), white, size=3); box('dk2', (-1, 1.5, 3.75), (8, 2.2, 1.3), white, size=3); box('dkr', (-.4, 1.5, 3.08), (13.6, 2.8, .1), wood); box('dkr', (-1, 1.5, 4.45), (8.8, 2.6, .1), wood); cyl('fun', (-2.2, 1.5, 5.4), .42, 1.9, red, 9); [quad('fw', (-6.2 + 1.06 * i, .28, 2.45), .66, .62, win, lg='glow') for i in range(12)]; [quad('fw', (-4.4 + 1.1 * i, .38, 3.85), .66, .55, win, lg='glow') for i in range(7)]; box('mlh', (7.6, 1.4, 3.1), (.2, .2, .26), lampm, lg='glow'); cyl('mst', (7.6, 1.4, 2.4), .05, 1.4, wood, 5)
            [light('fl', 'POINT', (a, -3.2, 4.2), 130, (1, .72, .45), 'glow', .5) for a in (-5.5, -.5, 4.5)]
        group(o, (x, 0, W_))
    ferry(468); ferry(1462); boat(585, 1.1); boat(1322, .9, False); boat(1368, 1.15); boat(40, 1.1)
    with rec() as bh: prism('bh', [(-2.6, 0), (2.6, 0), (2.6, 2.5), (0, 4.4), (-2.6, 2.5)], 6, mat('bhw', 'wood_planks', 64, (.62, .26, .18), val=1.3), size=3); [box('roof', (s * 1.42, 3, 3.5), (3.5, 6.6, .16), roof, (0, s * .63, 0), size=3) for s in (-1, 1)]; box('bhd', (0, -.02, 1.0), (2.6, .06, 2.0), mat('dk', tint=(.03, .03, .035))); quad('bhw', (0, -.05, 3.1), .7, .7, win, lg='glow'); lamp(3.2, -.2, 0, 2.2, 60)
    group(bh, (1352, 2.5, W_ + .6)); box('bhp', (1353, 4, W_ + .25), (9, 6, .8), stone, size=3)
    def island(x, w, house):
        n = 14; land([x - w / 2 + w * i / n for i in range(n + 1)], [0, 2, 4, 6, 8], lambda a, y: W_ - .5 + (2.0 if house else 1.5) * max(0, 1 - ((a - x) / (w / 2)) ** 2) ** .7 * (min(1, (y + .3) / 3)) + .2 * math.sin(a * 1.9 + y), gr, 5); [lathe('rock', [(R.uniform(.6, 1.2), 0), (R.uniform(.5, .9), .4), (.2, .8)], 6, stone, (x + R.uniform(-.5, .5) * w, -.3, W_ - .2), (0, 0, R.random() * 6), size=2) for _ in range(9)]; ps = [pine_tree(h, R, nd, bark, 7) for h in (5, 6.5, 4.2)]
        for i, o in enumerate(ps): o.location = (x + (-.28, .22, .34)[i] * w, 5, W_ + .8)
        if house:
            lathe('lt', [(1.1, 0), (.95, 3), (.8, 6)], 10, white, (x, 4, W_ + 1.3), size=3); lathe('ltr', [(.98, 2.4), (.92, 3.6)], 10, red, (x, 4, W_ + 1.3), caps=False); lathe('ltr', [(1.02, 5.95), (1.02, 6.1)], 10, roof, (x, 4, W_ + 1.3)); cyl('ltl', (x, 4, W_ + 7.8), .55, .9, lampm, 8).lightgroup = 'glow'; lathe('ltt', [(.75, 0), (.05, .8)], 8, red, (x, 4, W_ + 8.25)); light('ltg', 'POINT', (x, 1.5, W_ + 7.8), 120, (1, .6, .3), 'glow', .3); quad('ltw', (x, 2.95, W_ + 3.2), .4, .7, win, lg='glow')
    island(820, 20, True); island(1120, 15, False); island(300, 13, False); island(1700, 18, False)
NEAR = 640
def near():
    """The bank beside the track: grass, reeds, bushes, a few trees, a fence."""
    L = NEAR; R = random.Random(21); bark = mat('bark', 'pine_bark', 64, (.75, .68, .66)); birch = mat('birch', 'snow_floor', 32, (.62, .62, .58)); nd = mat('nd', 'snow_floor', 48, (.14, .26, .21)); lf = [mat(f'lf{i}', 'snow_floor', 32, c) for i, c in enumerate(((.50, .28, .10), (.40, .33, .12), (.24, .28, .13)))]; reed = [mat(f'rd{i}', tint=c, rough=.9) for i, c in enumerate(((.34, .28, .14), (.24, .25, .11), (.42, .33, .17)))]; wood = mat('wood', 'weathered_brown_planks', 64, (.6, .55, .5))
    g = wave(L, 6, (3, 5, 8, 13, 21, 34), .6); top = lambda x, y: -1.28 + .38 * g(x) + .07 * y; n = 400
    land([i * L / n for i in range(n + 1)], [-1, 0, 1.5, 3, 4.5], lambda x, y: -6 if y < 0 else top(x, y) + .05 * math.sin(x * 3.1 + y * 5), mat('gr', 'snow_floor', 128, (.24, .30, .15)), 3)
    def tuft(k, h, m):
        vs = []; fs = []
        for _ in range(k): a, b = R.uniform(-.45, .45), R.uniform(-.3, .3); q = R.uniform(-.25, .25); l = h * R.uniform(.6, 1.15); w = R.uniform(.010, .022); i = len(vs); vs += [(a - w, b, -.1), (a + w, b, -.1), (a + q * .4 + w * .7, b, l * .6), (a + q * .4 - w * .7, b, l * .6), (a + q, b, l)]; fs += [(i, i + 1, i + 2, i + 3), (i + 3, i + 2, i + 4)]
        o = mesh('tuft', vs, fs, m); o.location = (0, 0, -500); return o
    T = [tuft(26, h, reed[i % 3]) for i, h in enumerate((.45, .6, .9, .5, 1.25, .7))]; bush = []
    for i in range(4):
        with rec() as o: [leafball('bu', (R.uniform(-.55, .55), R.uniform(-.3, .3), R.uniform(.15, .45)), s, lf[(i + (j > 2)) % 3], R, 60, .9, -.2) for j, s in enumerate((.5, .42, .38, .3))]
        b = join(o, 'bush'); b.location = (0, 0, -500); bush.append(b)
    trees = [bare_tree(h, R, (bark, birch)[i % 2], (None, lf[0], lf[1], None, lf[2])[i]) for i, h in enumerate((6, 7, 5.5, 6.5, 5))] + [pine_tree(h, R, nd, bark, 14) for h in (6.5, 5, 7.5)]; [setattr(o, 'location', (0, 0, -500)) for o in trees]
    for _ in range(2600): x, y = R.uniform(.6, L - .6), R.uniform(-.1, 4.3); copy(R.choice(T[:4] if g(x) > -.1 else T), (x, y, top(x, max(0, y))), R.uniform(-.4, .4), R.uniform(.7, 1.3))
    for _ in range(95): x = R.uniform(2, L - 2); copy(R.choice(bush), (x, R.uniform(1, 4), top(x, 2)), R.random() * 6, R.uniform(.5, 1.25))
    x = 14
    while x < L - 8:      # groups of trees with long open views of the lake between them
        for _ in range(R.choice((1, 1, 2, 3))): copy(R.choice(trees), (min(L - 4, x), R.uniform(2, 4.3), top(min(x, L), 3) - .1), R.random() * 6, R.uniform(.75, 1.1)); x += R.uniform(1.8, 4)
        x += R.uniform(22, 58)
    for a, b in ((90, 150), (330, 420)):
        q = a
        while q < b: cyl('post', (q, .1, top(q, 0) + .35), .05, 1.1, wood, 5); q += 2.4
        [tube('rail', [(a + i * 2.4, .05, top(a + i * 2.4, 0) + z) for i in range(int((b - a) / 2.4))], .028, wood, 4) for z in (.35, .72)]
STRIPS = dict(hills=(1920, -5, 130, 2.0, hills), shore=(1920, -5, 22, 8, shore), mid=(1920, -5, 7, 16, mid), near=(NEAR, -2.6, 7.4, 45, near))
if __name__ == '__main__':      # blender -b -P ambience/train_outside.py -- OUT [names]
    a = sys.argv[sys.argv.index('--') + 1:]; os.makedirs(a[0], exist_ok=True)
    for n in a[1:] or STRIPS: strip(a[0], n, *STRIPS[n])
