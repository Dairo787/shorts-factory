"""blender -b -P render.py -- <story> <shot> <frames> <width> <samples> <out>    frames: 1-20, or 5,40,80, or every6
Writes shot_0001.png ... and shot.json (screen position of every head and hand, for bubbles and checks)."""
import sys, os, time, json, importlib; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from bpy_extras.object_utils import world_to_camera_view as wcv
mod, shot, spec, w, spp, out = sys.argv[sys.argv.index('--') + 1:]; m = importlib.import_module(mod); n = next(b - a for k, a, b in m.SHOTS if k == shot); T = time.time()
F = list(range(1, n + 1, int(spec[5:]))) if spec.startswith('every') else [int(x) for x in spec.split(',')] if '-' not in spec else list(range(int(spec.split('-')[0]), min(n, int(spec.split('-')[1])) + 1))
os.makedirs(out, exist_ok=True); s = reset(int(w), int(spp)); random.seed(1); getattr(m, shot)(n); s = bpy.context.scene; meta = {'n': n, 'heads': {}, 'reach': {}}
for f in range(1, n + 1):
    s.frame_set(f)
    for k, p in m.CAST.items(): q = wcv(s, s.camera, V(p.log['head'][f])); r = wcv(s, s.camera, V(p.log['head'][f]) + V((0, 0, p.rh))); meta['heads'].setdefault(k, []).append((round(q.x, 4), round(1 - q.y, 4), round(abs(r.y - q.y), 4)))
for k, p in m.CAST.items():   # footfalls: a foot that was moving and now stands still; floor height tells the surface
    q = p.log['feet']; mv = lambda a, b, s_: (V(q[a][s_]) - V(q[b][s_])).length > .004; meta.setdefault('steps', {})[k] = [(f, round(q[f][s_][2], 2)) for f in range(1, n + 1) for s_ in 'LR' if mv(f - 1, f, s_) and not mv(f, f + 1, s_)]
for k, p in m.CAST.items(): meta['reach'][k] = p.log.get('reach', [])[:12]
json.dump(meta, open(f'{out}/{shot}.json', 'w')); print('BUILT', shot, n, round(time.time() - T, 1), 's  feet that cannot reach:', {k: len(p.log.get('reach', [])) for k, p in m.CAST.items()}, flush=True)
for f in F:
    if spec == '0': break
    t = time.time(); s.frame_set(f); s.render.filepath = f'{out}/{shot}_{f:04d}.png'; bpy.ops.render.render(write_still=True); print('FRAME', shot, f, round(time.time() - t, 1), 's', flush=True)
