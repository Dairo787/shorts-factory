#!/usr/bin/env python3
"""Poly Jitter narration with Qwen3-TTS 1.7B CustomVoice (Apache-2.0, free, CPU on the GitHub runner).

The owner's trial of audition 05 (2026-12-20, voice-lab/auditions-poly-jitter-2026-12-20): speaker "Ryan" plus a written
storytelling instruction, because the Kokoro read sounded flat. The script is read in chunks split at its <pause> markers
(one call per chunk, like the audition, so the delivery carries across lines), sped up by SPEED; each chunk up to 3 seeds, kept when whisper's
word error <= 0.15 and the pace is 2.1-3.6 words/s, else the best try is kept and flagged. Word times: faster-whisper base.en
matched to the WRITTEN words (agents/narrate_kokoro.py helpers, read-only). Output = narrate_kokoro.py's format.

    python3 low-poly/engine/narrate_qwen.py make low-poly/<slug> [speaker]      # speaker default: ryan
"""
import json, re, subprocess, sys, time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'agents'))
import narrate_kokoro as nk  # norm_words, wer, transcribe, script_times, parse_script, apply_lexicon, write_wav, trim

MODEL = 'Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice'
INSTRUCT = ("Tell it like a gripping story for a short history video, at a brisk, lively pace that never drags: clear and easy "
            "to follow, natural rises and falls, expressive and engaged, a sense of wonder on surprising moments, tension building "
            "toward the turn, serious but still moving forward on violence or death.")
SPEED = 1.15   # ffmpeg atempo (pitch kept): the owner found the 2026-12-20 trial (1.97 words/s, 58 s) slow and boring
SR = 24000
P = dict(lead=.2, chunk=.35, tail=.6)
LIM = dict(wer=.15, wps_min=2.3, wps_max=3.8)   # after SPEED
SEEDS = (22, 11, 33)   # 22 first: the kept audition take
_m = {}


def say(text, speaker, seed):
    import numpy as np, torch
    if 'm' not in _m:
        from qwen_tts import Qwen3TTSModel
        torch.set_num_threads(max(1, __import__('os').cpu_count() or 4))
        _m['m'] = Qwen3TTSModel.from_pretrained(MODEL, device_map='cpu', dtype=torch.float32)
    torch.manual_seed(seed); np.random.seed(seed)
    cap = int(12 * (len(nk.norm_words(text)) / 1.8 + 2))   # 12 codec frames/s; stops a runaway take below 1.8 words/s
    wavs, sr = _m['m'].generate_custom_voice(text=text, language='English', speaker=speaker, instruct=INSTRUCT, max_new_tokens=cap)
    a = np.asarray(wavs[0], np.float32).reshape(-1)
    if sr != SR:
        import librosa
        a = librosa.resample(a, orig_sr=sr, target_sr=SR).astype(np.float32)
    return speed_up(nk.trim(a, -42))


def speed_up(a):
    import tempfile
    with tempfile.TemporaryDirectory() as d:
        i, o = f'{d}/i.wav', f'{d}/o.wav'; nk.write_wav(i, a)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', i, '-af', f'atempo={SPEED}', '-ar', str(SR), o], check=True)
        return nk.read_wav(o)


def make(vd, speaker='ryan'):
    import numpy as np
    vd = Path(vd); out = vd / 'narration'; (out / 'lines').mkdir(parents=True, exist_ok=True)
    lines, _, extra = nk.parse_script((vd / 'script.txt').read_text())
    chunks, cur = [], []
    for i, l in enumerate(lines):
        cur.append(i)
        if extra[i] > 0 or i == len(lines) - 1: chunks.append((cur, extra[i])); cur = []
    spk = speaker.capitalize(); pieces = [np.zeros(int(P['lead'] * SR), np.float32)]; words, spans, rep, t0 = [], [], [], P['lead']
    tstart = time.time()
    for ci, (idx, pause) in enumerate(chunks):
        text = ' '.join(nk.apply_lexicon(lines[i]) for i in idx); best = None
        for k, seed in enumerate(SEEDS):
            t = time.time(); a = say(text, spk, seed); gen = time.time() - t
            p = out / 'lines' / f'chunk{ci}-seed{seed}.wav'; nk.write_wav(p, a)
            h = nk.transcribe([p])[0]; d = len(a) / SR; n = len(nk.norm_words(text))
            m = dict(chunk=ci, lines=idx, seed=seed, file=p.name, dur=round(d, 2), wps=round(n / d, 2), wer=round(nk.wer(text, h['text']), 3),
                     heard=h['text'], gen_s=round(gen))
            m['flags'] = [f for f, bad in (('words', m['wer'] > LIM['wer']), ('slow', m['wps'] < LIM['wps_min']), ('fast', m['wps'] > LIM['wps_max'])) if bad]
            print(f"chunk {ci} seed {seed}: {m['dur']} s, {m['wps']} w/s, wer {m['wer']}, flags {m['flags']}, {m['gen_s']} s", file=sys.stderr, flush=True)
            if best is None or (m['wer'] * 3 + len(m['flags'])) < (best[1]['wer'] * 3 + len(best[1]['flags'])): best = (a, m, h)
            if not m['flags']: break
        a, m, h = best; d = len(a) / SR
        written = ' '.join(lines[i] for i in idx)
        tt = nk.script_times(written, h['words'], d)
        toks = [(w, li) for li in idx for w in lines[li].split()]
        for (w, li), (x, y) in zip(toks, tt): words.append(dict(w=w, s=round(x + t0, 3), e=round(y + t0, 3), line=li))
        pieces.append(a); t0 += d
        gap = P['tail'] if ci == len(chunks) - 1 else P['chunk'] + pause
        pieces.append(np.zeros(int(round(gap * SR)), np.float32)); rep.append(m); t0 += gap
    for li, l in enumerate(lines):
        ws = [w for w in words if w['line'] == li]
        spans.append(dict(text=l, s=ws[0]['s'], e=ws[-1]['e']))
    raw = out / 'voice.raw.wav'; nk.write_wav(raw, np.concatenate(pieces))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000', str(out / 'voice.wav')], check=True)
    raw.unlink()
    for f in (out / 'lines').glob('chunk*-seed*.wav'):
        if f.name not in {m['file'] for m in rep}: f.unlink()
    n = sum(len(nk.norm_words(l)) for l in lines)
    (out / 'words.json').write_text(json.dumps(dict(words=words, lines=spans), indent=1))
    (out / 'report.json').write_text(json.dumps(dict(engine='qwen3-tts', model=MODEL, speaker=spk, instruct=INSTRUCT, speed=SPEED, device='cpu float32',
        pauses=P, limits=LIM, duration=round(t0, 2), wps_overall=round(n / t0, 2), wall_s=round(time.time() - tstart),
        flagged=[m['chunk'] for m in rep if m['flags']], chunks=rep), indent=1))
    print(f"qwen/{spk}: {t0:.2f} s, {n / t0:.2f} words/s, {len(rep)} chunks, flagged {[m['chunk'] for m in rep if m['flags']]}, {time.time() - tstart:.0f} s wall")


if __name__ == '__main__':
    if sys.argv[1:2] == ['make'] and len(sys.argv) in (3, 4): make(*sys.argv[2:])
    else: sys.exit(__doc__)
