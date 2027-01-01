"""Fetch the CC0 instrument recordings (Versilian VCSL and VSCO 2 CE, both CC0-1.0) and turn them into tuned float arrays.
python3 samples.py DIR   -> DIR/bank.npz-like folder with one .npy per note and index.json"""
import sys, os, json, re, io, urllib.request as u, urllib.parse as q, concurrent.futures as cf
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
SR = 48000; H = {'User-Agent': 'ambience-fetch/1.0'}
V, S = ('sgossner/VCSL', 'master'), ('sgossner/VSCO-2-CE', 'master')
SETS = {'piano': (V, r'Grand Piano, Steinway B/Sus/.*_vl2_rr1\.wav$'), 'vibes': (V, r'Vibraphone/Soft Mallets/.*_v1_.*Main\.wav$'), 'bowed': (V, r'Vibraphone/Bowed/.*Main\.wav$'), 'glass': (V, r'Wine Glasses/Sustains/Slow/.*\.wav$'),
        'epiano': (V, r'TX81Z/FM Piano/.*_vl1\.wav$'), 'harp': (S, r'Strings/Harp/.*_(mf|p)\.wav$'), 'violins': (S, r'Strings/Violin Section/susVib/.*_v1\.wav$'), 'violas': (S, r'Strings/Viola Section/susvib/.*_v1_1\.wav$'), 'cellos': (S, r'Strings/Cello Section/susvib/.*_v1_1\.wav$')}
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def get(url):
    for i in range(5):
        try: return u.urlopen(u.Request(url, headers=H), timeout=120).read()
        except Exception as e: err = e
    raise RuntimeError(f'{url}: {err}')
def acf(x):
    n = len(x); f = np.abs(np.fft.rfft(x * np.hanning(n), 2 * n)) ** 2; return np.fft.irfft(f)[:n]
def pitch(x, m):
    """Real pitch of x, near the named note m in any octave."""
    a = x[int(.35 * SR):int(1.1 * SR)]; r = acf(a); best = None; top = 0
    for o in (-24, -12, 0, 12, 24):
        f = 440 * 2 ** ((m + o - 69) / 12)
        if not 25 < f < 4500: continue
        L = np.arange(max(2, int(SR / f * .965)), int(SR / f * 1.035) + 2); k = L[np.argmax(r[L])]; v = r[k] / r[0]; d = 0
        if 0 < k < len(r) - 1: y0, y1, y2 = r[k - 1:k + 2]; d = (y0 - y2) / (2 * (y0 - 2 * y1 + y2) + 1e-12)
        if v > top * 1.06 + .02: top, best = v, (m + o, SR / (k + d))      # a lower octave must be clearly better
    # prefer the highest octave that is nearly as periodic
    c = []
    for o in (-24, -12, 0, 12, 24):
        f = 440 * 2 ** ((m + o - 69) / 12)
        if not 25 < f < 4500: continue
        L = np.arange(max(2, int(SR / f * .965)), int(SR / f * 1.035) + 2); k = L[np.argmax(r[L])]; c.append((r[k] / r[0], m + o, k))
    mx = max(z[0] for z in c); v, mm, k = max((z for z in c if z[0] > mx - .12), key=lambda z: z[1]); y0, y1, y2 = r[k - 1:k + 2]; d = (y0 - y2) / (2 * (y0 - 2 * y1 + y2) + 1e-12)
    return mm, SR / (k + np.clip(d, -1, 1)), v
def one(a):
    inst, repo, path, D = a; out = f'{D}/{inst}'; os.makedirs(out, exist_ok=True)
    x, sr = sf.read(io.BytesIO(get(f'https://raw.githubusercontent.com/{repo[0]}/{repo[1]}/{q.quote(path)}')), dtype='float32', always_2d=True)
    x = x[:, :2] if x.shape[1] > 1 else np.repeat(x, 2, 1)
    if sr != SR: g = np.gcd(sr, SR); x = resample_poly(x, SR // g, sr // g, axis=0).astype(np.float32)
    e = np.abs(x).max(1); t = np.argmax(e > e.max() * .02); x = x[max(0, t - 200):][:SR * 12]
    n = re.findall(r'_([A-G]#?)(-?\d)(?=[_.])', os.path.basename(path))[0]; m = NOTE[n[0][0]] + n[0].count('#') + 12 * (int(n[1]) + 1); mm, f, conf = pitch(x.mean(1), m); cents = 1200 * np.log2(f / (440 * 2 ** ((mm - 69) / 12)))
    rms = np.sqrt((x[:SR * 2] ** 2).mean())
    if conf < .6: return inst, mm, 0., -1., 'skipped ' + os.path.basename(path)      # pitch not certain
    np.save(f'{out}/{mm}.npy', (x / (rms + 1e-9) * .1).astype(np.float32)); return inst, mm, float(cents), float(conf), os.path.basename(path)
if __name__ == '__main__':
    D = sys.argv[1]; jobs = []; credit = []
    for repo in (V, S):
        tree = json.loads(get(f'https://api.github.com/repos/{repo[0]}/git/trees/{repo[1]}?recursive=1'))['tree']
        for k, (r, pat) in SETS.items():
            if r == repo: f = [t['path'] for t in tree if re.search(pat, t['path'])]; print(k, len(f)); jobs += [(k, r, p, D) for p in f]
    with cf.ThreadPoolExecutor(10) as ex: R = list(ex.map(one, jobs))
    ix = {}
    for i, m, c, conf, n in sorted(R, key=lambda z: z[3]):
        if conf < 0: print(n); continue
        ix.setdefault(i, {})[m] = round(c, 1); print(i, m, round(c, 1), round(conf, 2), n)
    json.dump(ix, open(f'{D}/index.json', 'w'))
