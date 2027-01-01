"""Cabin: fire, snow, steam, record, meters, candles, the breathing fox."""
from engine import *
TINT = dict(fire1=(1.08, .84, .72), fire2=(1.08, .84, .72), fire3=(1.08, .84, .72), lamp=(1.03, .93, .86), str1=(1.03, .92, .84), str2=(1.03, .92, .84), str3=(1.03, .92, .84), glow=(1.05, .9, .75), moon=(.92, .97, 1.1), fill=(.97, .93, 1.1))
G = plates(TINT); Z = rd('z'); M = {k: mask(k) for k in ('glass', 'flame', 'label', 'vu')}
SF = [sig(.25, 6, 26, 10 + i, .28) for i in range(3)]; SA = sig(.08, .7, 10, 20, .3); SC = [sig(.5, 5, 14, 30 + i, .3) for i in range(8)]; SV = [sig(.35, 3.2, 16, 40 + i, .25) for i in range(2)]; SM = sig(.05, .3, 8, 44, .2)
# ---- flames: a small pixel picture, like a flip book, 15 pictures a second
FW, FH = 108, 75; fy, fx = np.mgrid[0:FH, 0:FW].astype(np.float32); fyy = (FH - 1 - fy) / FH; PAL = np.array([[0, 0, 0], [.35, .03, .0], [.8, .1, .01], [1.25, .26, .02], [1.7, .5, .05], [2.1, .85, .14], [2.4, 1.3, .36], [2.6, 1.8, .8]], np.float32)
def flames(t):
    ht = .94 + .15 * SA(t); v = np.zeros((FH, FW), np.float32); sc = whole(.95) * 64 * t
    for i, (c, w, h) in enumerate(((.27, .17, .8), (.5, .2, 1.05), (.73, .17, .74), (.4, .12, .9), (.62, .13, .95))):
        hh = h * ht * (1 + .30 * SF[i % 3](t)); sway = .05 * np.sin(TAU * (whole(.4 + .13 * i) * t) + fyy * 5 + i) * fyy * 2; u = (fx / FW - c - sway) / (w * (1 - .78 * np.clip(fyy / hh, 0, 1)) + .01); v = np.maximum(v, np.clip(1 - u * u, 0, 1) * np.clip(1.25 - fyy / hh, 0, 2))
    n = noise3(fx * .147, fyy * 11 - sc * .5, np.float32(whole(.12) * 32 * t)) * .62 + noise3(fx * .333 + 9, fyy * 20 - sc, np.float32(whole(.2) * 32 * t) + 5) * .38
    q = np.clip(v * 1.08 - (n - .22) * (.95 + 1.3 * fyy), 0, 1); q *= np.clip(fyy * 5 + .45, 0, 1); ix = np.clip((q * 8.4).astype(int), 0, 7); return PAL[ix], np.clip(ix / 3, 0, 1).astype(np.float32)
SPK = [(rng.random(), rng.uniform(.2, .8), rng.uniform(.8, 1.6), rng.uniform(-.25, .25), rng.integers(1, 9)) for _ in range(int(LOOP / 2.2))]
# ---- snow outside
NS = 1500; x0, x1, y0_, y1_, z0, z1 = -9, 9, 4.75, 17, -2.6, 4.6; sx, sz = rng.random(NS), rng.random(NS); sy = y0_ + (y1_ - y0_) * rng.random(NS) ** .8; sv = np.round(rng.uniform(.5, .95, NS) * LOOP / (z1 - z0)); sd = np.round(rng.uniform(.05, .3, NS) * LOOP / (x1 - x0)); sa = rng.uniform(.04, .16, NS); sk = np.round(rng.uniform(.12, .4, NS) * LOOP); sp = rng.uniform(0, TAU, NS); sr = rng.uniform(.010, .021, NS)
ys, xs = np.where(M['glass'] > .02); gx0, gx1, gy0, gy1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; gm = M['glass'][gy0:gy1, gx0:gx1]
def snow(t):
    x = x0 + (x1 - x0) * ((sx + sd * t) % 1) + sa * np.sin(TAU * sk * t + sp); z = z0 + (z1 - z0) * ((sz - sv * t) % 1); u, v, d = proj(np.c_[x, sy, z]); c = np.zeros((gy1 - gy0, gx1 - gx0), np.float32); ok = (u > gx0 + 7) & (u < gx1 - 7) & (v > gy0 + 7) & (v < gy1 - 7)
    for a, b, e, r in zip(u[ok], v[ok], d[ok], sr[ok]):
        if Z[int(b), int(a)] > e:      # a soft round flake, placed between pixels so it glides
            X, Y = a - gx0, b - gy0; i, j = int(X), int(Y); q = max(.75, r * FOC / e); k = int(q * 1.6) + 1; p = np.arange(-k, k + 1, dtype=np.float32); d2 = (p[None] + i + .5 - X) ** 2 + (p[:, None] + j + .5 - Y) ** 2; w = np.exp(-d2 / (q * q * .8)) * min(1., .45 + 4.5 / e) * min(1, r * FOC / e / .75); y0, x0_ = max(0, j - k), max(0, i - k); o = c[y0:j + k + 1, x0_:i + k + 1]; o += w[y0 - j + k:y0 - j + k + o.shape[0], x0_ - i + k:x0_ - i + k + o.shape[1]]
    return np.minimum(c, 1) * gm
sky = (Z > 280) & (M['glass'] > .5); yy, xx = np.where(sky); pick = rng.choice(len(yy), min(110, len(yy)), replace=False) if len(yy) else []; STAR = [(yy[i], xx[i], rng.uniform(.25, 1) ** 2, whole(rng.uniform(.06, .3)), rng.uniform(0, TAU)) for i in pick]; skyh = (yy.min(), yy.max()) if len(yy) else (0, 1)
CA = [(x, y, FOC / d) for x, y, d in J['px']['fox' if 'fox' in J['px'] else 'cat']]; cs = CA[0][2] * .33; cx0, cx1, cy0, cy1 = [int(v) for v in (CA[0][0] - cs * 1.25, CA[0][0] + cs * 1.25, CA[0][1] - cs * 1.15, CA[0][1] + cs * .6)]; cy1 = min(cy1, H); CY, CX = np.mgrid[cy0:cy1, cx0:cx1].astype(np.float32); cu = (CX - CA[0][0]) / cs; cv = (CA[0][1] - CY) / cs; CW = np.clip(1 - cu ** 2, 0, 1) ** 1.5 * np.clip(cv + .25, 0, 1.2) * np.clip((1.1 - cv) * 3, 0, 1); BR = whole(1 / 4.1)
def breathe(L, t):
    """The fox breathes: its body rises and sinks by about two pixels."""
    b = (.5 - .5 * math.cos(TAU * BR * t + .9 * math.sin(TAU * BR * t))) * .06 * cs; L[cy0:cy1, cx0:cx1] = cv2.remap(L[cy0:cy1, cx0:cx1].copy(), CX - cx0 + .25 * b * CW * -cu, CY - cy0 + b * CW, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
LT = (cv2.resize(art.label(), (384, 384), interpolation=cv2.INTER_NEAREST) ** 2.2).astype(np.float32); REV = whole(33.333 / 60); STR = [(whole(1 / 6.5), 0), (whole(1 / 8.2), 2), (whole(1 / 7.3), 4)]
def frame(i):
    t = (i % N) / N; tf = (i // 2 * 2 % N) / N; fl = [1 + .30 * SF[j](t) + .18 * SA(t) for j in range(3)]; w = dict(LOOK); ca = 1 + .1 * SC[0](t)
    for j in range(3): w[f'fire{j + 1}'] *= fl[j]; k, p = STR[j]; w[f'str{j + 1}'] *= 1 + .16 * math.sin(TAU * k * t + p)
    w['candle'] *= ca; L = lit(G, w)
    breathe(L, t);
    for (y, x, b, k, p) in STAR: s = max(1, round(1.4 * K)); L[y:y + s, x:x + s] += b * (.65 + .35 * math.sin(TAU * k * t + p)) * np.float32([.75, .8, 1]) * .75 * (1 - .8 * (y - skyh[0]) / max(1, skyh[1] - skyh[0]))
    for j, (x, y, d) in enumerate(J['px']['chimneys']):
        if gx0 < x < gx1 and gy0 < y < gy1: puffs(L, x, y, d, t, 14, 3.2, .22, (.085, .085, .13), 60 + j, 19, .35, .5, M['glass'] * (Z > d * .97))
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
    return finish(L)
