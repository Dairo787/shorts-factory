"""MOVING DAY. Forty people come to LEO's party. One comes when he moves.
One big orange sofa carries the story: full, too heavy alone, easy with two.
World: the camera looks towards +Y, so yaw DOWN = facing the camera. Vehicles point to +X unless turned."""
from porchlight import act, hand, UP, DOWN
from brothers import half, pt, key_light, fill_light, roll, near
from town import *

LEN = [('s01t', 75), ('s01b', 75), ('s02', 60), ('s02b', 75), ('s03', 45), ('s04', 90), ('s05', 75), ('s06', 75), ('s07', 90), ('s08', 75), ('s08b', 62), ('s09', 120), ('s09b', 75), ('s10', 78), ('s11', 120), ('s12', 120)]
SHOTS, _a = [], 0
for _n, _l in LEN: SHOTS.append((_n, _a, _a + _l)); _a += _l
CAST = {}
BLUE, SAGE = C('2b5a9e'), C('6f8a62')
GUESTS = ('8c3f34', '7a4a6e', '9a7040', '6a6870', '92505f', '5d4a7a', 'a0603a', '70584a')


def who(k, key=None):
    """LEO: blue, curly hair. SAM: sage green, bucket hat. Guests are never blue or green."""
    if k == 'leo': p = Person('leo', 1.76, top=BLUE, hair='curls', collar=True, legs=C('1d2030'))
    elif k == 'sam': p = Person('sam', 1.72, top=SAGE, hat=('bucket', C('b9a67a')), legs=C('3a3328'), wide=1.06)
    else:
        i = int(k[1:]); p = Person(k, (1.66, 1.78, 1.60, 1.72)[i % 4], top=C(GUESTS[i % 8]), hair=('bun', 'sides', 'curls', 'cowlick')[(i + i // 4) % 4], coat=(0, .10, 0, 0)[i % 4], legs=C(('2a2a30', '3a3128')[i % 2]))
    CAST[key or k] = p; return p


def sit(x, y, yaw, h, seat=.52, floor=0, fwd=.46, **k):
    """Sitting with both feet on the floor."""
    z = seat + .07 - .465 * h; f = V((math.cos(yaw), math.sin(yaw), 0)); s = V((-f.y, f.x, 0)); at = V((x, y, 0))
    foot = lambda q: (*(at + f * fwd + s * q + V((0, 0, floor))), yaw, 0)
    return dict(pos=(x, y, z), yaw=yaw, hip=0, feet={'L': foot(.11), 'R': foot(-.11)}, **k)


def sofa():
    """Big orange sofa, 2.1 m, front towards -Y, origin on the floor in the middle."""
    o = mat('sofa', C('d2681c'), .85, .10, 14, .3); c = mat('sofac', C('e07a26'), .85, .10, 18, .35); leg = mat('sofaleg', C('3a2416'), .5, .1, 5, .1)
    box('sbase', (2.10, .86, .24), (0, 0, .24), o, bevel=.06); box('sback', (2.10, .24, .66), (0, .36, .66), o, bevel=.10)
    for s in (-1, 1):
        box('sarm', (.24, .90, .46), (s * .97, 0, .50), o, bevel=.10); [box('sleg', (.09, .09, .12), (s * .92, q * .34, .06), leg) for q in (-1, 1)]
    for x in (-.56, 0, .56): box('scush', (.54, .64, .17), (x, -.10, .44), c, bevel=.07); box('sbcush', (.54, .20, .40), (x, .20, .74), c, bevel=.09)


def tipped(loc, a, yaw, p):
    """World place of the point p on a sofa at loc, tipped by a (around its length's cross axis) and turned by yaw."""
    x, z = p[0] * math.cos(a) + p[2] * math.sin(a), p[2] * math.cos(a) - p[0] * math.sin(a)
    return V(loc) + V((x * math.cos(yaw) - p[1] * math.sin(yaw), x * math.sin(yaw) + p[1] * math.cos(yaw), z))


def open_hand(m):
    """Flat hand with fingers up (a "no" palm), wrist at the origin, palm facing +X."""
    g = link(bpy.data.objects.new('openhand', None)); parts = [ball('ohp', .06, (0, 0, .045), m, (.35, 1.0, 1.0))]
    parts += [tube('ohf', [(0, y, .07), (0, y * 1.5, .165 - .015 * abs(i - 1))], .015, m) for i, y in enumerate((-.04, -.013, .014, .04))]
    parts += [tube('oht', [(0, .045, .04), (0, .10, .085)], .017, m)]
    for o in parts: o.parent = g
    return g


def carton(loc, s=1.0, yaw=0):
    """Moving box with tape; origin at its bottom."""
    m = mat('carton', C('a87c48'), .9, .12, 6, .15); t = mat('tape', C('d9c28e'), .45, .05, 5, 0)
    g = link(bpy.data.objects.new('carton', None)); parts = [box('cb', (.52 * s, .42 * s, .40 * s), (0, 0, .20 * s), m, bevel=.012), box('ct', (.10 * s, .425 * s, .006), (0, 0, .403 * s), t), box('cf', (.10 * s, .006, .14 * s), (0, -.212 * s, .33 * s), t)]
    for o in parts: o.parent = g
    g.location = loc; g.rotation_euler[2] = yaw; return g


def cup(col='c8382c'):
    """Party cup; origin where the hand holds it."""
    m = mat('cup' + col, C(col), .4, .04, 5, 0)
    g = link(bpy.data.objects.new('cup', None)); parts = [lathe('cupb', [(.001, -.07), (.040, -.07), (.056, .07), (.050, .07), (.036, -.055), (.001, -.055)], m), lathe('cupr', [(.054, .06), (.060, .075), (.050, .075)], mat('cuprim', C('f2ead6'), .5, 0, 1, 0))]
    for o in parts: o.parent = g
    return g


def phone3(s=1.0):
    m = mat('phm', C('101014'), .3, 0, 1, 0)
    g = link(bpy.data.objects.new('phone', None)); parts = [box('phb', (.10 * s, .022 * s, .18 * s), (0, 0, 0), m, bevel=.008), box('phs', (.082 * s, .004, .155 * s), (0, .013 * s, 0), glow('phg', (.55, .72, 1), 2.6), bevel=0)]
    for o in parts: o.parent = g
    return g


def held(o, p, side, n, off=(0, -.03, .02), yaw=lambda f: 0):
    k = side == 'R'; follow(o, lambda f: V(p.log['hands'][f][k]) + V(off), n, yaw)


def umbrella(col='26262e'):
    """Handle at the origin, cloth above."""
    m = mat('umb', C(col), .5, .05, 5, .05); i = mat('umbs', C('9a9aa0'), .3, 0, 1, 0, metal=.8)
    g = link(bpy.data.objects.new('umbrella', None)); parts = [lathe('dome', [(.62, .72), (.52, .86), (.34, .96), (.14, 1.01), (.001, 1.03), (.001, 1.01), (.33, .94), (.50, .84), (.60, .715)], m), tube('stick', [(0, 0, -.06), (0, 0, 1.08)], .014, i)]
    for o in parts: o.parent = g
    return g


# ------------------------------------------------------------------ the room, party and empty
def room(mode, seed=3):
    """mode: party (warm, lights), bare (cold daylight), new (night, one lamp)."""
    rnd = random.Random(seed); wall = mat('wall', C({'party': '8a4f4a', 'bare': '9a9488', 'new': '4a5266', 'home': 'b08a66'}[mode]), .9, .07, 3, .10, dirt=.3)
    planks = [mat(f'pl{i}', C(c), .45, .14, 5, .2, (8, .6, 1)) for i, c in enumerate(('7a5636', '6b4a2e', '86603c'))]; trim = mat('rtrim', C('d9cfb8'), .7, .06, 5, .1)
    box('under', (12, 12, .1), (0, -1, -.09), planks[1], bevel=0)
    for i in range(-14, 15):
        y = -6.5 + rnd.uniform(0, .9)
        while y < 1.6: l = rnd.uniform(1.0, 2.2); box('plank', (.232, min(l, 1.6 - y) - .012, .03), (i * .24, y + min(l, 1.6 - y) / 2, -.02), planks[rnd.randrange(3)], bevel=.004); y += l
    box('rback', (9, .12, 5), (0, 1.66, 2.5), wall, bevel=0); box('skirt', (9, .05, .16), (0, 1.58, .08), trim)
    for s in (-1, 1): box('rside', (.12, 8, 5), (s * 2.75, -2.3, 2.5), wall, bevel=0)
    window(-.95, 2.35, 1.05, 1.25, trim, glass('rwin', {'party': (.10, .14, .35), 'bare': (.75, .84, 1.0), 'new': (.05, .09, .26), 'home': (.75, .84, 1.0)}[mode], {'party': .6, 'bare': 3.0, 'new': .9, 'home': 2.2}[mode]), 1.60)
    if mode == 'party':
        world((.020, .012, .030), (.08, .04, .04), 1.0)
        tube('wire', [(-2.7 + i * .45, 1.52, 3.55 - .22 * math.sin(math.pi * (i % 4) / 4)) for i in range(13)], .006, mat('wr', (.01, .01, .01), .8, 0, 1, 0))
        cols = [(1, .55, .2), (1, .25, .35), (.4, .6, 1), (1, .8, .3)]
        for i in range(25): b = ball('fairy', .045, (-2.6 + i * .22, 1.50, 3.48 - .22 * math.sin(math.pi * (i % 8) / 8)), glow(f'fy{i % 4}', cols[i % 4], 9)); b.visible_shadow = False
        for x, y, z, col in ((1.15, 1.35, 2.7, 'd33a4a'), (1.45, 1.40, 2.45, 'e6a820'), (1.75, 1.30, 2.75, '8a4fb0'), (-2.2, 1.35, 2.3, 'e6a820')):
            ball('balloon', .19, (x, y, z), mat('bl' + col, C(col), .25, .02, 3, 0, spec=.6), (1, 1, 1.2)); tube('str', [(x, y, z - .22), (x + .05, y, z - .8)], .003, trim)
        lamp('p1', (-1.4, -.6, 3.2), 110, (1, .55, .24), .3); lamp('p2', (1.5, -.9, 2.9), 80, (1, .35, .45), .3); lamp('p3', (.2, .9, 2.6), 45, (.45, .55, 1), .3)
    elif mode != 'home':
        for x, z, w, h in ((.75, 2.5, .55, .70), (1.55, 2.2, .45, .45)): box('mark', (w, .004, h), (x, 1.597, z), mat('mark', C('b5b0a4' if mode == 'bare' else '5a6378'), .95, .03, 3, 0), bevel=0)
    if mode == 'home':
        world((.05, .05, .06), (.14, .12, .10), 1.0); lamp('sun', (-2.0, -.4, 3.1), 170, (1, .82, .60), .9, 'AREA', (.4, 1.0, .1)); lamp('fill', (1.8, -2.0, 2.2), 45, (.85, .9, 1), .8)
    if mode == 'bare':
        world((.05, .06, .09), (.14, .14, .15), 1.0)
        lamp('sun', (-2.0, .4, 3.1), 190, (.80, .88, 1), .9, 'AREA', (.6, -.8, .1))
    if mode == 'new':
        world((.006, .008, .020), (.016, .018, .030), 1.0)
        tube('lpole', [(1.75, .9, 0), (1.75, .9, 1.55)], .022, mat('lpm', C('1c1b1d'), .45, 0, 1, 0, metal=.6))
        lathe('shade', [(.22, 1.50), (.14, 1.82), (.13, 1.82), (.21, 1.50)], glow('shade', (1, .62, .28), 2.2))
        bpy.data.objects['shade'].location = (1.75, .9, 0); lamp('one', (1.75, .9, 1.62), 130, (1, .64, .30), .14); lamp('moonwin', (-.95, 1.3, 2.35), 35, (.45, .58, 1), .6, 'AREA', (.2, -2, .6))


def room_cam(n): camera([(0, (0, -7.9, 2.65), (0, .1, 1.18), 64), (n, (0, -7.5, 2.55), (0, .1, 1.16), 64)], n, 4)


def s01t(n):   # forty came
    half(); room('party'); place('sofa', sofa, (0, .15, 0))
    L = V((-.6, -2.0, 2.6)); leo = who('leo')
    act(leo, n, lambda f: sit(0, -.02, DOWN, 1.76, lean=-.05, head=(-.12, .25 * math.sin(f * .09), 0), hands={'R': (-.46, -.34, 1.42 + .07 * math.sin(f * .3)), 'L': (.34, -.34, .72)}, elbow={'R': .8}), L, k=2.4)
    held(cup(), leo, 'R', n)
    for i, x in ((0, -.62), (1, .64)):
        g = who(f'g{i}'); yaw = DOWN + (-.25 if x > 0 else .25)
        act(g, n, lambda f, x=x, i=i, yaw=yaw: sit(x, -.02, yaw, g.h, lean=.04 * math.sin(f * .2 + i * 2), head=(-.1, -.4 * (x / abs(x)), .1 * math.sin(f * .25 + i)), hands={'R': pt(x, -.02, yaw, .30, -.22, 1.05 + .18 * max(0, math.sin(f * .3 + i * 3))), 'L': pt(x, -.02, yaw, .34, .12, .70)}), L, k=2.2)
        held(cup(), g, 'R', n)
    for j, (i, x, y) in enumerate(((2, -1.75, .55), (3, -1.00, .95), (4, -.15, 1.05), (5, .78, .98), (6, 1.70, .55), (7, -1.95, -.55))):
        g = who(f'g{i}'); yaw = DOWN + .35 * (-1 if x > 0 else 1); w = lambda f, j=j: math.sin(f * .42 + j * 1.9)
        act(g, n, lambda f, x=x, y=y, yaw=yaw, w=w: stand(x, y, 0, yaw, wide=.09, hip=.05 + .035 * abs(w(f)), sway=.07 * w(f), lean=.03, head=(-.15, .2 * w(f), .1 * w(f)), hands={'R': pt(x, y, yaw, .20, -.34, 1.75 + .16 * w(f)), 'L': pt(x, y, yaw, .20, .34, 1.45 - .16 * w(f))}, elbow={'L': .8, 'R': .8}), L, k=2.2)
    for i, x, y in ((8, -2.35, .9), (9, -1.4, 1.35), (10, -.6, 1.42), (11, .35, 1.4), (12, 1.3, 1.3), (13, 2.3, .95), (14, 2.2, -.45)):
        g = who(f'g{i}'); w = lambda f, i=i: math.sin(f * .45 + i * 1.3)
        act(g, n, lambda f, x=x, y=y, w=w: stand(x, y, 0, DOWN, hip=.04 + .03 * abs(w(f)), sway=.05 * w(f), head=(-.2, 0, .1 * w(f)), hands={'R': (x - .28, y - .15, 1.9 + .14 * w(f)), 'L': (x + .28, y - .15, 1.9 - .14 * w(f))}, elbow={'L': .8, 'R': .8}), L, k=2.0)
    key_light((-2.4, -3.6, 3.0), 90); fill_light((3.0, -3.0, 2.4), 45)
    room_cam(n); finish(.45, .3)


def s01b(n):   # nobody came
    half(); room('bare'); place_ = place('sofa', sofa, (.20, .15, 0)); L = V((-2.0, -.6, 2.6))
    for x, y, s, a in ((-1.9, .95, 1.1, .2), (-1.85, .95, .9, -.15), (1.75, .85, 1.2, -.3), (2.05, .1, .9, .4), (1.05, 1.15, .8, .1)): carton((x, y, .44 if (x, s) == (-1.85, .9) else 0), s, a)
    up = lambda f: track([(0, .02), (14, .24), (28, .20), (36, .02), (48, .02), (64, .22), (n, .18)], f)
    for f in range(0, n + 2):
        a = math.asin(up(f) / 2.1); place_.rotation_euler[1] = a; place_.location = (.20, .15, up(f) / 2); place_.keyframe_insert('rotation_euler', frame=f); place_.keyframe_insert('location', frame=f)
    leo = who('leo'); strain = lambda f: min(1, up(f) * 5)
    end = lambda f, q: tipped((.20, .15, up(f) / 2), math.asin(up(f) / 2.1), 0, (-1.09, q, .24))
    act(leo, n, lambda f: stand(-1.28, .15, 0, 0, wide=.14, ahead=.14, hip=.34 - .20 * strain(f), lean=.72 - .22 * strain(f), round=.28, head=(-.25 + .3 * strain(f), 0, .1), hands={'L': (*end(f, .22), 1), 'R': (*end(f, -.22), 1)}, elbow={'L': .4, 'R': .4}), L, k=2.4)
    for s_, q in (('L', .22), ('R', -.22)): near(leo, s_, lambda f, q=q: end(f, q), range(n))
    fill_light((2.6, -3.4, 2.6), 55)
    room_cam(n); finish(.25, .2)


def party_cam(n): camera([(0, (0, -8.6, 2.75), (0, .1, 1.42), 54), (n, (0, -8.0, 2.65), (0, .1, 1.42), 54)], n, 4)


def s02(n):   # everybody lifts a cup to Leo; Sam comes with one too
    room('party', 5); place('sofa', sofa, (0, .45, 0)); L = V((-.6, -2.0, 2.8)); leo = who('leo')
    act(leo, n, lambda f: stand(0, .30, .52, DOWN, wide=.11, lean=-.07, head=(-.2, .3 * math.sin(f * .1), 0), hands={'R': (-.40, .12, 2.28 + .06 * math.sin(f * .3)), 'L': (.48, .08, 1.65)}, elbow={'R': .8, 'L': .8}), L, k=2.4)
    held(cup(), leo, 'R', n, (0, -.03, .05))
    for j, (i, x, y) in enumerate(((0, -1.08, -.30), (1, 1.35, .30), (2, -1.30, .95), (3, 1.35, 1.00), (4, -.55, -1.15), (5, 1.55, -1.10))):
        g = who(f'g{i}'); yaw = math.atan2(.3 - y, -x); up = lambda f, j=j: .06 * math.sin(f * .35 + j * 2)
        act(g, n, lambda f, x=x, y=y, yaw=yaw, up=up: stand(x, y, 0, yaw, hip=.02 + abs(up(f)) * .5, lean=-.05, head=(-.35, 0, 0), hands={'R': pt(x, y, yaw, .34, -.20, 1.80 + up(f)), 'L': pt(x, y, yaw, .10, .24, .95)}, elbow={'R': .7}), L, k=2.2)
        held(cup(), g, 'R', n, (0, -.03, .05))
    sam = who('sam'); w = Walk([(1.80, -.75), (.55, -.55)], [(0, 0), (44, 1.27)], .36)
    act(sam, n, lambda f: {**w(f), 'head': (-.25, 0, 0), 'hands': {'R': (*pt(*w(f)['pos'][:2], w(f)['yaw'], .36, -.18, 1.35), 1)}}, L, k=2.4)
    held(cup('e9e2d0'), sam, 'R', n, (0, -.03, .06))
    key_light((-2.4, -3.8, 3.2), 120); fill_light((3.2, -3.0, 2.4), 55)
    party_cam(n); finish(.45, .3)


def s02b(n):   # close: Leo sees the cup, raises a flat hand (no) and turns away
    room('party', 7); L = V((-.4, -2.0, 2.4)); leo, sam = who('leo'), who('sam')
    ya = lambda f: track([(0, -.1), (32, -.1), (43, 3.0)], f); w = Walk([(-.46, .05), (-1.30, .15)], [(42, 0), (68, .85)], .32)
    no = lambda f: track([(9, 0), (18, 1), (32, 1), (39, 0)], f); palm = lambda f: V((-.24, -.26, 1.36)); away = lambda f: track([(9, 0), (18, 1), (32, 1), (40, 0)], f)
    def lp(f):
        x, y = (w(f)['pos'][0], w(f)['pos'][1]) if f > 42 else (-.46, .05)
        hands = {'R': tuple(V(pt(x, y, ya(f), .14, -.24, 1.04)).lerp(V((x - .22, -.12, 1.90)), track([(36, 0), (50, 1)], f)))}
        if no(f) > 0: hands['L'] = (*palm(f), no(f))
        P = {**w(f), 'yaw': 3.0} if f > 42 else stand(x, y, 0, ya(f))
        return {**P, 'lean': -.16 * away(f), 'head': (track([(6, .25), (16, -.05), (36, -.05), (52, -.3)], f), -1.0 * away(f), 0), 'hands': hands, 'elbow': {'R': .7, 'L': .5}, **({'palm': {'L': (0, 0, 1)}} if no(f) > .5 else {})}
    act(leo, n, lp, L, k=2.6)
    held(cup(), leo, 'R', n, (0, -.03, .05))
    follow(open_hand(leo.mats[0]), lambda f: V(leo.log['hands'][f][0]) + V((0, -.02, -.03)) if no(f) > .6 else V((-9, 0, 1)), n, lambda f: -.95)
    cupz = lambda f: V((track([(0, .10), (10, .10), (36, .11), (64, .26)], f), track([(0, -.16), (36, -.16), (64, -.22)], f), track([(0, 1.24), (10, 1.33), (38, 1.33), (64, .98)], f)))
    act(sam, n, lambda f: stand(.50, .0, 0, math.pi + .15, lean=track([(8, .06), (40, .02), (64, -.02)], f), head=(track([(0, -.05), (40, .0), (66, .55)], f), 0, 0), round=track([(40, 0), (66, .3)], f), hands={'R': (*(cupz(f)), 1)}, elbow={'R': .4}), L, k=2.6)
    held(cup('e9e2d0'), sam, 'R', n, (-.02, -.03, .06))
    for i, x, y in ((0, -1.75, .6), (3, 1.15, 1.4)):   # not g2: curly hair would read as LEO
        g = who(f'g{i}'); act(g, n, lambda f, x=x, y=y, i=i: stand(x, y, 0, DOWN + .3 * i - .3, sway=.04 * math.sin(f * .3 + i), head=(-.1, 0, 0), hands={'R': (x - .3, y - .2, 1.7 + .08 * math.sin(f * .35 + i))}), L, k=2.0)
        held(cup(), g, 'R', n)
    key_light((-2.0, -3.0, 2.6), 70); fill_light((2.6, -2.4, 2.0), 40)
    camera([(0, (-.08, -4.7, 1.72), (-.08, 0, 1.34), 50), (52, (-.08, -4.6, 1.70), (-.08, 0, 1.33), 50), (n, (.25, -4.2, 1.60), (.26, 0, 1.24), 55)], n, 2.2); finish(.45, .3)


def s03(n):   # alone among the boxes he writes to everybody
    room('bare', 9); L = V((-2.0, -.8, 2.6)); leo = who('leo')
    for x, y, z, s, a in ((-.95, .55, 0, 1.3, .2), (-.9, .55, .52, 1.0, -.2), (.95, .75, 0, 1.4, -.25), (1.05, -.55, 0, 1.0, .5), (-1.15, -.75, 0, .9, -.3)): carton((x, y, z), s, a)
    carton((0, .10, 0), 1.25, 0)
    ph = lambda f: V((.0, -.40, .94))
    act(leo, n, lambda f: sit(0, .10, DOWN, 1.76, seat=.50, lean=.24, round=.18, head=(.50, 0, 0), hands={'L': (*(ph(f) + V((.07, 0, -.05))), 1), 'R': (*(ph(f) + V((-.07, -.01, -.03 + .012 * max(0, math.sin(f * .9)) * (f < 30)))), 1)}, elbow={'L': .5, 'R': .5}), L, k=2.4)
    follow(phone3(1.1), ph, n); lamp('phonelight', (0, -.42, 1.25), 5, (.6, .75, 1), .1)
    fill_light((2.6, -3.4, 2.6), 45)
    camera([(0, (.1, -6.6, 2.5), (0, 0, 1.25), 58), (n, (.1, -6.1, 2.4), (0, 0, 1.24), 58)], n, 2.8); finish(.25, .2)


def s04(n):   # close on the phone; the answers are drawn by the cut
    world((.004, .005, .010), (.020, .016, .014), 1.0); dark = mat('phm', C('0c0c10'), .3, 0, 1, 0); skin_ = mat('thumb', C('1a1e30'), .5, .05, 5, 0); sleeve = mat('slv', BLUE, .85, .1, 8, .2)
    box('pbody', (1.06, .07, 2.12), (0, 0, 1.25), dark, bevel=.07); box('pscreen', (.96, .012, 1.94), (0, -.040, 1.25), glow('pscr', (.055, .075, .12), 1.0), bevel=.02)
    box('phead', (.96, .006, .22), (0, -.048, 2.10), glow('phd', (.12, .16, .26), 1.0), bevel=0); text('EVERYONE (40)', .085, (0, -.056, 2.10), glow('pht', (.85, .88, .95), 1.2))
    for s in (-1, 1):
        tube('thumb', [(s * .66, -.02, .35), (s * .60, -.10, .62), (s * .45, -.14, .74)], .085, skin_); ball('tip', .088, (s * .45, -.14, .74), skin_)
        tube('palm', [(s * .70, .06, .20), (s * .62, .10, .75)], .14, skin_); tube('arm', [(s * 1.05, -.1, -.55), (s * .70, .04, .22)], .17, sleeve)
    carton((-1.3, 2.4, 0), 1.6, .3); carton((1.2, 2.0, 0), 1.3, -.4)
    lamp('s', (0, -.7, 1.4), 7, (.6, .74, 1), .5, 'AREA', (0, 0, 1.25)); lamp('w', (-1.4, -1.2, 2.4), 25, (1, .70, .42), .5, 'AREA', (0, 0, 1.2))
    camera([(0, (0, -4.6, 1.30), (0, 0, 1.28), 62), (n, (0, -4.25, 1.28), (0, 0, 1.28), 62)], n, 2.4); finish(.3, .2)


# ------------------------------------------------------------------ the street
def cobbles(seed=2, wet=False):
    rnd = random.Random(seed); ms = [mat(f'cob{i}', C(c), .16 if wet else .75, .18, 9, .4) for i, c in enumerate(('4a474a', '565055', '403e44'))]
    for j in range(34):
        y = -4.2 + j * .20
        for i in range(-17, 18): box('cob', (rnd.uniform(.20, .26), .17, .05), (i * .27 + (j % 2) * .13, y, -.028 + rnd.uniform(0, .012)), ms[rnd.randrange(3)], bevel=.022)
    box('kerb', (12, .22, .14), (0, 2.75, .07), mat('kerb', C('77736c'), .3 if wet else .85, .16, 7, .5), bevel=.02)


def morning(wet=False, seed=31):
    street(sky=(.45, .55, .75) if not wet else (.12, .16, .26), low=(.90, .66, .50) if not wet else (.22, .25, .33), back=5.2, lamps=((-2.9, 2.5),), seed=seed, wet=wet, lit=.18); cobbles(2, wet)


def street_cam(n, x=0.0): camera([(0, (x, -9.6, 2.7), (x, .1, 1.18), 59), (n, (x, -9.1, 2.6), (x, .1, 1.17), 59)], n, 4)


def s05(n):   # 7 AM: dragging it out alone, and it catches on the kerb
    morning(); L = V((-2.6, -2.6, 2.8)); g = place('sofa', sofa, (.42, -.15, 0), math.radians(-4)); leo = who('leo')
    go = lambda f: track([(6, -.35), (22, -.16), (30, -.16), (46, 0)], f); tip = lambda f: track([(46, 0), (56, .20), (62, .16), (70, .18)], f)
    ang = lambda f: tip(f) * .75
    for f in range(0, n + 2):
        g.location = (.42 + go(f), -.15, 1.05 * math.sin(ang(f))); g.rotation_euler[1] = ang(f); g.keyframe_insert('location', frame=f); g.keyframe_insert('rotation_euler', frame=f)
    end = lambda f, q: tipped((.42 + go(f), -.15, 1.05 * math.sin(ang(f))), ang(f), math.radians(-4), (-1.11, q, .56))
    act(leo, n, lambda f: stand(-1.18 + go(f), -.18, 0, 0, wide=.10, ahead=.26, hip=.16, lean=.40 - .22 * track([(46, 0), (58, 1)], f), round=.2, head=(.15 - .3 * track([(46, 0), (58, 1)], f), -.25, 0), hands={'L': (*end(f, .26), 1), 'R': (*end(f, -.26), 1)}, elbow={'L': .5, 'R': .5}), L, k=2.5)
    for s_, q in (('L', .26), ('R', -.26)): near(leo, s_, lambda f, q=q: end(f, q), range(n))
    for x, y, s, a in ((-1.5, 2.2, 1.1, .2), (-.9, 2.3, .9, -.3), (1.55, 2.25, 1.2, .35)): carton((x, y, .14 if y > 2.6 else 0), s, a)
    carton((1.25, -1.75, 0), .8, .5); key_light((-3.4, -3.6, 3.0), 380, (1, .76, .52)); fill_light((3.6, -3.0, 2.4), 200)
    street_cam(n); finish(.35, .45)


def s06(n):   # 8 AM, rain: two guests see him and walk faster
    morning(True); L = V((-2.6, -2.6, 2.8)); place('sofa', sofa, (.42, -.35, 0), math.radians(6)); leo = who('leo')
    act(leo, n, lambda f: sit(.42, -.50, DOWN + .75, 1.76, lean=.38, round=.34, head=(.55, track([(30, 0), (46, .5), (62, .2)], f), 0), hands={'L': pt(.42, -.50, DOWN + .75, .40, .12, .76), 'R': pt(.42, -.50, DOWN + .75, .40, -.14, .76)}, elbow={'L': .7, 'R': .7}), L, k=2.2)
    xa = lambda f: 2.35 - 2.3 * (f / n) - .5 * max(0, (f - 40) / n); a, b = who('g0'), who('g2')
    for p, dx, dy, tw in ((a, 0, 0, 0), (b, .42, .30, 0)):
        w = Walk([(2.6 + dx, -1.35 + dy), (-1.6 + dx, -1.35 + dy)], [(-12, 0), (34, 1.25), (n + 2, 3.6)], .38)
        act(p, n, lambda f, w=w: {**w(f), 'head': (.08, track([(20, 0), (34, -.85), (44, -.85), (54, .2)], f), 0), 'hands': {'L': (*pt(*w(f)['pos'][:2], w(f)['yaw'], .22, .06, 1.22), 1)} if p is a else {}}, L, k=2.0)
    held(umbrella(), a, 'L', n, (.10, .02, -.02))
    rain(n, (-4, 4), 2600); carton((-1.5, -1.6, 0), .75, -.4)
    key_light((-3.4, -3.6, 3.0), 170, (.80, .86, 1)); fill_light((3.6, -3.0, 2.4), 90); lamp('warmshop', (2.6, 2.4, 2.0), 90, (1, .62, .28), .4)
    street_cam(n); finish(.35, .3)


def s07(n):   # headlights in the rain: Sam, with the message still on the phone
    morning(True, 33); L = V((-2.4, -2.4, 2.6)); place('sofa', sofa, (.85, -.35, 0), math.radians(-6))
    v = place('van', lambda: bread_van(sign=False), (-2.65, .55, 0), math.radians(-8))
    go = lambda f: -1.9 * (1 - ease(f / 34)); roll(v, go, n)
    for y in (-.62, .62):
        s = lamp('head', (-.55, y, .82), 160, (1, .88, .64), .12); follow(s, lambda f, y=y: (-.55 + go(f), .55 + y - .25, .84), n)
    leo, sam = who('leo'), who('sam'); lookup = lambda f: track([(30, 0), (52, 1)], f)
    act(leo, n, lambda f: sit(.85, -.50, DOWN - .75, 1.76, lean=.38 - .30 * lookup(f), round=.34 - .28 * lookup(f), head=(.55 - .75 * lookup(f), -.35 * lookup(f), 0), hands={'L': pt(.85, -.50, DOWN - .75, .40, .14, .76), 'R': pt(.85, -.50, DOWN - .75, .40, -.12, .76)}, elbow={'L': .7, 'R': .7}), V((-1.0, -1.0, 2.0)), k=2.6)
    w = Walk([(-1.25, -.45), (-.48, -.72)], [(36, 0), (66, .80)], .34)
    ph = lambda f: V(pt(*w(f)['pos'][:2], .05, .34, -.16, 1.30))
    act(sam, n, lambda f: {**w(f), 'yaw': .05, 'head': (.02, .1, 0), 'hands': {'R': (*ph(f), 1)}, 'elbow': {'R': .6}}, L, k=2.6)
    follow(phone3(1.5), lambda f: ph(f) + V((.02, -.07, .08)) if f > 34 else V((-9, 0, 1)), n, lambda f: math.pi)
    rain(n, (-4, 4), 2600)
    key_light((-3.4, -3.6, 3.0), 110, (.80, .86, 1)); fill_light((3.6, -3.0, 2.4), 80)
    camera([(0, (-.55, -10.0, 2.8), (-.55, .1, 1.2), 52), (n, (-.55, -9.5, 2.7), (-.55, .1, 1.19), 52)], n, 4); finish(.5, .3)


def s08(n):   # two of them: up it goes
    morning(False, 31); L = V((-2.6, -2.6, 2.8)); yv = math.radians(8); d = V((math.cos(yv), math.sin(yv), 0)); side = V((-d.y, d.x, 0))
    mid = V((-.52, -.48, 0)); v = mid + d * 3.95; place('van', lambda: bread_van(sign=False), (v.x, v.y, 0), yv)
    rear = v - d * 1.93; dk = mat('hole', (.004, .004, .005), .9, 0, 1, 0); box('hole', (.03, 1.5, 1.25), (rear.x, rear.y, 1.05), dk, (0, 0, yv), .01)
    for q, z in ((-.45, .45), (.02, .45), (-.45, .77)): c_ = rear + side * q + d * .02; carton((c_.x, c_.y, z), .8, yv + math.pi / 2)
    leaf = rear + side * 1.05 - d * .25; box('rdoor', (.72, .05, 1.25), (leaf.x, leaf.y, 1.05), mat('rd', C('8fa79a'), .6, .1, 5, .2, dirt=.4), (0, 0, yv + .6), .015)
    go = lambda f: .28 * ease((f - 20) / 45); up = lambda f: .42 * ease((f - 4) / 16)
    g = place('sofa', sofa, (mid.x, mid.y, 0), yv)
    for f in range(0, n + 2): p = mid + d * go(f); g.location = (p.x, p.y, up(f)); g.keyframe_insert('location', frame=f)
    leo, sam = who('leo'), who('sam')
    for p, q, yaw in ((leo, -1, yv), (sam, 1, yv + math.pi)):
        off = -.26 if p is sam else 0
        at = lambda f, q=q, off=off: mid + d * (q * 1.36 + go(f)) + side * off; grip = lambda f, s_, q=q, off=off: (*(mid + d * (q * 1.11 + go(f)) + side * (off * .6 + s_ * (-q) * .22) + V((0, 0, .36 + up(f)))), 1)
        act(p, n, lambda f, at=at, grip=grip, yaw=yaw: stand(at(f).x, at(f).y, 0, yaw, wide=.11, ahead=.10, hip=.28 - .20 * ease((f - 4) / 16), lean=.40 - .24 * ease((f - 4) / 16), head=(-.18, 0, 0), hands={'L': grip(f, 1), 'R': grip(f, -1)}, elbow={'L': .4, 'R': .4}), L, k=2.5)
        for s_, k_ in (('L', 1), ('R', -1)): near(p, s_, lambda f, k_=k_, grip=grip: grip(f, k_)[:3], range(24, n))
    key_light((-3.4, -3.6, 3.0), 260, (1, .74, .48)); fill_light((3.6, -3.0, 2.4), 110)
    camera([(0, (-.1, -9.8, 3.5), (-.05, 0, 1.15), 44), (n, (0, -9.4, 3.35), (.03, 0, 1.15), 44)], n, 4); finish(.35, .3)


def fridge():
    """Old white fridge, origin in its middle so it can be tipped."""
    w = mat('fridge', C('d8d6cd'), .35, .06, 5, .05, dirt=.15); d = mat('fridged', C('55555a'), .3, 0, 1, 0, metal=.8)
    box('frbody', (.72, .62, 1.56), (0, 0, 0), w, bevel=.07); box('frgap', (.724, .625, .018), (0, 0, .24), d, bevel=0)
    for z, h in ((.46, .28), (-.05, .42)): box('frh', (.035, .035, h), (-.24, -.33, z), d, bevel=.012)


def s08b(n):   # the heavy one: Sam is sinking under it, Leo steps in and takes the other side
    morning(False, 31); L = V((-2.6, -2.6, 2.8)); place('van', lambda: bread_van(sign=False), (2.75, 1.9, 0), math.radians(30))
    z = lambda f: 1.00 + .15 * ease((f - 24) / 22) - .05 * track([(0, 0), (22, 1), (24, 1), (36, 0)], f)
    a = lambda f: .40 + .06 * track([(0, 0), (22, 1), (26, 0)], f) - .13 * ease((f - 24) / 22) + (.035 if f < 26 else .012) * math.sin(f * .9)
    g = place('fridge', fridge, (0, -.2, 1.0))
    for f in range(0, n + 2): g.location = (0, -.2, z(f)); g.rotation_euler[1] = a(f); g.keyframe_insert('location', frame=f); g.keyframe_insert('rotation_euler', frame=f)
    leo, sam = who('leo'), who('sam')
    grip = lambda q, zl: (lambda f, s_: (*tipped((0, -.2, z(f)), a(f), 0, (q * .37, s_ * (-q) * .22, zl)), 1))
    gs, gl = grip(1, -.35), grip(-1, .22); lift = lambda f: track([(24, 0), (46, 1)], f)
    act(sam, n, lambda f: stand(.61, -.2, 0, math.pi, wide=.16, ahead=.16, hip=.38 - .10 * lift(f), lean=-.08 + .06 * lift(f), head=(-.05 + .3 * (1 - lift(f)), .35, .2), hands={'L': gs(f, 1), 'R': gs(f, -1)}, elbow={'L': .5, 'R': .5}), L, k=2.6)
    w = Walk([(-1.45, -.2), (-.74, -.2)], [(0, 0), (22, .71)], .34); on = lambda f: track([(12, 0), (23, 1)], f)
    def lp(f):
        P = dict(w(f)) if f < 24 else stand(-.74, -.2, 0, 0, wide=.16, ahead=.16)
        P.update(hip=.10 + .08 * (1 - lift(f)) * on(f), lean=.06 + .16 * on(f), head=(-.15, 0, 0), elbow={'L': .5, 'R': .5}, hands={k_: (*gl(f, s_)[:3], on(f)) for k_, s_ in (('L', 1), ('R', -1))}); return P
    act(leo, n, lp, L, k=2.6)
    for p, gr in ((sam, gs), (leo, gl)):
        for s_, k_ in (('L', 1), ('R', -1)): near(p, s_, lambda f, k_=k_, gr=gr: gr(f, k_)[:3], range(24, n))
    carton((-1.15, 1.2, 0), .9, .3); carton((1.25, -1.5, 0), .7, -.4)
    key_light((-3.4, -3.6, 3.0), 260, (1, .74, .48)); fill_light((3.6, -3.0, 2.4), 120)
    camera([(0, (-.05, -6.4, 2.0), (-.02, -.1, 1.04), 56), (n, (0, -5.9, 1.9), (0, -.1, 1.04), 56)], n, 3.5); finish(.35, .35)


def s09(n):   # night, the new room: this time Leo takes the cup
    room('new', 11); place('sofa', sofa, (0, .15, 0)); L = V((1.75, .9, 1.9))
    for x, y, s, a in ((-1.75, .85, 1.2, .25), (-1.7, .85, .9, -.2), (1.45, 1.1, .8, -.3)): carton((x, y, .48 if (x, s) == (-1.7, .9) else 0), s, a)
    carton((0, -.98, 0), .95, .05)
    pz = mat('pzbox', C('e8dcc0'), .8, .08, 6, .1); box('pzb', (.52, .50, .045), (0, -.98, .405), pz, bevel=.006); lathe('pizza', [(.001, .0), (.21, .0), (.21, .018), (.001, .018)], mat('dough', C('d8962f'), .6, .35, 18, .6), (0, -.98, .428), 32)
    for i in range(9): a = i * 2.39996; r = .05 + .13 * (i % 3) / 2; ball('pep', .028, (r * math.cos(a), -.98 + r * math.sin(a), .448), mat('pep', C('a82a1c'), .5, .1, 8, .2), (1, 1, .35))
    leo, sam = who('leo'), who('sam')
    eat = lambda f: track([(40, 0), (60, 1), (82, 1), (100, 0)], f); laugh = lambda f: .05 * math.sin(f * .6) * track([(56, 0), (66, 1), (90, 0)], f)
    for p, x, sg, h in ((sam, .46, 1, 1.72), (leo, -.46, -1, 1.76)):
        bite = lambda f, x=x, sg=sg: V((x - sg * .14, -.36, .98 + .20 * eat(f)))
        act(p, n, lambda f, x=x, sg=sg, h=h, bite=bite: sit(x, -.02, DOWN - sg * .35, h, lean=.10 + laugh(f), head=(.10 + laugh(f), -sg * .5, 0), hands={'R' if sg < 0 else 'L': (x + sg * .16, -.35, .72), 'L' if sg < 0 else 'R': tuple(bite(f))}, elbow={'L': .5, 'R': .5}), L, k=2.6)
        follow(lathe('slice', [(.001, 0), (.12, 0), (.12, .02), (.001, .02)], bpy.data.materials['dough'], seg=3), lambda f, bite=bite: bite(f) + V((0, -.07, .04)), n)
    fill_light((-2.4, -3.2, 2.4), 25)
    camera([(0, (0, -7.6, 2.9), (0, -.1, 1.12), 58), (n, (0, -6.9, 2.7), (0, -.1, 1.10), 58)], n, 3.5); finish(.45, .3)


def calendar(at):
    x, y, z = at; white = mat('calp', C('f4f1e8'), .8, .02, 3, 0); red = mat('calr', C('c8382c'), .6, .02, 3, 0); ink = mat('cali', C('15151a'), .6, 0, 1, 0)
    box('calpage', (.74, .03, .86), (x, y, z), white, bevel=.012); box('calhead', (.74, .012, .20), (x, y - .02, z + .33), red, bevel=0)
    for s_, size, dy, dz, ink_ in (('TODAY', .13, -.03, .33, white), ('SAM', .24, -.02, .03, ink), ('MOVES', .17, -.02, -.22, ink)): text(s_, size, (x, y + dy, z + dz), ink_).data.offset = 0


def s09b(n):   # a year later: Sam's moving day is on Leo's calendar. Nobody has to ask him
    room('home', 13); place('sofa', sofa, (-1.45, .95, 0), math.radians(8)); calendar((.02, 1.57, 1.78)); L = V((-2.0, -.8, 2.6)); leo = who('leo')
    w = Walk([(.62, 1.18), (1.05, .55), (2.1, .35)], [(44, 0), (n + 20, 1.75)], .34)
    tap = lambda f: track([(8, 0), (18, 1), (28, 1), (36, 0)], f); toward_ = math.pi - .15
    def lp(f):
        P = stand(.62, 1.18, 0, toward_) if f <= 44 else dict(w(f))
        P['head'] = (-.08 + .22 * track([(22, 0), (27, 1), (32, 0)], f), -.25 * (f <= 44), 0)
        if tap(f) > 0: P['hands'] = {'L': (.34, 1.46, 1.72, tap(f))}; P['elbow'] = {'L': .5}
        return P
    act(leo, n, lp, L, k=2.6)
    carton((1.45, 1.25, 0), .8, -.3)
    camera([(0, (0, -4.3, 1.80), (.02, 1.2, 1.46), 55), (n, (.05, -4.0, 1.76), (.08, 1.2, 1.44), 55)], n, 3.5); finish(.4, .3)


# ------------------------------------------------------------------ one year later: Sam's front door
def doorway(opening):
    """Sam's front door one step up, warm light and boxes inside. opening(f) 0..1."""
    street(sky=(.10, .15, .34), low=(.60, .34, .20), back=9.5, lamps=((3.4, 2.6),), seed=41, lit=.2); cobbles(4)
    br = mat('dwall', C('8a4a38'), .85, .14, 6, .4, dirt=.4); tr = mat('dtrim', C('d9cfb8'), .7, .08, 5, .1); st = mat('dstep', C('8a857c'), .85, .16, 7, .5)
    for cx, w in ((-1.88, 2.5), (1.88, 2.5)): box('dw', (w, .22, 4.6), (cx, 1.55, 2.3), br, bevel=.01)
    box('dtop', (1.28, .22, 1.70), (0, 1.55, 3.75), br, bevel=.01)
    for s in (-1, 1): box('djamb', (.11, .28, 2.50), (s * .69, 1.50, 1.65), tr)
    box('dlintel', (1.50, .28, .12), (0, 1.50, 2.94), tr)
    for sx in (-1.75, 1.75): window(sx, 2.15, .80, 1.05, tr, glass('dwin', (1, .6, .25), .9 if sx < 0 else .06), 1.44)
    box('stepa', (2.3, 1.0, .40), (0, 1.05, .20), st, bevel=.025)
    box('inside', (2.4, .06, 3.4), (0, 2.75, 1.7), mat('dins', C('c09060'), .9, .05, 3, 0), bevel=0); box('insfloor', (1.4, 1.2, .40), (0, 2.16, .20), st, bevel=0)
    carton((.34, 2.30, .40), 1.0, .2); carton((.34, 2.30, .80), .8, -.2); carton((-.38, 2.45, .40), 1.1, -.1)
    lamp('hall', (0, 2.1, 2.5), 75, (1, .68, .34), .2)
    h = link(bpy.data.objects.new('hinge', None)); h.location = (-.62, 1.66, .40); dm = mat('dr', C('2f5248'), .45, .1, 5, .15, (6, 6, .7))
    for o in (box('door', (1.22, .07, 2.44), (.61, 0, 1.22), dm, bevel=.015), ball('dknob', .045, (1.06, -.07, 1.05), mat('dk', C('d9a441'), .3, 0, 1, 0, metal=1))): o.parent = h
    return h


def swing(h, fn, n):
    for f in range(0, n + 2): h.rotation_euler[2] = 1.75 * fn(f); h.keyframe_insert('rotation_euler', frame=f)


def door_cam(n): camera([(0, (.1, -8.8, 2.75), (0, .6, 1.42), 68), (n, (.1, -8.3, 2.65), (0, .6, 1.40), 68)], n, 4)


def door_lights(): key_light((-3.4, -3.6, 3.0), 200, (1, .76, .52)); fill_light((3.6, -3.0, 2.4), 100)


def s10(n):   # a year later, Sam is about to ask for help
    swing(doorway(lambda f: 1), lambda f: 1, n); sam = who('sam'); L = V((-2.4, -2.4, 2.6))
    ph = lambda f: V((.12, .78, 1.54 - .02 * math.sin(f * .1) + (.008 * math.sin(f * 1.7) if 26 <= f <= 62 else 0))); cp = lambda f: V((-.30, .92, 1.36))
    act(sam, n, lambda f: stand(.04, 1.16, .40, DOWN, wide=.08, lean=.06, round=.08, head=(track([(20, -.1), (40, .42)], f), 0, 0), hands={'L': (*(ph(f) + V((.03, 0, -.07))), 1), 'R': (*cp(f), 1)}, elbow={'L': .5, 'R': .5}), L, k=2.4)
    follow(cup('e9e2d0'), lambda f: cp(f) + V((0, -.03, .06)), n); follow(phone3(1.5), ph, n, lambda f: math.pi); lamp('phl', (0, .6, 1.75), 4, (.6, .75, 1), .1)
    door_lights(); camera([(0, (0, -5.4, 2.78), (0, 1.16, 2.64), 68), (n, (0, -5.0, 2.74), (0, 1.16, 2.62), 68)], n, 4); finish(.4, .3)


def s11(n):   # Leo is already there; Sam lights up, comes down and holds out the cup, as at the party
    swing(doorway(lambda f: 1), lambda f: 1, n); leo, sam = who('leo'), who('sam'); L = V((-2.4, -2.4, 2.6))
    yaw0, sy = DOWN + .15, DOWN - .25
    seen = lambda f: track([(14, 0), (28, 1)], f); joy = lambda f: track([(16, 0), (28, 1), (46, 1), (58, 0)], f)
    up = lambda f: track([(56, 0), (76, 1)], f); take = lambda f: track([(86, 0), (102, 1)], f)
    mixv = lambda p, q, k: tuple(x + (y - x) * k for x, y in zip(p, q))
    offer = V((.06, .14, 1.30)); got = lambda f: track([(104, 0), (117, 1)], f)
    def lp(f):
        k = up(f); look = track([(18, 0), (30, 1), (52, 1), (66, 0)], f)
        a = sit(-.18, .62, yaw0, 1.76, seat=.40, fwd=.40, lean=.12 - .10 * joy(f))
        b = stand(-.38, .28, 0, 0, wide=.10)
        P = {q: a[q] for q in ('hip', 'yaw')}; P['pos'] = mixv(a['pos'], b['pos'], k); P['feet'] = {q: mixv(a['feet'][q], b['feet'][q], k) for q in 'LR'}
        P['yaw'] = yaw0 * (1 - k); P['hip'] = .012 * k
        P['lean'] = a['lean'] * (1 - k) + .40 * math.sin(math.pi * k) + .06 * take(f)
        P['head'] = (-.15 * look - .05 * k, 1.9 * look * (1 - k), 0)
        knees = {'R': V((-.34, .24, .62)), 'L': V((.0, .26, .62))}
        wave = V((.12, .66, 1.52 + .05 * math.sin(f * .7)))
        hands = {q: tuple(knees[q]) + (1 - k,) for q in 'LR'}
        if look > 0 and k == 0: hands['L'] = tuple(knees['L'].lerp(wave, joy(f)))
        if take(f) > 0: hands['R'] = (*(offer + V((-.09, -.04, -.02))).lerp(V((-.17, .12, 1.22)), got(f)), take(f))
        P['hands'] = hands; P['elbow'] = {'L': .6, 'R': .5}; return P
    act(leo, n, lp, L, k=2.6)
    w = Walk([(.46, 1.22), (.46, .28)], [(56, 0), (82, .94)], .32, ground=lambda x, y: .40 if y > .55 else 0)
    chest = lambda f, pos: V(pt(pos[0], pos[1], sy, .30, -.18, pos[2] + 1.28))
    def sp(f):
        P = stand(.46, 1.22, .40, sy) if f <= 56 else (dict(w(f)) if f < 80 else stand(.46, .28, 0, DOWN - math.pi / 2 * track([(80, 0), (90, 1)], f)))
        pos = P['pos']; yaw = P['yaw']
        high = {q: V(pt(pos[0], pos[1], yaw, .18, s_ * .40, pos[2] + 2.20)) for q, s_ in (('L', 1), ('R', -1))}
        hold = V(pt(pos[0], pos[1], yaw, .30, -.18, pos[2] + 1.28)).lerp(offer + V((.04, .04, 0)), track([(82, 0), (96, 1)], f))
        hands = {'R': tuple(hold.lerp(high['R'], joy(f)).lerp(V((.34, .40, 1.00)), got(f)))}
        if joy(f) > 0: hands['L'] = (*high['L'], joy(f))
        elif f < 20: hands['L'] = (*V(pt(pos[0], pos[1], yaw, .30, .14, pos[2] + 1.12)), 1)
        P['hands'] = hands; P['elbow'] = {'L': .8 if joy(f) > .5 else .4, 'R': .8 if joy(f) > .5 else .4}
        P['hip'] = P.get('hip', .012) + .035 * abs(math.sin(f * .45)) * joy(f); P['lean'] = -.16 * joy(f); P['head'] = (track([(8, .4), (22, -.15), (52, -.1), (60, .1), (90, .05)], f), 0, .12 * joy(f)); return P
    act(sam, n, sp, L, k=2.4)
    follow(cup('e9e2d0'), lambda f: V((leo if f > 103 else sam).log['hands'][f][1]) + V((0, -.03, .06)), n)
    follow(phone3(1.5), lambda f: V(sam.log['hands'][f][0]) + V((0, -.05, .06)) if f < 18 else V((-9, 0, 1)), n, lambda f: math.pi)
    door_lights(); camera([(0, (.1, -8.5, 2.7), (.1, .6, 1.41), 68), (80, (.1, -8.4, 2.68), (.1, .6, 1.40), 68), (104, (.05, -6.6, 2.15), (.05, .5, 1.22), 68), (n, (.05, -6.5, 2.12), (.05, .5, 1.21), 68)], n, 4); finish(.4, .3)


def s12(n):   # and they carry it together
    morning(False, 41); L = V((-2.6, -2.6, 2.8)); place('van', lambda: bread_van(sign=False), (2.9, 1.55, 0), math.radians(30))
    leo, sam = who('leo'), who('sam'); ang = .30; u = V((math.cos(ang), math.sin(ang), 0)); side = V((-u.y, u.x, 0)); c0 = V((-.40, -.50, 0))
    walk = lambda q: Walk([tuple((c0 + u * (q * .95 - .5))[:2]), tuple((c0 + u * (q * .95 + .5))[:2])], [(-12, 0), (n + 12, 1.0)], .30)
    ws, wl = walk(-1), walk(1); mid = lambda f: c0 + u * (ws.dist(f) - .5)
    for p, w, q in ((sam, ws, -1), (leo, wl, 1)):
        grip = lambda f, s_, q=q: (*(mid(f) + u * q * .66 + side * s_ * (-q) * .18 + V((0, 0, .94))), 1)
        def pose(f, w=w, q=q, grip=grip):
            P = dict(w(f))
            if q > 0: P['yaw'] += math.pi; P['feet'] = {k: (v[0], v[1], v[2], v[3] + math.pi, 0) for k, v in P['feet'].items()}; P['feet'] = {'L': P['feet']['R'], 'R': P['feet']['L']}
            return {**P, 'lean': .05, 'head': (-.05, 0, 0), 'hands': {'L': grip(f, 1), 'R': grip(f, -1)}, 'elbow': {'L': .5, 'R': .5}}
        act(p, n, pose, L, k=2.6)
        for s_, k_ in (('L', 1), ('R', -1)): near(p, s_, lambda f, k_=k_, grip=grip: grip(f, k_)[:3], range(n))
    big = place('bigbox', lambda: (box('bb', (1.28, .50, .56), (0, 0, 0), mat('carton', C('a87c48'), .9, .12, 6, .15), bevel=.02), box('bbt', (1.29, .10, .012), (0, 0, .282), mat('tape', C('d9c28e'), .45, .05, 5, 0)), box('bbf', (.012, .10, .22), (-.645, 0, .17), bpy.data.materials['tape'])), (0, 0, 1))
    big.rotation_euler[2] = ang; follow(big, lambda f: mid(f) + V((0, 0, 1.02 + .012 * math.sin(f * .4))), n, lambda f: ang)
    for x, y, s, a in ((-1.6, 2.2, 1.1, .2), (-1.0, 2.35, .8, -.3)): carton((x, y, 0), s, a)
    lamp('sunup', (1.6, -.4, 3.6), 220, (1, .62, .30), .4); key_light((-3.4, -3.6, 3.0), 460, (1, .74, .48)); fill_light((3.6, -3.0, 2.4), 200); carton((1.2, -1.7, 0), .8, .4)
    camera([(0, (-.2, -9.4, 2.6), (-.2, 0, 1.22), 52), (n, (-.1, -9.9, 2.75), (0, 0, 1.28), 52)], n, 4); finish(.45, .45)
