#!/usr/bin/env python3
"""BloxTown event-driven sound (TEST, isolated; production keeps engine/audio.py). Takes the events a story's scene.js emits at the same
time values that move the picture, and builds: recorded and code-made effects with variations, a background sound per
place, an echo inside the tunnel, the owner's melody loop and the narration on top.

    python3 bloxtown-engine/engine/sound.py <work dir> <voice.wav> <out.wav>
    python3 bloxtown-engine/engine/sound.py --selftest

Levels are dB against the speaking voice. The voice stays the loudest thing: long sounds, backgrounds and the melody go
down while it speaks. Writes <work>/sound_report.json (event list, sync error measured in the finished effects track,
levels) and stops with an error when a check fails.
"""
import json, sys, wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from audio import SR, load, song, win_db, BED_DB, DUCK_DB  # production loader, melody loop and levels, unchanged

SYNC_MAX = .034      # s, one video frame: a hit may not sound further than this from its picture
VOICE_OVER_ALL = 10  # dB, same limit as precheck.py
VOICE_OVER_SONG = 12
FX_TOP = -5.0        # an effect's loudest 0.1 s, against the voice


def band(x, lo=None, hi=None, order=2):
    if lo: x = sosfilt(butter(order, lo, 'high', fs=SR, output='sos'), x)
    if hi: x = sosfilt(butter(order, hi, 'low', fs=SR, output='sos'), x)
    return x


T = lambda d: np.arange(int(d * SR)) / SR
osc = lambda f: np.sin(2 * np.pi * np.cumsum(f) / SR)                          # sine that follows a frequency curve
env = lambda t, a, d: np.minimum(1, t / a) * np.exp(-np.maximum(0, t - a) / d)  # fast rise, exponential fall


class Kit:
    """All sounds. Each method returns mono samples whose audible start is sample 0. r is seeded per event, so a rerun is identical."""
    def __init__(self): self.files = {}; self.turn = {}

    def rec(self, name, r, rate=None):
        """Next recorded variation (never the same file twice in a row), pitch moved up to 5 %, silence before the hit removed."""
        fs = sorted((HERE / 'cinema-sfx').glob(f'{name}_*.flac')) or [HERE / 'cinema-sfx' / f'{name}.ogg']
        k = self.turn[name] = self.turn.get(name, -1) + 1; f = fs[k % len(fs)]
        if f not in self.files:
            x = load(f)[:, 0]; on = np.argmax(np.abs(x) > .12 * np.abs(x).max()); self.files[f] = x[max(0, on - 24):] / (np.abs(x).max() + 1e-9)
        x = self.files[f]; q = (rate or 1) * r.uniform(.95, 1.05)
        return np.interp(np.arange(0, len(x) - 1, q), np.arange(len(x)), x)

    def plain(self, f, r):
        """One of production's recorded effects (engine/../sfx), silence before the hit removed, pitch moved a little."""
        if f not in self.files:
            x = load(f)[:, 0]; on = np.argmax(np.abs(x) > .12 * np.abs(x).max()); self.files[f] = x[max(0, on - 24):] / (np.abs(x).max() + 1e-9)
        x = self.files[f]; q = r.uniform(.96, 1.04)
        return np.interp(np.arange(0, len(x) - 1, q), np.arange(len(x)), x)
    def bed(self, name, d, r):
        x = load(HERE / 'cinema-sfx' / f'{name}.ogg')[:, 0]; x = x / (np.sqrt(np.mean(x ** 2)) + 1e-9); n = int(d * SR); f = int(.5 * SR); out = x
        while len(out) < n + f: k = np.linspace(0, 1, f); out = np.concatenate([out[:-f], out[-f:] * np.sqrt(1 - k) + x[:f] * np.sqrt(k), x[f:]])
        return out[:n].copy()

    noise = staticmethod(lambda d, r: r.standard_normal(int(d * SR)))
    # -- bodies and objects
    def step_stone(s, d, r): return s.rec('step_stone', r)
    def step_wood(s, d, r): return s.rec('step_wood', r)
    def soft_step(s, d, r): return s.rec('soft', r, 1.6)
    def latch(s, d, r): return s.rec('latch', r)
    def pop(s, d, r): return mixd([(s.rec('soft', r, 1.35), 1), (s.rec('cloth', r, 1.2), .35)])
    def hat_slip(s, d, r): return mixd([(s.rec('soft', r, 1.1), 1), (s.rec('cloth', r, .9), .4)])
    def ribbon(s, d, r): return mixd([(s.rec('cloth', r, 1.5), 1), (s.rec('whoosh', r, 1.3), .7)])
    def flag(s, d, r): return mixd([(s.rec('cloth', r, .85), 1), (s.rec('whoosh', r, .9), .6)])
    def munch(s, d, r): return mixd([(s.rec('crunch', r, 1.5), 1), (s.rec('crunch', r, 1.7), .35, .13)])
    def door_open(s, d, r): return mixd([(s.rec('latch', r, .9), 1), (s.rec('door_open', r), .55)])
    def hammer(s, d, r): t = T(.35); f = 2350 * r.uniform(.97, 1.03); return mixd([(s.rec('metal', r, 1.15), 1), (osc(np.full(len(t), f)) * env(t, .001, .07), .22)])
    def lever(s, d, r): return mixd([(s.rec('metal_heavy', r, .85), 1), (s.rec('latch', r, .8), .8), (s.rec('creak', r, .8), .3, .05)])
    def rock_hit(s, d, r): t = T(.6); return mixd([(s.rec('soft_heavy', r, .62), 1), (osc(95 * np.exp(-t * 5) + 38) * env(t, .003, .16), .9), (band(s.noise(.6, r), 300, 2600) * env(t, .002, .11), .22)])
    def land(s, d, r): return mixd([(s.rec('metal_heavy', r, .8), .8), (s.rec('soft_heavy', r, .8), 1), (s.rec('metal', r, .9), .3, .11)])
    def low_hit(s, d, r): t = T(1); return mixd([(osc(70 * np.exp(-t * 2) + 40) * env(t, .004, .3), 1), (s.rec('soft_heavy', r, .6), .6)])
    def crash_straw(s, d, r):
        t = T(.9); o = [(s.rec('wood_heavy', r, .9), 1), (band(s.noise(.9, r), 1500, 7000) * env(t, .003, .16), .35), (s.rec('metal', r, 1.1), .35, .03)]
        return mixd(o + [(s.rec('crunch', r, 1.2), .45, .05 + .09 * i) for i in range(5)])
    # -- air
    def whoosh(s, d, r): return s.rec('whoosh', r, .85)
    def whoosh_small(s, d, r): return s.rec('whoosh', r, 1.35)
    def whoosh_long(s, d, r): t = T(1.5); return band(s.noise(1.5, r), 250, 1500) * np.sin(np.pi * np.minimum(1, t / 1.5)) ** .7 * (1 - .5 * t / 1.5)
    def wind(s, d, r): return swell(s.bed('wind', d, r), .12, .35)
    def launch(s, d, r): t = T(1.1); return mixd([(band(s.noise(1.1, r), 120, 1800) * env(t, .006, .28), .5), (s.rec('soft_heavy', r, .8), .9), (s.rec('whoosh', r, .8), .8, .04)])
    def boom_party(s, d, r): t = T(1.2); return mixd([(osc(130 * np.exp(-t * 9) + 45) * env(t, .002, .2), 1), (band(s.noise(1.2, r), 700, 6000) * env(t, .002, .13), .4)] + [(band(s.noise(.05, r), 2500, 9000) * env(T(.05), .001, .01), .18, .15 + .8 * r.random()) for _ in range(16)])
    # -- machines
    def _engine(s, f, r, rough=.5): ph = np.cumsum(f * (1 + .02 * band(r.standard_normal(len(f)), None, 30) * 20)) / SR; saw = 2 * (ph % 1) - 1; put = (np.sin(2 * np.pi * ph / 2) > .2) * 1.; return band(saw * (.6 + .4 * put) + rough * band(r.standard_normal(len(f)), 200, 1500) * put, 50, 1300)
    def _rocket(s, d, r): return band(s.noise(d, r), 60, 900) + .45 * band(s.noise(d, r), 900, 4200)
    def rocket_start(s, d, r): t = T(d); return s._rocket(d, r) * np.minimum(1, t / .015) * (.75 + .5 * np.exp(-t * 3)) * np.exp(-np.maximum(0, t - .55) * 2.1)
    def rocket_pass(s, d, r):
        t = T(d); k = t / d; near = 1 / (1 + ((k - .4) * 5) ** 2); x = s._rocket(d, r) * .7 + .5 * s._engine(np.interp(k, [0, .32, .5, 1], [150, 146, 104, 96]), r)
        return swell(x * (.25 + near), .02, .2)
    def tub_engine(s, d, r): t = T(d); pops = s._engine(46 + 9 * np.minimum(1, t / .5) + 2.5 * np.sin(t * 9), r, .8); return swell(pops, .03, .15)
    def truck_engine(s, d, r): t = T(d); return swell(s._engine(38 + 12 * t / d, r, .7), .04, .1)
    def engines_rev(s, d, r): t = T(d); rev = lambda p: 55 + 75 * np.maximum(0, np.sin(2 * np.pi * (t * 1.15 + p))) ** 2; return swell(s._engine(rev(0), r, .7) + .7 * s._engine(rev(.45) * .8, r, .7) + .25 * s._rocket(d, r), .03, .2)
    def siren(s, d, r): t = T(d); f = np.where((t * 2.2) % 1 < .5, 640., 850.); f = np.convolve(f, np.ones(960) / 960, 'same') if len(f) > 960 else f; x = osc(f) + .35 * osc(f * 2) + .2 * osc(f * 3); return swell(band(x, 400, 3500), .02, .06)
    def bike(s, d, r):
        x = np.zeros(int(d * SR)); 
        for t0 in np.arange(0, d - .06, .115): lay(x, s.rec('latch', r, 1.7)[:int(.05 * SR)] * r.uniform(.5, 1), t0)
        return x
    def skid(s, d, r): t = T(.75); f = 1150 + 180 * np.sin(t * 31) - 350 * t; return (.5 * osc(f) + .3 * osc(f * 1.51) + .5 * band(s.noise(.75, r), 900, 3000)) * np.minimum(1, t / .02) * np.minimum(1, (.75 - t) / .25)
    # -- rock, water
    def rumble(s, d, r): t = T(d); return swell(band(s.noise(d, r), 28, 170) * (1 + .4 * np.sin(t * 17) * np.sin(t * 5.3)) + .12 * band(s.noise(d, r), 200, 900), .05, .4)
    def rock_strain(s, d, r): return swell(fit(s.rec('creak', r, .7), d), .01, .1)
    def rock_slide(s, d, r):
        t = T(d); g = np.repeat(r.uniform(.45, 1, int(d * 32) + 2), SR // 32)[:len(t)]; g = np.convolve(g, np.ones(500) / 500, 'same')
        x = (band(s.noise(d, r), 60, 520) + .35 * band(s.noise(d, r), 500, 2600)) * g; end = s.rec('soft_heavy', r, .65); x = swell(x, .012, .08); return mixd([(x, 1), (end, .9, max(0, d - .05))])
    def splash(s, d, r):
        t = T(1.9); body = band(s.noise(1.9, r), 250, 5200) * (env(t, .008, .22) + .4 * env(np.maximum(0, t - .28), .1, .35) * (t > .28)); w = s.bed('pour', 1.9, r) * env(t, .3, .6)
        return mixd([(body, 1), (osc(110 * np.exp(-t * 7) + 40) * env(t, .003, .16), .9), (w, .35)])
    def water_drip(s, d, r): return swell(band(s.bed('pour', d, r), 300, 4000), .05, .5)
    # -- signals and people
    def _bell(s, f, d, dec): t = T(d); return sum(a * osc(np.full(len(t), f * k)) * np.exp(-t / (dec / k)) for k, a in ((1, 1), (2, .35), (3.01, .2), (4.2, .1))) * np.minimum(1, t / .002)
    def ding(s, d, r): return s._bell(1318, .9, .28)
    def doorbell(s, d, r): return mixd([(s._bell(784, 1.4, .4), 1), (s._bell(622, 1.4, .5), .95, .42)])
    def sparkle(s, d, r): return mixd([(s._bell(f, .6, .16), .7 + .3 * (i == 0), i * .055) for i, f in enumerate((1568, 1976, 2349, 3136))])
    def duck(s, d, r): t = T(.2); q = lambda: (osc(900 + 500 * np.sin(np.pi * t / .2)) + .5 * osc(1800 + 1000 * np.sin(np.pi * t / .2))) * np.sin(np.pi * t / .2) ** .4; return mixd([(q(), 1), (q(), .7, .2)])
    def owl(s, d, r): h = lambda x: osc(np.full(int(x * SR), 392.) + 12 * np.sin(T(x) * 6)) * np.sin(np.pi * T(x) / x); return mixd([(h(.16), .8), (h(.38), 1, .26)])
    def crowd_cheer(s, d, r): t = T(d); x = s.bed('crowd', d, r); y = np.interp(np.arange(0, len(x)) * 1.0, np.arange(len(x)), np.roll(x, SR * 3)); return swell(band(x + .8 * y, 250, 6000), .05, .6) * (1 + .5 * np.exp(-t * 2))
    def crowd_murmur(s, d, r): return swell(band(s.bed('crowd', d, r), 150, 1800), .15, .5)


PLAIN = {k: HERE.parent / 'sfx' / v['file'] for k, v in json.loads((HERE.parent / 'sfx' / 'sfx.json').read_text()).items()}
BEDS = dict(crowd_bed=lambda k, d, r: band(k.bed('crowd', d, r), 200, 2500), country=lambda k, d, r: k.bed('countryside', d, r), water=lambda k, d, r: band(k.noise(d, r), 200, 1400) * (1 + .6 * np.sin(T(d) * 1.9)) ,
            room=lambda k, d, r: k.bed('room_tone', d, r), forest_air=lambda k, d, r: k.bed('countryside', d, r) + .5 * band(k.bed('wind', d, r), None, 700), wind=lambda k, d, r: k.bed('wind', d, r), cave=lambda k, d, r: band(k.bed('wind', d, r), None, 260))
LONG = {'wind', 'rocket_start', 'rocket_pass', 'tub_engine', 'truck_engine', 'engines_rev', 'siren', 'bike', 'rumble', 'rock_strain', 'rock_slide', 'water_drip', 'crowd_cheer', 'crowd_murmur', 'whoosh_long'}


def lay(out, x, t0):
    i = int(round(t0 * SR)); x = x[:max(0, len(out) - i)]; out[i:i + len(x)] += x


def mixd(parts):
    """[(samples, gain, delay s)] each brought to the same peak first, then added."""
    n = max(int((p[2] if len(p) > 2 else 0) * SR) + len(p[0]) for p in parts); out = np.zeros(n + 1)
    for x, g, *d in parts: lay(out, x / (np.abs(x).max() + 1e-9) * g, d[0] if d else 0)
    return out


def swell(x, a, b): n = len(x); a, b = max(1, min(n // 2, int(a * SR))), max(1, min(n // 2, int(b * SR))); x = x.copy(); x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b); return x
def fit(x, d): n = int(d * SR); return x[:n] if len(x) >= n else np.pad(x, (0, n - len(x)))


def loud(x): w = min(len(x), int(.1 * SR)); c = np.cumsum(np.concatenate([[0], x ** 2])); return np.sqrt(np.max((c[w:] - c[:-w]) / w))


def onset(x, start):
    """Time where the energy of one placed sound jumps most (2 ms steps, first 0.2 s): what an ear takes as the hit.
    Each sound is measured on its own signal, at the sample where the mix puts it, so neighbours cannot confuse it."""
    h = int(.002 * SR); pre = int(.05 * SR); y = np.concatenate([np.zeros(pre), x[:int(.2 * SR)]]); n = len(y) // h
    e = np.sqrt((y[:n * h].reshape(n, h) ** 2).mean(1)); k = 4
    rise = np.array([e[i:i + k].mean() - e[max(0, i - k):i].mean() for i in range(k, n - k)])
    return start + ((int(np.argmax(rise)) + k) * h - pre) / SR


def build(ev, voice, mus):
    n = len(voice); dur = n / SR; kit = Kit()
    w = int(.02 * SR); e = win_db(voice[:, None], w); talk = np.convolve((e > e.max() - 40).astype(float), np.ones(15), 'same') > 0
    tm = np.repeat(talk, w); tm = np.pad(tm, (0, n - len(tm))); v_rms = np.sqrt(np.mean(voice[tm] ** 2)); v_peak = np.abs(voice).max()
    ramp = np.convolve(talk.astype(float), np.ones(5) / 5, 'same'); talkg = np.interp(np.arange(n), np.arange(len(ramp)) * w + w / 2, ramp)
    duck = lambda db: 10 ** (-db * talkg / 20)
    hits, longs, cave, rows = np.zeros(n), np.zeros(n), np.zeros(n), []; shots = ev['shots'] + [dict(t=dur, set='')]
    echoes = {c['set'] for c in ev['cues'] if c['name'] == 'echo'} | {'tunnel'}
    where = lambda t: next(s['set'] for s, q in zip(shots, shots[1:]) if t < q['t'])
    for i, c in enumerate(c for c in ev['cues'] if c['name'] not in ('bed', 'echo')):
        fn = getattr(kit, c['name'], None)
        if not fn and c['name'] in PLAIN:
            fn = lambda d, r, f=PLAIN[c['name']]: kit.plain(f, r)
        if not fn or c['name'] in ('rec', 'bed', 'noise'): raise SystemExit(f"unknown sound {c['name']!r}")
        r = np.random.default_rng(1000 + i); d = min(float(c.get('dur') or 1), dur - c['t']); x = fn(d, r)
        k = int(.02 * SR); x = np.append(x[:-k], x[-k:] * np.linspace(1, 0, k)) if len(x) > 2 * k else x
        db = min(float(c.get('db', -10)) + r.uniform(-.8, .8), FX_TOP); g = min(v_rms * 10 ** (db / 20) / (loud(x) + 1e-9), .8 * v_peak / (np.abs(x).max() + 1e-9))
        at = c['t']
        if c['name'] not in LONG:
            late = onset(x[:int(.2 * SR)] * g, 0.0)
            if abs(late) > SYNC_MAX * .6: at = max(0.0, c['t'] - late)
        lay(longs if c['name'] in LONG else hits, x * g, at)
        if where(c['t'] + .001) in echoes: lay(cave, x * g, at)
        rows.append(dict(t=round(c['t'], 3), name=c['name'], on=c.get('on', ''), db=round(20 * np.log10(loud(x * g) / v_rms), 1), solo=(round(at * SR) / SR, x[:int(.2 * SR)] * g)))
    longs *= duck(4)
    rr = np.random.default_rng(7); t = T(.9); wet = fftconvolve(cave, rr.standard_normal(len(t)) * np.exp(-t / .22) * (t > .012))[:n]
    if np.abs(cave).max() > 0: wet *= .3 * np.sqrt(np.mean(cave ** 2)) / (np.sqrt(np.mean(wet ** 2)) + 1e-9)
    beds = np.zeros((n, 2)); fade = .12; bl = {b['set']: b for b in ev['cues'] if b['name'] == 'bed'}; used = []; runs = []
    for s, q in zip(shots, shots[1:]):   # neighbouring shots in one place share one unbroken background
        if runs and runs[-1][0] == s['set']: runs[-1][2] = q['t']
        else: runs.append([s['set'], s['t'], q['t']])
    for i, (st, a, b) in enumerate(runs):
        if st not in bl: continue
        a, b = max(0, a - fade / 2), min(dur, b + fade / 2)
        for ch in (0, 1):   # two different stretches left and right = width without touching the voice in the middle
            r = np.random.default_rng(50 + 2 * i + ch); x = np.roll(BEDS[bl[st]['bed']](kit, b - a, r), ch * int(.37 * (b - a) * SR)); x = x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * v_rms * 10 ** (bl[st]['db'] / 20); y = beds[:, ch]; lay(y, swell(x, fade, fade), a)
        used.append(dict(set=st, bed=bl[st]['bed'], from_s=round(a, 2), to_s=round(b, 2)))
    beds *= duck(4)[:, None]; m = mus * (v_rms * 10 ** (BED_DB / 20) / (np.sqrt(np.mean(mus ** 2)) + 1e-9)) * duck(DUCK_DB)[:, None]
    h = loud_env(hits); m = m * (1 - .35 * h / max(v_rms, 1e-9)).clip(.6, 1)[:, None]   # the melody also gives way to a big hit
    fx = hits + longs + wet; return dict(voice=voice, song=m, fx=fx, hits=hits, beds=beds, rows=rows, used=used, v_rms=v_rms, tm=tm)


def loud_env(x): k = int(.05 * SR); return np.sqrt(np.convolve(x ** 2, np.ones(k) / k, 'same').clip(0))


def check(s):
    bad = []; err = []
    for r in s['rows']:
        if r['name'] in LONG: continue   # long sounds fade in with the movement: no single hit to measure
        r['sync_ms'] = round((onset(r['solo'][1], r['solo'][0]) - r['t']) * 1000, 1); err.append(abs(r['sync_ms']))
        if err[-1] > SYNC_MAX * 1000: bad.append(f"{r['name']} at {r['t']} s sounds {r['sync_ms']} ms off its picture")
    W = int(.4 * SR); v = win_db(s['voice'][:, None], W); sp = v > v.max() - 30; rest = s['song'] + s['beds'] + s['fx'][:, None]
    mar = lambda x: (v - win_db(x, W))[sp]; allm, songm = mar(rest), mar(s['song'])
    if np.median(allm) < VOICE_OVER_ALL: bad.append(f'voice only {np.median(allm):.1f} dB over everything else')
    if np.median(songm) < VOICE_OVER_SONG: bad.append(f'voice only {np.median(songm):.1f} dB over the song')
    # only windows with words in them: the breath between two sentences is not a covered voice
    worst = float(np.percentile(allm[v[sp] > np.median(v[sp]) - 10], 5)); at =  np.flatnonzero(sp)[np.argsort(allm)[:12]]
    s['tight'] = [dict(t=round(i * .4, 1), over_db=round(float(v[i] - win_db(rest, W)[i]), 1), voice_db=round(float(v[i] - np.median(v[sp])), 1)) for i in at]
    if worst < 3: bad.append(f'under the loudest effects the voice is only {worst:.1f} dB over the rest')
    return bad, dict(events=len(s['rows']), different_sounds=len({r['name'] for r in s['rows']}), backgrounds=len(s['used']), sync_checked=len(err), sync_median_ms=round(float(np.median(err)), 1), sync_max_ms=round(float(max(err)), 1),
                     voice_over_all_median_db=round(float(np.median(allm)), 1), voice_over_all_p5_db=round(worst, 1), voice_over_song_db=round(float(np.median(songm)), 1))


def selftest():
    r = np.random.default_rng(1); n = 6 * SR; t = np.arange(n) / SR; voice = np.sin(2 * np.pi * 180 * t) * .3 * (np.sin(t * 9) > -.6); mus = np.tile((np.sin(2 * np.pi * 440 * t) * .2)[:, None], (1, 2))
    ev = dict(dur=6, cues=[dict(t=.5 + i * .5, name=k, db=-8) for i, k in enumerate(['hammer', 'rock_hit', 'lever', 'land', 'splash', 'doorbell', 'step_stone', 'pop', 'ribbon'])], shots=[dict(t=0, set='a'), dict(t=3, set='tunnel')])
    ev['cues'] += [dict(t=0, name='bed', set='a', bed='country', db=-24), dict(t=0, name='bed', set='tunnel', bed='cave', db=-22)]
    s = build(ev, voice, mus); bad, rep = check(s); assert not bad, bad; assert rep['sync_checked'] == 9, rep
    s['rows'][0]['t'] -= .06; assert any('hammer' in b for b in check(s)[0]), 'a 60 ms late sound must be caught'
    ev['cues'] += [dict(t=.1 + .2 * i, name='siren', dur=2, db=0) for i in range(20)]; assert any('voice only' in b for b in check(build(ev, voice, mus))[0]), 'a covered voice must be caught'
    k = Kit(); a, b = k.rec('step_stone', np.random.default_rng(1)), k.rec('step_stone', np.random.default_rng(1)); assert len(a) != len(b) or not np.allclose(a, b), 'two steps in a row must differ'
    for m in LONG | {'crash_straw', 'boom_party', 'whoosh', 'whoosh_small', 'launch', 'skid', 'duck', 'owl', 'sparkle', 'ding', 'munch', 'flag', 'door_open', 'hat_slip', 'low_hit', 'step_wood'}: x = getattr(k, m)(1.2, r); assert np.isfinite(x).all() and np.abs(x).max() > 0, m
    print('selftest ok', rep)


def main():
    if sys.argv[1:] == ['--selftest']: return selftest()
    work, voice_p, out_p = Path(sys.argv[1]), sys.argv[2], sys.argv[3]; ev = json.loads((work / 'events.json').read_text()); dur = float(ev['dur']); n = int(dur * SR)
    voice = load(voice_p)[:n, 0].astype(float); voice = np.pad(voice, (0, n - len(voice)))
    if np.abs(voice).max() < 1e-3: raise SystemExit(f'the narration {voice_p} is silent')
    mus, cfg = song(dur); s = build(ev, voice, mus[:n]); bad, rep = check(s)
    mix = s['voice'][:, None] + s['song'] + s['beds'] + s['fx'][:, None]; pk = np.abs(mix).max(); mix = mix / pk * .89 if pk > .89 else mix
    with wave.open(out_p, 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
    (work / 'sound_report.json').write_text(json.dumps(dict(rep, music=f"{cfg.get('title')} by {cfg.get('artist')}", problems=bad, tightest_moments=s['tight'], events_list=[{k: v for k, v in r.items() if k != 'solo'} for r in s['rows']], backgrounds_list=s['used']), indent=1)); print(json.dumps(rep))
    if bad: raise SystemExit('SOUND CHECK FAILED: ' + '; '.join(bad))


if __name__ == '__main__': main()
