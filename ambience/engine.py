"""What every scene shares: the light plates, signals that close exactly at the end of the loop, steam, the final look, the encoder.
Each scene has its own move_SCENE.py with frame(i); comp.py starts it."""
import os, sys, json, math, subprocess; os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
import cv2, numpy as np
from multiprocessing import Pool
import threading
from scipy.ndimage import map_coordinates
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import art
cv2.setNumThreads(1)
D, OUT = sys.argv[1:3]; LOOP = float(sys.argv[3]); MODE = sys.argv[4]; FPS = int(sys.argv[5]) if len(sys.argv) > 5 and MODE != 'still' else 30; N = round(LOOP * FPS); TAU = 2 * math.pi
J = json.load(open(f'{D}/room.json')); W, H = J['w'], J['h']; K = W / 1920; rng = np.random.default_rng(4)
rd = lambda n: np.load(f'{D}/{n}.npz')['a'].astype(np.float32)
GR = J.get('groups') or ['moon', 'fill', 'lamp', 'fire1', 'fire2', 'fire3', 'str1', 'str2', 'str3', 'candle', 'glow']; SCENE = J.get('scene', 'room'); HERE = os.path.dirname(os.path.abspath(__file__))
LOOK = {**{g: 1 for g in GR}, **json.load(open(f'{HERE}/look_{SCENE}.json'))}
def plates(tint={}): return np.stack([(rd(g) * np.float32(tint.get(g, (1, 1, 1)))).ravel() for g in GR])
def lit(G, w): return (np.array([w[g] for g in GR], np.float32) @ G).reshape(H, W, 3)
def mask(k): return (cv2.imread(f'{D}/m_{k}.png', -1)[..., 3] / 255.).astype(np.float32)
CAM = np.array(J['cam']); FOC = W * J['lens'] / 36
def proj(p): q = np.c_[p, np.ones(len(p))] @ CAM.T; d = -q[:, 2]; return W / 2 + FOC * q[:, 0] / d, H / 2 - FOC * q[:, 1] / d, d
# ---- time signals that close exactly at the end of the loop
def sig(f0, f1, n, seed, p=.5):
    """Smooth random signal, about -1..1, made of whole cycles between f0 and f1 Hz."""
    r = np.random.default_rng(seed); k = np.unique(np.round(np.exp(r.uniform(np.log(f0 * LOOP), np.log(f1 * LOOP), n)))); a = k ** -p; ph = r.uniform(0, TAU, len(k)); a = a / np.sqrt((a ** 2).sum() / 2) * .5
    return lambda t: float((a * np.sin(TAU * k * t + ph)).sum())
def whole(hz): return max(1, round(hz * LOOP))
R3 = rng.random((32, 64, 32)).astype(np.float32)
def noise3(x, y, t): return map_coordinates(R3, np.broadcast_arrays(x % 32, y % 64, t % 32), order=1, mode='grid-wrap')
def warp(tex, quad, interp=cv2.INTER_LINEAR, ss=1):
    h, w = tex.shape[:2]; A = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), np.float32([[q[0], q[1]] for q in quad])); x0, y0 = [int(max(0, min(q[i] for q in quad) - 3)) for i in (0, 1)]; x1 = int(min(W, max(q[0] for q in quad) + 4)); y1 = int(min(H, max(q[1] for q in quad) + 4))
    B = np.array([[2, 0, -2 * x0], [0, 2, -2 * y0], [0, 0, 1.]]) @ A; o = cv2.warpPerspective(tex, B, (2 * (x1 - x0), 2 * (y1 - y0)), flags=interp); return cv2.resize(o, (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA), slice(y0, y1), slice(x0, x1)
def puffs(img, px, py, d, t, n, rise, size, col, seed, period, drift=.2, a=.5, mask=None):
    """Soft rising wisps of steam or smoke."""
    r = np.random.default_rng(seed); k = whole(1 / period); S_ = FOC / d; bx0, bx1 = int(max(0, px - .5 * rise * S_ - 6)), int(min(W, px + .5 * rise * S_ + 6)); by0, by1 = int(max(0, py - 1.15 * rise * S_ - 6)), int(min(H, py + 6))
    if by1 - by0 < 4: return
    q = max(1, int(2 * K)); c = np.zeros(((by1 - by0) // q + 1, (bx1 - bx0) // q + 1), np.float32); gy, gx = np.mgrid[0:c.shape[0], 0:c.shape[1]] * float(q)
    for i in range(n):
        l = (k * t + i / n) % 1; w = r.uniform(0, TAU); s = size * S_ * (.22 + 1.25 * l) * r.uniform(.8, 1.2); cx = px + S_ * (drift * rise * l * l + .11 * rise * math.sin(l * 5.5 + w) * l) - bx0; cy = py - S_ * rise * l - by0; c += a * r.uniform(.5, 1) * min(1, l * 9) * (1 - l) ** 1.3 * 1.3 * np.exp(-((gx - cx) ** 2 / (s * s) + (gy - cy) ** 2 / (2.6 * s * s)))
    nz = noise3(gx / (size * S_ * 1.1), gy / (size * S_ * 1.7) + 64 * t * max(1, round(k * .25)), np.float32(3.)); c = np.clip(c * (.25 + 1.5 * nz), 0, .8); c = cv2.resize(c, (bx1 - bx0, by1 - by0), interpolation=cv2.INTER_LINEAR)[..., None]; c = c if mask is None else c * mask[by0:by1, bx0:bx1, None]; img[by0:by1, bx0:bx1] += c * np.float32(col)
yv, xv = np.mgrid[0:H, 0:W]; VIG = (1 - .30 * np.clip(np.hypot((xv - W / 2) / (W / 2), (yv - H / 2) / (H / 2)) - .45, 0, 1) ** 1.6)[..., None].astype(np.float32); DIT = ((np.random.default_rng(1).random((H, W, 1)) + np.random.default_rng(2).random((H, W, 1))) - 1).astype(np.float32) * .6
def finish(L):
    """Glow around bright things, vignette, colour, film curve, a little dither."""
    s = cv2.resize(L, (W // 4, H // 4), interpolation=cv2.INTER_AREA); b = np.clip(s - .85, 0, 3)
    if LOOK.get('soft_glow'): q = (s @ np.float32([.3, .6, .1]))[..., None]; b = np.minimum(s, 4) * np.clip(1 - .85 / np.maximum(q, .01), 0, 1) * np.float32([.62, .78, 1])      # keeps the colour of the lamp; cutting each colour alone turns the glow red
    g = cv2.GaussianBlur(b, (0, 0), 5 * K) * .22 + cv2.GaussianBlur(b, (0, 0), 20 * K) * .22; L += cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR)
    L *= LOOK.get('exposure', 1.); L *= VIG; lum = L @ np.float32([.25, .6, .15]); L = lum[..., None] + (L - lum[..., None]) * LOOK.get('sat', 1.08); x = np.clip(L, 0, None); x = x * (1 + x / 9) / (1 + x * .82); x = np.clip(x, 0, 1) ** (1 / 2.2); return (np.clip(x * 255 + DIT, 0, 255) + .5).astype(np.uint8)
# a key frame only every 8 s and fine quality: with one every 2 s the still walls visibly 'breathe'
ENC = ['-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '12', '-aq-mode', '3', '-x264-params', 'stitchable=1', '-pix_fmt', 'yuv420p', '-g', str(FPS * 8), '-keyint_min', str(FPS * 8), '-sc_threshold', '0', '-bf', '2', '-flags', '+cgop', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-video_track_timescale', str(FPS * 512)]
def encode(fr, out, frame, procs=4):
    f = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', *ENC, out], stdin=subprocess.PIPE)
    ahead = threading.Semaphore(max(16, int(96 / K / K)))      # the workers wait for the encoder, or finished frames fill the memory of a slow machine
    def feed():
        for i in fr: ahead.acquire(); yield i
    with Pool(procs) as p:
        for k, im in enumerate(p.imap(frame, feed(), 4)): f.stdin.write(im.tobytes()); ahead.release(); (print(k, flush=True) if k % 600 == 0 else 0)
    f.stdin.close(); assert f.wait() == 0
def main(frame):
    def encode_(r): encode(r, OUT, frame)
    if MODE == 'still': [cv2.imwrite(f'{OUT}_{i}.jpg', frame(i)[..., ::-1], [cv2.IMWRITE_JPEG_QUALITY, 93]) for i in [int(N * float(v)) for v in (sys.argv[5:] and sys.argv[5] or '0,.37').split(',')]]
    elif MODE == 'raw': ENC[:] = ['-c:v', 'libx264', '-preset', 'ultrafast', '-qp', '0', '-pix_fmt', 'yuv420p', '-g', '30']; encode_(range(N - FPS * 10, N + FPS * 10))
    elif MODE == 'clip': encode_(range(N - FPS * 6, N + FPS * 6))      # 12 s with the loop join in the middle
    elif MODE == 'part': i, k = int(sys.argv[6]), int(sys.argv[7]); assert N // k % (FPS * 8) == 0, 'parts must start on a key frame'; encode_(range(N // k * i, N // k * (i + 1)))      # one of k pieces, for k machines at once
    else: encode_(range(N))
