"""THE PORCH LIGHT. A father leaves the light on every night until his son is home. SHOTS = name, first frame, last frame + 1."""
from sets import *
LEN = [('s01', 84), ('s02', 40), ('s03', 84), ('s04', 128), ('s05', 62), ('s06', 84), ('s07a', 44), ('s07b', 44), ('s07c', 44), ('s08', 84), ('s09', 96), ('s10', 34), ('s11', 116), ('s12', 122), ('s13a', 50), ('s13', 50), ('s14', 170)]
SHOTS, _a = [], 0
for _n, _l in LEN: SHOTS.append((_n, _a, _a + _l)); _a += _l
Y, G, BLUE = C('dba02a'), C('3f5440'), C('27364f'); WARM = dict(top=C('2a4a3a'), hat=('cap', C('4c4a4a'))); WBLUE = C('1f3a66'); LANT = {**WARM, 'top': C('22423a')}; LBLUE = C('1a3662')   # the same clothes close to a warm lamp: cooler paint, so they look the same
LP = V(LAMP); UP = math.pi / 2; DOWN = -math.pi / 2; CAST = {}


def who(k, **o):
    """The same two people through the years: yellow and a cowlick for the son, green and a flat cap for the father."""
    mk = lambda *a, **b: Person(*a, **{**b, **o})
    P = dict(kid=lambda: mk('son', 1.12, child=True, top=Y, hair='cowlick', sleeve=.42, pack=C('8c3b2b')),
             teen=lambda: mk('son', 1.66, top=Y, hair='cowlick', hood=True, phones=C('2f3d57')),
             man=lambda: mk('son', 1.78, top=BLUE, hair='cowlick', scarf=Y, coat=.13),
             home=lambda: mk('son', 1.78, top=WBLUE, hair='cowlick', scarf=Y),
             dad=lambda: mk('dad', 1.76, top=G, hair='sides', hat=('cap', C('6b5a45')), collar=True, legs=C('3a3530')),
             old=lambda: mk('dad', 1.70, top=G, hair='sides', white=True, hat=('cap', C('6b5a45')), collar=True, legs=C('3a3530')))[k]()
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
    moon()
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
    over = lambda f: top(f) + V(track([(0, (-.05, -.02, .13)), (36, (-.05, -.02, .13)), (46, (0, 0, 0))], f))   # first above the head, then down on it
    act(dad, n, lambda f: stand(.10, -.44, DECK, DOWN, wide=.07, lean=track([(16, .03), (40, .30), (72, .30), (84, .2)], f), round=.10, hip=track([(16, .012), (40, .10)], f), head=(track([(10, .15), (40, .42)], f), 0, 0), hands={'R': (*over(f), track([(16, 0), (34, 1)], f)), 'L': (.42, -.62, 1.16, track([(24, 0), (44, .8)], f))}, elbow={'R': .55, 'L': .6}), LP, k=2.4)
    c = camera([(0, (-2.15, -4.5, 1.22), (.05, -1.2, 1.55), 40), (n, (-1.75, -3.75, 1.32), (.10, -.85, 1.48), 44)], n, 3.2); halo('halo', LP, 2.0, (1, .55, .22), .20, c); finish(.35, .45)


def s04(n):   # rain; a teenager walks past him
    night(.95, .8); house('rain', lambda f: 1, n, .8, door=lambda f: math.radians(100), power=230); flakes(n, 2600, size=.0022, speed=8, streak=.32); son = who('teen'); dad = who('dad')
    w = Walk([(-.30, -4.0), (-.48, -1.75), (-.30, -.60), (-.05, .9)], [(-8, 0), (50, 2.72), (88, 2.72), (n + 2, 4.75)], .60, porch_ground)
    act(son, n, lambda f: {**w(f, .02, .06, .28), 'round': .16, 'head': (track([(0, .42), (52, .40), (60, .18), (84, .22), (96, .40)], f), track([(50, 0), (60, -.42), (84, -.42), (96, 0)], f), 0)}, LP, k=2.5, amp=.6)
    act(dad, n, lambda f: stand(1.12, -.78, DECK, math.radians(track([(0, 226), (50, 206), (88, 190), (118, 160)], f)), wide=.07, lean=.05, round=.10, head=(track([(0, .10), (100, .12), (124, .34)], f), track([(0, 0), (90, 0)], f), 0), hands={'R': (*V((.78, -.62 + .03 * math.sin(f * .4) * (f < 44), DECK + 1.46)), track([(4, 0), (20, .95), (56, .95), (80, 0)], f))}, elbow={'R': .4}), LP, k=2.4, seed=2)
    c = camera([(0, (-2.2, -4.7, 1.42), (.42, -1.1, 1.72), 38), (n, (-1.85, -4.1, 1.50), (.48, -.85, 1.74), 40)], n, 3.2); halo('halo', LP, 2.2, (1, .55, .22), .24, c); finish(.35, .45)


def s05(n):   # off ... and on again
    lamp('fill', (.9, -1.8, 2.1), 9, (.50, .62, 1), .9, 'AREA', (0, 0, 1.2)); lamp('warm', (-.9, -1.6, 1.9), 9, (1, .70, .42), .7, 'AREA', (0, 0, 1.2))
    st = lambda f: 1 - track([(13, 0), (16, 1)], f) + track([(44, 0), (47, 1)], f); hall(n, st, st); son = who('teen'); dad = who('dad'); up, dn = (0, -.072, 1.262), (0, -.072, 1.216)
    act(son, n, lambda f: stand(-.53, -.33, 0, UP - .35, lean=.04, hands={'R': (*track([(0, (-.17, -.17, 1.27)), (8, (-.034, -.095, 1.345)), (12, (-.034, -.095, 1.335)), (16, (-.034, -.095, 1.278)), (20, (-.06, -.12, 1.27)), (28, (-.26, -.30, 1.05)), (34, (-.5, -.5, .85))], f), 1)}, elbow={'R': .0}), (-1.02, -.1, 1.75), st, k=1.0, cool=.25, cooldir=(1, -.5, .5))
    act(dad, n, lambda f: stand(.53, -.31, 0, UP + .45, lean=.04, hands={'L': (*track([(22, (.45, -.40, .92)), (37, (.036, -.095, 1.140)), (43, (.036, -.095, 1.152)), (47, (.036, -.095, 1.202)), (54, (.036, -.095, 1.202)), (62, (.12, -.15, 1.14))], f), 1)}, elbow={'L': .0}), (-1.02, -.1, 1.75), st, k=1.0, cool=.25, cooldir=(1, -.5, .5))
    camera([(0, (.16, -.98, 1.30), (.02, 0, 1.25), 52), (n, (.12, -.90, 1.29), (.02, 0, 1.25), 52)], n, 4); finish(.3, .45)


def s06(n):   # he leaves; the father keeps his hand up
    night(1.5); stars(); house('summer', lambda f: 1, n, .8, door=lambda f: math.radians(100), power=42); son = who('man'); dad = who('dad', **WARM)
    w = Walk([(0, -3.2), (0, -14)], [(-20, 0), (n + 20, 5.6)], .70, porch_ground); act(son, n, lambda f: w(f, .02, .05, .25), LP, k=2.4, cool=.8, cooldir=(-1, .3, .4)); sc = suitcase(); follow(sc, hand(son, 'R'), n, lambda f: DOWN)
    act(dad, n, lambda f: stand(.34, -1.52, DECK, DOWN, wide=.07, lean=.03, round=.14, head=(.10, .12, 0), hands={'R': (-.12 + .07 * math.sin(f * .42) * (f < 50), -1.70, DECK + 1.72, track([(0, 1), (54, 1), (84, .72)], f))}, elbow={'R': .7}), LP, k=1.5, cool=.3)
    camera([(0, (1.00, -.10, 1.86), (-.80, -5.2, 1.28), 25), (n, (.90, -.18, 1.88), (-.80, -5.2, 1.32), 25)], n, 3.2); finish(.35, .55)


def empty(n, season, a, b):   # nobody comes; the light stays on; he grows old on his chair: looks up the road, leans on his knees, hugs himself in the cold
    night(1.35 if season != 'rain' else .9); season != 'rain' and stars(); yw = DOWN + .55; house(season, lambda f: 1, n, 1, power=230, chair=.55)
    if season == 'rain': flakes(n, 2600, size=.0022, speed=8, streak=.32)
    if season == 'snow': flakes(n)
    if season == 'summer': moon()
    dad = who('old') if season == 'snow' else who('dad', white=.30) if season == 'rain' else who('dad'); O = V((-1.60, -.50, DECK)); at = lambda f, s, z: tuple(O + V((math.cos(yw), math.sin(yw), 0)) * f + V((-math.sin(yw), math.cos(yw), 0)) * s + V((0, 0, z)))
    sit = lambda **k: dict(pos=(O.x, O.y, DECK - .30), yaw=yw, feet={'L': (*at(.45, .09, 0), yw + .1, 0), 'R': (*at(.45, -.09, 0), yw - .1, 0)}, **k)
    fn = dict(summer=lambda f: sit(lean=.02, round=.18, head=(.06, track([(4, .10), (22, -.50), (n, -.55)], f), 0), hands={'L': at(.36, .10, .60), 'R': at(.36, -.10, .60)}),
              rain=lambda f: sit(lean=track([(0, .34), (24, .42)], f), round=.34, head=(track([(0, .30), (26, -.05)], f), -.10, 0), hands={'L': at(.50, .03, .66), 'R': at(.50, -.03, .64)}, elbow={'L': .8, 'R': .8}),
              snow=lambda f: sit(lean=.12, round=.42, head=(.34, track([(10, 0), (32, -.30)], f), .02 * math.sin(f * 1.7)), hands={'L': at(.20, -.10, .98), 'R': at(.22, .09, .93)}, elbow={'L': .7, 'R': .7}))[season]
    act(dad, n, fn, LP, amp=1.4)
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


waits = lambda f: stand(.22, -1.42, DECK, DOWN - .22, wide=.075, hip=.045, lean=.20, round=.42, head=(.55, -.12, 0), hands={'R': (-.06, -1.66, DECK + .66, 1), 'L': (.46, -1.68, DECK + .86, 1)}, elbow={'R': .5, 'L': .5})   # the father in the dark, first moment of s11
def s09(n):   # snow; for the first time the house is dark
    night(1.75); stars(120); house('snow', lambda f: 0, n, .0001, power=1); flakes(n); m = who('man', snowy=.35); d = who('old', snowy=1.0, **WARM); act(d, n, waits, None, cool=.10, amp=1.6, cooldir=(-1, -.45, .35)); lt = lantern(n, lambda f: 0, 1); follow(lt, hand(d, 'R'), n); cn = cane(); lh = hand(d, 'L'); follow(cn, lambda f: lh(1), n, lambda f: DOWN)   # he is there all the time; nobody sees him yet
    w = Walk([(.22, -9.6), (.06, -4.0)], [(-16, 0), (56, 2.9)], .58, lambda x, y: porch_ground(x, y) + .02); act(m, n, lambda f: {**w(f, .02, .06, .22), 'head': (track([(40, .24), (66, -.20)], f), 0, 0), 'round': .06}, None, cool=1.5, cooldir=(-1, -.3, .45)); sc = suitcase(); gh = lambda f: hand(m, 'R')(f)
    drop = lambda f: ease((f - 74) / 7) if f < 81 else 1; g0 = gh(74); follow(sc, lambda f: gh(f) if f < 74 else V((g0.x, g0.y, g0.z + (.455 - g0.z) * drop(f))), n, lambda f: UP, lambda f: .0 if f < 74 else .06 * drop(f))
    camera([(0, (-1.30, -14.2, 1.22), (.10, -1.4, 2.12), 38), (n, (-1.12, -12.6, 1.22), (.10, -1.4, 2.12), 38)], n, 4); finish(.35, .75)


def s10(n):   # the bulb is dead
    night(2.0); house('snow', lambda f: .05 * (f in (6, 7, 13, 14, 15)), n, .0001, power=230); flakes(n, 500, ((-1, 2.4), (-2.6, -.6), (1.6, 3.4)), .006, .5); camera([(0, (.42, -1.72, 2.36), (.90, -.28, 2.60), 62), (n, (.46, -1.60, 2.37), (.90, -.28, 2.59), 62)], n, 2.8); finish(.4, .9)


def s11(n):   # a small light rises: he is standing there himself
    night(1.35); on = lambda f: ease((f - 10) / 22); house('snow', lambda f: 0, n, .0001, power=1); flakes(n, 700); d = who('old', snowy=1.0, **LANT); P = V((.22, -1.42, DECK)); hx = lambda f: track([(0, (-.06, -1.66, DECK + .66)), (12, (-.06, -1.66, DECK + .66)), (46, (-.18, -1.66, DECK + 1.30)), (n, (-.18, -1.66, DECK + 1.27))], f)
    act(d, n, lambda f: stand(P.x, P.y, P.z, DOWN - .22, wide=.075, hip=.045, lean=track([(0, .20), (46, .12)], f), round=.42, head=(track([(0, .55), (20, .50), (50, .10)], f), -.12, 0), hands={'R': (*V(hx(f)), 1), 'L': (P.x + .24, P.y - .26, DECK + .86, 1)}, elbow={'R': .5, 'L': .5}), lambda f: V(hx(f)) - V((0, .02, .17)), on, k=1.7, cool=.7, amp=1.6)
    lt = lantern(n, on, 14); follow(lt, hand(d, 'R'), n, tilt=lambda f: .05 * math.sin(f * .16)); cn = cane(); lh = hand(d, 'L'); follow(cn, lambda f: lh(1) + V((0, 0, .0)), n, lambda f: DOWN)
    c = camera([(0, (-.95, -5.8, .92), (.14, -1.5, 1.62), 40), (n, (-.50, -4.50, 1.12), (.14, -1.5, 1.66), 43)], n, 2.8); hl = halo('halo', (0, 0, 0), .62, (1, .52, .20), .3, c); follow_h = [(setattr(hl, 'location', hand(d, 'R')(f) - V((0, 0, .17))), hl.keyframe_insert('location', frame=f)) for f in range(0, n + 2)]; key(hl.active_material.node_tree.nodes['pow'].outputs[0], 'default_value', lambda f: .15 * on(f), n); finish(.4, .75)


def s12(n):   # "Not long."
    night(1.35); house('snow', lambda f: 0, n, .0001, power=1); flakes(n, 700); d = who('old', snowy=1.0, caps=(-1,), **LANT); m = who('man', snowy=.35, top=LBLUE); lp = lambda f: V((.02, -1.70, DECK + 1.02)) + V((0, 0, .012 * math.sin(f * .07)))
    act(d, n, lambda f: stand(.40, -1.30, DECK, math.radians(205), wide=.075, hip=.045, lean=.12, round=.42, head=(track([(0, .05), (56, .05), (70, .14), (110, .02)], f), .38, .05 * math.sin((f - 62) * .5) * (62 < f < 76)), hands={'R': (*lp(f), 1), 'L': (.50, -1.60, DECK + .86, 1)}, elbow={'R': .3, 'L': .5}), lambda f: lp(f) - V((0, 0, .17)), k=1.7, cool=.6, amp=1.4)
    # his near hand sweeps the snow off his father's near shoulder, twice, from the top down the sleeve
    top = V((-.004 * d.h, .066 * d.h, d.capz)); sh = lambda f: d.log['sp2'][f] @ top; q = lambda f: .5 - .5 * math.cos(max(0, min(1, (f - 86) / 24)) * 4 * math.pi)
    act(m, n, lambda f: stand(-.39, -1.42, DECK, math.radians(8), wide=.07, lean=track([(56, .05), (82, .23)], f), head=(track([(0, .16), (30, .18), (84, .10)], f), 0, 0), hands={'R': (*(sh(f) + V((-.035, -.050, .030)) + V((.015, -.035, -.11)) * q(f)), track([(62, 0), (84, 1)], f))}, elbow={'R': track([(60, .3), (66, .85), (76, .85), (86, .35)], f)}), lambda f: lp(f) - V((0, 0, .17)), k=1.7, cool=.7, seed=3); puff(n, sh(90), 88, d.mats[9])
    cp = ball('cap', 1, (0, 0, 0), d.mats[9]); cp.rotation_mode = 'QUATERNION'
    for f in range(0, n + 2): cp.location = sh(f); cp.rotation_quaternion = d.log['sp2'][f].to_quaternion(); cp.scale = V((.034, .034, .026)) * d.h * max(.001, 1 - .5 * ease((f - 88) / 6) - .5 * ease((f - 100) / 6)); [cp.keyframe_insert(k, frame=f) for k in ('location', 'rotation_quaternion', 'scale')]
    lt = lantern(n, lambda f: 1, 15); follow(lt, hand(d, 'R'), n); cn = cane(); lh = hand(d, 'L'); follow(cn, lambda f: lh(1), n, lambda f: math.radians(205))
    c = camera([(0, (-.22, -4.35, 1.74), (-.05, -1.35, 1.76), 44), (n, (-.05, -3.95, 1.76), (-.03, -1.35, 1.78), 46)], n, 2.8); halo('halo', lp(0) - V((0, 0, .17)), .50, (1, .52, .20), .18, c); finish(.4, .65)


def crate(X0, Y0):
    cr = mat('crate', C('6b4b33'), .8, .15, 5, .3, (6, 1, 1)); box('crate', (.50, .46, .30), (X0, Y0, DECK + .15), cr); [box('slat', (.52, .48, .012), (X0, Y0, DECK + z), cr) for z in (.095, .195)]


def s13a(n):   # close: a new bulb goes in, turn by turn; with the last turn it burns
    on = snap(37); night(1.35); h = house('snow', on, n, .0001, power=42); flakes(n, 500, ((-1, 2.4), (-2.6, -.6), (1.6, 3.4)), .006, .5); m = who('man', top=WBLUE); X0, Y0 = 1.26, -.58; crate(X0, Y0); B = V(LAMP)
    lift = lambda f: track([(0, (.10, -.13, -.20)), (11, (.0, .0, -.028))], f) if f < 12 else track([(12, (0, 0, -.028)), (36, (0, 0, 0))], f); a = lambda f: sum(ease((f - s) / 5) for s in (13, 22, 31)) - sum(ease((f - s) / 4) for s in (18, 27))   # turn, let go, turn, let go, turn
    spin = lambda f: 1.3 * sum(ease((f - s) / 5) for s in (13, 22, 31))
    for f in range(0, n + 2): h['bulb'].location = B + V(lift(f)); h['bulb'].rotation_euler[2] = spin(f); [h['bulb'].keyframe_insert(k, frame=f) for k in ('location', 'rotation_euler')]
    hd = lambda f: B + V(lift(f)) * (f < 37) + V((.036 * math.cos(1.6 * a(f) - 1.2), .036 * math.sin(1.6 * a(f) - 1.2), -.082 - .016 * (1 if 18 < f < 22 or 27 < f < 31 else 0))) + V(track([(39, (0, 0, 0)), (n, (.20, -.10, -.22))], f))
    act(m, n, lambda f: stand(X0, Y0, DECK + .30, math.radians(160), wide=.065, head=(-.42, 0, 0), hands={'L': (*hd(f), 1), 'R': (B.x + .30, B.y - .05, B.z - .95, 1)}, elbow={'R': .5, 'L': .6}, lean=.10), lambda f: LP if f > 36 else V((.2, -1.2, 1.8)), k=1.6, cool=.9)
    lamp('lanternlight', (.30, -1.15, DECK + 1.15), 60, (1, .56, .22), .05); camera([(0, (.40, -1.80, 2.34), (.95, -.28, 2.53), 56), (n, (.46, -1.66, 2.36), (.95, -.28, 2.53), 56)], n, 3.2); hl = halo('halo', LP, 1.2, (1, .55, .22), .24, bpy.context.scene.camera); key(hl.active_material.node_tree.nodes['pow'].outputs[0], 'default_value', lambda f: .10 * on(f), n); finish(.4, .55)


def s13(n):   # it burns; he lowers his arms, the father lowers the lantern, they look at each other
    night(1.35); house('snow', lambda f: 1, n, .0001, power=230); flakes(n, 700); d = who('old'); m = who('man', top=WBLUE); X0, Y0 = 1.36, -.66; crate(X0, Y0); B = V(LAMP); lp = V((.36, -1.06, DECK + 1.20))
    act(m, n, lambda f: stand(X0, Y0, DECK + .30, math.radians(track([(6, 146), (30, 184)], f)), wide=.065, head=(track([(0, -.42), (6, -.40), (30, .22)], f), 0, 0), hands={'L': (*track([(0, (B.x + .06, B.y - .05, B.z - .11)), (22, (X0 - .30, Y0 - .25, DECK + 1.20))], f), track([(4, 1), (30, 0)], f)), 'R': (B.x + .24, B.y + .02, B.z - .55, track([(2, 1), (24, 0)], f))}, elbow={'R': .5, 'L': .6}, lean=.05), LP, k=2.0, cool=.6)
    act(d, n, lambda f: stand(-.02, -1.02, DECK, math.radians(14), wide=.075, hip=.045, lean=.06, round=.34, head=(track([(0, -.42), (12, -.40), (32, -.30)], f), 0, 0), hands={'R': (.16, -1.36, DECK + .86, 1), 'L': (*V(track([(0, tuple(lp)), (6, tuple(lp)), (34, (.34, -1.04, DECK + .92))], f)), 1)}, elbow={'R': .4, 'L': .4}), LP, k=2.0, cool=.6, seed=1)
    lt = lantern(n, lambda f: .5, 30); follow(lt, hand(d, 'L'), n); cn = cane(); lh = hand(d, 'R'); follow(cn, lambda f: lh(1), n, lambda f: math.radians(14))
    c = camera([(0, (-.70, -4.75, 1.48), (.62, -.80, 1.86), 37), (n, (-.50, -4.45, 1.50), (.62, -.80, 1.86), 38)], n, 3); halo('halo', LP, 2.0, (1, .55, .22), .24, c); finish(.4, .55)


def s14(n):   # the first night again, the other way round
    night(1.35); stars(); moon(); on = snap(44); house('summer', on, n, .55, door=lambda f: math.radians(track([(56, 0), (84, 98)], f)), power=230); d = who('old'); m = who('home')
    w = Walk([(.10, -9.4), (0, -3.2)], [(-10, 0), (34, 1.15), (50, 1.25), (n + 2, 4.4)], .34, porch_ground, .06, .035); cx = lambda f: w(f)
    def cp(f): q = w(f); y = q['yaw']; s = V((math.sin(y), -math.cos(y), 0)); return V((q['pos'][0], q['pos'][1], 0)) + s * .25 + V((math.cos(y), math.sin(y), 0)) * (.16 + .13 * math.sin(math.pi * w.dist(f) / w.st))
    act(d, n, lambda f: {**w(f, .012, .10, .22), 'round': .40, 'hip': w(f, .012)['hip'] + .03, 'head': (track([(34, .45), (52, -.05), (80, .02)], f), 0, 0), 'hands': {'R': (*(cp(f) + V((0, 0, .885))), 1)}, 'elbow': {'R': .4}}, LP, on, k=2.7, amp=1.2)
    cn = cane(); follow(cn, hand(d, 'R'), n, lambda f: UP)
    act(m, n, lambda f: stand(.02, track([(70, .25), (96, -.62)], f), DECK, DOWN, wide=.07, hands={'R': (-.40 + .07 * math.sin(f * .42) * (104 < f < 140), -.86, DECK + 1.68, track([(92, 0), (108, 1), (140, 1), (158, 0)], f))}, elbow={'R': .8}, head=(.12, 0, 0)), LP, on, k=2.5); m.obj.hide_render = True; m.obj.keyframe_insert('hide_render', frame=0); m.obj.hide_render = False; m.obj.keyframe_insert('hide_render', frame=58)
    c = camera([(0, *WIDE(n)[0][1:]), (n, (-1.10, -11.6, 1.24), (.10, -1.3, 2.14), 38)], n, 4); hl = halo('halo', LP, 2.4, (1, .55, .22), .30, c); key(hl.active_material.node_tree.nodes['pow'].outputs[0], 'default_value', lambda f: .30 * on(f), n); finish(.35, .55)
