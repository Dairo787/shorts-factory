"""TWO BROTHERS. The same envelope of money: one buys a red car to be seen in, one an old bread van that works.
Storyboard stage: every shot holds its main picture; movement is added after the owner approves the story.
World: the camera looks towards +Y, so yaw DOWN = facing the camera. Vehicles point to +X unless turned."""
from porchlight import act, H, hand, UP, DOWN
from town import *

LEN = [('s01t', 75), ('s01b', 75), ('s02t', 75), ('s02b', 75), ('s03', 90), ('s04', 90), ('s05', 90), ('s06', 75), ('s07t', 90), ('s07b', 90), ('s08', 90), ('s09', 75), ('s10', 90), ('s11', 120), ('s12', 105)]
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
def smoke(at, count=26, seed=2, col=(.010, .009, .009), r=.09, rise=(-.55, .10, .35)):
    rnd = random.Random(seed); m = mat('smoke', col, 1, 0, 1, 0); nt = m.node_tree; N = nt.nodes; L = nt.links   # soft edges: solid in the middle of each puff, clear at its rim
    w = N.new('ShaderNodeLayerWeight'); w.inputs[0].default_value = .5; q = N.new('ShaderNodeMapRange'); q.inputs[1].default_value = .0; q.inputs[2].default_value = .9; q.inputs[3].default_value = .55; q.inputs[4].default_value = 0
    L.new(w.outputs['Facing'], q.inputs[0]); L.new(q.outputs[0], N['Principled BSDF'].inputs['Alpha'])
    for i in range(count):
        u = i / count; p = V(at) + V(rise) * u * 2.2 + V((rnd.gauss(0, .10), rnd.gauss(0, .08), rnd.gauss(0, .10))) * u * 1.6
        o = ball('sm', r * (.5 + 1.8 * u), tuple(p), m); o.visible_shadow = False


# ------------------------------------------------------------------ 1: the same money, two things to buy
def gift(n, k, vehicle, rl):
    half(); street(sky=(.030, .040, .11), low=(.30, .17, .12), lamps=((-4.0, 4.6), (4.6, 4.6)), seed=8, lit=.3)
    if vehicle == 'car': place('car', convertible, (.95, 2.3, 0), math.radians(198))
    else: place('van', lambda: bread_van(sign=True), (1.05, 2.6, 0), math.radians(196))
    price_card((.92, .55, .92))
    dad = who('dad', 'dad' if k == 'max' else 'dad2'); b = who(k); E = V((-.62, -.10, 1.16))
    dx, dy, dyaw = -1.22, -.05, math.radians(-8); bx, by, byaw = -.06, -.05, math.radians(212)
    act(dad, n, lambda f: stand(dx, dy, 0, dyaw, lean=.05, head=(.10, .15, 0), hands={'L': (*(E + V((-.21, .02, -.05))), 1)}, elbow={'L': .2}), V((-.4, -2.2, 2.2)), k=2.2)
    act(b, n, lambda f: stand(bx, by, 0, byaw, lean=.04, head=(.26, .10, 0), hands={'R': (*(E + V((.21, .02, -.06))), 1), 'L': (*(E + V((.10, -.07, -.15))), 1)}, elbow={'R': .2, 'L': .5}), V((.6, -2.4, 2.2)), k=2.2)
    env = envelope(1.3); put(env, tuple(E), n)
    key_light((-2.2, -3.2, 2.6), 120); fill_light((3.0, -2.0, 2.0), 90); lamp('rim', (1.0, 1.0, 2.6), 90, (1, .60, .28), .3)
    camera([(0, (-.05, -5.6, 1.38), (-.12, 0, 1.12), rl), (n, (-.05, -5.4, 1.38), (-.12, 0, 1.12), rl)], n, 4.5); finish(.3, .35)


def s01t(n): gift(n, 'max', 'car', 62)
def s01b(n): gift(n, 'ben', 'van', 62)


# ------------------------------------------------------------------ 2: each drives away
def s02t(n):
    half(); street(sky=(.030, .040, .11), low=(.30, .17, .12), lamps=((-4.0, 4.0), (2.8, 4.2)), seed=21)
    yaw = math.radians(-6); g = place('car', convertible, (.35, 0, 0), yaw)
    m = who('max'); x, y = .35 - .42 * math.cos(yaw) + .36 * math.sin(yaw), -.42 * math.sin(yaw) - .36 * math.cos(yaw)
    act(m, n, lambda f: seat(x, y, yaw, .72, 1.78, lean=-.04, head=(-.16, -1.05, 0), hands={'L': pt(x, y, yaw, .52, .02, 1.05), 'R': pt(x, y, yaw, -.34, -.40, 1.52)}, elbow={'R': .9}), V((-.5, -2.5, 2.4)), k=2.4)
    key_light((-2.0, -3.6, 2.8), 170); fill_light((3.4, -2.2, 2.0), 80); lamp('beam', (3.0, -.2, .62), 45, (1, .84, .58), .1)
    smoke((-1.85, -.55, .25), 30, 7, (.16, .12, .09), .07, (-.35, -.1, .12))
    camera([(0, (.25, -7.2, 1.55), (.05, 0, .98), 62), (n, (.25, -7.0, 1.55), (.20, 0, .98), 62)], n, 5); finish(.35, .35)


def s02b(n):
    half(); street(sky=(.030, .040, .11), low=(.30, .17, .12), lamps=((-3.6, 4.2), (4.0, 4.0)), seed=34)
    place('van', lambda: bread_van(sign=True), (.25, .2, 0), math.radians(-6)); yaw = math.radians(-6)
    m = who('ben'); x, y = 1.33, -.38
    act(m, n, lambda f: seat(x, y, yaw, 1.00, 1.74, lean=.08, head=(.06, -.85, 0), hands={'L': pt(x, y, yaw, .34, .16, 1.42), 'R': pt(x, y, yaw, .34, -.14, 1.42)}, elbow={'R': .7}), V((1.0, -2.6, 2.4)), k=2.4)
    smoke((-1.90, -.35, .48), 24, 2, (.028, .026, .025), .10, (-.55, -.05, .42))
    key_light((-2.0, -3.6, 2.8), 170); fill_light((3.4, -2.2, 2.0), 90); lamp('cab', (1.2, -.3, 2.05), 14, (1, .66, .34), .08)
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
    square(); yaw = math.radians(4); place('van', lambda: bread_van(sign=True), (.70, .60, 0), yaw)
    smoke((1.70, -.35, 2.30), 30, 5, (.22, .22, .23), .09, (.0, -.1, .55))
    m = who('ben'); a, b = who('f1'), who('f2'); L = V((-.8, -3.2, 2.8))
    ym = math.radians(4); act(m, n, lambda f: stand(-1.71, .05, 0, ym, ahead=.30, lean=.46, hip=.12, round=.20, head=(.05, -.55, 0), hands={'L': (-1.25, .24, 1.12, 1), 'R': (-1.25, -.18, 1.12, 1)}, elbow={'L': .6, 'R': .6}), L, k=2.6)
    # two on the right: one points and leans back laughing, one is doubled over
    ya = math.radians(196); act(a, n, lambda f: stand(1.30, -1.40, 0, ya, wide=.09, lean=-.20, round=-.12, head=(-.50, -.30, .12), hands={'R': toward(1.30, -1.40, ya, -1, (-1.8, .2, 1.25), 1.66), 'L': pt(1.30, -1.40, ya, .16, .02, .92)}, elbow={'L': .9}), L, k=2.5)
    yb = math.radians(232); act(b, n, lambda f: stand(1.92, -.55, 0, yb, wide=.10, hip=.10, lean=.42, round=.36, head=(-.10, -.25, .20), hands={'R': toward(1.92, -.55, yb, -1, (-1.8, .2, 1.1), 1.80), 'L': pt(1.92, -.55, yb, .22, .16, .80)}, elbow={'L': .8}), L, k=2.5)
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


def s11(n):   # the keys
    street(sky=(.010, .018, .055), low=(.10, .09, .15), back=8.5, lamps=((-4.0, 1.4),), seed=29, lit=.12)
    bakery(-.6, 3.9); place('van', lambda: bread_van(sign=True), (.62, 1.75, 0), 0)
    b = who('ben'); m = who('max'); E = V((.00, -.20, 1.36)); L = V((-.6, -2.4, 2.4))
    yb = math.radians(-20); act(b, n, lambda f: stand(-.62, .02, 0, yb, lean=.08, head=(.04, -.1, 0), hands={'L': (*(E + V((-.07, -.02, .07))), 1)}, elbow={'L': .2}), L, k=2.5)
    ym = math.radians(200); act(m, n, lambda f: stand(.60, -.06, 0, ym, lean=.04, round=.30, head=(.34, .1, 0), hands={'R': (*(E + V((.11, -.02, -.11))), 1), 'L': pt(.60, -.06, ym, .06, .20, .80)}), L, k=2.5)
    ky = keys(2.3); put(ky, tuple(E + V((0, -.03, .02))), n)
    key_light((-2.4, -3.4, 2.6), 110); fill_light((3.4, -2.4, 2.2), 70); lamp('keyglint', (-.1, -.9, 1.7), 22, (1, .78, .45), .1)
    camera([(0, (.05, -5.3, 1.50), (.02, -.1, 1.28), 62), (n, (.03, -4.6, 1.46), (.02, -.1, 1.28), 62)], n, 2.8); finish(.45, .35)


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
