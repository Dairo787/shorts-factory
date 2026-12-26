#!/usr/bin/env python3
"""WireFocus narration on GitHub Actions: script.txt -> Jessica (Inworld TTS) voice.wav + words.json. Standard library only.

    python3 agents/narrate.py check                 # is INWORLD_API_KEY accepted? (lists voices, no charge)
    python3 agents/narrate.py make wirefocus/<slug> [--voice Mark] [--one-take]   # narration/{voice.wav,words.json,report.json,lines/}
    python3 agents/narrate.py estimate wirefocus/<slug> # silent stand-in narration for still checks (no API call)
    python3 agents/narrate.py selftest

Port of the 'jessica' profile in voice-lab/narrator.py (Jessica now on JESSICA_MODEL; other voices: inworld-tts-2, BALANCED),
speakingRate 1.0, 48 kHz (the 'mark' profile for stick-figure and motion-graphics is identical except the voice), the whole script read in one request per chunk (the engine's own pauses); chunks split only
at <pause s> markers, blank lines and 1800 characters; 0.45 s between chunks, 0.65 s after a blank line, 0.4 s tail;
-16 LUFS (Jessica: -14). Not ported: the Mac's whisper word check. Script: one sentence per line.
The key comes only from the environment (a GitHub secret); it is never written anywhere.
"""
from __future__ import annotations
import base64, difflib, hashlib, io, json, os, re, subprocess, sys, urllib.error, urllib.request, wave
from pathlib import Path

VOICE, MODEL, DELIVERY, SR, SPEED = 'Jessica', 'inworld-tts-2', 'BALANCED', 48000, 1.0
PAUSE = {'sentence': 0.45, 'paragraph': 0.65, 'tail': 0.4}
JESSICA_MODEL = 'inworld-tts-1.5-max'  # owner's pick 2026-12-25 (audition clip 12), default delivery
# owner's pick 2026-12-26 (audition B2, "full radio DJ"): 4% deeper at the same length, heavy radio compression
JESSICA_SOUND = ('asetrate=48000*0.96,aresample=48000,atempo=1.0417,highpass=f=70,equalizer=f=120:t=q:w=1:g=6,'
                 'equalizer=f=500:t=q:w=1:g=-5,equalizer=f=3000:t=q:w=1:g=5,aexciter=amount=2:freq=6000,'
                 'acompressor=threshold=-30dB:ratio=8:attack=2:release=80:makeup=4,'
                 'acompressor=threshold=-14dB:ratio=4:attack=1:release=50,asoftclip=type=tanh:threshold=0.8,')
ONE_TAKE = False  # True (--one-take): ignore <pause> markers and blank lines, so no dead air between takes (owner 2026-12-22)
EST_WPS = 2.93  # Jessica's measured pace (voices.json, 2026-12-12); used only by `estimate`


def key():
    k = os.environ.get('INWORLD_API_KEY', '').strip().strip('"\'')
    if not k: sys.exit('INWORLD_API_KEY is not set')
    return k


def call(path, body=None):
    req = urllib.request.Request('https://api.inworld.ai' + path, data=json.dumps(body).encode() if body else None,
                                 headers={'Authorization': 'Basic ' + key(), 'Content-Type': 'application/json'})
    return json.load(urllib.request.urlopen(req, timeout=300))


def voice_settings():
    """(model, delivery mode) for the current VOICE."""
    return (JESSICA_MODEL, None) if VOICE == 'Jessica' else (MODEL, DELIVERY)


def tts(text):
    """One request -> (16-bit mono PCM bytes at SR, [(word, start, end)])."""
    model, mode = voice_settings()
    r = call('/tts/v1/voice', dict(text=text, voiceId=VOICE, modelId=model, timestampType='WORD', **({'deliveryMode': mode} if mode else {}),
                                    audioConfig=dict(audioEncoding='LINEAR16', sampleRateHertz=SR, speakingRate=SPEED)))
    with wave.open(io.BytesIO(base64.b64decode(r['audioContent']))) as w:
        assert (w.getframerate(), w.getsampwidth()) == (SR, 2), (w.getframerate(), w.getsampwidth())
        pcm = w.readframes(w.getnframes())
        if w.getnchannels() == 2: pcm = b''.join(pcm[i:i + 2] for i in range(0, len(pcm), 4))  # keep the left channel
    wa = r['timestampInfo']['wordAlignment']
    return pcm, [(w, s, e) for w, s, e in zip(wa['words'], wa['wordStartTimeSeconds'], wa['wordEndTimeSeconds'])
                 if re.search(r'\w', w)]


def parse_script(text):
    lines, para_after, extra = [], [], []
    for s in text.split('\n'):
        m = re.search(r'\s*<pause ([0-9.]+)>\s*$', s)
        if m: s = s[:m.start()]
        if s.strip(): lines.append(s.strip()); para_after.append(False); extra.append(float(m.group(1)) if m else 0.0)
        elif lines: para_after[-1] = True
    return lines, para_after, extra


def chunk_lines(lines, para_after, extra, max_chars=1800):
    chunks, cur = [], []
    for i, t in enumerate(lines):
        if cur and len(' '.join(lines[j] for j in cur + [i])) > max_chars: chunks.append(cur); cur = []
        cur.append(i)
        if extra[i] or para_after[i]: chunks.append(cur); cur = []
    return chunks + ([cur] if cur else [])


def norm(s):
    return ''.join(re.findall(r"[a-z0-9']+", s.lower().replace('-', ' ')))


def script_times(toks, heard, dur):
    """Times for the WRITTEN words: engine words matched in order, the rest interpolated; never decreasing."""
    a, b = [norm(t) for t in toks], [norm(h[0]) for h in heard]
    out = [None] * len(toks)
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size): out[blk.a + k] = (heard[blk.b + k][1], heard[blk.b + k][2])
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


def silence(sec):
    return b'\0\0' * int(sec * SR)


def write_wav(path, pcm):
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm)


def gap_after(ci, chunks, para_after, extra):
    i = chunks[ci][-1]
    return PAUSE['tail'] if ci == len(chunks) - 1 else (PAUSE['paragraph'] if para_after[i] else PAUSE['sentence']) + extra[i]


def make(vd, estimate=False):
    vd = Path(vd); out = vd / 'narration'; (out / 'lines').mkdir(parents=True, exist_ok=True)
    lines, para_after, extra = parse_script((vd / 'script.txt').read_text())
    assert lines, 'script.txt is empty'
    if ONE_TAKE: para_after, extra = [False] * len(lines), [0.0] * len(lines)
    chunks, pcm, words, t0 = chunk_lines(lines, para_after, extra), [], [], 0.0
    for ci, ch in enumerate(chunks):
        toks = ' '.join(lines[i] for i in ch).split()
        if estimate:  # word length ~ letters; the pace of Jessica's real reads
            n = [len(norm(t)) + 2 for t in toks]; dur = len(toks) / EST_WPS; acc = 0.0; heard = []
            for t, w in zip(toks, n): heard.append((t, acc, acc + dur * w / sum(n))); acc += dur * w / sum(n)
            au = silence(dur)
        else:
            h = hashlib.sha1(json.dumps([VOICE, ' '.join(toks), SPEED, *voice_settings(), SR]).encode()).hexdigest()[:12]
            p, pj = out / 'lines' / f'{ci:02d}-{h}.wav', out / 'lines' / f'{ci:02d}-{h}.json'
            if not p.exists():  # cached take = the reproducible artefact (hosted output is not deterministic)
                au, heard = tts(' '.join(toks)); write_wav(p, au); pj.write_text(json.dumps(heard))
            with wave.open(str(p)) as w: au = w.readframes(w.getnframes())
            heard = json.loads(pj.read_text())
        times, k = script_times(toks, heard, len(au) / 2 / SR), 0
        for i in ch:
            n = len(lines[i].split())
            words += [dict(w=w, s=round(s + t0, 3), e=round(e + t0, 3), line=i) for w, (s, e) in zip(lines[i].split(), times[k:k + n])]
            k += n
        gap = gap_after(ci, chunks, para_after, extra)
        pcm += [au, silence(gap)]; t0 += len(au) / 2 / SR + gap
    wps = sum(len(l.split()) for l in lines) / t0
    if estimate:
        write_wav(out / 'voice.wav', b''.join(pcm)); (out / 'ESTIMATE').write_text('stand-in timing; CI replaces it\n')
    else:
        raw = out / 'voice.raw.wav'; write_wav(raw, b''.join(pcm))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-af', JESSICA_SOUND + 'loudnorm=I=-14:TP=-1:LRA=11' if VOICE == 'Jessica' else 'loudnorm=I=-16:TP=-1.5:LRA=11',
                        '-ar', str(SR), str(out / 'voice.wav')], check=True)
        raw.unlink(); (out / 'ESTIMATE').unlink(missing_ok=True)
        (out / 'report.json').write_text(json.dumps(dict(voice=VOICE, model=voice_settings()[0], delivery_mode=voice_settings()[1], speed=SPEED,
                                                         sound=JESSICA_SOUND if VOICE == 'Jessica' else None,
                                                         chunks=chunks, duration=round(t0, 2), wps=round(wps, 2)), indent=1))
    lt = [dict(text=l, s=min(w['s'] for w in words if w['line'] == i), e=max(w['e'] for w in words if w['line'] == i))
          for i, l in enumerate(lines)]
    (out / 'words.json').write_text(json.dumps(dict(words=words, lines=lt), indent=1))
    print(f"{'estimate' if estimate else VOICE}: {t0:.2f} s, {wps:.2f} words/s, {len(chunks)} chunk(s), {len(lines)} lines")


def check():
    try:
        r = call('/tts/v1/voices')
    except urllib.error.HTTPError as e:
        sys.exit(f'Inworld refused the key: HTTP {e.code}')
    names = [v.get('voiceId') or v.get('displayName') for v in r.get('voices', [])]
    print(f'key OK: {len(names)} voices; Jessica listed: {VOICE in names}')


def selftest():
    ln, pa, ex = parse_script('One.\nTwo. <pause 0.4>\nThree.\n\nFour.\n')
    assert (ln, pa, ex) == (['One.', 'Two.', 'Three.', 'Four.'], [False, False, True, True], [0, 0.4, 0, 0])
    assert chunk_lines(ln, pa, ex) == [[0, 1], [2], [3]]
    assert chunk_lines(ln, [False] * 4, [0.0] * 4) == [[0, 1, 2, 3]]  # ONE_TAKE
    st = script_times('Back in 1938, Roy'.split(), [('Back', 0, .2), ('in', .2, .3), ('Roy', 1.0, 1.2)], 1.3)
    assert st[2] == (0.3, 1.0) and st[3] == (1.0, 1.2), st
    import tempfile
    with tempfile.TemporaryDirectory() as d:
        Path(d, 'script.txt').write_text('Sam saves $200 a month.\nAlex waits.\n\nWho wins?\n')
        make(d, estimate=True)
        ws = json.loads(Path(d, 'narration/words.json').read_text())['words']
        assert [w['w'] for w in ws][:3] == ['Sam', 'saves', '$200'] and ws[-1]['line'] == 2
        assert all(a['s'] <= a['e'] <= b['s'] + 1e-6 for a, b in zip(ws, ws[1:]))
    assert voice_settings() == (JESSICA_MODEL, None)  # default VOICE is Jessica
    assert SR == 48000  # JESSICA_SOUND's pitch shift assumes it
    print('selftest ok')


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'check': check()
    elif cmd == 'make':
        if '--one-take' in sys.argv: ONE_TAKE = True
        if '--voice' in sys.argv: VOICE = sys.argv[sys.argv.index('--voice') + 1]  # approved: Jessica (default), Mark, Bryce
        assert VOICE in ('Jessica', 'Mark', 'Bryce'), f'voice {VOICE} is not an approved profile'  # owner picks: Changelog 46, 101
        make(sys.argv[2])
    elif cmd == 'estimate': make(sys.argv[2], estimate=True)
    elif cmd == 'selftest': selftest()
    else: sys.exit(__doc__)
