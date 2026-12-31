"""Prints what never-sleep needs to know about its props, with two small pictures. test:nsprobe"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import heart, body
O = os.environ['OUT']; s = reset(480, 480, 24)
def info(o): c = [o.matrix_world @ V(b) for b in o.bound_box]; return o.name, o.type, 'parent', o.parent and o.parent.name, 'lo', [round(min(p[i] for p in c), 3) for i in range(3)], 'hi', [round(max(p[i] for p in c), 3) for i in range(3)], 'polys', len(o.data.polygons) if o.type == 'MESH' else 0, [m.material.name for m in o.material_slots if m.material]
for m in ('alarm_clock_01', 'painted_wooden_nightstand'):
    obs = [link(o) for o in ph(m)]; bpy.context.view_layer.update()
    for o in obs: print('PROBE', m, *info(o), flush=True)
    if m[0] == 'a':
        sky('hotel_room', az=-50, strength=1, sun=3, elev=45); c = Cam(60, 11)
        for i, d in enumerate(((0, -.5, .12), (.5, 0, .12))): c.key(1, d, (0, 0, .06)); s.render.filepath = f'{O}/clock_{i}.jpg'; bpy.ops.render.render(write_still=True)
s = reset(480, 480, 24)
for k in ('red', 'white', 'blue', 'grey', 'van'):
    C = CarFile(k); bpy.context.view_layer.update()
    for o in (C.body, C.wheels[0][0]): print('PROBE car', k, *info(o), flush=True)
    for m in C.body.material_slots:
        c = coords(C.body); I = [v for p in C.body.data.polygons if p.material_index == m.slot_index for v in p.vertices]
        if I and re.search('(?i)light|lamp|glass|head|tail|lens|emis', m.material.name): q = c[I]; print('PROBE   lamp', k, m.material.name, q.min(0).round(2), q.max(0).round(2), flush=True)
s = reset(480, 480, 24); P = Person('max'); bpy.context.view_layer.update()
for o in P.parts: print('PROBE max', *info(o), 'keys', len(o.data.shape_keys.key_blocks) if getattr(o.data, 'shape_keys', None) else 0, flush=True)
print('PROBE eye', list(P.body['eye']), 'hs', P.body.get('hs'), 'scale', P.rig.scale.x, [b.name for b in P.rig.data.bones if re.search('eye|orbic|jaw', b.name)], flush=True)
print('PROBE keys', [k.name for k in P.body.data.shape_keys.key_blocks if re.search('(?i)eye', k.name)], flush=True); print('PROBE mats', [(m.material.name) for m in P.body.material_slots], flush=True)
