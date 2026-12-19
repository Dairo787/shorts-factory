#!/usr/bin/env python3
"""StickFolkFacts (stick-figure) engine: video folder -> <folder>/work/, a page that render2d.mjs and cues.mjs open.

    python3 stick-figure/build.py stick-figure/<slug>

Needs <dir>/script.txt, <dir>/shots.js and <dir>/narration/{voice.wav,words.json} (real or the stand-in from
`agents/narrate.py estimate`). Optional <dir>/breaks.json = {"lines": [[caption, ...] per script line], "emphasis":
[[line index, word index], ...], "band": [1060, 1240]}; without it the captions are grouped automatically
(1 to 3 words, at most 16 characters, a new caption after , . ? ! ; :). Captions keep the words exactly as written.
Prints the voice length in seconds.
"""
import json, re, shutil, sys, wave
from pathlib import Path

ENGINE = Path(__file__).resolve().parent / 'engine'
LIB = ['lib.js', 'chars.js', 'costumes.js', 'env.js', 'props.js', 'sound.js', 'main.js', 'seek.js', 'index.html']


def auto_breaks(lines):
    out = []
    for words in lines:
        caps, cur = [], []
        for w in words:
            if cur and (len(cur) == 3 or len(' '.join(cur + [w])) > 16 or re.search(r'[,.?!;:]$', cur[-1])):
                caps.append(' '.join(cur)); cur = []
            cur.append(w)
        caps.append(' '.join(cur)); out.append(caps)
    return {'lines': out, 'emphasis': [], 'band': [1060, 1240]}


def build(vd):
    vd = Path(vd).resolve()
    script = [l for l in (re.sub(r'\s*<pause [0-9.]+>\s*$', '', s).strip() for s in (vd / 'script.txt').read_text().splitlines()) if l]
    words = json.loads((vd / 'narration' / 'words.json').read_text())['words']
    assert words and all(w['s'] <= w['e'] for w in words), 'narration/words.json is empty or broken'
    by_line = [[w['w'] for w in words if w['line'] == i] for i in range(len(script))]
    assert by_line == [l.split() for l in script], 'narration/words.json does not match script.txt: run the narration again'
    with wave.open(str(vd / 'narration' / 'voice.wav')) as w: dur = w.getnframes() / w.getframerate()
    br = json.loads((vd / 'breaks.json').read_text()) if (vd / 'breaks.json').exists() else auto_breaks(by_line)
    work = vd / 'work'
    shutil.rmtree(work, ignore_errors=True); work.mkdir()
    for f in LIB: shutil.copy(ENGINE / f, work / f)
    shutil.copytree(ENGINE / 'fonts', work / 'fonts')
    shutil.copy(vd / 'shots.js', work / 'shots.js')
    data = [{'w': w['w'], 's': w['s'], 'e': w['e'], 'line': w['line']} for w in words]
    (work / 'words.js').write_text(f'// from narration/words.json (written by stick-figure/build.py)\nconst WORDS = {json.dumps(data)};\nconst VOICE_END = {dur:.3f};\n')
    (work / 'warp.js').write_text('window.WARP = null;  // shots are timed to this narration directly\n')
    (work / 'breaks.js').write_text(f'window.BREAKS = {json.dumps(br)};\n')
    return dur


def selftest():
    b = auto_breaks([['22', 'drivers', 'in', 'Japan', 'drove', 'round', 'a', 'circle.'], ['Why?', 'Because', 'extraordinarily', 'so.']])
    assert b['lines'] == [['22 drivers in', 'Japan drove', 'round a circle.'], ['Why?', 'Because', 'extraordinarily', 'so.']], b
    print('selftest ok')


if __name__ == '__main__':
    if sys.argv[1:] == ['selftest']: selftest()
    elif len(sys.argv) == 2: print(f'{build(sys.argv[1]):.3f}')
    else: sys.exit(__doc__)
