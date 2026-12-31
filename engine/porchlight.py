"""THE PORCH LIGHT. A father leaves the light on every night until his son is home. SHOTS = name, first frame, last frame + 1."""
from sets import *
LEN = [('s01', 84), ('s02', 40), ('s03', 84), ('s04', 128), ('s05', 62), ('s06', 84), ('s07a', 44), ('s07b', 44), ('s07c', 44), ('s08', 84), ('s09', 96), ('s10', 34), ('s11', 116), ('s12', 122), ('s13', 74), ('s14', 170)]
SHOTS, _a = [], 0
for _n, _l in LEN: SHOTS.append((_n, _a, _a + _l)); _a += _l
Y, G, BLUE = C('dba02a'), C('4f6b46'), C('27364f'); LP = V(LAMP); UP = math.pi / 2; DOWN = -math.pi / 2; CAST = {}


def who(k, **o):
    """The same two people through the years: yellow and a cowlick for the son, green and a flat cap for the father."""
    P = dict(kid=lambda: Person('son', 1.12, child=True, top=Y, hair='cowlick', sleeve=.42, pack=C('8c3b2b'), **o),
             teen=lambda: Person('son', 1.66, top=Y, hair='cowlick', hood=True, phones=C('2f3d57'), **o),
             man=lambda: Person('son', 1.78, top=BLUE, hair='cowlick', scarf=Y, coat=.13, **o),
             home=lambda: Person('son', 1.78, top=Y, hair='cowlick', collar=True, **o),
             dad=lambda: Person('dad', 1.76, top=G, hair='sides', hat=('cap', C('6b5a45')), collar=True, legs=C('3a3530'), **o),
             old=lambda: Person('dad', 1.70, top=G, hair='sides', white=True, hat=('cap', C('6b5a45')), collar=True, legs=C('3a3530'), **o))[k]()
    CAST[k] = P; return P


def act(p, n, fn, lampat=None, on=lambda f: 1, k=2.3, cool=.55, amp=1, seed=0, cooldir=(-1, -.45, .35)):
    """Pose every frame, then point the bright edge at the lamp."""
    for f in range(0, n + 2): p.pose(f, breathe(fn(f), f, amp, seed))
    at = lampat if callable(lampat) else (lambda f: lampat)
    if lampat is not None:
        d = lambda f: V(at(f)) - V(p.log['head'][f]) + V((0, 0, .4)); p.rimlight(lambda f: (d(f), on(f) * k * min(1, (3.6 / max(1.2, d(f).length)) ** .9)), n)
    p.rimlight(lambda f: (cooldir, cool), n, 'cool'); return p


H = lambda p, f: V(p.log['head'][f])
hand = lambda p, k: (lambda f: V(p.log['hands'][f][k == 'R']))
snap = lambda a, w=2: (lambda f: min(1, max(0, (f - a) / w)))
WIDE = lambda n, a=0, b=1: [(0, (-1.30 + .06 * a, -14.4 + .9 * a, 1.22), (.10, -1.4, 2.12), 38), (n, (-1.30 + .06 * b, -14.4 + .9 * b, 1.22), (.10, -1.4, 2.12), 38)]


def s01(n):   # a small boy, a dark house; the lamp comes on for him
    night(1.35); stars(); on = snap(27); house('summer', on, n, .0001 + .55, power=230); kid = who('kid')
    w = Walk([(.10, -9.4), (0, -1.0)], [(-14, 0), (34, 1.55), (n + 2, 5.3)], .40, porch_ground, .045, .06)
    act(kid, n, lambda f: {**w(f, .03, track([(34, .03), (48, .20)], f), track([(34, .35), (48, .8)], f)), 'head': (track([(20, .22), (32, -.22), (48, -.05)], f), 0, 0)}, LP, on, 2.6)
    dad = who('dad'); act(dad, n, lambda f: stand(-.10, .30, DECK, DOWN), LP, on); dad.obj.hide_render = True
    c = camera(WIDE(n), n, 4); h = halo('halo', LP, 2.4, (1, .55, .22), .30, c); key(h.active_material.node_tree.nodes['pow'].outputs[0], 'default_value', lambda f: .30 * on(f), n); finish(.35, .55)


def s02(n):   # inside: father's hand leaves the switch, he looks out
    hall(n, lambda f: 1, lambda f: 1); dad = who('dad')
    act(dad, n, lambda f: stand(-.20, -.62, 0, UP + .12, lean=.05, twist=track([(8, -.05), (26, .30)], f), head=(track([(6, .06), (24, -.05)], f), track([(4, -.10), (24, .55)], f), 0), hands={'R': track([(4, (.0, -.085, 1.215, 1)), (24, (.12, -.42, .92, .6))], f)}, elbow={'R': .5}), (-1.02, -.1, 1.75), k=2.4, cool=.25, cooldir=(1, -.6, .4))
    camera([(0, (1.25, -2.05, 1.42), (-.30, -.15, 1.36), 40), (n, (1.05, -1.95, 1.42), (-.42, -.15, 1.38), 40)], n, 3.5); finish(.3, .35)


def s03(n):   # he runs up the steps; a hand on his hair
    night(1.35); stars(); house('summer', lambda f: 1, n, .8, door=lambda f: math.radians(track([(0, 60), (16, 96)], f)), power=230); kid = who('kid'); dad = who('dad')
    w = Walk([(.02, -3.6), (.12, -1.06)], [(-6, 0), (36, 2.54)], .40, porch_ground, .045, .07)
    act(kid, n, lambda f: {**w(f, .03, .16, .75), 'head': (track([(16, -.10), (36, -.42)], f) + .07 * math.sin((f - 46) * .55) * (46 < f < 70), 0, .06 * math.sin((f - 46) * .55) * (46 < f < 70)), 'yaw': UP}, LP, k=2.6)
    top = lambda f: H(kid, f) + V((-.02, .035 + .02 * math.sin((f - 46) * .55) * (46 < f < 70), kid.rh * .93))
    act(dad, n, lambda f: stand(.10, -.44, DECK, DOWN, wide=.07, lean=track([(16, .03), (40, .30), (72, .30), (84, .2)], f), round=.10, hip=track([(16, .012), (40, .10)], f), head=(track([(10, .15), (40, .42)], f), 0, 0), hands={'R': (*top(f), track([(24, 0), (43, 1), (70, 1), (84, .55)], f)), 'L': (.42, -.62, 1.16, track([(24, 0), (44, .8)], f))}, elbow={'R': .55, 'L': .6}), LP, k=2.4)
    c = camera([(0, (-2.15, -4.5, 1.22), (.05, -1.2, 1.55), 40), (n, (-1.75, -3.75, 1.32), (.10, -.85, 1.48), 44)], n, 3.2); halo('halo', LP, 2.0, (1, .55, .22), .20, c); finish(.35, .45)


def s04(n):   # rain; a teenager walks past him
    night(.95, .8); house('rain', lambda f: 1, n, .8, door=lambda f: math.radians(100), power=230); flakes(n, 2600, size=.0022, speed=8, streak=.32); son = who('teen'); dad = who('dad')
    w = Walk([(.02, -4.0), (.05, -1.55), (-.12, -.55), (-.12, .6)], [(-8, 0), (50, 2.62), (86, 2.62), (n + 2, 4.75)], .60, porch_ground)
    act(son, n, lambda f: {**w(f, .02, .06, .28), 'round': .16, 'head': (track([(0, .42), (52, .40), (60, .18), (84, .22), (96, .40)], f), track([(50, 0), (60, -.42), (84, -.42), (96, 0)], f), 0)}, LP, k=2.5, amp=.6)
    act(dad, n, lambda f: stand(.66, -.62, DECK, math.radians(track([(0, 236), (50, 232), (88, 200), (118, 165)], f)), wide=.07, lean=.05, round=.10, head=(track([(0, .10), (100, .12), (124, .34)], f), track([(0, 0), (90, 0)], f), 0), hands={'R': (*V((.32, -1.02, DECK + 1.30)), track([(6, 0), (24, .95), (92, .95), (118, 0)], f))}, elbow={'R': .4}), LP, k=2.4, seed=2)
    c = camera([(0, (-2.2, -4.7, 1.42), (.10, -1.1, 1.72), 40), (n, (-1.85, -4.0, 1.50), (.20, -.85, 1.74), 43)], n, 3.2); halo('halo', LP, 2.2, (1, .55, .22), .24, c); finish(.35, .45)


def s05(n):   # off ... and on again
    st = lambda f: 1 - track([(13, 0), (16, 1)], f) + track([(44, 0), (47, 1)], f); hall(n, st, st); son = who('teen'); dad = who('dad'); up, dn = (0, -.072, 1.262), (0, -.072, 1.216)
    act(son, n, lambda f: stand(-.42, -.66, 0, UP - .35, lean=.04, hands={'R': (*track([(0, (-.12, -.35, 1.12)), (9, (0, -.080, 1.292)), (15, (0, -.076, 1.205)), (22, (-.10, -.30, 1.05)), (30, (-.5, -.75, .9))], f), 1)}, elbow={'R': .3}), (-1.02, -.1, 1.75), st, k=1.0, cool=.25, cooldir=(1, -.5, .5))
    act(dad, n, lambda f: stand(.52, -.62, 0, UP + .45, lean=.04, hands={'L': (*track([(24, (.60, -.62, .95)), (38, (.02, -.080, 1.190)), (46, (.0, -.076, 1.276)), (54, (.02, -.085, 1.276)), (62, (.10, -.16, 1.20))], f), 1)}, elbow={'L': .3}), (-1.02, -.1, 1.75), st, k=1.0, cool=.25, cooldir=(1, -.5, .5))
    camera([(0, (.16, -.98, 1.30), (.02, 0, 1.25), 52), (n, (.12, -.90, 1.29), (.02, 0, 1.25), 52)], n, 4); finish(.3, .45)


def s06(n):   # he leaves; the father keeps his hand up
    night(1.5); stars(); house('summer', lambda f: 1, n, .8, door=lambda f: math.radians(100), power=230); son = who('man'); dad = who('dad')
    w = Walk([(0, -3.2), (0, -14)], [(-20, 0), (n + 20, 5.6)], .70, porch_ground); act(son, n, lambda f: w(f, .02, .05, .25), LP, k=2.4, cool=.8, cooldir=(-1, .3, .4)); sc = suitcase(); follow(sc, hand(son, 'R'), n, lambda f: DOWN)
    act(dad, n, lambda f: stand(.34, -1.52, DECK, DOWN, wide=.07, lean=.03, round=.14, head=(.10, .12, 0), hands={'R': (.10 + .06 * math.sin(f * .42) * (f < 50), -1.80, DECK + 1.60, track([(0, 1), (54, 1), (84, .72)], f))}, elbow={'R': .7}), LP, k=2.6, cool=.5)
    camera([(0, (1.02, -.16, 2.16), (-.12, -5.2, 1.12), 25), (n, (.92, -.24, 2.18), (-.12, -5.2, 1.16), 25)], n, 3.2); finish(.35, .55)


def empty(n, season, a, b):   # nobody comes; the light stays on
    night(1.35 if season != 'rain' else .9); season != 'rain' and stars(); house(season, lambda f: 1, n, 1, power=230)
    if season == 'rain': flakes(n, 2600, size=.0022, speed=8, streak=.32)
    if season == 'snow': flakes(n)
    dad = who('dad'); act(dad, n, lambda f: stand(-1.60 + .0, -.55, DECK - .40, DOWN, round=.2, head=(.12, -.25, 0)), LP); ch = mat('chr', C('5c4632'), .6, .1, 5, .1); box('chs', (.5, .5, .06), (-1.60, -.50, DECK + .46), ch); box('chb', (.5, .06, .7), (-1.60, -.22, DECK + .8), ch)
    for f in range(0, n + 2): dad.pose(f, breathe(dict(pos=(-1.60, -.48, DECK - .30), yaw=DOWN, feet={'L': (-1.52, -.92, DECK, DOWN, 0), 'R': (-1.68, -.92, DECK, DOWN, 0)}, lean=.02, round=.22, head=(.16, .15, 0), hands={'L': (-1.52, -.86, DECK + .60), 'R': (-1.68, -.86, DECK + .60)}), f))
    c = camera(WIDE(n, a, b), n, 4); halo('halo', LP, 2.4, (1, .55, .22), .30, c); finish(.35, .55)
def s07a(n): empty(n, 'summer', 1, 1.35)
def s07b(n): empty(n, 'rain', 1.35, 1.7)
def s07c(n): empty(n, 'snow', 1.7, 2.05)


def s08(n):   # his own home: nobody left a light on
    st = snap(46); flat(n, st, lambda f: track([(0, 1), (40, .85)], f)); wl = mat('swp', C('c9cdd4'), .4, 0, 1, 0); m = who('man')
    piv = link(bpy.data.objects.new('p', None)); k = len(bpy.data.objects); a = set(bpy.data.objects); switch((0, 0, 1.22), st, n, wl, wl); [setattr(o, 'parent', piv) for o in set(bpy.data.objects) - a if o.parent is None]; piv.location = (2.30, -.55, 0); piv.rotation_euler[2] = DOWN + math.pi
    piv.rotation_euler[2] = -UP
    w = Walk([(1.95, -2.7), (1.72, -.72)], [(-10, 0), (30, 1.99)], .62); act(m, n, lambda f: {**w(f, .015, .05, .22), 'yaw': track([(26, math.radians(97)), (40, math.radians(40)), (58, math.radians(40)), (76, math.radians(150))], f) if f > 26 else w(f)['yaw'], 'head': (track([(0, .15), (40, .05), (54, .10), (78, .38)], f), 0, 0), 'round': track([(50, .06), (80, .22)], f), 'hands': {'R': (*track([(28, (1.9, -.9, 1.0)), (42, (2.215, -.55, 1.18)), (48, (2.215, -.55, 1.245)), (54, (2.20, -.56, 1.245)), (70, (1.9, -.8, .9))], f), track([(28, 0), (40, 1), (54, 1), (72, 0)], f))}}, lambda f: (.55, -1.0, 2.3) if f > 45 else (2.4, -2.4, 1.6), lambda f: .9 if f < 46 else 1, k=1.7, cool=.9, cooldir=(-1, .5, .3))
    m.rimlight(lambda f: (V((.55, -1.0, 2.3)) - H(m, f) if f > 45 else V((.5, -1, .3)), 1.5), n, col=(.86, .92, 1))
    camera([(0, (-.90, -4.95, 1.42), (.80, -.4, 1.32), 26), (n, (-.78, -4.60, 1.42), (.76, -.4, 1.32), 26)], n, 4); finish(.35, .55)


def s09(n):   # snow; for the first time the house is dark
    night(1.75); stars(120); house('snow', lambda f: 0, n, .0001, power=1); flakes(n); m = who('man', snowy=.35)
    w = Walk([(.22, -9.6), (.06, -4.0)], [(-16, 0), (56, 2.9)], .58, lambda x, y: porch_ground(x, y) + .02); act(m, n, lambda f: {**w(f, .02, .06, .22), 'head': (track([(40, .24), (66, -.20)], f), 0, 0), 'round': .06}, None, cool=1.5, cooldir=(-1, -.3, .45)); sc = suitcase(); gh = lambda f: hand(m, 'R')(f)
    drop = lambda f: ease((f - 74) / 7) if f < 81 else 1; g0 = gh(74); follow(sc, lambda f: gh(f) if f < 74 else V((g0.x, g0.y, g0.z + (.455 - g0.z) * drop(f))), n, lambda f: UP, lambda f: .0 if f < 74 else .06 * drop(f))
    camera([(0, (-1.30, -14.2, 1.22), (.10, -1.4, 2.12), 38), (n, (-1.12, -12.6, 1.22), (.10, -1.4, 2.12), 38)], n, 4); finish(.35, .75)


def s10(n):   # the bulb is dead
    night(2.0); house('snow', lambda f: .10 * (f in (6, 7, 13, 14, 15)), n, .0001, power=230); flakes(n, 500, ((-1, 2.4), (-2.6, -.6), (1.6, 3.4)), .006, .5); camera([(0, (.42, -1.72, 2.36), (.90, -.28, 2.60), 62), (n, (.46, -1.60, 2.37), (.90, -.28, 2.59), 62)], n, 2.8); snow_cap((.24, .24), (.92, -.30, LAMP[2] + .125), bpy.data.materials['snowm'], 2, .05); finish(.4, .9)


def s11(n):   # a small light rises: he is standing there himself
    night(1.35); on = lambda f: ease((f - 10) / 22); house('snow', lambda f: 0, n, .0001, power=1); flakes(n, 700); d = who('old', snowy=1.0); P = V((.34, -1.42, DECK)); hx = lambda f: track([(0, (.18, -1.72, DECK + .74)), (12, (.18, -1.72, DECK + .74)), (46, (.12, -1.80, DECK + 1.42)), (n, (.12, -1.80, DECK + 1.40))], f)
    act(d, n, lambda f: stand(P.x, P.y, P.z, DOWN - .22, wide=.075, hip=.045, lean=track([(0, .20), (46, .12)], f), round=.42, head=(track([(0, .55), (20, .50), (50, .10)], f), -.12, 0), hands={'R': (*V(hx(f)), 1), 'L': (P.x + .24, P.y - .26, DECK + .86, 1)}, elbow={'R': .5, 'L': .5}), lambda f: V(hx(f)) - V((0, .02, .17)), on, k=2.5, cool=.9, amp=1.6)
    lt = lantern(n, on, 46); follow(lt, hand(d, 'R'), n, tilt=lambda f: .05 * math.sin(f * .16)); cn = cane(); lh = hand(d, 'L'); follow(cn, lambda f: lh(1) + V((0, 0, .0)), n, lambda f: DOWN)
    c = camera([(0, (-1.35, -5.7, .92), (.22, -1.5, 1.66), 42), (n, (-.95, -4.35, 1.12), (.22, -1.5, 1.72), 46)], n, 2.8); hl = halo('halo', (0, 0, 0), 1.3, (1, .52, .20), .3, c); follow_h = [(setattr(hl, 'location', hand(d, 'R')(f) - V((0, 0, .17))), hl.keyframe_insert('location', frame=f)) for f in range(0, n + 2)]; key(hl.active_material.node_tree.nodes['pow'].outputs[0], 'default_value', lambda f: .34 * on(f), n); finish(.4, .75)


def s12(n):   # "Not long."
    night(1.35); house('snow', lambda f: 0, n, .0001, power=1); flakes(n, 700); d = who('old', snowy=1.0); m = who('man', snowy=.35); lp = lambda f: V((.02, -1.70, DECK + 1.02)) + V((0, 0, .012 * math.sin(f * .07)))
    act(d, n, lambda f: stand(.40, -1.30, DECK, math.radians(205), wide=.075, hip=.045, lean=.12, round=.42, head=(track([(0, .05), (56, .05), (70, .14), (110, .02)], f), .0, .05 * math.sin((f - 62) * .5) * (62 < f < 76)), hands={'R': (*lp(f), 1), 'L': (.50, -1.60, DECK + .86, 1)}, elbow={'R': .3, 'L': .5}), lambda f: lp(f) - V((0, 0, .17)), k=2.6, cool=.7, amp=1.4)
    sh = lambda f: V(d.log['head'][f]) + V((-.10, -.10, -.262)); act(m, n, lambda f: stand(-.44, -1.42, DECK, math.radians(12), wide=.07, lean=track([(0, .05), (80, .13)], f), head=(track([(0, .16), (30, .20), (84, .26)], f), 0, 0), hands={'L': (*(sh(f) + V((0, 0, .035 * abs(math.sin((f - 84) * .30)) * (84 < f < 106)))), track([(64, 0), (84, 1)], f))}, elbow={'L': .5}), lambda f: lp(f) - V((0, 0, .17)), k=2.6, cool=.9, seed=3)
    lt = lantern(n, lambda f: 1, 46); follow(lt, hand(d, 'R'), n); cn = cane(); lh = hand(d, 'L'); follow(cn, lambda f: lh(1), n, lambda f: math.radians(205))
    c = camera([(0, (-.15, -4.15, 1.72), (.0, -1.35, 1.74), 48), (n, (.05, -3.75, 1.74), (.02, -1.35, 1.76), 50)], n, 2.8); halo('halo', lp(0) - V((0, 0, .17)), 1.1, (1, .52, .20), .22, c); finish(.4, .65)


def s13(n):   # a new bulb
    on = snap(40); night(1.35); house('snow', on, n, .5, power=230); flakes(n, 700); d = who('old'); m = who('man'); cr = mat('crate', C('6b4b33'), .8, .15, 5, .3, (6, 1, 1)); box('crate', (.52, .44, .30), (.62, -.74, DECK + .15), cr); B = V(LAMP); lp = V((1.42, -1.02, DECK + 1.12))
    tw = lambda f: .018 * math.sin(f * .55) * (f < 34); act(m, n, lambda f: stand(.62, -.74, DECK + .30, math.radians(48), wide=.065, head=(track([(0, -.55), (44, -.50), (64, -.12)], f), track([(46, 0), (64, -.5)], f), 0), hands={'R': (*track([(0, (B.x - .035 + 0, B.y - .02, B.z - .075)), (38, (B.x - .035, B.y - .02, B.z - .070)), (58, (.95, -.85, DECK + 1.35))], f)[:2], track([(0, B.z - .085), (38, B.z - .080), (58, DECK + 1.45)], f) + tw(f), track([(38, 1), (60, .3)], f)), 'L': (B.x - .16, B.y + .10, B.z - .02 , track([(36, .9), (56, 0)], f))}, elbow={'R': .6, 'L': .5}, lean=.03), lambda f: LP if f > 40 else lp - V((0, 0, .17)), k=2.5, cool=.7)
    act(d, n, lambda f: stand(1.58, -.78, DECK, math.radians(190), wide=.075, hip=.045, lean=.08, round=.36, head=(-.30, .1, 0), hands={'R': (*lp, 1), 'L': (1.62, -1.12, DECK + .86, 1)}, elbow={'R': .3, 'L': .5}), lambda f: LP if f > 40 else lp - V((0, 0, .17)), k=2.5, cool=.7, seed=1)
    lt = lantern(n, lambda f: 1 - .55 * on(f), 40); follow(lt, hand(d, 'R'), n); cn = cane(); lh = hand(d, 'L'); follow(cn, lambda f: lh(1), n, lambda f: math.radians(190))
    c = camera([(0, (-.55, -4.3, 1.50), (.98, -.80, 1.86), 40), (n, (-.30, -3.95, 1.52), (.98, -.80, 1.86), 41)], n, 3); hl = halo('halo', LP, 2.0, (1, .55, .22), .24, c); key(hl.active_material.node_tree.nodes['pow'].outputs[0], 'default_value', lambda f: .26 * on(f), n); finish(.4, .55)


def s14(n):   # the first night again, the other way round
    night(1.35); stars(); on = snap(44); house('summer', on, n, .55, door=lambda f: math.radians(track([(56, 0), (84, 98)], f)), power=230); d = who('old'); m = who('home')
    w = Walk([(.10, -9.4), (0, -3.2)], [(-10, 0), (34, 1.15), (50, 1.25), (n + 2, 4.4)], .34, porch_ground, .06, .035); cx = lambda f: w(f)
    def cp(f): q = w(f); y = q['yaw']; s = V((math.sin(y), -math.cos(y), 0)); return V((q['pos'][0], q['pos'][1], 0)) + s * .25 + V((math.cos(y), math.sin(y), 0)) * (.16 + .13 * math.sin(math.pi * w.dist(f) / w.st))
    act(d, n, lambda f: {**w(f, .012, .10, .22), 'round': .40, 'hip': w(f, .012)['hip'] + .03, 'head': (track([(34, .45), (52, -.05), (80, .02)], f), 0, 0), 'hands': {'R': (*(cp(f) + V((0, 0, .885))), 1)}, 'elbow': {'R': .4}}, LP, on, k=2.7, amp=1.2)
    cn = cane(); follow(cn, hand(d, 'R'), n, lambda f: UP)
    act(m, n, lambda f: stand(.02, track([(70, .25), (96, -.62)], f), DECK, DOWN, wide=.07, hands={'R': (-.36 + .07 * math.sin(f * .42) * (104 < f < 140), -.86, DECK + 1.68, track([(92, 0), (108, 1), (140, 1), (158, 0)], f))}, elbow={'R': .8}, head=(.12, 0, 0)), LP, on, k=2.5); m.obj.hide_render = True; m.obj.keyframe_insert('hide_render', frame=0); m.obj.hide_render = False; m.obj.keyframe_insert('hide_render', frame=58)
    c = camera([(0, *WIDE(n)[0][1:]), (n, (-1.10, -11.6, 1.24), (.10, -1.3, 2.14), 38)], n, 4); hl = halo('halo', LP, 2.4, (1, .55, .22), .30, c); key(hl.active_material.node_tree.nodes['pow'].outputs[0], 'default_value', lambda f: .30 * on(f), n); finish(.35, .55)
