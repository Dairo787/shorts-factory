"""TWO BROTHERS. The same envelope of money: one buys a red car to be seen in, one an old bread van that works.
Each shot shows one cause: money goes to a seller, coins come from bread, a bill eats what is left.
World: the camera looks towards +Y, so yaw DOWN = facing the camera. Vehicles point to +X unless turned."""
from porchlight import act, H, hand, UP, DOWN
from town import *

LEN = [('s01', 135), ('s01c', 75), ('s01v', 75), ('s02t', 75), ('s02b', 75), ('s03', 90), ('s04', 90), ('s05', 90), ('s06', 75), ('s07t', 90), ('s07b', 90), ('s08', 90), ('s09', 75), ('s10', 75), ('s11', 90), ('s11b', 54), ('s11c', 66), ('s12', 105)]
SHOTS, _a = [], 0
for _n, _l in LEN: SHOTS.append((_n, _a, _a + _l)); _a += _l
CAST = {}
RED, OCHRE, GREEN = C('a3241c'), C('d39a1e'), C('3f5440')


def who(k, key=None):
    """The same people through the years. MAX: red, hair swept up. BEN: ochre, brown beanie. Father: green, flat cap."""
    mk = Person
    P = dict(max=lambda: mk('max', 1.78, top=RED, hair='cowlick', collar=True, legs=C('17171c')),
             ben=lambda: mk('ben', 1.74, top=OCHRE, hat=('beanie', C('6a4a2e')), legs=C('3a3128'), wide=1.08),
             dad=lambda: mk('dad', 1.76, top=GREEN, hair='sides', white=True, hat=('cap', C('6b5a45')), collar=True, legs=C('3a3530')),
             dealer=lambda: mk('dealer', 1.82, top=C('27364f'), hair='sides', collar=True, legs=C('15151a'), wide=1.05),
             vanman=lambda: mk('vanman', 1.68, top=C('7d6a58'), hair='sides', white=True, coat=.12, legs=C('33312c')),
             old=lambda: mk('old', 1.56, top=C('6b3f63'), hair='bun', white=True, coat=.16, scarf=C('c9b98f')),
             f1=lambda: mk('f1', 1.66, top=C('3d6f8a'), hair='curls', coat=.10),
             f2=lambda: mk('f2', 1.80, top=C('5f7360'), hair='sides', legs=C('2a2a30')),
             f3=lambda: mk('f3', 1.62, top=C('8a5f7d'), hair='bun', coat=.14),
             f4=lambda: mk('f4', 1.14, top=C('3f7f7a'), hair='curls', child=True))[k]()
    CAST[key or k] = P; return P


def half():
    """A half of the split screen: 9 : 8."""
    r = bpy.context.scene.render; r.resolution_y = r.resolution_x * 8 // 9


def pt(x, y, yaw, fwd, left, z):
    """A point in front of (fwd) and beside (left) a person at x, y who looks along yaw."""
    return (x + math.cos(yaw) * fwd - math.sin(yaw) * left, y + math.sin(yaw) * fwd + math.cos(yaw) * left, z)


def toward(x, y, yaw, side, target, h=1.75, reach=.52):
    """Hand position for pointing at target with the arm on side (+1 left, -1 right)."""
    a = V((x - math.sin(yaw) * side * .074 * h, y + math.cos(yaw) * side * .074 * h, .746 * h)); return tuple(a + (V(target) - a).normalized() * reach * h / 1.75)


def seat(x, y, yaw, hipz, h=1.75, **k):
    """Sitting at a wheel; the legs are hidden by the body of the vehicle."""
    z = hipz - .465 * h; f = V((math.cos(yaw), math.sin(yaw), 0)); s = V((-f.y, f.x, 0)); at = V((x, y, z))
    foot = lambda q: (*(at + f * .50 + s * q + V((0, 0, hipz - z - .42))), yaw, 0)
    return dict(pos=(x, y, z), yaw=yaw, hip=0, feet={'L': foot(.09), 'R': foot(-.09)}, **k)


def put(o, at, n, yaw=0): follow(o, at if callable(at) else (lambda f: at), n, lambda f: yaw)
def key_light(loc, power=140, col=(1, .72, .44), size=1.2, to=(0, 0, 1.0)): return lamp('key', loc, power, col, size, 'AREA', to)
def fill_light(loc, power=60, to=(0, 0, 1.0)): return lamp('fill', loc, power, (.45, .58, 1), 2.0, 'AREA', to)
def fume(col):
    m = mat('smoke', col, 1, 0, 1, 0); nt = m.node_tree; N = nt.nodes; L = nt.links   # soft edges: solid in the middle of each puff, clear at its rim
    w = N.new('ShaderNodeLayerWeight'); w.inputs[0].default_value = .5; q = N.new('ShaderNodeMapRange'); q.inputs[1].default_value = .0; q.inputs[2].default_value = .9; q.inputs[3].default_value = .55; q.inputs[4].default_value = 0
    L.new(w.outputs['Facing'], q.inputs[0]); L.new(q.outputs[0], N['Principled BSDF'].inputs['Alpha']); return m


def puffs(at, n, born, seed=2, col=(.010, .009, .009), r=.09, vel=(-.55, .10, .35), life=1.6):
    """Smoke that leaves the pipe over time: a puff born on frame b starts at at(b), drifts, grows, and is gone after life seconds."""
    rnd = random.Random(seed); m = fume(col)
    for b in born:
        o = ball('sm', r, tuple(at(b)), m); o.visible_shadow = False; j = V((rnd.gauss(0, .12), rnd.gauss(0, .08), rnd.gauss(0, .12)))
        for f in range(0, n + 2):
            t = (f - b) / FPS; u = t / life; o.scale = (((.45 + 1.9 * u) * min(1, (1 - u) * 3)),) * 3 if 0 <= u < 1 else (0, 0, 0); o.location = V(at(b)) + (V(vel) + j) * max(0, t); o.keyframe_insert('scale', frame=f); o.keyframe_insert('location', frame=f)


def roll(g, dist, n, lift=lambda f: 0):
    """Drive a placed vehicle along its nose: dist(f) metres, wheels turn with it."""
    x, y, z = g.location; c, s = math.cos(g.rotation_euler[2]), math.sin(g.rotation_euler[2])
    for f in range(0, n + 2):
        d = dist(f); g.location = (x + c * d, y + s * d, z + lift(f)); g.keyframe_insert('location', frame=f)
        for a in g.children:
            if a.name.startswith('axle'): a.rotation_euler[1] = d / a['r']; a.keyframe_insert('rotation_euler', frame=f)


def near(p, side, at, frames):
    """Log check: the farthest the hand gets from the point it should touch (a few cm is normal: the hand has a size)."""
    print('TOUCH', p.name, side, round(max((V(p.log['hands'][f][side == 'R']) - V(at(f))).length for f in frames), 3), flush=True)


def smoke(at, count=26, seed=2, col=(.010, .009, .009), r=.09, rise=(-.55, .10, .35)):
    rnd = random.Random(seed); m = fume(col)
    for i in range(count):
        u = i / count; p = V(at) + V(rise) * u * 2.2 + V((rnd.gauss(0, .10), rnd.gauss(0, .08), rnd.gauss(0, .10))) * u * 1.6
        o = ball('sm', r * (.5 + 1.8 * u), tuple(p), m); o.visible_shadow = False


# ------------------------------------------------------------------ 1: one father, the same money to both sons, two things to buy
def s01(n):
    street(sky=(.030, .040, .11), low=(.30, .17, .12), back=11.5, lamps=((-4.0, 8.0), (4.6, 8.0)), seed=8, lit=.3)
    place('car', convertible, (-.35, 4.4, 0), math.radians(196)); place('van', lambda: bread_van(sign=True), (.75, 9.2, 0), math.radians(-14))   # the camera looks down, so both stand whole above the heads
    dad = who('dad'); m = who('max'); b = who('ben'); L = V((-.4, -2.4, 2.3))
    ends = {'max': (-1, V((-.40, -.20, 1.16)), V((-.70, -.24, 1.10))), 'ben': (1, V((.40, -.20, 1.16)), V((.70, -.24, 1.10)))}
    where = {k: (lambda f, E=E, S=S: V(track([(0, tuple(E)), (62, tuple(E)), (82, tuple(S))], f))) for k, (_, E, S) in ends.items()}
    give = {k: (lambda f, k=k, q=q: where[k](f) + V((-q * .17, .01, -.04))) for k, (q, _, _) in ends.items()}
    act(dad, n, lambda f: stand(0, .02, 0, DOWN, wide=.07, lean=track([(0, .04), (40, .07), (80, .02)], f), head=(track([(0, .10), (58, .10), (80, .02)], f), track([(0, 0), (12, .35), (34, -.35), (56, 0)], f), 0), hands={'R': (*give['max'](f), track([(58, 1), (78, 0)], f)), 'L': (*give['ben'](f), track([(58, 1), (78, 0)], f))}, elbow={'L': .7, 'R': .7}), L, k=2.2)
    for p, k, yaw in ((m, 'max', math.radians(-24)), (b, 'ben', math.radians(204))):
        q = ends[k][0]; x = .98 * q; grab = lambda f: track([(34, 0), (54, 1)], f)
        outer = lambda f, k=k, q=q: where[k](f) + V((q * .17, .01, -.05))
        low = lambda f, k=k, q=q: where[k](f) + V((q * .08, -.08, -.14))
        a, c = ('L', 'R') if q < 0 else ('R', 'L')
        act(p, n, lambda f, x=x, q=q, yaw=yaw, outer=outer, low=low, a=a, c=c, grab=grab: stand(x, -.04, 0, yaw, lean=track([(34, -.01), (54, .07), (90, -.04)], f), hip=track([(80, .012), (88, .055), (96, .0)], f), twist=track([(96, 0), (118, -q * .55)], f), head=(track([(0, .16), (54, .28), (84, .28), (110, -.06)], f), track([(96, 0), (118, -q * 1.35)], f), 0), hands={a: (*low(f), grab(f)), c: (*outer(f), grab(f))}, elbow={a: .5, c: .2}), L, k=2.2)
        near(p, c, outer, range(56, n + 1))
    near(dad, 'R', give['max'], range(1, 59)); near(dad, 'L', give['ben'], range(1, 59))
    for k in ('max', 'ben'): put(envelope(1.45), where[k], n)
    key_light((-2.2, -3.6, 2.8), 150); fill_light((3.2, -2.4, 2.2), 100); lamp('rim', (1.2, 1.0, 2.8), 90, (1, .60, .28), .3); lamp('cars', (-1.5, 2.0, 5.0), 420, (1, .82, .62), 2.0, 'AREA', (0, 6.5, .6))
    camera([(0, (0, -10.4, 6.15), (0, 0, 2.6), 62), (n, (0, -9.8, 5.85), (0, 0, 2.5), 62)], n, 11); finish(.3, .35)


# ------------------------------------------------------------------ 1b: each pays $5,000 and gets a key
def buy(n, van):
    """Envelope from the brother to the seller, then the key from the seller to the brother. Max buys on the left, Ben on the right."""
    street(sky=(.030, .040, .11), low=(.30, .17, .12), back=11.5, lamps=((-4.0, 8.0), (4.6, 8.0)), seed=13 if van else 9, lit=.3)
    if van: place('van', lambda: bread_van(sign=True), (.1, 4.9, 0), math.radians(-10))
    else: place('car', convertible, (.0, 4.7, 0), math.radians(192))
    price_card((.0, 3.7, 1.80))
    q = 1 if van else -1; p = who('ben' if van else 'max'); s = who('vanman' if van else 'dealer'); L = V((-.4, -2.4, 2.3))
    pn, sn, sf = ('L', 'R', 'L') if van else ('R', 'L', 'R')   # the arm nearest the camera, and the seller's far arm
    yp, ys = (math.radians(200), math.radians(-20)) if van else (math.radians(-20), math.radians(200))
    env = lambda f: V(track([(0, (q * .28, -.16, 1.18)), (12, (q * .28, -.16, 1.18)), (26, (0, -.14, 1.22)), (42, (-q * .34, -.06, 1.08))], f))
    offer = lambda f: V(track([(0, (-q * .36, -.40, 1.36)), (34, (-q * .36, -.40, 1.36)), (48, (0, -.38, 1.30))], f))
    take = lambda f: V(track([(26, tuple(env(26) + V((q * .19, 0, -.04)))), (48, (q * .03, -.40, 1.28)), (54, (q * .03, -.40, 1.28)), (66, (q * .34, -.46, 1.44))], f))
    mine = lambda f: env(f) + V((q * .19, 0, -.04)) if f <= 26 else take(f)
    theirs = lambda f: env(f) + V((-q * .19, .02, -.06))
    act(p, n, lambda f: stand(q * .62, -.02, 0, yp, lean=track([(12, 0), (28, .08), (60, -.02)], f), head=(track([(0, .16), (44, .24), (60, .0)], f), track([(56, 0), (70, q * .7)], f), 0), hands={pn: (*mine(f), 1)}, elbow={pn: .4}), L, k=2.3)
    act(s, n, lambda f: stand(-q * .62, .02, 0, ys, lean=track([(14, .02), (28, .09), (60, .0)], f), head=(track([(0, .10), (28, .24), (60, .05)], f), 0, 0), hands={sn: (*offer(f), track([(54, 1), (68, 0)], f)), sf: (*theirs(f), track([(12, 0), (26, 1)], f))}, elbow={sn: .5}), L, k=2.3)
    put(envelope(1.45), env, n)
    near(p, pn, mine, range(1, 27)); near(s, sf, theirs, range(26, n + 1))
    fist = lambda who_, side: (lambda f: V(who_.log['hands'][f][side == 'R']) + V((0, -.03, -.07)))
    a, c = fist(s, sn), fist(p, pn)
    put(keys(2.6, 'VAN') if van else keys(2.6, 'CAR', 'c9ccd4'), lambda f: a(f).lerp(c(f), ease((f - 49) / 5)), n)
    key_light((-2.2, -3.6, 2.8), 150); fill_light((3.2, -2.4, 2.2), 100); lamp('rim', (1.2, 1.0, 2.8), 90, (1, .60, .28), .3); lamp('cars', (-1.5, 2.0, 5.0), 420, (1, .82, .62), 2.0, 'AREA', (0, 6.5, .6))
    camera([(0, (0, -9.4, 4.7), (0, .6, 1.80), 62), (n, (0, -8.8, 4.45), (0, .6, 1.76), 62)], n, 11); finish(.3, .35)


def s01c(n): buy(n, False)
def s01v(n): buy(n, True)


# ------------------------------------------------------------------ 2: each drives away
def s02t(n):
    half(); street(sky=(.030, .040, .11), low=(.30, .17, .12), lamps=((-4.0, 4.0), (2.8, 4.2)), seed=21)
    yaw = math.radians(-6); g = place('car', convertible, (.35, 0, 0), yaw); c, s = math.cos(yaw), math.sin(yaw)
    d = lambda f: .80 * (max(0, f - 9) / FPS) ** 2; roll(g, d, n)
    on = lambda fwd, side, z, f: (.35 + c * (d(f) + fwd) - s * side, s * (d(f) + fwd) + c * side, z)
    m = who('max')
    def drive(f):
        x, y, _ = on(-.42, -.36, 0, f); wave = track([(6, 0), (18, 1)], f) * math.sin(f * .55)
        return seat(x, y, yaw, .72, 1.78, lean=track([(9, -.02), (24, -.16), (n, -.08)], f), head=(-.16, -1.05, 0), hands={'L': pt(x, y, yaw, .52, .02, 1.05), 'R': pt(x, y, yaw, -.34 + .10 * wave, -.40, 1.55)}, elbow={'R': .9})
    act(m, n, drive, V((-.5, -2.5, 2.4)), k=2.4)
    key_light((-2.0, -3.6, 2.8), 170); fill_light((3.4, -2.2, 2.0), 80); beam = lamp('beam', (3.0, -.2, .62), 45, (1, .84, .58), .1); follow(beam, lambda f: (3.0 + d(f), -.2 + s * d(f), .62), n)
    puffs(lambda f: on(-2.1, -.45, .40, f), n, range(-30, n, 2), 7, (.10, .085, .075), .13, (-.45, -.05, .28))
    camera([(0, (.25, -7.2, 1.55), (.05, 0, .98), 62), (n, (.25, -7.0, 1.55), (.20, 0, .98), 62)], n, 5); finish(.35, .35)


def s02b(n):
    half(); street(sky=(.030, .040, .11), low=(.30, .17, .12), lamps=((-3.6, 4.2), (4.0, 4.0)), seed=34)
    yaw = math.radians(-6); g = place('van', lambda: bread_van(sign=True), (.25, .2, 0), yaw); c, s = math.cos(yaw), math.sin(yaw)
    d = lambda f: .60 * (max(0, f - 14) / FPS) ** 2; z = lambda f: .016 * math.sin(f * 2.1) + .02 * max(0, math.sin((f - 14) * .7)) * (14 < f < 23)
    roll(g, d, n, z)
    m = who('ben')
    def drive(f):
        x, y = 1.33 + c * d(f), -.38 + s * d(f)
        return seat(x, y, yaw, 1.00 + z(f), 1.74, lean=.08 + .05 * (14 < f < 26), head=(.06, -.85, 0), hands={'L': pt(x, y, yaw, .34, .16, 1.42 + z(f)), 'R': pt(x, y, yaw, .34, -.14, 1.42 + z(f))}, elbow={'R': .7})
    act(m, n, drive, V((1.0, -2.6, 2.4)), k=2.4)
    pipe = lambda f: (.25 + c * (d(f) - 2.0), .2 + s * (d(f) - 2.0) - .55, .48)
    puffs(pipe, n, list(range(-30, n, 4)) + [14, 14, 15, 15, 16, 17], 2, (.075, .070, .068), .18, (-.45, -.05, .65))
    key_light((-2.0, -3.6, 2.8), 170); fill_light((3.4, -2.2, 2.0), 90); cab = lamp('cab', (1.2, -.3, 2.05), 14, (1, .66, .34), .08); follow(cab, lambda f: (1.2 + c * d(f), -.3 + s * d(f), 2.05 + z(f)), n)
    camera([(0, (.0, -8.0, 1.75), (-.10, 0, 1.22), 62), (n, (.0, -7.8, 1.75), (.05, 0, 1.22), 62)], n, 5); finish(.3, .35)


# ------------------------------------------------------------------ 3 and 4: admired, laughed at
def square():
    street(sky=(.040, .050, .14), low=(.34, .18, .11), back=5.6, lamps=((-2.6, 3.2), (2.8, 3.4)), seed=5, lit=.45)


def square_cam(n): camera([(0, (-.15, -10.6, 2.05), (.0, .2, 1.50), 46), (n, (-.05, -10.0, 2.0), (.05, .2, 1.50), 46)], n, 4)


def s03(n):   # everybody comes to look at the red car
    square(); yaw = math.radians(8); place('car', convertible, (.05, .55, 0), yaw)
    m = who('max'); a, b, c, d = who('f1'), who('f2'), who('f3'), who('f4'); L = V((-.8, -3.2, 2.8))
    act(m, n, lambda f: stand(.42, -.52, 0, DOWN + .12, wide=.085, lean=-.09, head=(-.22, track([(18, .22), (40, -.55), (52, -.55), (74, .50)], f), 0), hands={'L': pt(.42, -.52, DOWN + .12, .02, .24, .98), 'R': pt(.42, -.52, DOWN + .12, .12, -.38 + .09 * math.sin(f * .45), 1.74)}, elbow={'L': 1, 'R': .9}), L, k=2.5)
    ya = math.radians(-31); wa = Walk([(-2.20, -.00), (-1.28, -.55)], [(-6, 0), (34, 1.07)], .34)
    act(a, n, lambda f: {**wa(f), 'lean': track([(30, .04), (44, .16)], f), 'hands': {k: (*pt(-1.28, -.55, ya, .30, q, 1.22), track([(30, 0), (42, 1)], f)) for k, q in (('L', -.02), ('R', .02))}, 'elbow': {'L': .5, 'R': .5}}, L, k=2.3)
    yb = math.radians(212); wb = Walk([(2.42, .35), (1.38, -.30)], [(0, 0), (42, 1.23)], .36)
    act(b, n, lambda f: {**wb(f), 'hands': {k: (*pt(1.38, -.30, yb, .40, q, 1.52), track([(38, 0), (50, 1)], f)) for k, q in (('L', .05), ('R', -.11))}, 'elbow': {'L': .9, 'R': .9}}, L, k=2.3)
    phone = box('phone', (.10, .025, .17), (0, 0, 0), mat('phm', C('101014'), .3, 0, 1, 0)); scr = box('screen', (.08, .004, .14), (0, .015, 0), glow('phg', (.6, .75, 1), 2.5)); scr.parent = phone
    follow(phone, lambda f: (V(b.log['hands'][f][0]) + V(b.log['hands'][f][1])) / 2 + V((0, 0, .02)), n, lambda f: yb - math.pi / 2)
    flash = lamp('flash', (1.15, -.45, 1.55), 0, (.85, .90, 1), .05)
    for f in range(0, n + 2): flash.data.energy = 160 if f in (60, 61, 74, 75) else 0; flash.data.keyframe_insert('energy', frame=f)
    act(c, n, lambda f: stand(-1.05, 1.55, 0, math.radians(-45), lean=.10, hands={'R': toward(-1.05, 1.55, math.radians(-45), -1, (-.3, .5, 1.0), 1.62)}), L, k=2.0)
    act(d, n, lambda f: stand(-.55, -.72, 0, math.radians(20), lean=.12 + .05 * math.sin(f * .2), head=(-.15, .0, 0), hands={'R': toward(-.55, -.72, math.radians(20), -1, (.2, -.2, 1.0), 1.14)}), L, k=2.3)
    key_light((-3.0, -4.0, 3.4), 260); fill_light((4.0, -3.0, 2.4), 110); lamp('carlight', (.4, -1.4, 2.4), 45, (1, .70, .40), .4)
    square_cam(n); finish(.4, .35)


def s04(n):   # the same square: the van will not go, and they laugh
    square(); yaw = math.radians(4); g = place('van', lambda: bread_van(sign=True), (.70, .60, 0), yaw); c, s = math.cos(yaw), math.sin(yaw)
    w = Walk([(-1.85, .04), (-1.85 + 3 * c, .04 + 3 * s)], [(-14, 0), (n + 14, .72)], .26, lift=.05, wide=.09)
    go = lambda f: w.dist(f) - w.dist(0); roll(g, go, n)
    puffs(lambda f: (1.70 + go(f), -.35, 2.30), n, range(-48, n, 3), 5, (.30, .30, .32), .14, (.0, -.1, .55))
    m = who('ben'); a, b = who('f1'), who('f2'); L = V((-.8, -3.2, 2.8))
    hl = lambda f: V((-1.25 + go(f) * c, .24 + go(f) * s, 1.12)); hr = lambda f: V((-1.25 + go(f) * c, -.18 + go(f) * s, 1.12))
    heave = lambda f: math.sin(f * .26)
    act(m, n, lambda f: {**w(f, .01, 0, 0), 'shift': .14, 'lean': .46 + .06 * heave(f), 'round': .20, 'hip': .12 - .02 * heave(f), 'twist': 0, 'swing': {}, 'head': (.05 + .08 * heave(f), -.55, 0), 'hands': {'L': (*hl(f), 1), 'R': (*hr(f), 1)}, 'elbow': {'L': .6, 'R': .6}}, L, k=2.6)
    near(m, 'L', hl, range(1, n + 1)); near(m, 'R', hr, range(1, n + 1))
    # two on the right: one points and leans back laughing, one is doubled over
    ha = lambda f: math.sin(f * 1.15); hb = lambda f: math.sin(f * 1.02 + 1.6)
    ya = math.radians(196); act(a, n, lambda f: stand(1.08, -1.40, 0, ya, wide=.09, lean=-.19 + .06 * ha(f), round=-.12 + .07 * ha(f), head=(-.46 + .13 * ha(f), -.30, .12), hands={'R': toward(1.08, -1.40, ya, -1, (-1.8 + go(f), .2, 1.25 + .06 * ha(f)), 1.66), 'L': pt(1.08, -1.40, ya, .16, .02, .92 + .02 * ha(f))}, elbow={'L': .9}), L, k=2.5)
    yb = math.radians(232); act(b, n, lambda f: stand(1.62, -.55, 0, yb, wide=.10, hip=.10 + .025 * hb(f), lean=.42 + .11 * hb(f), round=.36 + .08 * hb(f), head=(-.10 + .14 * hb(f), -.25, .20), hands={'R': toward(1.62, -.55, yb, -1, (-1.8 + go(f), .2, 1.1), 1.80), 'L': pt(1.62, -.55, yb, .22, .16, .80 + .03 * hb(f))}, elbow={'L': .8}), L, k=2.5)
    key_light((-3.0, -4.0, 3.4), 260); fill_light((4.0, -3.0, 2.4), 110)
    square_cam(n); finish(.4, .35)


def sale(n, s, sx, sy, syaw, L):
    """The old woman gives a coin, gets a loaf. The same little action for Ben in year 1 and for Max at the end."""
    o = who('old'); yo = math.radians(152)
    loaf_at = lambda f: V(track([(0, (.02, -.56, 1.42)), (38, (.02, -.56, 1.42)), (54, (.18, -.66, 1.38)), (72, (.48, -.86, 1.10))], f))
    coin_at = lambda f: V(track([(0, (.40, -.86, 1.20)), (10, (.40, -.86, 1.20)), (26, (-.08, -.72, 1.34)), (34, (-.08, -.72, 1.34)), (50, (-.66, -.60, 1.46))], f))
    act(s, n, lambda f: stand(sx, sy, .45, syaw, lean=.22, head=(track([(0, .10), (50, .22), (70, -.02)], f), 0, 0), hands={'L': (*(loaf_at(f) + V((-.15, .03, -.05))), track([(54, 1), (66, 0)], f)), 'R': (*(coin_at(f) + V((-.06, .02, 0))), track([(12, 0), (24, 1), (52, 1), (62, 0)], f))}), L, k=2.4)
    act(o, n, lambda f: stand(.62, -.92, 0, yo, lean=.08, round=.30, head=(-.14, -.22, 0), hands={'R': (*(coin_at(f) + V((.07, 0, 0)) if f <= 34 else loaf_at(f) + V((.15, -.03, -.06))), 1), 'L': pt(.62, -.92, yo, .26, .18, .82)}), L, k=2.4)
    cn = cane(); lh = hand(o, 'L'); follow(cn, lambda f: lh(f), n, lambda f: yo)
    put(loaf((0, 0, 0), 1.5), loaf_at, n, .15); put(coin(), coin_at, n)


# ------------------------------------------------------------------ 5: the first loaf
def s05(n):
    street(sky=(.006, .012, .045), low=(.030, .045, .11), back=6.0, lamps=((-3.4, 3.4),), seed=12, lit=.06); stars(120)
    place('van', lambda: bread_van(hatch=True, inside=1.0, sign=True), (.15, .55, 0), math.radians(2))
    coins((-.82, -.52, 1.335), (2, 1))
    sale(n, who('ben'), -.38, -.08, math.radians(-35), V((-.3, -.7, 2.3)))
    key_light((-2.6, -3.4, 2.6), 55, (1, .70, .42)); fill_light((3.6, -2.4, 2.2), 70); lamp('spill', (-.5, -1.1, 2.0), 30, (1, .66, .30), .3)
    camera([(0, (-.30, -7.2, 1.80), (-.20, -.2, 1.40), 56), (n, (-.24, -6.6, 1.76), (-.16, -.2, 1.40), 56)], n, 3.2); finish(.45, .40)


# ------------------------------------------------------------------ 6: the car costs
def s06(n):
    street(sky=(.012, .020, .060), low=(.10, .09, .14), back=6.0, lamps=((-2.9, 3.0), (3.4, 3.4)), seed=44, lit=.2)
    yaw = math.radians(188); place('car', lambda: convertible(hood_open=True, lights=False), (.95, .75, 0), yaw)
    puffs(lambda f: (-.40, .60, 1.05), n, range(-45, n, 3), 9, (.30, .30, .33), .11, (-.10, -.05, .62))
    m = who('max'); x, y, ym = -.55, -.75, DOWN + .10; L = V((-1.6, -3.0, 2.8))
    act(m, n, lambda f: stand(x, y, 0, ym, lean=track([(8, .02), (44, .16)], f), round=track([(20, .10), (50, .36)], f), head=(track([(0, -.05), (10, -.05), (32, .55)], f), track([(0, .8), (10, .8), (30, 0), (52, 0), (60, .35), (66, -.35), (72, 0)], f), .06), hands={'L': pt(x, y, ym, .36, .20, 1.14), 'R': pt(x, y, ym, .36, -.20, 1.14)}, elbow={'L': .5, 'R': .5}), L, k=2.5)
    paper = mat('bill', C('e6e0cf'), .8, .04, 9, .05); ink = mat('billink', C('303238'), .9, 0, 1, 0); red = mat('billred', C('c0261c'), .9, 0, 1, 0)
    top = (V(m.log['hands'][20][0]) + V(m.log['hands'][20][1])) / 2; h = top.z
    def sheet():   # built hanging from the origin, then unrolled from there
        box('sheet', (.46, .008, h + .05), (0, 0, -(h - .05) / 2), paper, bevel=0); box('tail', (.46, .34, .008), (0, -.17, -h + .006), paper, bevel=0)
        text('REPAIRS', .095, (0, -.01, -.13), ink)
        for i in range(8): box('line', (.34 - .06 * (i % 3), .004, .014), (-.02 * (i % 2), -.006, -.36 - i * .075), ink, bevel=0)
        box('total', (.40, .004, .012), (0, -.008, -h + .36), red, bevel=0); text('$2,900', .12, (0, -.01, -h + .22), red)
        text('$2,900', .11, (0, -.01, -.25), red)
    g = place('billpaper', sheet, (top.x, top.y - .05, h), 0)
    for f in range(0, n + 2): g.scale = (1, 1, .06 + .94 * ease((f - 10) / 24)); g.keyframe_insert('scale', frame=f)
    key_light((-2.8, -3.6, 2.8), 130); fill_light((3.8, -2.4, 2.2), 100)
    camera([(0, (-.55, -6.6, 1.55), (-.10, -.3, 1.12), 56), (n, (-.55, -6.1, 1.52), (-.14, -.3, 1.12), 56)], n, 3.5); finish(.3, .30)


# ------------------------------------------------------------------ 7: four years on
def s07t(n):
    half(); street(sky=(.010, .016, .045), low=(.070, .085, .13), back=5.5, lamps=((3.4, 3.2),), seed=61, wet=True, lit=.1); rain(n)
    place('car', lambda: convertible(old=True, hood_open=True, lights=False), (.55, .55, 0), math.radians(190))
    puffs(lambda f: (-.75, .42, 1.0), n, range(-45, n, 4), 4, (.22, .23, .26), .11, (-.08, -.05, .50))
    m = who('max'); x, y, ym = -1.05, -.55, DOWN + .15
    act(m, n, lambda f: stand(x, y, 0, ym, wide=.075, lean=track([(10, .06), (50, .24)], f), round=track([(10, .20), (50, .46)], f), head=(track([(0, .15), (40, .58)], f), track([(44, 0), (54, .45), (64, -.45), (74, .2), (84, 0)], f), 0), hands={'L': pt(x, y, ym, .08, .20, .80), 'R': pt(x, y, ym, .08, -.20, .80)}), V((-1.8, -2.6, 2.4)), k=2.2, cool=.9)
    key_light((-2.4, -3.2, 2.6), 80, (.80, .82, 1)); fill_light((3.4, -2.0, 2.0), 110)
    camera([(0, (-.1, -7.0, 1.45), (-.15, 0, .98), 62), (n, (-.1, -6.8, 1.45), (-.15, 0, .98), 62)], n, 5); finish(.3, .25)


def s07b(n):   # the queue moves: bread out, money in
    half(); street(sky=(.030, .040, .11), low=(.30, .17, .12), back=5.5, lamps=((-3.2, 3.2), (3.8, 3.4)), seed=17, lit=.45)
    place('van', lambda: bread_van(hatch=True, inside=1.2, sign=True), (-.75, .65, 0), math.radians(2))
    coins((-2.05, -.40, 1.335), (7, 9, 6), .095)
    m = who('ben'); ya = math.radians(176); L = V((-.8, -2.4, 2.4))
    give = lambda f: V(track([(0, (-.86, -.46, 1.62)), (10, (-.86, -.46, 1.62)), (28, (-.50, -.86, 1.30))], f))
    act(m, n, lambda f: stand(-1.25, .05, .45, math.radians(-35), lean=.24, head=(.05, .0, 0), hands={'L': (*give(f), track([(30, 1), (44, 0)], f)), 'R': pt(-1.25, .05, math.radians(-35), .22, -.22, 1.42)}), V((-1.0, -.6, 2.3)), k=2.4)
    for k, x, y, lean, to in (('f3', -.20, -1.00, .04, (-2.2, -1.55)), ('f1', .52, -.98, .02, (-.20, -1.0)), ('old', 1.18, -.94, .08, (.52, -.98)), ('f2', 1.88, -.90, .00, (1.18, -.94)), ('f4', 2.45, -1.00, .02, (1.88, -.92))):
        p = who(k); t0 = 30 if k == 'f3' else 40; dist = math.hypot(to[0] - x, to[1] - y); w = Walk([(x, y), to], [(-14, 0), (t0, 0), (n + 14, dist * (1.25 if k == 'f3' else 1))], .26 if k == 'f4' else .34)
        def pose(f, p=p, k=k, w=w, x=x, y=y, lean=lean, t0=t0):
            P = w(f); P['lean'] = lean + P['lean']; P['head'] = (0, -.35 if k in ('f1', 'f4') else -.05, 0)
            if f < t0: P['yaw'] = ya; P['feet'] = stand(x, y, 0, ya)['feet']
            if k == 'f3': P['hands'] = {'R': (*(give(f) + V((.10, -.02, -.07))), 1)} if f <= 34 else {'R': (*pt(P['pos'][0], P['pos'][1], P['yaw'], .24, -.12, 1.10), 1)}
            return P
        act(p, n, pose, L, k=2.2)
    follow(loaf((0, 0, 0), 1.35), lambda f: give(f) if f <= 30 else V(CAST['f3'].log['hands'][f][1]) + V((-.04, -.05, .06)), n)
    key_light((-2.4, -3.6, 2.8), 130); fill_light((3.8, -2.2, 2.0), 80)
    camera([(0, (.20, -7.6, 1.65), (.05, -.1, 1.20), 58), (n, (.20, -7.4, 1.65), (.05, -.1, 1.20), 58)], n, 4.5); finish(.4, .35)


# ------------------------------------------------------------------ 8: his own shop
def s08(n):
    street(sky=(.040, .060, .17), low=(.40, .24, .15), back=8.5, lamps=((-4.2, 1.6),), seed=29, lit=.3)
    bakery(-.25, 1.9)
    m = who('ben'); x, y, ym = .10, -.35, DOWN + .05; L = V((-1.6, -3.0, 2.8))
    act(m, n, lambda f: stand(x, y, 0, ym, wide=.095, lean=-.06, head=(track([(8, -.05), (26, -.55), (46, -.55), (64, -.10), (74, .14), (82, -.05)], f), track([(8, 0), (26, .35), (46, .35), (64, -.35)], f), 0), hands={'L': pt(x, y, ym, .02, .24, .98), 'R': pt(x, y, ym, .02, -.24, .98)}, elbow={'L': 1, 'R': 1}), L, k=2.6)
    o = who('old'); w = Walk([(-2.45, -1.05), (-1.25, -.62)], [(-14, 0), (10, 0), (72, 1.27)], .24, lift=.04)
    act(o, n, lambda f: {**w(f), 'round': .28, 'head': (-.16, -.2, 0), 'hands': {'L': (*pt(w(f)['pos'][0], w(f)['pos'][1], w(f)['yaw'], .24, .22, .82), 1), 'R': (*pt(w(f)['pos'][0], w(f)['pos'][1], w(f)['yaw'], .22, -.10, 1.02), 1)}}, L, k=2.3)
    follow(loaf((0, 0, 0), 1.3), lambda f: V(o.log['hands'][f][1]) + V((0, -.05, .06)), n)
    cn = cane(); lh = hand(o, 'L'); follow(cn, lambda f: lh(f), n, lambda f: w(f)['yaw'])
    key_light((-3.4, -4.2, 3.4), 190); fill_light((3.6, -3.2, 2.4), 90)
    camera([(0, (.10, -9.6, 1.75), (.15, .6, 2.05), 46), (n, (.10, -8.8, 1.72), (.15, .6, 2.02), 46)], n, 4); finish(.45, .35)


# ------------------------------------------------------------------ 9: scrap
def s09(n):
    scrapyard(); yaw = math.radians(194); place('car', lambda: convertible(old=True, hood_open=True, wheels=False, lights=False), (.55, 1.0, -.16), yaw)
    lathe('loose', [(.16, -.09), (.30, -.09), (.34, 0), (.30, .09), (.16, .09), (.16, -.09)], mat('lt', (.006, .006, .007), .75, .05, 8, .3), (1.55, -.55, .10), 28)
    m = who('max'); x, y, ym = -.95, -.55, math.radians(-55); L = V((-2.4, -2.6, 2.8))
    up = lambda f: track([(26, 1), (46, 0)], f)
    act(m, n, lambda f: stand(x, y, 0, ym, wide=.085, lean=track([(26, .06), (52, .18)], f), round=track([(26, .20), (52, .42)], f), head=(track([(26, .22), (52, .55)], f), track([(0, -.35), (26, -.35), (52, 0), (58, .3), (64, -.3), (70, 0)], f), 0), hands={'L': (x - .10, y + .10, 1.66, up(f)), 'R': (x + .12, y - .02, 1.66, up(f))}, elbow={'L': 1, 'R': 1}), L, k=2.4, cool=.9)
    key_light((-3.0, -3.4, 3.2), 190, (.95, .86, .76)); fill_light((3.8, -2.2, 2.2), 140)
    camera([(0, (.15, -9.4, 2.5), (.22, .4, 1.0), 48), (n, (.15, -8.8, 2.4), (.22, .4, 1.0), 48)], n, 4); finish(.25, .20)


# ------------------------------------------------------------------ 10 and 11: the window, the keys
def s10(n):   # outside in the cold, looking in
    street(sky=(.004, .008, .030), low=(.025, .035, .085), back=8.5, lamps=((-4.6, 1.2),), seed=29, lit=.08); stars(100)
    bakery(.55, 1.6)
    b = who('ben'); c = who('f1')
    at = lambda f: V(track([(0, (-.40, 2.08, 1.22)), (40, (-.40, 2.08, 1.22)), (66, (-.06, 2.02, 1.24))], f))
    act(b, n, lambda f: stand(-.95, 2.55, 0, math.radians(-20), lean=.12, hands={'L': (*(at(f) + V((-.10, 0, -.04))), track([(70, 1), (84, 0)], f))}, head=(.06, 0, 0)), V((.0, 2.2, 2.5)), k=2.0)
    act(c, n, lambda f: stand(.25, 1.86, 0, math.radians(178), lean=.06, hands={'R': (*(at(f) + V((.10, 0, -.06))), track([(40, 0), (62, 1)], f))}, head=(.05, 0, 0)), V((.0, 2.2, 2.5)), k=2.0)
    put(loaf((0, 0, 0), 1.4), at, n)
    m = who('max'); x, y, ym = -.95, -.20, math.radians(24); w = Walk([(-2.05, -.69), (x, y)], [(-14, 0), (42, 1.20)], .30, lift=.04)
    def pose(f):
        P = w(f); P['lean'] = track([(34, .06), (56, .16)], f); P['round'] = .50; P['head'] = (track([(40, .30), (58, .06), (74, .40)], f), .15, 0)
        P['hands'] = {k: (*pt(P['pos'][0], P['pos'][1], P['yaw'], fw, q, z), 1) for k, fw, q, z in (('L', .16, -.07, 1.14), ('R', .18, .07, 1.08))}; P['elbow'] = {'L': .2, 'R': .2}; return P
    act(m, n, pose, V((.2, 1.4, 1.9)), k=2.8, cool=1.1)
    fill_light((3.4, -2.4, 2.2), 55); lamp('maxface', (-2.4, -1.5, 2.1), 30, (.62, .72, 1), .6); lamp('wspill', (-.4, 1.0, 1.9), 60, (1, .64, .28), .8)
    camera([(0, (-.30, -6.0, 1.75), (.08, 1.0, 1.50), 46), (n, (-.20, -5.4, 1.70), (.10, 1.3, 1.50), 46)], n, 2.4); finish(.45, .35)


def key_scene(n, t0, cam):
    """One action over three camera set-ups; T = time in the whole action, f = frame of this shot."""
    street(sky=(.010, .018, .055), low=(.10, .09, .15), back=8.5, lamps=((-4.0, 1.4),), seed=29, lit=.12)
    bakery(.2, 3.9); place('van', lambda: bread_van(sign=False), (1.45, 1.75, 0), 0)   # no side sign: Max would stand across the word
    b = who('ben'); m = who('max'); K = V((-.02, -.22, 1.40)); L = V((-.6, -2.4, 2.4))
    yb = math.radians(-20); D = .6; bx = -.54
    w = Walk([(bx - D * math.cos(yb), .02 - D * math.sin(yb)), (bx, .02)], [(-6, 0), (36, D), (270, D)], .36, wide=.06, lift=.06)
    def ben_hand(T):   # walks in with the key up, holds it out, lets go, then shows the van
        P = w(T); x, y = P['pos'][0], P['pos'][1]; carry = V(pt(x, y, yb, .45, .10, 1.30)); hold = K + V((-.03, 0, .02)); away = V((-.34, -.14, 1.36)); down = tuple(V(pt(bx, .02, yb, .02, .20, .80)))
        return V(tuple(carry.lerp(hold, track([(34, 0), (54, 1)], T)))) if T <= 112 else V(track([(112, tuple(hold)), (128, tuple(away)), (152, down)], T))
    mpalm = K + V((.04, -.02, -.26))
    max_hand = lambda T: V(track([(96, tuple(mpalm)), (142, tuple(mpalm)), (166, (.30, -.30, 1.22))], T))
    act(b, n, lambda f: (lambda P, T: {**P, 'lean': P['lean'] + track([(34, 0), (56, .07), (118, .07), (132, .0)], T), 'head': (track([(30, -.02), (100, .08), (140, -.05)], T), track([(150, -.1), (176, .5), (196, -.1)], T), 0), 'hands': {'L': (*ben_hand(T), 1)}, 'elbow': {'L': .25}})(w(f + t0, .015, .04, .35), f + t0), L, k=2.5)
    ym = math.radians(200)
    act(m, n, lambda f: (lambda T: stand(.54, -.06, 0, ym, twist=track([(176, 0), (198, -.5)], T), lean=track([(44, .04), (100, .07), (150, -.02)], T), round=track([(40, .32), (66, .16), (170, .08)], T), head=(track([(34, .40), (54, .06), (96, .22), (166, .30), (184, -.04)], T), track([(30, .25), (52, .05), (178, .05), (196, -1.1)], T), 0), hands={'R': (*max_hand(T), track([(90, 0), (106, 1)], T)), 'L': pt(.54, -.06, ym, .06, .20, .80)}))(f + t0), L, k=2.5)
    bh = hand(b, 'L'); mh = hand(m, 'R'); ring = lambda f: bh(f) + V((.03, -.03, -.07))   # the fist holds the top of the ring
    def key_at(f):   # in Ben's hand, then it drops into Max's and stays there
        T = f + t0; k = ease((T - 114) / 5); sway = V((.012 * math.sin(T * .22) * (54 < T < 100), 0, 0))
        return (ring(f) + sway).lerp(mh(f) + V((-.02, -.035, -.07)), k)
    put(keys(2.6), key_at, n)
    key_light((-2.4, -3.4, 2.6), 110); fill_light((3.4, -2.4, 2.2), 70); lamp('keyglint', (-.1, -.9, 1.7), 30, (1, .78, .45), .1)
    cam(n); finish(.45, .35)


def s11(n):   # Ben comes with the key and holds it out
    key_scene(n, 0, lambda n: camera([(0, (.0, -5.7, 1.50), (.0, -.1, 1.26), 62), (n, (.0, -4.9, 1.46), (.0, -.1, 1.28), 62)], n, 2.8))


def s11b(n):   # close: the key drops into Max's hand
    key_scene(n, 90, lambda n: camera([(0, (.02, -2.75, 1.34), (.01, -.22, 1.18), 62), (n, (.02, -2.5, 1.32), (.01, -.22, 1.17), 62)], n, 2.2))


def s11c(n):   # it is his now; Ben shows him the van
    key_scene(n, 144, lambda n: camera([(0, (.05, -4.9, 1.46), (.04, -.1, 1.28), 62), (n, (.10, -5.3, 1.48), (.10, -.1, 1.28), 62)], n, 2.8))


# ------------------------------------------------------------------ 12: the next first loaf
def s12(n):
    street(sky=(.060, .110, .28), low=(.75, .40, .20), back=9.0, lamps=((-4.6, 2.0),), seed=29, lit=.2)
    bakery(-3.0, 3.0, sign='')
    place('van', lambda: bread_van(hatch=True, inside=.8, sign=True), (.15, .55, 0), math.radians(2))
    sale(n, who('max'), -.38, -.08, math.radians(-35), V((-.3, -.9, 2.4)))
    b = who('ben'); ya = math.radians(28); clap = lambda f: .02 + .09 * abs(math.sin(f * .42)) if f > 66 else .06
    act(b, n, lambda f: stand(-1.42, -1.15, 0, ya, lean=-.03, head=(track([(60, -.08), (72, .12), (82, -.08)], f), .1, 0), hands={'L': pt(-1.42, -1.15, ya, .24, clap(f), 1.20), 'R': pt(-1.42, -1.15, ya, .24, -clap(f), 1.20)}, elbow={'L': .8, 'R': .8}), V((-.6, -2.0, 2.6)), k=2.4)
    key_light((-2.8, -3.6, 2.8), 130, (1, .76, .50)); fill_light((3.6, -2.4, 2.2), 70); lamp('sun', (4.0, 2.0, 3.0), 250, (1, .60, .30), .6)
    camera([(0, (-.40, -7.2, 1.85), (-.30, -.2, 1.55), 46), (n, (-.45, -7.8, 1.90), (-.35, -.2, 1.62), 46)], n, 3.5); finish(.45, .35)
