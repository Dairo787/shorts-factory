"""Look at downloaded models before use: three sides of each, with size, parts and materials. NAMES=a,b,c OUT=dir"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
O = os.environ['OUT']
for n in os.environ['NAMES'].split(','):
    s = reset(560, 560, 24); s.render.use_motion_blur = False; obs = glb(n); lo = np.min([coords(o).min(0) for o in obs], 0); hi = np.max([coords(o).max(0) for o in obs], 0); c = V((lo + hi) / 2); R = float(np.linalg.norm(hi - lo)) / 2
    print('ASSET', n, 'lo', lo.round(3).tolist(), 'hi', hi.round(3).tolist(), 'parts', len(obs), flush=True)
    for o in obs[:45]: q = coords(o); print('  PART', o.name, len(o.data.polygons), q.min(0).round(3).tolist(), q.max(0).round(3).tolist(), [x.material.name for x in o.material_slots if x.material], 'tex', sum(k.type == 'TEX_IMAGE' for x in o.material_slots if x.material and x.material.node_tree for k in x.material.node_tree.nodes))
    sky(az=-60, strength=.7, sun=3); cam = Cam(70, 16, (R / 100, R * 100)); cam.o.data.dof.use_dof = False
    for i, d in enumerate(((0, -1, .12), (1, -.25, .12), (-.5, .9, .5))):
        cam.key(i + 1, c + V(d).normalized() * R * 4.4, c); s.frame_set(i + 1); s.render.filepath = f'{O}/{n}_{i}.jpg'; bpy.ops.render.render(write_still=True)
