"""Turn the anatomical muscle model into a posable person (people/muscle.blend): finds its joints by slicing, then skins it to the
same bone names our characters use, so any captured motion works on it."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
O = os.environ['OUT']; s = reset(500, 850, 32); o = join(glb('ecorche'), 'muscle'); c = coords(o); H = 1.80; lo, hi = c.min(0), c.max(0); k = H / (hi[2] - lo[2]); o.data.transform(Matrix.Scale(k, 4) @ Matrix.Translation((-(lo[0] + hi[0]) / 2, -(lo[1] + hi[1]) / 2, -lo[2])))
c = coords(o); ax = np.abs(c[:, 0]); arm = np.zeros(len(c), bool); last = None
for z in np.arange(1.50, .55, -.01):   # split arms from trunk and legs at the empty gap in every slice
    i = np.nonzero(np.abs(c[:, 2] - z) < .005)[0]; x = np.sort(ax[i]); g = np.diff(x); m = (x[:-1] > .12) & (x[:-1] < .45); j = np.argmax(np.where(m, g, 0)) if m.any() else 0
    if m.any() and g[j] > .006: last = (x[j] + x[j + 1]) / 2
    cut = last if last else .165 + .02 * (1.5 - z) / .2; arm[i] = ax[i] > cut
def mid(z, want, h=.012): q = c[(np.abs(c[:, 2] - z) < h) & (c[:, 0] > 0) & (arm == want)]; return (q.min(0) + q.max(0)) / 2
top_arm = c[arm][:, 2].max(); low_arm = c[arm][:, 2].min(); wz = low_arm + .19; ez = (1.46 + wz) / 2 + .0
kn, an = mid(.505, False), mid(.085, False); hip = np.array([.092, mid(.93, False)[1], .945]); sh = np.array([.185, mid(1.42, True)[1], 1.455]); el, wr = mid(ez, True), mid(wz, True); sp = lambda z: np.array([0, mid(z, False)[1], z])
hand = mid(low_arm + .05, True); print('JOINTS', {k_: np.round(v, 3).tolist() for k_, v in dict(knee=kn, ankle=an, hip=hip, shoulder=sh, elbow=el, wrist=wr, hand=hand).items()}, 'arm', round(float(low_arm), 2), round(float(top_arm), 2))
toe = np.array([an[0] + .02, c[c[:, 2] < .05][:, 1].min() + .07, .025]); BN = [('root', None, sp(.98), sp(1.05)), ('spine05', 'root', sp(1.05), sp(1.16)), ('spine03', 'spine05', sp(1.16), sp(1.30)), ('spine01', 'spine03', sp(1.30), sp(1.47)), ('neck01', 'spine01', sp(1.49), sp(1.54)), ('neck03', 'neck01', sp(1.54), sp(1.60)), ('head', 'neck03', sp(1.60), sp(1.78))]
for sd, sx in (('L', 1), ('R', -1)):
    f = lambda v: np.array(v) * (sx, 1, 1); BN += [('clavicle.' + sd, 'spine01', f((.03, sh[1], 1.47)), f(sh)), ('upperarm01.' + sd, 'clavicle.' + sd, f(sh), f(el)), ('lowerarm01.' + sd, 'upperarm01.' + sd, f(el), f(wr)), ('wrist.' + sd, 'lowerarm01.' + sd, f(wr), f(hand)), ('upperleg01.' + sd, 'root', f(hip), f(kn)), ('lowerleg01.' + sd, 'upperleg01.' + sd, f(kn), f(an)), ('foot.' + sd, 'lowerleg01.' + sd, f(an), f(toe)), ('toe1-1.' + sd, 'foot.' + sd, f(toe), f(toe + (0, -.06, 0)))]
ad = bpy.data.armatures.new('rig'); rig = link(bpy.data.objects.new('muscle_rig', ad)); bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
for n, p, a, b in BN:
    e = ad.edit_bones.new(n); e.head, e.tail = V(a), V(b)
    if p: e.parent = ad.edit_bones[p]
bpy.ops.object.mode_set(mode='OBJECT'); W = {n: np.zeros(len(c)) for n, *_ in BN}; z = c[:, 2]; y = c[:, 1]; st = lambda v, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
def chain(sel, prs, names):   # names from top to bottom, prs = blend zones (z low, z high)
    r = np.ones(sel.sum())
    for (a, b), n in zip(prs, names): t = st(z[sel], a, b); W[n][sel] += r * t; r = r * (1 - t)
    W[names[-1]][sel] += r
for sd, sx in (('L', 1), ('R', -1)):
    side = c[:, 0] * sx > 0; chain(arm & side, [(sh[2] - .02, sh[2] + .05), (el[2] - .045, el[2] + .045), (wr[2] - .025, wr[2] + .025)], [f'clavicle.{sd}', f'upperarm01.{sd}', f'lowerarm01.{sd}', f'wrist.{sd}'])
    leg = ~arm & side & (z < 1.0); hz = .90 + .35 * np.clip(ax - .05, 0, .2); t = 1 - st(z, hz - .07, hz + .06); W['root'][leg] += (1 - t)[leg]; r = t * leg; u = st(z, kn[2] - .06, kn[2] + .06); W[f'upperleg01.{sd}'] += r * u; r = r * (1 - u); u = st(z, an[2] - .015, an[2] + .05); W[f'lowerleg01.{sd}'] += r * u; r = r * (1 - u); u = st(y, toe[1] - .02, toe[1] + .02); W[f'foot.{sd}'] += r * u; W[f'toe1-1.{sd}'] += r * (1 - u)
tr = ~arm & (z >= 1.0); chain(tr, [(1.60, 1.64), (1.53, 1.58), (1.46, 1.52), (1.26, 1.34), (1.12, 1.20), (1.0, 1.08)], ['head', 'neck03', 'neck01', 'spine01', 'spine03', 'spine05', 'root'])
for n, w in W.items():
    g = o.vertex_groups.new(name=n); q = np.round(w * 40).astype(int)
    for v in range(1, q.max() + 1):
        i = np.nonzero(q == v)[0]
        if len(i): g.add(i.tolist(), v / 40, 'REPLACE')
m = o.modifiers.new('Armature', 'ARMATURE'); m.object = rig; m.use_deform_preserve_volume = True; o.parent = rig; o.data.shade_smooth()
for sl in o.material_slots:
    p = principled(sl.material)
    if p: p.inputs['Coat Weight'].default_value = .45; p.inputs['Coat Roughness'].default_value = .18; p.inputs['Subsurface Weight'].default_value = .08; p.inputs['Subsurface Radius'].default_value = (1, .2, .1); p.inputs['Subsurface Scale'].default_value = .006
bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=f'{O}/muscle.blend', compress=True)
os.environ['PEOPLE'] = O; import lib; lib.PEOPLE = O; s = reset(420, 700, 24); s.render.use_motion_blur = False; sky(az=-35); mesh('f', [(-99, -99, 0), (99, -99, 0), (99, 99, 0), (-99, 99, 0)], [(0, 1, 2, 3)], mat('g', (.2, .2, .2))); P = Person('muscle'); k = Clip('09_03'); print('LIFT', P.ground(k, 'muscle', 8)); cam = Cam(50, 16); cam.key(1, (3.6, -2.6, 1.2), (0, 0, .95))
for i in range(4): P.pose(1, k, i / 4); s.frame_set(1); s.render.filepath = f'{O}/muscle_{i}.jpg'; bpy.ops.render.render(write_still=True)
