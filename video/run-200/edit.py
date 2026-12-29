"""Cut the rendered frames into the finished video: checks, light finish, captions, sound mix.
python3 edit.py <folder with s1_001.jpg ...> <out.mp4>      (needs ffmpeg, Pillow, numpy; the mixer is Zany's own zany-mix.js)"""
import json, os, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); DM = os.path.abspath(f'{H}/../../../zach3d-humans/demo-moves'); sys.path.insert(0, DM); from captions import chunks
SRC, OUT = sys.argv[1:3]; SH = [(n, int(a), int(b)) for n, a, b in re.findall(r"\('(s\w+)', (\d+), (\d+)\)", open(f'{H}/../../cinema/run200.py').read())]; W, HH = 1080, 1920
F = [f'{SRC}/{n}_{i:03d}.jpg' for n, a, b in SH for i in range(1, b - a + 1)]; miss = [os.path.basename(f) for f in F if not os.path.exists(f)]; assert SRC == 'sound' or not miss, f'{len(miss)} frames missing: {miss[:12]}'
words = json.load(open(f'{H}/narration/words.json')); words = [dict(w=(w.get('w') or w['word']).strip(), s=w.get('s', w.get('start')), e=w.get('e', w.get('end'))) for w in (words if isinstance(words, list) else words['words'])]
caps = [(g[0]['s'], re.sub(r'[.,;:]+$', '', ' '.join(x['w'] for x in g))) for g in chunks(words)]; font = ImageFont.truetype(f'{DM}/node_modules/@fontsource/montserrat/files/montserrat-latin-700-normal.woff2', 70)
def layer(t):
    im = Image.new('RGBA', (W, 260)); d = ImageDraw.Draw(im); f = font; w = d.textlength(t, f)
    if w > W * .86: f = font.font_variant(size=int(70 * W * .86 / w))
    sh = Image.new('RGBA', im.size); ImageDraw.Draw(sh).text((W / 2, 134), t, (0, 0, 0, 235), f, 'mm', stroke_width=5, stroke_fill=(0, 0, 0, 200)); im = sh.filter(ImageFilter.GaussianBlur(7)); ImageDraw.Draw(im).text((W / 2, 130), t, (255, 255, 255, 255), f, 'mm', stroke_width=2, stroke_fill=(0, 0, 0, 150)); return im
def grade(a):
    """One mild colour lift for the whole video: soft S-curve, brighter middle, a little more colour."""
    x = a / 255; m = x - x * x; x = x + .20 * m * (2 * x - 1) + .09 * m; l = (x @ np.array([.2126, .7152, .0722], np.float32))[..., None]; return np.clip(l + (x - l) * 1.14, 0, 1) * 255
if SRC != 'sound':   # 'sound' instead of a folder: only rebuild the mix
    L = [(s, layer(t)) for s, t in caps]; yy, xx = np.mgrid[0:HH, 0:W]; vig = (1 - .09 * np.clip(((xx / W - .5) ** 2 * 1.6 + (yy / HH - .5) ** 2 * 1.5) * 2.2, 0, 1))[..., None].astype(np.float32); rng = np.random.default_rng(1); grain = [rng.normal(0, 1.5, (HH, W, 1)).astype(np.float32) for _ in range(6)]
    FF = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{HH}', '-r', '30', '-i', '-', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', OUT + '.v.mp4'], stdin=subprocess.PIPE)
    luma, small, cuts = [], [], {a for _, a, _ in SH}
    for i, f in enumerate(F):
        im = Image.open(f).convert('RGB'); im = im if im.size == (W, HH) else im.resize((W, HH), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 45, 2)); a = np.asarray(im, np.float32); s = np.asarray(im.resize((54, 96)).convert('L'), np.float32); luma.append(s.mean()); small.append(s)
        a = np.clip(grade(a) * vig + grain[i % 6], 0, 255).astype(np.uint8); im = Image.fromarray(a); c = [l for t, l in L if t <= i / 30 + .02]
        if c: im.paste(c[-1], (0, int(HH * .765) - 130), c[-1])
        FF.stdin.write(im.tobytes())
    FF.stdin.close(); assert FF.wait() == 0
    bad = [f'{i}: black' for i, l in enumerate(luma) if l < 18] + [f'{i}: frozen' for i in range(1, len(F)) if i not in cuts and np.abs(small[i] - small[i - 1]).mean() < .02] + [f'{i}: flash {luma[i] - luma[i - 1]:+.1f}' for i in range(1, len(F) - 1) if i not in cuts and i + 1 not in cuts and abs(luma[i] - (luma[i - 1] + luma[i + 1]) / 2) > 3.5]
    print('CHECK', len(F), 'frames;', bad or 'no black, frozen or flashing frames')
# sound: only recorded CC0 effects that match the picture, quiet under the voice
t0 = {n: a / 30 for n, a, _ in SH}; end = SH[-1][2] / 30; cue = lambda s, at, lu, **k: dict(sfx=s, at=round(at, 3), lu=lu, **k); C = []
steps = lambda n, rate, d, s='step_jog', lu=-18, off=.1: [cue(s, t0[n] + off + k / rate, lu) for k in range(int((d - off - .05) * rate))]; dur = {n: (b - a) / 30 for n, a, b in SH}
C += steps('s1', 5.2, dur['s1'], lu=-19) + steps('s2', 4.5, dur['s2'], 'step_generic', -18) + steps('s3a', 5.2, dur['s3a'], lu=-20) + steps('s5', 5.2, dur['s5'], lu=-20) + steps('s10a', 5.2, dur['s10a'], lu=-18)
C += [cue('whoosh', t0['s1'] + f / 30 - .25, -17) for f in (17, 40, 63)] + [cue('whoosh', t0['s3a'] + f / 30 - .25, -17) for f in (12, 24)] + [cue('whoosh_quick', t0['s3b'] + 20 / 30, -14), cue('cloth', t0['s4'] + .2, -20), cue('cloth', t0['s4'] + 1.3, -21), cue('whoosh', t0['s5'] + .45, -17), cue('cloth', t0['s6'] + .15, -20)]
C += [cue('impact_soft', t0['s7'] + float(os.environ.get('CONTACT', 19)) / 30, -15), cue('impact_soft', t0['s8a'] + float(os.environ.get('LAND', 37)) / 30, -14), cue('whoosh', t0['s8a'] + 1.75, -19)] + steps('s8b', 1.56, dur['s8b'], 'step_jog', -18, .3)
C += [cue('whoosh', t0['s9a'], -16), cue('sizzle', t0['s9a'] + .1, -20, dur=1.4), cue('sizzle', t0['s9b'], -21, dur=1.4), cue('whoosh_quick', t0['s10a'] + .55, -14), cue('body_hit', t0['s10c'] + 12 / 30 + .06, -13)]
B = [dict(sfx='wind', **{'from': 0, 'to': round(t0['s2'], 3)}, lu=-25, fade=.05), dict(sfx='crowd', **{'from': round(t0['s2'], 3), 'to': round(t0['s3a'], 3)}, lu=-27, fade=.08), dict(sfx='wind', **{'from': round(t0['s3a'], 3), 'to': round(t0['s7'], 3)}, lu=-24, fade=.05), dict(sfx='wind', **{'from': round(t0['s7'], 3), 'to': round(t0['s10c'], 3)}, lu=-28, fade=.1), dict(sfx='countryside', **{'from': round(t0['s10c'], 3), 'to': round(end, 3)}, lu=-26, fade=.1)]
spec = dict(voice='narration/voice.wav', words='narration/words.json', master=-2, out='mix.wav', beds=B, cues=sorted(C, key=lambda c: c['at']), steps=[]); json.dump(spec, open(f'{H}/mix-spec.json', 'w'), indent=1)
r = subprocess.run(['node', f'{DM}/zany-mix.js', f'{H}/mix-spec.json'], cwd=DM, capture_output=True, text=True); print((r.stdout + r.stderr)[-1500:]); assert r.returncode == 0
if SRC == 'sound': sys.exit()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', OUT + '.v.mp4', '-i', f'{H}/mix.wav', '-map', '0:v', '-map', '1:a', '-af', f'apad,atrim=0:{end}', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', OUT], check=True); os.remove(OUT + '.v.mp4'); print('DONE', OUT, round(os.path.getsize(OUT) / 1e6, 1), 'MB')
