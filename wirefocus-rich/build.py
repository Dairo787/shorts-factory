#!/usr/bin/env python3
"""WireFocus rich TEST: folder -> <folder>/work/ for render2d.mjs. Like glow-figure/build.py, plus rich.js.
    python3 wirefocus-rich/build.py wirefocus-rich/<slug> <length s>    (the length of the finished audio track)"""
import json, shutil, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; GF = HERE.parent / 'glow-figure'
vd = Path(sys.argv[1]).resolve(); dur = float(sys.argv[2])
words = json.loads((vd / 'narration' / 'words.json').read_text())['words']
assert words and words[-1]['e'] < dur, 'words.json is empty or longer than the audio'
work = vd / 'work'; shutil.rmtree(work, ignore_errors=True); shutil.copytree(GF / 'fonts', work / 'fonts')
shutil.copy(GF / 'glow.js', work); shutil.copy(HERE / 'rich.js', work); shutil.copy(vd / 'story.js', work)
html = (GF / 'template.html').read_text().replace('<script src="story.js">', '<script src="rich.js"></script>\n<script src="story.js">')
assert 'rich.js' in html
data = {'words': [{k: w[k] for k in ('w', 's', 'e', 'line')} for w in words], 'dur': dur}
(work / 'index.html').write_text(html.replace('__DATA__', json.dumps(data).replace('</', '<\\/')))
