"""Search the Objaverse index for models we may use commercially (CC0 or CC-BY), best-liked first, and save a list with thumbnails."""
import gzip, json, re, sys, urllib.request as u, concurrent.futures as cf, os, io
Q = json.load(open(sys.argv[1])); OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True)
BASE = 'https://huggingface.co/datasets/allenai/objaverse/resolve/main/'
def get(url):
    for i in range(4):
        try: return u.urlopen(u.Request(url, headers={'User-Agent': 'asset-scout/1.0'}), timeout=60).read()
        except Exception as e: err = e
    raise err
def shard(i):
    hits = []
    for uid, m in json.loads(gzip.decompress(get(f'{BASE}metadata/000-{i:03d}.json.gz'))).items():
        if m.get('license') not in ('by', 'cc0'): continue
        t = (m['name'] + ' ' + ' '.join(x['name'] for x in m.get('tags', []))).lower()
        for k, q in Q.items():
            if re.search(q['re'], m['name'].lower() if q.get('name') else t) and not re.search(q.get('no', '$^'), t) and m.get('faceCount', 0) >= q.get('faces', 5000):
                th = sorted(m['thumbnails']['images'], key=lambda x: abs(x['width'] - 256))
                hits.append(dict(k=k, uid=uid, name=m['name'], lic=m['license'], likes=m['likeCount'], faces=m['faceCount'], anim=m['animationCount'],
                    by=m['user']['displayName'], url=m['viewerUrl'], th=th[0]['url'] if th else None))
    return hits
with cf.ThreadPoolExecutor(12) as ex: H = [h for r in ex.map(shard, range(160)) for h in r]
paths = json.loads(gzip.decompress(get(BASE + 'object-paths.json.gz')))
from PIL import Image, ImageDraw
res = {}
for k, q in Q.items():
    L = sorted([h for h in H if h['k'] == k], key=lambda h: -h['likes'])[:q.get('n', 30)]
    def th(h):
        try: return Image.open(io.BytesIO(get(h['th']))).convert('RGB').resize((240, 135))
        except Exception: return Image.new('RGB', (240, 135), 'red')
    with cf.ThreadPoolExecutor(8) as ex: ims = list(ex.map(th, L))
    S = Image.new('RGB', (240 * 6, 160 * ((len(L) + 5) // 6 or 1)), 'white'); d = ImageDraw.Draw(S)
    for i, (h, im) in enumerate(zip(L, ims)):
        x, y = i % 6 * 240, i // 6 * 160; S.paste(im, (x, y)); d.text((x + 2, y + 136), f"{i} {h['name'][:30]}\n{h['lic']} {h['likes']}l {h['faces']//1000}k", fill='black'); h['path'] = paths[h['uid']]
    S.save(f'{OUT}/{k}.jpg', quality=85); res[k] = L; print(k, len([h for h in H if h['k'] == k]))
json.dump(res, open(f'{OUT}/found.json', 'w'), indent=1)
