"""python3 engine/cut.py <story> <frames folder> <sfx folder> <out.mp4> [shot,shot ...]
Joins the rendered frames, draws the few words, adds dark corners and fine grain, mixes the recorded sounds, checks every frame."""
import importlib, json, os, random, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D); W, H, FPS, SR = 1080, 1920, 30, 48000
story, SRC, SFX, OUT = sys.argv[1:5]; E = importlib.import_module(story + '_edit'); only = sys.argv[5].split(',') if len(sys.argv) > 5 and sys.argv[5] else None
LEN = [(s, n) for s, n in E.LEN if not only or s in only]; X = getattr(E, 'DISSOLVE', {}); start, a = {}, 0
for i, (s, n) in enumerate(LEN): a -= X.get(s, 0) if i else 0; start[s] = a; a += n
N = a; F8 = lambda px: ImageFont.truetype(f'{D}/../fonts/inter-tight-latin-800-normal.woff2', px); F7 = lambda px: ImageFont.truetype(f'{D}/../fonts/inter-700-normal.woff2', px)
AMBER, WHITE = (255, 178, 64), (255, 255, 255); clamp = lambda x, a=0, b=1: max(a, min(b, x)); soft = lambda t: (lambda t: t * t * (3 - 2 * t))(clamp(t)); META = {}


def words(parts, px, spacing=0):
    """One line of text with colours per part, soft shadow under it."""
    f = F8(px); w = sum(f.getlength(t) for t, _ in parts); im = Image.new('RGBA', (int(w) + 120, int(px * 1.7))); d = ImageDraw.Draw(im); x = 60
    for t, c in parts: d.text((x, im.height / 2), t, c, f, 'lm'); x += f.getlength(t)
    s = Image.new('RGBA', im.size); s.putalpha(im.getchannel('A').filter(ImageFilter.GaussianBlur(px * .10)).point(lambda v: min(255, int(v * 1.5)))); s2 = Image.new('RGBA', im.size); s2.alpha_composite(s, (0, int(px * .05))); s2.alpha_composite(im); return s2


def bubble(text, px=50):
    """White speech bubble; the tail points down to the speaker."""
    f = F7(px); L = text.split('\n'); w = max(f.getlength(l) for l in L) + px * 1.5; h = px * 1.26 * len(L) + px * .95; k = 3; im = Image.new('RGBA', (int((w + 60) * k), int((h + 90) * k))); d = ImageDraw.Draw(im); r = px * .62
    d.rounded_rectangle([30 * k, 20 * k, (30 + w) * k, (20 + h) * k], r * k, (255, 255, 255, 255)); c = 30 + w / 2; d.polygon([((c - 17) * k, (19 + h) * k), ((c + 17) * k, (19 + h) * k), (c * k, (20 + h + 30) * k)], (255, 255, 255, 255)); im = im.resize((im.width // k, im.height // k), Image.LANCZOS)
    d = ImageDraw.Draw(im); [d.text((30 + w / 2, 20 + px * .475 + px * 1.26 * (i + .5)), l, (17, 17, 20, 255), f, 'mm') for i, l in enumerate(L)]
    s = Image.new('RGBA', im.size); s.putalpha(im.getchannel('A').filter(ImageFilter.GaussianBlur(12)).point(lambda v: int(v * .45))); s.alpha_composite(im); return s


def draft(text, full, px=62):
    """A message still being typed: a text field with a cursor and a grey send button. No speech tail: it was not sent."""
    f = F7(px); L = text.split('\n'); n = len(full.split('\n')); tw = max(f.getlength(l) for l in full.split('\n')); w = tw + px * 3.3; h = px * 1.26 * n + px * .95; k = 3
    im = Image.new('RGBA', (int((w + 60) * k), int((h + 60) * k))); d = ImageDraw.Draw(im)
    d.rounded_rectangle([30 * k, 20 * k, (30 + w) * k, (20 + h) * k], px * .62 * k, (255, 255, 255, 255))
    cx, cy, r = 30 + w - px * 1.05, 20 + h - px * 1.0, px * .62; d.ellipse([(cx - r) * k, (cy - r) * k, (cx + r) * k, (cy + r) * k], (186, 190, 198, 255))
    d.line([(cx * k, (cy + r * .5) * k), (cx * k, (cy - r * .5) * k)], (255, 255, 255, 255), 7 * k); d.line([((cx - r * .4) * k, (cy - r * .1) * k), (cx * k, (cy - r * .52) * k), ((cx + r * .4) * k, (cy - r * .1) * k)], (255, 255, 255, 255), 7 * k, 'curve')
    im = im.resize((im.width // k, im.height // k), Image.LANCZOS); d = ImageDraw.Draw(im); x = 30 + px * .7; y = lambda i: 20 + px * .475 + px * 1.26 * (i + .5)
    for i, l in enumerate(L): d.text((x, y(i)), l, (17, 17, 20, 255), f, 'lm')
    end = x + f.getlength(L[-1]) + 5; d.rectangle([end, y(len(L) - 1) - px * .55, end + 6, y(len(L) - 1) + px * .55], (36, 112, 232, 255))
    s = Image.new('RGBA', im.size); s.putalpha(im.getchannel('A').filter(ImageFilter.GaussianBlur(12)).point(lambda v: int(v * .45))); s.alpha_composite(im); return s


CACHE = {}
def paste(im, key, make, cx, cy, scale=1, alpha=1):
    if alpha <= .01: return
    if key not in CACHE: CACHE[key] = make()
    g = CACHE[key]
    if abs(scale - 1) > .003: g = g.resize((max(1, int(g.width * scale)), max(1, int(g.height * scale))), Image.LANCZOS)
    if alpha < .99: g = g.copy(); g.putalpha(g.getchannel('A').point(lambda v: int(v * alpha)))
    im.paste(g, (int(round(cx - g.width / 2)), int(round(cy - g.height / 2))), g)


def draw(im, shot, f):
    """Words of one shot on local frame f (1-based)."""
    for t in E.TEXT.get(shot, []):
        a, b = t['at']; n = dict(LEN)[shot]
        if not a <= f <= b: continue
        i, o = 1 if 'in' in t.get('join', ()) else soft((f - a + 1) / 6), 1 if b >= n or 'out' in t.get('join', ()) else soft((b - f + 1) / 6)
        if t['kind'] == 'count':
            v = t['from'] if 'to' not in t else int(round(t['from'] + (t['to'] - t['from']) * clamp((f - a) / max(1, t.get('until', b) - a)))); s = f'{v:,}'; lab = t.get('label', 'NIGHT '); paste(im, ('c', lab, s), lambda: words([(lab, WHITE), (s, AMBER)], 92), W / 2, H * .125, 1, i * o)
        if t['kind'] == 'line':
            for j, parts in enumerate(t['lines']): k = soft((f - a - j * t.get('gap', 14) + 1) / 10); paste(im, ('l', shot, j, t.get('y')), lambda: words([(p, AMBER if hot else WHITE) for p, hot in parts], t.get('px', 98)), W / 2, H * t.get('y', .115) + j * t.get('px', 98) * 1.12, 1, k * o)
        if t['kind'] == 'msg':   # phone message, fixed place, pops in
            key = ('m', t['text']); CACHE.get(key) or CACHE.__setitem__(key, bubble(t['text'], t.get('px', 62))); p = clamp((f - a + 1) / 7); paste(im, key, None, t['x'] * W, t['y'] * H, 1 + .10 * np.sin(p * np.pi) - (1 - p) ** 2 * .5, min(1, p * 2) * o)
        if t['kind'] == 'draft':   # typed letter by letter, then it just waits
            s = t['text'][:max(1, round(len(t['text']) * clamp((f - a) / 36)))]; paste(im, ('d', s), lambda: draft(s, t['text'], t.get('px', 62)), t['x'] * W, t['y'] * H, 1, i * o)
        if t['kind'] == 'tag':   # name over the head
            m = META.setdefault(shot, meta(shot)); x, y, r = m['heads'][t['who']][min(f, m['n']) - 1]; paste(im, ('t', t['text']), lambda: words([(t['text'], WHITE)], 58), x * W, max(H * .03, (y - r) * H - 62), 1, i * o)
        if t['kind'] == 'say':
            m = META.setdefault(shot, meta(shot)); x, y, r = m['heads'][t['who']][min(f, m['n']) - 1]; x0, y0, _ = m['heads'][t['who']][min(a + (b - a) // 2, m['n']) - 1]; x, y = x0 + (x - x0) * .35, y0 + (y - y0) * .35   # follows the head only a little
            key = ('b', t['text']); CACHE.get(key) or CACHE.__setitem__(key, bubble(t['text'], t.get('px', 50))); g = CACHE[key]; p = clamp((f - a + 1) / 7); pop = 1 + .10 * np.sin(p * np.pi) - (1 - p) ** 2 * .5
            paste(im, key, None, clamp(x * W + t.get('dx', 0), g.width / 2 + 24, W - g.width / 2 - 24), max(H * .10, (y - r) * H - g.height / 2 + 18 + t.get('dy', 0)), pop, min(1, p * 2) * o)


SPLIT = getattr(E, 'SPLIT', {})   # shot: (upper half, lower half), each rendered 9 : 8
def meta(shot):
    if shot not in SPLIT: return json.load(open(f'{SRC}/{shot}.json'))
    m = {'heads': {}}
    for i, part in enumerate(SPLIT[shot]):
        q = json.load(open(f'{SRC}/{part}.json')); m['n'] = q['n']
        for k, v in q['heads'].items(): m['heads'].setdefault(k, [(x, (y + i) / 2, r / 2) for x, y, r in v])
    return m


def frame_file(shot, f, size): return Image.open(f'{SRC}/{shot}_{f:04d}.png').convert('RGB').resize(size, Image.LANCZOS)
def picture(shot, f):
    if shot not in SPLIT: return frame_file(shot, f, (W, H))
    im = Image.new('RGB', (W, H))
    for i, part in enumerate(SPLIT[shot]): im.paste(frame_file(part, f, (W, H // 2)), (0, i * H // 2))
    d = ImageDraw.Draw(im); d.rectangle([0, H // 2 - 7, W, H // 2 + 7], (6, 6, 9)); d.rectangle([0, H // 2 - 1, W, H // 2 + 1], AMBER); return im


def vignette():
    yy, xx = np.mgrid[0:H, 0:W]; d = ((xx / W - .5) ** 2 * 1.9 + (yy / H - .5) ** 2 * 1.7); return (1 - .42 * np.clip(d * 1.35, 0, 1) ** 1.25)[..., None].astype(np.float32)


def board(out):
    """Storyboard: one still per shot with its words, numbered, in a grid of four."""
    os.makedirs(out, exist_ok=True); vig = vignette(); L = dict(LEN); cells, t = [], 0; at = {}
    for s, n in LEN: at[s] = t / FPS; t += n
    for i, (s, f) in enumerate(E.BOARD):
        if not all(os.path.exists(f'{SRC}/{p}_{f:04d}.png') for p in SPLIT.get(s, (s,))): print('BOARD missing', s, f); continue
        im = Image.fromarray(np.clip(np.asarray(picture(s, f), np.float32) * vig, 0, 255).astype(np.uint8)); words_ = E.TEXT.get(s, []); E.TEXT[s] = [dict(w, at=(min(w['at'][0], f - 6), max(w['at'][1], f + 6))) for w in words_]; draw(im, s, f); E.TEXT[s] = words_
        im.resize((540, 960), Image.LANCZOS).save(f'{out}/panel_{i + 1:02d}.jpg', quality=88)
        c = Image.new('RGB', (540, 1010), (245, 243, 238)); c.paste(im.resize((540, 960), Image.LANCZOS), (0, 50)); ImageDraw.Draw(c).text((270, 25), f'{i + 1}.   {at[s]:.0f} s', (20, 20, 24), F8(32), 'mm'); cells.append(c)
    g = Image.new('RGB', (4 * 540 + 5 * 24, ((len(cells) + 3) // 4) * (1010 + 24) + 24), (245, 243, 238))
    for i, c in enumerate(cells): g.paste(c, (24 + i % 4 * 564, 24 + i // 4 * 1034))
    g.save(f'{out}/storyboard.jpg', quality=88); print('BOARD', len(cells), 'panels')


# ------------------------------------------------------------------ sound: recorded files only
def load(name):
    p = next((f'{r}/{x}' for r, _, fs in os.walk(SFX) for x in fs if os.path.splitext(x)[0] == name), None); assert p, f'no sound {name}'
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout; return np.frombuffer(b, np.float32).copy()
LIB = {}
def snd(name):
    if name not in LIB:
        x = load(name); th = np.abs(x).max() * .02; i = int(np.argmax(np.abs(x) > th)); LIB[name] = x[max(0, i - 48):]
    return LIB[name]
def filt(x, low=None, high=None):
    n = len(x); S = np.fft.rfft(x, n); f = np.fft.rfftfreq(n, 1 / SR)
    if low: S *= 1 / np.sqrt(1 + (f / low) ** 6)
    if high: S *= 1 / np.sqrt(1 + (high / np.maximum(f, 1)) ** 6)
    return np.fft.irfft(S, n).astype(np.float32)
def rate(x, r): return x if r == 1 else np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x).astype(np.float32)
def mix():
    out = np.zeros((int((N / FPS + .1) * SR), 2), np.float32); log = []
    for c in E.sounds():
        if c['shot'] not in start: continue
        if c['s'] in getattr(E, 'WANTED', ()): print('SOUND MISSING, left out:', c['s'], 'in', c['shot']); continue   # recording not in the library yet
        t = (start[c['shot']] + c['f']) / FPS; x = rate(snd(c['s']), c.get('rate', 1)); 
        if 'low' in c or 'high' in c: x = filt(x, c.get('low'), c.get('high'))
        if 'to' in c:   # bed: loop with cross fades, level from its loudness
            n = int((c['to'] - c['f']) / FPS * SR); off = int(c.get('skip', 0) * SR); x = x[off:]; xf = SR // 2
            while len(x) < n: k = min(xf, len(x) // 3); r = np.linspace(0, 1, k, dtype=np.float32); x = np.concatenate([x[:-k], x[-k:] * (1 - r) + x[:k] * r, x[k:]])
            x = x[:n].copy(); x *= 10 ** (c['db'] / 20) / (np.sqrt((x ** 2).mean()) + 1e-9); k = min(n // 2, int(c.get('fade', .4) * SR)); x[:k] *= np.linspace(0, 1, k) ** .7; x[-k:] *= np.linspace(1, 0, k) ** .7
        else:
            x = x[:int(c.get('len', 3) * SR)].copy(); x *= 10 ** (c['db'] / 20) / (np.abs(x).max() + 1e-9); k = min(len(x) // 3, int(.03 * SR)); x[-k:] *= np.linspace(1, 0, k)
        i = int(t * SR); n = min(len(x), len(out) - i); p = c.get('pan', 0); log.append((round(t, 2), c['s']))
        if n > 0: out[i:i + n, 0] += x[:n] * np.sqrt((1 - p) / 2) * 1.2; out[i:i + n, 1] += x[:n] * np.sqrt((1 + p) / 2) * 1.2
    k = int(.25 * SR); out[-k:] *= np.linspace(1, 0, k, dtype=np.float32)[:, None]; pk = np.abs(out).max(); print('SOUND', len(log), 'events, peak before', round(float(pk), 2)); return out * (.6 / max(pk, 1e-6))   # loudest click at -4.4 dB, room for music


if __name__ == '__main__':
    if SFX == 'board': board(OUT); sys.exit()
    miss = [f'{p}_{f}' for s, n in LEN for p in SPLIT.get(s, (s,)) for f in range(1, n + 1) if not os.path.exists(f'{SRC}/{p}_{f:04d}.png')]; assert not miss, f'{len(miss)} frames missing: {miss[:10]}'
    vig = vignette(); rng = np.random.default_rng(1)
    grain = [np.asarray(Image.fromarray(rng.normal(0, 1, (H * 2 // 3, W * 2 // 3)).astype(np.float32)).resize((W, H), Image.BILINEAR))[..., None] * 3.4 for _ in range(7)]
    v = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-crf', '16', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', OUT + '.v.mp4'], stdin=subprocess.PIPE)
    small, cuts = [], set(start.values()); order = [s for s, _ in LEN]
    for i in range(N):
        now = [s for s, n in LEN if start[s] <= i < start[s] + n]; s = now[-1]; im = picture(s, i - start[s] + 1)
        if len(now) > 1: k = (i - start[s] + .5) / X[s]; im = Image.blend(picture(now[0], i - start[now[0]] + 1), im, soft(k))
        im = Image.fromarray(np.clip(np.asarray(im, np.float32) * vig + grain[i % 7], 0, 255).astype(np.uint8)); small.append(np.asarray(im.resize((54, 96)).convert('L'), np.float32))
        for q in now: draw(im, q, i - start[q] + 1)
        v.stdin.write(im.tobytes())
    v.stdin.close(); assert v.wait() == 0; ok = getattr(E, 'FLASH', {}); allow = {start[s] + f + d for s, fs in ok.items() if s in start for f in fs for d in range(-2, 4)}
    bad = [f'{i}: dark {small[i].mean():.1f}' for i in range(N) if small[i].mean() < 7] + [f'{i}: frozen' for i in range(1, N) if np.abs(small[i] - small[i - 1]).mean() < .004] + [f'{i}: jump' for i in range(1, N - 1) if not {i, i + 1} & cuts and i not in allow and abs(small[i].mean() - (small[i - 1].mean() + small[i + 1].mean()) / 2) > 2.5]
    print('CHECK', N, 'frames', round(N / FPS, 2), 's;', bad[:20] or 'no black, frozen or jumping frames'); a = mix(); w = wave.open(OUT + '.wav', 'wb'); w.setparams((2, 2, SR, 0, 'NONE', '')); w.writeframes((np.clip(a, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', OUT + '.v.mp4', '-i', OUT + '.wav', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-t', f'{N / FPS}', '-movflags', '+faststart', OUT], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', OUT, '-vf', 'scale=720:1280:flags=lanczos', '-c:v', 'libx264', '-crf', '21', '-preset', 'slow', '-c:a', 'copy', '-movflags', '+faststart', OUT.replace('.mp4', '-720p.mp4')], check=True)
    os.remove(OUT + '.v.mp4'); [print('DONE', p, round(os.path.getsize(p) / 1e6, 1), 'MB') for p in (OUT, OUT.replace('.mp4', '-720p.mp4'))]
