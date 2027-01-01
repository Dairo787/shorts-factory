"""The listening room: a snowed-in cabin attic at blue hour. Built only by this code.
blender -b -P ambience/room.py -- OUT WIDTH SAMPLES   -> one EXR per light group, masks, room.json"""
import bpy, sys, os, math, json, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, art
from kit import *
import kit
from bpy_extras.object_utils import world_to_camera_view
OUT, W, SPP = (sys.argv[sys.argv.index('--') + 1:] + ['out/plates', '960', '64'])[:3]; W = int(W); SPP = int(SPP); os.makedirs(OUT, exist_ok=True)
reset(); S = bpy.context.scene; VL = S.view_layers[0]; R = random.Random(3)
GROUPS = ['moon', 'fill', 'lamp', 'fire1', 'fire2', 'fire3', 'str1', 'str2', 'str3', 'candle', 'glow']
for g in GROUPS: VL.lightgroups.add(name=g)
P = {}      # things the compositor needs: name -> 3D points
pic = lambda n, a: img_np(n, a)
# ---------- materials
wall = mat('wall', 'wood_planks', 256, (1, .8, .6), val=.95); floor = mat('floor', 'wood_floor_worn', 256, (.8, .66, .55), sat=.85, val=.72, rough=.55, spec=.25)
ceil = mat('ceil', 'dark_wooden_planks', 256, (1, .8, .62), val=1.1); beam = mat('beam', 'weathered_brown_planks', 160, (1, .78, .6), val=.9)
oak = mat('oak', 'oak_veneer_01', 160, (.62, .36, .19), rough=.5); wal = mat('walnut', 'black_walnut_veneer_01', 160, (.34, .19, .12), rough=.42, spec=.4); trim = mat('trim', 'oak_veneer_01', 128, (.42, .25, .15))
stone = mat('stone', 'castle_wall_slates', 224, (.8, .74, .72), val=.95); slab = mat('slab', 'japanese_stone_wall', 128, (.8, .78, .82)); iron = mat('iron', 'snow_floor', 96, (.1, .1, .115), rough=.5, spec=.5); ironl = mat('ironl', 'snow_floor', 96, (.24, .24, .27), rough=.4, spec=.5)
_i = img_tex('castle_wall_slates', 224); _a = np.empty(224 * 224 * 4, np.float32); _i.pixels.foreach_get(_a); _a = _a.reshape(-1, 4); _l = _a[:, :3].mean(1); _a[:, :3] *= np.minimum(1, np.percentile(_l, 82) / np.maximum(_l, 1e-3))[:, None]; _i.pixels.foreach_set(_a.ravel()); _i.pack()      # no single pale stone in the wall
bark = mat('bark', 'pine_bark', 96, (1, .8, .68), val=1.0); cut = mat('cut', 'wood_table_worn', 64, (1, .85, .62), val=1.9); snow = mat('snow', 'snow_02', 128, (.95, .97, 1), val=1.15, rough=.9)
leath = mat('leather', 'brown_leather', 96, (1, .75, .6), val=1.5, rough=.5, spec=.4); plast = mat('blackp', tint=(.03, .03, .035), rough=.35, spec=.5); brass = mat('brass', tint=(.8, .52, .2), rough=.35, metal=1); cream = mat('cream', tint=(.82, .74, .58), rough=.6)
pla = mat('plaid', image=pic('plaid', art.plaid()), rough=.95); kn = mat('knit', image=pic('knit', art.knit()), rough=.95); kn2 = mat('knit2', image=pic('knit2', art.knit(col='8a3b2e', seed=4)), rough=.95); cur = mat('curtain', image=pic('nordic', art.nordic()), rough=.95)
pine = mat('pine', 'snow_floor', 64, (.16, .3, .27), val=.9); leaf = mat('leaf', tint=(.07, .19, .07), rough=.5); leaf2 = mat('leaf2', tint=(.12, .24, .08), rough=.5); terra = mat('terra', 'snow_floor', 48, (1, .42, .24)); soil = mat('soil', tint=(.05, .03, .02))
cable = mat('cable', tint=(.015, .02, .015))
# ---------- shell.  x right, y away from the camera, z up
RX, BY = 5.9, 4.2; cz = lambda y: 2.52 + (BY - y) * .26          # sloping attic ceiling
WX0, WX1, WZ0, WZ1 = .72, 2.92, 1.0, 2.22
box('floor', (RX / 2, .6, -.05), (RX + .2, 7.4, .1), floor, grain='y', size=2.2)
for n, c, s in (('wl', (WX0 / 2, BY + .08, 1.5), (WX0, .16, 3)), ('wr', ((WX1 + RX) / 2, BY + .08, 1.5), (RX - WX1, .16, 3)), ('wb', ((WX0 + WX1) / 2, BY + .08, WZ0 / 2), (WX1 - WX0, .16, WZ0)), ('wt', ((WX0 + WX1) / 2, BY + .08, (WZ1 + 3) / 2), (WX1 - WX0, .16, 3 - WZ1))):
    o = mesh(n, [(x * s[0] / 2, y * s[1] / 2, z * s[2] / 2) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], wall, c, seed=False)
    for p in o.data.polygons:          # one continuous plank pattern over all four wall pieces
        for li, vi in zip(p.loop_indices, p.vertices): q = o.data.vertices[vi].co; o.data.uv_layers[0].data[li].uv = ((q.x + q.y + c[0]) / 1.7, (q.z + c[2]) / 1.7)
def sidewall(x, n):
    o = box(n, (x, .6, 2.2), (.16, 7.4, 4.4), wall, seed=False)
    for p in o.data.polygons:
        for li, vi in zip(p.loop_indices, p.vertices): q = o.data.vertices[vi].co; o.data.uv_layers[0].data[li].uv = ((q.y + .2) / 1.7, (q.z + 2.2) / 1.7)
sidewall(-.08, 'left'); sidewall(RX + .08, 'right')
a = math.atan(.26); box('ceil', (RX / 2, .6, cz(.6) + .06), (RX + .2, 7.9, .1), ceil, (-a, 0, 0), grain='y', size=2)
for x in (.55, 2.0, 3.45, 4.9): box('beam', (x, .6, cz(.6) - .07), (.15, 7.8, .17), beam, (-a, 0, 0), grain='y', size=1.5)
box('plate', (RX / 2, BY - .07, 2.46), (RX, .14, .16), beam, grain='x', size=1.5)
box('skirt1', (RX / 2, BY - .015, .07), (RX, .03, .14), trim, grain='x', size=1); box('skirt2', (.015, .6, .07), (.03, 7.2, .14), trim, grain='y', size=1)
# ---------- window
wf = lambda n, c, s: box(n, c, s, trim, grain='xz'[s[2] > s[0]], size=1)
for x in (WX0, WX1): wf('wf', (x, BY - .01, (WZ0 + WZ1) / 2), (.1, .22, WZ1 - WZ0 + .1))
wf('wf', ((WX0 + WX1) / 2, BY - .01, WZ1 + .03), (WX1 - WX0 + .26, .24, .12)); wf('sill', ((WX0 + WX1) / 2, BY - .06, WZ0 - .03), (WX1 - WX0 + .3, .36, .06))
ww = (WX1 - WX0) / 3
for i in (1, 2): wf('mull', (WX0 + ww * i, BY + .05, (WZ0 + WZ1) / 2), (.055, .07, WZ1 - WZ0))
wf('mullh', ((WX0 + WX1) / 2, BY + .05, WZ0 + .78), (WX1 - WX0, .06, .045))
gl = bpy.data.materials.new('glass'); gl.use_nodes = True; n = gl.node_tree; n.nodes.clear(); o_ = n.nodes.new('ShaderNodeOutputMaterial'); t_ = n.nodes.new('ShaderNodeBsdfTransparent'); n.links.new(t_.outputs[0], o_.inputs[0])
glass = quad('glass', ((WX0 + WX1) / 2, BY + .05, (WZ0 + WZ1) / 2), WX1 - WX0, WZ1 - WZ0, gl)
for i in range(3):
    for j, (z0, z1) in enumerate(((WZ0, WZ0 + .76),)): quad('frost', (WX0 + ww * (i + .5), BY + .045, (z0 + z1) / 2), ww - .05, z1 - z0, mat(f'frost{i}{j}', image=pic(f'frost{i}{j}', art.frost(64 if j == 0 else 40, i + 3 * j)), alpha=True))
for i, (dx, s_, h_) in enumerate(((-.06, 1, .07), (.1, .8, .12), (-.04, 1.05, .09))): o = lathe('sillsnow', [(.36, 0), (.33, h_ * .45), (.18 - .06 * (i % 2), h_ * .9), (.02, h_)], 11, snow, (WX0 + ww * (i + .5) + dx, BY + .15, WZ0 - .01), (0, 0, i * .7)); o.scale = (s_, .28, 1)
# curtains: folded cloth, gathered to the sides
def curtain(x0, x1, tie):
    N, M_ = 15, 7; vs = []; fs = []
    for j in range(M_):
        z = 2.3 - j * (1.28 / (M_ - 1)); k = 1 - .42 * math.exp(-((z - 1.42) / .32) ** 2)
        for i in range(N): t = i / (N - 1); x = tie + (x0 + (x1 - x0) * t - tie) * k; vs.append((x, BY - .17 + .035 * math.sin(i * 2.1) * (.6 + .4 * k), z))
    for j in range(M_ - 1):
        for i in range(N - 1): q = j * N + i; fs.append((q, q + N, q + N + 1, q + 1))
    o = mesh('curtain', vs, fs, cur); l = o.data.uv_layers[0]
    for p in o.data.polygons:
        for li, vi in zip(p.loop_indices, p.vertices): i, j = vi % N, vi // N; l.data[li].uv = (i / (N - 1) * 1.0, 1 - j / (M_ - 1) * 1.24)
curtain(.38, .98, .5); curtain(2.62, 3.08, 3.0)
tube('rod', [(.26, BY - .17, 2.33), (3.2, BY - .17, 2.33)], .016, brass, 6); [cyl('rodend', (x, BY - .17, 2.33), .035, .05, brass, 6) for x in (.25, 3.21)]; [box('rodh', (x, BY - .09, 2.33), (.03, .18, .03), brass) for x in (.34, 1.82, 3.13)]
# ---------- outside
def pinetree(x, y, z, h):
    cyl('trunk', (x, y, z + h * .08), h * .03, h * .2, bark, 5); k = 6
    for i in range(k):
        t = i / k; r = h * .25 * (1 - t) ** .85 + .05; zz = z + h * (.14 + .8 * t); q = R.random() * 6
        lathe('pine', [(r, 0), (r * .5, h * .1), (.02, h * .25)], 7, pine, (x, y, zz), (0, 0, q), size=1.2, caps=False); lathe('psnow', [(r * .8, h * .045), (r * .42, h * .125), (.01, h * .262)], 7, snow, (x, y, zz), (0, 0, q + .3), size=1.5, caps=False)
def ground(name, xs, ys, f, m, size):
    vs = [(x, y, f(x, y)) for y in ys for x in xs]; n_ = len(xs); mesh(name, vs, [(j * n_ + i, j * n_ + i + 1, (j + 1) * n_ + i + 1, (j + 1) * n_ + i) for j in range(len(ys) - 1) for i in range(n_ - 1)], m, size=size)
gz = lambda x, y: -.35 - max(0, y - 9) * .085 + .28 * math.sin(x * .7 + y * .35) * min(1, (y - 4) / 5) + .15 * math.sin(x * 1.9 - y * .8)
ground('yard', [-16 + i * 1.5 for i in range(25)], [4.45 + i * 1.6 for i in range(20)], gz, snow, 3)
ground('valley', [-70 + i * 9 for i in range(16)], [34 + i * 7 for i in range(10)], lambda x, y: -2.55 + .25 * math.sin(x * .12 + y * .1), snow, 14)
def ridge(y, h, seed, m, w=110, n_=34):
    q = random.Random(seed); z = [h * (.5 + .5 * abs(math.sin(i * .55 + seed)) * .7 + .35 * q.random()) for i in range(n_)]; vs = []; fs = []
    for i in range(n_): x = -w * .8 + w * 1.6 * i / (n_ - 1); vs += [(x, y - h * 1.1, -6), (x + q.uniform(-1, 1), y - h * .45, -6 + z[i] * .5 + q.uniform(-.06, .06) * h), (x, y, -6 + z[i])]
    for i in range(n_ - 1):
        for j in range(2): a_ = i * 3 + j; fs += [(a_, a_ + 3, a_ + 4), (a_, a_ + 4, a_ + 1)]
    mesh('ridge', vs, fs, m, size=45)
mr1 = mat('mr1', 'snow_03', 96, (.5, .55, .78)); mr2 = mat('mr2', 'snow_03', 64, (.42, .42, .68)); ridge(150, 9.5, 2, mr1); ridge(230, 20, 5, mr2, 190)
for x, y, h in ((-3.75, 10.8, 4.5), (-4.9, 13.5, 4.3), (.75, 13, 4), (2.9, 9.2, 3.7), (-7.2, 19, 4.2), (-.7, 20, 2.7)): pinetree(x, y, gz(x, y) - .1, h)
for i in range(80): x = R.uniform(-75, 5); y = R.uniform(40, 92); (pinetree(x, y, -2.7, R.uniform(2.6, 4.6)) if y > 66 or not -33 < x < -4 else 0)
win = mat('win', tint=(1, .5, .14), emit=1.7, emit_only=True); housew = [mat(f'hw{i}', 'wood_planks', 64, c) for i, c in enumerate(((.55, .3, .22), (.5, .42, .36), (.35, .25, .2)))]; P['chimneys'] = []
def house(x, y, z, w, d, h, rz, m):
    with rec() as o:
        rf = w * .5; prism('hb', [(-w / 2, 0), (w / 2, 0), (w / 2, h), (0, h + rf), (-w / 2, h)], d, m, size=3)
        for s in (-1, 1): q = box('roof', (s * w * .27, d / 2, h + rf * .5 + .12), (w * .8, d + .7, .2), snow, (0, s * .785, 0), size=3)
        box('chim', (w * .25, d * .6, h + rf * .9), (.4, .4, 1.1), slab, size=1)
        for wx in (-.25, .25):
            quad('hw', (wx * w, -.03, h * .55), w * .17, h * .36, win, lg='glow')
        if R.random() < .7: quad('hw', (0, -.03, h + rf * .35), w * .13, h * .25, win, lg='glow')
        for wy in (.3, .7): quad('hw', (w / 2 + .03, d * wy, h * .55), d * .15, h * .36, win, (0, 0, math.pi / 2), lg='glow')
    group(o, (x, y, z), rz); c = Matrix.LocRotScale(V((x, y, z)), Euler((0, 0, rz)), V((1, 1, 1))) @ V((w * .25, d * .6, h + rf * .9 + .6)); P['chimneys'].append(tuple(c))
for i, (x, y, w, rz) in enumerate(((-10.3, 46, 3.2, .3), (-15.6, 47, 3.4, .1), (-21.5, 48, 3.2, .45), (-12.5, 53, 3.3, .2), (-18.6, 54, 3.5, .35), (-25, 55, 3.2, .4), (-14.6, 61, 3.3, .1), (-28.5, 62, 3.4, .4))): house(x, y, -2.6, w, w * 1.25, w * .55, rz, housew[i % 3])
with rec() as ch:   # village church
    box('nave', (0, 0, 1.8), (3.4, 6, 3.6), housew[1], size=3); box('tower', (0, -3.6, 3.4), (2, 2, 6.8), housew[1], size=3); lathe('spire', [(1.6, 0), (.05, 4)], 4, housew[2], (0, -3.6, 6.8), caps=False, size=3); box('cross', (0, -3.6, 11.2), (.1, .1, 1), iron); box('cross', (0, -3.6, 11.35), (.5, .1, .1), iron); quad('cw', (0, -4.62, 5.4), .6, 1, win, lg='glow'); quad('cw', (0, -4.62, 2.2), .8, 1.3, win, lg='glow')
    for s in (-1, 1): box('roof', (s * 1.0, 0, 4.25), (2.7, 6.4, .2), snow, (0, s * .785, 0), size=3)
group(ch, (-21.5, 63, -2.6), .3, scale=.8)
for i in range(7): x = -2.5 + i * 1.25; cyl('post', (x, 7.6, gz(x, 7.6) + .35), .06, .9, bark, 6); lathe('pcap', [(.1, 0), (.09, .06), (.02, .1)], 7, snow, (x, 7.6, gz(x, 7.6) + .8))
for z in (.3, .62): tube('rail', [(-2.5 + i * 1.25, 7.55, gz(-2.5 + i * 1.25, 7.6) + z) for i in range(7)], .035, bark, 5)
LP = V((-.73, 9.4, 1.32)); cyl('lpost', (-.73, 9.4, .4), .035, 1.7, iron, 6); [box('lbar', LP + V((a_ * .06, b_ * .06, 0)), (.018, .018, .19), iron) for a_ in (-1, 1) for b_ in (-1, 1)]; [box('lbar', LP + V((0, 0, z_)), (.15, .15, .025), iron) for z_ in (-.09, .09)]; box('lant', LP, (.1, .1, .16), mat('lantg', tint=(1, .5, .15), emit=3.2, emit_only=True), lg='glow'); lathe('lantt', [(.13, 0), (.02, .1)], 4, iron, LP + V((0, 0, .1))); light('lantern', 'POINT', LP - V((0, .2, 0)), 12, (1, .55, .2), 'glow', .08); P['lantern'] = [tuple(LP)]
# ---------- stove on a stone hearth
SX, SY = 4.42, 3.42
box('stonewall', (4.68, BY - .06, 1.25), (2.44, .12, 2.6), stone, size=1.5); box('hearth', (4.68, 3.55, .05), (2.44, 1.3, .1), slab, size=1.4, bev=.02)
box('mantel', (SX, BY - .2, 1.78), (1.75, .24, .08), beam, grain='x', size=1.2); [box('corbel', (SX + s * .7, BY - .17, 1.69), (.08, .16, .1), beam) for s in (-1, 1)]
fx, fz, fw, fh = SX, .66, .72, .46; y0 = SY - .33
box('sbot', (fx, SY, .36), (.98, .66, .1), iron, size=.8, bev=.015); box('stop', (fx, SY, 1.0), (1.04, .72, .07), ironl, size=.8, bev=.015); box('sback', (fx, SY + .3, .68), (.96, .05, .6), iron)
for s in (-1, 1): box('sside', (fx + s * .455, SY, .68), (.07, .64, .58), iron, size=.8); box('dside', (fx + s * (fw / 2 + .035), y0, fz), (.07, .05, fh + .14), ironl)
for s in (-1, 1): box('dh', (fx, y0, fz + s * (fh / 2 + .035)), (fw, .05, .07), ironl)
for s in (-1, 1): box('bar', (fx + s * .12, y0 - .005, fz), (.016, .02, fh), iron)
for sx in (-1, 1):
    for sy in (-1, 1): box('leg', (fx + sx * .4, SY + sy * .25, .2), (.07, .07, .24), iron, (0, sx * .12, 0))
tube('handle', [(fx + .41, y0 - .03, fz - .06), (fx + .41, y0 - .07, fz - .04), (fx + .41, y0 - .07, fz + .06)], .012, brass, 5)
pipe = cyl('pipe', (fx, SY + .12, 2.0), .085, 2.0, ironl, 10, size=.8); [cyl('ring', (fx, SY + .12, z), .1, .05, iron, 10) for z in (1.06, 1.62)]; lathe('collar', [(.19, -.02), (.19, .02)], 12, iron, (fx, SY + .12, cz(SY + .12) - .005), (-math.atan(.26), 0, 0))
char = mat('char', 'pine_bark', 48, (.2, .13, .1)); brick = mat('fbrick', 'mixed_brick_wall', 96, (.3, .2, .16)); box('firebrick', (fx, SY + .25, fz), (.84, .04, .54), brick, size=.7); ember = mat('ember', 'pine_bark', 32, (1, .3, .05), val=3, emit=3.5, emit_only=True)
for i, (x, y, z, rz, ry) in enumerate(((-.1, -.1, .485, .12, .05), (.12, .03, .485, -.15, -.04), (.0, -.04, .575, .35, .1))): o = cyl('log', (fx + x, SY + y, z), .055, .46, char, 7, size=.5); o.rotation_euler = (0, math.pi / 2 + ry, rz)
embers = [mat(f'em{i}', tint=c, emit=e, emit_only=True) for i, (c, e) in enumerate((((1, .1, .01), .5), ((1, .2, .02), 1.5), ((1, .34, .05), 3.2), ((.12, .05, .04), .15)))]
for i in range(90): s_ = R.uniform(.018, .045); x, y = R.uniform(-.36, .36), R.uniform(-.22, .18); box('coal', (fx + x, SY + y, .418 + R.uniform(0, .022)), (s_ * 1.3, s_, s_ * .8), embers[R.choice((0, 0, 1, 1, 2, 3, 3))], (R.random(), R.random(), R.random() * 3), lg='fire' + str(1 + int((x + .36) / .241) % 3))
flame = quad('flame', (fx, SY - .2, .645), .7, .44, mat('flame', tint=(1, .4, .08), emit=9, emit_only=True), lg='fire1'); flame.visible_camera = False; flame.visible_shadow = False
P['flame'] = [tuple(flame.matrix_world @ v.co) for v in flame.data.vertices] if False else [(fx - .35, SY - .2, .865), (fx + .35, SY - .2, .865), (fx + .35, SY - .2, .425), (fx - .35, SY - .2, .425)]
for g, dx, dz, e in (('fire1', -.17, 0, 15), ('fire2', .02, .1, 17), ('fire3', .19, -.03, 15)): light(g, 'POINT', (fx + dx, y0 - .07, fz + dz), e, (1, .36, .09), g, .07)
with rec() as kt:   # kettle on the stove
    lathe('k', [(.1, 0), (.125, .03), (.12, .1), (.07, .16), (.03, .17)], 10, mat('enamel', tint=(.08, .16, .2), rough=.25, spec=.6, coat=.5)); cyl('kl', (0, 0, .185), .018, .03, brass, 6); tube('ks', [(.1, 0, .06), (.17, 0, .1), (.2, 0, .155)], [.028, .02, .014], mat('enamel'), 6); tube('kh', [(-.08, 0, .14), (-.07, 0, .25), (.02, 0, .275), (.08, 0, .24), (.08, 0, .14)], .009, plast, 5)
KA = math.pi + .35; group(kt, (fx - .27, SY - .05, 1.036), KA); P['kettle'] = [tuple(V((fx - .27, SY - .05, 1.036)) + V((.2 * math.cos(KA), .2 * math.sin(KA), .17)))]
def log(x, y, z, r, l, ry=0): o = lathe('flog', [(r, -l / 2), (r, l / 2)], 8, [bark, cut], (x, y, z), (math.pi / 2, R.random() * 3, ry), size=.5); [setattr(p, 'material_index', 1) for p in o.data.polygons[-2:]]
WSX = 5.5   # log pile beside the stove
for j, n_ in enumerate((4, 3, 4, 3, 2)):
    for i in range(n_): log(WSX - .24 + i * .15 + (j % 2) * .075, 3.72, .18 + j * .13, .07 + R.uniform(-.006, .006), .42, R.uniform(-.04, .04))
for s in (-.34, .36): box('logr', (WSX + s, 3.72, .5), (.03, .4, .8), iron)
# mantel things
with rec() as mt:
    for i, (x, h) in enumerate(((-.62, .16), (-.5, .11), (.58, .13))): cyl('cnd', (x, 0, h / 2), .032, h, cream, 8); tube('wick', [(x, 0, h), (x, 0, h + .018)], .003, plast, 4); P.setdefault('candles', []).append((SX + x, BY - .2, 1.82 + h + .02)); light('cl', 'POINT', (SX + x, BY - .24, 1.82 + h + .06), .9, (1, .5, .17), 'candle', .03)
    lathe('vase', [(.05, 0), (.08, .07), (.06, .15), (.03, .19), (.04, .21)], 9, mat('vase', tint=(.16, .24, .27), rough=.4), (.33, 0, 0))
    for i in range(7): q = i * .9; tube('twig', [(.33, 0, .18), (.33 + .05 * math.cos(q), .03 * math.sin(q), .3), (.33 + .13 * math.cos(q), .05 * math.sin(q), .38 + .03 * (i % 3))], .004, bark, 4); lathe('berry', [(.004, -.014), (.014, 0), (.004, .014)], 5, mat('berry', tint=(.5, .04, .03), rough=.4), (.33 + .13 * math.cos(q), .05 * math.sin(q), .385 + .03 * (i % 3)))
    with rec() as fr: box('fr', (0, 0, .15), (.24, .025, .3), oak); quad('frp', (0, -.014, .15), .2, .26, mat('p_pine', image=pic('pine', art.poster('pine'))))
    group(fr, (-.29, .03, 0), rot=(-.14, 0, 0))
group(mt, (SX, BY - .2, 1.82))
# ---------- hifi console under the window
CX, CY, CH = 1.86, 3.86, .6
for z in (.12, CH): box('ct', (CX, CY, z), (2.3, .5, .04), wal, grain='x', size=1)
for x in (-1.13, -.38, .38, 1.13): box('cs', (CX + x, CY, .36), (.035, .48, .46), wal, grain='z', size=1)
box('cb', (CX, CY + .23, .36), (2.26, .02, .46), wal, size=1); [cyl('cl', (CX + x, CY + y, .05), .02, .1, brass, 6, r2=.028) for x in (-1.05, 1.05) for y in (-.18, .18)]
for i, x in enumerate((-.75, 0, .75)): w = .64 if i != 2 else .5; box('recs', (CX + x - (.35 - w / 2 - .02 if i == 2 else 0), CY - .02, .295), (w, .33, .31), [mat(f'spn{i}', image=pic(f'spn{i}', art.spines(int(w * 200), 62, 20 + i, True)), rough=.6)], uv=lambda p, n_, w=w: (p.x / w + .5, p.z / .31 + .5) if abs(n_.y) > .5 else (.3 + p.y * .1, .02))
box('lean', (CX + .93, CY - .02, .29), (.02, .33, .31), mat('sl1', tint=(.45, .16, .1)), (0, .2, 0))
def speaker(x, y, z):
    with rec() as o:
        box('sb', (0, 0, .24), (.28, .26, .48), wal, grain='z', size=.8); box('sf', (0, -.132, .24), (.25, .01, .45), plast)
        for zz, r in ((.16, .095), (.35, .045)): lathe('cone', [(r, 0), (r * .92, .012), (r * .35, -.02), (.01, -.012)], 12, mat('cone', tint=(.1, .09, .085), rough=.7), (0, -.138, zz), (math.pi / 2, 0, 0), caps=False); lathe('surround', [(r * 1.06, 0), (r, .014), (r * .93, .004)], 12, mat('sur', tint=(.35, .22, .12), rough=.5), (0, -.138, zz), (math.pi / 2, 0, 0), caps=False)
    group(o, (x, y, z), .06 if x < CX else -.12)
speaker(CX - .97, CY, CH + .02); speaker(CX + .97, CY, CH + .02)
TX, TY, TZ = CX + .42, CY - .02, CH + .02   # turntable
box('tt', (TX, TY, TZ + .055), (.46, .36, .07), oak, grain='x', size=.8, bev=.008); [cyl('ttf', (TX + x, TY + y, TZ + .01), .022, .02, plast, 8) for x in (-.19, .19) for y in (-.14, .14)]
cyl('platter', (TX - .05, TY, TZ + .1), .155, .02, ironl, 28); cyl('vinyl', (TX - .05, TY, TZ + .113), .15, .006, mat('vinyl', tint=(.012, .012, .014), rough=.22, spec=.6), 32); LZ = TZ + .1172
lab = mesh('label', [(.052 * math.cos(i * math.pi / 12), .052 * math.sin(i * math.pi / 12), 0) for i in range(24)], [tuple(range(24))], mat('label', tint=(.9, .9, .9), rough=.6), (TX - .05, TY, LZ)); cyl('spindle', (TX - .05, TY, LZ + .006), .004, .014, brass, 6)
P['label'] = [(TX - .05 + a_ * .052, TY + b_ * .052, LZ) for a_, b_ in ((-1, 1), (1, 1), (1, -1), (-1, -1))]; P['disc'] = [(TX - .05 + a_ * .15, TY + b_ * .15, LZ - .001) for a_, b_ in ((-1, 1), (1, 1), (1, -1), (-1, -1))]
cyl('armb', (TX + .16, TY + .11, TZ + .115), .028, .05, plast, 10); tube('arm', [(TX + .16, TY + .16, TZ + .148), (TX + .16, TY + .02, TZ + .146), (TX + .075, TY - .055, TZ + .135)], .006, brass, 6); box('head', (TX + .062, TY - .066, TZ + .13), (.022, .04, .014), plast, (0, 0, -.8))
AX, AZ = CX - .33, CH + .02   # amplifier with two meters
box('amp', (AX, CY + .02, AZ + .1), (.62, .32, .16), wal, grain='x', size=.8); [cyl('af', (AX + x, CY - .08, AZ + .01), .018, .02, plast, 6) for x in (-.25, .25)]
quad('ampf', (AX, CY - .143, AZ + .1), .59, .14, mat('ampf', image=pic('amp', art.amp()), rough=.4, spec=.5)); P['vu'] = []
for i, dx in enumerate((-.085, .06)): c = (AX + dx, CY - .146, AZ + .113); quad('vu', c, .125, .075, mat('vu', image=pic('vu', art.vu()), emit=1.7, emit_only=True), lg='glow'); P['vu'].append([(c[0] + a_ * .0625, c[1], c[2] + b_ * .0375) for a_, b_ in ((-1, 1), (1, 1), (1, -1), (-1, -1))])
box('led', (AX + .2, CY - .146, AZ + .05), (.01, .006, .01), mat('led', tint=(1, .15, .04), emit=8, emit_only=True), lg='glow'); light('ampg', 'POINT', (AX - .01, CY - .22, AZ + .12), .35, (1, .62, .25), 'glow', .05)
def plant(x, y, z, s, n_=11, seed=1, droop=.5, m=(leaf, leaf2)):
    q = random.Random(seed)
    with rec() as o:
        lathe('pot', [(.07, 0), (.1, .14), (.11, .14), (.11, .17), (.095, .17)], 10, terra); cyl('soil', (0, 0, .155), .094, .01, soil, 10)
        for i in range(n_):
            a_ = i * 2.4 + q.uniform(-.2, .2); L = q.uniform(.2, .36); h = q.uniform(.12, .34); D = V((math.cos(a_), math.sin(a_), 0)); N_ = V((-D.y, D.x, 0)); c = [V((0, 0, .16)), D * L * .4 + V((0, 0, .16 + h)), D * L * .8 + V((0, 0, .18 + h * 1.05)), D * L * 1.25 + V((0, 0, .18 + h * (1 - droop)))]; wd = [.004, .035, .05, .004]; vs = []
            for p_, w_ in zip(c, wd): vs += [p_ - N_ * w_ + V((0, 0, w_ * .35)), p_, p_ + N_ * w_ + V((0, 0, w_ * .35))]
            mesh('leaf', vs, [f for k in range(3) for f in ((k * 3, k * 3 + 1, k * 3 + 4, k * 3 + 3), (k * 3 + 1, k * 3 + 2, k * 3 + 5, k * 3 + 4))], m[i % 2])
    group(o, (x, y, z), scale=s)
plant(1.15, BY - .1, WZ0, .6, 9, 2); plant(2.5, BY - .1, WZ0, .55, 10, 5, .9)
# ---------- left wall: bookshelf, pictures, floor lamp
BX, B0, B1 = .17, 2.72, 3.72
for y in (B0, B1): box('bs', (BX, y, 1.0), (.32, .035, 2.0), oak, grain='z', size=1)
for i, z in enumerate((.06, .46, .86, 1.26, 1.66, 2.0)):
    box('bsh', (BX, (B0 + B1) / 2, z), (.32, B1 - B0, .03), oak, grain='y', size=1)
    if z < 1.9:
        w = (.93, .62, .93, .55, .7)[i]; y_ = B0 + .035 + w / 2 if i % 2 == 0 else B1 - .035 - w / 2; h = (.33, .29, .32, .28, .27)[i]
        box('books', (BX - .01, y_, z + .016 + h / 2), (.2, w, h), mat(f'bk{i}', image=pic(f'bk{i}', art.spines(int(w * 170), 48, 40 + i)), rough=.7), uv=lambda p, n_, w=w, h=h: (p.y / w + .5, p.z / h + .5) if abs(n_.x) > .5 else (.3, .5))
plant(BX, B0 + .2, 1.275, .5, 8, 8, 1.1); lathe('pottery', [(.05, 0), (.075, .08), (.04, .15), (.05, .17)], 8, terra, (BX, B0 + .22, .476)); box('radio', (BX, B0 + .16, 1.675 + .075), (.1, .2, .15), mat('rad', tint=(.55, .2, .12), rough=.5)); plant(BX, 3.3, 2.015, .4, 11, 12, 1.5)
for i, (y, z, k) in enumerate(((2.3, 1.72, 'disc'), (2.3, 1.05, 'sun'))): box('pf', (.02, y, z), (.03, .46, .62), trim, grain='z'); quad('pp', (.038, y, z), .4, .56, mat('p_' + k, image=pic(k, art.poster(k)), rough=.5), (0, 0, math.pi / 2))
LX, LY = .45, 3.93   # floor lamp in the corner
cyl('lb', (LX, LY, .015), .14, .03, iron, 10); tube('lp', [(LX, LY, .02), (LX, LY, 1.5)], .018, iron, 6)
shade = lathe('shade', [(.21, 1.42), (.13, 1.72)], 10, mat('shade', image=pic('shade', art.knit(32, 32, 'f2c98a', 6)), emit=2.1, rough=.9), (LX, LY, 0), caps=False, lg='lamp', size=.3); light('lamp', 'POINT', (LX, LY, 1.56), 20, (1, .62, .3), 'lamp', .06); shade.visible_shadow = False
# ---------- string lights
def strand(a_, b_, n_, sag, off, ph):
    pts = []; k = 4
    for i in range(n_ * k + 1): t = i / (n_ * k); u = (t * n_ / 3) % 1; p_ = V(a_).lerp(V(b_), t); p_.z -= sag * 4 * u * (1 - u); pts.append(p_)
    tube('wire', pts, .006, cable, 4)
    for i in range(n_ + 1):
        p_ = pts[min(i * k, len(pts) - 1)]; g = 'str' + str((i + ph) % 3 + 1); cyl('sock', p_ - V((0, 0, .018)), .011, .03, cable, 6); lathe('bulb', [(.008, -.062), (.019, -.045), (.02, -.03), (.01, -.008)], 7, mat('bulb', tint=(1, .55, .2), emit=42, emit_only=True), p_ - V((0, 0, .022)), lg=g).visible_glossy = False; P.setdefault(g, []).append(tuple(p_ - V((0, 0, .06))))
strand((.06, BY - .3, 2.4), (RX - .05, BY - .3, 2.4), 18, .11, 0, 0); strand((.05, 1.2, 2.5), (.05, BY - .3, 2.4), 9, .11, 0, 1)
# ---------- guitar on a wall hook between window and stove
with rec() as gt:
    top = mat('gtop', 'oak_veneer_01', 128, (1, .62, .28), val=1.1, rough=.3, spec=.5); side = mat('gside', 'black_walnut_veneer_01', 96, (.9, .5, .3), rough=.35)
    half = [(0, 0), (.1, .008), (.165, .05), (.19, .12), (.175, .19), (.13, .25), (.122, .29), (.14, .345), (.142, .4), (.11, .455), (.05, .48), (0, .482)]; out = half + [(-x, z) for x, z in half[-2:0:-1]]
    prism('gb', out, .09, side, (0, .004, 0), size=.6); prism('gt', out, .005, top, (0, 0, 0), size=.5, seed=False); mesh('hole', [(.045 * math.cos(i * math.pi / 8), -.002, .31 + .045 * math.sin(i * math.pi / 8)) for i in range(16)], [tuple(range(16))], plast)
    box('neck', (0, .01, .68), (.05, .03, .56), side); box('fb', (0, -.008, .64), (.046, .008, .62), plast); box('gh', (0, .012, 1.02), (.075, .02, .14), side); box('bridge', (0, -.006, .13), (.12, .012, .02), plast)
    for s in (-1, 1): [cyl('peg', (s * .05, .012, .985 + i * .03), .008, .018, brass, 5) for i in range(3)]
    for i in range(6): tube('gs', [(-.016 + i * .0064, -.014, .13), (-.014 + i * .0056, -.014, .95)], .0012, brass, 3)
group(gt, (3.16 + .11, BY - .12, .78), rot=(.0, .05, 0)); box('hook', (3.33, BY - .03, 1.75), (.13, .05, .05), iron); [box('hook', (3.33 + s * .045, BY - .1, 1.755), (.018, .15, .02), iron) for s in (-1, 1)]
lathe('pouf', [(.15, 0), (.235, .07), (.245, .15), (.2, .25), (.05, .285)], 12, kn, (.88, 1.78, 0), size=.5)          # knitted seat in the empty corner
# ---------- rug, armchair, table
box('rug', (2.98, 2.09, .008), (2.7, 1.5, .016), mat('rug', image=pic('rug', art.rug()), rough=1), (0, 0, .015), uv=lambda p, n_: (p.x / 2.7 + .5, p.y / 1.5 + .5))
with rec() as ac:   # faces -y before turning
    box('seat', (0, 0, .3), (.66, .68, .16), leath, bev=.03, size=.8); box('cush', (0, -.03, .43), (.56, .6, .14), leath, bev=.045, size=.8); box('back', (0, .32, .66), (.68, .17, .78), leath, (-.2, 0, 0), bev=.05, size=.8)
    for s in (-1, 1): box('armr', (s * .38, -.02, .44), (.15, .74, .36), leath, bev=.045, size=.8)
    for sx in (-1, 1):
        for sy in (-1, 1): cyl('cleg', (sx * .33, sy * .28, .11), .022, .22, wal, 6, r2=.032)
    N, M_ = 9, 12; vs = []; prof = [(.475, 1.06 - .62), (.47, .62), (.455, .8), (.44, .96), (.43, 1.07), (.37, 1.1), (.31, 1.07), (.285, .95), (.25, .8), (.215, .64), (.205, .57), (.2, .53)]   # blanket over the back and seat
    for j, (y, z) in enumerate(prof):
        for i in range(N): vs.append((-.06 + .34 * i / (N - 1), y + .008 * math.sin(i * 2.2 + j), z + .006 * math.sin(i * 1.7)))
    o = mesh('blanket', vs, [(j * N + i, j * N + i + 1, (j + 1) * N + i + 1, (j + 1) * N + i) for j in range(M_ - 1) for i in range(N - 1)], pla); l = o.data.uv_layers[0]
    for p in o.data.polygons:
        for li, vi in zip(p.loop_indices, p.vertices): l.data[li].uv = (vi % N / (N - 1) * .8, vi // N / (M_ - 1) * 2)
group(ac, (1.28, 2.55, 0), 1.0)
KX, KY, KZ = 2.72, 1.98, .42
with rec() as tb:
    cyl('tt', (0, 0, KZ - .02), .37, .04, oak, 14, size=1.1); cyl('tr', (0, 0, KZ - .055), .33, .03, wal, 14)
    for i in range(3): a_ = i * 2.094 + .5; tube('tl', [(.24 * math.cos(a_), .24 * math.sin(a_), KZ - .06), (.3 * math.cos(a_), .3 * math.sin(a_), 0)], [.022, .014], wal, 6)
    lathe('mug', [(.036, 0), (.043, .01), (.043, .095), (.037, .095), (.036, .03)], 12, mat('mug', tint=(.62, .2, .12), rough=.3, spec=.5), (-.08, -.12, KZ)); cyl('cocoa', (-.08, -.12, KZ + .08), .037, .004, mat('cocoa', tint=(.13, .05, .02), rough=.2), 12); tube('mh', [(-.123, -.12, KZ + .075), (-.15, -.12, KZ + .065), (-.15, -.12, KZ + .035), (-.123, -.12, KZ + .025)], .006, mat('mug'), 5)
    box('slv', (.13, .08, KZ + .004), (.3, .3, .007), mat('slv', image=pic('slv', art.poster('disc', 72, 100)[14:86]), rough=.5), (0, 0, .35), uv=lambda p, n_: (p.x / .3 + .5, p.y / .3 + .5)); box('bk1', (-.16, .15, KZ + .015), (.15, .21, .03), mat('bkc', tint=(.12, .22, .25), rough=.6), (0, 0, -.3)); box('bk2', (-.15, .15, KZ + .043), (.14, .2, .025), mat('bkd', tint=(.6, .36, .12), rough=.6), (0, 0, -.12))
    lathe('jar', [(.035, 0), (.045, .02), (.045, .07), (.038, .075)], 10, mat('jar', tint=(.9, .42, .14), rough=.3, emit=.5), (.2, -.17, KZ), lg='candle')
group(tb, (KX, KY, 0)); P['mug'] = [(KX - .08, KY - .12, KZ + .1)]; P['candles'].append((KX + .2, KY - .17, KZ + .085)); light('cl', 'POINT', (KX + .2, KY - .17, KZ + .14), 1.3, (1, .5, .17), 'candle', .03)
with rec() as bs:   # basket with yarn and a folded blanket
    lathe('bsk', [(.17, 0), (.21, .2), (.215, .22), (.19, .22), (.18, .1)], 12, mat('wick', 'wood_table_worn', 48, (.9, .6, .35)), size=.25); [lathe('yarn', [(.02, -.075), (.07, -.04), (.08, 0), (.07, .04), (.02, .075)], 8, k_, c_, (.4, .3, 0), size=.2) for k_, c_ in ((kn2, (-.06, .03, .2)), (kn, (.07, -.03, .21)), (pla, (.02, .09, .22)))]
group(bs, (3.225, 3.68, 0))
with rec() as bt:   # boots drying by the stove
    for dy, rz in ((-.1, .3), (.11, -.12)):
        with rec() as b1: prism('boot', [(0, .02), (.26, .02), (.285, .05), (.27, .095), (.19, .125), (.125, .165), (.118, .3), (0, .3)], .095, mat('bootl', 'brown_leather', 64, (.85, .6, .42), val=1.5, rough=.6), (0, -.047, 0), size=.5); box('sole', (.14, 0, .012), (.29, .105, .025), plast); box('cuff', (.059, 0, .3), (.135, .112, .045), mat('cuffm', tint=(.42, .33, .24)), bev=.01); [box('lace', (.155 + .022 * i, 0, .152 - .014 * i), (.01, .07, .01), mat('lacem', tint=(.4, .3, .2)), (0, .5, 0)) for i in range(3)]
        group(b1, (0, dy, 0), rz)
group(bt, (3.84, 3.33, .1), math.pi + .5)
# ---------- a fox asleep in the armchair: our own character
fur = mat('fur', image=pic('fur', art.fur()), rough=.95); furp = mat('furp', image=pic('furp', art.fur(stripe=0)), rough=.95); furl = mat('furl', tint=(.86, .68, .5), rough=.95); nose = mat('nose', tint=(.03, .02, .02), rough=.35); sock = mat('sock', tint=(.06, .035, .03), rough=.9)
fuv = lambda p, n_: (math.atan2(p.x, p.y) / 6.2832 * 2, p.z / .2); fuv2 = lambda p, n_: (p.x * 5 + p.y * 3, p.z * 5)
with rec() as ct:
    A_ = [math.radians(a) for a in range(-62, 236, 27)]; RR = [.06, .09, .104, .106, .1, .094, .092, .09, .086, .078, .066, .05]
    tube('cbody', [(.125 * math.cos(a), .13 * math.sin(a), r * .72) for a, r in zip(A_, RR)], RR, furp, 9, uv=fuv); lathe('cfill', [(.05, 0), (.1, .03), (.09, .07), (.04, .1)], 9, furp, (0, 0, 0), uv=fuv2)
    lathe('chaunch', [(.03, -.05), (.085, -.03), (.1, .0), (.08, .035), (.03, .055)], 9, furp, (.135, -.045, .085), (0, .75, -.25), uv=fuv2)
    T_ = [math.radians(a) for a in (-28, -44, -60, -76, -92, -106)]; tr = [.03, .044, .053, .055, .052, .046]; tp = [((.222 + .002 * i) * math.cos(a), (.24 - .002 * i) * math.sin(a), r_ * .86) for i, (a, r_) in enumerate(zip(T_, tr))]; tube('ctail', tp, tr, furp, 8, uv=fuv2); tube('ctip', [tp[-1], (-.105, -.212, .036), (-.15, -.178, .03)], [.0462, .036, .005], furl, 8)
    with rec() as hd:
        lathe('chead', [(.016, -.056), (.05, -.046), (.072, -.014), (.07, .016), (.046, .046), (.014, .056)], 9, furp, uv=fuv2); tube('cmuz', [(0, -.035, -.02), (0, -.072, -.022), (0, -.118, -.028)], [.046, .034, .013], furl, 7); box('cnose', (0, -.121, -.019), (.016, .012, .013), nose, bev=.003)
        for s_ in (-1, 1): mesh('cear', [(s_ * .012, .0, .042), (s_ * .062, .0, .022), (s_ * .052, .01, .122), (s_ * .036, .034, .032)], [(0, 1, 2), (1, 3, 2), (3, 0, 2)], furp, uv=fuv2); mesh('cearin', [(s_ * .0225, -.003, .046), (s_ * .055, -.003, .034), (s_ * .049, .006, .104)], [(0, 1, 2)], sock); tube('ceye', [(s_ * .018, -.0655, .007), (s_ * .03, -.066, .002), (s_ * .044, -.057, .008)], .0027, plast, 4)
    group(hd, (-.055, -.125, .13), rot=(.06, .12, .16))
    for x in (-.01, .045): lathe('cpaw', [(.008, -.04), (.022, -.028), (.024, .018), (.01, .036)], 7, sock, (x, -.172 + x * .25, .024), (math.pi / 2, 0, .35))
CT = V((1.28, 2.55, 0)) + Matrix.Rotation(1.0, 3, 'Z') @ V((-.035, -.045, .497)); group(ct, CT, .62, scale=.96); P['fox'] = [tuple(CT), tuple(CT + V((0, 0, .2)))]
# ---------- big lights
light('moon', 'SUN', (-4, 12, 8), 2.6, (.36, .5, 1), 'moon', .02, target=(2.3, 2.4, 0)); light('skyin', 'AREA', ((WX0 + WX1) / 2, BY + .5, 1.75), 26, (.34, .4, 1), 'moon', 1.9, target=((WX0 + WX1) / 2 + .2, 1, .3)); light('fill', 'AREA', (4.4, -2.2, 2.6), 26, (.5, .36, .95), 'fill', 3, target=(2.2, 3.4, .8))
for o in bpy.data.objects:
    if o.type == 'LIGHT' and o.data.type == 'AREA': o.visible_glossy = False; o.visible_camera = False
sk = quad('skyq', (0, 330, 10), 560, 70, mat('sky', image=pic('sky', art.sky()), emit=.55, emit_only=True), lg='moon'); P['sky'] = [(-280, 330, 45), (280, 330, 45), (280, 330, -25), (-280, 330, -25)]
w_ = bpy.data.worlds.new('w'); S.world = w_; w_.use_nodes = True; w_.node_tree.nodes['Background'].inputs[0].default_value = (.12, .15, .42, 1); w_.node_tree.nodes['Background'].inputs[1].default_value = .55; w_.lightgroup = 'moon'
cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); ROOT_ = kit.ROOT; ROOT_.objects.link(co); S.camera = co; cam.lens = 34; co.location = (4.55, -2.35, 1.62); co.rotation_euler = (V((2.5, 4.2, 1.1)) - co.location).to_track_quat('-Z', 'Y').to_euler(); cam.clip_end = 1000
# ---------- render
S.render.engine = 'CYCLES'; C = S.cycles; C.device = 'CPU'; C.samples = SPP; C.use_adaptive_sampling = False; C.max_bounces = 6; C.transparent_max_bounces = 12; C.sample_clamp_indirect = 4; C.caustics_reflective = C.caustics_refractive = False; C.use_denoising = False; C.use_light_tree = True; C.blur_glossy = 1
S.render.resolution_x = W; S.render.resolution_y = W * 9 // 16; S.render.resolution_percentage = 100; S.view_settings.view_transform = 'Standard'; S.render.use_persistent_data = True; C.pixel_filter_type = 'BLACKMAN_HARRIS'; C.filter_width = 1.3
VL.use_pass_z = True; VL.cycles.denoising_store_passes = True
S.use_nodes = True; N = S.node_tree; N.nodes.clear(); rl = N.nodes.new('CompositorNodeRLayers')
def outfile(name, sock, mode='RGB', depth='16'):
    f = N.nodes.new('CompositorNodeOutputFile'); f.base_path = OUT; f.format.file_format = 'OPEN_EXR'; f.format.color_mode = mode; f.format.color_depth = depth; f.format.exr_codec = 'ZIP'; f.file_slots[0].path = name + '_'; N.links.new(sock, f.inputs[0]); return f
bpy.context.view_layer.update(); fs = []
for g in GROUPS:
    d = N.nodes.new('CompositorNodeDenoise'); d.use_hdr = True; N.links.new(rl.outputs['Combined_' + g], d.inputs['Image']); N.links.new(rl.outputs['Denoising Normal'], d.inputs['Normal']); N.links.new(rl.outputs['Denoising Albedo'], d.inputs['Albedo']); fs.append(outfile(g, d.outputs[0]))
fs.append(outfile('z', rl.outputs['Depth'], depth='32')); S.frame_set(1); bpy.context.view_layer.update()
px = lambda p_: (lambda q: [q.x * W, (1 - q.y) * W * 9 / 16, q.z])(world_to_camera_view(S, co, V(p_)))
json.dump({'w': W, 'h': W * 9 // 16, 'px': {k: [[px(q) for q in p_] if isinstance(p_[0], (list, tuple)) else px(p_) for p_ in v] for k, v in P.items()}, 'world': P, 'cam': [list(r) for r in (co.matrix_world.inverted())], 'lens': cam.lens, 'pane': [WX0, WX1, WZ0, WZ1, BY]}, open(f'{OUT}/room.json', 'w'))
bpy.ops.render.render()
for f in fs: N.nodes.remove(f)
for g in GROUPS + ['z']:       # keep the full brightness range: some tools cut EXR values at 1
    im = bpy.data.images.load(f'{OUT}/{g}_0001.exr'); a = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(im.size[1], im.size[0], 4)[::-1, :, :3]; np.savez_compressed(f'{OUT}/{g}.npz', a=a[..., 0] if g == 'z' else a.astype(np.float16)); os.remove(f'{OUT}/{g}_0001.exr')
# masks: target white, everything in front of it cut out (antialiased coverage)
S.use_nodes = False; C.samples = 24; VL.cycles.denoising_store_passes = False; S.render.film_transparent = True; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; C.max_bounces = 1; VL.use_pass_z = False
inside = [o for o in bpy.data.objects if o.type == 'MESH']; glass.data.materials[0] = plast      # solid, or its mask would be see-through too
for name, t in (('glass', [glass]), ('flame', [flame]), ('label', [lab]), ('vu', [o for o in inside if o.name.startswith('vu')])):
    for o in inside: o.is_holdout = o not in t; o.hide_render = (o.name.startswith(('frost', 'flame', 'glass')) and o not in t)
    flame.visible_camera = name == 'flame'; S.render.filepath = f'{OUT}/m_{name}.png'; bpy.ops.render.render(write_still=True)
