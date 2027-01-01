"""Let real cloth fall over a lying person or a covered chest and keep the settled shape: OUT/drape_<name>.npz (points and faces).
NAMES=bed,ward,theatre. Runs once in the cloud; the shots only load the result, so every machine sees the same folds."""
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import heart, body
O = os.environ['OUT']


def cloth(name, x0, x1, y0, y1, z, colliders, step=.0125, frames=70, hole=None, grow=.05, mass=.25, bend=.6):
    s = bpy.context.scene; T = time.time(); nx, ny = int((x1 - x0) / step) + 1, int((y1 - y0) / step) + 1; r = random.Random(4)
    v = [(x0 + (x1 - x0) * i / (nx - 1), y0 + (y1 - y0) * j / (ny - 1), z + .012 * noise.noise(V((i * .11, j * .11, 2))) + .02 * noise.noise(V((i * .03, j * .03, 7)))) for j in range(ny) for i in range(nx)]
    f = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)]
    if hole: f = [q for q in f if not hole(*(sum(v[k][a] for k in q) / 4 for a in (0, 1)))]
    o = mesh(name, v, f, None, True); m = o.modifiers.new('c', 'CLOTH'); c = m.settings; c.quality = 7; c.mass = mass; c.tension_stiffness = c.compression_stiffness = 18; c.shear_stiffness = 6; c.bending_stiffness = bend; c.air_damping = 2; c.shrink_min = -grow
    k = m.collision_settings; k.collision_quality = 3; k.distance_min = .006; k.use_self_collision = True; k.self_distance_min = .005; m.point_cache.frame_end = frames + 1
    for q in colliders: q.modifiers.new('k', 'COLLISION'); q.collision.thickness_outer = .008; q.collision.cloth_friction = 14
    for i in range(1, frames + 1): s.frame_set(i)
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); a = np.empty(len(e.vertices) * 3, np.float32); e.vertices.foreach_get('co', a); a = a.reshape(-1, 3); q = np.array([tuple(p.vertices) for p in e.polygons], np.int32)
    np.savez_compressed(f'{O}/drape_{name}.npz', v=a.astype(np.float32), f=q); print('DRAPE', name, a.min(0).round(3), a.max(0).round(3), len(q), round(time.time() - T), 's', flush=True)
    for x in colliders: x.modifiers.remove(x.modifiers['k'])
    d = mesh('d_' + name, a, [tuple(x) for x in q], mat('cloth', (.25, .4, .6), .9), True); o.hide_render = True; return d


def solid(P):
    """The posed person as one still mesh."""
    dg = bpy.context.evaluated_depsgraph_get(); obs = []
    for o in P.parts:
        if o is P.body or 'short' in o.name or nm == 'awake' and 'shirt' in o.name: me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); obs.append(link(bpy.data.objects.new('solid', me)))
    o = join(obs, 'solid'); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, 40000 / len(o.data.polygons)); print('SOLID', len(o.data.polygons), flush=True); return o


for nm in os.environ['NAMES'].split(','):
    s = reset(540, 960, 24); s.render.use_motion_blur = False; random.seed(1); noise.seed_set(1); s.frame_set(1)
    if nm == 'theatre':
        m = heart.mound(); m.data.materials.append(mat('m', (.3, .2, .2))); cloth(nm, -.75, .75, -.8, .8, .36, [m], hole=lambda x, y: (x / .105) ** 2 + ((y - .01) / .125) ** 2 < 1, step=.0125); look = (0, 0, .2)
    else:
        P, top = (heart.sleeper('dan') if nm == 'bed' else __import__('neversleep').abed() if nm == 'awake' else heart.patient()); s.frame_set(1); b = solid(P); w = .75 if nm in ('bed', 'awake') else .43
        box = boxes('base', [((0, -.42, top - .15), (2 * w, 2.1, .3))], mat('m', (.7, .7, .7)), .04); print('LIE', nm, 'top', round(top, 3), 'body', coords(b).min(0).round(3), coords(b).max(0).round(3), flush=True)
        cloth(nm, -w - (.30 if nm in ('bed', 'awake') else .12), w + (.30 if nm in ('bed', 'awake') else .12), -1.62, .02 if nm == 'awake' else -.12, top + .42, [b, box]); look = (0, -.2, top)
    sky('hotel_room', az=-50, strength=1, sun=3, elev=45); c = Cam(32, 11); c.key(1, V(look) + V((.7, -1.6, 1.7)), look); s.render.filepath = f'{O}/drape_{nm}.jpg'; bpy.ops.render.render(write_still=True)
