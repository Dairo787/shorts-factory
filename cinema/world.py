"""Places: each function builds a full set with depth (near, middle, far) and returns what shots need to know.
Every set takes a seed, so the same kind of place never looks identical in two videos."""
from lib import *


def plants(name, pat, zmin=0., zmax=99):
    """Plant objects standing on the ground at their own origin."""
    out = []
    for o in ph(name, pat):
        if o.type != 'MESH' or not len(o.data.polygons) or not zmin <= o.dimensions.z <= zmax: continue
        c = coords(o); o.data.transform(Matrix.Diagonal((*o.scale, 1))); c = coords(o); k = c[c[:, 2] < c[:, 2].min() + .1 * (np.ptp(c[:, 2]) + 1e-6)].mean(0); o.data.transform(Matrix.Translation((-k[0], -k[1], -max(0, c[:, 2].min())))); out.append(o)
    assert out, f'{name}: nothing matches {pat}'; return out


def leaf_light(obs):
    """Leaves let some sunlight through."""
    for m in {s.material for o in obs for s in o.material_slots if s.material}:
        p = principled(m)
        if p and re.search('leaf|leaves|grass|shrub|needle|twig', m.name) and 'Transmission Weight' in p.inputs: p.inputs['Subsurface Weight'].default_value = 0; p.inputs['Specular IOR Level'].default_value = .25


def hills(y0=-3200, y1=2400, x=(160, 2600), seed=0, m=None, height=95):
    m = m or ground('hills', 'aerial_grass_rock', 60, (.23, .43, .16), .35, .5); r = random.Random(seed); off = V((r.random() * 50, r.random() * 50, 0))
    def h(sx):
        def f(X, Y):
            d = (abs(X) - x[0]) / 500; k = min(max(d, 0), 1); n = noise.fractal(V((X / 620, Y / 620, 0)) + off, 1, 2, 5); return k * k * (3 - 2 * k) * height * (.55 + n * .75) - .3
        return f
    for sx in (-1, 1): terrain(f'hills{sx}', *sorted((sx * x[0], sx * x[1])), y0, y1, 90, 150, h(sx), m)
    for sy, (a, b) in ((-1, (y0 - 1500, y0 + 700)), (1, (y1 - 700, y1 + 1500))):
        terrain(f'hillsend{sy}', -2600, 2600, a, b, 110, 50, lambda X, Y: height * 1.25 * ease((abs(Y - (y0 + 700 if sy < 0 else y1 - 700))) / 700) * (.6 + .7 * noise.fractal(V((X / 620, Y / 620, 3)) + off, 1, 2, 5)) - .3, m)
    return h(1)


ROAD = dict(lanes=(-3.6, 0, 3.6), right=-8.6, left=7.4)


def highway(y0=-1100, y1=260, seed=1, cam=(-60, 20), grass=(-240, 20), trees=True, tex='clean_asphalt', lamps=True):
    """Three-lane road (traffic drives towards -Y, slow lane at x = -3.6), far carriageway, barriers, verge, trees, hills."""
    r = random.Random(seed); Y0, Y1 = y0, y1
    def tracks(g, pos, c, rough):   # darker, smoother wheel tracks and oil line in every lane, tar seams
        x = g.n('ShaderNodeSeparateXYZ'); g.put(x.inputs[0], pos); u = g.math('ABSOLUTE', g.math('SUBTRACT', g.math('FLOORED_MODULO', g.math('ADD', x.outputs[0], 1.8 + 36), 3.6), 1.8))
        t = g.math('SUBTRACT', 1, g.smooth(g.math('ABSOLUTE', g.math('SUBTRACT', u, .85)), 0., .6)); f = g.math('MULTIPLY', t, g.noise(pos, .6, 3).outputs[0]); c = g.mix(g.math('MULTIPLY', f, .24), c, (.035, .035, .038, 1)); return c, g.math('SUBTRACT', rough, g.math('MULTIPLY', f, .08), clamp=True)
    asph = ground('asphalt', tex, 2.6, (.54, .54, .57), .26, .022, .95, extra=tracks)
    for n, a, b in (('road', ROAD['right'] - .5, ROAD['left'] + .4), ('road2', 8.2, 22.4)): terrain(n, a, b, Y0, Y1, 2, 2, lambda x, y: 0, asph)
    white, dash = paint_mat('paint', (.82, .82, .8), .40), []
    solid = [(a - .09, a + .09, Y0, Y1) for a in (-5.45, 5.45, 9.15, 19.95)]
    for x in (-1.8, 1.8, 12.75, 16.35):
        for y in np.arange(Y0, Y1, 12.): dash.append((x - .075, x + .075, y, y + 4.5))
    quads('paint', solid + dash, .004, white)
    # steel barriers: W profile on posts
    zinc = mat('zinc', (.52, .54, .56), .42, .85); g = G(zinc.node_tree); pos = g.n('ShaderNodeNewGeometry').outputs['Position']; g.put(principled(zinc).inputs['Roughness'], g.math('MULTIPLY_ADD', g.noise(pos, 7, 6).outputs[0], .35, .22)); g.put(principled(zinc).inputs['Base Color'], g.mix(g.noise(pos, 3, 8, .7).outputs[0], (.36, .37, .38, 1), (.62, .64, .66, 1)))
    prof = [(0, .43), (.035, .46), (.075, .49), (.075, .53), (.035, .56), (0, .585), (0, .61), (.035, .635), (.075, .665), (.075, .705), (.035, .735), (0, .765)]
    def rail(name, x, side):
        v, f, ys = [], [], np.arange(Y0, Y1 + 1, 4.)
        for y in ys: v += [(x + side * a, y, z) for a, z in prof]
        n = len(prof)
        for i in range(len(ys) - 1): f += [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for j in range(n - 1)]
        mesh(name, v, f, zinc, True); boxes(name + 'p', [((x - side * .07, y, .33), (.1, .06, .8)) for y in np.arange(max(Y0, cam[0] - 500), min(Y1, cam[1] + 200), 2.)], zinc)
    rail('railR', ROAD['right'], 1); rail('railF', 22.1, -1)
    conc = ground('barrier', 'concrete_wall_008', 2.2, (.95, .93, .9), .25, .01); pf = [(-.32, 0), (-.32, .08), (-.14, .33), (-.09, .92), (.09, .92), (.14, .33), (.32, .08), (.32, 0)]; v = [(7.8 + a, y, z) for y in (Y0, Y1) for a, z in pf]; mesh('median', v, [(j, j + 1, 9 + j, 8 + j) for j in range(7)], conc)
    refl = mat('reflector', (.9, .45, .02), .2, Emission_Color=(1, .4, 0, 1), Emission_Strength=.4); boxes('delin', [((7.8, y, .98), (.05, .1, .1)) for y in np.arange(max(Y0, -700), Y1, 12.)], refl)
    # verge and fields
    gm = ground('verge', 'leafy_grass', 3.2, (.27, .43, .16), .45, .04); gv = ground('shoulder', 'gravel_road', 2.2, (.46, .56, .62), .3, .03)
    def bank(x, y): d = max(0, abs(x) - (10 if x < 0 else 24)); return .02 - .28 * ease(d, 0, 4) + noise.noise(V((x / 14, y / 14, 0))) * .5 * ease(d, 3, 20) + .9 * ease(d, 14, 60) * (1 + noise.noise(V((x / 60, y / 60, 5))))
    terrain('gravelR', -10.4, -9.0, Y0, Y1, 2, 2, lambda x, y: -.005, gv); terrain('gravelL', 22.3, 24.4, Y0, Y1, 2, 2, lambda x, y: -.005, gv)
    terrain('fieldR', -170, -10.2, Y0 - 300, Y1 + 300, 60, 260, bank, gm); terrain('fieldL', 24.2, 170, Y0 - 300, Y1 + 300, 56, 260, bank, gm); hills(seed=seed)
    ga, gb = grass; near = []
    G1 = plants('grass_medium_01', '_LOD1$', .05, .8) + plants('grass_medium_02', '_[a-z]$|LOD1', .1, .9); leaf_light(G1)
    for _ in range(int((gb - ga) * 95)):
        d = r.random() ** 1.6 * 13; x = -9.9 - d; y = r.uniform(ga, gb); near.append((x, y, bank(x, y) - .02, r.random() * 6.3, r.uniform(.7, 1.5), r.randrange(len(G1))))
    for _ in range(int((gb - ga) * 22)): d = r.random() ** 1.6 * 10; y = r.uniform(ga, gb); near.append((23.8 + d, y, bank(23.8 + d, y) - .02, r.random() * 6.3, r.uniform(.8, 1.5), r.randrange(len(G1))))
    scatter('grass', G1, near)
    S1 = plants('shrub_02', 'LOD1', .3, 3) + plants('searsia_lucida', '_[a-e]_LOD1', .5, 4); leaf_light(S1); pts = []
    for sx, a in ((-1, 13.5), (1, 27)):
        for y in np.arange(Y0, Y1 + 150, 5.5):
            if r.random() < .75: x = sx * (a + r.random() ** 2 * 26); yy = y + r.uniform(-2, 2); pts.append((x, yy, bank(x, yy) - .06, r.random() * 6.3, r.uniform(.6, 1.25), r.randrange(len(S1))))
    scatter('shrubs', S1, pts)
    if trees:
        T1 = tree_set(); pts = []
        for sx, a in ((-1, 19), (1, 34)):
            for y in np.arange(Y0 - 250, Y1 + 300, 6.5):
                for row in range(3):
                    if r.random() < (.62, .55, .6)[row]: x = sx * (a + row * 17 + r.uniform(-5, 7)); yy = y + r.uniform(-4, 4); i = r.randrange(len(T1)); pts.append((x, yy, bank(x, yy) - .1, r.random() * 6.3, r.uniform(.8, 1.35) * T1[i][1], i))
        scatter('trees', [t for t, _ in T1], pts)
    steel = mat('mast', (.42, .44, .46), .45, .8); P = []
    for y in np.arange(math.ceil(Y0 / 45) * 45, Y1, 45.) if lamps else ():
        tube('mast', (-10.6, y, 0), (-10.6, y, 9.2), .075, steel, 10); tube('arm', (-10.6, y, 9.1), (-8.4, y, 9.6), .045, steel, 8); P.append(((-8.0, y, 9.62), (.9, .3, .11)))
    if P: boxes('lamps', P, mat('lamp', (.2, .21, .22), .4, .5), .02)
    return bank


_T = []
def tree_set():
    """Whole trees (object, scale so it stands 6 to 13 m tall)."""
    out = []
    for n, h in (('jacaranda_tree', 9.5), ('tree_small_02', 7.5), ('island_tree_01', 7.), ('island_tree_02', 6.5), ('fir_tree_01', 13)):
        try: c = plants(n, '^' + n + '(_[a-c])?_LOD1$', 2.)
        except AssertionError as e: print('TREE', e); continue
        leaf_light(c); c = sorted(c, key=lambda o: -len(o.data.polygons))[:3]
        for o in c: out.append((o, h / max(o.dimensions.z, np.ptp(coords(o)[:, 2])))); print('TREE', o.name, [round(x, 1) for x in o.dimensions], len(o.data.polygons), flush=True)
    return out


def led(txt, x, y, z, h=1.2, facing=1, color=(1, .62, .05), w=None, post=True, sub=None):
    """Roadside electronic sign showing txt. facing=1 is read by traffic (looking towards -Y), -1 by oncoming."""
    w = w or h * (.62 * len(txt) + .7); H = h * (1.55 if not sub else 2.3); blk = mat('ledbox', (.012, .012, .014), .5); boxes('board', [((x, y, z), (w, .16, H))], blk, .03); boxes('frame', [((x, y - facing * .1, z), (w + .14, .06, H + .14))], mat('frame', (.55, .57, .6), .4, .8), .02)
    e = mat('led', (0, 0, 0), .5, Emission_Color=(*color, 1), Emission_Strength=6.); R = (math.pi / 2, 0, math.pi if facing > 0 else 0); t = text(txt, h * 1.25, e, (x, y + facing * .086, z + (h * .38 if sub else 0)), R, .002, FONT)
    if sub: text(sub, h * .5, e, (x, y + facing * .086, z - h * .72), R, .002, FONT)
    if post:
        for a in (-.32, .32): tube('post', (x + a * w, y - facing * .16, 0), (x + a * w, y - facing * .16, z), .05, mat('post', (.45, .46, .48), .45, .8), 12)
    return t


FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf'
if not os.path.exists(FONT): FONT = None


def track(seed=2, length=170):
    """Athletics track: lanes along Y, runners go towards -Y; grass infield at +x, stand and trees at -x."""
    r = random.Random(seed); rt = ground('tartan', 'rubberized_track', 1.3, (.80, .40, .32), .32, .010, .95); L0, L1 = -length, 60
    terrain('track', -6.2, 6.2, L0, L1, 2, 2, lambda x, y: 0, rt); quads('lanes', [(x - .028, x + .028, L0, L1) for x in np.arange(-4.88, 4.9, 1.22)], .003, paint_mat('lp', (.86, .86, .84), .36))
    curb = mat('curb', (.8, .8, .78), .5); boxes('curb', [((6.25, (L0 + L1) / 2, .03), (.1, L1 - L0, .07))], curb)
    gm = ground('infield', 'leafy_grass', 2.6, (.78, .95, .58), .2, .03); terrain('infield', 6.3, 90, L0 - 80, L1 + 80, 2, 2, lambda x, y: -.01, gm); terrain('out', -120, -6.2, L0 - 80, L1 + 80, 2, 2, lambda x, y: -.012, ground('apron', 'clean_asphalt', 2.6, (.8, .8, .82), .2, .01))
    G1 = plants('grass_medium_01', 'tiny.*LOD1$|small.*LOD1$', .02, .5); leaf_light(G1); scatter('turf', G1, [(6.35 + r.random() ** 1.5 * 7, r.uniform(L0, 30), -.02, r.random() * 6.3, r.uniform(.35, .6), r.randrange(len(G1))) for _ in range(26000)])
    st = glb('tribune'); j = join(st, 'stand'); c = coords(j); lo, hi = c.min(0), c.max(0); k = 11 / max(hi[0] - lo[0], hi[1] - lo[1]); j.data.transform(Matrix.Scale(k, 4) @ Matrix.Translation((-(lo[0] + hi[0]) / 2, -(lo[1] + hi[1]) / 2, -lo[2]))); c = coords(j); print('STAND', np.ptp(c, axis=0)); wide_x = np.ptp(c[:, 0]) > np.ptp(c[:, 1]); j.hide_render = True
    step = max(np.ptp(c[:, 0]), np.ptp(c[:, 1])) + .3
    scatter('stands', [j], [(-14.5, y, 0, (math.pi / 2 if wide_x else 0) + STAND_TURN, 1, 0) for y in np.arange(L0, L1, step)])
    f = mat('fence', (.75, .77, .8), .4, .6); boxes('fence', [((-9.2, (L0 + L1) / 2, 1.02), (.06, L1 - L0, .06)), ((-9.2, (L0 + L1) / 2, .55), (.04, L1 - L0, .04))] + [((-9.2, y, .5), (.06, .06, 1.05)) for y in np.arange(L0, L1, 2.5)], f)
    cols = [(.02, .10, .42), (.62, .03, .03), (.8, .8, .78), (.70, .40, .02), (.02, .28, .12)]
    for i, y in enumerate(np.arange(L0, L1, 5.02)): boxes('banner', [((-9.12, y + 2.5, .5), (.03, 4.9, .78))], mat('banner', cols[i % 5], .55, 0, .2))
    T1 = tree_set(); scatter('trees', [t for t, _ in T1], [(-34 - r.random() * 26, y + r.uniform(-3, 3), 0, r.random() * 6.3, r.uniform(1, 1.5) * T1[i][1], i) for y in np.arange(L0 - 70, L1 + 70, 3.6) for i in [r.randrange(len(T1))]])
    hills(-1500, 900, (150, 1800), seed)
    for y in (-150, -75, 0, 45): tube('mast', (-31, y, 0), (-31, y, 26), .22, f, 12); boxes('flood', [((-30.7, y, 25.5), (.5, 5, 2.6))], mat('fl', (.75, .78, .8), .3, .4), .05)


STAND_TURN = 0.
