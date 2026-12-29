"""Compare the captured runs on one character: 6 moments of each loop, side view."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import json
O = os.environ['OUT']; s = reset(200, 330, 12); s.render.use_motion_blur = False; sky(az=-20); p = Person('ben'); mesh('f', [(-99, -99, 0), (99, -99, 0), (99, 99, 0), (-99, 99, 0)], [(0, 1, 2, 3)], mat('g', (.2, .2, .2)))
c = Cam(50, 16); c.key(1, (-5.2, 0, 1.), (0, 0, .95))
for n in json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/assets.json'))['mocap']:
    try:
        k = Clip(n); print('CLIP', n, 'frames', k.F, 'dt', k.dt, 'period', round(k.period, 3), 'speed', round(k.speed, 2), 'err', round(float(k.err), 3), 'turned', round(k.turned), flush=True)
        if k.speed < 3.5: continue
        p.fast(True); lift = p.ground(k); print('  lift', round(lift, 3), 'low', [round(x, 2) for x in p.low]); p.fast(False)
        for i in range(6): p.pose(1, k, i / 6); s.frame_set(1); s.render.filepath = f'{O}/m_{n}_{i}.jpg'; bpy.ops.render.render(write_still=True)
    except Exception as e: import traceback; traceback.print_exc()
