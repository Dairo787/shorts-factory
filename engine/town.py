"""Town places and props: street, red convertible, bread van, bakery, scrap yard, envelope, bread, price card.
Vehicles are built at the origin, front towards +X, near side towards -Y, then placed as one group."""
from sets import *


def paint(name, col, rough=.2, metal=.15):
    return mat(name, col, rough, .02, 3, 0, spec=.6, metal=metal)


def rusty(name, col, amount=.5, rough=.55, rust='6a2e10'):
    """Old paint with brown rust patches."""
    m = mat(name, col, rough, .08, 4, .25, spec=.4, dirt=.35); nt = m.node_tree; N = nt.nodes; L = nt.links; p = N['Principled BSDF']
    src = p.inputs['Base Color'].links[0].from_socket; t = N.new('ShaderNodeTexCoord'); x = N.new('ShaderNodeTexNoise'); x.inputs['Scale'].default_value = 2.6; x.inputs['Detail'].default_value = 9; x.inputs['Roughness'].default_value = .7; L.new(t.outputs['Object'], x.inputs[0])
    r = N.new('ShaderNodeMapRange'); a = .63 - .20 * amount; r.inputs[1].default_value = a; r.inputs[2].default_value = a + .04; L.new(x.outputs[0], r.inputs[0])
    q = N.new('ShaderNodeMix'); q.data_type = 'RGBA'; L.new(r.outputs[0], q.inputs[0]); L.new(src, q.inputs[6]); q.inputs[7].default_value = (*C(rust), 1); L.new(q.outputs[2], p.inputs['Base Color'])
    return m


def extrude(name, prof, y0, y1, m, bevel=.04):
    """Side outline [(x, z), ...] pushed from y0 to y1."""
    n = len(prof); vs = [(x, y, z) for y in (y0, y1) for x, z in prof]
    o = mesh(name, vs, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)], m)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3; b.harden_normals = True; o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    return o


def text(s, size, loc, m, rot=(math.pi / 2, 0, 0)):
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.size = size; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = .004; c.offset = size * .018
    o = link(bpy.data.objects.new('text', c)); o.location = loc; o.rotation_euler = rot; c.materials.append(m); return o


def place(name, build, loc, yaw=0):
    """Everything build() makes becomes one object that can be moved and turned."""
    before = set(bpy.data.objects); build(); g = link(bpy.data.objects.new(name, None))
    for o in set(bpy.data.objects) - before - {g}:
        if o.parent is None: o.parent = g
    g.location = loc; g.rotation_euler[2] = yaw; return g


def wheel(x, y, z=.34, r=.34, flat=False):
    ty = mat('tyre', (.008, .008, .009), .7, .05, 8, .2); hub = mat('hub', C('b9bcc2'), .25, .03, 3, 0, metal=1)
    a = link(bpy.data.objects.new('axle', None)); a.location = (x, y, z); a['r'] = r
    parts = [lathe('tyre', [(.001, -.11), (r * .70, -.11), (r * .96, -.08), (r, 0), (r * .96, .08), (r * .70, .11), (.001, .11)], ty, (0, 0, 0), 32, (math.pi / 2, 0, 0)),
             lathe('rim', [(.001, .10), (r * .60, .105), (r * .52, .122), (.001, .128)] if y < 0 else [(.001, -.128), (r * .52, -.122), (r * .60, -.105), (.001, -.10)], hub, (0, 0, 0), 32, (math.pi / 2, 0, 0))]
    parts += [ball('bolt', r * .085, (r * .34 * math.cos(i * 1.2566), -.124 if y < 0 else .124, r * .34 * math.sin(i * 1.2566)), ty, (1, .5, 1)) for i in range(5)]
    for o in parts: o.parent = a


def convertible(old=False, hood_open=False, wheels=True, lights=True):
    """Red open two-seater, about 3.9 m long. old = rusty and dull."""
    red = rusty('oldred', C('a86a60'), 1.0, .75, '3a1a08') if old else paint('red', C('c21a12'), .12, .25)
    dark = mat('seat', C('231a18'), .6, .05, 5, .1); chrome = mat('chrome', C('c4c6cc'), .4 if old else .15, .05, 4, 0, metal=1)
    box('floor', (3.7, 1.56, .14), (0, 0, .35), dark, bevel=.05)
    for s in (-1, 1):
        extrude('side', [(-1.95, .36), (1.93, .36), (2.02, .60), (1.72, .78), (.55, .92), (-.95, .88), (-1.55, .98), (-1.98, .84)], s * .70, s * .84, red, .06)
        box('strip', (3.5, .012, .035), (0, s * .848, .63), chrome, bevel=.004)
        box('handle', (.14, .02, .03), (-.55, s * .852, .76), chrome, bevel=.008)
    if hood_open:
        h = extrude('hoodlid', [(0, 0), (1.30, -.20), (1.30, -.14), (0, .07)], -.70, .70, red, .03); h.location = (.55, 0, .93); h.rotation_euler[1] = -.85
        box('engine', (1.1, 1.3, .34), (1.20, 0, .52), mat('eng', C('232326'), .5, .2, 9, .5, metal=.5), bevel=.04)
        extrude('nose', [(1.70, .40), (1.95, .40), (1.95, .66), (1.70, .72)], -.70, .70, red, .03)
    else: extrude('hood', [(.45, .42), (1.94, .42), (1.96, .66), (1.55, .80), (.55, .92)], -.72, .72, red, .05)
    extrude('trunk', [(-1.93, .42), (-.95, .42), (-.95, .88), (-1.55, .97), (-1.93, .84)], -.72, .72, red, .05)
    for s in (-1, 1): box('seatback', (.20, .52, .56), (-.82, s * .36, .86), dark, (0, -.16, 0), .08); box('head', (.14, .30, .18), (-.90, s * .36, 1.22), dark, (0, -.16, 0), .05)
    for y in (-.74, .74): tube('pillar', [(.62, y, .90), (.22, y * .96, 1.34)], .026, chrome)
    tube('toprail', [(.22, -.71, 1.34), (.22, .71, 1.34)], .022, chrome)
    R = .16; tube('steer', [(.20 + .35 * R * math.cos(a), -.36 + R * math.sin(a), 1.00 + R * math.cos(a)) for a in (i * math.pi / 12 for i in range(25))], .016, dark); tube('column', [(.20, -.36, 1.0), (.55, -.36, .84)], .02, dark)
    lm = glow('head', (1, .86, .60), 9 if lights else .05); tm = glow('tail', (1, .04, .02), 3 if lights else .05)
    for s in (-1, 1): ball('hl', .085, (1.95, s * .52, .62), lm, (.6, 1, 1)); ball('tl', .07, (-1.97, s * .56, .70), tm, (.5, 1.4, .8)); ball('mirror', .07, (.55, s * .92, 1.0), red, (.6, 1, .8))
    box('bumf', (.14, 1.72, .14), (2.02, 0, .46), chrome, bevel=.05); box('bumr', (.14, 1.72, .14), (-2.02, 0, .50), chrome, bevel=.05)
    if wheels:
        for x in (-1.32, 1.30):
            for y in (-.80, .80): wheel(x, y)
    elif old:
        brick = mat('brick', C('7a3a2a'), .9, .2, 9, .6)
        for x in (-1.32, 1.30):
            for y in (-.66, .66): [box('brick', (.34, .20, .11), (x, y, .06 + i * .115), brick, (0, 0, .2 * i), .012) for i in range(2)]


def loaf(loc, s=1.0, rot=0):
    """Country loaf, long side and three cuts towards -Y."""
    crust = mat('crust', C('c07a2c'), .65, .22, 14, .4, spec=.25); cut_ = mat('crumb', C('f6dfae'), .8, .08, 20, .2)
    g = link(bpy.data.objects.new('loaf', None)); parts = [ball('loafb', 1, (0, 0, 0), crust, (.17 * s, .095 * s, .078 * s))] + [box('slash', (.020 * s, .022 * s, .085 * s), (q * s, (-.088 + .016 * abs(q) / .07) * s, .030 * s), cut_, (0, .75, 0), .008 * s) for q in (-.070, 0, .070)]
    for o in parts: o.parent = g
    g.location = loc; g.rotation_euler[2] = rot; return g


def baguettes(loc, s=1.0):
    """Long loaves standing in a basket."""
    crust = mat('bcrust', C('d08f38'), .65, .2, 14, .4, spec=.25); cut_ = mat('bcrumb', C('f6dfae'), .8, .08, 20, .2)
    x, y, z = loc; lathe('basket', [(.001, 0), (.13 * s, 0), (.17 * s, .22 * s), (.15 * s, .23 * s)], mat('wicker', C('8a5a2a'), .8, .4, 40, .8), loc)
    for i, q in enumerate((-.42, -.20, .02, .24, .44)):
        d = V((math.sin(q), 0, math.cos(q))); c = V((x + (i - 2) * .045 * s, y, z + .16 * s)) + d * .22 * s
        o = ball('bag', 1, tuple(c), crust, (.042 * s, .042 * s, .29 * s)); o.rotation_euler[1] = q
        for k in (-.10, .02, .14): box('bslash', (.055 * s, .012 * s, .018 * s), tuple(c + d * k * s + V((0, -.042 * s, 0))), cut_, (0, q - .7, 0), .004 * s)


def bread_van(hatch=False, inside=0.0, sign=True):
    """Old rusty bread van, about 3.8 m long. hatch = side counter open with shelves of bread."""
    body = rusty('vanpaint', C('8fa79a'), .62); roof = rusty('vanroof', C('b7b2a0'), .5); dark = mat('vdark', C('1e1b19'), .7, .05, 5, .1); chrome = mat('vchrome', C('8b8a86'), .45, .15, 6, .1, metal=.8)
    wood = mat('vwood', C('8a6238'), .6, .15, 5, .2, (1, 6, 1))
    extrude('lower', [(-1.90, .42), (1.82, .42), (2.00, .66), (1.94, 1.10), (1.72, 1.27), (-1.90, 1.27)], -.92, .92, body, .09)
    box('rear', (.10, 1.84, 1.05), (-1.85, 0, 1.78), body, bevel=.05); box('far', (2.55, .08, 1.05), (-.62, .88, 1.78), body, bevel=.02); box('bulk', (.08, 1.84, 1.05), (.66, 0, 1.78), body, bevel=.02)
    box('cargoroof', (2.70, 1.90, .16), (-.60, 0, 2.36), roof, bevel=.08)
    for x, w in ((-1.66, .42), (.44, .52)): box('nearp', (w, .08, 1.05), (x, -.88, 1.78), body, bevel=.02)
    box('neartop', (1.72, .08, .18), (-.63, -.88, 2.21), body, bevel=.02)
    for z in (1.50, 1.88): box('shelf', (1.75, .62, .035), (-.62, .45, z), wood)
    if hatch:
        for i in range(5):
            for z in (1.50, 1.88): loaf((-1.28 + i * .33, .30, z + .095), .95, .06 * (i % 3 - 1))
        box('counter', (1.80, .34, .06), (-.62, -1.04, 1.30), wood)
        a = [mat('aw1', C('b8352a'), .8, .08, 6, .1), mat('aw2', C('e4d8bd'), .8, .08, 6, .1)]
        for i in range(9): box('awn', (.196, .80, .03), (-1.41 + i * .198, -1.24, 2.30), a[i % 2], (math.radians(-16), 0, 0), .006)
        lamp('vanlamp', (-.62, -.25, 2.10), 60 * inside, (1, .66, .30), .12)
    else: box('hatchdoor', (1.68, .07, .92), (-.63, -.885, 1.68), body, bevel=.02); box('hatchknob', (.16, .03, .03), (-.63, -.93, 1.34), chrome)
    # cab
    box('cabroof', (1.10, 1.90, .14), (1.20, 0, 2.20), roof, bevel=.07); box('cabfar', (1.10, .08, .24), (1.20, .88, 2.03), body, bevel=.02); box('cabfarlow', (.14, .08, .80), (.80, .88, 1.65), body, bevel=.02)
    for y in (-.86, .86): tube('apost', [(1.86, y, 1.25), (1.66, y, 2.16)], .045, body)
    tube('bpost', [(.72, -.88, 1.25), (.72, -.88, 2.16)], .04, body)
    tube('wsmid', [(1.86, 0, 1.25), (1.66, 0, 2.16)], .02, chrome)
    R = .18; tube('vsteer', [(1.52 + .3 * R * math.cos(a), -.45 + R * math.sin(a), 1.34 + R * math.cos(a)) for a in (i * math.pi / 12 for i in range(25))], .018, dark)
    lm = glow('vhead', (1, .80, .50), 4)
    for s in (-1, 1): ball('vhl', .10, (1.97, s * .62, .82), lm, (.55, 1, 1)); ball('vtl', .05, (-1.94, s * .68, .80), glow('vtail', (1, .05, .02), 1.5), (.5, 1, 1.4))
    box('vbumf', (.13, 1.86, .12), (2.02, 0, .50), chrome, (0, .0, 0), .04); box('vbumr', (.13, 1.86, .12), (-1.96, 0, .50), chrome, (0, 0, 0), .04)
    box('dseam', (.018, .006, .78), (.66, -.922, .86), dark); box('dseam2', (.018, .006, .78), (1.62, -.922, .86), dark); box('dh', (.13, .03, .035), (.86, -.935, 1.08), chrome)
    if sign:   # a loaf and the word, painted on the side
        cream = mat('signc', C('efe2c0'), .7, .1, 7, .1); ink = mat('signi', C('5a2a14'), .7, .1, 7, 0)
        box('signbg', (1.50, .012, .46), (-.62, -.924, .84), cream, bevel=.004); text('BREAD', .30, (-.40, -.935, .84), ink)
        loaf((-1.16, -.945, .84), 1.25)
    for x in (-1.22, 1.30):
        for y in (-.86, .86): wheel(x, y, .36, .36)


def envelope(s=1.0):
    """Open envelope with banknotes standing out of it; faces -Y; origin in the middle."""
    cream = mat('envp', C('f2ead6'), .8, .04, 9, .05); green = mat('note', C('3f9c55'), .7, .08, 9, 0); pale = mat('notep', C('cfe8c4'), .7, .05, 9, 0); edge = mat('enve', C('bfae86'), .8, .05, 9, 0)
    g = link(bpy.data.objects.new('envelope', None)); parts = []
    for i in range(4):
        x, z = (i - 1.5) * .030 * s, (.095 + .014 * i) * s
        parts += [box('bill', (.23 * s, .004 * s, .12 * s), (x, (.004 - i * .002) * s, z - .02 * s), green, (0, (i - 1.5) * .09, 0), .002), box('inset', (.19 * s, .001 * s, .075 * s), (x, (.004 - i * .002 - .003) * s, z - .012 * s), pale, (0, (i - 1.5) * .09, 0), 0)]
    parts.append(box('envb', (.32 * s, .016 * s, .19 * s), (0, -.012 * s, -.015 * s), cream, bevel=.006 * s))
    parts.append(text('$', .10 * s, (0, -.028 * s, -.055 * s), green))
    parts.append(mesh('flap', [(x * s, -.022 * s, z * s) for x, z in ((-.158, .078), (.158, .078), (0, -.02))], [(0, 1, 2)], edge))
    for o in parts: o.parent = g
    return g


def price_card(loc, s='$5,000', w=1.4):
    post = mat('pcpost', C('2a2623'), .5, .05, 4, 0); card = glow('pccard', (.90, .84, .66), .85)
    box('pcard', (w, .04, .52), loc, card, bevel=.02); box('pframe', (w + .07, .02, .59), (loc[0], loc[1] + .02, loc[2]), post, bevel=.01)
    text(s, .38, (loc[0], loc[1] - .03, loc[2]), mat('pcink', (.004, .004, .004), .9, 0, 1, 0))
    box('pstick', (.06, .06, loc[2] - .2), (loc[0], loc[1] + .03, (loc[2] - .2) / 2), post)


def coins(loc, stacks, r=.085):
    """Stacks of gold coins side by side: money earned."""
    gold = mat('coing', C('f0b32e'), .3, .04, 5, 0, metal=1); x, y, z = loc
    for i, k in enumerate(stacks):
        for j in range(k): lathe('coin', [(.001, 0), (r, 0), (r, .020), (.001, .020)], gold, (x + i * r * 2.15, y, z + j * .025), 20)


def coin(r=.095):
    """One coin facing -Y, to be passed from hand to hand."""
    g = link(bpy.data.objects.new('coinhold', None)); o = lathe('coin1', [(.001, -.012), (r, -.012), (r, .012), (.001, .012)], mat('coing', C('f0b32e'), .3, .04, 5, 0, metal=1), (0, 0, 0), 24, (math.pi / 2, 0, 0)); o.parent = g; return g


def keys(s=1.0, tag='VAN', col='f0b32e'):
    """A big vehicle key with a paper tag (VAN, CAR); origin at the ring."""
    gold = mat('kgold' + col, C(col), .28, .03, 4, 0, metal=1); card = glow('ktag', (.90, .84, .66), .8)
    g = link(bpy.data.objects.new('keys', None)); parts = [tube('kring', [(.030 * s * math.cos(a), 0, .030 * s * math.sin(a)) for a in (i * math.pi / 12 for i in range(25))], .007 * s, gold)]
    parts.append(box('khead', (.068 * s, .024 * s, .075 * s), (.0, 0, -.062 * s), gold, bevel=.022 * s)); parts.append(box('kblade', (.022 * s, .010 * s, .105 * s), (.0, 0, -.148 * s), gold, bevel=.002))
    parts += [box('ktooth', (.020 * s, .010 * s, .014 * s), (.019 * s, 0, z * s), gold, bevel=.001) for z in (-.135, -.165, -.188)]
    parts.append(tube('kstring', [(-.022 * s, 0, -.020 * s), (-.075 * s, 0, -.062 * s)], .003 * s, gold))
    parts.append(box('ktagc', (.085 * s, .006 * s, .050 * s), (-.092 * s, -.004 * s, -.085 * s), card, bevel=.006 * s))
    parts.append(text(tag, .032 * s, (-.092 * s, -.010 * s, -.085 * s), mat('ktagink', (.004, .004, .004), .9, 0, 1, 0)))
    for o in parts: o.parent = g
    return g


def streetlamp(x, y, power=160, h=3.4):
    iron = mat('slm', C('1b1c20'), .45, .05, 8, 0, metal=.6); tube('slp', [(x, y, 0), (x, y, h)], .045, iron)
    lathe('slcap', [(.001, .16), (.10, .12), (.19, .02), (.001, .03)], iron, (x, y, h + .06))
    b = ball('slb', .09, (x, y, h), glow('slg', (1, .66, .30), 14)); b.visible_shadow = False
    lamp('sll', (x, y, h - .12), power, (1, .62, .28), .12)


def street(sky=(.012, .024, .070), low=(.070, .075, .14), back=6.5, seed=8, wet=False, lit=.34, lamps=((-4.2, 3.6), (4.6, 4.2))):
    """Pavement and a row of house fronts with a few lit windows."""
    world(sky, low, 1.0); rnd = random.Random(seed)
    box('ground', (60, 60, .2), (0, 8, -.11), mat('asph', C('34353c'), .18 if wet else .75, .16, 9, .4), bevel=0)
    for i in range(-24, 25): box('seam', (.012, 6.0, .004), (i * .9, back - 3.2, -.004), mat('seam', C('1c1d22'), .9, 0, 1, 0), bevel=0)
    walls = [mat(f'fw{i}', C(c), .85, .10, 3, .25, dirt=.5) for i, c in enumerate(('6a4a44', '53606e', '6e6455', '4f5a50', '5c4f66'))]
    fr = mat('fwf', C('8d8577'), .7, .08, 5, .1); warm = glass('fwin', (1, .55, .20), 1.6); dark = mat('fdk', (.010, .016, .032), .12, 0, 1, 0, spec=.6); roof = mat('froof', C('2b2a33'), .85, .2, 9, .4)
    x = -16.0
    while x < 16:
        w, h = rnd.uniform(3.0, 4.6), rnd.uniform(3.6, 6.2); m = walls[rnd.randrange(len(walls))]
        box('house', (w - .06, 1.0, h), (x + w / 2, back + .5, h / 2), m, bevel=.03); box('eaves', (w + .10, 1.2, .18), (x + w / 2, back + .5, h + .09), roof)
        for i in range(int(w // 1.25)):
            for z in (1.35, 2.95, 4.5):
                if z + .6 < h: window(x + .75 + i * 1.3, z, .62, .80, fr, warm if rnd.random() < lit else dark, back)
        x += w
    for lx, ly in lamps: streetlamp(lx, ly)


def rain(n, y=(-4, 5), count=2200): flakes(n, count, ((-5, 5), y, (0, 6)), size=.0022, speed=8, streak=.30)


def bakery(x=0.0, y=2.6, inside=1.0, sign="BEN'S BAKERY"):
    """A lit shop: big window with shelves of bread, a door, an awning and the name above."""
    brickm = mat('bwall', C('7c3f2e'), .85, .14, 6, .4, dirt=.4); trim = mat('btrim', C('d9c9a4'), .6, .08, 5, .1, dirt=.3); wood = mat('bwood', C('7a5230'), .55, .14, 5, .2, (1, 6, 1))
    room = mat('broom', C('b58a58'), .9, .07, 3, .08); floor = mat('bfl', C('5c3d26'), .5, .14, 4, .2, (1, 8, 1))
    def build():
        # front wall round the window (x -1.9..0.5) and the door (x 0.95..2.05)
        for cx, w, z, h in ((-2.45, 1.10, 1.6, 3.2), (.725, .45, 1.6, 3.2), (2.55, 1.00, 1.6, 3.2), (-.70, 2.40, .36, .72), (-.70, 2.40, 2.87, .66), (1.50, 1.10, 2.72, .96)): box('bw', (w, .24, h), (cx, 0, z), brickm, bevel=.015)
        box('upper', (6.1, .24, 1.6), (0, 0, 4.0), brickm); [window(q, 4.0, .70, .85, trim, glass('upw', (1, .55, .2), 1.2 if q < 0 else .05), -.12) for q in (-1.6, .0, 1.6)]
        box('roof', (6.5, .9, .2), (0, .1, 4.9), mat('br', C('2b2a33'), .85, .2, 9, .4))
        box('sill', (2.56, .36, .08), (-.70, -.10, .76), trim); box('head', (2.56, .30, .10), (-.70, -.08, 2.52), trim)
        for q in (-1.90, -.70, .50): box('mull', (.07, .10, 1.72), (q, -.10, 1.64), trim)
        # inside
        box('bback', (3.6, .08, 3.0), (-.3, 1.9, 1.5), room, bevel=0); box('bleft', (.08, 1.9, 3.0), (-2.1, .97, 1.5), room, bevel=0); box('bright', (.08, 1.9, 3.0), (2.15, .97, 1.5), room, bevel=0); box('bfloor', (4.3, 1.9, .05), (0, .97, .02), floor, bevel=0); box('bceil', (4.3, 1.9, .06), (0, .97, 2.95), trim, bevel=0)
        for j, z in enumerate((1.45, 1.95, 2.45)):
            box('bsh', (2.6, .30, .05), (-.55, 1.72, z), wood)
            for i in range(7): loaf((-1.65 + i * .37 + .02 * (j % 2), 1.66, z + .10), 1.0, .05 * ((i + j) % 3 - 1))
        box('table', (2.30, .50, .06), (-.70, .50, .90), wood); box('tablefront', (2.28, .05, .86), (-.70, .27, .45), wood)
        for i in range(3): loaf((-1.45 + i * .42, .42, 1.02), 1.15, .15 * (i % 3) - .15)
        baguettes((.10, .45, .93), 1.15)
        for q in (-1.25, .15):
            lathe('pend', [(.02, .16), (.05, .14), (.17, .0), (.16, -.005), (.03, .10)], mat('pn', C('2a2522'), .4, 0, 1, 0, metal=.6), (q, .75, 2.55)); box('pc', (.012, .012, .35), (q, .75, 2.88), wood, bevel=0)
            b = ball('pb', .055, (q, .75, 2.55), glow('pg', (1, .68, .32), 12 * inside)); b.visible_shadow = False; lamp('pl', (q, .75, 2.48), 70 * inside, (1, .66, .30), .10)
        # door
        box('bdoor', (1.02, .08, 2.20), (1.50, .02, 1.12), mat('bd', C('2f5248'), .45, .1, 5, .15, (6, 6, .7)), bevel=.015); box('bdg', (.66, .02, .86), (1.50, -.03, 1.58), glass('bdglass', (1, .55, .2), 1.6 * inside), bevel=0)
        for q in (-.58, .58): box('jmb', (.11, .28, 2.30), (1.50 + q, 0, 1.15), trim)
        ball('bknob', .04, (1.16, -.05, 1.05), mat('bk', C('d9a441'), .3, 0, 1, 0, metal=1))
        # name and awning
        box('board', (4.4, .08, .50), (-.20, -.17, 3.28), mat('boardm', C('1f342d'), .6, .1, 5, .1)); box('boardrim', (4.52, .05, .60), (-.20, -.13, 3.28), trim)
        text(sign, .34, (-.20, -.22, 3.28), glow('boardink', (1, .80, .45), 1.7))
        a = [mat('ba1', C('a8322a'), .8, .08, 6, .1), mat('ba2', C('e4d8bd'), .8, .08, 6, .1)]
        for i in range(12): box('bawn', (.218, .66, .035), (-1.91 + i * .22, -.42, 2.72), a[i % 2], (math.radians(24), 0, 0), .006)
    return place('bakery', build, (x, y, 0))


def scrapyard(seed=3):
    """Flat grey yard with piles of old metal and tyres behind a wire fence."""
    world((.020, .030, .055), (.16, .17, .20), 1.0); rnd = random.Random(seed)
    box('yard', (60, 60, .2), (0, 8, -.11), mat('mud', C('3b352e'), .8, .3, 2.5, .6, dirt=.5), bevel=0)
    junk = [rusty('j1', C('4d5560'), 1.0, .7), rusty('j2', C('6a5a44'), .9, .7), rusty('j3', C('3f4f48'), .8, .7)]; ty = mat('jt', (.006, .006, .007), .75, .05, 8, .3)
    for cx in (-4.4, -2.0, 2.6, 4.9):
        for i in range(34):
            z = rnd.random() ** 1.6 * 2.0; r = 1.2 * (1 - z / 2.4)
            box('junk', (rnd.uniform(.3, 1.1), rnd.uniform(.3, .8), rnd.uniform(.12, .4)), (cx + rnd.uniform(-r, r), 5.6 + rnd.uniform(-.8, .8), z + .12), junk[rnd.randrange(3)], (rnd.uniform(-.4, .4), rnd.uniform(-.4, .4), rnd.uniform(0, 3)), .03)
    for x, z in ((-3.1, .34), (3.6, .34)):
        for k in range(4): lathe('pile', [(.16, -.09), (.30, -.09), (.34, 0), (.30, .09), (.16, .09), (.16, -.09)], ty, (x + .03 * k, 3.6, .09 + k * .19), 28)
    post = mat('fp', C('55585e'), .5, .1, 6, .1, metal=.7)
    for i in range(-10, 11): tube('fpost', [(i * .9, 4.6, 0), (i * .9, 4.6, 2.0)], .025, post)
    for z in (.5, 1.0, 1.5, 1.95): tube('wire', [(-9, 4.6, z), (9, 4.6, z)], .007, post)
    grass((-6, 6, -1, 4), 2600, mat('weed', C('6b6a3a'), .8, .35, 2, 0), .14, 5, lambda x, y: abs(x) < 2.4 and abs(y - 1) < 1.2)
