"""TWO BROTHERS. The same envelope of money: one buys a red car to be seen in, one an old bread van that works.
Moving so far: shots 1, 2, 4 and 11 a-c (the test clip). The others still hold one pose.
World: the camera looks towards +Y, so yaw DOWN = facing the camera. Vehicles point to +X unless turned."""
from porchlight import act, H, hand, UP, DOWN
from town import *

LEN = [('s01', 135), ('s02t', 75), ('s02b', 75), ('s03', 90), ('s04', 90), ('s05', 90), ('s06', 75), ('s07t', 90), ('s07b', 90), ('s08', 90), ('s09', 75), ('s10', 90), ('s11', 90), ('s11b', 54), ('s11c', 66), ('s12', 105)]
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
    act(m, n, lambda f: stand(.42, -.52, 0, DOWN + .12, wide=.085, lean=-.09, head=(-.22, .22, 0), hands={'L': pt(.42, -.52, DOWN + .12, .14, -.07, 1.14), 'R': pt(.42, -.52, DOWN + .12, .17, .07, 1.20)}, elbow={'L': .8, 'R': .8}), L, k=2.5)
    ya = math.radians(-32); act(a, n, lambda f: stand(-1.28, -.55, 0, ya, lean=.14, head=(.10, .0, 0), hands={'L': pt(-1.28, -.55, ya, .30, -.02, 1.22), 'R': pt(-1.28, -.55, ya, .30, .02, 1.22)}, elbow={'L': .5, 'R': .5}), L, k=2.3)
    yb = math.radians(212); act(b, n, lambda f: stand(1.38, -.30, 0, yb, lean=-.02, head=(.06, .0, 0), hands={'L': pt(1.38, -.30, yb, .40, .05, 1.52), 'R': pt(1.38, -.30, yb, .40, -.11, 1.52)}, elbow={'L': .9, 'R': .9}), L, k=2.3)
    phone = box('phone', (.10, .025, .17), (0, 0, 0), mat('phm', C('101014'), .3, 0, 1, 0)); scr = box('screen', (.08, .004, .14), (0, .015, 0), glow('phg', (.6, .75, 1), 2.5)); scr.parent = phone
    follow(phone, lambda f: (V(b.log['hands'][f][0]) + V(b.log['hands'][f][1])) / 2 + V((0, 0, .02)), n, lambda f: yb - math.pi / 2)
    yc = math.radians(58); act(c, n, lambda f: stand(-1.05, 1.55, 0, math.radians(-45), lean=.10, hands={'R': toward(-1.05, 1.55, math.radians(-45), -1, (-.3, .5, 1.0), 1.62)}), L, k=2.0)
    act(d, n, lambda f: stand(-.55, -.72, 0, math.radians(20), lean=.12, head=(-.15, .0, 0), hands={'R': toward(-.55, -.72, math.radians(20), -1, (.2, -.2, 1.0), 1.14)}), L, k=2.3)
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
    ya = math.radians(196); act(a, n, lambda f: stand(1.30, -1.40, 0, ya, wide=.09, lean=-.19 + .06 * ha(f), round=-.12 + .07 * ha(f), head=(-.46 + .13 * ha(f), -.30, .12), hands={'R': toward(1.30, -1.40, ya, -1, (-1.8 + go(f), .2, 1.25 + .06 * ha(f)), 1.66), 'L': pt(1.30, -1.40, ya, .16, .02, .92 + .02 * ha(f))}, elbow={'L': .9}), L, k=2.5)
    yb = math.radians(232); act(b, n, lambda f: stand(1.92, -.55, 0, yb, wide=.10, hip=.10 + .025 * hb(f), lean=.42 + .11 * hb(f), round=.36 + .08 * hb(f), head=(-.10 + .14 * hb(f), -.25, .20), hands={'R': toward(1.92, -.55, yb, -1, (-1.8 + go(f), .2, 1.1), 1.80), 'L': pt(1.92, -.55, yb, .22, .16, .80 + .03 * hb(f))}, elbow={'L': .8}), L, k=2.5)
    key_light((-3.0, -4.0, 3.4), 260); fill_light((4.0, -3.0, 2.4), 110)
    square_cam(n); finish(.4, .35)


# ------------------------------------------------------------------ 5: the first loaf
def s05(n):
    street(sky=(.006, .012, .045), low=(.030, .045, .11), back=6.0, lamps=((-3.4, 3.4),), seed=12, lit=.06); stars(120)
    place('van', lambda: bread_van(hatch=True, inside=1.0, sign=True), (.15, .55, 0), math.radians(2))
    m = who('ben'); o = who('old'); E = V((.14, -.62, 1.42))
    act(m, n, lambda f: stand(-.38, -.08, .45, math.radians(-35), lean=.24, head=(.14, .0, 0), hands={'L': (*(E + V((-.14, .03, -.05))), 1), 'R': pt(-.38, -.08, math.radians(-35), .22, -.20, 1.42)}), V((-.3, -.7, 2.3)), k=2.4)
    yo = math.radians(152); act(o, n, lambda f: stand(.58, -.90, 0, yo, lean=.08, round=.30, head=(-.12, -.25, 0), hands={'R': (*(E + V((.15, -.02, -.06))), 1), 'L': pt(.58, -.90, yo, .26, .18, .82)}), V((-.3, -.7, 2.3)), k=2.4)
    cn = cane(); lh = hand(o, 'L'); follow(cn, lambda f: lh(f), n, lambda f: yo)
    lf = loaf((0, 0, 0), 1.5); put(lf, tuple(E), n, .15)
    key_light((-2.6, -3.4, 2.6), 55, (1, .70, .42)); fill_light((3.6, -2.4, 2.2), 70); lamp('spill', (-.5, -1.1, 2.0), 30, (1, .66, .30), .3)
    camera([(0, (-.30, -6.9, 1.80), (-.20, -.2, 1.42), 56), (n, (-.22, -6.4, 1.76), (-.14, -.2, 1.42), 56)], n, 3.2); finish(.45, .40)


# ------------------------------------------------------------------ 6: the car costs
def s06(n):
    street(sky=(.012, .020, .060), low=(.10, .09, .14), back=6.0, lamps=((-2.9, 3.0), (3.4, 3.4)), seed=44, lit=.2)
    yaw = math.radians(188); place('car', lambda: convertible(hood_open=True, lights=False), (.95, .75, 0), yaw)
    smoke((-.40, .60, 1.05), 60, 9, (.30, .30, .33), .06, (-.10, -.05, .62))
    m = who('max'); x, y, ym = -.55, -.75, DOWN + .10; L = V((-1.6, -3.0, 2.8))
    act(m, n, lambda f: stand(x, y, 0, ym, lean=.14, round=.34, head=(.55, .0, .06), hands={'L': pt(x, y, ym, .36, .20, 1.14), 'R': pt(x, y, ym, .36, -.20, 1.14)}, elbow={'L': .5, 'R': .5}), L, k=2.5)
    paper = mat('bill', C('e6e0cf'), .8, .04, 9, .05); ink = mat('billink', C('303238'), .9, 0, 1, 0); red = mat('billred', C('c0261c'), .9, 0, 1, 0)
    top = (V(m.log['hands'][1][0]) + V(m.log['hands'][1][1])) / 2
    box('sheet', (.36, .008, top.z + .05), (top.x, top.y - .05, (top.z + .05) / 2), paper, bevel=0); box('tail', (.36, .34, .008), (top.x, top.y - .22, .006), paper, bevel=0)
    text('REPAIRS', .075, (top.x, top.y - .06, top.z - .12), ink)
    for i in range(10): box('line', (.26 - .05 * (i % 3), .004, .014), (top.x - .02 * (i % 2), top.y - .056, top.z - .21 - i * .075), ink, bevel=0)
    box('total', (.28, .004, .06), (top.x, top.y - .058, .17), red, bevel=0); text('$2,900', .085, (top.x, top.y - .06, top.z - .02), red)
    key_light((-2.8, -3.6, 2.8), 130); fill_light((3.8, -2.4, 2.2), 100)
    camera([(0, (-.55, -6.6, 1.55), (-.10, -.3, 1.12), 56), (n, (-.55, -6.1, 1.52), (-.14, -.3, 1.12), 56)], n, 3.5); finish(.3, .30)


# ------------------------------------------------------------------ 7: four years on
def s07t(n):
    half(); street(sky=(.010, .016, .045), low=(.070, .085, .13), back=5.5, lamps=((3.4, 3.2),), seed=61, wet=True, lit=.1); rain(n)
    place('car', lambda: convertible(old=True, hood_open=True, lights=False), (.55, .55, 0), math.radians(190))
    smoke((-.75, .42, 1.0), 40, 4, (.22, .23, .26), .08, (-.08, -.05, .50))
    m = who('max'); x, y, ym = -1.05, -.55, DOWN + .15
    act(m, n, lambda f: stand(x, y, 0, ym, wide=.075, lean=.20, round=.42, head=(.55, -.1, 0), hands={'L': pt(x, y, ym, .08, .20, .80), 'R': pt(x, y, ym, .08, -.20, .80)}), V((-1.8, -2.6, 2.4)), k=2.2, cool=.9)
    key_light((-2.4, -3.2, 2.6), 80, (.80, .82, 1)); fill_light((3.4, -2.0, 2.0), 110)
    camera([(0, (-.1, -7.0, 1.45), (-.15, 0, .98), 62), (n, (-.1, -6.8, 1.45), (-.15, 0, .98), 62)], n, 5); finish(.3, .25)


def s07b(n):
    half(); street(sky=(.030, .040, .11), low=(.30, .17, .12), back=5.5, lamps=((-3.2, 3.2), (3.8, 3.4)), seed=17, lit=.45)
    place('van', lambda: bread_van(hatch=True, inside=1.2, sign=True), (-.75, .65, 0), math.radians(2))
    m = who('ben'); act(m, n, lambda f: stand(-1.25, .05, .45, math.radians(-35), lean=.24, head=(.05, .0, 0), hands={'L': pt(-1.25, .05, math.radians(-35), .46, .0, 1.62), 'R': pt(-1.25, .05, math.radians(-35), .22, -.22, 1.42)}), V((-1.0, -.6, 2.3)), k=2.4)
    L = V((-.8, -2.4, 2.4))
    for k, x, y, lean in (('f3', -.20, -1.00, .04), ('f1', .52, -.98, .02), ('old', 1.18, -.94, .08), ('f2', 1.88, -.90, .00), ('f4', 2.45, -1.00, .02)):
        p = who(k); ya = math.radians(176)
        act(p, n, lambda f, x=x, y=y, ya=ya, lean=lean, h=p.h, k=k: stand(x, y, 0, ya, lean=lean, head=(0, -.35 if k in ('f1', 'f4') else -.05, 0), hands={'R': pt(x, y, ya, .26, -.10, .66 * h)} if k in ('f3', 'f2') else {}), L, k=2.2)
    lf = loaf((0, 0, 0), 1.35); follow(lf, lambda f: V(CAST['f3'].log['hands'][f][1]) + V((-.04, -.05, .06)), n)
    lf2 = loaf((0, 0, 0), 1.35); follow(lf2, lambda f: V(m.log['hands'][f][0]) + V((0, -.03, .07)), n)
    key_light((-2.4, -3.6, 2.8), 130); fill_light((3.8, -2.2, 2.0), 80)
    camera([(0, (.45, -7.6, 1.65), (.30, -.1, 1.20), 58), (n, (.45, -7.4, 1.65), (.30, -.1, 1.20), 58)], n, 4.5); finish(.4, .35)


# ------------------------------------------------------------------ 8: his own shop
def s08(n):
    street(sky=(.040, .060, .17), low=(.40, .24, .15), back=8.5, lamps=((-4.2, 1.6),), seed=29, lit=.3)
    bakery(-.25, 1.9)
    place('van', lambda: bread_van(sign=True), (2.55, .35, 0), math.radians(112))
    m = who('ben'); x, y, ym = .10, -.35, DOWN + .05; L = V((-1.6, -3.0, 2.8))
    act(m, n, lambda f: stand(x, y, 0, ym, wide=.095, lean=-.06, head=(-.26, .0, 0), hands={'L': pt(x, y, ym, .02, .24, .98), 'R': pt(x, y, ym, .02, -.24, .98)}, elbow={'L': 1, 'R': 1}), L, k=2.6)
    o = who('old'); yo = math.radians(130); act(o, n, lambda f: stand(-1.55, -.55, 0, yo, round=.28, head=(-.18, -.3, 0), hands={'L': pt(-1.55, -.55, yo, .24, .2, .82), 'R': pt(-1.55, -.55, yo, .20, -.10, 1.02)}), L, k=2.3)
    lf = loaf((0, 0, 0), 1.3); follow(lf, lambda f: V(o.log['hands'][f][1]) + V((0, -.05, .06)), n)
    cn = cane(); lh = hand(o, 'L'); follow(cn, lambda f: lh(f), n, lambda f: yo)
    key_light((-3.4, -4.2, 3.4), 190); fill_light((3.6, -3.2, 2.4), 90)
    camera([(0, (.10, -9.6, 1.75), (.15, .6, 2.05), 46), (n, (.10, -8.8, 1.72), (.15, .6, 2.02), 46)], n, 4); finish(.45, .35)


# ------------------------------------------------------------------ 9: scrap
def s09(n):
    scrapyard(); yaw = math.radians(194); place('car', lambda: convertible(old=True, hood_open=True, wheels=False, lights=False), (.55, 1.0, -.16), yaw)
    lathe('loose', [(.16, -.09), (.30, -.09), (.34, 0), (.30, .09), (.16, .09), (.16, -.09)], mat('lt', (.006, .006, .007), .75, .05, 8, .3), (1.55, -.55, .10), 28)
    m = who('max'); x, y, ym = -.95, -.55, math.radians(-55); L = V((-2.4, -2.6, 2.8))
    act(m, n, lambda f: stand(x, y, 0, ym, wide=.085, lean=.06, round=.24, head=(.30, -.35, 0), hands={'L': (V((x - .10, y, 1.66)).x, y + .10, 1.66, 1), 'R': (x + .12, y - .02, 1.66, 1)}, elbow={'L': 1, 'R': 1}), L, k=2.4, cool=.9)
    key_light((-3.0, -3.4, 3.2), 190, (.95, .86, .76)); fill_light((3.8, -2.2, 2.2), 140)
    camera([(0, (-.15, -6.9, 2.05), (.0, .2, .92), 52), (n, (-.10, -6.4, 1.98), (.0, .2, .92), 52)], n, 4); finish(.25, .20)


# ------------------------------------------------------------------ 10 and 11: the window, the keys
def s10(n):   # outside in the cold, looking in
    street(sky=(.004, .008, .030), low=(.025, .035, .085), back=8.5, lamps=((-4.6, 1.2),), seed=29, lit=.08); stars(100)
    bakery(.55, 1.6)
    b = who('ben'); c = who('f1')
    act(b, n, lambda f: stand(-.95, 2.55, 0, math.radians(-20), lean=.12, hands={'L': (-.42, 2.10, 1.22, 1)}, head=(.06, 0, 0)), V((.0, 2.2, 2.5)), k=2.0)
    act(c, n, lambda f: stand(.25, 1.86, 0, math.radians(178), lean=.06, hands={'R': (-.28, 2.08, 1.18, 1)}, head=(.05, 0, 0)), V((.0, 2.2, 2.5)), k=2.0)
    lf = loaf((0, 0, 0), 1.4); put(lf, (-.34, 2.08, 1.24), n)
    m = who('max'); x, y, ym = -.95, -.20, math.radians(24)
    act(m, n, lambda f: stand(x, y, 0, ym, lean=.16, round=.50, head=(.30, .15, 0), hands={'L': pt(x, y, ym, .16, -.07, 1.14), 'R': pt(x, y, ym, .18, .07, 1.08)}, elbow={'L': .2, 'R': .2}), V((.2, 1.4, 1.9)), k=2.8, cool=1.1)
    fill_light((3.4, -2.4, 2.2), 28); lamp('wspill', (-.4, 1.0, 1.9), 60, (1, .64, .28), .8)
    camera([(0, (-.85, -5.2, 1.75), (-.30, 1.2, 1.45), 46), (n, (-.75, -4.5, 1.70), (-.30, 1.3, 1.45), 46)], n, 2.4); finish(.45, .35)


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
    bakery(-3.0, 3.0)
    place('van', lambda: bread_van(hatch=True, inside=.8, sign=True), (.15, .55, 0), math.radians(2))
    m = who('max'); o = who('old'); b = who('ben'); E = V((.14, -.62, 1.42))
    act(m, n, lambda f: stand(-.38, -.08, .45, math.radians(-35), lean=.22, head=(-.02, .0, 0), hands={'L': (*(E + V((-.14, .03, -.05))), 1), 'R': pt(-.38, -.08, math.radians(-35), .22, -.20, 1.42)}), V((-.3, -.9, 2.4)), k=2.4)
    yo = math.radians(152); act(o, n, lambda f: stand(.58, -.90, 0, yo, lean=.08, round=.30, head=(-.16, -.2, 0), hands={'R': (*(E + V((.15, -.02, -.06))), 1), 'L': pt(.58, -.90, yo, .26, .18, .82)}), V((-.3, -.9, 2.4)), k=2.4)
    cn = cane(); lh = hand(o, 'L'); follow(cn, lambda f: lh(f), n, lambda f: yo)
    act(b, n, lambda f: stand(-1.42, -1.15, 0, math.radians(28), lean=-.03, head=(-.08, .1, 0), hands={'L': pt(-1.42, -1.15, math.radians(28), .15, -.06, 1.18), 'R': pt(-1.42, -1.15, math.radians(28), .18, .06, 1.12)}, elbow={'L': .8, 'R': .8}), V((-.6, -2.0, 2.6)), k=2.4)
    lf = loaf((0, 0, 0), 1.5); put(lf, tuple(E), n, .15)
    key_light((-2.8, -3.6, 2.8), 130, (1, .76, .50)); fill_light((3.6, -2.4, 2.2), 70); lamp('sun', (4.0, 2.0, 3.0), 250, (1, .60, .30), .6)
    camera([(0, (-.40, -7.2, 1.85), (-.30, -.2, 1.55), 46), (n, (-.45, -7.8, 1.90), (-.35, -.2, 1.62), 46)], n, 3.5); finish(.45, .35)
