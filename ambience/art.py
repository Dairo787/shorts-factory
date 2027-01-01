"""Original pixel artwork made by code: rug, blankets, book spines, posters, record label, amplifier front. Returns float arrays, row 0 = top."""
import numpy as np
def hx(s): return np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], np.float32) / 255
def noise(h, w, seed=0, amt=.06, a=None):
    r = np.random.default_rng(seed); n = r.normal(0, 1, (h, w, 1)).astype(np.float32); n = (n + np.roll(n, 1, 0) + np.roll(n, 1, 1)) / 1.7
    return n * amt if a is None else np.clip(a * (1 + n * amt), 0, 1)
def rug(w=192, h=128):
    P = [hx(c) for c in ('7a1f22', '1f2d4a', 'd9b27c', 'a8482c', 'e8d8b8', '2f4a44')]
    y, x = np.mgrid[0:h, 0:w]; u = np.minimum(x, w - 1 - x); v = np.minimum(y, h - 1 - y); e = np.minimum(u, v); a = np.zeros((h, w, 3), np.float32) + P[0]
    for lo, hi, c in ((0, 2, 4), (2, 5, 1), (5, 7, 2), (20, 22, 2), (22, 24, 1)): a[(e >= lo) & (e < hi)] = P[c]
    b = (e >= 7) & (e < 20); a[b] = P[1]; t = np.where(u < v, y, x); d = np.abs((t % 14) - 7) + np.abs(e - 13); a[b & (d < 6)] = P[3]; a[b & (d < 4)] = P[2]; a[b & (d < 2)] = P[0]
    f = e >= 24; cx, cy = w / 2 - .5, h / 2 - .5
    for px in range(-3, 4):
        for py in range(-2, 3):
            X, Y = np.abs(x - cx - px * 24 - (py % 2) * 12), np.abs(y - cy - py * 18); d = X + Y * 1.2
            for r, c in ((11, 1), (9, 2), (7.5, 3), (5, 4), (3, 0)): a[f & (d < r)] = P[c]
    return noise(h, w, 1, .09, a)
def plaid(w=96, h=96, cols=('7c2a24', '1e2c26', 'd8b070'), seed=2):
    A, B, C = [hx(c) for c in cols]; y, x = np.mgrid[0:h, 0:w]
    s = lambda t: np.select([(t % 32) < 12, ((t % 32) >= 21) & ((t % 32) < 23)], [1., 2.], 0.)
    a = np.zeros((h, w, 3), np.float32)
    for t in (s(x), s(y)): a += np.where(t[..., None] == 1, B, np.where(t[..., None] == 2, C, A)) * .5
    return noise(h, w, seed, .12, a * (1 - .08 * ((x + y) % 2))[..., None])
def knit(w=64, h=64, col='d9c9a8', seed=3):
    y, x = np.mgrid[0:h, 0:w]; d = (np.abs((x % 8) - 4) + y) % 6; return noise(h, w, seed, .08, hx(col) * (.72 + .28 * (d / 5))[..., None])
def nordic(w=96, h=128):
    """Curtain cloth: deep red with pale pines and snow stars."""
    a = np.zeros((h, w, 3), np.float32) + hx('6f2026'); c = hx('e6d6b6')
    for y0 in range(0, h, 32):
        a[y0:y0 + 1] = c; a[y0 + 3:y0 + 4] = c
        for x0 in range(0, w, 16):
            for r in range(14): a[y0 + 9 + r, x0 + 8 - r // 2 % 6:x0 + 9 + r // 2 % 6] = c * .9
            for k in (-2, 0, 2): a[y0 + 27, (x0 + k) % w] = c; a[y0 + 27 + k, x0 % w] = c
    return noise(h, w, 4, .08, a)
def spines(w=256, h=48, seed=5, thin=False):
    """A row of books or record sleeves seen from the back."""
    r = np.random.default_rng(seed); a = np.zeros((h, w, 3), np.float32) + .03; x = 0
    P = [hx(c) for c in ('7a2e2a', '2e4057', '3f5e4a', 'b5803a', '8c6a4f', 'cdbb95', '5a3a5e', '23242c', 'a84f32', '49707a', 'd9cba6', '6b1f2b')]
    while x < w:
        k = int(r.integers(2, 4)) if thin else int(r.integers(5, 11)); t = 1 if thin else int(r.integers(0, 12)); c = P[r.integers(len(P))]; s = slice(x, min(w, x + k)); a[t:, s] = c * r.uniform(.75, 1.1)
        if not thin:
            a[t:, x] *= .6; g = P[10] if c.mean() < .5 else P[7]; z = int(r.integers(0, 4))      # bands at the ends, a title between them, or nothing
            if z % 2: a[t + 3:t + 4, s] = g; a[h - 6:h - 5, s] = g
            if z > 1: a[t + 9:t + 9 + int(r.integers(7, 15)), min(w - 1, x + k // 2)] = g * .9
        elif r.random() < .6: q = int(r.integers(6, h // 2)); a[q:q + int(r.integers(5, 16)), min(w - 1, x + k // 2)] = P[r.choice([5, 10, 3])]
        x += k
    return noise(h, w, seed, .08, np.clip(a, 0, 1))
def poster(kind, w=72, h=100):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); a = np.zeros((h, w, 3), np.float32)
    if kind == 'sun':
        a[:] = hx('e9d3a4'); a[(x - 36) ** 2 + (y - 40) ** 2 < 22 ** 2] = hx('cf5a2c'); a[((y.astype(int) % 6) < 2) & (y > 42) & ((x - 36) ** 2 + (y - 40) ** 2 < 22 ** 2)] = hx('e9d3a4')
        for i, c in enumerate(('a3562e', '5d4a5c', '2b3550')): a[y > 62 + i * 9 + 7 * np.sin(x / (9 + 4 * i) + i * 2) + 3 * np.sin(x / 4 + i)] = hx(c)
    elif kind == 'pine':      # one tree on a hill under a big pale moon
        a[:] = hx('24405a'); a[y > 40] = hx('2f5468'); a[(x - 46) ** 2 + (y - 30) ** 2 < 15 ** 2] = hx('f0dcae'); a[y > 74 + 5 * np.cos((x - 30) / 16)] = hx('e6e2d4')
        for k in range(5): a[(y > 26 + k * 10) & (y < 41 + k * 10) & (np.abs(x - 30) < (y - 25 - k * 10) * (.55 + .12 * k))] = hx('16302c' if k % 2 else '1d3c36')
        a[(y > 78) & (y < 85) & (np.abs(x - 30) < 3)] = hx('4a3226')
    else:
        a[:] = hx('3a5a50'); R = np.hypot(x - 36, y - 44); a[R < 27] = hx('14161c'); a[(R < 27) & (R.astype(int) % 4 == 0)] = hx('262a33'); a[R < 10] = hx('e0a552'); a[R < 2] = hx('14161c')
    a[:4] = a[-4:] = hx('efe6cf'); a[:, :4] = a[:, -4:] = hx('efe6cf')
    if kind != 'pine': a[86:88, 14:58] = hx('efe6cf' if kind == 'disc' else 'e9d3a4')
    return noise(h, w, 6, .05, a)
def label(n=96):
    y, x = np.mgrid[0:n, 0:n] - n / 2 + .5; R = np.hypot(x, y) / (n / 2); a = np.zeros((n, n, 3), np.float32) + hx('d9762f'); a[y > 2] = hx('ecd9ae'); a[np.abs(y) < 3] = hx('6e2b21')
    for q, l in ((12, 22), (18, 30), (24, 16)): a[(np.abs(y - q) < 1.2) & (np.abs(x) < l)] = hx('5a4636')
    a[(np.hypot(x, y + 24) < 9)] = hx('ecd9ae'); a[(np.hypot(x - 3, y + 26) < 8)] = hx('d9762f'); a[(R > .9)] = hx('6e2b21'); a[R < .07] = .02
    return a
def amp(w=192, h=56):
    a = np.zeros((h, w, 3), np.float32) + hx('b9b2a2'); a[:2] = a[-2:] = hx('6d675b'); y, x = np.mgrid[0:h, 0:w]
    for cx, r in ((150, 13), (20, 7), (38, 7), (172, 6)):
        R = np.hypot(x - cx, y - 28); a[R < r] = hx('5d574c'); a[R < r - 2] = hx('8f897c'); a[(np.abs(x - cx) < 1) & (y < 28) & (R < r - 1)] = .1
    for i in range(5): a[46:50, 52 + i * 15:60 + i * 15] = hx('4b463d')
    return noise(h, w, 8, .03, a)
def vu(w=40, h=26):
    a = np.zeros((h, w, 3), np.float32) + hx('f0c070'); y, x = np.mgrid[0:h, 0:w]; R = np.hypot(x - w / 2 + .5, y - h - 6); a *= (1.15 - np.abs(y - 8) / 34)[..., None]
    a[np.abs(R - 24) < .7] = .1; T = np.arctan2(x - w / 2 + .5, h + 6 - y); a[(R > 24) & (R < 27) & (np.abs((T * 9) % 1 - .5) < .16)] = .1; a[(R > 24) & (R < 26) & (T > .32)] = hx('b02a1a'); a[0] = a[-1] = .08; a[:, 0] = a[:, -1] = .08
    return np.clip(a, 0, 1)
def frost(n=64, seed=9):
    """Ice in the corners of a window pane (rgba)."""
    r = np.random.default_rng(seed); y, x = np.mgrid[0:n, 0:n] / (n - 1); d = np.minimum.reduce([np.hypot(x, 1 - y) * 1.0, np.hypot(1 - x, 1 - y) * 1.1, (1 - y) * 2.2 + .12]); q = r.random((n, n)); q = (q + np.roll(q, 1, 0) + np.roll(q, 1, 1)) / 3
    al = np.clip((.30 - d + (q - .5) * .55) * 4, 0, 1) * .75; return np.dstack([np.zeros((n, n, 3)) + [.82, .9, 1.], np.round(al * 5) / 5]).astype(np.float32)
def fur(w=64, h=32, seed=12, stripe=1):
    """Fox fur, with or without soft stripes."""
    y, x = np.mgrid[0:h, 0:w]; q = np.sin(x * 2 * np.pi / 8 + 1.1 * np.sin(y * .5)); a = np.where((q > .55)[..., None] & (stripe > 0), hx('a9481b'), hx('c4713f')); return noise(h, w, seed, .07, a)
def sky(w=256, h=128):
    y = np.linspace(0, 1, h)[:, None, None]; c = [(0, '0a0f2e'), (.17, '141a49'), (.3, '35306f'), (.4, '6a4a86'), (.48, 'b0708e'), (1, 'd68f86')]; a = np.zeros((h, 1, 3), np.float32)
    for (p, q), (r, s) in zip(c, c[1:]): m = (y[:, 0, 0] >= p) & (y[:, 0, 0] <= r); a[m] = hx(q) + (hx(s) - hx(q)) * ((y[m] - p) / (r - p))
    return np.round((np.repeat(a, w, 1) + noise(h, w, 11, .012)).clip(0, 1) * 40) / 40
def sheet(path):
    from PIL import Image
    L = [rug(), plaid(), knit(), nordic(), spines(), spines(thin=True, seed=12), poster('sun'), poster('wave'), poster('disc'), label(), amp(), vu(), frost()[..., 3:] * np.ones(3), sky(), fur()]
    im = Image.new('RGB', (1500, 900)); x = y = H = 0
    for a in L:
        q = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)); q = q.resize((q.width * 2, q.height * 2), 0)
        if x + q.width > 1500: x, y, H = 0, y + H + 6, 0
        im.paste(q, (x, y)); x += q.width + 6; H = max(H, q.height)
    im.save(path)
if __name__ == '__main__': import sys; sheet(sys.argv[1])
