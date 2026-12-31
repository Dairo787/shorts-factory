"""Places. Each function builds one place and returns the handles a story needs (lamp, door, switch ...).
Seasons and weather are options, so one house can live through many years."""
from kit import *

DECK, DOOR_X, LAMP = .54, .0, (.92, -.30, .54 + 2.02)   # porch floor height, door centre, bulb position


def porch_ground(x, y):
    """Walking height: garden, three steps, porch deck."""
    if abs(x) < 3.1 and y > -1.92: return DECK
    if abs(x) < .95:
        if y > -2.24: return DECK * 2 / 3
        if y > -2.56: return DECK / 3
    return .035 if abs(x) < .62 and y > -9 else 0


def glass(name, col, power):
    """Lit window: warm at the bottom, uneven, like a curtain with a lamp behind it."""
    m = glow(name, col, power); nt = m.node_tree; N = nt.nodes; L = nt.links; e = N['Emission']; t = N.new('ShaderNodeTexCoord'); x = N.new('ShaderNodeTexNoise'); x.inputs['Scale'].default_value = 1.6
    s = N.new('ShaderNodeSeparateXYZ'); a = N.new('ShaderNodeMapRange'); a.inputs[1].default_value = -.7; a.inputs[2].default_value = .8; a.inputs[3].default_value = 1.5; a.inputs[4].default_value = .35
    v = N.new('ShaderNodeValue'); v.name = 'pow'; v.outputs[0].default_value = power; q = N.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; r = N.new('ShaderNodeMath'); r.operation = 'MULTIPLY'
    L.new(t.outputs['Object'], x.inputs[0]); L.new(t.outputs['Object'], s.inputs[0]); L.new(s.outputs[2], a.inputs[0]); L.new(a.outputs[0], q.inputs[0]); L.new(x.outputs[0], q.inputs[1]); L.new(q.outputs[0], r.inputs[0]); L.new(v.outputs[0], r.inputs[1]); L.new(r.outputs[0], e.inputs[1]); return m


def window(x, z, w, h, frame_m, pane_m, y=0, sill=True):
    box('pane', (w, .02, h), (x, y - .02, z), pane_m, bevel=0); t = .085
    for sx in (-1, 1): box('wf', (t, .09, h), (x + sx * (w / 2 + t / 2), y - .05, z), frame_m)
    for sz in (-1, 1): box('wf', (w + 2 * t, .09, t), (x, y - .05, z + sz * (h / 2 + t / 2)), frame_m)
    box('wm', (.035, .05, h), (x, y - .045, z), frame_m); box('wm', (w, .05, .035), (x, y - .045, z + h * .06), frame_m)
    if sill: box('sill', (w + .34, .17, .05), (x, y - .10, z - h / 2 - t - .02), frame_m)
    box('hood', (w + .30, .14, .06), (x, y - .08, z + h / 2 + t + .03), frame_m)


def tree(loc, h, m, seed, leaf=None, bend=.2):
    """Bare branching tree; leaf = material for small leaves."""
    rnd = random.Random(seed); vs, fs, tips = [], [], []
    def seg(p, d, r, l, n):
        q = p + d * l; r2 = r * .72; k = len(vs)
        for c, rr in ((p, r), (q, r2)):
            fr = frame(d, V((1, 0, .1)))
            vs.extend(c + fr @ V((rr * math.cos(a * math.pi / 3), 0, rr * math.sin(a * math.pi / 3))) for a in range(6))
        fs.extend((k + a, k + (a + 1) % 6, k + 6 + (a + 1) % 6, k + 6 + a) for a in range(6))
        if n == 0 or r2 < .006: tips.append(q); return
        for i in range(2 if n < 5 else 1 + (rnd.random() < .5) + (n < 6)):
            a = V((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(.25, .5))); seg(q, (d + a * (.42 if i else bend)).normalized(), r2 * (1 if i == 0 else .8), l * rnd.uniform(.74, .95), n - 1)
    seg(V(loc), V((0, 0, 1)), h * .035, h * .24, 8); o = mesh('tree', vs, fs, m, True)
    if leaf:
        lv, lf = [], []
        for t in tips:
            for _ in range(5):
                c = t + V((rnd.gauss(0, .12), rnd.gauss(0, .12), rnd.gauss(0, .10))); a, b = V((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized() * .05, V((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized() * .04; k = len(lv); lv += [c - a, c + b, c + a, c - b]; lf.append((k, k + 1, k + 2, k + 3))
        mesh('leaves', lv, lf, leaf)
    return o


def grass(area, n, m, h=.10, seed=1, avoid=lambda x, y: False):
    rnd = random.Random(seed); vs, fs = [], []; x0, x1, y0, y1 = area
    while len(fs) < n:
        x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
        if avoid(x, y): continue
        a = rnd.random() * 6.28; l = h * rnd.uniform(.5, 1.5); d = V((math.cos(a), math.sin(a), 0)); b = V((rnd.gauss(0, .4), rnd.gauss(0, .4), 0)) * l; k = len(vs); vs += [V((x, y, 0)) - d * .008, V((x, y, 0)) + d * .008, V((x, y, l)) + b]; fs.append((k, k + 1, k + 2))
    return mesh('grass', vs, fs, m)


def snow_cap(size, loc, m, seed=0, thick=.06):
    """Soft pillow of snow lying on a flat thing."""
    nx, ny = max(6, int(size[0] / .08)), max(4, int(size[1] / .08)); vs = []; rnd = random.Random(seed); ph = [rnd.random() * 6 for _ in range(4)]
    for i in range(nx + 1):
        for j in range(ny + 1):
            u, v = i / nx, j / ny; x, y = (u - .5) * size[0], (v - .5) * size[1]; e = min(u, 1 - u) * size[0], min(v, 1 - v) * size[1]; k = math.sqrt(min(1, e[0] / .07)) * math.sqrt(min(1, e[1] / .07)); vs.append((x, y, thick * k * (1 + .22 * math.sin(x * 5 + ph[0]) + .16 * math.sin(y * 7 + x * 3 + ph[1])) - .004))
    o = mesh('snow', vs, [(i * (ny + 1) + j, (i + 1) * (ny + 1) + j, (i + 1) * (ny + 1) + j + 1, i * (ny + 1) + j + 1) for i in range(nx) for j in range(ny)], m, True); o.location = loc; return o


def gable(x, y, w, h, m):
    """Closed triangle under a simple roof."""
    q = h + w * .5 * math.tan(.62); return mesh('gable', [(x + a, y + b, z) for b in (-2.45, 2.45) for a, z in ((-w / 2, h - .05), (w / 2, h - .05), (0, q))], [(0, 1, 2), (3, 5, 4)], m)


def house(season='summer', lamp_on=lambda f: 1, n=1, inside=1.0, door=lambda f: 0, power=95, chair=0):
    """Small wooden house with a porch, a garden path and a street. season: summer, rain or snow."""
    snow, rain = season == 'snow', season == 'rain'; rnd = random.Random(5)
    side = [mat(f'siding{i}', C(c), .78, .10, 3.5, .25, (.35, 1, 5), dirt=.58) for i, c in enumerate(('7f8b8a', '788583', '869290'))]
    trim = mat('trim', C('d8ccb4'), .7, .08, 5, .12, dirt=.42); deck = [mat(f'deck{i}', C(c), .38 if rain else .72, .16, 5, .3, (8, .6, 1)) for i, c in enumerate(('6b4b33', '604430', '755339'))]
    roof = mat('roof', C('3d3a40'), .85, .2, 9, .4); stone = mat('stone', C('77736c'), .30 if rain else .85, .16, 7, .5, bscale=14); soil = mat('soil', C('2c3322'), .9, .2, 5, .5)
    iron = mat('iron', C('1c1b1d'), .45, .05, 8, .05, metal=.6); wood = mat('doorwood', C('8a3f2a'), .5, .10, 4, .2, (6, 6, .7), dirt=.40); white = mat('snowm', (.80, .85, .95), .75, .03, 3, .35, bscale=30) if snow else None
    # wall of overlapping boards, with a gable
    for i in range(34):
        z = .30 + i * .165; lim = lambda q: max(0, min(3.2, (5.62 - q) / .5818 * 1.0)); a, b = lim(z - .092), lim(z + .092)
        for l0, r0, l1, r1 in ([(-a, a, -b, b)] if not DECK - .1 < z < DECK + 2.10 else [(-a, -.47, -b, -.47), (.47, a, .47, b)]) if a > .05 else []: o = mesh('board', [(l0, -.012, -.092), (r0, -.012, -.092), (r1, .010, .092), (l1, .010, .092), (l0, .012, -.092), (r0, .012, -.092)], [(0, 1, 2, 3), (4, 5, 1, 0)], side[rnd.randrange(3)]); o.location = (0, .0, z)
    [box('core', (2.68, .1, 3.6), (s * 1.81, .12, 1.8), side[0]) for s in (-1, 1)]; box('core', (.96, .1, 1.0), (0, .12, 3.14), side[0]); box('base', (6.5, .16, .34), (0, -.02, .13), stone)
    for x in (-3.2, 3.2): box('corner', (.14, .12, 3.5), (x, -.02, 1.95), trim)
    for s in (-1, 1):   # gable roof edge
        a = math.atan2(1.92, 3.3); box('eave', (4.15, .75, .10), (s * 1.72, -.22, 4.73), roof, (0, s * a, 0)); box('fascia', (4.02, .06, .20), (s * 1.725, -.60 - .004 * (s > 0), 4.68), trim, (0, s * a, 0))
        if snow: o = snow_cap((4.0, .78), (s * 1.74, -.24, 4.80), white, 3 + s, .12); o.rotation_euler = (0, s * a, 0)
    box('king', (.17, .07, .40), (0, -.612, 5.56), trim)
    # porch: deck, steps, posts, rail, roof
    for i in range(44): box('plank', (.139, 1.86, .045), (-3.03 + i * .141, -.98, DECK - .022), deck[rnd.randrange(3)], bevel=.006)
    box('apron', (6.2, .05, DECK - .06), (0, -1.86, DECK / 2 - .03), trim)
    for k in (1, 2):
        z = DECK * k / 3; y = -2.24 + (2 - k) * -.32 + .0; box('step', (1.9, .36, .05), (0, y + .16 - .0, z - .025), deck[k]); box('riser', (1.86, .03, z - .04), (0, y + .30, z / 2), trim)
        for x in (-.96, .96): box('string', (.05, .34, z), (x, y + .16, z / 2), trim)
    for x in (-3.0, -1.12, 1.12, 3.0): box('post', (.13, .13, 2.45), (x, -1.80, DECK + 1.22), trim); box('postcap', (.21, .21, .07), (x, -1.80, DECK + 2.42), trim); box('postfoot', (.20, .20, .16), (x, -1.80, DECK + .08), trim)
    for s in (-1, 1):
        for z in (.16, .88): box('rail', (1.76, .07, .06), (s * 2.06, -1.80, DECK + z), trim)
        for i in range(11): box('bal', (.035, .035, .68), (s * (1.26 + i * .16), -1.80, DECK + .52), trim, bevel=.004)
        if snow: snow_cap((1.74, .11), (s * 2.06, -1.80, DECK + .905), white, 9 + s, .05)
    box('beam', (6.35, .16, .22), (0, -1.80, DECK + 2.56), trim); box('proof', (6.7, 2.25, .08), (0, -.98, DECK + 2.86), roof, (math.radians(7), 0, 0)); box('ceil', (6.2, 1.8, .03), (0, -.92, DECK + 2.62), mat('ceilp', C('877d6d'), .8, .10, 3, .1))
    if snow: o = snow_cap((6.6, 2.1), (0, -1.0, DECK + 2.90), white, 21, .13); o.rotation_euler = (math.radians(7), 0, 0)
    # windows
    pane = glass('pane', (1, .47, .15), 2.0 * inside); dark = mat('darkpane', (.012, .018, .035), .12, 0, 1, 0, spec=.6)
    window(-1.95, DECK + 1.42, 1.05, 1.25, trim, pane); window(2.12, DECK + 1.42, .95, 1.25, trim, dark); window(0, 4.45, .72, .80, trim, dark)
    # door with a hinge on its left side
    dx = DOOR_X; w, h = .94, 2.08
    for x in (-1, 1): box('jamb', (.11, .14, h + .1), (dx + x * (w / 2 + .055), -.05, DECK + h / 2 + .03), trim)
    box('lintel', (w + .34, .15, .13), (dx, -.05, DECK + h + .10), trim).visible_shadow = False; hw = mat('hallw', C('8f7f5e'), .9, .07, 3, .08); [box('hallside', (.06, 2.2, 2.6), (dx + s * .72, 1.27, DECK + 1.3), hw, bevel=0) for s in (-1, 1)]; box('hallback', (1.5, .06, 2.6), (dx, 2.3, DECK + 1.3), hw, bevel=0); box('halltop', (1.5, 2.3, .06), (dx, 1.25, DECK + 2.5), hw, bevel=0); box('hallfloor', (1.5, 2.35, .05), (dx, 1.14, DECK - .02), deck[0], bevel=0); box('hallpic', (.42, .03, .52), (dx - .1, 2.25, DECK + 1.55), trim); box('hallpic2', (.34, .03, .44), (dx - .1, 2.23, DECK + 1.55), wood); lamp('halll', (dx + .2, 1.5, DECK + 2.2), 34 * inside, (1, .60, .28), .12)
    hinge = link(bpy.data.objects.new('hinge', None)); hinge.location = (dx - w / 2, -.055, DECK + .01); parts = [box('door', (w - .01, .05, h - .01), (w / 2, 0, h / 2), wood)]
    for zz, hh in ((.42, .58), (1.10, .56)):
        for xx in (.25, .69): parts.append(box('panel', (.34, .03, hh), (xx, -.022, zz), wood, bevel=.014))
    parts.append(box('dglass', (.70, .025, .36), (w / 2, -.022, 1.74), pane, bevel=0)); parts += [box('dbar', (.028, .04, .36), (w / 2 + q, -.03, 1.74), wood) for q in (-.12, .12)]; parts.append(ball('knob', .036, (.86, -.075, 1.02), mat('brass', C('b98a3c'), .3, .05, 5, 0, metal=1)))
    for o in parts: o.parent = hinge
    key(hinge, 'rotation_euler', door, n, 2)
    box('mat', (.80, .46, .02), (dx, -.46, DECK + .012), mat('doormat', C('4a3826'), .98, .25, 30, .8))
    ch = mat('chr', C('5c4632'), .6, .1, 5, .1); cg = group('porchchair', [box('chs', (.52, .50, .05), (0, 0, .44), ch), box('chb', (.52, .05, .62), (0, .26, .76), ch)] + [box('chl', (.05, .05, .44), (sx * .22, sy * .21, .22), ch) for sx in (-1, 1) for sy in (-1, 1)]); cg.location = (-1.60, -.52, DECK); cg.rotation_euler[2] = chair
    # on the hall wall you see through the open door: a framed picture, hooks, a hanging coat
    ip = mat('hpic', C('c9b98f'), .8, .1, 5, 0); box('hframe', (.03, .46, .36), (dx + .675, 1.62, DECK + 1.62), wood); box('hsheet', (.01, .38, .28), (dx + .656, 1.62, DECK + 1.62), ip, bevel=0); box('hrail', (.03, .62, .07), (dx + .675, .78, DECK + 1.72), trim); [box('hhook', (.07, .018, .018), (dx + .64, .56 + i * .22, DECK + 1.71), iron) for i in range(3)]
    cm = mat('hcoat', C('2f4152'), .95, .1, 6, .2); lathe('hcoat', [(.001, 0), (.05, -.01), (.10, -.10), (.125, -.35), (.15, -.72), (.155, -.80), (.13, -.80), (.001, -.78)], cm, (dx + .60, .56, DECK + 1.70)).scale = (.55, 1.15, 1)
    # the porch lamp: arm, cap, bulb
    x, y, z = LAMP; box('plate', (.10, .03, .24), (x, -.05, z + .04), iron); box('arm', (.022, .26, .022), (x, -.17, z + .14), iron); lathe('shade', [(.022, .15), (.03, .13), (.05, .115), (.135, .055), (.142, .045), (.128, .05), (.045, .10), (.001, .11)], iron, (x, y, z)); lathe('socket', [(.024, .11), (.024, .045)], iron, (x, y, z))
    [setattr(bpy.data.objects[q], 'visible_shadow', False) for q in ('shade', 'socket', 'arm')]; bm = mat('bulb', (.72, .69, .62), .16, 0, 1, 0, spec=.5); bp = bm.node_tree.nodes['Principled BSDF']; bp.inputs['Emission Color'].default_value = (1, .62, .28, 1); bulb = lathe('bulb', [(.001 + .040 * math.sqrt(1 - (1 - u / .42) ** 2) if u < .42 else .018 + .023 * (.5 + .5 * math.cos(math.pi * (u - .42) / .42)) if u < .84 else .018, -.062 + .117 * u) for u in (.42 * (1 - math.cos(i / 14 * math.pi / 2)) if i < 14 else .42 + .58 * (i - 14) / 16 for i in range(31))], bm, (x, y, z)); bulb.visible_shadow = False
    L = lamp('porch', (x, y, z - .01), 1, (1, .60, .26), .085)   # soft; the shade throws no oval on the ceiling
    for f in range(0, n + 2):
        k = lamp_on(f); L.data.energy = power * k; L.data.keyframe_insert('energy', frame=f); e = bp.inputs['Emission Strength']; e.default_value = 26 * k; e.keyframe_insert('default_value', frame=f)
    # path, garden, street
    for i in range(9):
        r = random.Random(i); box('slab', (1.18 + r.uniform(-.05, .05), .66, .07), (r.uniform(-.03, .03), -2.98 - i * .72, .0), stone, (0, 0, r.uniform(-.03, .03)), .02)
        if snow: snow_cap((1.12, .62), (0, -2.98 - i * .72, .034), white, 40 + i, .022)
    gm = white or soil; N = 90; vs = [((i / N - .5) * 44, -34 + 44 * j / N, 0) for i in range(N + 1) for j in range(N + 1)]
    def gh(x, y): p = min(1, max(0, (abs(x) - .60) / .35)) if y > -9.2 else 0; return (-.012 + (.085 if snow else .02) * p + (.035 if snow else .02) * p * (math.sin(x * 1.7 + 2) * math.sin(y * 1.3) + .5 * math.sin(x * 4 + y * 3)))
    mesh('ground', [(x, y, gh(x, y)) for x, y, _ in vs], [(i * (N + 1) + j, (i + 1) * (N + 1) + j, (i + 1) * (N + 1) + j + 1, i * (N + 1) + j + 1) for i in range(N) for j in range(N)], gm, True)
    if not snow: grass((-7, 7, -9, -1.9), 26000, mat('blade', C('4d5a2c'), .8, .35, 2, 0), .11, 2, lambda x, y: abs(x) < .64 or (abs(x) < 3.1 and y > -1.95))
    box('street', (60, 5.2, .04), (0, -12.6, .0), mat('asphalt', C('2b2c31'), .22 if rain else .8, .2, 14, .4)); box('kerb', (60, .22, .10), (0, -9.95, .02), stone)
    # picket fence with a gap for the path
    for s in (-1, 1):
        for z in (.24, .60): box('frail', (5.4, .035, .06), (s * 3.55, -9.2, z), trim)
        for i in range(27):
            xx = s * (.92 + i * .20); box('picket', (.085, .028, .80), (xx, -9.23, .42), trim, bevel=.01)
            if snow and i % 1 == 0: snow_cap((.10, .06), (xx, -9.23, .82), white, i, .03)
    bark = mat('bark', C('2a231f'), .9, .2, 9, .5); tree((-5.2, -4.6, 0), 6.8, bark, 11, mat('leaf', C('6e5a24' if rain else '3f4d22'), .8, .4, 2, 0) if not snow else None)
    # neighbours far behind, one or two windows awake
    nb = mat('nb', C('1f2530'), .9, .1, 3, .1); nr = mat('nr', C('15171f'), .9, .1, 3, .1); far = glow('far', (1, .60, .28), .9)
    for i, (xx, yy, w_, hh) in enumerate(((-9.5, 9, 6, 4.6), (9.6, 7, 6.5, 5.2), (-17, 14, 7, 6), (17.5, 12, 7, 5), (2, 19, 8, 7.5))):
        box('nb', (w_, 5, hh), (xx, yy, hh / 2), nb); a = .62
        for s in (-1, 1): box('nr', (w_ * .66, 5.4, .16), (xx + s * w_ * .25, yy, hh + w_ * .16), nr, (0, s * a, 0))
        if snow: [setattr(snow_cap((w_ * .66, 5.4), (xx + s * w_ * .25, yy, hh + w_ * .16 + .1), white, i, .12), 'rotation_euler', (0, s * a, 0)) for s in (-1, 1)]
        gable(xx, yy, w_, hh, nb)
        for k in range(3): box('nw', (.55, .03, .75), (xx + (k - 1) * 1.5, yy - 2.52, hh * .62), far if (i + k) % 4 == 0 else nr, bevel=0)
    hz = glow('haze', (.020, .028, .058), 1)   # across the street everything sinks into blue night air, so dark hands and heads stand out in front of it
    for i, (xx, w_, hh) in enumerate(((-13, 7, 4.8), (-4.2, 5.6, 2.7), (4.6, 5.8, 3.0), (13.5, 7, 4.6))):
        yy = -25.5; box('nb', (w_, 5, hh), (xx, yy, hh / 2), hz)
        for s in (-1, 1): box('nr', (w_ * .66, 5.4, .16), (xx + s * w_ * .25, yy, hh + w_ * .16), white if snow else hz, (0, s * .62, 0))
        gable(xx, yy, w_, hh, hz)
        for k in range(3): box('nw', (.6, .03, .8), (xx + (k - 1) * 1.6, yy + 2.52, hh * .52), far if k == 1 and i in (1, 2) else nr, bevel=0)
    for xx, sd in ((-8.6, 21), (9.2, 23), (.4, 27)): tree((xx, -19.8, 0), 6.0, bark, sd)
    return dict(lamp=L, bulb=bulb, hinge=hinge, pane=pane)


def stars(n=260, seed=4):
    rnd = random.Random(seed); vs, fs = [], []
    for _ in range(n):
        a, e = rnd.uniform(.25, math.pi - .25), rnd.uniform(.10, 1.0); c = V((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))) * 120; r = .05 + .10 * rnd.random() ** 3; k = len(vs); vs += [c + V((r, 0, 0)), c + V((0, 0, r)), c - V((r, 0, 0)), c - V((0, 0, r))]; fs.append((k, k + 1, k + 2, k + 3))
    mesh('stars', vs, fs, glow('star', (.8, .88, 1), 1.6))


def moon(at=(29.3, 85, 32.5), r=2.3):
    """A quiet full moon behind the roof."""
    ball('moon', r, at, glow('moonm', (.80, .87, 1), 1.5)); return at


def puff(n, at, f0, m, count=16, seed=1):
    """A little snow falls from a sleeve at frame f0."""
    rnd = random.Random(seed)
    for _ in range(count):
        o = ball('puff', rnd.uniform(.003, .007), (0, 0, 0), m); v = V((rnd.gauss(-.05, .25), rnd.gauss(-.15, .2), rnd.uniform(-.1, .2))); b = V(at) + V((rnd.gauss(0, .035), rnd.gauss(0, .03), 0)); s = f0 + rnd.uniform(0, 18)
        for f in range(0, n + 2): q = (f - s) / FPS; o.location = b + v * q + V((0, 0, -1.3)) * q * q if q > 0 else (0, 0, -5); o.keyframe_insert('location', frame=f)


def night(moon=.9, sky=1.0, to=(0, -1, 1), frm=(-7, -9, 9)):
    """Blue night: weak sky and a soft moon from the left."""
    world((.010, .022, .066), (.060, .070, .125), sky); lamp('moon', frm, moon, (.42, .56, 1.0), math.radians(3), 'SUN', to)


def flakes(n, count=900, area=((-6, 6), (-10, -2.35), (0, 7)), size=.012, speed=.75, seed=3, col=(.9, .93, 1), streak=None):
    """Falling snow (or rain with streak = length). Position is a function of the frame."""
    rnd = random.Random(seed); m = mat('flake', col, .9, 0, 1, 0) if not streak else glow('drop', (.55, .66, .9), .16); (x0, x1), (y0, y1), (z0, z1) = area; H = z1 - z0; k = 8
    for g in range(k):   # eight groups that fall at slightly different speeds; each group is stacked twice so it never runs out
        vs, fs = [], []; sp = speed * rnd.uniform(.8, 1.25)
        for _ in range(count // k):
            x, y, z = rnd.uniform(x0, x1), rnd.uniform(y0, y1), rnd.uniform(0, H); r = size * rnd.uniform(.6, 1.5)
            for zz in (z, z + H):
                b = len(vs)
                if streak: vs += [(x - r, y, zz), (x + r, y, zz), (x + r + .03 * streak, y, zz + streak), (x - r + .03 * streak, y, zz + streak)]; fs.append((b, b + 1, b + 2, b + 3))
                else: vs += [(x + r * math.sin(a) * math.cos(j * 1.0472), y + r * math.sin(a) * math.sin(j * 1.0472), zz + r * math.cos(a)) for a in (.25, .95, 1.5708, 2.19, 2.89) for j in range(6)]; fs += [(b + i * 6 + j, b + i * 6 + (j + 1) % 6, b + i * 6 + 6 + (j + 1) % 6, b + i * 6 + 6 + j) for i in range(4) for j in range(6)]
        o = mesh('fall', vs, fs, m, not streak); ph = rnd.random() * 6
        for f in range(0, n + 2):
            t = f / FPS + g * .7; o.location = (0 if streak else .12 * math.sin(t * .9 + ph), 0, z0 - (t * sp) % H); o.keyframe_insert('location', frame=f)
        for fc in o.animation_data.action.fcurves: [setattr(p, 'interpolation', 'LINEAR') for p in fc.keyframe_points]
        o.visible_shadow = False


def switch(loc, on, n, plate, tog):
    """Big friendly toggle switch on a wall that faces -Y. on(frame) 0..1."""
    x, y, z = loc; box('plate', (.115, .014, .175), (x, y - .007, z), plate, bevel=.006); box('slot', (.040, .004, .078), (x, y - .0155, z), mat('slotm', C('2a2520'), .8, 0, 1, 0), bevel=0)
    for s in (-1, 1): ball('screw', .0055, (x, y - .014, z + s * .068), mat('screw', C('8f8a80'), .4, 0, 1, 0, metal=1), (1, .4, 1))
    h = link(bpy.data.objects.new('tog', None)); h.location = (x, y - .012, z); o = box('toggle', (.026, .058, .030), (0, -.027, 0), tog, bevel=.008); o.parent = h
    key(h, 'rotation_euler', lambda f: math.radians(26 - 52 * on(f)), n, 0); return h   # up = on


def hall(n, porch=lambda f: 1, on=lambda f: 1, old=False):
    """Inside the front door: wainscot, wallpaper, framed drawing, coat hooks, the switch beside the door."""
    trim = mat('trim', C('cdbf9f'), .55, .06, 5, .10, dirt=.2); wp = mat('paper', C('8f7f5e'), .92, .07, 3, .08, dirt=.3); low = mat('low', C('5f7360'), .6, .07, 4, .12, (4, 1, .6), dirt=.25); fl = [mat(f'hf{i}', C(c), .42, .14, 4, .2, (1, 8, 1)) for i, c in enumerate(('5c3d26', '53351f', '66452c'))]
    rnd = random.Random(2)
    for i in range(30): box('fb', (6, .139, .04), (0, .0 - i * .141, -.02), fl[rnd.randrange(3)], bevel=.004)
    box('wall', (6, .1, 3.2), (0, .05, 1.6), wp, bevel=0)
    for i in range(24): x = -2.9 + i * .25; box('strip', (.012, .008, 1.9), (x, -.002, 2.1), mat('stripe', C('8a7652'), .9, .05, 3, 0), bevel=0)
    for i in range(42): box('wc', (.143, .022, .98), (-3 + i * .145, -.008, .55), low, bevel=.006)
    box('chair', (6, .05, .06), (0, -.02, 1.06), trim); box('skirt', (6, .035, .16), (0, -.02, .08), trim); box('ceil', (6, 4, .1), (0, -2, 2.95), trim)
    dx, w, h = -1.02, .94, 2.08; wood = mat('doorin', C('8a3f2a'), .5, .10, 4, .2, (6, 6, .7)); box('door', (w, .05, h), (dx, -.035, h / 2), wood)
    for zz, hh in ((.42, .58), (1.10, .56)):
        for xx in (-.22, .22): box('panel', (.34, .03, hh), (dx + xx, -.06, zz), wood, bevel=.014)
    for x in (-1, 1): box('jamb', (.12, .11, h + .1), (dx + x * (w / 2 + .06), -.045, h / 2 + .03), trim)
    box('lintel', (w + .36, .12, .14), (dx, -.05, h + .10), trim); ball('knob', .036, (dx + .38, -.10, 1.02), mat('brass', C('b98a3c'), .3, .05, 5, 0, metal=1))
    g = glow('dg', (1, .55, .22), 1); e = g.node_tree.nodes['Emission']; box('dglass', (.70, .02, .36), (dx, -.062, 1.74), g, bevel=0); [box('dbar', (.03, .03, .36), (dx + q, -.07, 1.74), wood) for q in (-.12, .12)]
    spill = lamp('spill', (dx, -.16, 1.74), 1, (1, .58, .24), .62, 'AREA', (dx + .9, -2.0, .7))
    for f in range(0, n + 2):
        k = porch(f); e.inputs[0].default_value = tuple((.05, .09, .22)[i] * (1 - k) + (1, .55, .22)[i] * k for i in range(3)) + (1,); e.inputs[1].default_value = .7 + 3.6 * k; spill.data.energy = .6 + 30 * k
        e.inputs[0].keyframe_insert('default_value', frame=f); e.inputs[1].keyframe_insert('default_value', frame=f); spill.data.keyframe_insert('energy', frame=f)
    switch((0, 0, 1.24), on, n, trim, mat('tog', C('efe6d0'), .35, 0, 1, 0))
    # a child's drawing of a house with a sun-yellow lamp, in a frame
    fx, fz = .62, 1.70; box('frame', (.46, .03, .36), (fx, -.02, fz), mat('fr', C('3a2718'), .5, .1, 6, .1)); box('sheet', (.39, .01, .29), (fx, -.036, fz), mat('sheet', C('e9e0c8'), .9, .04, 8, 0), bevel=0)
    ink, yel, red = mat('ink', C('26355c'), .9, 0, 1, 0), mat('yel', C('e8a417'), .9, 0, 1, 0), mat('red', C('b5402b'), .9, 0, 1, 0)
    for a, b, m_ in (((.16, .004, .10), (fx - .04, -.043, fz - .05), ink), ((.045, .004, .07), (fx - .04, -.046, fz - .065), red)): box('dr', a, b, m_, bevel=0)
    mesh('drr', [(fx - .15, -.044, fz + .0), (fx + .07, -.044, fz + .0), (fx - .04, -.044, fz + .09)], [(0, 1, 2)], red); ball('sun', .026, (fx + .10, -.042, fz + .035), yel, (1, .15, 1)); box('gr', (.36, .004, .012), (fx, -.043, fz - .108), mat('grn', C('4f7a3a'), .9, 0, 1, 0), bevel=0)
    box('hookrail', (.7, .03, .08), (1.45, -.02, 1.78), trim); [box('hook', (.018, .07, .018), (1.2 + i * .25, -.05, 1.77), mat('iron', C('1c1b1d'), .45, .05, 8, 0, metal=.6)) for i in range(3)]
    lamp('hallfill', (1.8, -2.6, 2.3), 42, (1, .66, .36), .5, 'AREA', (0, 0, 1.0)); world((.004, .006, .014), (.008, .010, .018), 1)


def flat(n, light=lambda f: 0, corridor=lambda f: 1):
    """Bare rented room, high up in a city at night: one chair, one cup, a big window, a switch he has to find himself."""
    wl = mat('fw', C('5d6470'), .9, .06, 3, .10, dirt=.25); fl = mat('ff', C('3a3a3f'), .35, .12, 3, .10); fr = mat('ffr', C('23262d'), .5, .05, 4, 0); trim = mat('ft', C('8d929b'), .6, .05, 4, 0)
    box('floor', (7, 6, .1), (0, -2.2, -.05), fl, bevel=0); box('back', (7, .1, 3), (0, .75, 1.5), wl, bevel=0); box('right', (.1, 6, 3), (2.35, -2.2, 1.5), wl, bevel=0); box('ceil', (7, 6, .1), (0, -2.2, 2.85), trim, bevel=0); box('left', (.1, 6, 3), (-2.6, -2.2, 1.5), wl, bevel=0)
    # window in the back wall: city lights behind it
    x0, z0, w, h = -.35, 1.55, 1.9, 1.75; box('sky', (w, .02, h), (x0, .69, z0), glow('citysky', (.016, .028, .080), 1.0), bevel=0); rnd = random.Random(9)
    for i in range(9): bw = rnd.uniform(.16, .30); bh = rnd.uniform(.35, 1.25); box('tower', (bw, .004, bh), (x0 - w / 2 + .10 + i * .215, .676, z0 - h / 2 + bh / 2), glow('tw', (.004, .006, .016), 1), bevel=0)
    lights = [glow('l1', (1, .62, .28), 3.2), glow('l2', (.7, .82, 1), 2.2), glow('l3', (1, .40, .16), 2.6)]
    for i in range(80): box('cl', (.022, .003, .028), (x0 + rnd.uniform(-.46, .46) * w, .672, z0 - h / 2 + rnd.random() ** 1.5 * h * .62 + .03), lights[rnd.randrange(3)], bevel=0)
    for sx in (-1, 0, 1): box('wf', (.06, .08, h + .1), (x0 + sx * w / 2, .65, z0), fr)
    for sz in (-1, 1): box('wf', (w + .1, .08, .06), (x0, .65, z0 + sz * h / 2), fr)
    lamp('city', (x0, .55, z0), 26, (.36, .50, 1), 1.6, 'AREA', (x0 + .3, -3, .4))
    # one table, one chair, one cup
    tb = mat('tb', C('6a5642'), .5, .12, 5, .1, (1, 6, 1)); box('top', (.95, .62, .04), (.10, -.10, .74), tb); [box('leg', (.045, .045, .72), ((.10 + sx * .42), -.10 + sy * .26, .36), fr) for sx in (-1, 1) for sy in (-1, 1)]
    box('seat', (.40, .40, .04), (.10, -.72, .45), tb); box('backr', (.40, .035, .34), (.10, -.91, .82), tb); [box('cleg', (.035, .035, .45 if sy > 0 else 1.0), (.10 + sx * .18, -.72 + sy * .18, .225 if sy > 0 else .5), fr) for sx in (-1, 1) for sy in (-1, 1)]
    lathe('cup', [(.001, .004), (.036, .0), (.042, .09), (.038, .09), (.034, .012), (.001, .012)], mat('cupm', C('c9cdd4'), .3, 0, 1, 0), (.30, -.05, .76)); box('boxp', (.5, .4, .36), (1.35, .48, .18), mat('card', C('8a6a45'), .9, .1, 5, .1))
    # entrance on the right wall: corridor light falls in
    sw = lamp('corr', (2.2, -1.75, 1.6), 1, (1, .86, .66), .9, 'AREA', (-1.5, -1.4, .2)); b = glow('cold', (.86, .93, 1), 1); bulb = ball('bulb', .055, (.55, -1.0, 2.32), b); bulb.visible_shadow = False; box('cord', (.012, .012, .45), (.55, -1.0, 2.58), fr, bevel=0); L = lamp('cl', (.55, -1.0, 2.30), 1, (.80, .90, 1), .05)
    for f in range(0, n + 2):
        k = light(f); L.data.energy = 88 * k; L.data.keyframe_insert('energy', frame=f); e = b.node_tree.nodes['Emission'].inputs[1]; e.default_value = .03 + 16 * k; e.keyframe_insert('default_value', frame=f); sw.data.energy = 46 * corridor(f); sw.data.keyframe_insert('energy', frame=f)
    world((.004, .006, .016), (.006, .008, .018), 1)


# ------------------------------------------------------------------ props that hang from a hand
def follow(o, at, n, yaw=lambda f: 0, tilt=lambda f: 0):
    for f in range(0, n + 2): o.location = at(f); o.rotation_euler = (0, tilt(f), yaw(f)); o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_euler', frame=f)


def group(name, parts):
    h = link(bpy.data.objects.new(name, None)); h.rotation_mode = 'XYZ'
    for p in parts: p.parent = h
    return h


def suitcase(col='7a3b2c'):
    """Handle at the origin; length along X."""
    m = mat('case', C(col), .45, .12, 4, .15); d = mat('cased', C('2e1d16'), .5, .1, 5, .1); b = mat('brassc', C('b98a3c'), .3, 0, 1, 0, metal=1)
    return group('suitcase', [box('sc', (.50, .16, .35), (0, 0, -.245), m, bevel=.03), box('b1', (.045, .168, .356), (-.15, 0, -.245), d, bevel=.012), box('b2', (.045, .168, .356), (.15, 0, -.245), d, bevel=.012), box('h', (.15, .025, .022), (0, 0, -.005), d), box('h1', (.02, .025, .06), (-.07, 0, -.035), d), box('h2', (.02, .025, .06), (.07, 0, -.035), d), box('k1', (.03, .01, .03), (-.15, -.09, -.13), b), box('k2', (.03, .01, .03), (.15, -.09, -.13), b)])


def lantern(n, on=lambda f: 1, power=60):
    """Old storm lantern; the ring is at the origin."""
    m = mat('lm', C('6b2a1c'), .4, .1, 6, .05, metal=.4); g = glow('flame', (1, .58, .22), 1); fl = lathe('fl', [(.001 + .024 * math.sin(math.pi * u ** .62) ** .9, -.216 + .095 * u) for u in (i / 24 for i in range(25))], g); fl.visible_shadow = False
    ps = [lathe('lb', [(.001, -.285), (.062, -.285), (.066, -.27), (.066, -.245), (.040, -.225), (.001, -.225)], m), lathe('lt', [(.058, -.118), (.050, -.10), (.028, -.085), (.024, -.06), (.001, -.055)], m), fl] + [box('lr', (.007, .007, .14), (.055 * math.cos(a), .055 * math.sin(a), -.175), m, bevel=0) for a in (.785, 2.356, 3.927, 5.498)]
    ps += [tube('lh', [(.057 * math.cos(a), 0, -.105 + .105 * math.sin(a)) for a in (math.pi * i / 24 for i in range(25))], .0036, m)]; L = lamp('lant', (0, 0, -.17), 1, (1, .56, .22), .03); h = group('lantern', ps + [L])
    for f in range(0, n + 2):
        k = on(f) * (1 + .06 * math.sin(f * .9) + .05 * math.sin(f * 2.3)); L.data.energy = power * k; L.data.keyframe_insert('energy', frame=f); e = g.node_tree.nodes['Emission'].inputs[1]; e.default_value = .02 + 22 * k; e.keyframe_insert('default_value', frame=f)
    return h


def cane():
    m = mat('cane', C('5a3a22'), .45, .1, 6, .05, (1, 1, .3)); return group('cane', [lathe('cs', [(.011, -.86), (.013, -.85), (.014, -.02), (.014, 0)], m)] + [tube('ch', [(.052 * (1 - math.cos(a)), 0, .052 * math.sin(a)) for a in (i * math.pi / 28 for i in range(29))], .015, m)])
