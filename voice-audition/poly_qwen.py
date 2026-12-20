#!/usr/bin/env python3
"""Poly Jitter narrator auditions (2026-12-20): expressive voices from Qwen3-TTS (Apache-2.0, free, CPU on the GitHub runner).

The owner found the Kokoro daniel read flat. Qwen3-TTS takes a natural-language instruction for timbre, emotion and pace:
VoiceDesign (1.7B) makes a voice from a description; CustomVoice (1.7B) has fixed speakers (Ryan, Aiden) plus a style
instruction. Each take reads the same text (the first five lines of "The Dragons Before Lindisfarne") in ONE call, so the
voice stays the same through the take. Up to 3 seeds; kept when whisper's word error <= 0.15 and the pace is 1.9-3.8
words/s, otherwise the best try is kept and flagged.

    python3 voice-audition/poly_qwen.py <take id> <out dir>     # writes <take>.wav and <take>.json
"""
import json, re, sys, time
from pathlib import Path

TEXT = [
    "Fiery dragons flew over northern England in seven ninety-three, later writers said.",
    "A great famine followed.",
    "Then Viking raiders landed on Lindisfarne.",
    "It was an island monastery, home to the shrine of Saint Cuthbert.",
    "They stripped its church and spilled the blood of priests around the altar.",
]
DELIVERY = ("Tell it like a gripping story for a short history video: clear and easy to follow, natural rises and falls, "
            "a sense of wonder on the dragons, dread building toward the raid, grave and quiet on the violence.")
TAKES = {
    'vd-storyteller-uk': ('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign', None,
        "British male storyteller in his forties, warm rich baritone, like a gripping history podcast host. "
        "Crisp diction, expressive and engaged, a hint of wry amusement, never theatrical or shouting, medium-fast pace. " + DELIVERY),
    'vd-explainer-us': ('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign', None,
        "American male in his late twenties, bright clear voice, an enthusiastic history YouTuber who loves surprising facts. "
        "Lively rhythm, curious and animated, very easy to understand, medium-fast pace. " + DELIVERY),
    'vd-epic-deep': ('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign', None,
        "Deep, slightly gravelly older male narrator, like a restrained epic movie trailer or a fantasy game intro. "
        "Slow, deliberate, dramatic pauses, awe in his voice, ominous on dark events. " + DELIVERY),
    'vd-fireside-uk': ('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign', None,
        "Friendly British male in his thirties telling a story to friends by a campfire. Conversational and warm, "
        "playful on odd details, serious on tragic moments, natural and human. " + DELIVERY),
    'cv-ryan': ('Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice', 'Ryan', DELIVERY),
    'cv-aiden': ('Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice', 'Aiden', DELIVERY),
}
SEEDS = (11, 22, 33)
LIM = dict(wer=.15, wps_min=1.9, wps_max=3.8)


def norm(s):
    return re.sub(r"[^a-z0-9' ]+", ' ', s.lower().replace('-', ' ')).split()


def wer(ref, hyp):
    r, h = norm(ref), norm(hyp)
    d = list(range(len(h) + 1))
    for i in range(1, len(r) + 1):
        prev, d[0] = d[0], i
        for j in range(1, len(h) + 1):
            cur = min(d[j] + 1, d[j - 1] + 1, prev + (r[i - 1] != h[j - 1]))
            prev, d[j] = d[j], cur
    return d[len(h)] / max(1, len(r))


def main(take, out):
    import numpy as np, soundfile as sf, torch
    from qwen_tts import Qwen3TTSModel
    from faster_whisper import WhisperModel
    out = Path(out); out.mkdir(parents=True, exist_ok=True)
    repo, speaker, instruct = TAKES[take]
    torch.set_num_threads(max(1, __import__('os').cpu_count() or 4))
    t0 = time.time()
    m = Qwen3TTSModel.from_pretrained(repo, device_map='cpu', dtype=torch.float32)
    print(f'{take}: loaded {repo} in {time.time() - t0:.0f} s', flush=True)
    wh = WhisperModel('base.en', device='cpu', compute_type='int8')
    text = ' '.join(TEXT); n_words = len(norm(text)); tries = []
    for seed in SEEDS:
        torch.manual_seed(seed); np.random.seed(seed)
        t = time.time()
        kw = dict(text=text, language='English', instruct=instruct, max_new_tokens=12 * 45)
        wavs, sr = m.generate_custom_voice(speaker=speaker, **kw) if speaker else m.generate_voice_design(**kw)
        a = np.asarray(wavs[0], dtype=np.float32); dur = len(a) / sr
        p = out / f'{take}-seed{seed}.wav'; sf.write(p, a, sr)
        heard = ' '.join(s.text for s in wh.transcribe(str(p), language='en', beam_size=5)[0]).strip()
        r = dict(seed=seed, file=p.name, dur=round(dur, 2), wps=round(n_words / dur, 2), wer=round(wer(text, heard), 3),
                 heard=heard, secs=round(time.time() - t))
        r['ok'] = r['wer'] <= LIM['wer'] and LIM['wps_min'] <= r['wps'] <= LIM['wps_max']
        print(json.dumps(r), flush=True); tries.append(r)
        if r['ok']:
            break
    best = next((r for r in tries if r['ok']), min(tries, key=lambda r: r['wer']))
    (out / f'{take}.wav').write_bytes((out / best['file']).read_bytes())
    (out / f'{take}.json').write_text(json.dumps(dict(take=take, model=repo, speaker=speaker, instruct=instruct, text=TEXT,
                                                      kept=best, tries=tries, flagged=not best['ok']), indent=1))
    print(f"{take}: kept seed {best['seed']} ({'ok' if best['ok'] else 'FLAGGED'})")


if __name__ == '__main__':
    assert len(sys.argv) == 3 and sys.argv[1] in TAKES, f'usage: poly_qwen.py <{"|".join(TAKES)}> <out dir>'
    main(*sys.argv[1:])
