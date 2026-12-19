#!/usr/bin/env python3
"""Kokoro narration on GitHub Actions (free, local to the runner): script.txt -> narration/{voice.wav,words.json,report.json,lines/}.

    python3 agents/narrate_kokoro.py make <video dir> --profile fenrir-michael|george|daniel
    python3 agents/narrate_kokoro.py estimate <video dir> --profile ...   # silent stand-in for still checks (no model)
    python3 agents/narrate_kokoro.py verify [profile ...]                  # the approved takes reproduce within 2 ms
    python3 agents/narrate_kokoro.py selftest                              # pure-Python checks, no model

Port of the owner-approved Kokoro profiles in voice-lab/narrator.py + voices.json (2026-12-11):
  fenrir-michael  am_fenrir:0.5 + am_michael:0.5 style blend, speed 1.05, trim at -60 dB  (kurzgesagt, minecraft)
  george          bm_george, speed 1.13, no trim, lead 0.20 s                               (was low-poly)
  daniel          bm_daniel, speed 1.05, no trim, pauses as george                          (low-poly, owner 2026-12-19)
Both: kokoro-v1.0.onnx (fp32) + voices-v1.0.bin, one synthesis per script line, explicit pauses (sentence and question
0.12 s, paragraph 0.62 s, tail 0.5 s, plus any <pause s>), lexicon (voice-lab/lexicon.json), -16 LUFS at 48 kHz.
Word times: faster-whisper base.en (int8, CPU) per line, as narrator.py does, matched to the WRITTEN words.
QC per line (pace, whisper word error, longest silence) is reported only: Kokoro is deterministic and the profiles
lock the speed, so narrator.py never retries either. Not ported: the pitch check (report-only there too).
Models (env KOKORO_DIR, default ~/.cache/kokoro) come from the public kokoro-onnx release and are hash-checked.
Output format = agents/narrate.py (words: w, s, e, line; lines: text, s, e).
"""
from __future__ import annotations
import difflib, hashlib, json, os, re, subprocess, sys, urllib.request, wave
from pathlib import Path

SR = 24000
REL = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
FILES = {'kokoro-v1.0.onnx': '7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5',
         'voices-v1.0.bin': 'bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d'}
LEXICON = {'1938': 'nineteen thirty-eight'}  # = voice-lab/lexicon.json
PROFILES = {  # = voice-lab/voices.json; change only with an owner decision
    'fenrir-michael': dict(voice='am_fenrir:0.5,am_michael:0.5', speed=1.05, trim=True, trim_db=-60, est_wps=3.14,
                           pauses=dict(sentence=.12, question=.12, paragraph=.62, lead=.15, tail=.5)),
    'george': dict(voice='bm_george', speed=1.13, trim=False, trim_db=-42, est_wps=2.84,
                   pauses=dict(sentence=.12, question=.12, paragraph=.62, lead=.2, tail=.5)),
    'daniel': dict(voice='bm_daniel', speed=1.05, trim=False, trim_db=-42, est_wps=2.87,  # owner pick 2026-12-19 (Changelog 106)
                   pauses=dict(sentence=.12, question=.12, paragraph=.62, lead=.2, tail=.5)),
}
STYLE_PROFILE = {'low-poly': 'daniel'}  # style-narrators.json; kurzgesagt and minecraft moved to Inworld Bryce (Changelog 101)
LIMITS = dict(wps_max=3.4, wps_min=1.9, wer_max=0.15, gap_max=0.9)  # narrator.py LIMITS (pitch not ported)
# Reference takes (voice-lab/<profile>-reference.json): trimmed line lengths (fenrir-michael), line ends (george),
# untrimmed line lengths on the Pig War audition lines (daniel; voices.json daniel.reproduce, GitHub run 50543667831).
REF = {
    'fenrir-michael': [('Every time you crack your knuckles, you are making a bubble.', 2.859), ('Not breaking a bone. Not grinding cartilage.', 2.6084),
                       ('Your joints sit in a slippery fluid.', 1.7698), ('Pull them apart fast enough, and the pressure drops so low that a gas cavity snaps open inside.', 5.8903),
                       ('That sudden pop is the sound.', 1.571), ("And that's why you can't crack the same knuckle twice in a row: the gas needs about twenty minutes to dissolve back.", 6.6815)],
    'george': [('A non-stick pan coating was first used in the atomic bomb project.', 4.573, 0), ('The project needed something a corrosive uranium gas could not eat.', 8.981, 0),
               ('Back in nineteen thirty-eight, Roy Plunkett and his assistant opened the valve of a gas cylinder.', 14.797, 0),
               ('Nothing came out, yet the cylinder still weighed as much as when it was full.', 19.077, 0), ('So they cut the cylinder open.', 21.096, 0),
               ('The gas inside had turned into a white powder.', 24.267, .5), ('Almost nothing stuck to it, and even the uranium gas could not eat it.', 29.132, 0),
               ('That was what the bomb project needed for valves and seals.', 32.623, 0), ('Years later, because almost nothing stuck to it, the powder ended up on frying pans.', 37.841, 0)],
    'daniel': [('An American farmer shot a pig, and it nearly started a war with Britain.', 3.989),
                 ('In eighteen fifty-nine, Britain and America both claimed his island.', 3.861),
                 ('The pig belonged to a British company, and officials threatened to arrest the farmer.', 4.373),
                 ('That summer, the army sent soldiers to protect the American settlers.', 3.733),
                 ('Britain answered by sending warships to the island.', 2.731),
                 ('By late August, more than four hundred American soldiers faced them with cannons.', 4.331),
                 ('But the British admiral would not fight over a pig.', 2.667),
                 ('Instead, both sides camped at opposite ends of the island for twelve years.', 3.968),
                 ("Germany's emperor was asked to judge, and in eighteen seventy-two he ruled for America.", 4.971),
                 ('The only casualty of the Pig War was the pig.', 2.773)],
}
KDIR = Path(os.environ.get('KOKORO_DIR', Path.home() / '.cache' / 'kokoro'))
_eng = {}


# ---------- models ----------
def models():
    KDIR.mkdir(parents=True, exist_ok=True)
    for f, sha in FILES.items():
        p = KDIR / f
        if not p.exists():
            print(f'downloading {f}', file=sys.stderr); urllib.request.urlretrieve(REL + f, p.with_suffix('.part')); p.with_suffix('.part').rename(p)
        h = hashlib.sha256()
        with open(p, 'rb') as fh:
            for b in iter(lambda: fh.read(1 << 20), b''): h.update(b)
        if h.hexdigest() != sha: p.unlink(); sys.exit(f'{f}: sha256 mismatch (deleted; rerun to download again)')


def synth(voice, text, speed):
    """-> float32 mono at 24 kHz. Blend 'a:0.5,b:0.5' = weighted average of style vectors (as in the audition)."""
    import numpy as np
    if 'k' not in _eng:
        from kokoro_onnx import Kokoro
        models(); _eng['k'] = Kokoro(str(KDIR / 'kokoro-v1.0.onnx'), str(KDIR / 'voices-v1.0.bin'))
    k = _eng['k']; style = voice
    if ':' in voice:
        parts = [(v, float(w)) for v, w in (q.split(':') for q in voice.split(','))]
        style = sum(w * k.get_voice_style(v) for v, w in parts) / sum(w for _, w in parts)
    a, sr = k.create(text, voice=style, speed=speed, lang='en-gb' if voice.startswith('b') else 'en-us')
    assert sr == SR, sr
    return np.asarray(a, np.float32)


def trim(a, db=-42):
    import numpy as np
    env = np.convolve(np.abs(a), np.ones(240) / 240, 'same')
    on = np.where(env > 10 ** (db / 20) * max(np.abs(a).max(), 1e-6))[0]
    return a if not len(on) else a[max(0, on[0] - 240): on[-1] + 480]


def longest_gap(a, db=-38):
    import numpy as np
    fr = 480; n = len(a) // fr
    if n < 3: return 0.0
    rms = np.sqrt((a[:n * fr].reshape(n, fr) ** 2).mean(1)); quiet = rms < 10 ** (db / 20) * rms.max()
    best = cur = 0
    for q in quiet: cur = cur + 1 if q else 0; best = max(best, cur)
    return best * fr / SR


def transcribe(paths):
    """faster-whisper base.en, exactly narrator.py's settings (0.25 s padding against invented words at clip ends)."""
    import numpy as np
    from faster_whisper import WhisperModel, decode_audio
    if 'w' not in _eng: _eng['w'] = WhisperModel('base.en', device='cpu', compute_type='int8')
    out, PAD = [], 0.25
    for p in paths:
        a = decode_audio(str(p))
        a = np.concatenate([np.zeros(int(PAD * 16000), a.dtype), a, np.zeros(int(2 * PAD * 16000), a.dtype)])
        segs, _ = _eng['w'].transcribe(a, word_timestamps=True, language='en', beam_size=5, condition_on_previous_text=False)
        ws = [dict(w=w.word.strip(), s=round(max(0, w.start - PAD), 3), e=round(max(0, w.end - PAD), 3)) for s in segs for w in s.words]
        out.append(dict(text=' '.join(w['w'] for w in ws), words=ws))
    return out


# ---------- text and timing (pure Python) ----------
def norm_words(s):
    return re.findall(r"[a-z0-9']+", s.lower().replace('-', ' '))


def wer(ref, hyp):
    r, h = norm_words(ref), norm_words(hyp); d = list(range(len(h) + 1))
    for i in range(1, len(r) + 1):
        prev, d[0] = d[0], i
        for j in range(1, len(h) + 1): prev, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, prev + (r[i - 1] != h[j - 1]))
    return d[len(h)] / max(1, len(r))


def apply_lexicon(text, lex=LEXICON):
    for k, v in lex.items(): text = re.sub(rf'\b{re.escape(k)}\b', v, text)
    return text


def parse_script(text):
    lines, para_after, extra = [], [], []
    for s in text.split('\n'):
        m = re.search(r'\s*<pause ([0-9.]+)>\s*$', s)
        if m: s = s[:m.start()]
        if s.strip(): lines.append(s.strip()); para_after.append(False); extra.append(float(m.group(1)) if m else 0.0)
        elif lines: para_after[-1] = True
    return lines, para_after, extra


def script_times(text, heard, dur):
    """Times for the WRITTEN words of one line: whisper words matched in order, the rest interpolated; never decreasing."""
    toks = text.split(); a = [''.join(norm_words(t)) for t in toks]; b = [''.join(norm_words(h['w'])) for h in heard]
    out = [None] * len(toks)
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size): out[blk.a + k] = (heard[blk.b + k]['s'], heard[blk.b + k]['e'])
    i = 0
    while i < len(toks):
        if out[i]: i += 1; continue
        j = i
        while j < len(toks) and out[j] is None: j += 1
        s0 = out[i - 1][1] if i else 0.0
        s1 = max(out[j][0] if j < len(toks) else dur, s0 + 0.05 * (j - i))
        for k in range(i, j): out[k] = (s0 + (s1 - s0) * (k - i) / (j - i), s0 + (s1 - s0) * (k - i + 1) / (j - i))
        i = j
    for k in range(1, len(out)):
        if out[k][0] < out[k - 1][0]: out[k] = (out[k - 1][0] + 0.01, max(out[k][1], out[k - 1][0] + 0.02))
    return out


def gap_after(i, lines, para_after, extra, P):
    if i == len(lines) - 1: return P['tail']
    return (P['paragraph'] if para_after[i] else P['question'] if lines[i].endswith('?') else P['sentence']) + extra[i]


def flags(m):
    return [f for f, bad in (('fast', m['wps'] > LIMITS['wps_max']), ('slow', m['wps'] < LIMITS['wps_min']),
                             ('words', m['wer'] > LIMITS['wer_max']), ('gap', m['gap'] > LIMITS['gap_max'])) if bad]


def assemble(lines, para_after, extra, durs, heard, P):
    """-> (words, line spans, total length): lead pause, each line, then its gap; word times on the final timeline."""
    words, spans, t0 = [], [], P['lead']
    for i, t in enumerate(lines):
        tt = script_times(t, heard[i], durs[i])
        words += [dict(w=w, s=round(s + t0, 3), e=round(e + t0, 3), line=i) for w, (s, e) in zip(t.split(), tt)]
        spans.append(dict(text=t, s=round(t0, 3), e=round(t0 + durs[i], 3)))
        t0 += durs[i] + gap_after(i, lines, para_after, extra, P)
    return words, spans, t0


def write_wav(path, f32, sr=SR):
    import numpy as np
    pcm = (np.clip(f32, -1, 1) * 32767).astype('<i2').tobytes()
    with wave.open(str(path), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm)


def read_wav(path):
    import numpy as np
    with wave.open(str(path)) as w: return np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32767


# ---------- commands ----------
def make(vd, profile, estimate=False):
    pr, vd = PROFILES[profile], Path(vd); out = vd / 'narration'; (out / 'lines').mkdir(parents=True, exist_ok=True)
    P = pr['pauses']; lines, para_after, extra = parse_script((vd / 'script.txt').read_text())
    assert lines, 'script.txt is empty'
    if estimate:  # word length ~ letters, at the profile's measured pace (pauses included)
        durs, heard = [], []
        for t in lines:
            toks = t.split(); n = [len(''.join(norm_words(x))) + 2 for x in toks]; d = len(toks) / pr['est_wps'] - P['sentence']
            acc, hw = 0.0, []
            for x, k in zip(toks, n): hw.append(dict(w=x, s=acc, e=acc + d * k / sum(n))); acc += d * k / sum(n)
            durs.append(d); heard.append(hw)
        words, spans, total = assemble(lines, para_after, extra, durs, heard, P)
        with wave.open(str(out / 'voice.wav'), 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(48000); w.writeframes(b'\0\0' * int(total * 48000))
        (out / 'ESTIMATE').write_text('stand-in timing; GitHub replaces it with the real Kokoro take\n')
    else:
        import numpy as np
        paths = []
        for i, t in enumerate(lines):
            spoken = apply_lexicon(t)
            key = hashlib.sha1(json.dumps([profile, pr['voice'], spoken, pr['speed'], pr['trim'], pr['trim_db'], 'kokoro-v1.0.onnx']).encode()).hexdigest()[:12]
            p = out / 'lines' / f'{i:02d}-{key}.wav'
            if not p.exists():
                a = synth(pr['voice'], spoken, pr['speed']); write_wav(p, trim(a, pr['trim_db']) if pr['trim'] else a)
            paths.append(p)
        auds = [read_wav(p) for p in paths]; durs = [len(a) / SR for a in auds]
        hw = transcribe(paths); heard = [h['words'] for h in hw]
        words, spans, total = assemble(lines, para_after, extra, durs, heard, P)
        pieces = [np.zeros(int(round(P['lead'] * SR)), np.float32)]
        for i, a in enumerate(auds): pieces += [a, np.zeros(int(round(gap_after(i, lines, para_after, extra, P) * SR)), np.float32)]
        raw = out / 'voice.raw.wav'; write_wav(raw, np.concatenate(pieces))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000',
                        str(out / 'voice.wav')], check=True)
        raw.unlink(); (out / 'ESTIMATE').unlink(missing_ok=True)
        sents = []
        for i, t in enumerate(lines):
            m = dict(text=t, file=paths[i].name, dur=round(durs[i], 3), wps=round(len(norm_words(t)) / durs[i], 2),
                     wer=round(wer(t, hw[i]['text']), 3), gap=round(longest_gap(auds[i]), 2), heard=hw[i]['text'])
            m['flags'] = flags(m); sents.append(m)
        rep = dict(engine='kokoro', profile=profile, voice=pr['voice'], speed=pr['speed'], model='kokoro-v1.0.onnx', pauses=P,
                   lexicon=LEXICON, limits=LIMITS, duration=round(total, 2),
                   wps_overall=round(sum(len(norm_words(t)) for t in lines) / total, 2),
                   flagged=[i for i, s in enumerate(sents) if s['flags']], sentences=sents)
        (out / 'report.json').write_text(json.dumps(rep, indent=1))
    (out / 'words.json').write_text(json.dumps(dict(words=words, lines=spans), indent=1))
    wps = sum(len(t.split()) for t in lines) / total
    print(f"{'estimate' if estimate else 'kokoro'}/{profile}: {total:.2f} s, {wps:.2f} words/s, {len(lines)} lines"
          + ('' if estimate else f", flagged {rep['flagged']}"))


def verify(names):
    """Synthesise the reference lines as voice-lab/verify_profile.py and verify_george.py do; exit 1 above 2 ms drift."""
    bad = 0
    for n in names:
        pr, worst = PROFILES[n], 0.0
        if n == 'george':  # line ends on the approved timeline: lead, line, sentence pause + extra
            t = pr['pauses']['lead']
            for text, end, extra in REF[n]:
                t += len(synth(pr['voice'], text, pr['speed'])) / SR; worst = max(worst, abs(t - end)); t += pr['pauses']['sentence'] + extra
        else:
            for text, dur in REF[n]:
                a = synth(pr['voice'], text, pr['speed']); a = trim(a, pr['trim_db']) if pr['trim'] else a
                worst = max(worst, abs(len(a) / SR - dur))
        print(f'{n}: worst drift against the approved take {worst * 1000:.1f} ms'); bad += worst > 0.002
    sys.exit(1 if bad else 0)


def selftest():
    import tempfile
    ln, pa, ex = parse_script('One.\nTwo? <pause 0.4>\nThree.\n\nFour.\n')
    assert (ln, pa, ex) == (['One.', 'Two?', 'Three.', 'Four.'], [False, False, True, True], [0, 0.4, 0, 0])
    P = PROFILES['fenrir-michael']['pauses']
    assert [round(gap_after(i, ln, pa, ex, P), 3) for i in range(4)] == [.12, .52, .62, .5]
    assert apply_lexicon('Back in 1938, Roy.') == 'Back in nineteen thirty-eight, Roy.'
    assert wer('So they cut the cylinder open.', 'so they cut the cylinder open') == 0 and abs(wer('a b c d', 'a x c') - .5) < 1e-9
    st = script_times('Back in 1938, Roy', [dict(w='Back', s=0, e=.2), dict(w='in', s=.2, e=.3), dict(w='Roy', s=1.0, e=1.2)], 1.3)
    assert st[2] == (0.3, 1.0) and st[3] == (1.0, 1.2), st
    w, sp, tot = assemble(['A b.', 'C?'], [False, False], [0, 0], [1.0, 0.5],
                          [[dict(w='A', s=0, e=.4), dict(w='b', s=.5, e=.9)], [dict(w='C', s=0, e=.4)]], P)
    assert [(x['w'], x['s'], x['line']) for x in w] == [('A', .15, 0), ('b.', .65, 0), ('C?', 1.27, 1)] and abs(tot - 2.27) < 1e-9, (w, tot)
    assert sp[1] == dict(text='C?', s=1.27, e=1.77)
    assert flags(dict(wps=4, wer=.3, gap=0)) == ['fast', 'words'] and set(STYLE_PROFILE.values()) <= set(PROFILES)
    with tempfile.TemporaryDirectory() as d:
        Path(d, 'script.txt').write_text('A teaspoon of neutron star weighs 4 billion tonnes.\nThat is heavy.\n\nWhy?\n')
        for prof in PROFILES:
            make(d, prof, estimate=True)
            j = json.loads(Path(d, 'narration/words.json').read_text()); ws = j['words']
            assert ws[0]['w'] == 'A' and ws[0]['s'] == PROFILES[prof]['pauses']['lead'] and ws[-1] == dict(ws[-1], w='Why?', line=2)
            assert all(a['s'] <= a['e'] <= b['s'] + 1e-6 for a, b in zip(ws, ws[1:])) and len(j['lines']) == 3
            with wave.open(str(Path(d, 'narration/voice.wav'))) as wv: assert wv.getframerate() == 48000
    print('selftest ok')


if __name__ == '__main__':
    a = sys.argv[1:]
    prof = a[a.index('--profile') + 1] if '--profile' in a else None
    if prof is not None and prof not in PROFILES: sys.exit(f'profile {prof} is not an approved Kokoro profile: {list(PROFILES)}')
    cmd = a[0] if a else ''
    if cmd in ('make', 'estimate'):
        if not prof: sys.exit('--profile is required (daniel: low-poly)')
        make(a[1], prof, estimate=cmd == 'estimate')
    elif cmd == 'verify': verify([x for x in a[1:]] or list(PROFILES))
    elif cmd == 'selftest': selftest()
    else: sys.exit(__doc__)
