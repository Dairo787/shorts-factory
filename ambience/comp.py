"""Bring the finished room to life. The room itself is rendered once per light; every frame here is the sum of those lights, each with its own
flicker, plus moving things (flames, snow, steam, record, meters). Every motion runs a whole number of cycles in the loop, so the last frame leads into the first.
python3 comp.py PLATES OUT LOOP_SECONDS [still|clip|loop] [fps]"""
import os, sys, json, math, subprocess; os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
import cv2, numpy as np
from multiprocessing import Pool
from scipy.ndimage import map_coordinates
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import art
cv2.setNumThreads(1)
D, OUT = sys.argv[1:3]; LOOP = float(sys.argv[3]); MODE = sys.argv[4]; FPS = int(sys.argv[5]) if len(sys.argv) > 5 else 30; N = round(LOOP * FPS); TAU = 2 * math.pi
J = json.load(open(f'{D}/room.json')); W, H = J['w'], J['h']; K = W / 1920; rng = np.random.default_rng(4)
def rd(n): a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{D}/{n}_0001.exr', '-f', 'rawvideo', '-pix_fmt', 'gbrpf32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(3, H, W); return np.stack([a[2], a[0], a[1]], -1)   # new OpenCV builds cannot read EXR
GR = ['moon', 'fill', 'lamp', 'fire1', 'fire2', 'fire3', 'str1', 'str2', 'str3', 'candle', 'glow']
LOOK = dict(moon=1, fill=1, lamp=1, fire1=1, fire2=1, fire3=1, str1=1, str2=1, str3=1, candle=1, glow=1); LOOK.update(json.load(open(f'{os.path.dirname(os.path.abspath(__file__))}/look.json')) if os.path.exists(f'{os.path.dirname(os.path.abspath(__file__))}/look.json') else {})
TINT = dict(fire1=(1.08, .84, .72), fire2=(1.08, .84, .72), fire3=(1.08, .84, .72), lamp=(1.03, .93, .86), str1=(1.03, .92, .84), str2=(1.03, .92, .84), str3=(1.03, .92, .84), glow=(1.05, .9, .75), moon=(.92, .97, 1.1), fill=(.97, .93, 1.1))
G = np.stack([(rd(g) * np.float32(TINT.get(g, (1, 1, 1)))).ravel() for g in GR]); Z = rd('z')[..., 0]
M = {k: (cv2.imread(f'{D}/m_{k}.png', -1)[..., 3] / 255.).astype(np.float32) for k in ('glass', 'flame', 'label', 'vu')}
CAM = np.array(J['cam']); FOC = W * J['lens'] / 36
def proj(p): q = np.c_[p, np.ones(len(p))] @ CAM.T; d = -q[:, 2]; return W / 2 + FOC * q[:, 0] / d, H / 2 - FOC * q[:, 1] / d, d
# ---- time signals that close exactly at the end of the loop
def sig(f0, f1, n, seed, p=.5):
    """Smooth random signal, about -1..1, made of whole cycles between f0 and f1 Hz."""
    r = np.random.default_rng(seed); k = np.unique(np.round(np.exp(r.uniform(np.log(f0 * LOOP), np.log(f1 * LOOP), n)))); a = k ** -p; ph = r.uniform(0, TAU, len(k)); a = a / np.sqrt((a ** 2).sum() / 2) * .5
    return lambda t: float((a * np.sin(TAU * k * t + ph)).sum())
def whole(hz): return max(1, round(hz * LOOP))
SF = [sig(.25, 6, 26, 10 + i, .28) for i in range(3)]; SA = sig(.08, .7, 10, 20, .3); SC = [sig(.5, 5, 14, 30 + i, .3) for i in range(8)]; SV = [sig(.35, 3.2, 16, 40 + i, .25) for i in range(2)]; SM = sig(.05, .3, 8, 44, .2)
R3 = rng.random((32, 64, 32)).astype(np.float32)
def noise3(x, y, t): return map_coordinates(R3, np.broadcast_arrays(x % 32, y % 64, t % 32), order=1, mode='grid-wrap')
def warp(tex, quad, interp=cv2.INTER_LINEAR, ss=1):
    h, w = tex.shape[:2]; A = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), np.float32([[q[0], q[1]] for q in quad])); x0, y0 = [int(max(0, min(q[i] for q in quad) - 3)) for i in (0, 1)]; x1 = int(min(W, max(q[0] for q in quad) + 4)); y1 = int(min(H, max(q[1] for q in quad) + 4))
    B = np.array([[2, 0, -2 * x0], [0, 2, -2 * y0], [0, 0, 1.]]) @ A; o = cv2.warpPerspective(tex, B, (2 * (x1 - x0), 2 * (y1 - y0)), flags=interp); return cv2.resize(o, (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA), slice(y0, y1), slice(x0, x1)
# ---- flames: a small pixel picture, like a flip book, 15 pictures a second
FW, FH = 72, 50; fy, fx = np.mgrid[0:FH, 0:FW].astype(np.float32); fyy = (FH - 1 - fy) / FH; PAL = np.array([[0, 0, 0], [.35, .03, .0], [.8, .1, .01], [1.25, .26, .02], [1.7, .5, .05], [2.1, .85, .14], [2.4, 1.3, .36], [2.6, 1.8, .8]], np.float32)
def flames(t):
    ht = .78 + .14 * SA(t); v = np.zeros((FH, FW), np.float32); sc = whole(.95) * 64 * t
    for i, (c, w, h) in enumerate(((.27, .17, .8), (.5, .2, 1.05), (.73, .17, .74), (.4, .12, .9), (.62, .13, .95))):
        hh = h * ht * (1 + .30 * SF[i % 3](t)); sway = .05 * np.sin(TAU * (whole(.4 + .13 * i) * t) + fyy * 5 + i) * fyy * 2; u = (fx / FW - c - sway) / (w * (1 - .78 * np.clip(fyy / hh, 0, 1)) + .01); v = np.maximum(v, np.clip(1 - u * u, 0, 1) * np.clip(1.25 - fyy / hh, 0, 2))
    n = noise3(fx * .22, fyy * 11 - sc * .5, np.float32(whole(.12) * 32 * t)) * .62 + noise3(fx * .5 + 9, fyy * 20 - sc, np.float32(whole(.2) * 32 * t) + 5) * .38
    q = np.clip(v * 1.15 - (n - .28) * (.55 + 1.5 * fyy), 0, 1); q *= np.clip(fyy * 14 + .6, 0, 1); ix = np.clip((q * 9.2).astype(int), 0, 7); return PAL[ix], (ix > 0).astype(np.float32)
SPK = [(rng.random(), rng.uniform(.2, .8), rng.uniform(.8, 1.6), rng.uniform(-.25, .25), rng.integers(1, 9)) for _ in range(int(LOOP / 2.2))]
# ---- snow outside
NS = 1500; x0, x1, y0_, y1_, z0, z1 = -9, 9, 4.75, 17, -2.6, 4.6; sx, sz = rng.random(NS), rng.random(NS); sy = y0_ + (y1_ - y0_) * rng.random(NS) ** .8; sv = np.round(rng.uniform(.5, .95, NS) * LOOP / (z1 - z0)); sd = np.round(rng.uniform(.05, .3, NS) * LOOP / (x1 - x0)); sa = rng.uniform(.04, .16, NS); sk = np.round(rng.uniform(.12, .4, NS) * LOOP); sp = rng.uniform(0, TAU, NS); sr = rng.uniform(.010, .021, NS)
ys, xs = np.where(M['glass'] > .02); gx0, gx1, gy0, gy1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; gm = M['glass'][gy0:gy1, gx0:gx1]
def snow(t):
    x = x0 + (x1 - x0) * ((sx + sd * t) % 1) + sa * np.sin(TAU * sk * t + sp); z = z0 + (z1 - z0) * ((sz - sv * t) % 1); u, v, d = proj(np.c_[x, sy, z]); c = np.zeros((gy1 - gy0, gx1 - gx0), np.uint8); ok = (u > gx0) & (u < gx1) & (v > gy0) & (v < gy1)
    for a, b, e, r in zip(u[ok], v[ok], d[ok], sr[ok]):
        if Z[int(b), int(a)] > e: cv2.circle(c, (int((a - gx0) * 16), int((b - gy0) * 16)), max(10, int(r * FOC / e * 16)), int(min(255, 130 + 1100 / e)), -1, cv2.LINE_AA, 4)
    return c.astype(np.float32) / 255 * gm
sky = (Z > 280) & (M['glass'] > .5); yy, xx = np.where(sky); pick = rng.choice(len(yy), min(110, len(yy)), replace=False) if len(yy) else []; STAR = [(yy[i], xx[i], rng.uniform(.25, 1) ** 2, whole(rng.uniform(.06, .3)), rng.uniform(0, TAU)) for i in pick]; skyh = (yy.min(), yy.max()) if len(yy) else (0, 1)
sky0 = ((Z > 280) * M['glass'])[gy0:gy1, gx0:gx1]; ah, aw = sky0.shape; AU = np.mgrid[0:ah, 0:aw].astype(np.float32) / K
def aurora(t):
    """Two slow curtains of northern light, drawn only on the sky."""
    y, x = AU; o = np.zeros((ah, aw, 3), np.float32)
    for j, (b, hgt, c0, c1, s) in enumerate(((118, 95, (.05, .55, .36), (.22, .16, .6), .8), (92, 70, (.06, .42, .46), (.4, .14, .5), .5))):
        k = TAU * t; c = b + 17 * np.sin(x / 88 + k * whole(1 / 48) + j * 2) + 9 * np.sin(x / 37 - k * whole(1 / 34) + j); u = (c - y) / hgt; rays = .55 + .3 * np.sin(x / 6.3 + 1.6 * np.sin(x / 41 + k * whole(1 / 40)) + k * whole(1 / 26)) * np.sin(x / 15.7 - k * whole(1 / 31) + j) + .25 * np.sin(x / 63 + k * whole(1 / 21) + 3 * j)
        a = np.clip(u * 7 + .6, 0, 1) * np.exp(-np.clip(u, 0, 9) * 2.1) * np.clip(rays, 0, 1.2) * s * (.8 + .2 * math.sin(k * whole(1 / 29) + j)); v = np.clip(u * 1.3, 0, 1)[..., None]; o += a[..., None] * (np.float32(c0) * (1 - v) + np.float32(c1) * v)
    return o * sky0[..., None]
CA = [(x, y, FOC / d) for x, y, d in J['px']['cat']]; cs = CA[0][2] * .33; cx0, cx1, cy0, cy1 = [int(v) for v in (CA[0][0] - cs * 1.25, CA[0][0] + cs * 1.25, CA[0][1] - cs * 1.15, CA[0][1] + cs * .6)]; cy1 = min(cy1, H); CY, CX = np.mgrid[cy0:cy1, cx0:cx1].astype(np.float32); cu = (CX - CA[0][0]) / cs; cv = (CA[0][1] - CY) / cs; CW = np.clip(1 - cu ** 2, 0, 1) ** 1.5 * np.clip(cv + .25, 0, 1.2) * np.clip((1.1 - cv) * 3, 0, 1); BR = whole(1 / 4.1)
def breathe(L, t):
    """The cat breathes: its body rises and sinks by about two pixels."""
    b = (.5 - .5 * math.cos(TAU * BR * t + .9 * math.sin(TAU * BR * t))) * .042 * cs; L[cy0:cy1, cx0:cx1] = cv2.remap(L[cy0:cy1, cx0:cx1].copy(), CX - cx0 + .25 * b * CW * -cu, CY - cy0 + b * CW, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
def puffs(img, px, py, d, t, n, rise, size, col, seed, period, drift=.2, a=.5, mask=None):
    """Soft rising wisps of steam or smoke."""
    r = np.random.default_rng(seed); k = whole(1 / period); S_ = FOC / d; bx0, bx1 = int(max(0, px - .5 * rise * S_ - 6)), int(min(W, px + .5 * rise * S_ + 6)); by0, by1 = int(max(0, py - 1.15 * rise * S_ - 6)), int(min(H, py + 6))
    if by1 - by0 < 4: return
    q = max(1, int(2 * K)); c = np.zeros(((by1 - by0) // q + 1, (bx1 - bx0) // q + 1), np.float32); gy, gx = np.mgrid[0:c.shape[0], 0:c.shape[1]] * float(q)
    for i in range(n):
        l = (k * t + i / n) % 1; w = r.uniform(0, TAU); s = size * S_ * (.35 + 1.1 * l) * r.uniform(.8, 1.2); cx = px + S_ * (drift * rise * l * l + .11 * rise * math.sin(l * 5.5 + w) * l) - bx0; cy = py - S_ * rise * l - by0; c += a * r.uniform(.5, 1) * math.sin(math.pi * l) ** 1.2 * np.exp(-((gx - cx) ** 2 / (s * s) + (gy - cy) ** 2 / (2.6 * s * s)))
    nz = noise3(gx / (size * S_ * 1.1), gy / (size * S_ * 1.7) + 64 * t * max(1, round(k * .25)), np.float32(3.)); c = np.clip(c * (.25 + 1.5 * nz), 0, .8); c = cv2.resize(c, (bx1 - bx0, by1 - by0), interpolation=cv2.INTER_LINEAR)[..., None]; c = c if mask is None else c * mask[by0:by1, bx0:bx1, None]; img[by0:by1, bx0:bx1] += c * np.float32(col)
LT = (cv2.resize(art.label(), (384, 384), interpolation=cv2.INTER_NEAREST) ** 2.2).astype(np.float32); REV = whole(33.333 / 60); STR = [(whole(1 / 6.5), 0), (whole(1 / 8.2), 2), (whole(1 / 7.3), 4)]
yv, xv = np.mgrid[0:H, 0:W]; VIG = (1 - .30 * np.clip(np.hypot((xv - W / 2) / (W / 2), (yv - H / 2) / (H / 2)) - .45, 0, 1) ** 1.6)[..., None].astype(np.float32); DIT = ((np.random.default_rng(1).random((H, W, 1)) + np.random.default_rng(2).random((H, W, 1))) - 1).astype(np.float32) * .6
def frame(i):
    t = (i % N) / N; tf = (i // 2 * 2 % N) / N; fl = [1 + .26 * SF[j](tf) + .14 * SA(tf) for j in range(3)]; w = dict(LOOK); ca = 1 + .1 * SC[0](t)
    for j in range(3): w[f'fire{j + 1}'] *= fl[j]; k, p = STR[j]; w[f'str{j + 1}'] *= 1 + .16 * math.sin(TAU * k * t + p)
    w['candle'] *= ca; L = (np.array([w[g] for g in GR], np.float32) @ G).reshape(H, W, 3)
    breathe(L, t); L[gy0:gy1, gx0:gx1] += aurora(t) * LOOK.get('aurora', .5)
    for (y, x, b, k, p) in STAR: s = max(1, round(1.4 * K)); L[y:y + s, x:x + s] += b * (.65 + .35 * math.sin(TAU * k * t + p)) * np.float32([.75, .8, 1]) * .75 * (1 - .8 * (y - skyh[0]) / max(1, skyh[1] - skyh[0]))
    for j, (x, y, d) in enumerate(J['px']['chimneys']):
        if gx0 < x < gx1 and gy0 < y < gy1: puffs(L, x, y, d, t, 9, 4.5, .4, (.12, .11, .17), 60 + j, 17, .5, .5, M['glass'] * (Z > d * .97))
    L[gy0:gy1, gx0:gx1] += snow(t)[..., None] * np.float32([.50, .56, .78]) * LOOK.get('snow', 1)
    col, al = flames(tf); q = J['px']['flame']; a, sy_, sx_ = warp(np.dstack([col, al]), q, cv2.INTER_NEAREST); m = M['flame'][sy_, sx_][..., None]; L[sy_, sx_] = L[sy_, sx_] * (1 - a[..., 3:] * m * .85) + a[..., :3] * m * LOOK.get('flame', 1.15)
    for p0, x, life, dr, seed in SPK:
        l = ((t - p0) % 1) * LOOP / life
        if l < 1: u = x + dr * l + .03 * math.sin(l * 9 + seed); v = .75 - .85 * l; X = q[0][0] + (q[1][0] - q[0][0]) * u; Y = q[0][1] + (q[3][1] - q[0][1]) * v; X, Y = int(X), int(Y); s = max(1, round(2 * K)); L[Y:Y + s, X:X + s] += M['flame'][min(H - 1, max(0, Y)), min(W - 1, max(0, X))] * (1 - l) * np.float32([2.4, 1, .25])
    R_ = cv2.getRotationMatrix2D((192, 192), -360 * REV * t % 360, 1); tx = cv2.warpAffine(LT, R_, (384, 384), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); a, sy_, sx_ = warp(tx, J['px']['label'], cv2.INTER_AREA); m = M['label'][sy_, sx_][..., None]; L[sy_, sx_] *= 1 - m + m * a / .9
    for j, qd in enumerate(J['px']['vu']):
        n = np.ones((104, 160), np.float32); v = .34 + .2 * SV[j](t) + .16 * SM(t) + .07 * SV[1 - j](t); an = (np.clip(v, .02, .95) - .5) * 1.25; c = (80, 128); cv2.line(n, (int(c[0] * 16 + 16 * 40 * math.sin(an)), int((c[1] - 40 * math.cos(an)) * 16)), (int((c[0] + 104 * math.sin(an)) * 16), int((c[1] - 104 * math.cos(an)) * 16)), 0., 3, cv2.LINE_AA, 4); n = 1 - n
        a, sy_, sx_ = warp(n, qd); L[sy_, sx_] *= (1 - .93 * a * M['vu'][sy_, sx_])[..., None]
    for j, (x, y, d) in enumerate(J['px']['candles']):
        h = .034 * FOC / d * (1 + .14 * SC[j](t)); ww = .0085 * FOC / d; sw = ww * .7 * SC[(j + 3) % 8](t); X0, Y0 = int(x - 4 * ww - 2), int(y - 1.6 * h); S_ = 4; bw, bh = int(8 * ww + 4), int(1.9 * h + 3); c = np.zeros((bh * S_, bw * S_), np.uint8); pts = []
        for s in range(14): a_ = TAU * s / 14; e = (1 - math.cos(a_)) / 2; pts.append(((x - X0 + math.sin(a_) * ww * (1 - e ** 2.2) ** .5 * (1.1 - .3 * e) + sw * e * e) * S_, (y - Y0 - e * h) * S_))
        cv2.fillPoly(c, [np.int32(np.round(pts))], 255); c = cv2.resize(c, (bw, bh), interpolation=cv2.INTER_AREA)[..., None].astype(np.float32) / 255
        if Y0 > 0 and X0 > 0: L[Y0:Y0 + bh, X0:X0 + bw] = L[Y0:Y0 + bh, X0:X0 + bw] * (1 - c) + c * np.float32([3.2, 1.75, .55])
    x, y, d = J['px']['mug'][0]; puffs(L, x, y, d, t, 9, .34, .026, np.float32([.34, .25, .2]) * LOOK.get('steam', 1), 70, 5.2, .12, .55); x, y, d = J['px']['kettle'][0]; puffs(L, x, y, d, t, 8, .42, .03, np.float32([.26, .17, .13]) * LOOK.get('steam', 1), 71, 4.2, -.1, .5)
    s = cv2.resize(L, (W // 4, H // 4), interpolation=cv2.INTER_AREA); b = np.clip(s - .85, 0, 3); g = cv2.GaussianBlur(b, (0, 0), 5 * K) * .22 + cv2.GaussianBlur(b, (0, 0), 20 * K) * .22; L += cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR)
    L *= LOOK.get('exposure', 1.); L *= VIG; lum = L @ np.float32([.25, .6, .15]); L = lum[..., None] + (L - lum[..., None]) * LOOK.get('sat', 1.08); x = np.clip(L, 0, None); x = x * (1 + x / 9) / (1 + x * .82); x = np.clip(x, 0, 1) ** (1 / 2.2); return (np.clip(x * 255 + DIT, 0, 255) + .5).astype(np.uint8)
ENC = ['-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '17', '-aq-mode', '3', '-pix_fmt', 'yuv420p', '-g', str(FPS * 2), '-keyint_min', str(FPS * 2), '-sc_threshold', '0', '-bf', '2', '-flags', '+cgop', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-video_track_timescale', str(FPS * 512)]
def encode(fr, out, procs=4):
    f = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', *ENC, out], stdin=subprocess.PIPE)
    with Pool(procs) as p:
        for k, im in enumerate(p.imap(frame, fr, 4)): f.stdin.write(im.tobytes()); (print(k, flush=True) if k % 600 == 0 else 0)
    f.stdin.close(); assert f.wait() == 0
if __name__ == '__main__':
    if MODE == 'still': [cv2.imwrite(f'{OUT}_{i}.png', frame(i)[..., ::-1]) for i in (0, int(N * .37))]
    elif MODE == 'clip': encode(range(0, FPS * 12), OUT)
    else: encode(range(N), OUT)
