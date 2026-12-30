"""Measuring job for the ant video: where the butterfly's own mouthpart is, and what the white patch on the trousers is."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
O = os.environ['OUT']
def shoot(name, at, frm, size):
    s = bpy.context.scene; c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); link(c); c.data.type = 'ORTHO'; c.data.ortho_scale = size; c.data.clip_start = .001; c.data.clip_end = 1e4; c.location = frm; c.rotation_mode = 'QUATERNION'; c.rotation_quaternion = (V(at) - V(frm)).to_track_quat('-Z', 'Y'); s.camera = c; s.render.filepath = f'{O}/{name}.jpg'; bpy.ops.render.render(write_still=True)
def isles(o):
    n = len(o.data.vertices); p = np.arange(n); e = np.empty(len(o.data.edges) * 2, np.int32); o.data.edges.foreach_get('vertices', e); e = e.reshape(-1, 2)
    while True:
        q = p.copy(); m = np.minimum(q[e[:, 0]], q[e[:, 1]]); np.minimum.at(q, e[:, 0], m); np.minimum.at(q, e[:, 1], m); q = q[q]
        if (q == p).all(): return p
        p = q
s = reset(900, 900, 24); s.render.use_motion_blur = False; sky(az=-20)
o = join(glb('fly_a'), 'fly'); c = coords(o); I = isles(o); print('FLY', c.min(0), c.max(0), len(c), 'isles', len(set(I)))
for i in sorted(set(I), key=lambda i: -(I == i).sum())[:40]: q = c[I == i]; print('ISLE', i, len(q), q.min(0).round(1), q.max(0).round(1))
for lo in range(-90, -40, 2): q = c[(c[:, 0] >= lo) & (c[:, 0] < lo + 2) & (abs(c[:, 1]) < 6)]; print('X', lo, len(q), (q[:, 1].min().round(1), q[:, 1].max().round(1), q[:, 2].min().round(1), q[:, 2].max().round(1)) if len(q) else '')
for x in range(-70, -45, 5): boxes(f'm{x}', [((x, 30, -5), (.3, .3, 60))], mat('red', (1, 0, 0)))
for z in range(-25, 15, 5): boxes(f'n{z}', [((-55, 30, z), (60, .3, .3))], mat('blue', (0, 0, 1)))
shoot('fly_side', (-55, 0, -5), (-55, -200, -5), 40); shoot('fly_front', (-55, 0, -5), (-255, 0, -5), 40); shoot('fly_under', (-55, 0, -5), (-55, 0, -205), 40)
s = reset(700, 700, 24); s.render.use_motion_blur = False; sky(az=-20); P = Person('max2')
print('PARTS', [(x.name, x.type, [m.material.name if m.material else None for m in x.material_slots], x.hide_render) for x in P.parts]); bpy.context.view_layer.update(); L = P.rig.matrix_world @ P.rig.data.bones['lowerleg02.L'].head_local; print('LEG', L)
dg = bpy.context.evaluated_depsgraph_get(); at = V((L.x, L.y, .16))
for a in range(0, 360, 20):
    for z in (.10, .14, .18, .22):
        d = V((math.cos(math.radians(a)), math.sin(math.radians(a)), 0)); h = s.ray_cast(dg, V((L.x, L.y, z)) + d * .4, -d)
        if h[0] and h[4].name != next(x.name for x in P.parts if 'casualsuit' in x.name): print('HIT', a, z, h[4].name, h[1])
for i, d in enumerate(((0, -1), (1, 0), (.7, -.7), (.7, .7))): shoot(f'leg{i}', at, at + V((*d, 0)) * 3, .5)
P.body.hide_render = True; shoot('leg_nobody', at, at + V((.7, -.7, 0)) * 3, .5)
