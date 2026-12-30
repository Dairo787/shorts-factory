#!/usr/bin/env python3
"""Pre-publish check for one finished BloxTown video: prints PASS or BLOCK with reasons (exit 0 / 1).

    python3 bloxtown-engine/precheck.py <video.mp4> [--story <story dir>] [--json out.json]
    python3 bloxtown-engine/precheck.py --transcribe <voice.wav> <heard.json>   # whisper; GitHub runner only
    python3 bloxtown-engine/precheck.py --scene <story dir>   # framing checks only, no video (needs story.js + narration)
    python3 bloxtown-engine/precheck.py selftest

The story dir (default bloxtown-engine/stories/<video name>) holds what made the video: script.txt, story.js,
narration/{voice.wav,words.json,heard.json}. heard.json is the whisper transcript of that voice.wav (made on the runner:
no whisper on the Mac). Fails closed: a missing input, a stale transcript or any error inside a check is a BLOCK.
Checks: file, sound, narration, picture (the video's frames), scene (signs, heads, view, and proof that this code made
this video), captions. It reuses the owners' code: the engine's sign check, qwen_adam.py's sentence-end rule.
Pauses are measured here; the audio is never edited.
It cannot judge whether a prop reads as what it is, whether the story works, or how the voice sounds to a person.
"""
from __future__ import annotations
import argparse, difflib, hashlib, json, math, re, shutil, subprocess, sys, tempfile
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE / 'voice'))
import qwen_adam as q                       # sentence_end, ABBR (read-only reuse)
nk = q.nk                                   # norm_words, transcribe

# limits: chosen so the owner-approved videos of 2026-12-21..23 sit inside and the known bad ones fall outside
LUFS = (-16.0, -12.0)
MARGIN_MIN = 10.0        # dB, voice over everything else while speaking (approved videos measure ~17)
CARRY_MIN = 0.9          # correlation of the narration with the video's audio: below this it is another take
ABBR_PAUSE, MID_PAUSE = 200, 300            # ms of silence inside a sentence ("Old Mr." was 330; approved max 220)
# least silence after a sentence end, db under the file's 95th-percentile 10 ms level. Owner-calibrated 2026-12-24: the
# approved lie-shrink take has 40 ms ("Max. And"), the rejected one 20 ms ("once. The"). Only glued words are caught.
JOIN = dict(pause=.03, db=-30)
WORD_RATIO = 0.7         # how alike a mis-written stretch must be ("Hart"/"heart" 0.89, "three"/"thirty" 0.55)
STILL_DIFF_MAX = 4.0     # mean grey difference (0..255) between a still of the code and the video frame
# a mid-distance head sliced by the side edge in a shot with no whole face. Big foreground heads, heads mostly outside
# and top crops are deliberate framing in the approved videos; the limits rest on ONE known bad shot (Hart, 156 px, 53 %).
HEAD_CUT = (0.2, 0.8)    # share of the head outside the left or right edge
HEAD_PX = (70, 200)      # head height in pixels of 1920
NEAR_MAX = 0.35          # share of the view filled by something within 1.6 studs of the lens
W, H = 270, 480          # analysis size


def run(cmd, **kw):
    p = subprocess.run([str(c) for c in cmd], capture_output=True, text=True, **kw)
    return p.returncode, p.stdout + p.stderr


def audio(path, sr):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True)
    if p.returncode or not p.stdout: raise RuntimeError(f'cannot read audio from {path}: {p.stderr.decode()[-200:]}')
    return np.frombuffer(p.stdout, np.float32)


def sha1(path): return hashlib.sha1(Path(path).read_bytes()).hexdigest()


# ---------- words ----------
SAME = {'mr': 'mister', 'mrs': 'missus', 'dr': 'doctor', 'buy': 'bye', 'by': 'bye',
        'to': 'two', 'too': 'two', 'four': 'for'}   # one sound, two spellings


def canon(text):
    out = []
    for w in nk.norm_words(q.said(text)):
        w = w.replace("'", '')
        out.append(SAME.get(w, w))
    return out


def misheard(script, heard):
    """Stretches of the script the recogniser heard as something else: [(start, end, script words, heard words)]."""
    a, b = canon(script), canon(heard); bad = []
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op == 'equal': continue
        x, y = a[i1:i2], b[j1:j2]
        if op != 'replace' and all(w in ('a', 'the', 'and') for w in x + y): continue
        if difflib.SequenceMatcher(None, ''.join(x), ''.join(y), autojunk=False).ratio() < WORD_RATIO or ('not' in x) != ('not' in y):
            bad.append((i1, i2, ' '.join(x), ' '.join(y)))
    return bad


def confirmed(script, texts):
    """A mishear counts only when every recogniser stumbles at the same place (one model alone flags approved videos)."""
    first, *others = [misheard(script, t) for t in texts]
    return [b for b in first if all(any(b[0] <= c[1] and c[0] <= b[1] for c in o) for o in others)]


class Video:
    def __init__(self, video, story, tmp):
        self.video, self.story, self.tmp = Path(video).resolve(), Path(story).resolve(), Path(tmp)
        self.narr = self.story / 'narration'
        for p in (self.video, self.story / 'script.txt', self.story / 'story.js', self.narr / 'voice.wav', self.narr / 'words.json'):
            if not p.is_file(): raise FileNotFoundError(f'missing input: {p}')
        self.lines = [l.strip() for l in (self.story / 'script.txt').read_text().splitlines() if l.strip()]
        self.words = json.loads((self.narr / 'words.json').read_text())['words']
        self.notes = []


# ---------- checks: each returns a list of BLOCK reasons ----------
def probe(path):
    rc, out = run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', path])
    if rc: raise RuntimeError(f'ffprobe failed: {out[-200:]}')
    d = json.loads(out)
    return (next(s for s in d['streams'] if s['codec_type'] == 'video'), next(s for s in d['streams'] if s['codec_type'] == 'audio'))


def check_file(v):
    vs, au = probe(v.video); bad = []
    if (vs['width'], vs['height']) != (1080, 1920): bad.append(f"picture is {vs['width']}x{vs['height']}, not 1080x1920")
    if vs['r_frame_rate'] != '30/1': bad.append(f"frame rate {vs['r_frame_rate']}, not 30 fps")
    rc, out = run(['ffmpeg', '-v', 'error', '-xerror', '-i', v.video, '-f', 'null', '-'])
    if rc or out.strip(): bad.append(f'file does not decode cleanly: {out.strip()[-200:]}')
    vd, ad, vod = float(vs['duration']), float(au['duration']), len(audio(v.narr / 'voice.wav', 16000)) / 16000
    if not 20 <= vd <= 180: bad.append(f'length {vd:.1f} s is outside 20-180 s')
    if abs(vd - ad) > 0.15: bad.append(f'picture {vd:.2f} s and sound {ad:.2f} s differ')
    mc = json.loads((HERE / 'music' / 'music.json').read_text()); bar = (mc['end_s'] - mc.get('start_s', 0)) / mc.get('bars', 8)
    want = math.ceil((vod + 0.4) / bar) * bar
    if abs(vd - want) > 0.15 and abs(vd - vod) > 0.15:
        bad.append(f'video is {vd:.2f} s; a {vod:.2f} s narration gives {want:.2f} s (cut short or made from another take)')
    return bad


def check_sound(v):
    bad = []
    rc, out = run(['ffmpeg', '-hide_banner', '-nostats', '-i', v.video, '-af', 'ebur128=peak=true', '-vn', '-f', 'null', '-'])
    i = float(re.findall(r'I:\s+([-\d.]+) LUFS', out)[-1]); peak = float(re.findall(r'Peak:\s+([-\d.]+) dBFS', out)[-1])
    if not LUFS[0] <= i <= LUFS[1]: bad.append(f'loudness {i} LUFS, want about -14')
    if peak > 0: bad.append(f'audio clips: true peak {peak} dBTP')
    sr = 16000; a, vo = audio(v.video, sr).astype(np.float64), audio(v.narr / 'voice.wav', sr).astype(np.float64)
    n = min(len(a), len(vo)); vo_full, a_full = vo[:n], a[:n]
    # best alignment within +-100 ms (AAC priming, resampling)
    size = 1 << int(np.ceil(np.log2(2 * n)))
    xc = np.fft.irfft(np.fft.rfft(a_full, size) * np.conj(np.fft.rfft(vo_full, size)), size)
    lags = np.r_[0:1600, -1600:0]; lag = int(lags[np.argmax(xc[lags])])
    vo_full = np.r_[np.zeros(max(lag, 0)), vo_full[max(-lag, 0):]][:n]; vo_full = np.pad(vo_full, (0, n - len(vo_full)))
    win = int(.4 * sr); corr, margin, rest = [], [], []
    loud = 20 * np.log10(np.sqrt((vo_full ** 2).mean()) + 1e-12)
    for s in range(0, n - win, win):
        x, y = vo_full[s:s + win], a_full[s:s + win]
        if 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12) < loud - 8: continue
        g = (x @ y) / (x @ x); r = y - g * x
        corr.append((x @ y) / (np.linalg.norm(x) * np.linalg.norm(y) + 1e-12))
        margin.append(10 * np.log10(((g * x) ** 2).sum() / ((r ** 2).sum() + 1e-12) + 1e-12)); rest.append(np.sqrt((r ** 2).mean()))
    if not corr: return bad + ['no speech found in the narration']
    c, m = float(np.median(corr)), float(np.median(margin))
    v.notes.append(f'measured: {i} LUFS, true peak {peak} dBTP, voice {m:.1f} dB over the rest, narration match {c:.3f}')
    if c < CARRY_MIN: bad.append(f'the video does not carry this narration (match {c:.2f}): wrong take, missing or late voice')
    elif m < MARGIN_MIN: bad.append(f'voice only {m:.1f} dB over the other sound (min {MARGIN_MIN})')
    if 20 * np.log10(float(np.median(rest)) + 1e-12) < -55: bad.append('no soundtrack under the voice')
    return bad


def check_narration(v):
    bad = []
    if not v.lines or not v.lines[0].lower().startswith('in this town'): bad.append('the script does not start with "In this town"')
    for i, line in enumerate(v.lines):
        got = ' '.join(w['w'] for w in v.words if w['line'] == i)
        if got.split() != line.split(): bad.append(f'words.json line {i} is not the script line: {got!r} != {line!r}')
    if max(w['line'] for w in v.words) != len(v.lines) - 1: bad.append('words.json and script.txt have different line counts')
    h = v.narr / 'heard.json'
    if not h.is_file(): bad.append('no transcript of the narration (narration/heard.json): words not verified')
    else:
        heard = json.loads(h.read_text())
        if heard.get('sha1') != sha1(v.narr / 'voice.wav'): bad.append('the transcript is of another narration file (stale heard.json)')
        else:
            for _, _, x, y in confirmed(' '.join(v.lines), [t['text'] for t in heard['takes']]):
                bad.append(f'script says "{x or "-"}", voice heard as "{y or "-"}"')
    return bad + pause_faults(v.narr / 'voice.wav', v.words)[0]


def pause_faults(wav, words):
    """Sentences run together and hard pauses inside a sentence in a narration file -> (faults, every word join with its
    silence in ms). The same measure gates each voice take before a render (qwen_adam.py take / pick)."""
    import wave
    with wave.open(str(wav)) as f: sr = f.getframerate()
    a = audio(wav, sr); bad = []
    for j in joins(a, sr, words):
        if j['ms'] < j['min_ms']: bad.append(f"sentences run together: '{j['join']}' at {j['t']} s, pause {j['ms']} ms (min {j['min_ms']})")
    every = [dict(w, w=w['w'] if q.sentence_end(w['w']) else 'x.') for w in words]   # measure every word pair
    js = joins(a, sr, every)
    for j in js:
        A, B = words[j['k']], words[j['k'] + 1]; tail = A['w'].rstrip('"\u201d\')')
        abbr = tail.endswith('.') and tail[:-1].lower().strip('"\u201c(') in q.ABBR
        j.update(join=f"{A['w']} {B['w']}", end=q.sentence_end(A['w']), line=A['line'] != B['line'])
        if q.sentence_end(A['w']) or (not abbr and (tail[-1:] in ',;:\u2014-' or A['line'] != B['line'])): continue
        if j['ms'] > (ABBR_PAUSE if abbr else MID_PAUSE): bad.append(f"hard pause inside a sentence: '{A['w']} {B['w']}' at {j['t']} s, {j['ms']} ms")
    return bad, [dict(join=j['join'], t=j['t'], ms=j['ms'], end=j['end'], line=j['line']) for j in js]


def joins(a, sr, words):
    """Every sentence end in words (dicts w, s, e, line; times in a's seconds) with the silence after it: the longest run
    of 10 ms frames under JOIN['db'] between the middles of the two words, starting within the whisper boundary +-0.15 s."""
    fr = sr // 100; n = len(a) // fr
    r = np.sqrt((a[:n * fr].reshape(n, fr) ** 2).mean(1)); quiet = 20 * np.log10(r / (np.percentile(r, 95) + 1e-12) + 1e-9) < JOIN['db']
    out = []
    for k in range(len(words) - 1):
        A, B = words[k], words[k + 1]
        if not q.sentence_end(A['w']): continue
        m0, m1 = int((A['s'] + A['e']) / 2 * 100), int((B['s'] + B['e']) / 2 * 100)
        lo, hi = max(m0, int((A['e'] - .15) * 100)), min(m1, int((B['s'] + .15) * 100))
        m0, m1, lo, hi = max(m0, 0), min(m1, n), max(lo, 0), min(hi, n)
        run, i = 0, lo
        while i < hi:
            if not quiet[i]: i += 1; continue
            j, s = i, i
            while j < m1 and quiet[j]: j += 1
            while s > m0 and quiet[s - 1]: s -= 1
            run, i = max(run, j - s), j
        out.append(dict(k=k, join=f"{A['w']} {B['w']}", t=round(A['e'], 2), ms=run * 10, min_ms=round(JOIN['pause'] * 1000)))
    return out


def frames(path, size=(W, H)):
    """All video frames, grey, small."""
    n = size[0] * size[1]
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', str(path), '-vf', f'scale={size[0]}:{size[1]}:flags=area,format=gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
    while True:
        b = p.stdout.read(n)
        if len(b) < n: break
        yield np.frombuffer(b, np.uint8).reshape(size[1], size[0]).astype(np.int16)
    if p.wait(): raise RuntimeError(f'cannot decode {path}')


def check_picture(v):
    bad, prev2, prev, black, still, i = [], None, None, [], 0, 0
    cap = {int((w['s'] + min(w['e'], w['s'] + .2)) / 2 * 30): w['w'] for w in v.words}; v.no_caption = []
    d_prev = 0.0
    for f in frames(v.video):
        if i > 3 and f.mean() < 12: black.append(i / 30)
        if i in cap and (f[int(H * .573) - 12: int(H * .573) + 12, 20:250] > 235).sum() < 25: v.no_caption.append((cap[i], i / 30))
        if prev is not None:
            d = float(np.abs(f - prev).mean())
            still = still + 1 if d < 0.05 else 0
            if still == 45: bad.append(f'picture frozen 1.5 s or more from {(i - 45) / 30:.1f} s')
            # one frame unlike both neighbours while those two match: a flash or a popped object
            if prev2 is not None and d > 8 and d_prev > 8 and float(np.abs(f - prev2).mean()) < min(d, d_prev) / 4:
                bad.append(f'one-frame glitch at {(i - 1) / 30:.2f} s')
            d_prev = d
        prev2, prev, i = prev, f, i + 1
    if black: bad.append(f'black frames at {black[0]:.2f} s ({len(black)} frames)')
    if not i: bad.append('no frames')
    return bad


def own_boards(js):
    """A story that paints its own boards without userData.sign is invisible to the engine's sign check (laugh-float)."""
    m = re.search(r'^(?:function sign\s*\(|const sign\s*=).*?^\}', js, re.M | re.S)
    return ['story.js paints its own sign boards that the sign check cannot see (no userData.sign)'] if m and 'userData.sign' not in m[0] else []


def load_scene(story, tmp):
    """Build the story page from today's engine and measure every shot -> (scene dict, None) or (None, reason)."""
    work = tmp / 'story'; shutil.copytree(story, work, ignore=shutil.ignore_patterns('work', 'heard.json'))
    rc, out = run([sys.executable, HERE / 'engine' / 'build.py', work])
    if rc: return None, f'story does not build: {out.strip()[-300:]}'
    rc, out = run(['node', HERE / 'precheck.mjs', work / 'work', tmp / 'scene'], cwd=HERE.parent, timeout=1500)
    if rc or not (tmp / 'scene' / 'scene.json').exists(): return None, f'scene code does not load: {out.strip()[-300:]}'
    return json.loads((tmp / 'scene' / 'scene.json').read_text()), None


def framing(scene, story):
    """The scene reasons that need no video: cut signs, painted boards, cut heads, a blocked view."""
    bad = [f"sign \"{c['sign']}\" is {c['why']} at {c['at']} s".replace('\n', ' ') for c in scene['signCut']]
    bad += [f"placement: {c['what']} at {c['at']} s" for c in scene.get('placement', [])]
    return bad + own_boards((Path(story) / 'story.js').read_text()) + head_cuts(scene['samples']) + blocked(scene['samples'])


# Variety floor for cinema stories (first line "// cinema"), set clearly under the approved test video (8 places, 10 lights,
# 48 shots, 94 sound events, 40 sounds, 4 % nearly still) and clearly over the old style (2 places, 11-21 effects, 28-51 %).
FLOOR = dict(places=4, lights=3, shot_every_s=2.6, longest_shot_s=5.0, sounds_per_s=.6, different_sounds=8, still_share=.15)


def cinema(story):
    return (Path(story) / 'story.js').read_text().startswith('// cinema')


def variety(scene, story):
    if not cinema(story): return []
    sh, cues, dur = scene['shots'], scene['cues'], scene['dur']; bad = []
    places, lights = {s['set'] for s in sh}, {s['look'] for s in sh}
    if len(places) < FLOOR['places']: bad.append(f"too little variety: {len(places)} places on screen, needs {FLOOR['places']}")
    if len(lights) < FLOOR['lights']: bad.append(f"too little variety: {len(lights)} kinds of light ({', '.join(sorted(lights))}), needs {FLOOR['lights']}")
    need = int(dur / FLOOR['shot_every_s'])
    if len(sh) < need: bad.append(f'too few shots: {len(sh)} in {dur:.0f} s, needs {need} (a new shot about every 2 s)')
    long_ = [f"{s['t']:.1f} s ({s['dur']:.1f} s)" for s in sh if s['dur'] > FLOOR['longest_shot_s']]
    if long_: bad.append(f"a shot is held too long (over {FLOOR['longest_shot_s']:.0f} s) at {', '.join(long_[:5])}")
    if len(cues) < dur * FLOOR['sounds_per_s']: bad.append(f"too quiet: {len(cues)} sound events in {dur:.0f} s, needs {int(dur * FLOOR['sounds_per_s']) + 1} (more actions, or snd() on things that happen)")
    if len(set(cues)) < FLOOR['different_sounds']: bad.append(f"only {len(set(cues))} different sounds, needs {FLOOR['different_sounds']}")
    return bad


def still_share(video):
    """Share of the video (between cuts) where the picture barely moves; the caption band is left out."""
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(video), '-vf', 'fps=15,scale=54:96', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], capture_output=True)
    f = np.frombuffer(p.stdout, np.uint8).reshape(-1, 96, 54, 3).astype(np.float32); f[:, 52:58] = 0
    d = np.abs(np.diff(f, axis=0)).mean((1, 2, 3)); return float((d[d <= 22] < .6).mean())


def cinema_video(v):
    """The checks only a cinema story's finished video needs: its event sounds and a picture that keeps moving."""
    bad = []; rep = Path(v.story) / 'work' / 'sound_report.json'
    if not rep.exists(): bad.append('no sound report: the sound step did not run or failed')
    else: bad += [f'sound: {x}' for x in json.loads(rep.read_text())['problems']]
    share = still_share(v.video)
    if share > FLOOR['still_share']: bad.append(f"the picture is nearly still {share:.0%} of the time (limit {FLOOR['still_share']:.0%})")
    return bad


def scene_only(story):
    """--scene: the framing checks before any render (stand-in timing is enough), so a bad shot costs minutes, not a run."""
    with tempfile.TemporaryDirectory(prefix='bt-scene-') as tmp:
        scene, why = load_scene(Path(story).resolve(), Path(tmp))
        bad = [why] if why else framing(scene, story) + variety(scene, story)
    for r in bad: print(f'  - {r}')
    print('BLOCK' if bad else 'PASS', 'scene')
    sys.exit(1 if bad else 0)


def check_scene(v):
    scene, why = load_scene(v.story, v.tmp)
    if why: return [why]
    bad = []
    diffs = []
    for i, t in enumerate(scene['times']):
        a = one_frame(v.video, t); b = one_frame(v.tmp / 'scene' / f'still_{i}.png', None)
        diffs.append(float(np.abs(a - b).mean()))
    v.still_diffs = [round(d, 2) for d in diffs]
    off = [f'{t:.1f} s ({d:.1f})' for t, d in zip(scene['times'], diffs) if d > STILL_DIFF_MAX]
    if len(off) > len(diffs) // 5: bad.append(f'video does not match the scene code at {", ".join(off[:4])}: the framing checks would not be about this video')
    return bad + framing(scene, v.story) + variety(scene, v.story) + (cinema_video(v) if cinema(v.story) else [])


def head_cuts(samples):
    hits = {}
    for s in samples:
        if any(max(h['outX'], h['outY']) < .05 and h['hidden'] <= .4 and h['px'] >= HEAD_PX[0] for h in s['heads']): continue
        for h in s['heads']:
            if HEAD_CUT[0] <= h['outX'] <= HEAD_CUT[1] and HEAD_PX[0] <= h['px'] < HEAD_PX[1] and h['hidden'] <= .4:
                hits.setdefault((s['shot'], h['who']), []).append((s['t'], h['outX']))
    return [f"head of \"{who}\" cut by the side of the frame at {x[0][0]:.1f} s ({max(o for _, o in x):.0%} outside), no whole face in the shot"
            for (_, who), x in sorted(hits.items()) if len(x) >= 3]


def blocked(samples):
    hits = {}
    for s in samples:
        if s['near'] >= NEAR_MAX: hits.setdefault(s['shot'], []).append(s)
    return [f"view blocked right in front of the camera at {x[0]['t']:.1f} s ({max(e['near'] for e in x):.0%} of the picture)" for x in hits.values() if len(x) >= 2]


def one_frame(path, t):
    cmd = ['ffmpeg', '-v', 'error'] + ([] if t is None else ['-ss', f'{max(0, t - 0.001):.4f}']) + ['-i', str(path), '-frames:v', '1', '-vf', f'scale={W}:{H}:flags=area,format=gray', '-f', 'rawvideo', '-']
    p = subprocess.run(cmd, capture_output=True)
    if len(p.stdout) != W * H: raise RuntimeError(f'no frame at {t} in {path}')
    return np.frombuffer(p.stdout, np.uint8).astype(np.float32)


def caption_starts(words):
    """When each caption appears: the same rule as capS in engine/bt.js."""
    out = []
    for i, w in enumerate(words):
        end = min(words[i + 1]['s'], w['e'] + .35) if i + 1 < len(words) else w['e'] + .4
        out.append(min(w['s'], max(out[-1] + .1 if out else 0, end - .12)) if end - w['s'] < .07 else w['s'])
    return out


def check_captions(v):
    short, bad = [], []
    starts = caption_starts(v.words)
    for i, w in enumerate(v.words):
        end = min(starts[i + 1], w['e'] + .35) if i + 1 < len(v.words) else w['e'] + .4
        if end - starts[i] < 1 / 30: short.append(f"\"{w['w']}\" at {w['s']:.1f} s")
        if len(w['w'].strip('",.;:!?')) > 16: bad.append(f"caption \"{w['w']}\" is too long for one line")
    if not hasattr(v, 'no_caption'): return bad + ['the picture was not read: captions not verified']
    # a word the aligner gave no time is a known small flaw of the approved videos: a few are a note, many are a fault
    allow = max(3, len(v.words) * 3 // 100)
    if short: v.notes.append(f"{len(short)} caption words are never on screen: {', '.join(short[:4])}")
    if len(short) > allow: bad.append(f'{len(short)} caption words are never on screen (max {allow})')
    if len(v.no_caption) > 3: bad.append(f"no caption on screen at {len(v.no_caption)} words, first \"{v.no_caption[0][0]}\" at {v.no_caption[0][1]:.1f} s")
    return bad


CHECKS = [('file', check_file), ('sound', check_sound), ('narration', check_narration), ('picture', check_picture),
          ('scene', check_scene), ('captions', check_captions)]


def precheck(video, story):
    """-> (dict check name -> reasons, the Video or None). Any exception becomes a reason."""
    results = {}
    with tempfile.TemporaryDirectory(prefix='bt-precheck-') as tmp:
        try: v = Video(video, story, tmp)
        except Exception as e: return {'input': [f'{type(e).__name__}: {e}']}, None
        for name, fn in CHECKS:
            try: results[name] = fn(v)
            except (Exception, SystemExit) as e: results[name] = [f'check could not run: {type(e).__name__}: {str(e)[-300:]}']
    return results, v


def transcribe(wav, out):
    takes = []
    for model in ('base.en', 'small.en'):
        from faster_whisper import WhisperModel
        nk._eng['w'] = WhisperModel(model, device='cpu', compute_type='int8')
        takes.append(dict(model=model, text=nk.transcribe([wav])[0]['text']))
    Path(out).write_text(json.dumps(dict(sha1=sha1(wav), takes=takes), indent=1))


def selftest():
    assert not misheard('Hart gave 100 coins in the park.', 'heart gave one hundred coins in park')
    assert misheard('only three inches tall', 'only thirty inches tall')[0][2:] == ('three', 'thirty')
    assert misheard('I have not lied', 'I have lied')[0][2:] == ('not', '')
    assert not misheard('Bye, Mister Lee', 'buy Mr. Lee')
    assert not misheard('banned those too, four times', 'banned those two for times')
    assert not misheard('a year pays one hundred dollars, buying costs a thousand, I was fifteen', 'a year pays $100, buying costs 1,000, I was 15')
    assert misheard('it pays one hundred dollars', 'it pays $10') and misheard('I was fifteen', 'I was 50') and misheard('one hundred dollars', 'one hundred')
    assert confirmed('she hid it', ['she hit it', 'she hid it']) == [] and confirmed('she hid it', ['she hat it', 'she hot it'])
    s = [dict(shot=1.0, t=1 + i * .2, near=.5, heads=[dict(who='hart', outX=.5, outY=0, px=150, hidden=0)]) for i in range(3)]
    assert len(head_cuts(s)) == 1 and len(blocked(s)) == 1 and not head_cuts(s[:2])
    sr, tone = 16000, np.sin(np.arange(16000, dtype=np.float32) * .3)   # 1 s of sound, then quiet, then 1 s of sound
    two = [dict(w='Max.', s=0, e=1, line=0), dict(w='And', s=1.3, e=2.3, line=0)]
    assert [j['ms'] for j in joins(np.concatenate([tone, tone[:4800] * 0, tone]), sr, two)] == [300]
    assert [j['ms'] for j in joins(np.concatenate([tone, tone[:4800], tone]), sr, two)] == [0]
    short = lambda n: joins(np.concatenate([tone, tone[:n] * 0, tone]), sr, [two[0], dict(two[1], s=1.05, e=2.05)])[0]
    assert short(640)['ms'] >= short(640)['min_ms'] and short(320)['ms'] < short(320)['min_ms']   # 40 ms passes, 20 ms blocks
    assert own_boards('function sign(a) {\n  box(a);\n}\n') and not own_boards('function sign(a) {\n  b.userData.sign = 1;\n}\n')
    plant = dict(signCut=[], samples=[], placement=[dict(shot=0, at=1.2, what='me is inside mum')])
    assert framing(plant, HERE / 'placement-test') == ['placement: me is inside mum at 1.2 s']
    with tempfile.TemporaryDirectory() as d:
        r, v = precheck(Path(d) / 'nothing.mp4', d); assert v is None and r['input'], r
    print('selftest ok')


def main():
    if sys.argv[1:2] == ['selftest']: return selftest()
    if sys.argv[1:2] == ['--scene']: return scene_only(sys.argv[2])
    if sys.argv[1:2] == ['--transcribe']: return transcribe(sys.argv[2], sys.argv[3])
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('video'); ap.add_argument('--story'); ap.add_argument('--json')
    a = ap.parse_args()
    results, v = precheck(a.video, a.story or HERE / 'stories' / Path(a.video).stem)
    blocked_ = not results or any(results.values())
    for name, reasons in results.items():
        print(f"  {name:<10} {'ok' if not reasons else 'BLOCK'}")
        for r in reasons[:12]: print(f'      - {r}')
        if len(reasons) > 12: print(f'      - ... and {len(reasons) - 12} more')
    for n in (v.notes if v else []): print(f'  note: {n}')
    print(f"{'BLOCK' if blocked_ else 'PASS'}  {Path(a.video).name}")
    if a.json: Path(a.json).write_text(json.dumps(dict(video=str(a.video), verdict='BLOCK' if blocked_ else 'PASS', checks=results,
                                                       notes=getattr(v, 'notes', []), still_diffs=getattr(v, 'still_diffs', None)), indent=1))
    sys.exit(1 if blocked_ else 0)


if __name__ == '__main__':
    main()
