"""Fetch the CC0 Poly Haven textures in assets.json into DIR/tex (1k jpg, diffuse only)."""
import json, os, sys, urllib.request as u, concurrent.futures as cf
A = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets.json'))); D = sys.argv[1]
H = {'User-Agent': 'ambience-fetch/1.0'}
def get(url): return u.urlopen(u.Request(url, headers=H), timeout=90).read()
def one(k):
    p = f'{D}/tex/{k}.jpg'
    if os.path.exists(p): return
    for _ in range(4):
        try:
            f = json.loads(get(f'https://api.polyhaven.com/files/{k}'))
            m = next(f[n] for n in ('Diffuse', 'diff_png', 'col_01', 'coll1', 'col_1') if n in f)
            open(p, 'wb').write(get(m['1k']['jpg']['url'])); return
        except Exception as e: err = e
    print('FAILED', k, err)
os.makedirs(f'{D}/tex', exist_ok=True)
with cf.ThreadPoolExecutor(8) as ex: list(ex.map(one, A['textures']))
print(len(os.listdir(f'{D}/tex')), 'textures')
