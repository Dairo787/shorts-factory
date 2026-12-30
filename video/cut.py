"""Cut the rendered frames of any cinema video into the finished short: checks, light finish, captions, sound mix.
Used by video/<name>/edit.py, which only says which shots and which sounds (needs ffmpeg, node, Pillow, numpy; zany-mix.js is a copy of Zany's
mixer). Runs on a cloud machine (cinema.yml, job cut); the sounds come from the private assets repo into video/assets/sfx."""
import json, os, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, R); from captions import chunks
W, HH = 1080, 1920
# The colours of the two videos the owner approved: bt601 numbers with a bt709 label. Written out, because each ffmpeg version chooses differently.
COLOUR = ['-vf', 'scale=out_color_matrix=bt601:out_range=tv', '-bsf:v', 'h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1']
def shots(module): return [(n, int(a), int(b)) for n, a, b in re.findall(r"\('([a-z]\w+)', (\d+), (\d+)\)", open(f'{R}/../cinema/{module}.py').read())]


def cut(H, SH, SRC, OUT, cues, beds):
    """H = folder of the video, SH = shots, SRC = folder with the frames or 'sound' (rebuild only the mix), cues and beds = recorded sounds."""
    F = [f'{SRC}/{n}_{i:03d}.jpg' for n, a, b in SH for i in range(1, b - a + 1)]; miss = [os.path.basename(f) for f in F if not os.path.exists(f)]; assert SRC == 'sound' or not miss, f'{len(miss)} frames missing: {miss[:12]}'
    words = json.load(open(f'{H}/narration/words.json')); words = [dict(w=(w.get('w') or w['word']).strip(), s=w.get('s', w.get('start')), e=w.get('e', w.get('end'))) for w in (words if isinstance(words, list) else words['words'])]
    caps = [(g[0]['s'], re.sub(r'[.,;:]+$', '', ' '.join(x['w'] for x in g))) for g in chunks(words)]; font = ImageFont.truetype(f'{R}/assets/montserrat-latin-700-normal.woff2', 70)
    def layer(t):
        im = Image.new('RGBA', (W, 260)); d = ImageDraw.Draw(im); f = font; w = d.textlength(t, f)
        if w > W * .86: f = font.font_variant(size=int(70 * W * .86 / w))
        sh = Image.new('RGBA', im.size); ImageDraw.Draw(sh).text((W / 2, 134), t, (0, 0, 0, 235), f, 'mm', stroke_width=5, stroke_fill=(0, 0, 0, 200)); im = sh.filter(ImageFilter.GaussianBlur(7)); ImageDraw.Draw(im).text((W / 2, 130), t, (255, 255, 255, 255), f, 'mm', stroke_width=2, stroke_fill=(0, 0, 0, 150)); return im
    def grade(a):
        """One mild colour lift for the whole video: soft S-curve, brighter middle, a little more colour."""
        x = a / 255; m = x - x * x; x = x + .20 * m * (2 * x - 1) + .09 * m; l = (x @ np.array([.2126, .7152, .0722], np.float32))[..., None]; return np.clip(l + (x - l) * 1.14, 0, 1) * 255
    if SRC != 'sound':   # 'sound' instead of a folder: only rebuild the mix
        L = [(s, layer(t)) for s, t in caps]; yy, xx = np.mgrid[0:HH, 0:W]; vig = (1 - .09 * np.clip(((xx / W - .5) ** 2 * 1.6 + (yy / HH - .5) ** 2 * 1.5) * 2.2, 0, 1))[..., None].astype(np.float32); rng = np.random.default_rng(1); grain = [rng.normal(0, 1.5, (HH, W, 1)).astype(np.float32) for _ in range(6)]
        FF = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{HH}', '-r', '30', '-i', '-', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', *COLOUR, OUT + '.v.mp4'], stdin=subprocess.PIPE)
        luma, small, cuts = [], [], {a for _, a, _ in SH}
        for i, f in enumerate(F):
            im = Image.open(f).convert('RGB'); im = im if im.size == (W, HH) else im.resize((W, HH), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 45, 2)); a = np.asarray(im, np.float32); s = np.asarray(im.resize((54, 96)).convert('L'), np.float32); luma.append(s.mean()); small.append(s)
            a = np.clip(grade(a) * vig + grain[i % 6], 0, 255).astype(np.uint8); im = Image.fromarray(a); c = [l for t, l in L if t <= i / 30 + .02]
            if c: im.paste(c[-1], (0, int(HH * .765) - 130), c[-1])
            FF.stdin.write(im.tobytes())
        FF.stdin.close(); assert FF.wait() == 0
        bad = [f'{i}: black' for i, l in enumerate(luma) if l < 18] + [f'{i}: frozen' for i in range(1, len(F)) if i not in cuts and np.abs(small[i] - small[i - 1]).mean() < .02] + [f'{i}: flash {luma[i] - luma[i - 1]:+.1f}' for i in range(1, len(F) - 1) if i not in cuts and i + 1 not in cuts and abs(luma[i] - (luma[i - 1] + luma[i + 1]) / 2) > 3.5]
        print('CHECK', len(F), 'frames;', bad or 'no black, frozen or flashing frames')
    end = SH[-1][2] / 30
    spec = dict(voice='narration/voice.wav', words='narration/words.json', master=-2, out='mix.wav', beds=beds, cues=sorted(cues, key=lambda c: c['at']), steps=[]); json.dump(spec, open(f'{H}/mix-spec.json', 'w'), indent=1)
    r = subprocess.run(['node', f'{R}/zany-mix.js', f'{H}/mix-spec.json'], cwd=R, capture_output=True, text=True); print((r.stdout + r.stderr)[-1500:]); assert r.returncode == 0
    if SRC == 'sound': return
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', OUT + '.v.mp4', '-i', f'{H}/mix.wav', '-map', '0:v', '-map', '1:a', '-af', f'apad,atrim=0:{end}', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', OUT], check=True); os.remove(OUT + '.v.mp4'); print('DONE', OUT, round(os.path.getsize(OUT) / 1e6, 1), 'MB')


def cue(s, at, lu, **k): return dict(sfx=s, at=round(at, 3), lu=lu, **k)
def bed(s, a, b, lu, fade=.08): return dict(sfx=s, **{'from': round(a, 3), 'to': round(b, 3)}, lu=lu, fade=fade)
