#!/usr/bin/env python3
"""Glow-figure engine (Minimalistic Graphics): video folder -> <folder>/work/ ready for kit/render.mjs.

    python3 build.py <video dir>     # needs <dir>/story.js and <dir>/narration/{voice.wav,words.json}; prints the duration

The video length is the narration length plus a 0.6 s hold.
"""
import json, shutil, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
KIT = HERE   # repo copy: fonts live in glow-figure/fonts
vd = Path(sys.argv[1]).resolve()
wav = vd / 'narration' / 'voice.wav'
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(wav)]).decode()) + 0.6
words = json.loads((vd / 'narration' / 'words.json').read_text())['words']
assert words and all(w['s'] <= w['e'] for w in words), 'words.json is empty or broken'
data = {'words': [{'w': w['w'], 's': w['s'], 'e': w['e'], 'line': w['line']} for w in words], 'dur': round(dur, 3)}

work = vd / 'work'
shutil.rmtree(work, ignore_errors=True); (work / 'fonts').mkdir(parents=True)
for f in ('inter-600-normal.woff2', 'inter-700-normal.woff2', 'inter-tight-latin-800-normal.woff2'):
    shutil.copy(KIT / 'fonts' / f, work / 'fonts' / f)
shutil.copy(HERE / 'glow.js', work / 'glow.js'); shutil.copy(vd / 'story.js', work / 'story.js')
(work / 'index.html').write_text((HERE / 'template.html').read_text().replace('__DATA__', json.dumps(data).replace('</', '<\\/')))
print(f'{dur:.3f}')
