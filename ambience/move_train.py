"""Night train: the land that passes, rain in the air and on the glass, lamps of small stations, steam, the swinging blind cord, the breathing fox."""
from engine import *
G = plates(dict(lamp=(1.04, .93, .82), bed=(1.04, .93, .82), sky=(.9, 1, 1.05))); SPEED = 8.0; DIST = SPEED * LOOP          # metres a second; the train drives exactly one period of the land in one loop
Cx, Cy, Cz = J['eye']; D0 = J['by'] - Cy; (WX0, _, WZ1), (WX1, _, WZ0) = J['world']['pane'][0], J['world']['pane'][2]; S = FOC / D0 * 1.1; TW, TH = round((WX1 - WX0) * S), round((WZ1 - WZ0) * S); ty, tx = np.mgrid[0:TH, 0:TW].astype(np.float32); ZW = WZ1 - (ty + .5) / S; XW = WX0 + (tx + .5) / S; U = S / 430
MG = mask('glass'); MC = cv2.GaussianBlur(mask('coat'), (0, 0), 5 * K); WATER = -4.0; f3 = lambda *c: np.float32(c)
# ---- the strips of land
class strip:
    def __init__(s, name, d):
        q = np.load(f'{D}/out_{name}.npz'); s.am = np.dstack([q['amb'], q['a']]).astype(np.float32); s.gl = q['glow'].astype(np.float32); s.L, s.z1, s.ppm = float(q['L']), float(q['z1']), float(q['ppm']); s.s = D0 / (d + D0); s.k = S * s.s / s.ppm; s.turns = round(DIST / s.L); s.w = s.am.shape[1]; assert abs(s.turns * s.L - DIST) < .01
    def at(s, t, flip=False):
        """What the window sees of this strip at time t -> colour and cover, own lights. flip: its mirror picture in the water."""
        x = ((Cx + (WX0 - Cx) / s.s + s.L * s.turns * t) % s.L) * s.ppm; i = int(x); n = int(TW / s.k) + 4; ix = np.arange(i, i + n) % s.w; z = Cz + (WZ1 - Cz) / s.s; M = np.float32([[1 / s.k, 0, x - i], [0, 1 / s.k, (s.z1 - z) * s.ppm]]) if not flip else np.float32([[1 / s.k, 0, x - i], [0, -1 / s.k, (s.z1 - 2 * WATER + z) * s.ppm]])
        a, b = (ix[0], ix[-1] + 1) if ix[0] < ix[-1] else (None, None); return [cv2.warpAffine(q[:, a:b] if a is not None else q[:, ix], M, (TW, TH), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_CONSTANT) for q in (s.am, s.gl)]
HI, SH, MI, NE = strip('hills', 1500), strip('shore', 420), strip('mid', 150), strip('near', 24)
# ---- sky: cloud picture that fits together at its edges, drifting once round in a loop
def cloudmap(h, w, seed, p):
    r = np.random.default_rng(seed); f = np.hypot(np.fft.fftfreq(h)[:, None] * h * 2.2, np.fft.fftfreq(w)[None] * w); f[0, 0] = 1; q = np.fft.ifft2(np.fft.fft2(r.normal(0, 1, (h, w))) / f ** p).real; q -= q.mean(); return (q / q.std()).astype(np.float32)
CL = cloudmap(512, 2048, 5, 1.75); CL2 = cloudmap(512, 1024, 6, 1.6); HORIZON, TOP = f3(.150, .205, .225), f3(.030, .058, .090)
up = np.clip((ZW - Cz) / .55, 0, 1)[..., None]; GRAD = HORIZON * (1 - up) ** 1.6 + TOP * (1 - (1 - up) ** 1.6) + f3(.16, .085, .045) * np.exp(-((ZW[..., None] - Cz - .10) / .07) ** 2) * .55
def sky(t):
    a = cv2.warpAffine(np.hstack([CL, CL[:, :1024]]), np.float32([[.62 / U, 0, 2048 * t], [0, .9 / U, 60]]), (TW, TH), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP); b = cv2.warpAffine(np.hstack([CL2, CL2, CL2]), np.float32([[.8 / U, 0, 1024 * ((2 * t) % 1)], [0, 1.1 / U, 200]]), (TW, TH), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP)
    return GRAD * (1 + .30 * np.tanh(a * .8 + b * .45))[..., None]
def over(img, L, t, tint, haze, flip=False):
    am, gl = L.at(t, flip); a = am[..., 3:]; return img * (1 - a) + am[..., :3] * f3(*tint) * (1 - haze) + a * HORIZON * .8 * haze, gl, a
# ---- water: the far shore upside down, broken by small waves that stay where they are on the lake
yw = (WZ1 - (Cz + (WATER - Cz) * SH.s)) * S; row = max(0, int(yw)); wy, wx = ty[row:], tx[row:]; far = np.clip((Cz - WATER) * D0 / np.maximum(Cz - ZW[row:], .004), 3, 900); WV = np.clip((wy - yw) / (60 * U), 0, 1.6); XF = Cx + (XW[row:] - Cx) * far / D0; RIP = [(6.0, 9., .22), (2.5, 23., .4)]
def ripple(t):
    o = [noise3((XF + DIST * t) / m, np.log(far) * q, np.float32(32 * max(1, round(whole(hz) / 32)) * t)) - .5 for m, q, hz in RIP]; return o[0] * .6 + o[1] * .55, o[0] - o[1]
def water(img, glow, t):
    r1, r2 = ripple(t); A = U * (2 + 20 * WV); mx = wx + r2 * A * .30; my = 2 * yw - wy - 2 * r1 * A - 1; c = cv2.remap(img[:row + 2], mx, np.clip(my, 0, row), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    g = cv2.GaussianBlur(glow[:row + 2], (1, 2 * int(13 * U) + 1), 6 * U); gr = cv2.remap(cv2.copyMakeBorder(g, 40, 0, 0, 0, cv2.BORDER_CONSTANT), mx + r2 * A * .25, np.clip(yw + 40 - (wy - yw) * .62 - 2 * r1 * A, 0, row + 40), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    dark = (.80 - .30 * np.clip(WV, 0, 1))[..., None]; spark = np.clip((r1 + r2 * .5) * 4 - 1.15, 0, 1)[..., None] * np.clip(WV * 3, 0, 1)[..., None]; w = c * dark * f3(.80, .96, 1.0) + f3(.004, .014, .018) + gr * 1.5 * (1 + 1.2 * r1[..., None]) + spark * HORIZON * .22; e = np.clip(wy - yw + .5, 0, 1)[..., None]; img[row:] = img[row:] * (1 - e) + w * e; return r1, r2, A
# ---- things right beside the track
POLES = [30 + 60 * i for i in range(round(DIST / 60))]; LAMPS = [248, 270, 292, 706, 728, 1236, 1258, 1280, 1632]; SP, SLM = D0 / (7 + D0), D0 / (13 + D0); mb = SPEED / FPS * .5
def near_x(X, t, s): return Cx + ((X - DIST * t - Cx + DIST / 2) % DIST - DIST / 2) * s
def beside(img, t):
    for X in LAMPS:
        x = near_x(X, t, SLM)
        if WX0 - .5 < x < WX1 + .5:
            h = np.abs(XW[0] - x); post = np.clip((.045 * SLM + mb * SLM / 2 - h) / (mb * SLM) + .25, 0, .85)[None, :, None] * (ZW[..., None] < Cz + (2.45 - Cz) * SLM); img = img * (1 - post) + f3(.010, .014, .018) * post; z = Cz + (2.55 - Cz) * SLM; r2 = (np.maximum(np.abs(XW - x) - mb * SLM / 2, 0) ** 2 + (ZW - z) ** 2)[..., None]; img = img + f3(1, .60, .26) * (2.6 * np.exp(-r2 / .022 ** 2) + .30 * np.exp(-r2 / .085 ** 2) + .07 * np.exp(-r2 / .26 ** 2))
    for X in POLES:
        x = near_x(X, t, SP)
        if WX0 - .2 < x < WX1 + .2: a = np.clip((.10 * SP + mb * SP / 2 - np.abs(XW[0] - x)) / (mb * SP), 0, .80)[None, :, None]; img = img * (1 - a) + f3(.010, .015, .019) * a
    return img
RS = [(rng.random(), whole(1 / rng.uniform(.30, .50)), int(rng.integers(1 << 30)), rng.uniform(.5, 1)) for _ in range(150)]
def air(img, t):
    """Falling rain: short slanted lines, each at a new place every time."""
    c = np.zeros((TH, TW), np.uint8)
    for ph, k, seed, b in RS:
        q = k * t + ph; i, l = int(q) % k, q % 1; h = (seed * (i * 2 + 1) * 2654435761 >> 7) & 0xffff; x = (h / 65536 * 1.35) * TW - .28 * TH * l; y = (l * 1.3 - .15) * TH; n = (16 + 16 * b) * U; cv2.line(c, (int(x * 16), int(y * 16)), (int((x + .26 * n) * 16), int((y - n) * 16)), int(150 * b), 1, cv2.LINE_AA, 4)
    return img + (c.astype(np.float32) / 255)[..., None] * f3(.060, .080, .090)
# ---- drops on the glass: every drop is a little lens that shows the view upside down
def stamp(F, x, y, r, sy=1.25):
    k = int(r * sy) + 2; i, j = int(x), int(y); y0, y1, x0, x1 = max(0, j - k), min(TH, j + k + 1), max(0, i - k), min(TW, i + k + 1)
    if y0 >= y1 or x0 >= x1 or r < .5: return
    px, py = (tx[y0:y1, x0:x1] - x) / r, (ty[y0:y1, x0:x1] - y) / (r * sy); q = px * px + py * py; a = np.clip((1 - np.sqrt(q)) * r + .5, 0, 1); m = a > 0; DX, DY, A, H_ = (f[y0:y1, x0:x1] for f in F); DX[m] = (-px * r * 7)[m]; DY[m] = (-py * r * 6)[m]; A[m] = np.maximum(A[m], a[m]); H_[m] = ((1 - .55 * np.minimum(q, 1)) + 2.4 * np.exp(-((px + .35) ** 2 + (py + .42) ** 2) / .055))[m]
DR = np.random.default_rng(77); STAT = [np.zeros((TH, TW), np.float32) for _ in range(4)]
for _ in range(820): stamp(STAT, DR.uniform(0, TW), DR.uniform(0, TH), U * min(5.2, .9 * math.exp(DR.normal(.35, .5))), DR.uniform(1, 1.3))
SL = [dict(k=whole(1 / DR.uniform(11, 24)), ph=DR.random(), x=DR.uniform(.02, 1.15), r=DR.uniform(3.0, 4.8), w=DR.uniform(0, 6.28), sl=DR.uniform(.10, .26), seed=int(DR.integers(1 << 30))) for _ in range(26)]
def path(s, l): y = l + .045 * math.sin(l * 23 + s['w']) + .02 * math.sin(l * 51 + s['w'] * 2); return s['x'] * TW - s['sl'] * TH * y + 5 * U * math.sin(l * 17 + s['w']), (y * 1.16 - .06) * TH
FOG = np.clip(cv2.resize(cloudmap(256, 1024, 8, 1.5)[:, :512], (TW, TH)) * .10 + .55 * np.exp(-((TH - ty) / (34 * U)) ** 1.3) + .40 * np.exp(-np.minimum(tx, TW - tx) / (26 * U)) * (ty / TH), 0, .75).astype(np.float32); MZ = J['world']['muzzle'][0]; BP = np.exp(-(((XW - MZ[0]) / .075) ** 2 + ((ZW - MZ[2]) / .055) ** 2)).astype(np.float32)
def glass(img, t, breath):
    b = cv2.GaussianBlur(img, (0, 0), 7 * U); f = np.clip(FOG + BP * breath, 0, .85)[..., None]; img = img * (1 - f) + (b * 1.02 + f3(.010, .014, .015)) * f; F = [q.copy() for q in STAT]
    for s in SL:
        q = (s['k'] * t + s['ph']) % 1; l = q / .62
        for j in range(26):
            p = j * .04 + .01
            if p < l and l - p < .75 and (s['seed'] >> j) & 1: x, y = path(s, p); stamp(F, x + ((s['seed'] >> (j % 13)) % 5 - 2) * .5 * U, y, s['r'] * .52 * U * (1 - (l - p) / .75) ** .5 * min(1, (l - p) / .03), 1.2)
        if l < 1: x, y = path(s, l); stamp(F, x, y, s['r'] * U * min(1, l * 9), 1.45)
    DX, DY, A, H_ = F; r = cv2.remap(cv2.GaussianBlur(img, (0, 0), 1.6 * U), tx + DX, np.clip(ty + DY, 0, TH - 1), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT); return img * (1 - A[..., None]) + (r * np.minimum(H_, 1.0)[..., None] * .92 + np.maximum(H_ - 1, 0)[..., None] * f3(.10, .085, .065)) * A[..., None]
SB, SB2 = sig(.15, .6, 8, 50, .3), sig(1.2, 3.2, 10, 51, .2); QUAD = np.float32([[q[0], q[1]] for q in J['px']['pane']])
def outside(t, breath):
    img = sky(t); img, g, a = over(img, HI, t, (.16, .21, .24), .62); img, g, a = over(img, SH, t, (.20, .25, .27), .30); haze = cv2.GaussianBlur(g, (0, 0), 5 * U) * .55 + cv2.GaussianBlur(g, (0, 0), 16 * U) * .35; img += g + haze; r1, r2, A = water(img, g, t)
    fl, fg = MI.at(t, True); q = np.dstack([fl, fg]); mx = wx + r2 * A * .28; my = wy - 1.6 * r1 * A; part = [cv2.remap(q[..., c], mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) for c in (slice(0, 4), slice(4, 7))]; a = part[0][..., 3:] * .8; img[row:] = img[row:] * (1 - a) + part[0][..., :3] * f3(.13, .17, .18) + cv2.GaussianBlur(part[1], (1, 2 * int(6 * U) + 1), 3 * U) * .8
    img, g, a = over(img, MI, t, (.20, .25, .27), .10); img += g + cv2.GaussianBlur(g, (0, 0), 8 * U) * .6 + cv2.GaussianBlur(g, (0, 0), 26 * U) * .4; n = max(1, int(round(.6 * mb * S * NE.s))); am, gl = NE.at(t); am = cv2.blur(am, (n, 1)); img = img * (1 - am[..., 3:]) + am[..., :3] * f3(.085, .100, .088); img = beside(img, t); img = air(img, t)
    dy = (1.3 * SB(t) + .55 * SB2(t)) * U; img = cv2.warpAffine(img, np.float32([[1, 0, 0], [0, 1, dy]]), (TW, TH), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); return glass(img, t, breath) * LOOK['outside']
# ---- inside
FXP = J['px']['fox']; fs = FOC / FXP[0][2]; BR = whole(1 / 4.3); EAR = J['px']['ears']; EV = np.random.default_rng(9); TW_ = sorted(EV.uniform(.03, .97, 20)); TL = [(i + EV.uniform(.1, .6)) / 11 for i in range(11)]; HT = (.06, .21, .35, .52, .68, .86)
def bend(ims, x0, x1, y0, y1, f):
    """Move a small part of the picture: f(x, y) -> how far, in pixels."""
    x0, x1, y0, y1 = max(0, int(x0)), min(W, int(x1)), max(0, int(y0)), min(H, int(y1)); gy, gx = np.mgrid[y0:y1, x0:x1].astype(np.float32); dx, dy = f(gx, gy); mx, my = (gx - x0 + dx).astype(np.float32), (gy - y0 + dy).astype(np.float32)
    for im in ims: im[y0:y1, x0:x1] = cv2.remap(im[y0:y1, x0:x1].copy(), mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
def pulse_(t, at, sec): l = ((t - at) % 1) * LOOP / sec; return math.sin(math.pi * l) ** 2 if l < 1 else 0.
CO = J['px']['coat']; SW, SW2, FLK = sig(.35, .9, 6, 60, .2), sig(.4, 1.0, 6, 61, .2), sig(.2, 5, 14, 62, .2)
def frame(i):
    t = (i % N) / N; br = .5 - .5 * math.cos(TAU * BR * t + .9 * math.sin(TAU * BR * t)); w = {g: LOOK.get(g, 1) for g in GR}; w['lamp'] *= 1 + .012 * FLK(t); w['bed'] *= 1 + .010 * FLK((t + .3) % 1); w['sky'] *= 1 + .04 * SB(t)
    xs = [near_x(X, t, SLM) for X in LAMPS]; xm = (WX0 + WX1) / 2
    for j, xj in enumerate((WX0 + .25, xm, WX1 - .25)): w[f'pass{j + 1}'] = LOOK['pass'] * .55 * sum(math.exp(-((x - xj) / .85) ** 2) for x in xs)
    L = lit(G, w); m = MG.copy(); both = (L, m); fx, fy, _ = FXP[0]; top = FXP[1][1]
    u = lambda gx, gy: ((gx - fx) / (.17 * fs), (fy - gy) / (.40 * fs)); bend(both, fx - .26 * fs, fx + .26 * fs, fy - .50 * fs, fy + .02 * fs, lambda gx, gy: (lambda a, b: ((-a * np.clip(1 - a * a * .45, 0, 1) * np.clip(1 - ((b - .45) / .5) ** 2, 0, 1)) * br * .013 * fs, np.clip(1 - a * a * .45, 0, 1) * np.clip(b, 0, 1) * np.clip((1.25 - b) * 4, 0, 1) * br * .009 * fs))(*u(gx, gy)))
    for n, e in enumerate(EAR):
        a = sum(pulse_(t, q, .22) + .6 * pulse_(t, q + .34 / LOOP, .2) for q in TW_[n::2])
        if a: r = .050 * fs; bend(both, e[0] - 2 * r, e[0] + 2 * r, e[1] - 2 * r, e[1] + 2 * r, lambda gx, gy: (lambda k: (k * a * .016 * fs * (1 if n else -1), -k * a * .008 * fs))(np.exp(-(((gx - e[0]) / r) ** 2 + ((gy - e[1]) / r) ** 2) * 1.3)))
    a = sum(pulse_(t, q, 2.6) for q in TL)
    if a: X, Y, r = fx + .15 * fs, fy + .33 * fs, .12 * fs; bend((L,), X - 2 * r, X + 2 * r, Y - 2 * r, Y + 2 * r, lambda gx, gy: (np.exp(-(((gx - X) / r) ** 2 + ((gy - Y) / (1.2 * r)) ** 2) * 1.6) * -a * .040 * fs, gy * 0))
    a = sum(pulse_(t, q, 9) for q in HT)      # now and then it turns its head a little further after a light
    if a: X, Y, r = (EAR[0][0] + EAR[1][0]) / 2, (EAR[0][1] + EAR[1][1]) / 2 + .08 * fs, .115 * fs; bend(both, X - 2.2 * r, X + 2.2 * r, Y - 1.9 * r, Y + 1.9 * r, lambda gx, gy: (np.exp(-(((gx - X) / (1.25 * r)) ** 4 + ((gy - Y) / (1.1 * r)) ** 4)) * ((gx - X) * .13 - .016 * fs) * a, gy * 0))
    for n, e in enumerate(J['px']['hem']): c, r = SW((t + .37 + .2 * n) % 1) * 1.7 * K, .16 * fs; bend(both, e[0] - 1.6 * r, e[0] + 1.6 * r, e[1] - 2.2 * r, e[1] + 2.2 * r, lambda gx, gy: (np.exp(-(((gx - e[0]) / r) ** 4 + ((gy - e[1]) / (1.5 * r)) ** 4)) * c, gy * 0))      # the curtains swing with the car
    (cx0, cy0, _), (cx1, cy1, _) = CO; sw = SW(t) * 4.6 * K; bend((L,), cx0 - .3 * fs, cx0 + .3 * fs, cy0 - .05 * fs, cy1 + .12 * fs, lambda gx, gy: (MC[int(gy[0, 0]):int(gy[0, 0]) + gy.shape[0], int(gx[0, 0]):int(gx[0, 0]) + gx.shape[1]] * np.clip((gy - cy0) / (cy1 - cy0), 0, 1.2) * sw, gy * 0))
    O = cv2.warpPerspective(outside(t, .5 * br), cv2.getPerspectiveTransform(np.float32([[0, 0], [TW, 0], [TW, TH], [0, TH]]), QUAD), (W, H), flags=cv2.INTER_LINEAR); L += O * m[..., None]
    (ax, ay, d), (bx, by_, _) = J['px']['cord']; l = by_ - ay; an = .050 * SW2(t) + .012 * SB2(t); ex, ey = ax + l * math.sin(an), ay + l * math.cos(an); x0, y0 = int(ax - .1 * fs), int(ay - 4); ph, pw = int(l + .09 * fs), int(.2 * fs); c = np.zeros((ph * 4, pw * 4), np.uint8); q = lambda x, y: (int((x - x0) * 64), int((y - y0) * 64)); cv2.line(c, q(ax, ay), q(ex, ey), 255, max(1, round(5.5 * K)), cv2.LINE_AA, 4); cv2.ellipse(c, (int((ex - x0) * 4), int((ey + .013 * fs - y0) * 4)), (max(1, int(.011 * fs * 4)), max(1, int(.019 * fs * 4))), -math.degrees(an), 0, 360, 255, -1, cv2.LINE_AA)
    c = cv2.resize(c, (pw, ph), interpolation=cv2.INTER_AREA)[..., None].astype(np.float32) / 255; L[y0:y0 + ph, x0:x0 + pw] = L[y0:y0 + ph, x0:x0 + pw] * (1 - c) + c * f3(.15, .085, .035) * (1 + .5 * (np.arange(pw)[None, :, None] > pw / 2))
    x, y, d = J['px']['tea'][0]; puffs(L, x, y, d, t, 9, .32, .022, f3(.30, .22, .16), 70, 5.2, -.10, .55); return finish(L)
