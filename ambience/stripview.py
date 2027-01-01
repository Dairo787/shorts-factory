"""Small pictures of the finished strips, to look at: python3 stripview.py PLATES OUT"""
import sys, glob, os, numpy as np
from PIL import Image
for f in glob.glob(sys.argv[1] + '/out_*.npz'):
    q = np.load(f); a = q['amb'].astype(np.float32) * .8 + q['glow'] + (1 - q['a']) * np.float32([.10, .05, .12]); w = a.shape[1]; n = 6; m = w // n; r = np.vstack([a[:, i * m:(i + 1) * m] for i in range(n)]); im = Image.fromarray((np.clip(r, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)); im.resize((1900, max(1, round(im.height * 1900 / im.width))), Image.LANCZOS).save(f"{sys.argv[2]}/{os.path.basename(f)[:-4]}.jpg", quality=90)
