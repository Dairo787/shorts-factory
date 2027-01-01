"""Quick look at the plates: sum of the light groups with a simple tone curve (python3 preview.py PLATES OUT.jpg)."""
import os, sys, json; os.environ['OPENCV_IO_ENABLE_OPENEXR'] = '1'
import cv2, numpy as np, glob
D, o = sys.argv[1:3]; G = {os.path.basename(f)[:-9]: cv2.imread(f, -1)[..., :3] for f in glob.glob(D + '/*_0001.exr') if '/z_' not in f}
print({k: round(float(v.mean()), 4) for k, v in G.items()})
tone = lambda a: (255 * np.clip(1 - np.exp(-np.clip(a, 0, None) * 1.5), 0, 1) ** (1 / 2.2)).astype(np.uint8)
cv2.imwrite(o, tone(sum(G.values())), [1, 93]); h, w = G['moon'].shape[:2]; t = []
for k in sorted(G): q = cv2.resize(tone(G[k] * 2), (480, 270)); cv2.putText(q, k, (8, 22), 0, .7, (0, 255, 255), 2); t.append(q)
for f in sorted(glob.glob(D + '/m_*.png')): q = cv2.resize(cv2.cvtColor(cv2.imread(f, -1)[..., 3], cv2.COLOR_GRAY2BGR), (480, 270)); t.append(q)
while len(t) % 4: t.append(t[0] * 0)
cv2.imwrite(o.replace('.jpg', '_groups.jpg'), np.vstack([np.hstack(t[i:i + 4]) for i in range(0, len(t), 4)]), [1, 85])
