#!/usr/bin/env python3
"""BloxTown narration on the GitHub runner: the approved "Adam" voice = Qwen3-TTS 0.6B Base voice clone of the owner's
ElevenLabs Adam reference (adam-reference.mp3 + its transcript), the same recipe as roblox-town's qwen-0.6b-adam.wav
(Changelog 2026-12-09 (10)): the whole script in ONE generation, on CPU, with checks and up to 3 takes.

    python3 bloxtown-engine/voice/qwen_adam.py make <video dir>     # script.txt -> narration/{voice.wav,words.json,report.json,lines/}
    python3 bloxtown-engine/voice/qwen_adam.py bench                # one short line, prints the real-time factor
    python3 bloxtown-engine/voice/qwen_adam.py pad <video dir>      # lengthen too-short sentence pauses in narration/ (no re-voice)
    python3 bloxtown-engine/voice/qwen_adam.py gate <video dir>     # JOIN CUT: exit 1 if a sentence pause is too short or not found
    python3 bloxtown-engine/voice/qwen_adam.py selftest             # sentence-end, gap, pad and gate logic, no model

The script lines go in joined by newlines; the voice makes its own pauses (the owner heard our fixed per-sentence gaps
and a stop after "Old Mr." as a sentence end, 2026-12-23). Each take: seed 1000+take; quiet runs over 0.8 s become 0.45 s
(roblox-town voice.py rule); kept when whisper's word error <= 0.08, pace 2.0-4.4 words/s, length < 2.2x expected and
at most 1 run-on (a sentence end without a 0.12 s pause; "Mr." etc. are not sentence ends; the old Inch take has 1).
Otherwise the best take is kept and flagged. Lines faster than 1.5x the median line only rank takes. Silence only around the take: lead 0.25 s, tail 0.7 s.
Word times: faster-whisper base.en over the whole take, matched to the WRITTEN words (helpers from agents/narrate_kokoro.py,
imported read-only). Output format = agents/narrate.py (words: w, s, e, line; lines: text, s, e).
Sentence pauses (owner 2026-12-23: "because I have never lied. Not once." ran straight into "The tallest man"): after the
take is chosen, every sentence end ("Mr." etc. excluded) must be followed by at least JOIN['line'] of silence when the next
word starts a new script line, JOIN['inline'] inside a line (old Inch take: line joins median ~0.3 s, inside 0.25 s).
Shorter ones get silence inserted at the quietest point between the two words (the voice itself is kept, word times
shift). The render workflow runs `pad` then `gate` before every full render, so a too-short pause never reaches a video.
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


JOIN = dict(line=.35, inline=.25, db=-30, quiet_max=-25, fade=.01)  # seconds; dB under the file's 95th-percentile 10 ms level


def joins(a, sr, words):
    """Every sentence end in words (dicts w, s, e, line; times in a's seconds): the silence after it, measured in the
    audio as the longest run of 10 ms frames under JOIN['db'] between the middles of the two words (overlapping
    the whisper boundary +-0.15 s), and where to insert more: the middle of that run, else the quietest frame there.
    located=False when there is no quiet point at all (inserting would cut a word)."""
    import numpy as np
    fr = sr // 100; n = len(a) // fr
    r = np.sqrt((a[:n * fr].reshape(n, fr) ** 2).mean(1)); db = 20 * np.log10(r / (np.percentile(r, 95) + 1e-12) + 1e-9)
    q = db < JOIN['db']; out = []
    for k in range(len(words) - 1):
        A, B = words[k], words[k + 1]
        if not sentence_end(A['w']): continue
        m0, m1 = int((A['s'] + A['e']) / 2 * 100), int((B['s'] + B['e']) / 2 * 100)
        lo, hi = max(m0, int((A['e'] - .15) * 100)), min(m1, int((B['s'] + .15) * 100))
        m0, m1, lo, hi = max(m0, 0), min(m1, n), max(lo, 0), min(hi, n)
        run, at, i = 0, None, lo
        while i < hi:
            if not q[i]: i += 1; continue
            j, s = i, i
            while j < m1 and q[j]: j += 1
            while s > m0 and q[s - 1]: s -= 1
            if j - s > run: run, at = j - s, (s + j) / 2 / 100
            i = j
        if at is None and hi > lo:
            f = lo + int(np.argmin(db[lo:hi]))
            if db[f] < JOIN['quiet_max']: at = (f + .5) / 100
        need = JOIN['line'] if A['line'] != B['line'] else JOIN['inline']
        out.append(dict(k=k, join=f"{A['w']} {B['w']}", t=round(A['e'], 2), ms=run * 10, min_ms=round(need * 1000),
                        at=at, located=at is not None))
    return out


def pad_joins(a, sr, words):
    """Insert silence where a sentence pause is shorter than its minimum. -> (audio, words, joins before).
    Each insert sits at the quietest point between the two words with a 10 ms fade out/in, so no word is cut."""
    import numpy as np
    js = joins(a, sr, words); ins = sorted((j['at'], (j['min_ms'] - j['ms']) / 1000) for j in js if j['located'] and j['ms'] < j['min_ms'])
    if not ins: return a, words, js
    a = a.copy(); out, last, f = [], 0, int(JOIN['fade'] * sr)
    for at, add in ins:
        p = int(at * sr)
        a[max(p - f, last):p] *= np.linspace(1, 0, p - max(p - f, last), dtype=np.float32)
        a[p:p + f] *= np.linspace(0, 1, len(a[p:p + f]), dtype=np.float32)
        out += [a[last:p], np.zeros(int(round(add * sr)), np.float32)]; last = p
    out.append(a[last:])
    w2 = []  # a word whose middle lies after an insert moves whole (whisper edges can be a little off)
    for w in words:
        d = sum(add for at, add in ins if at <= (w['s'] + w['e']) / 2)
        w2.append(dict(w, s=round(w['s'] + d, 3), e=round(w['e'] + d, 3)))
    return np.concatenate(out), w2, js


def spans(words, lines):
    return [dict(text=l, s=min(w['s'] for w in words if w['line'] == i), e=max(w['e'] for w in words if w['line'] == i)) for i, l in enumerate(lines)]


def bad_joins(js):
    return [j for j in js if not j['located'] or j['ms'] < j['min_ms']]


def narration_files(vd):
    import wave
    out = Path(vd) / 'narration'
    with wave.open(str(out / 'voice.wav')) as w: sr = w.getframerate()
    W = json.loads((out / 'words.json').read_text())
    return out, nk.read_wav(out / 'voice.wav'), sr, W


def table(before, after):
    rows = [f"{'join':32} {'at s':>7} {'min':>5} {'before':>7} {'after':>6}"]
    for b, x in zip(before, after):
        rows.append(f"{b['join'][:32]:32} {x['t']:7.2f} {b['min_ms']:5} {b['ms'] if b['located'] else 'n/a':>7} {x['ms'] if x['located'] else 'n/a':>6}")
    return '\n'.join(rows)


def pad(vd):
    """Lengthen too-short sentence pauses in an existing narration (no re-voice). Prints changed=1 when it wrote files."""
    out, a, sr, W = narration_files(vd)
    a2, w2, before = pad_joins(a, sr, W['words']); after = joins(a2, sr, w2)
    print(table(before, after))
    if len(a2) == len(a): print('changed=0'); return
    nk.write_wav(out / 'voice.wav', a2, sr)
    lines = [l['text'] for l in W['lines']]
    (out / 'words.json').write_text(json.dumps(dict(words=w2, lines=spans(w2, lines)), indent=1))
    rp = out / 'report.json'; r = json.loads(rp.read_text()) if rp.exists() else {}
    r.update(duration=round(len(a2) / sr, 2), joins_min=JOIN, joins_before=before, joins=after,
             padded_s=round((len(a2) - len(a)) / sr, 3), flagged=[f for f in r.get('flagged', []) if f != 'runon'] + (['joins'] if bad_joins(after) else []))
    rp.write_text(json.dumps(r, indent=1))
    print(f'changed=1 (+{(len(a2) - len(a)) / sr:.2f} s)')


def gate(vd):
    """JOIN CUT: refuse a render when a sentence pause is shorter than its minimum or cannot be found."""
    out, a, sr, W = narration_files(vd); js = joins(a, sr, W['words']); bad = bad_joins(js)
    print(f'{len(js)} sentence joins, {len(bad)} below the minimum or not found')
    for j in bad: print(f"JOIN CUT: '{j['join']}' at {j['t']} s: {j['ms'] if j['located'] else 'no quiet point'} ms (min {j['min_ms']} ms)")
    if bad: sys.exit(1)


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
    full, words, jb = pad_joins(full, SR, words); ja = joins(full, SR, words)
    print(table(jb, ja), file=sys.stderr)
    dur = len(full) / SR
    raw = out / 'voice.raw.wav'
    nk.write_wav(raw, full)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000', str(out / 'voice.wav')], check=True)
    raw.unlink()
    for f in (out / 'lines').glob('take*.wav'):
        if f.name != m['file']: f.unlink()
    n = len(toks)
    (out / 'words.json').write_text(json.dumps(dict(words=words, lines=spans(words, lines)), indent=1))
    (out / 'report.json').write_text(json.dumps(dict(engine='qwen3-tts', model='Qwen/Qwen3-TTS-12Hz-0.6B-Base', device='cpu float32', mode='one take',
        voice='adam (owner ElevenLabs reference clone)', pauses=P, limits=LIM, duration=round(dur, 2), wps_overall=round(n / dur, 2),
        wall_s=round(time.time() - tstart), kept=m['file'], takes=rep, joins_min=JOIN, joins_before=jb, joins=ja,
        flagged=[f for f in m['flags'] if f != 'runon'] + (['joins'] if bad_joins(ja) else [])), indent=1))
    print(f"qwen/adam one take: {dur:.2f} s, {n / dur:.2f} words/s, kept {m['file']}, flags {m['flags']}, {time.time() - tstart:.0f} s wall")


def selftest():
    import numpy as np
    assert not sentence_end('Mr.') and not sentence_end('"Dr.') and sentence_end('lied.') and sentence_end('fine."') and sentence_end('me?')
    assert not sentence_end('town,') and sentence_end('Max.')
    tone = np.sin(np.arange(SR) / SR * 2 * np.pi * 200).astype(np.float32)
    a = np.concatenate([tone, np.zeros(int(1.5 * SR), np.float32), tone, np.zeros(int(.3 * SR), np.float32), tone])
    b = shorten_gaps(a); assert abs(len(b) / SR - (3 + .45 + .3)) < .05, len(b) / SR
    # pad + gate: "lied. Not" (same line) with 0.05 s silence, "once. The" (new line) with 0.4 s, "Mr. Hale" with none
    sil = lambda s: np.zeros(int(s * SR), np.float32); w = lambda s: tone[:int(s * SR)]
    a = np.concatenate([w(.4), sil(.05), w(.3), w(.3), sil(.4), w(.3), w(.3), sil(.3)])
    W = [dict(w='lied.', s=0, e=.4, line=0), dict(w='Not', s=.45, e=.75, line=0), dict(w='once.', s=.75, e=1.05, line=0),
         dict(w='Mr.', s=1.45, e=1.75, line=1), dict(w='Hale', s=1.75, e=2.05, line=1)]
    js = joins(a, SR, W); assert [j['join'] for j in js] == ['lied. Not', 'once. Mr.'] and abs(js[0]['ms'] - 50) <= 10 and abs(js[1]['ms'] - 400) <= 10, js
    a2, w2, _ = pad_joins(a, SR, W); j2 = joins(a2, SR, w2)
    assert not bad_joins(j2) and abs(len(a2) - len(a) - .2 * SR) < SR * .02, (j2, (len(a2) - len(a)) / SR)  # 50 -> 250 ms; 400 ms already over 350
    assert w2[1]['s'] - W[1]['s'] > .19 and w2[0]['s'] == W[0]['s'] and abs(np.abs(a2[:int(.38 * SR)] - a[:int(.38 * SR)]).max()) < 1e-6
    W2 = [dict(w='me.', s=0, e=.3, line=0), dict(w='The', s=.3, e=.6, line=1)]  # no quiet point at all -> not located, gate fails
    jn = joins(w(.6), SR, W2); assert jn and not jn[0]['located'] and bad_joins(jn), jn
    assert pad_joins(w(.6), SR, W2)[0].shape[0] == int(.6 * SR)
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
    elif sys.argv[1:2] == ['pad']: pad(sys.argv[2])
    elif sys.argv[1:2] == ['gate']: gate(sys.argv[2])
    else: sys.exit(__doc__)
