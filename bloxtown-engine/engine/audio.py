#!/usr/bin/env python3
"""BloxTown sound: narration + a procedural music bed + synthesised SFX and ambiences, all made here in code (no samples,
no licences needed). Reference technique (bloxtown-study/STUDY.md): one calm voice over a continuous soft music bed about
10-13 dB under the voice, never silent, no whoosh on cuts, scene ambiences (night crickets, morning birds) and a few
action sounds tied to what happens on screen.

    python3 bloxtown-engine/engine/audio.py <work dir> <voice.wav> <out.wav> [--music-db -13]

Reads <work>/events.json (written by render.mjs from bt.js: sfx [{t, kind, gain}], amb [{kind, t0, t1}], dur).
Writes <out.wav> (48 kHz stereo float mix, not yet loudness-normalised) and <work>/audio_report.json with measured
levels and an SFX sync check (onset of each synthesised event found in the SFX stem vs its scheduled time).
"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np

SR = 48000
rng = np.random.default_rng(7)


def read_audio(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def env(n, a=.005, d=.2, shape='exp'):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4))
    return e * (np.exp(-t / d) if shape == 'exp' else np.clip(1 - t / d, 0, 1))


def onepole(x, fc, hp=False):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
    return x - y if hp else y


def bandnoise(n, lo, hi, seed=0):
    r = np.random.default_rng(seed); x = r.standard_normal(n).astype(np.float32)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR); X[(f < lo) | (f > hi)] = 0
    y = np.fft.irfft(X, n).astype(np.float32); return y / (np.abs(y).max() + 1e-9)


# ---------------------------------------------------------------- SFX (one-shots)
def sfx_sound(kind, seed):
    r = np.random.default_rng(seed)
    if kind.startswith('step'):
        n = int(.09 * SR); soft = kind == 'step-grass'
        x = bandnoise(n, 180 if not soft else 900, 2600 if not soft else 6000, seed) * env(n, .002, .022 if not soft else .03)
        thump = np.sin(2 * np.pi * (70 + r.uniform(-8, 8)) * np.arange(n) / SR) * env(n, .001, .03) * (.6 if not soft else .2)
        return (x * .55 + thump) * r.uniform(.75, 1.0) * .32
    if kind == 'knock':
        n = int(.16 * SR); t = np.arange(n) / SR; f = 165 + r.uniform(-10, 10)
        x = (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * 2.7 * f * t)) * env(n, .001, .035) + bandnoise(n, 800, 4000, seed) * env(n, .0005, .006) * .7
        return x * .7
    if kind == 'creak':
        n = int(.85 * SR); t = np.arange(n) / SR
        f = 95 + 55 * np.clip(t / .7, 0, 1) + 9 * np.sin(2 * np.pi * 7 * t) + r.standard_normal(n).cumsum() * .002
        ph = 2 * np.pi * np.cumsum(f) / SR; saw = 2 * ((ph / (2 * np.pi)) % 1) - 1
        g = np.minimum(1, t / .05) * np.clip(1 - (t - .55) / .3, 0, 1)
        res = onepole(onepole(saw * g, 1400), 300, hp=True)
        latch = bandnoise(int(.04 * SR), 1500, 6000, seed) * env(int(.04 * SR), .0005, .008)
        out = res / (np.abs(res).max() + 1e-9) * .45; out[:len(latch)] += latch * .5; return out
    if kind == 'click':
        n = int(.05 * SR); x = bandnoise(n, 2000, 9000, seed) * env(n, .0003, .004); x[int(.012 * SR):] += bandnoise(n - int(.012 * SR), 1500, 7000, seed + 1) * env(n - int(.012 * SR), .0003, .004) * .6
        return x * .55
    if kind == 'hum':   # the magic of a light switching itself on: a soft glassy chime with a warm swell
        n = int(1.6 * SR); t = np.arange(n) / SR
        x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in ((1046.5, .5, .9), (1568, .32, .7), (2093, .2, .5), (523.25, .35, 1.2)))
        x *= np.minimum(1, t / .015)
        sw = np.sin(2 * np.pi * 261.6 * t) * np.minimum(1, t / .25) * np.exp(-t / .6) * .25
        return (x + sw) * .38
    if kind == 'bell':
        n = int(1.2 * SR); t = np.arange(n) / SR
        return (np.sin(2 * np.pi * 1568 * t) * np.exp(-t / .5) + .6 * np.sin(2 * np.pi * 2093 * t) * np.exp(-t / .35)) * np.minimum(1, t / .003) * .3
    if kind == 'whoosh':
        n = int(.6 * SR); t = np.arange(n) / SR; x = bandnoise(n, 300, 3000, seed); return x * np.sin(np.pi * t / .6) ** 2 * .3
    if kind == 'pop':
        n = int(.12 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * (600 - 3000 * t) * t) * env(n, .001, .03) * .4
    raise ValueError('unknown sfx ' + kind)


# ---------------------------------------------------------------- ambiences (spans)
def amb_sound(kind, n, seed):
    t = np.arange(n) / SR; r = np.random.default_rng(seed); out = np.zeros(n, np.float32)
    if kind == 'crickets':
        for c in range(3):
            f = r.uniform(4100, 4800); per = r.uniform(.7, 1.1); off = r.uniform(0, 1)
            gate = ((t + off) % per < .12) * (np.sin(2 * np.pi * 32 * t) > .2)
            out += np.sin(2 * np.pi * f * t) * gate * r.uniform(.5, 1)
        out = onepole(out.astype(np.float32), 6000) * .045
        out += bandnoise(n, 100, 600, seed) * .01
    elif kind == 'birds':
        k = 0.0
        while k < n / SR:
            k += r.uniform(.35, 1.3); s = int(k * SR); m = int(r.uniform(.08, .22) * SR)
            if s + m >= n: break
            tt = np.arange(m) / SR; f0 = r.uniform(2400, 4200); f = f0 + r.uniform(-900, 900) * tt / tt[-1] + 300 * np.sin(2 * np.pi * r.uniform(18, 40) * tt)
            out[s:s + m] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / tt[-1]) * r.uniform(.3, .8)
        out = out * .06 + bandnoise(n, 150, 900, seed) * .008
    elif kind == 'room':
        out = bandnoise(n, 60, 300, seed) * .006
        for k in range(int(n / SR)):   # a quiet clock: one tick a second
            s = int((k + .3) * SR); m = int(.02 * SR)
            if s + m < n: out[s:s + m] += bandnoise(m, 2500, 7000, seed + k) * env(m, .0003, .003) * .05
    else:   # evening: soft wind
        out = onepole(r.standard_normal(n).astype(np.float32), 400) * .05 * (0.7 + .3 * np.sin(2 * np.pi * .13 * t))
    return out.astype(np.float32)


# ---------------------------------------------------------------- music bed (original, procedural)
NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)
PROG = [(57, [57, 60, 64]), (53, [53, 57, 60]), (48, [48, 52, 55]), (55, [55, 59, 62])]   # Am F C G (vi IV I V)


def piano(f, n, vel):
    t = np.arange(n) / SR; x = np.zeros(n)
    for h, a, d in ((1, 1, 1.6), (2, .45, .8), (3, .18, .5), (4, .08, .3)):
        x += a * np.sin(2 * np.pi * f * h * t * (1 + .0004 * h)) * np.exp(-t / d)
    return (x * np.minimum(1, t / .006) * vel).astype(np.float32)


def music(dur, lift_t=None, resolve_t=None):
    n = int((dur + .5) * SR); out = np.zeros(n, np.float32); bpm = 76; beat = 60 / bpm; bar = 4 * beat
    nb = int(dur / bar) + 2
    for b in range(nb):
        root, ch = PROG[b % 4]; t0 = b * bar
        if resolve_t is not None and t0 >= resolve_t - bar * .5: root, ch = (48, [48, 52, 55])
        bright = lift_t is not None and t0 >= lift_t
        # pad: chord, slow swell (two detuned sines per note)
        m = int(bar * SR); tt = np.arange(m) / SR; s = int(t0 * SR)
        if s >= n: break
        pad = sum(np.sin(2 * np.pi * NOTE(x + 12) * tt) + np.sin(2 * np.pi * NOTE(x + 12) * 1.004 * tt) for x in ch) / 6
        pad *= np.minimum(1, tt / 1.0) * np.minimum(1, (bar - tt) / .6 + .25)
        e = min(n, s + m); out[s:e] += (pad[:e - s] * (.16 if bright else .12)).astype(np.float32)
        # bass on beats 1 and 3
        for k in (0, 2):
            st = int((t0 + k * beat) * SR); mm = int(2 * beat * SR); tb = np.arange(mm) / SR
            if st >= n: continue
            bs = np.sin(2 * np.pi * NOTE(root - 12) * tb) * np.exp(-tb / 1.2) * np.minimum(1, tb / .01) * .22
            e = min(n, st + mm); out[st:e] += bs[:e - st].astype(np.float32)
        # felt piano arpeggio in 8ths (sparser before the lift)
        pat = [0, 1, 2, 1, 2, 0, 1, 2] if bright else [0, None, 1, None, 2, None, 1, None]
        for k, ix in enumerate(pat):
            if ix is None: continue
            st = int((t0 + k * beat / 2) * SR); mm = int(1.4 * SR)
            if st >= n: continue
            f = NOTE(ch[ix] + 12 + (12 if bright and k % 4 == 3 else 0))
            p = piano(f, mm, .16 if k == 0 else .11); e = min(n, st + mm); out[st:e] += p[:e - st]
    t = np.arange(n) / SR
    out *= np.minimum(1, t / 1.2) * np.clip((dur + .2 - t) / 1.4, 0, 1)
    return onepole(out, 5000)[:n]


def rms_db(x):
    return float(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9))


def main():
    work, voice_p, out_p = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
    mdb = float(sys.argv[sys.argv.index('--music-db') + 1]) if '--music-db' in sys.argv else -13.0
    ev = json.loads((work / 'events.json').read_text()); dur = float(ev['dur']); n = int(dur * SR)
    voice = read_audio(voice_p)[:n]; voice = np.pad(voice, (0, n - len(voice)))
    vmask = np.abs(voice) > 1e-4
    v_rms = np.sqrt(np.mean(voice[vmask] ** 2)) if vmask.any() else .1
    # SFX stem
    fx = np.zeros(n + SR * 2, np.float32); sched = []
    for i, e in enumerate(ev['sfx']):
        s = sfx_sound(e['kind'], 100 + i) * float(e.get('gain', 1)); st = int(e['t'] * SR)
        if st < 0 or st >= n: continue
        fx[st:st + len(s)] += s[:len(fx) - st]; sched.append((e['t'], e['kind']))
    fx = fx[:n]
    amb = np.zeros(n, np.float32)
    for k, a in enumerate(ev['amb']):
        s, e = int(a['t0'] * SR), min(n, int(a['t1'] * SR)); m = e - s
        if m <= 0: continue
        x = amb_sound(a['kind'], m, 300 + k); fade = np.minimum(1, np.minimum(np.arange(m), m - np.arange(m)) / (.04 * SR)); amb[s:e] += x * fade
    # music: lift at the light's big moment (first 'hum' after 60 % of the video if any), resolve on the last shot
    hums = [e['t'] for e in ev['sfx'] if e['kind'] == 'hum']
    lift = next((h for h in hums if h > dur * .55), None); last = ev['shots'][-1]['t'] if ev['shots'] else None
    mus = music(dur, lift, last)[:n]
    m_rms = np.sqrt(np.mean(mus[int(2 * SR):int((dur - 2) * SR)] ** 2)) + 1e-9
    mus *= (v_rms * 10 ** (mdb / 20)) / m_rms
    # mix: voice, music bed (target mdb under the voice), SFX and ambience at fixed levels relative to the voice
    fx *= v_rms / .25 * .55; amb *= v_rms / .25 * .9
    mix = voice + mus + fx + amb
    pk = np.abs(mix).max(); mix = mix / pk * .89 if pk > .89 else mix
    pan = np.stack([mix, mix], 1)
    with wave.open(out_p, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(pan, -1, 1) * 32767).astype('<i2').tobytes())
    # sync check: find the onset of every scheduled one-shot in the SFX stem (energy rise within +-60 ms)
    offs = []
    fr = int(.002 * SR); e2 = np.convolve(fx ** 2, np.ones(fr) / fr, 'same')
    for t, k in sched:
        s0, s1 = max(0, int((t - .06) * SR)), min(n, int((t + .06) * SR))
        if s1 - s0 < 10: continue
        seg = e2[s0:s1]; thr = seg.max() * .2
        if seg.max() <= 1e-10: continue
        on = s0 + int(np.argmax(seg > thr)); offs.append((on / SR - t) * 1000)
    bed = mus[vmask[:len(mus)]] if vmask.any() else mus
    rep = dict(voice_rms_db=round(rms_db(voice[vmask]), 1), music_under_voice_db=round(rms_db(bed) - rms_db(voice[vmask]), 1),
               music_min_window_db=round(min(rms_db(mus[i:i + SR // 2]) for i in range(int(SR), n - SR, SR // 2)), 1),
               sfx_events=len(sched), sfx_kinds={k: sum(1 for _, x in sched if x == k) for k in sorted({x for _, x in sched})},
               ambience=[(a['kind'], round(a['t0'], 2), round(a['t1'], 2)) for a in ev['amb']],
               sync_offset_ms=dict(n=len(offs), median=round(float(np.median(offs)), 1) if offs else None, max_abs=round(float(np.max(np.abs(offs))), 1) if offs else None),
               music='procedural (audio.py: Am-F-C-G felt piano, pad and bass at 76 bpm; lifts at the big light moment, resolves to C on the last shot)')
    (work / 'audio_report.json').write_text(json.dumps(rep, indent=1))
    print(json.dumps(rep))


if __name__ == '__main__':
    main()
