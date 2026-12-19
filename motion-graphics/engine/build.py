#!/usr/bin/env python3
"""InfoMotion Daily (motion-graphics) engine: video folder -> <folder>/work/ ready for render.mjs.

    python3 motion-graphics/engine/build.py motion-graphics/<slug>    # prints the video length in seconds
    python3 motion-graphics/engine/build.py selftest

Needs <slug>/story.js and <slug>/narration/{voice.wav,words.json} (agents/narrate.py make|estimate). The video is the
narration plus a 0.6 s hold. Captions: chunks of up to 3 words (at most 18 characters), cut after punctuation and at
line ends; a word with a digit is shown in amber.
"""
import json, re, shutil, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
HOLD = 0.6


def caps(words):
    out, cur = [], []
    for i, x in enumerate(words):
        cur.append(x)
        nxt = words[i + 1] if i + 1 < len(words) else None
        text = ' '.join(w['w'] for w in cur)
        brk = (nxt is None or nxt['line'] != x['line'] or re.search(r'[.,!?;:]$', x['w']) or len(cur) >= 3
               or len(text + ' ' + nxt['w']) > 18)
        if brk:
            out.append(cur); cur = []
    res = []
    for k, g in enumerate(out):
        nxt = out[k + 1][0]['s'] if k + 1 < len(out) else None
        e = g[-1]['e'] + 0.35 if nxt is None or nxt - g[-1]['e'] > 0.5 else nxt
        toks = [re.sub(r'[.,;:]+$', '', w['w']) for w in g]
        res.append(dict(text=' '.join(toks), s=round(g[0]['s'], 3), e=round(e, 3), line=g[0]['line'],
                        emphasis=[j for j, t in enumerate(toks) if re.search(r'\d', t)]))
    return res


def spec(words_json):
    d = json.loads(Path(words_json).read_text())
    words = [dict(w=w['w'], s=w['s'], e=w['e'], line=w['line']) for w in d['words']]
    assert words and all(w['s'] <= w['e'] for w in words), 'words.json is empty or broken'
    lines = [dict(id=f'L{i + 1:02d}', text=l['text'], s=l['s'], e=l['e']) for i, l in enumerate(d['lines'])]
    return dict(words=words, lines=lines, caps=caps(words))


def build(vd):
    vd = Path(vd).resolve()
    wav = vd / 'narration' / 'voice.wav'
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(wav)])) + HOLD
    work = vd / 'work'
    shutil.rmtree(work, ignore_errors=True)
    shutil.copytree(HERE / 'fonts', work / 'fonts'); shutil.copytree(HERE / 'vendor', work / 'vendor')
    shutil.copy(HERE / 'mg.js', work / 'mg.js'); shutil.copy(vd / 'story.js', work / 'story.js')
    data = json.dumps(spec(vd / 'narration' / 'words.json'), ensure_ascii=False).replace('</', '<\\/')
    (work / 'index.html').write_text((HERE / 'template.html').read_text().replace('__SPEC__', data).replace('__DURATION__', f'{dur:.3f}'))
    return dur


def selftest():
    W = lambda w, s, l: dict(w=w, s=s, e=s + .3, line=l)
    ws = [W('In', 0, 0), W('1977,', .4, 0), W('the', .8, 0), W('first', 1.2, 0), W('satellite', 1.6, 0), W('flew.', 2.0, 0), W('Then', 3.5, 1)]
    c = caps(ws)
    assert [x['text'] for x in c] == ['In 1977', 'the first', 'satellite flew', 'Then'], c
    assert c[0]['emphasis'] == [1] and c[2]['e'] == round(2.3 + .35, 3) and c[0]['e'] == .8
    assert all(len(x['text']) <= 18 for x in c)
    print('selftest ok')


if __name__ == '__main__':
    if sys.argv[1:] == ['selftest']: selftest()
    elif len(sys.argv) == 2: print(f'{build(sys.argv[1]):.3f}')
    else: sys.exit(__doc__)
