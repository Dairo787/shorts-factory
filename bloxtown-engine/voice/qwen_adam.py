#!/usr/bin/env python3
"""BloxTown narration on the GitHub runner: the approved "Adam" voice = Qwen3-TTS 0.6B Base voice clone of the owner's
ElevenLabs Adam reference (adam-reference.mp3 + its transcript), the same recipe as roblox-town's qwen-0.6b-adam.wav
(Changelog 2026-12-09 (10)), but on CPU and one sentence per call with our own pauses and checks (TOOLS.md "Voice").

    python3 bloxtown-engine/voice/qwen_adam.py make <video dir>     # script.txt -> narration/{voice.wav,words.json,report.json,lines/}
    python3 bloxtown-engine/voice/qwen_adam.py bench                # one short line, prints the real-time factor

Each sentence: seed 1000+try, up to 4 tries, kept when whisper's word error <= 0.15, pace 2.0-4.4 words/s and length
< 2.2x the expected length (the clone can rush or run away: TOOLS.md "Voice (known limitation)"); otherwise the best try
is kept and flagged. Pauses: lead 0.25 s, between sentences of a line 0.30 s, after a line 0.42 s, tail 0.7 s.
Word times: faster-whisper base.en per sentence, matched to the WRITTEN words (helpers from agents/narrate_kokoro.py,
imported read-only). Output format = agents/narrate.py (words: w, s, e, line; lines: text, s, e).
Model: Qwen/Qwen3-TTS-12Hz-0.6B-Base (Apache-2.0), float32 on CPU, cached in ~/.cache/huggingface.
"""
from __future__ import annotations
import json, re, subprocess, sys, time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / 'agents'))
import narrate_kokoro as nk  # transcribe, script_times, wer, norm_words, write_wav, longest_gap, trim (read-only reuse)

SR = 24000
P = dict(lead=.25, inner=.30, line=.42, tail=.7)
LIM = dict(wer=.15, wps_min=2.0, wps_max=4.4, runaway=2.2)
EST_WPS = 3.3          # expected pace of the Adam clone (roblox-town takes: 3.6-3.8 words/s whole-script; per sentence slower)
TRIES = 4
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


def sentences(line):
    return [s for s in re.split(r'(?<=[.!?])\s+', line.strip()) if s]


def check(text, a, heard):
    n = len(nk.norm_words(text)); d = len(a) / SR
    m = dict(dur=round(d, 3), wps=round(n / max(d, .1), 2), wer=round(nk.wer(text, heard), 3), gap=round(nk.longest_gap(a), 2))
    m['flags'] = [f for f, bad in (('words', m['wer'] > LIM['wer']), ('slow', m['wps'] < LIM['wps_min']), ('fast', m['wps'] > LIM['wps_max']),
                                   ('runaway', d > LIM['runaway'] * n / EST_WPS + .6)) if bad]
    m['score'] = m['wer'] * 3 + len(m['flags'])
    return m


def make(vd):
    import numpy as np
    vd = Path(vd); out = vd / 'narration'; (out / 'lines').mkdir(parents=True, exist_ok=True)
    lines = [l.strip() for l in (vd / 'script.txt').read_text().splitlines() if l.strip()]
    assert lines and lines[0].lower().startswith('in this town'), 'BloxTown rule: the narration starts with "In this town"'
    pieces, words, spans, rep, t0 = [np.zeros(int(P['lead'] * SR), np.float32)], [], [], [], P['lead']
    tstart = time.time()
    for li, line in enumerate(lines):
        ss = sentences(line); line_s = t0
        for si, s in enumerate(ss):
            best = None
            for k in range(TRIES):
                t = time.time(); a = say(s, 1000 + 97 * li + 13 * si + k); gen = time.time() - t
                p = out / 'lines' / f'{li:02d}-{si}-try{k}.wav'; nk.write_wav(p, a)
                h = nk.transcribe([p])[0]; m = check(s, a, h['text']); m.update(text=s, heard=h['text'], file=p.name, seed=1000 + 97 * li + 13 * si + k,
                                                                           gen_s=round(gen, 1), rtf=round(gen / max(len(a) / SR, .1), 2))
                print(f"line {li}.{si} try {k}: {m['dur']} s, {m['wps']} w/s, wer {m['wer']}, flags {m['flags']}, rtf {m['rtf']}", file=sys.stderr)
                if best is None or m['score'] < best[1]['score']: best = (a, m, h)
                if not m['flags']: break
            a, m, h = best; d = len(a) / SR
            tt = nk.script_times(s, h['words'], d)
            words += [dict(w=w, s=round(x + t0, 3), e=round(y + t0, 3), line=li) for w, (x, y) in zip(s.split(), tt)]
            pieces.append(a); t0 += d
            gap = P['tail'] if (li == len(lines) - 1 and si == len(ss) - 1) else P['inner'] if si < len(ss) - 1 else P['line']
            pieces.append(np.zeros(int(round(gap * SR)), np.float32)); m['tries'] = int(m['file'].split('try')[1][0]) + 1
            rep.append(m)
            if si == len(ss) - 1: spans.append(dict(text=line, s=round(line_s, 3), e=round(t0, 3)))
            t0 += gap
    raw = out / 'voice.raw.wav'; nk.write_wav(raw, np.concatenate(pieces))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000', str(out / 'voice.wav')], check=True)
    raw.unlink()
    for f in (out / 'lines').glob('*-try*.wav'):
        if f.name not in {m['file'] for m in rep}: f.unlink()
    n = sum(len(l.split()) for l in lines)
    (out / 'words.json').write_text(json.dumps(dict(words=words, lines=spans), indent=1))
    (out / 'report.json').write_text(json.dumps(dict(engine='qwen3-tts', model='Qwen/Qwen3-TTS-12Hz-0.6B-Base', device='cpu float32',
        voice='adam (owner ElevenLabs reference clone)', pauses=P, limits=LIM, duration=round(t0, 2), wps_overall=round(n / t0, 2),
        wall_s=round(time.time() - tstart), flagged=[i for i, m in enumerate(rep) if m['flags']], sentences=rep), indent=1))
    print(f'qwen/adam: {t0:.2f} s, {n / t0:.2f} words/s, {len(rep)} sentences, flagged {[i for i, m in enumerate(rep) if m["flags"]]}, '
          f'{time.time() - tstart:.0f} s wall')


def bench():
    t = time.time(); a = say('In this town, the streetlights hum a little song at midnight.', 7); g = time.time() - t
    print(f'bench: {len(a) / SR:.2f} s of audio in {g:.1f} s (rtf {g / max(len(a) / SR, .1):.2f}; includes model load on first call)')
    t = time.time(); a = say('Nobody knows who taught them the tune.', 8); g = time.time() - t
    print(f'bench warm: {len(a) / SR:.2f} s of audio in {g:.1f} s (rtf {g / max(len(a) / SR, .1):.2f})')


if __name__ == '__main__':
    if sys.argv[1:2] == ['make']: make(sys.argv[2])
    elif sys.argv[1:2] == ['bench']: bench()
    else: sys.exit(__doc__)
