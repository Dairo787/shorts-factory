#!/usr/bin/env python3
"""BloxTown narration on the GitHub runner: the approved "Adam" voice = Qwen3-TTS 0.6B Base voice clone of the owner's
ElevenLabs Adam reference (adam-reference.mp3 + its transcript), the same recipe as roblox-town's qwen-0.6b-adam.wav
(Changelog 2026-12-09 (10)): the whole script in ONE generation, on CPU, with checks and up to 3 takes.

    python3 bloxtown-engine/voice/qwen_adam.py make <video dir>     # script.txt -> narration/{voice.wav,words.json,report.json,lines/}
    python3 bloxtown-engine/voice/qwen_adam.py bench                # one short line, prints the real-time factor
    python3 bloxtown-engine/voice/qwen_adam.py selftest             # sentence-end and gap logic, no model

The script lines go in joined by newlines; the voice makes its own pauses (the owner heard our fixed per-sentence gaps
and a stop after "Old Mr." as a sentence end, 2026-12-23). Each take: seed 1000+take; quiet runs over 0.8 s become 0.45 s
(roblox-town voice.py rule); kept when whisper's word error <= 0.08, pace 2.0-4.4 words/s, length < 2.2x expected and
at most 1 run-on (a sentence end without a 0.12 s pause; "Mr." etc. are not sentence ends; the old Inch take has 1).
Otherwise the best take is kept and flagged. Lines faster than 1.5x the median line only rank takes. Silence only around the take: lead 0.25 s, tail 0.7 s.
Pace: the kept take is then stretched to PACE words/s (ffmpeg rubberband, word times scale with it).
Word times: faster-whisper base.en over the whole take, matched to the WRITTEN words (helpers from agents/narrate_kokoro.py,
imported read-only). Output format = agents/narrate.py (words: w, s, e, line; lines: text, s, e).
Never edit pauses inside the voice: inserting silence at short sentence joins cut word tails (owner heard glitches at
"shoebox" and "not once", 2026-12-23). A take whose pauses are wrong needs another take.
Model: Qwen/Qwen3-TTS-12Hz-0.6B-Base (Apache-2.0), float32 on CPU, cached in ~/.cache/huggingface.
"""
from __future__ import annotations
import json, subprocess, sys, time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / 'agents'))
import narrate_kokoro as nk  # transcribe, script_times, wer, norm_words, write_wav, longest_gap, trim (read-only reuse)

SR = 24000
P = dict(lead=.25, tail=.7)   # only around the take: the voice makes its own pauses inside
LIM = dict(wer_take=.08, wps_min=2.0, wps_max=4.4, runaway=2.2, runon=1)
EST_WPS = 3.3          # expected pace of the Adam clone (roblox-town takes: 3.6-3.8 words/s whole-script; per sentence slower)
TRIES = 3
PACE = 3.72           # words/s the owner approved (2026-12-24): the old Inch take stretched to 95 %; 3.53 was too slow
BUDGET_S = 150 * 60   # no new take after 2.5 h (the job also renders, 350 min limit)
_m = {}


def model():
    if 'm' not in _m:
        import torch
        from qwen_tts import Qwen3TTSModel
        torch.set_num_threads(max(1, __import__('os').cpu_count() or 4))
        t = time.time()
        _m['m'] = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-0.6B-Base', device_map='cpu', dtype=torch.float32)
        ref = json.loads((HERE / 'adam-reference.json').read_text())
        if not (HERE / ref['file']).exists():
            sys.exit(f"MISSING VOICE REFERENCE: {HERE / ref['file']} (private file, not in git: copy it from the private repo Dairo787/shorts-factory-assets)")
        _m['p'] = _m['m'].create_voice_clone_prompt(ref_audio=str(HERE / ref['file']), ref_text=ref['transcript'], x_vector_only_mode=False)
        print(f'model + voice prompt ready in {time.time() - t:.0f} s', file=sys.stderr)
    return _m['m'], _m['p']


def say(text, seed):
    """-> float32 mono at 24 kHz."""
    import numpy as np, torch
    m, p = model()
    torch.manual_seed(seed)
    # 12 codec frames per second; cap at the runaway limit so a bad take cannot cost an hour of CPU (rtf ~52 on the runner)
    cap = int(12 * (LIM['runaway'] * len(nk.norm_words(text)) / EST_WPS + 1.5)) + 12
    wavs, sr = m.generate_voice_clone(text=text, language='English', voice_clone_prompt=p, max_new_tokens=cap,
                                      do_sample=True, top_k=50, top_p=1.0, temperature=0.8, repetition_penalty=1.05)
    a = np.asarray(wavs[0], np.float32).reshape(-1)
    if sr != SR:
        import librosa
        a = librosa.resample(a, orig_sr=sr, target_sr=SR).astype(np.float32)
    return nk.trim(a, -42)


ABBR = {'mr', 'mrs', 'ms', 'dr', 'st', 'jr', 'sr', 'mt', 'prof', 'capt', 'sgt', 'lt', 'gen', 'vs', 'etc'}  # "Mr." is not a sentence end


def sentence_end(tok):
    """True when a written word ends a sentence. Abbreviations like "Mr." never do."""
    t = tok.rstrip('"\u201d\')')
    return t[-1:] in '.!?' and not (t.endswith('.') and t[:-1].lower().strip('"\u201c(') in ABBR)


def shorten_gaps(a, max_gap=.8, keep=.45, db=-40):
    """Quiet runs over max_gap become keep seconds (roblox-town voice.py rule for the old one-take Inch voice)."""
    import numpy as np
    fr = 480; n = len(a) // fr
    if n < 3: return a
    rms = np.sqrt((a[:n * fr].reshape(n, fr) ** 2).mean(1)); q = rms < 10 ** (db / 20) * np.percentile(rms, 95)
    out, i, last = [], 0, 0
    while i < n:
        if not q[i]: i += 1; continue
        j = i
        while j < n and q[j]: j += 1
        if (j - i) * fr / SR > max_gap:
            h = int(keep * SR / 2)
            out.append(a[last:i * fr + h]); last = j * fr - h
        i = j
    out.append(a[last:])
    return np.concatenate(out)


def tempo(n, seconds):
    """Speed factor that brings a take to PACE (pitch kept, whole file stretched, nothing cut or inserted)."""
    return round(min(1.08, max(.92, PACE * seconds / n)), 3)


def spans(words, lines):
    return [dict(text=l, s=min(w['s'] for w in words if w['line'] == i), e=max(w['e'] for w in words if w['line'] == i)) for i, l in enumerate(lines)]


def check(lines, a, heard):
    """Whole-take checks: words, pace, runaway, run-on sentences (no pause after a sentence end), rushed lines."""
    import numpy as np
    text = ' '.join(lines); toks = text.split(); n = len(toks); d = len(a) / SR
    tt = nk.script_times(text, heard['words'], d)
    li = [i for i, l in enumerate(lines) for _ in l.split()]
    m = dict(dur=round(d, 3), wps=round(n / max(d, .1), 2), wer=round(nk.wer(text, heard['text']), 3), gap=round(nk.longest_gap(a), 2))
    runon = [' '.join(toks[max(0, k - 2):k + 3]) for k in range(n - 1) if sentence_end(toks[k]) and tt[k + 1][0] - tt[k][1] < .12]
    pace = {}
    for k in range(n): pace.setdefault(li[k], []).append(k)
    lw = {i: len(ks) / max(tt[ks[-1]][1] - tt[ks[0]][0], .1) for i, ks in pace.items() if len(ks) >= 4}
    med = float(np.median(list(lw.values()))) if lw else 0
    rushed = [i for i, w in lw.items() if w > 1.5 * med]
    m.update(runon=runon, rushed_lines=rushed)
    m['flags'] = [f for f, bad in (('words', m['wer'] > LIM['wer_take']), ('slow', m['wps'] < LIM['wps_min']), ('fast', m['wps'] > LIM['wps_max']),
                                   ('runaway', d > LIM['runaway'] * n / EST_WPS + .6), ('runon', len(runon) > LIM['runon'])) if bad]
    # rushed only ranks takes: the owner's approved one-take Inch voice has 1 run-on and 2 fast lines by this measure
    m['score'] = m['wer'] * 10 + len(m['flags']) + .3 * len(runon) + .3 * len(rushed)
    return m, tt


def make(vd):
    """The whole script in ONE generation, like the old roblox-town Inch voice (Changelog 2026-12-09 (10)): the clone
    keeps its own flow and pauses. Per-sentence calls (until 2026-12-23) cut "Old Mr." off as its own sentence and
    added fixed gaps the owner heard as pauses."""
    import numpy as np
    vd = Path(vd); out = vd / 'narration'; (out / 'lines').mkdir(parents=True, exist_ok=True)
    lines = [l.strip() for l in (vd / 'script.txt').read_text().splitlines() if l.strip()]
    assert lines and lines[0].lower().startswith('in this town'), 'BloxTown rule: the narration starts with "In this town"'
    tstart = time.time(); best = None; rep = []
    for k in range(TRIES):
        if k and time.time() - tstart > BUDGET_S: break
        t = time.time(); a = shorten_gaps(say('\n'.join(lines), 1000 + k)); gen = time.time() - t
        p = out / 'lines' / f'take{k}.wav'; nk.write_wav(p, a)
        h = nk.transcribe([p])[0]; m, tt = check(lines, a, h)
        m.update(heard=h['text'], file=p.name, seed=1000 + k, gen_s=round(gen, 1), rtf=round(gen / max(len(a) / SR, .1), 2))
        print(f"take {k}: {m['dur']} s, {m['wps']} w/s, wer {m['wer']}, flags {m['flags']}, runon {m['runon']}, rushed {m['rushed_lines']}, rtf {m['rtf']}", file=sys.stderr)
        rep.append(m)
        if best is None or m['score'] < best[1]['score']: best = (a, m, tt)
        if not m['flags']: break
    a, m, tt = best
    li = [i for i, l in enumerate(lines) for _ in l.split()]; toks = ' '.join(lines).split(); L = P['lead']
    words = [dict(w=w, s=round(x + L, 3), e=round(y + L, 3), line=i) for w, (x, y), i in zip(toks, tt, li)]
    full = np.concatenate([np.zeros(int(L * SR), np.float32), a, np.zeros(int(P['tail'] * SR), np.float32)])
    T = tempo(len(toks), len(a) / SR)
    words = [dict(w, s=round(w['s'] / T, 3), e=round(w['e'] / T, 3)) for w in words]
    dur = len(full) / SR / T
    raw = out / 'voice.raw.wav'
    nk.write_wav(raw, full)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-af', f'loudnorm=I=-16:TP=-1.5:LRA=11,rubberband=tempo={T}', '-ar', '48000', str(out / 'voice.wav')], check=True)
    raw.unlink()
    for f in (out / 'lines').glob('take*.wav'):
        if f.name != m['file']: f.unlink()
    n = len(toks)
    (out / 'words.json').write_text(json.dumps(dict(words=words, lines=spans(words, lines)), indent=1))
    (out / 'report.json').write_text(json.dumps(dict(engine='qwen3-tts', model='Qwen/Qwen3-TTS-12Hz-0.6B-Base', device='cpu float32', mode='one take',
        voice='adam (owner ElevenLabs reference clone)', pauses=P, limits=LIM, tempo=T, duration=round(dur, 2), wps_overall=round(n / dur, 2),
        wall_s=round(time.time() - tstart), kept=m['file'], flagged=m['flags'], takes=rep), indent=1))
    print(f"qwen/adam one take: {dur:.2f} s, {n / dur:.2f} words/s, kept {m['file']}, flags {m['flags']}, {time.time() - tstart:.0f} s wall")


def selftest():
    import numpy as np
    assert not sentence_end('Mr.') and not sentence_end('"Dr.') and sentence_end('lied.') and sentence_end('fine."') and sentence_end('me?')
    assert not sentence_end('town,') and sentence_end('Max.')
    tone = np.sin(np.arange(SR) / SR * 2 * np.pi * 200).astype(np.float32)
    a = np.concatenate([tone, np.zeros(int(1.5 * SR), np.float32), tone, np.zeros(int(.3 * SR), np.float32), tone])
    b = shorten_gaps(a); assert abs(len(b) / SR - (3 + .45 + .3)) < .05, len(b) / SR
    assert tempo(291, 74.13) == .948 and tempo(300, 70) == .92 and tempo(200, 70) == 1.08
    print('selftest ok')


def bench():
    t = time.time(); a = say('In this town, the streetlights hum a little song at midnight.', 7); g = time.time() - t
    print(f'bench: {len(a) / SR:.2f} s of audio in {g:.1f} s (rtf {g / max(len(a) / SR, .1):.2f}; includes model load on first call)')
    t = time.time(); a = say('Nobody knows who taught them the tune.', 8); g = time.time() - t
    print(f'bench warm: {len(a) / SR:.2f} s of audio in {g:.1f} s (rtf {g / max(len(a) / SR, .1):.2f})')


if __name__ == '__main__':
    if sys.argv[1:2] == ['make']: make(sys.argv[2])
    elif sys.argv[1:2] == ['bench']: bench()
    elif sys.argv[1:2] == ['selftest']: selftest()
    else: sys.exit(__doc__)
