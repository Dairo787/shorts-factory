#!/usr/bin/env python3
"""BloxTown narration on the GitHub runner: the approved "Adam" voice = Qwen3-TTS 0.6B Base voice clone of the owner's
ElevenLabs Adam reference (adam-reference.mp3 + its transcript), the same recipe as roblox-town's qwen-0.6b-adam.wav
(Changelog 2026-12-09 (10)): the whole script in ONE generation, on CPU.

    python3 bloxtown-engine/voice/qwen_adam.py take <video dir> <seed>   # one take -> narration/takes/<seed>/ (runner matrix job)
    python3 bloxtown-engine/voice/qwen_adam.py pick <video dir>          # cleanest take -> narration/{voice.wav,words.json,report.json}; none clean: exit 1
    python3 bloxtown-engine/voice/qwen_adam.py make <video dir>          # TRIES takes one after another, then pick
    python3 bloxtown-engine/voice/qwen_adam.py bench                     # one short line, prints the real-time factor
    python3 bloxtown-engine/voice/qwen_adam.py selftest                  # sentence-end, gap and pick logic, no model

The script lines go in joined by newlines; the voice makes its own pauses (the owner heard our fixed per-sentence gaps
and a stop after "Old Mr." as a sentence end, 2026-12-23). Each take: quiet runs over 0.8 s become 0.45 s (roblox-town
voice.py rule), lead 0.25 s, tail 0.7 s, stretched to PACE words/s (ffmpeg rubberband, word times scale with it),
loudness -16 LUFS. The finished file is then measured with precheck.py's pause check (pause_faults).
Gate (owner 2026-12-24: "I dont understand why its so difficult for the narrator to speak normally"): a take is kept only
with zero sentences run together, zero hard pauses inside a sentence, whisper word error <= 0.08, pace 2.0-4.4 words/s and
length < 2.2x expected. 16 seeds run in parallel (a take is clean only 1-2 times in 8); the cleanest clean take wins (whisper gaps under 0.12 s at sentence
ends and rushed lines only rank). No clean take = no render and nothing kept: the script needs rewriting (STORY_GUIDE).
Word times: faster-whisper base.en over the whole take, matched to the WRITTEN words (helpers from agents/narrate_kokoro.py,
imported read-only). Output format = agents/narrate.py (words: w, s, e, line; lines: text, s, e).
Never edit pauses inside the voice: inserting silence at short sentence joins cut word tails (owner heard glitches at
"shoebox" and "not once", 2026-12-23). A take whose pauses are wrong needs another take.
Model: Qwen/Qwen3-TTS-12Hz-0.6B-Base (Apache-2.0), float32 on CPU, cached in ~/.cache/huggingface.
"""
from __future__ import annotations
import json, re, subprocess, sys, time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / 'agents'))
import narrate_kokoro as nk  # transcribe, script_times, wer, norm_words, write_wav, longest_gap, trim (read-only reuse)

SR = 24000
P = dict(lead=.25, tail=.7)   # only around the take: the voice makes its own pauses inside
LIM = dict(wer_take=.08, wps_min=2.0, wps_max=4.4, runaway=2.2)   # pauses: precheck.pause_faults gates every take
EST_WPS = 3.3          # expected pace of the Adam clone (roblox-town takes: 3.6-3.8 words/s whole-script; per sentence slower)
TRIES = 3
PACE = 3.72           # words/s the owner approved (2026-12-24): the old Inch take stretched to 95 %; 3.53 was too slow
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


# The transcriber writes digits and money ("$100", "15") where the script has words; both sides are spelled out before any
# word comparison, else a right read counts as wrong words (blind test video 3, 2026-12-25).
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = dict(zip(range(2, 10), 'twenty thirty forty fifty sixty seventy eighty ninety'.split()))
ORD = dict(one='first', two='second', three='third', five='fifth', eight='eighth', nine='ninth', twelve='twelfth')
NUMBER = re.compile(r'(\$)?(\d+)(?:\.(\d+))?(?:\s*(hundred|thousand|million|billion)\b)?(%|(?:st|nd|rd|th)\b)?', re.I)


def spell(n):
    if n < 20: return [ONES[n]]
    if n < 100: return [TENS[n // 10]] + ([ONES[n % 10]] if n % 10 else [])
    if n < 1000: return [ONES[n // 100], 'hundred'] + (spell(n % 100) if n % 100 else [])
    if n < 1_000_000: return spell(n // 1000) + ['thousand'] + (spell(n % 1000) if n % 1000 else [])
    return [str(n)]   # shortcut: a million and up written as digits stays digits; spell it when a story needs it


def _number(m):
    money, whole, frac, mult, suf = m.groups(); out = spell(int(whole))
    if suf and suf != '%':
        last = out[-1]
        return ' '.join(out[:-1] + [ORD.get(last) or (last[:-1] + 'ieth' if last[-1] == 'y' else last + 'th')])
    cents = frac if money and frac and not mult else None
    if frac and not cents: out += ['point'] + [ONES[int(d)] for d in frac]
    if mult: out.append(mult.lower())
    if money: out.append('dollar' if whole == '1' and not frac and not mult else 'dollars')
    if cents and int(cents): out += spell(int(cents.ljust(2, '0')[:2])) + ['cents']
    if suf == '%': out.append('percent')
    return ' '.join(out)


def said(text):
    """Numbers and money as a reader says them: "$100" -> "one hundred dollars", "15" -> "fifteen", "a hundred" -> "one hundred"."""
    t = re.sub(r'(?<=\d),(?=\d{3})', '', text)
    t = re.sub(r":00\b|\bo['\u2019]clock\b", '', t)                                       # "6:00" = "six o'clock" = "six"
    t = re.sub(r'\b([ap])\.m\b\.?', r'\1m', re.sub(r'(?<=\d)(?=[ap]\.?m\b)', ' ', t, flags=re.I), flags=re.I)
    t = NUMBER.sub(_number, t)
    return re.sub(r'\ba (?=(?:hundred|thousand|million|billion|dollar)\b)', 'one ', t, flags=re.I)


def spoken(words):
    """Whisper words with each written number split into its spoken words (time shared), so script_times can match them."""
    out = []
    for w in words:
        parts = said(w['w']).split() if re.search(r'\d', w['w']) else [w['w']]
        step = (w['e'] - w['s']) / max(len(parts), 1)
        out += [dict(w=p, s=w['s'] + step * k, e=w['s'] + step * (k + 1)) for k, p in enumerate(parts)]
    return out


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
    tt = nk.script_times(text, spoken(heard['words']), d)
    li = [i for i, l in enumerate(lines) for _ in l.split()]
    m = dict(dur=round(d, 3), wps=round(n / max(d, .1), 2), wer=round(nk.wer(said(text), said(heard['text'])), 3), gap=round(nk.longest_gap(a), 2))
    runon = [' '.join(toks[max(0, k - 2):k + 3]) for k in range(n - 1) if sentence_end(toks[k]) and tt[k + 1][0] - tt[k][1] < .12]
    pace = {}
    for k in range(n): pace.setdefault(li[k], []).append(k)
    lw = {i: len(ks) / max(tt[ks[-1]][1] - tt[ks[0]][0], .1) for i, ks in pace.items() if len(ks) >= 4}
    med = float(np.median(list(lw.values()))) if lw else 0
    rushed = [i for i, w in lw.items() if w > 1.5 * med]
    m.update(runon=runon, rushed_lines=rushed)
    m['flags'] = [f for f, bad in (('words', m['wer'] > LIM['wer_take']), ('slow', m['wps'] < LIM['wps_min']), ('fast', m['wps'] > LIM['wps_max']),
                                   ('runaway', d > LIM['runaway'] * n / EST_WPS + .6)) if bad]
    # rushed only ranks takes: the owner's approved one-take Inch voice has 1 run-on and 2 fast lines by this measure
    m['score'] = m['wer'] * 10 + len(m['flags']) + .3 * len(runon) + .3 * len(rushed)
    return m, tt


def take(vd, seed):
    """One whole-script take with this seed, finished exactly as it would ship (lead/tail, loudness, PACE), then measured
    with precheck.py's pause check. -> narration/takes/<seed>/{voice.wav, words.json, take.json}. Runs in parallel on the
    runner (one matrix job per seed); pick() then keeps the cleanest. The voice makes its own pauses: nothing is cut or
    inserted inside it (the owner heard glitches when we did, 2026-12-23)."""
    import numpy as np
    sys.path.insert(0, str(HERE.parent)); import precheck
    vd = Path(vd); out = vd / 'narration' / 'takes' / str(seed); out.mkdir(parents=True, exist_ok=True)
    lines = [l.strip() for l in (vd / 'script.txt').read_text().splitlines() if l.strip()]
    assert lines and lines[0].lower().startswith('in this town'), 'BloxTown rule: the narration starts with "In this town"'
    t = time.time(); a = shorten_gaps(say('\n'.join(lines), seed)); gen = time.time() - t
    p = out / 'raw.wav'; nk.write_wav(p, a)
    h = nk.transcribe([p])[0]; m, tt = check(lines, a, h); p.unlink()
    li = [i for i, l in enumerate(lines) for _ in l.split()]; toks = ' '.join(lines).split(); L = P['lead']
    T = tempo(len(toks), len(a) / SR)
    words = [dict(w=w, s=round((x + L) / T, 3), e=round((y + L) / T, 3), line=i) for w, (x, y), i in zip(toks, tt, li)]
    full = np.concatenate([np.zeros(int(L * SR), np.float32), a, np.zeros(int(P['tail'] * SR), np.float32)])
    raw = out / 'voice.raw.wav'; nk.write_wav(raw, full)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-af', f'loudnorm=I=-16:TP=-1.5:LRA=11,rubberband=tempo={T}', '-ar', '48000', str(out / 'voice.wav')], check=True)
    raw.unlink()
    (out / 'words.json').write_text(json.dumps(dict(words=words, lines=spans(words, lines)), indent=1))
    faults, joins = precheck.pause_faults(out / 'voice.wav', words)
    # the publish check's own word test, on the finished file: a take with an added or wrong word is never kept
    precheck.transcribe(out / 'voice.wav', out / 'heard.json'); nk._eng.pop('w', None)
    missed = [f'script says "{x or "-"}", voice heard as "{y or "-"}"' for _, _, x, y in
              precheck.confirmed(' '.join(lines), [t['text'] for t in json.loads((out / 'heard.json').read_text())['takes']])]
    if missed: m['flags'].append('misheard'); m['score'] += 1; m['misheard'] = missed
    m.update(heard=h['text'], seed=seed, gen_s=round(gen, 1), rtf=round(gen / max(len(a) / SR, .1), 2), tempo=T,
             duration=round(len(full) / SR / T, 2), faults=faults, clean=not faults and not m['flags'], joins=joins)
    (out / 'take.json').write_text(json.dumps(m, indent=1))
    print(f"take {seed}: {m['duration']} s, {m['wps']} w/s, wer {m['wer']}, flags {m['flags']}, pause faults {len(faults)}, rtf {m['rtf']}")
    for f in faults: print(f'  - {f}')


def pick(vd):
    """Keep the cleanest take in narration/takes/ as narration/{voice.wav, words.json, report.json}. Clean = no run-together
    sentences, no hard pause inside a sentence (precheck.py's measure, on the finished file) and no other flag. No clean
    take: exit 1 with every take's faults. A flagged take is never kept (lie-alert shipped with 3 run-ons, 2026-12-24)."""
    import shutil
    vd = Path(vd); nd = vd / 'narration'
    sys.path.insert(0, str(HERE.parent)); import precheck
    takes = [(json.loads(f.read_text()), f.parent) for f in sorted(nd.glob('takes/*/take.json'))]
    rep = [{k: v for k, v in m.items() if k != 'joins'} for m, _ in takes]
    clean = sorted(((m['score'], m['seed'], d) for m, d in takes if m['clean']), key=lambda x: x[:2])
    summary = dict(engine='qwen3-tts', model='Qwen/Qwen3-TTS-12Hz-0.6B-Base', device='cpu float32', mode='one take, best clean of parallel seeds',
                   voice='adam (owner ElevenLabs reference clone)', pauses=P, limits=LIM, gate=dict(run_together_min_ms=round(precheck.JOIN['pause'] * 1000), mid_pause_max_ms=precheck.MID_PAUSE),
                   tried=len(takes), clean=len(clean), takes=rep)
    (nd / 'takes.json').write_text(json.dumps(dict(summary, joins={m['seed']: m['joins'] for m, _ in takes}), indent=1))
    if not clean:
        print(f'::error::no clean take: {len(takes)} tried, 0 clean. Nothing is rendered or kept. Run again with another seed_base (e.g. 2000); if that fails too, rewrite the sentences below (STORY_GUIDE "Narration").')
        for m, _ in takes: print(f"take {m['seed']}: flags {m['flags']}, faults {m['faults']}")
        sys.exit(1)
    _, seed, d = clean[0]; m = next(m for m, x in takes if x == d)
    shutil.copy(d / 'voice.wav', nd / 'voice.wav'); shutil.copy(d / 'words.json', nd / 'words.json')
    n = len(json.loads((d / 'words.json').read_text())['words'])
    (nd / 'report.json').write_text(json.dumps(dict(summary, kept=seed, tempo=m['tempo'], duration=m['duration'], wps_overall=round(n / m['duration'], 2),
                                                    flagged=[]), indent=1))
    shutil.rmtree(nd / 'takes')
    print(f"kept take {seed} of {len(takes)} ({len(clean)} clean): {m['duration']} s, {n / m['duration']:.2f} words/s")


def make(vd):
    """Local/sequential form of the runner's matrix: TRIES seeds one after another, then pick()."""
    for k in range(TRIES): take(vd, 1000 + k)
    pick(vd)


def selftest():
    import numpy as np
    assert not sentence_end('Mr.') and not sentence_end('"Dr.') and sentence_end('lied.') and sentence_end('fine."') and sentence_end('me?')
    assert not sentence_end('town,') and sentence_end('Max.')
    tone = np.sin(np.arange(SR) / SR * 2 * np.pi * 200).astype(np.float32)
    a = np.concatenate([tone, np.zeros(int(1.5 * SR), np.float32), tone, np.zeros(int(.3 * SR), np.float32), tone])
    b = shorten_gaps(a); assert abs(len(b) / SR - (3 + .45 + .3)) < .05, len(b) / SR
    assert said('$100 and $1,000, I was 15.') == 'one hundred dollars and one thousand dollars, I was fifteen.'
    assert said('a hundred, $1, 1st, 21st, 6:00 PM, 6pm, 50%') == 'one hundred, one dollar, first, twenty first, six PM, six pm, fifty percent'
    assert nk.wer(said('one hundred dollars at fifteen'), said('$100 at 15')) == 0 and nk.wer(said('only three coins'), said('only 30 coins')) > .3
    w = spoken([dict(w='$100.', s=1.0, e=1.9)]); assert [x['w'] for x in w] == ['one', 'hundred', 'dollars.'] and abs(w[-1]['e'] - 1.9) < 1e-9
    assert tempo(291, 74.13) == .948 and tempo(300, 70) == .92 and tempo(200, 70) == 1.08
    import tempfile
    with tempfile.TemporaryDirectory() as d:   # pick keeps only a clean take; with none clean it exits 1 and keeps nothing
        def fake(seed, clean, score):
            t = Path(d) / 'narration' / 'takes' / str(seed); t.mkdir(parents=True)
            (t / 'voice.wav').write_bytes(b'w%d' % seed); (t / 'words.json').write_text(json.dumps(dict(words=[dict(w='a')] * 10)))
            (t / 'take.json').write_text(json.dumps(dict(seed=seed, clean=clean, score=score, flags=[], faults=[] if clean else ['x'], tempo=1, duration=5, joins=[])))
        fake(1, False, 0); fake(2, True, .5); fake(3, True, .2)
        pick(d); assert (Path(d) / 'narration' / 'voice.wav').read_bytes() == b'w3' and not (Path(d) / 'narration' / 'takes').exists()
        (Path(d) / 'narration' / 'voice.wav').unlink(); fake(4, False, 0)
        try: pick(d); raise AssertionError('pick kept a flagged take')
        except SystemExit as e: assert e.code == 1 and not (Path(d) / 'narration' / 'voice.wav').exists()
    print('selftest ok')


def bench():
    t = time.time(); a = say('In this town, the streetlights hum a little song at midnight.', 7); g = time.time() - t
    print(f'bench: {len(a) / SR:.2f} s of audio in {g:.1f} s (rtf {g / max(len(a) / SR, .1):.2f}; includes model load on first call)')
    t = time.time(); a = say('Nobody knows who taught them the tune.', 8); g = time.time() - t
    print(f'bench warm: {len(a) / SR:.2f} s of audio in {g:.1f} s (rtf {g / max(len(a) / SR, .1):.2f})')


if __name__ == '__main__':
    if sys.argv[1:2] == ['make']: make(sys.argv[2])
    elif sys.argv[1:2] == ['take']: take(sys.argv[2], int(sys.argv[3]))
    elif sys.argv[1:2] == ['pick']: pick(sys.argv[2])
    elif sys.argv[1:2] == ['bench']: bench()
    elif sys.argv[1:2] == ['selftest']: selftest()
    else: sys.exit(__doc__)
