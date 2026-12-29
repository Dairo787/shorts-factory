"""Download the assets in assets.json into DIR (cached on the runner). Only CC0, CC-BY and CMU mocap; writes CREDITS.txt."""
import json, os, sys, urllib.request as u, concurrent.futures as cf
A = json.load(open(os.path.join(os.path.dirname(__file__), 'assets.json'))); D = sys.argv[1]
def get(url, dst):
    if os.path.exists(dst) and os.path.getsize(dst): return
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    for i in range(5):
        try:
            with u.urlopen(u.Request(url, headers={'User-Agent': 'cinema-fetch/1.0'}), timeout=120) as r, open(dst + '.part', 'wb') as f:
                while b := r.read(1 << 20): f.write(b)
            return os.replace(dst + '.part', dst)
        except Exception as e: err = e
    raise RuntimeError(f'{url}: {err}')
def ph(i): return json.load(u.urlopen(u.Request(f'https://api.polyhaven.com/files/{i}', headers={'User-Agent': 'cinema-fetch/1.0'}), timeout=60))
jobs, credits = [], []
for k, r in A['polyhaven_models'].items():
    f = ph(k)['blend']; b = f.get(r, f[min(f)])['blend']; jobs.append((b['url'], f'{D}/ph/{k}/{k}.blend'))
    jobs += [(v['url'], f'{D}/ph/{k}/{p}') for p, v in b.get('include', {}).items()]
for k, r in A['polyhaven_textures'].items():
    f = ph(k)
    for m, n in (('Diffuse', 'diff'), ('nor_gl', 'nor'), ('Rough', 'rough'), ('Displacement', 'disp')):
        if m in f: jobs.append((f[m][r]['jpg']['url'], f'{D}/tex/{k}/{n}.jpg'))
for k, r in A['polyhaven_hdris'].items(): jobs.append((ph(k)['hdri'][r]['hdr']['url'], f'{D}/hdri/{k}.hdr'))
for n, h in A['objaverse'].items():
    assert h['lic'] in ('CC0', 'CC-BY 4.0'), n
    jobs.append((f"https://huggingface.co/datasets/allenai/objaverse/resolve/main/{h['path']}", f'{D}/obj/{n}.glb'))
    credits.append(f"{h['title']} by {h['by']} ({h['lic']}) {h['src']}")
for n, h in A['urls'].items(): jobs.append((h['url'], f'{D}/obj/{n}')); credits.append(f"{h['credit']} ({h['lic']}) {h['url']}")
for t in A['mocap']:
    s = t.split('_')[0]; jobs.append((f'https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/data/{int(s):03d}/{t}.bvh', f'{D}/mocap/{t}.bvh'))
credits += ['Skies, textures, plants: Poly Haven (CC0)', 'People: MakeHuman / MPFB (CC0; CC-BY clothes by punkduck and Elvaerwyn)', 'Motion capture: mocap.cs.cmu.edu (NSF EIA-0196217)']
bad = []
with cf.ThreadPoolExecutor(12) as ex:
    fs = {ex.submit(get, *j): j for j in jobs}
    for f in cf.as_completed(fs):
        if f.exception(): bad.append(str(f.exception()))
open(f'{D}/CREDITS.txt', 'w').write('\n'.join(credits)); print(len(jobs), 'files;', 'FAILED:' if bad else 'all ok', *bad, sep='\n')
sys.exit(bool(bad))
