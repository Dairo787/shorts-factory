"""Render frames of one shot: blender -b -P render.py -- <video module> <shot> <frames> <width> <samples>
frames: "1-6" for a range, "still" for three check pictures (start, middle, end), "every4" for a motion check."""
import sys, os, time, importlib; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import lib
mod, name, spec, w, spp = sys.argv[sys.argv.index('--') + 1:]; w, spp = int(w), int(spp); O = os.environ['OUT']; T = time.time()
m = importlib.import_module(mod); n = next(e - a for k, a, e in m.SHOTS if k == name); F = [2, n // 2, n - 1] if spec == 'still' else list(range(1, n + 1, int(spec[5:]))) if spec.startswith('every') else list(range(int(spec.split('-')[0]), int(spec.split('-')[1]) + 1))
s = reset(w, w * 16 // 9, spp); random.seed(1); noise.seed_set(1); getattr(m, name)(n); s = bpy.context.scene; s.render.use_simplify = False; print('BUILT', name, n, 'frames in', round(time.time() - T), 's', flush=True)
miss = [i.name for i in bpy.data.images if i.source == 'FILE' and not i.packed_file and not os.path.exists(bpy.path.abspath(i.filepath))]; assert not miss, f'missing pictures {miss[:9]}'
for f in F:
    t = time.time(); s.frame_set(f); s.render.filepath = f'{O}/{name}_{f:03d}.jpg'; bpy.ops.render.render(write_still=True); assert os.path.getsize(s.render.filepath) > 5000; print('FRAME', name, f, round(time.time() - t, 1), 's', flush=True)
