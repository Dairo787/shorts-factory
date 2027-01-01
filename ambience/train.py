"""The night train: a sleeping compartment beside a rainy lake. Built only by this code.
blender -b -P ambience/train.py -- OUT WIDTH SAMPLES   -> one plate per light group, masks, room.json, and the long strips that pass the window (out_*.npz)"""
import bpy, sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, art
from kit import *
import kit
OUT, W, SPP = (sys.argv[sys.argv.index('--') + 1:] + ['out/plates', '960', '64'])[:3]; W = int(W); SPP = int(SPP); os.makedirs(OUT, exist_ok=True)
reset(); S = bpy.context.scene; VL = S.view_layers[0]; R = random.Random(5); import props; from props import *
GROUPS = ['sky', 'fill', 'lamp', 'bed', 'dial', 'pass1', 'pass2', 'pass3']
for g in GROUPS: VL.lightgroups.add(name=g)
P = {}; pic = img_np
RX, BY, RH = 3.8, 2.6, 2.58; WX0, WX1, WZ0, WZ1 = .66, 2.74, .86, 1.90          # room, window.  x right (the way the train goes), y towards the window, z up
# ---------- materials
mah = mat('mah', 'sapele_veneer', 192, (.78, .44, .30), val=1.0, rough=.38, spec=.45, coat=.15); mahd = mat('mahd', 'rosewood_veneer1', 160, (.62, .38, .30), rough=.38, spec=.45, coat=.15); brass = mat('brass', tint=(.83, .56, .24), rough=.3, metal=1); iron = mat('iron', tint=(.05, .05, .055), rough=.45, spec=.5)
paper = mat('paper', image=pic('damask', art.damask()), rough=.9); ceil = mat('ceil', tint=(.66, .58, .44), rough=.7); floor = mat('floor', 'wood_floor_worn', 192, (.5, .36, .28), rough=.5)
velv = mat('velv', image=pic('velv', art.velvet()), rough=.95); velvd = mat('velvd', image=pic('velvd', art.velvet(col='26493f', seed=29)), rough=.95); cur = mat('cur', image=pic('cur', art.velvet(64, 64, '9a5f1e', 30)), rough=.95); lin = mat('linen', image=pic('linen', art.linen()), rough=.95); lin2 = mat('linen2', image=pic('linen2', art.linen(col='c9d2cc', seed=32)), rough=.95); qu = mat('quilt', image=pic('quilt', art.quilt()), rough=.95); pla = mat('plaid', image=pic('plaid', art.plaid(cols=('a8582c', '27403e', 'e0c890'))), rough=.95)
blk = mat('blackp', tint=(.03, .03, .035), rough=.35, spec=.5); cream = mat('cream', tint=(.82, .74, .58), rough=.5)
rb = lambda n, c, s, m=mah, **k: box(n, c, s, m, grain='xyz'[max(range(3), key=lambda i: s[i])], size=.9, **k)      # a board: grain along its longest side
# ---------- shell
box('floor', (RX / 2, 0, -.05), (RX + .2, 5.4, .1), floor, grain='y', size=2); box('back', (RX / 2, -2.7, 1.3), (RX + .2, .1, 2.8), mahd); CZ = .80
def papered(name, c, s, m=paper):
    o = box(name, c, s, m, seed=False)
    for p in o.data.polygons:
        for li, vi in zip(p.loop_indices, p.vertices): q = o.data.vertices[vi].co; o.data.uv_layers[0].data[li].uv = ((q.x + q.y + c[0] + c[1]) / .62, (q.z + c[2]) / .83)
for n, x0, x1, z0, z1, m in (('wl', -.1, WX0, 0, 2.7, paper), ('wr', WX1, RX + .1, 0, 2.7, paper), ('wb', WX0, WX1, 0, WZ0, mah), ('wt', WX0, WX1, WZ1, 2.7, paper)): papered(n, ((x0 + x1) / 2, BY + .08, (z0 + z1) / 2), (x1 - x0, .16, z1 - z0), m)
papered('left', (-.08, 0, 1.35), (.16, 5.4, 2.7)); papered('right', (RX + .08, 0, 1.35), (.16, 5.4, 2.7))
def panels(a0, a1, n, fixed, side):
    """Wainscot: boards, raised frames, a brass line on top."""
    def b(nm, a, z, la, lz, th, off, m): c, s = ((a, fixed - off, z), (la, th, lz)) if side == 'back' else ((fixed + off * (1 if side == 'left' else -1), a, z), (th, la, lz)); rb(nm, c, s, m)
    L = a1 - a0; b('wp', (a0 + a1) / 2, CZ / 2, L, CZ, .02, .01, mah); b('wcap', (a0 + a1) / 2, CZ + .015, L, .035, .05, .025, mahd); b('wline', (a0 + a1) / 2, CZ - .045, L, .008, .004, .023, brass); b('wskirt', (a0 + a1) / 2, .06, L, .12, .03, .015, mahd)
    for i in range(n): c = a0 + L * (i + .5) / n; w = L / n - .09; b('wf', c, .43, w, .56, .016, .026, mahd); b('wfi', c, .43, w - .07, .49, .012, .036, mah)
panels(0, RX, 6, BY, 'back'); panels(-2.6, BY, 8, 0, 'left'); panels(-2.6, BY, 8, RX, 'right')
prof = [(BY, 2.20), (BY - .10, 2.33), (BY - .30, 2.46), (BY - .62, 2.55), (BY - 1.1, RH), (-2.7, RH)]          # the roof of a railway car curves down to the window side
for (y0, z0), (y1, z1) in zip(prof, prof[1:]): mesh('ceil', [(-.1, y0, z0), (RX + .1, y0, z0), (RX + .1, y1, z1), (-.1, y1, z1)], [(0, 1, 2, 3)], ceil)
for x in (.02, 1.27, 2.53, RX - .02): tube('rib', [(x, y - .004, z - .004) for y, z in prof], .026, mahd, 4, size=.9)
rb('cornice', (RX / 2, BY - .03, 2.185), (RX, .06, .07), mahd); rb('cornl', (RX / 2, BY - .066, 2.17), (RX, .006, .012), brass)
# ---------- window: wooden frame, brass edge, blind, one big pane
pane = quad('pane', ((WX0 + WX1) / 2, BY + .04, (WZ0 + WZ1) / 2), WX1 - WX0, WZ1 - WZ0, mat('pane', tint=(.0, .0, .0), rough=.03, spec=.9))
for x, s in ((WX0, 1), (WX1, -1)): rb('wfr', (x - s * .03, BY - .02, (WZ0 + WZ1) / 2), (.10, .12, WZ1 - WZ0 + .16), mahd); box('wbr', (x + s * .026, BY - .01, (WZ0 + WZ1) / 2), (.014, .05, WZ1 - WZ0), brass)
rb('wft', ((WX0 + WX1) / 2, BY - .02, WZ1 + .03), (WX1 - WX0 + .16, .12, .10), mahd); rb('sill', ((WX0 + WX1) / 2, BY - .05, WZ0 - .03), (WX1 - WX0 + .22, .20, .05), mahd); box('wbb', ((WX0 + WX1) / 2, BY - .01, WZ0 + .003), (WX1 - WX0, .05, .014), brass)
BZ = 1.735; cyl('roller', ((WX0 + WX1) / 2, BY - .035, WZ1 - .035), .03, WX1 - WX0 - .04, lin, 8, rot=(0, math.pi / 2, 0)); n_ = 15
cloth('blind', n_ * 4 + 1, 4, lambda u, v: (WX0 + .035 + (WX1 - WX0 - .07) * u, BY - .03, WZ1 - .04 - (WZ1 - .04 - BZ) * v - (.035 * abs(math.sin(u * n_ * math.pi)) if v == 1 else 0)), lin, lambda u, v: (u * 8, v)); box('blindbar', ((WX0 + WX1) / 2, BY - .036, BZ + .015), (WX1 - WX0 - .07, .008, .012), brass)
P['hem'] = [(.52, BY - .13, 1.02), (2.88, BY - .13, 1.02)]; P['cord'] = [(1.86, BY - .045, BZ - .02), (1.86, BY - .045, BZ - .20)]; P['pane'] = [(WX0, BY + .04, WZ1), (WX1, BY + .04, WZ1), (WX1, BY + .04, WZ0), (WX0, BY + .04, WZ0)]
def curtain(x0, x1, out, seed):
    """out: the side it is pulled to. Full width at the rod, narrow at the tie, a little wider again at the hem."""
    def f(u, v):
        z = 2.02 - 1.25 * v; k = .46 + .54 * max(0, min(1, (z - 1.20) / .72)) ** 1.5 if z > 1.20 else .46 + .16 * min(1, (1.20 - z) / .40); w = (x1 - x0) * k; x = (x0 + w * u) if out < 0 else (x1 - w * (1 - u)); return x, BY - .13 + (.022 * math.sin(u * 24 + seed + .4 * math.sin(v * 3)) + .009 * math.sin(u * 43 + seed * 2 + v * 2)) * (1.15 - .35 * k), z
    cloth('curtain', 65, 19, f, cur, lambda u, v: (u * 3, v * 3)); w = (x1 - x0) * .47; xc = x0 + w / 2 if out < 0 else x1 - w / 2; s = out; rope = mat('tieb', tint=(.62, .4, .14), rough=.7); xo, xi = xc + s * (w / 2 + .02), xc - s * (w / 2 + .012); tube('tie', [(xo + s * .01, BY - .03, 1.275), (xo, BY - .11, 1.265), (xc + s * w * .25, BY - .182, 1.215), (xc - s * w * .25, BY - .182, 1.200), (xi, BY - .135, 1.235), (xi, BY - .06, 1.265)], .013, rope, 7); lathe('tiekn', [(.008, -.016), (.018, 0), (.008, .016)], 8, brass, (xo + s * .01, BY - .035, 1.275), (math.pi / 2, 0, 0)); lathe('tass', [(.020, -.115), (.017, -.05), (.011, -.034), (.016, -.018), (.006, 0)], 9, rope, (xc + s * w * .25, BY - .19, 1.205))
curtain(.40, .88, -1, 0); curtain(2.52, 3.00, 1, 1); tube('crod', [(.28, BY - .125, 2.04), (3.10, BY - .125, 2.04)], .014, brass, 7); [lathe('cknob', [(.01, -.03), (.028, 0), (.01, .03)], 7, brass, (x, BY - .125, 2.04), (0, math.pi / 2, 0)) for x in (.27, 3.11)]; [box('chold', (x, BY - .065, 2.04), (.02, .13, .02), brass) for x in (.33, 1.7, 3.05)]
# ---------- window seat
B0, B1, BYF, BT = .03, 2.06, 1.96, .50
rb('bbase', ((B0 + B1) / 2, (BYF + BY) / 2 + .03, .17), (B1 - B0, BY - BYF - .06, .30), mah); rb('bplinth', ((B0 + B1) / 2, BYF + .02, .335), (B1 - B0 + .02, .05, .05), mahd); rb('bside', (B1 + .0, (BYF + BY) / 2, .27), (.04, BY - BYF, .54), mahd)
for i in range(4): x = B0 + (B1 - B0) * (i + .5) / 4; rb('bpan', (x, BYF + .055, .17), (.44, .02, .20), mahd); lathe('bknob', [(.008, -.012), (.016, 0), (.010, .012)], 7, brass, (x, BYF + .035, .18), (math.pi / 2, 0, 0))
for i in range(2):
    x = B0 + (B1 - B0 - .03) * (i + .5) / 2; box('cush', (x, (BYF + BY) / 2 - .01, BT - .065), ((B1 - B0) / 2 - .03, BY - BYF - .04, .14), velv, bev=.035, seg=2, size=.35); tube('piping', [(x - .47, BYF - .012, BT - .012), (x + .47, BYF - .012, BT - .012)], .007, mat('pipe', tint=(.55, .36, .13), rough=.7), 5)
    for j in range(4): lathe('btn', [(.014, 0), (.010, .008)], 6, velvd, (x - .33 + .22 * j, (BYF + BY) / 2 - .02, BT + .003))
with rec() as p1: pillow(.44, .44, .17, pla, uvs=1.2)
group(p1, (.28, 2.33, BT + .20), rot=(1.22, .0, .25))
with rec() as p2: pillow(.38, .38, .15, mat('mustard', image=pic('must', art.knit(64, 64, 'b9802c', 33)), rough=.95), uvs=1.3, seed=3)
group(p2, (.55, 2.25, BT + .165), rot=(1.12, .1, -.15))
FX = (1.24, 2.33, BT + .002); FS = .98; TURN = .84
with rec() as fx: fox_sitting(TURN)
group(fx, FX, scale=FS); P['fox'] = [(FX[0], FX[1], FX[2]), (FX[0], FX[1], FX[2] + .2)]; P['ears'] = ear_px(TURN, FX, FS); P['muzzle'] = [(FX[0] + .12, BY + .04, FX[2] + .455)]
# ---------- folding table with lamp, tea and the ticket
TX, TY, TZ = 2.42, 2.33, .74; rb('ttop', (TX, TY, TZ - .015), (.62, .50, .03), mah, bev=.006); rb('tedge', (TX, TY - .252, TZ - .018), (.63, .012, .034), mahd); tube('tleg', [(TX, TY - .15, TZ - .03), (TX, TY - .15, 0)], [.02, .026], brass, 8); tube('tbr', [(TX, TY - .15, .45), (TX, BY - .03, .66)], .010, brass, 6); cyl('tfoot', (TX, TY - .15, .012), .07, .024, brass, 10)
LX, LY = 2.50, 2.43
lathe('lbase', [(.062, 0), (.062, .012), (.03, .03), (.014, .05), (.011, .17), (.018, .18), (.011, .20), (.010, .27)], 12, brass, (LX, LY, TZ)); shm = mat('shade', image=pic('shade', art.linen(48, 32, 'f4c37e', 34)), emit=1.5, rough=.9); shade = lathe('shade', [(.128, .215), (.118, .25), (.070, .345)], 14, shm, (LX, LY, TZ), caps=False, lg='lamp', size=.2); shade.visible_shadow = False
for i in range(28): a = i * math.pi / 14; box('fringe', (LX + .128 * math.cos(a), LY + .128 * math.sin(a), TZ + .205), (.006, .006, .024), mat('fringe', tint=(.9, .55, .2), emit=.5, rough=.9), lg='lamp')
light('lamp', 'POINT', (LX, LY, TZ + .27), 9, (1, .60, .27), 'lamp', .035)
with rec() as tea:      # tea glass in a brass holder on a saucer
    lathe('saucer', [(.03, 0), (.058, .008), (.060, .012), (.03, .008)], 14, cream); gl = mat('teag', tint=(.80, .27, .05), rough=.08, spec=.6, coat=.6, emit=.30); cyl('teal', (0, 0, .058), .031, .078, gl, 12); cyl('teat', (0, 0, .098), .031, .003, mat('teat', tint=(.75, .28, .06), rough=.1, spec=.7), 12); lathe('teagl', [(.033, .096), (.0335, .110), (.032, .110)], 12, mat('teagl', tint=(.30, .17, .09), rough=.08, spec=.9), caps=False); cyl('lemon', (.022, -.020, .112), .019, .005, mat('lemon', tint=(.86, .62, .10), rough=.5), 12, rot=(1.25, 0, .5))
    lathe('hold', [(.036, .01), (.037, .02), (.034, .026)], 12, brass, caps=False); lathe('hold2', [(.0345, .062), (.0365, .070), (.0345, .078)], 12, brass, caps=False); [box('holdb', (.0355 * math.cos(a), .0355 * math.sin(a), .044), (.004, .004, .045), brass, (0, 0, a)) for a in [i * math.pi / 3 + .3 for i in range(6)]]; tube('holdh', [(-.036, 0, .07), (-.062, 0, .066), (-.066, 0, .045), (-.055, 0, .026), (-.036, 0, .022)], .0045, brass, 5); tube('spoon', [(.012, .004, .09), (.036, .012, .165)], .003, brass, 5); box('sug', (.046, -.02, .018), (.014, .014, .012), cream, (0, 0, .4))
group(tea, (2.24, 2.20, TZ), -.5, scale=1.22); P['tea'] = [(2.24, 2.20, TZ + .125)]
with rec() as bk: box('bk1', (0, 0, .014), (.13, .19, .028), mat('bkc', tint=(.34, .09, .07), rough=.6)); box('bkp', (.004, 0, .014), (.128, .182, .020), cream); box('tk', (.01, -.01, .0300), (.055, .125, .0015), mat('tick', tint=(.85, .62, .36), rough=.8), (0, 0, .35)); box('tk2', (.01, -.01, .0309), (.040, .014, .001), mat('tickr', tint=(.55, .1, .07)), (0, 0, .35))
group(bk, (2.56, 2.19, TZ), .35)
# ---------- bed on the right
EX, EY0, EY1, EZ = 2.84, .20, 2.56, .46
rb('ebase', ((EX + RX) / 2 + .01, (EY0 + EY1) / 2, .17), (RX - EX - .02, EY1 - EY0, .34), mah); rb('erail', (EX + .005, (EY0 + EY1) / 2, .36), (.035, EY1 - EY0, .09), mahd); rb('efoot', ((EX + RX) / 2, EY0, .30), (RX - EX, .04, .60), mahd); rb('efootp', ((EX + RX) / 2, EY0 - .024, .34), (RX - EX - .16, .012, .38), mah); rb('efootc', ((EX + RX) / 2, EY0, .615), (RX - EX + .02, .06, .03), mahd)
for i in range(3): y = EY0 + .42 + .74 * i; rb('edr', (EX - .006, y, .17), (.018, .60, .22), mahd); box('epul', (EX - .024, y, .20), (.012, .12, .014), brass)
box('matt', ((EX + RX) / 2 + .04, (EY0 + EY1) / 2, EZ - .004), (RX - EX - .10, EY1 - EY0 - .05, .17), lin, bev=.04, seg=2, size=.5); q_ = random.Random(8); bump = [[q_.uniform(-.005, .006) for _ in range(40)] for _ in range(40)]
def duvet(u, v, top=.035, x0=EX - .035, drop=.20, y0=EY0 + .04, y1=1.83):
    x = x0 + (RX - .03 - x0) * u; e = (x - x0) / .11; z = EZ + .085 + top + .022 * math.sin(u * 5.2 + v * 3) * math.sin(v * 7 + 1) + bump[int(v * 30)][int(u * 24)]; k = max(0, 1 - e); y = y0 + (y1 - y0) * v
    return (x + .014 * k * math.sin(v * 26) - .035 * k, y, z - drop * k ** 1.2)
us = np.linspace(0, 1, 200); pt = np.array([duvet(u, .5) for u in us]); al = np.r_[0, np.cumsum(np.hypot(np.diff(pt[:, 0]), np.diff(pt[:, 2])))]; ev = lambda u: float(np.interp(u * al[-1], al, us))      # walk along the cloth, so the pattern is not stretched where it hangs
cloth('duvet', 33, 31, lambda u, v: duvet(ev(u), v), qu, lambda u, v: (u * al[-1], v * 1.59)); cloth('fold', 25, 4, lambda u, v: (lambda p: (p[0], p[1], p[2] + .010 + .006 * math.sin(u * 17 + v * 2)))(duvet(u, 1, .05, EX - .04, .17, 1.58 + .30 * v, 1.58 + .30 * v)), lin2, lambda u, v: (u * 6, v * 2))
for (x, y, z, rx, rz, sd) in ((3.33, 2.36, EZ + .25, .95, .04, 4), (3.30, 2.17, EZ + .17, .42, -.10, 6)):
    with rec() as p3: pillow(.66, .42, .19, lin if sd == 4 else lin2, 15, uvs=5, seed=sd)
    group(p3, (x, y, z), rot=(rx, 0, rz))
with rec() as ob:      # open book left on the blanket
    for s in (-1, 1): box('obp', (s * .068, 0, .018), (.132, .19, .016), mat('page', image=pic('page', art.linen(32, 48, 'efe4c8', 35)), rough=.9), (0, -s * .16, 0)); box('obc', (s * .071, 0, .006), (.14, .20, .006), mat('bkc'), (0, -s * .16, 0)); [box('obl', (s * .068, .065 - .018 * i, .0275), (.09, .004, .001), mat('inkl', tint=(.35, .28, .22)), (0, -s * .16, 0)) for i in range(8)]
bz = max(duvet((x - EX + .035) / (RX - .03 - EX + .035), (y - EY0 - .04) / (1.79 - EY0))[2] for x in np.linspace(3.02, 3.30, 8) for y in np.linspace(1.19, 1.41, 8)); group(ob, (3.16, 1.30, bz - .004), rot=(0, 0, -.35))      # on the highest fold, not above it
with rec() as ub:      # the upper bed, folded away
    rb('ub', (0, 0, 0), (.06, 1.62, .46), mahd); rb('ubf', (-.034, 0, 0), (.012, 1.50, .35), mahd); box('ubm', (.035, 0, .01), (.04, 1.58, .43), lin, bev=.012)
    for y in (-.45, .45): box('ubst', (-.012, y, 0), (.078, .045, .49), mat('strap', tint=(.20, .10, .05), rough=.6)); box('ublk', (-.054, y, -.06), (.012, .065, .05), brass)
group(ub, (RX - .075, 1.76, 1.98), rot=(0, .07, 0))
SCX = 3.36; lathe('scpl', [(.05, 0), (.045, .012), (.02, .02)], 10, brass, (SCX, BY - .02, 1.36), (math.pi / 2, 0, 0)); tube('scarm', [(SCX, BY - .03, 1.36), (SCX, BY - .12, 1.33), (SCX, BY - .15, 1.37), (SCX, BY - .15, 1.42)], .008, brass, 6); sc = lathe('scsh', [(.085, 1.40), (.078, 1.43), (.048, 1.50)], 12, shm, (SCX, BY - .15, 0), caps=False, lg='bed', size=.2); sc.visible_shadow = False; light('bedl', 'POINT', (SCX, BY - .16, 1.44), 4.2, (1, .58, .25), 'bed', .03)
def frame(kind, c, w, h, rot=(0, 0, 0)):
    with rec() as o: rb('fr', (0, .012, 0), (w + .05, .024, h + .05), mahd); quad('frp', (0, -.002, 0), w, h, mat('p_' + kind, image=pic(kind, art.routemap() if kind == 'map' else art.print_(kind)), rough=.5))
    group(o, c, rot=rot)
frame('light', (3.36, BY - .03, 1.86), .25, .33)
# ---------- left: small raincoat on a hook, umbrella, cases with a radio, map
HX, HZ = .20, 1.64; box('hkp', (HX, BY - .015, HZ + .02), (.16, .03, .06), mahd); tube('hk', [(HX, BY - .03, HZ + .02), (HX, BY - .09, HZ), (HX, BY - .10, HZ + .035)], .007, brass, 6)
yel = mat('oil', tint=(.80, .47, .05), rough=.42, spec=.45); yeld = mat('oild', tint=(.60, .33, .03), rough=.45, spec=.4)
with rec() as coat:
    lathe('cbody', [(.142, -.50), (.130, -.35), (.112, -.18), (.095, -.085), (.066, -.045), (.030, -.015)], 14, yel); lathe('chood', [(.03, -.10), (.062, -.085), (.070, -.045), (.046, .005), (.016, .035)], 10, yeld, (0, -.035, 0), (.30, 0, 0)); tube('chloop', [(-.012, -.012, .025), (-.006, .03, .088), (.006, .03, .088), (.012, -.012, .025)], .004, yeld, 5); lathe('chem', [(.145, -.505), (.146, -.485)], 14, yeld, caps=False)
    for s in (-1, 1): tube('cslv', [(s * .060, 0, -.070), (s * .108, -.012, -.125), (s * .138, -.022, -.24), (s * (.146 + .006 * s), -.030, -.40)], [.030, .039, .042, .046], yel, 9); box('cpkt', (s * .068, -.118, -.37), (.062, .016, .052), yeld, (-.10, 0, s * .45))
    box('cplk', (0, -.118, -.27), (.020, .03, .36), yeld, (-.10, 0, 0)); [lathe('cbtn', [(.011, 0), (.008, .006)], 7, brass, (0, -.118 - .012 * i, -.15 - .09 * i), (math.pi / 2, 0, 0)) for i in range(4)]
group(coat, (HX, BY - .135, HZ - .075), rot=(0, 0, .12), scale=.92); P['coat'] = [(HX, BY - .13, HZ), (HX, BY - .13, HZ - .45)]; coatm = [o for o in coat if o.name.startswith(('cbody', 'chood', 'chem', 'cslv', 'cplk', 'cbtn', 'cpkt', 'chloop'))]
with rec() as um: lathe('umb', [(.006, 0), (.030, .10), (.040, .40), (.030, .62), (.010, .66)], 8, mat('umb', tint=(.10, .16, .24), rough=.6, spec=.4)); tube('umh', [(0, 0, .66), (0, 0, .78), (.02, 0, .81), (.05, 0, .80), (.055, 0, .77)], .010, mahd, 6); cyl('umt', (0, 0, -.03), .005, .06, brass, 5)
group(um, (.17, 1.72, .07), rot=(-.05, -.13, .4))
def suitcase(c, s, col, seed, rz):
    with rec() as o:
        w, d, h = s; m = mat(f'case{seed}', image=pic(f'case{seed}', art.case(192, 72, col, seed)), rough=.6); dk = mat(f'cased{seed}', tint=tuple(float(v) ** 2.2 * .5 for v in art.hx(col)), rough=.6); box('sc', (0, 0, h / 2), (w, d, h), m, bev=.018, uv=lambda p, n: (p.x / w + .5, p.z / h + .5) if abs(n.y) > .5 else ((p.x / w + .5, .97) if abs(n.z) > .5 else (.01, p.z / h + .5)))
        for a in (-1, 1):
            for b in (-1, 1): [box('sccr', (a * (w / 2 - .025), b * (d / 2 - .025), z), (.056, .056, .05), dk, bev=.008) for z in (.024, h - .024)]
            box('sclk', (a * w * .3, -d / 2 - .004, h * .62), (.035, .010, .035), brass)
        tube('sch', [(-.055, -d / 2, h * .62), (-.045, -d / 2 - .03, h * .62), (.045, -d / 2 - .03, h * .62), (.055, -d / 2, h * .62)], .008, dk, 6)
    group(o, c, rz)
suitcase((.60, 1.52, 0), (.68, .42, .24), '7d4327', 41, .10); suitcase((.62, 1.53, .24), (.58, .38, .18), '2f5a55', 44, -.07); RZ = .42
with rec() as ra:
    box('rb', (0, 0, .085), (.32, .13, .17), mahd, bev=.022, seg=2, size=.5); quad('rdial', (.055, -.0665, .115), .17, .05, mat('dial', image=pic('dial', art.dial()), emit=1.5, emit_only=True), lg='dial'); quad('rgr', (-.09, -.0665, .085), .10, .115, mat('grille', image=pic('grille', art.linen(24, 24, 'a98a55', 36)), rough=.9)); [lathe('rkn', [(.014, 0), (.011, .014)], 9, brass, (x, -.066, .050), (math.pi / 2, 0, 0)) for x in (.0, .055, .11)]; tube('rha', [(-.12, 0, .17), (-.10, 0, .205), (.10, 0, .205), (.12, 0, .17)], .008, brass, 6); tube('rant', [(.14, .03, .17), (.24, .05, .46)], .0025, brass, 4)
group(ra, (.60, 1.50, RZ), .18); light('dialg', 'POINT', (.64, 1.38, RZ + .115), .22, (1, .6, .25), 'dial', .04)
frame('map', (.03, 1.98, 1.42), .46, .33, (0, 0, math.pi / 2)); frame('engine', (.03, 1.42, 1.42), .26, .34, (0, 0, math.pi / 2))
# ---------- luggage rack over the window
for y in (BY - .05, BY - .17, BY - .29): tube('rk', [(.50, y, 2.11), (2.98, y, 2.11)], .009, brass, 6)
tube('rkr', [(.50, BY - .30, 2.16), (2.98, BY - .30, 2.16)], .009, brass, 6)
for x in (.55, 1.74, 2.93): tube('rkb', [(x, BY - .01, 2.06), (x, BY - .30, 2.11), (x, BY - .30, 2.165)], .010, brass, 6)
suitcase((1.02, BY - .19, 2.122), (.52, .26, .17), '8c6a34', 47, .03); suitcase((2.34, BY - .19, 2.122), (.60, .26, .18), '6b2f2b', 51, -.02); lathe('hatb', [(.13, 0), (.13, .13), (.137, .13), (.137, .17), (.02, .18)], 14, mat('hatb', tint=(.44, .50, .44), rough=.7), (1.62, BY - .18, 2.122)); cyl('hatr', (1.62, BY - .18, 2.19), .1315, .022, mat('hatr', tint=(.55, .16, .1)), 14)
# ---------- floor
quad_ = mesh('carpet', [(.95, -1.4, .006), (2.55, -1.4, .006), (2.55, 1.86, .006), (.95, 1.86, .006)], [(0, 1, 2, 3)], mat('runner', image=pic('runner', art.runner()), rough=1), uv=lambda p, n: ((p.x - .95) / 1.6, (p.y + 1.4) / 3.26))
for i, (x, y, rz) in enumerate(((2.46, 1.74, 2.05), (2.50, 1.57, 2.30))):       # slippers beside the bed
    fw = lambda y: .050 * max(0, 1 - abs(y / .137) ** 2.6) ** .5 * (1 + .9 * y); ol = [(s * fw(y), y) for s, ys in ((1, np.linspace(-.136, .136, 11)), (-1, np.linspace(.136, -.136, 11)[1:-1])) for y in ys]; nn = len(ol)
    with rec() as sl:      # open at the heel: sole, woollen inside, toe cap, fluffy edge
        [mesh('sls', [(x * k, y * k, z) for z in (z0, z1) for x, y in ol], [tuple(range(nn, 2 * nn))] + [(j, (j + 1) % nn, nn + (j + 1) % nn, nn + j) for j in range(nn)], m, size=.3) for k, z0, z1, m in ((1.04, 0, .018, mat('sls', tint=(.20, .12, .07))), (.97, .016, .026, mat('slw', image=pic('slw', art.knit(48, 48, 'e6d6b4', 37)), rough=1)))]
        arc = lambda u, y, g=1.: (-fw(y) * 1.06 * g * math.cos(math.pi * u), y, .016 + .064 * g * max(0, 1 - max(0, (y + .01) / .146) ** 2.4) ** .5 * math.sin(math.pi * u)); cloth('slt', 11, 8, lambda u, v: arc(u, -.01 + .145 * v), mat('slr', image=pic('slr', art.knit(48, 48, '9a3327', 38)), rough=1), lambda u, v: (u, v)); tube('slf', [arc(u, -.012, 1.02) for u in np.linspace(0, 1, 11)], .010, mat('slw'), 7)
    group(sl, (x, y, .006), rz)
# ---------- light.  The pane is black glass that mirrors the room; what passes outside is added later, so its light comes in from a flat lamp on the glass
xm = (WX0 + WX1) / 2; zm = (WZ0 + BZ) / 2
light('sky', 'AREA', (xm, BY - .03, zm), 7, (.42, .68, .86), 'sky', WX1 - WX0 - .1, target=(xm, 0, .5), shape='RECTANGLE', size_y=BZ - WZ0 - .06); light('fill', 'AREA', (1.9, -2.3, 2.3), 15, (.62, .50, .62), 'fill', 2.4, target=(1.9, 2.4, .7))
for i, x in enumerate((WX0 + .25, xm, WX1 - .25)): light(f'pass{i + 1}', 'AREA', (x, BY - .03, 1.45), 9, (1, .66, .34), f'pass{i + 1}', .5, target=(xm + (x - xm) * -.6, .4, .5))
for o in bpy.data.objects:
    if o.type == 'LIGHT' and o.data.type == 'AREA': o.visible_glossy = False; o.visible_camera = False
w_ = bpy.data.worlds.new('w'); S.world = w_; w_.use_nodes = True; w_.node_tree.nodes['Background'].inputs[1].default_value = 0
cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); kit.ROOT.objects.link(co); S.camera = co; cam.lens = 31.5; co.location = (2.02, -1.98, 1.34); co.rotation_euler = (V((1.86, 2.6, 1.02)) - co.location).to_track_quat('-Z', 'Y').to_euler()
cycles(W, W * 9 // 16, SPP); [setattr(o, 'visible_glossy', False) for o in [*fx, shade] + [b for b in bpy.data.objects if b.name.startswith('fringe')]]      # their mirror picture right behind them looks like a second head
for o in [*tea, *bk]: o.visible_glossy = False      # no stray bits of them in the black pane
for o in bpy.data.objects:
    if o.name.startswith(('rk', 'crod', 'cknob', 'chold')): o.visible_shadow = False
    if o.name.startswith('back'): o.visible_glossy = False
finish(OUT, 'train', GROUPS, co, P, W, {'glass': [pane], 'coat': coatm}, by=BY + .04)
