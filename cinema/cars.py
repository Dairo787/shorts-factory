"""Prepare one vehicle once (paint, tinted glass, separate wheels) and save it as car_<name>.blend with a check picture."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
CARS = {  # our name: (asset, length, turn, options)
 'grey': ('volvo_s90', 4.96, 0, dict(faces=260000, wheel='(?i)tire|tyre|rim|wheel|pneu', recolor={'(?i)car.?paint|^paint|body.?paint|exterior': carpaint((.05, .065, .08)), '(?i)glass|window': tinted})),
 'white': ('malibu', 4.9, 0, dict(tyre='malibutyre', wheel='(?i)wheel', recolor={'malibupaint': carpaint((.62, .63, .64), .1), 'glass': tinted})),
 'blue': ('civic98', 4.2, 0, dict(tyre='Tire_MAT', wheel='Wheel_', recolor={'Body_MAT': carpaint((.012, .07, .30)), 'Glass_MAT': tinted})),
 'van': ('sprinter', 6.9, 0, dict(tyre='Cylinder', wheel='Cylinder', recolor={'Vitre': tinted, '^Carrosserie': carpaint((.72, .73, .74), 0)})),
 'red': ('carconcept', 4.6, 0, dict(tyre='(?i)tire|tyre', wheel='(?i)tire|tyre|rim|wheel(?!.*steer)', recolor={'(?i)glass|windshield|window': tinted})),
 'hatch': ('mb_a45', 4.35, 180, dict(tyre='(?i)tire|tyre|wheel', wheel='(?i)tire|tyre|wheel', recolor={}))}
n = sys.argv[-1]; O = os.environ['OUT']; s = reset(700, 450, 48); a, L, t, kw = CARS[n]; c = Car(a, L, t, '(?i)plate|licen', **kw)
for o, r in ((c.root, 'root'), (c.sprung, 'sprung'), (c.body, 'body')): o['role'] = r
c.root['len'] = L
for w, r in c.wheels: w['role'] = 'wheel'; w['r'] = float(r)
for o in [c.body] + [w for w, _ in c.wheels]:   # bake the simplification so the file stays small
    if o.modifiers: me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); old = o.data; o.data = me; bpy.data.meshes.remove(old)
print('MATS', n, sorted({m.material.name for m in c.body.material_slots if m.material}))
bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=f'{O}/car_{n}.blend', compress=True)
sky(az=-60); mesh('f', [(-99, -99, 0), (99, -99, 0), (99, 99, 0), (-99, 99, 0)], [(0, 1, 2, 3)], mat('g', (.12, .12, .13), .8)); cam = Cam(50, 11)
for i, w in enumerate(c.wheels): w[0].rotation_euler = .5, 0, 0
cam.o.data.sensor_fit = 'HORIZONTAL'
for v, p in (('front', (5, -7.5, 1.7)), ('back', (-6, 7, 2.6))): cam.key(1, p, (0, 0, .6)); s.frame_set(1); s.render.filepath = f'{O}/car_{n}_{v}.jpg'; bpy.ops.render.render(write_still=True)
