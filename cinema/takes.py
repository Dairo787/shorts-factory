"""Look at captured actions before use: ten moments of each take, front and a little from the side. NAMES=77_01,79_68"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
O = os.environ['OUT']; s = reset(180, 300, 8); s.render.use_motion_blur = False; sky(az=-60); p = Person('ben'); mesh('f', [(-99, -99, 0), (99, -99, 0), (99, 99, 0), (-99, 99, 0)], [(0, 1, 2, 3)], mat('g', (.2, .2, .2)))
c = Cam(50, 16)
for n in os.environ['NAMES'].split(','):
    k = Take(n); print('TAKE', n, 'seconds', round(k.dur, 2), 'moves x', np.ptp(k.X[1:, 0, 0]).round(2), 'y', np.ptp(k.X[1:, 0, 1]).round(2), 'hip height', k.X[1:, 0, 2].min().round(2), k.X[1:, 0, 2].max().round(2), flush=True)
    for i in range(10):
        t = .1 + (k.dur - .2) * i / 9; p.pose(1, k, t, travel=True); l = p.rig.location; c.key(1, (l.x + 2.4, l.y - 5.2, 1.2), (l.x, l.y, .95)); s.frame_set(1); s.render.filepath = f'{O}/t_{n}_{i}_{t:05.2f}s.jpg'; bpy.ops.render.render(write_still=True)
