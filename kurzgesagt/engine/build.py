#!/usr/bin/env python3
"""Explainer Atlas engine: video folder -> <folder>/work/ ready for render.mjs.

    python3 kurzgesagt/engine/build.py kurzgesagt/<slug>   # needs story.js and narration/{voice.wav,words.json}; prints the duration

The video length is the narration length (it already ends with the narrator's tail pause) plus a 0.3 s hold.
"""
import json, shutil, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
vd = Path(sys.argv[1]).resolve()
wav = vd / 'narration' / 'voice.wav'
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(wav)]).decode()) + 0.3
words = json.loads((vd / 'narration' / 'words.json').read_text())['words']
assert words and all(w['s'] <= w['e'] for w in words), 'words.json is empty or broken'
data = {'words': [{'w': w['w'], 's': w['s'], 'e': w['e'], 'line': w['line']} for w in words], 'dur': round(dur, 3)}
work = vd / 'work'
shutil.rmtree(work, ignore_errors=True)
shutil.copytree(HERE / 'fonts', work / 'fonts'); shutil.copytree(HERE / 'vendor', work / 'vendor')
shutil.copy(HERE / 'k.js', work / 'k.js'); shutil.copy(vd / 'story.js', work / 'story.js')
(work / 'index.html').write_text((HERE / 'template.html').read_text().replace('__DATA__', json.dumps(data).replace('</', '<\\/')))
print(f'{dur:.3f}')
