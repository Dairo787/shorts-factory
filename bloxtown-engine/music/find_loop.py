#!/usr/bin/env python3
"""Find a melody-only stretch of the soundtrack to loop (owner, 2026-12-20: only the melody, no singing, no whistling).
Runs on the GitHub runner (workflow mode 'music'), never on the Mac.

    python3 bloxtown-engine/music/find_loop.py <song> <out dir>

1. Splits the song with Demucs htdemucs into vocals / drums / bass / other.
2. Per 0.25 s: vocal level relative to the full song, and a 'whistle' score: how much of the 900-4000 Hz energy of the
   vocals + other stems sits in one narrow peak (a whistle is a near-pure tone; chords and synths spread wider).
3. Tempo and beat phase from the drums onset curve; the loop is cut to whole bars (4 beats), starting on a downbeat guess.
4. Picks the longest clean stretch (no vocals, no whistle), trimmed to whole bars, at most 16 bars.
Writes <out>/loop.json (choice, tempo, per-second table) and <out>/loop-preview.m4a (the loop repeated to 40 s) so a
person can listen before the render uses it. Numbers only: nobody here can hear, so the preview is the real check.
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf

song, out = Path(sys.argv[1]), Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
SR = 44100; HOP = SR // 4
subprocess.run([sys.executable, '-m', 'demucs', '-n', 'htdemucs', '-o', str(out / 'sep'), str(song)], check=True)
stem = lambda k: sf.read(next((out / 'sep').rglob(f'{k}.wav')))[0].mean(1)
voc, drums, other, bass = stem('vocals'), stem('drums'), stem('other'), stem('bass')
mix = voc + drums + other + bass; n = len(mix) // HOP
sf.write(str(out / 'instrumental.wav'), drums + bass + other, SR)  # the song without the vocals stem, for listening
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(out / 'instrumental.wav'), '-c:a', 'aac', '-b:a', '192k', str(out / 'instrumental.m4a')], check=True)


def db(x):
    return 10 * np.log10((x[:n * HOP].reshape(n, HOP) ** 2).mean(1) + 1e-12)


v_rel = db(voc) - db(mix); loud = db(mix) > db(mix).max() - 35
# whistle score: share of 900-4000 Hz energy in the strongest 60 Hz around the peak, on vocals + other
win = np.hanning(HOP); f = np.fft.rfftfreq(HOP, 1 / SR); band = (f > 900) & (f < 4000)
whistle = np.zeros(n)
for i in range(n):
    s = np.abs(np.fft.rfft((voc + other)[i * HOP:(i + 1) * HOP] * win)) ** 2; b = s[band]
    if b.sum() < 1e-9: continue
    k = int(np.argmax(b)); whistle[i] = b[max(0, k - 3):k + 4].sum() / b.sum()
# tempo from the drums onset curve (10 ms frames, autocorrelation over 70-180 bpm)
fr = SR // 100; e = np.log1p((drums[:len(drums) // fr * fr].reshape(-1, fr) ** 2).sum(1) * 1e3)
on = np.maximum(0, np.diff(e, prepend=e[0])); on -= on.mean()
ac = np.correlate(on, on, 'full')[len(on) - 1:]; lags = np.arange(len(ac)) / 100
ok = (lags > 60 / 180) & (lags < 60 / 70); beat = lags[ok][np.argmax(ac[ok])]
ph = int(np.argmax([on[int(p)::int(round(beat * 100))].sum() for p in range(int(round(beat * 100)))])) / 100
bar = 4 * beat
VOC_MAX, WH_MAX = -24.0, .55
clean = loud & (v_rel < VOC_MAX) & (whistle < WH_MAX)
runs, i = [], 0
while i < n:
    if clean[i]:
        j = i
        while j < n and clean[j]: j += 1
        runs.append((i * .25, j * .25)); i = j
    else: i += 1
# merge runs split by gaps of at most 0.75 s (single-window flags inside an instrumental part)
m = []
for a, b in runs:
    if m and a - m[-1][1] <= .75: m[-1] = (m[-1][0], b)
    else: m.append((a, b))
runs = m
best = None
for a, b in sorted(runs, key=lambda r: r[0] - r[1]):
    s0 = ph + np.ceil((a - ph) / bar) * bar; bars = int(min(16, np.floor((b - s0) / bar)))
    if bars >= 2: best = dict(start_s=round(float(s0), 3), end_s=round(float(s0 + bars * bar), 3), bars=bars); break
rep = dict(tempo_bpm=round(60 / beat, 1), beat_phase_s=ph, bar_s=round(bar, 3), thresholds=dict(vocal_rel_db=VOC_MAX, whistle=WH_MAX),
           choice=best, clean_runs=[(a, b) for a, b in runs if b - a >= 2],
           per_second=[dict(t=s, vocal_rel_db=round(float(v_rel[s * 4:s * 4 + 4].max()), 1), whistle=round(float(whistle[s * 4:s * 4 + 4].max()), 2),
                            mix_db=round(float(db(mix)[s * 4:s * 4 + 4].mean()), 1)) for s in range(n // 4)])
(out / 'loop.json').write_text(json.dumps(rep, indent=1)); print(json.dumps({k: rep[k] for k in ('tempo_bpm', 'bar_s', 'choice', 'clean_runs')}))
if best:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(song), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2)[int(best['start_s'] * SR):int(best['end_s'] * SR)]
    xf = int(.08 * SR); r = np.linspace(0, 1, xf)[:, None]; y = x
    while len(y) < 40 * SR: y = np.concatenate([y[:-xf], y[-xf:] * (1 - r) + x[:xf] * r, x[xf:]])
    sf.write(str(out / 'loop-preview.wav'), y[:40 * SR], SR)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(out / 'loop-preview.wav'), '-c:a', 'aac', '-b:a', '192k', str(out / 'loop-preview.m4a')], check=True)
else:
    print('no melody-only stretch of 2+ bars found')
for p in rep['per_second']: print(p['t'], p['vocal_rel_db'], p['whistle'], p['mix_db'])
