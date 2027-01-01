"""Ambient music composed by this code and played with real recorded instruments (CC0, see samples.py).
Every piece has its own key, tempo, chords, melody and arrangement, so hours of music never repeat.
python3 music.py BANK OUT.wav SECONDS SEED [MOOD]   (moods: see MOODS)"""
import sys, os, json, math
import numpy as np, soundfile as sf
from scipy.signal import fftconvolve, butter, sosfilt
from multiprocessing import Pool
SR = 48000; BANK = None; IX = None; _c = {}
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x, axis=0)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x, axis=0)
def note(inst, m):
    """The nearest recording, moved to pitch m."""
    if (inst, m) not in _c:
        k = min(IX[inst], key=lambda q: abs(int(q) - m)); x = np.load(f'{BANK}/{inst}/{k}.npy', mmap_mode='r'); r = 2 ** ((m - int(k) - IX[inst][k] / 100) / 12); t = np.arange(0, len(x) - 2, r); i = t.astype(np.int64); f = (t - i)[:, None].astype(np.float32)
        x = np.asarray(x); _c[inst, m] = x[i] * (1 - f) + x[i + 1] * f
        if len(_c) > 260: _c.pop(next(iter(_c)))
    return _c[inst, m]
def put(buf, t, x, g=1., pan=0.):
    i = int(t * SR)
    if i < 0 or i >= len(buf): return
    x = x[:len(buf) - i]; a = (pan + 1) * math.pi / 4; buf[i:i + len(x)] += x * (np.array([math.cos(a), math.sin(a)], np.float32) * 1.414 * g)
def env(n, a, r):
    e = np.ones(n, np.float32); a = min(int(a * SR), n // 2); r = min(int(r * SR), n - a); e[:a] = np.sin(np.linspace(0, math.pi / 2, a)) ** 2; e[n - r:] *= np.cos(np.linspace(0, math.pi / 2, r)) ** 2; return e[:, None]
def sustain(inst, m, dur, a=1.8, r=2.4):
    """A long bowed note: the steady part of the recording, cross-faded into itself."""
    x = note(inst, m); n = int((dur + r) * SR); s0, s1 = int(.5 * SR), min(len(x) - int(.5 * SR), int(3.6 * SR)); seg = x[s0:s1]; F = min(int(.9 * SR), len(seg) // 3); w = np.sin(np.linspace(0, math.pi / 2, F))[:, None].astype(np.float32); out = np.zeros((n + len(seg), 2), np.float32); p = 0; k = 0
    while p < n: q = seg.copy() if k % 2 == 0 else seg[::-1].copy(); q[:F] *= w; q[-F:] *= w[::-1]; out[p:p + len(q)] += q; p += len(q) - F; k += 1
    return out[:n] * env(n, a, r)
def pad(ms, dur, rng, bright=900):
    """Soft analogue-style chord: detuned, dark, slowly opening and closing."""
    n = int((dur + 3.5) * SR); t = np.arange(n, dtype=np.float32) / SR; out = np.zeros((n, 2), np.float32)
    for m in ms:
        f = 440 * 2 ** ((m - 69) / 12)
        for c in range(2):
            for d in (-5, 1, 6):
                f2 = f * 2 ** ((d + rng.uniform(-1.5, 1.5)) / 1200); ph = 2 * math.pi * f2 * t + rng.uniform(0, 6.28); cut = bright / f2; s = np.zeros(n, np.float32)
                for h in range(1, 9): s += np.sin(h * ph) * (1 / h) / (1 + (h / max(cut, .6)) ** 3)
                out[:, c] += s * .035
    return out * (1 + .18 * np.sin(2 * math.pi * t * rng.uniform(.05, .11) + rng.uniform(0, 6)))[:, None] * env(n, 2.6, 3.4)
def reverb(x, sec=5.0, seed=1, dark=2600):
    r = np.random.default_rng(seed); n = int(sec * SR); t = np.arange(n) / SR; ir = r.normal(0, 1, (n, 2)) * np.exp(-6.9 * t / sec)[:, None]; b = lp(ir, dark); b2 = lp(ir, dark * .35); w = np.clip(t / sec * 1.6, 0, 1)[:, None]; ir = b * (1 - w) + b2 * w * 1.6; ir[:int(.02 * SR)] *= np.linspace(0, 1, int(.02 * SR))[:, None]; ir = hp(ir, 140); ir /= np.sqrt((ir ** 2).sum(0))
    return np.stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)], 1).astype(np.float32)
# chords: (scale degree root in semitones, intervals above it)
Q = {'maj9': (0, 7, 14, 16, 23), 'maj7': (0, 7, 11, 16), 'add9': (0, 7, 14, 16), 'min9': (0, 7, 10, 14, 15), 'min7': (0, 7, 10, 15), 'sus2': (0, 7, 14, 19), '69': (0, 7, 14, 16, 21), 'min11': (0, 7, 10, 15, 17)}
PROG = [[(0, 'maj9'), (9, 'min9'), (5, 'maj9'), (7, 'sus2')], [(5, 'maj9'), (4, 'min7'), (2, 'min9'), (0, 'maj9')], [(9, 'min9'), (5, 'maj7'), (0, 'add9'), (7, 'add9')], [(0, 'add9'), (5, '69'), (9, 'min11'), (5, 'maj9')], [(2, 'min9'), (7, 'sus2'), (0, 'maj9'), (9, 'min7')], [(5, 'maj7'), (7, 'add9'), (4, 'min7'), (9, 'min9')],
        [(0, 'maj9'), (4, 'min7'), (5, 'maj9'), (5, '69')], [(9, 'min11'), (4, 'min7'), (5, 'maj9'), (0, 'maj7')], [(0, '69'), (2, 'min11'), (4, 'min7'), (5, 'maj9')], [(5, 'maj9'), (0, 'maj9'), (2, 'min9'), (9, 'min9')], [(9, 'min9'), (2, 'min9'), (7, '69'), (0, 'maj9')], [(0, 'maj7'), (7, 'sus2'), (2, 'min7'), (5, 'maj9')]]
PENT = (0, 2, 4, 7, 9); MINP = (0, 2, 3, 7, 10)
# the same kind of sequences in a minor key (degrees and chords of natural minor and dorian)
PROGM = [[(0, 'min9'), (8, 'maj7'), (3, 'maj9'), (10, 'add9')], [(0, 'min11'), (5, 'min9'), (8, 'maj9'), (10, 'sus2')], [(0, 'min9'), (10, 'add9'), (8, 'maj7'), (5, 'min9')], [(8, 'maj9'), (3, 'maj7'), (0, 'min9'), (10, 'sus2')], [(5, 'min9'), (0, 'min11'), (8, 'maj9'), (3, 'add9')], [(0, 'min9'), (5, '69'), (0, 'min11'), (10, 'maj7')],
         [(3, 'maj9'), (10, 'add9'), (0, 'min9'), (8, 'maj7')], [(0, 'min11'), (3, 'maj7'), (5, '69'), (8, 'maj9')], [(8, 'maj7'), (10, 'sus2'), (0, 'min9'), (0, 'min11')], [(5, 'min9'), (8, 'maj7'), (10, 'add9'), (0, 'min9')]]
# What makes two scenes sound different: key family, speed, beats in a bar, seconds per chord, who plays, how much is played, how bright, how loud each layer.
# lead/keys: played in turn, piece by piece. density: share of the quiet notes that are played. lead_p: how often the melody speaks. pulse: soft low heartbeat, 0 = none.
MOODS = {
    'hearth': dict(minor=0, bpm=(54, 68), beats=4, lead=('piano', 'vibes', 'piano', 'epiano', 'piano', 'harp'), keys=('epiano', 'piano', 'vibes', 'piano', 'harp', 'epiano'), density=.72, lead_p=.85, bright=(600, 1050), cut=1., vol={}, pulse=0),
    'night_train': dict(minor=1, bpm=(74, 84), beats=4, lead=('epiano', 'vibes', 'epiano', 'vibes'), keys=('piano', 'epiano', 'harp', 'epiano'), density=.50, lead_p=.60, bright=(420, 760), cut=.80, vol=dict(str=.75, bass=1.25, keys=.9, bell=.7), pulse=.10, figure=(0, 3, 6, 10, 13)),
    'snowfall': dict(minor=0, bpm=(66, 78), beats=3, lead=('harp', 'glass', 'vibes'), keys=('vibes', 'harp', 'piano'), density=.60, lead_p=.70, bright=(700, 1200), cut=1.25, vol=dict(bass=.6, str=.7, bell=1.5), pulse=0),
    'deep_night': dict(minor=1, bpm=(46, 52), beats=4, lead=('bowed', 'glass', 'vibes'), keys=('piano', 'epiano'), density=.16, lead_p=.35, bright=(320, 560), cut=.62, vol=dict(pad=1.35, str=1.1, keys=.7), pulse=0),
    'morning': dict(minor=0, bpm=(84, 96), beats=4, lead=('piano', 'harp', 'piano'), keys=('harp', 'vibes', 'epiano'), density=.66, lead_p=.9, bright=(900, 1500), cut=1.4, vol=dict(pad=.65, bass=.8, str=.8), pulse=0, figure=(0, 2, 4, 6, 8, 11, 14)),
    'harbour': dict(minor=1, bpm=(60, 70), beats=3, lead=('piano', 'bowed', 'piano'), keys=('harp', 'piano', 'vibes'), density=.55, lead_p=.75, bright=(520, 900), cut=.95, vol=dict(str=1.3, pad=.8), pulse=0),
}
def voice(root, q, prev, lo=52, hi=74):
    """Close voicing in the middle register that moves as little as possible from the last chord."""
    pcs = [(root + i) % 12 for i in Q[q][1:]]; out = []
    for i, pc in enumerate(pcs): c = [m for m in range(lo, hi + 1) if m % 12 == pc]; t = prev[min(i, len(prev) - 1)] if prev else 57 + i * 4; out.append(min(c, key=lambda m: abs(m - t) + (8 if m in out else 0) + 7 * any(abs(m - o) == 1 for o in out)))
    return sorted(set(out))
def piece(a):
    bank, seed, idx, length, key, p1, p2, mood = a; global BANK, IX; D = MOODS[mood]; PG = PROGM if D['minor'] else PROG; PN = MINP if D['minor'] else PENT
    if IX is None: BANK = bank; IX = json.load(open(f'{bank}/index.json'))
    rng = np.random.default_rng(seed * 1000 + idx); P, P2 = PG[p1], PG[p2]; bpm = rng.uniform(*D['bpm']); beat = 60 / bpm; bar = D['beats'] * beat; cb = 2 if idx % 3 else 1.5; cb = cb * (2 if bar * cb < 5.2 else 1); cd = bar * cb   # one chord every 6 to 9 seconds
    N = int(length * SR); L = {k: np.zeros((N, 2), np.float32) for k in ('pad', 'str', 'keys', 'lead', 'bell', 'bass')}; lead = D['lead'][idx % len(D['lead'])]; keys = D['keys'][idx % len(D['keys'])]; n = int((length - 9) / cd)
    # arrangement over the piece: when each layer plays (0..1 of the piece)
    on = {'pad': (0, 1), 'bass': (.1, .95), 'keys': (rng.uniform(.05, .12), .9), 'str': (rng.uniform(.28, .4), rng.uniform(.72, .85)), 'lead': (rng.uniform(.14, .22), rng.uniform(.8, .9)), 'bell': (rng.uniform(.45, .55), .95)}; rest = rng.uniform(.5, .6); live = lambda k, t: on[k][0] <= t / length <= on[k][1]
    mot = [(0., int(rng.integers(0, 5)))]
    for _ in range(int(rng.integers(2, 5))): mot.append((mot[-1][0] + float(rng.choice([.5, 1, 1, 1.5, 2])), int(np.clip(mot[-1][1] + rng.choice([-2, -1, -1, 1, 1, 2]), -2, 7))))
    arp = [list(rng.permutation(5)) for _ in range(3)]; prev = None; last = None
    for c in range(n):
        T = c * cd + .2; pr = P2 if (c // 8) % 3 == 2 else P; r, q = pr[c % 4]; root = key + r; v = voice(root, q, prev); prev = v; hold = min(cd, length - T - 6); b = 33 + (root - 33) % 12
        put(L['pad'], T, pad(v, hold, rng, rng.uniform(*D['bright']) * (1.25 if .3 < T / length < .8 else 1)), .55)
        if live('bass', T): t = np.arange(int((hold + 1.5) * SR)) / SR; f = 440 * 2 ** ((b - 69) / 12); s = (np.sin(2 * math.pi * f * t) + .28 * np.sin(4 * math.pi * f * t) + .08 * np.sin(6 * math.pi * f * t)).astype(np.float32); put(L['bass'], T, np.repeat(s[:, None], 2, 1) * env(len(s), .5, 1.8), .07)
        if live('str', T):
            put(L['str'], T, sustain('cellos', b + 12, hold), .36, -.25); put(L['str'], T, sustain('violas', v[0] if v[0] > 50 else v[0] + 12, hold), .23, .1)
            if len(v) > 2: put(L['str'], T, sustain('violins', v[-1], hold, 2.6), .15, .3)
        if live('keys', T):
            tones = [b + 12] + v; quiet = abs(T / length - rest) < .05
            # either a flowing line on the beats, or a fixed figure of short and long steps (figure: sixteenths of a bar)
            steps = [0.] if quiet else [float(k) for k in range(int(cb * D['beats']))] if 'figure' not in D else [b_ * D['beats'] + f_ / 4 for b_ in range(int(cb)) for f_ in D['figure'] if f_ / 4 < D['beats']]
            for k, st in enumerate(steps):
                if k and rng.random() > D['density']: continue
                m = tones[arp[c % 3][k % 5] % len(tones)] if k else tones[0]; vel = (.52 if k == 0 else .3) * rng.uniform(.75, 1.1); put(L['keys'], T + st * beat + rng.normal(0, .014), note(keys, m) , vel, rng.uniform(-.35, .1))
        if live('lead', T) and c % 2 == 0 and rng.random() < D['lead_p'] and not abs(T / length - rest) < .05:
            sh = int(rng.integers(-1, 2)) if c % 4 else 0; ct = {m % 12 for m in v}
            for j, (bt, d) in enumerate(mot):
                if j and rng.random() < .14: continue
                d += sh; m = key + 24 + 12 * (d // 5) + PN[d % 5]
                while m > 81: m -= 12
                while m < 62: m += 12
                if j in (0, len(mot) - 1) and m % 12 not in ct: m = min((z for z in range(m - 4, m + 5) if z % 12 in ct), key=lambda z: abs(z - m))
                put(L['lead'], T + (.5 if c % 4 else 1) * beat + bt * beat + rng.normal(0, .018), note(lead, m), .46 * rng.uniform(.75, 1.08) * (.85 if j else 1), .15 + .12 * math.sin(j + c))
        if D['pulse'] and live('bass', T):      # a soft heartbeat far below, like wheels over the joints of the rails: two touches, then a rest
            for q in range(int(cb * D['beats'] / 2)):
                for o, g in ((0, 1), (.38, .62)):
                    t = np.arange(int(.5 * SR)) / SR; f = 440 * 2 ** ((b - 69) / 12); s = (np.sin(2 * math.pi * f * t + 1.2 * np.exp(-t * 30)) * np.exp(-t * 9) * np.clip(t / .012, 0, 1)).astype(np.float32); put(L['bass'], T + (2 * q + o) * beat, np.repeat(s[:, None], 2, 1), D['pulse'] * g)
        if live('bell', T) and rng.random() < .42: m = int(rng.choice(v)) + 12; put(L['bell'], T + rng.uniform(0, cd * .6), note('bowed' if rng.random() < .6 else 'glass', m if m < 84 else m - 12), .2, rng.uniform(-.6, .6))
    # felt-like tone, width, space
    cu = D['cut']; L['keys'] = lp(L['keys'], 2300 * cu); L['lead'] = lp(L['lead'], 3000 * cu); L['str'] = lp(hp(L['str'], 90), 2400 * cu); L['bell'] = lp(L['bell'], 3600 * cu)
    for k, v_ in D['vol'].items(): L[k] *= v_
    L['pad'] = hp(L['pad'], 110)
    t = np.arange(N, dtype=np.float32) / SR; sm = lambda z: (lambda c: c * c * (3 - 2 * c))(np.clip(z, 0, 1))
    for k, rp in (('bass', 22), ('str', 34), ('bell', 15)): a_, b_ = on[k][0] * length, on[k][1] * length; L[k] *= (sm((t - a_ + 2) / rp) * sm((b_ + 6 - t) / rp))[:, None]      # layers grow and leave slowly, never switch on
    dry = sum(L.values()); wet = reverb(L['pad'] * .35 + L['str'] * .6 + L['keys'] * .55 + L['lead'] * .8 + L['bell'] * 1.1, 5.5, 5); x = dry * .8 + wet * .62
    t = np.arange(N) / SR; w = t * SR + 14 * np.sin(2 * math.pi * .21 * t) + 5 * np.sin(2 * math.pi * .83 * t + 1); i = np.clip(w.astype(np.int64), 0, N - 2); f = (w - i)[:, None].clip(0, 1).astype(np.float32); x = x[i] * (1 - f) + x[i + 1] * f      # a little tape drift
    x = lp(hp(x, 32), 9000); x = x * (.09 / (np.sqrt((x[int(.2 * N):int(.8 * N)] ** 2).mean()) + 1e-9)); h = SR * 2; q = np.sqrt(np.convolve((x[:N // h * h].reshape(-1, h * 2) ** 2).mean(1), np.ones(7) / 7, 'same') + 1e-9); q[:3] = q[3]; q[-4:] = q[-4]; g = np.interp(np.arange(N), np.arange(len(q)) * h + h / 2, np.clip((.085 / q) ** .6, .6, 2.2)).astype(np.float32); x *= g[:, None]      # slow hand on the volume
    x = np.tanh(x * 1.15) / 1.15; return (x * env(N, 8, 13)).astype(np.float32)
class chooser:
    """Two chord sequences for each piece; one is never heard twice in the same key while an unused one is left."""
    def __init__(s, rng, n=len(PROG)): s.N = n; s.rng = rng; s.used = {}; s.n = 0
    def pick(s, key, avoid=()):
        o = [p for p in s.rng.permutation(s.N) if p not in avoid]; p = int(min(o, key=lambda p: s.used.get((key % 12, int(p)), 0))); s.n += 1; s.used[key % 12, p] = s.n; return p
    def key(s, key):       # a related key, the least used one first
        k = [48 + (key - 48 + int(d)) % 12 for d in s.rng.permutation([5, 7, -3, 3, 2])]; return min(k, key=lambda q: sum(u[0] == q % 12 for u in s.used))
def render(bank, out, seconds, seed, mood='hearth', procs=4):
    rng = np.random.default_rng(seed); jobs = []; t = 0; X = 13.; key = int(rng.integers(48, 60)); i = 0; starts = []; ch = chooser(rng, len(PROGM if MOODS[mood]['minor'] else PROG)); before = ()
    while t < seconds:
        L = float(rng.uniform(230, 330)); L = seconds - t if seconds - t < L + 130 and seconds - t <= 420 else L; p1 = ch.pick(key, before); p2 = ch.pick(key, (p1,)); before = (p1, p2); jobs.append((bank, seed, i, L, key, p1, p2, mood)); starts.append(round(t, 2)); t += L - X; key = ch.key(key); i += 1
        if L + starts[-1] >= seconds - .01: break
    with Pool(procs) as p, sf.SoundFile(out, 'w', SR, 2, 'PCM_24') as f:
        tail = np.zeros((0, 2), np.float32)
        for j, x in zip(jobs, p.imap(piece, jobs)):
            if len(tail): x = x.copy(); x[:len(tail)] += tail
            k = len(x) - int(X * SR) if j is not jobs[-1] else len(x); f.write(x[:k]); tail = x[k:]; print('piece', j[2], 'key', j[4], round(j[3], 1), 's', flush=True)
    return [{'start': s, 'key': j[4], 'len': round(j[3], 1)} for s, j in zip(starts, jobs)]
if __name__ == '__main__':
    r = render(sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4]), *sys.argv[5:6]); json.dump(r, open(sys.argv[2] + '.json', 'w'))
