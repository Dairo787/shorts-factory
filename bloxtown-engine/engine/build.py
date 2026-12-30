#!/usr/bin/env python3
"""BloxTown engine: story folder -> <folder>/work/ ready for render.mjs. Copy of minecraft/engine/build.py with bt.js.

    python3 bloxtown-engine/engine/build.py bloxtown-engine/stories/<slug>   # needs story.js and narration/{voice.wav,words.json}; prints the duration

The video length is the narration length plus a 0.4 s hold, rounded UP to whole bars of the music loop (music.json:
start_s..end_s holds `bars` bars). So the video ends on a bar line, and when TikTok/Shorts replays it the loop carries on
from its start in rhythm (owner 2026-12-20: the music must not just stop; it continues from the start, like a loop).
"""
import json, os, shutil, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
vd = Path(sys.argv[1]).resolve()
wav = vd / 'narration' / 'voice.wav'
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(wav)]).decode()) + 0.4
mc = json.loads((HERE.parent / 'music' / 'music.json').read_text())
bar = (float(mc['end_s']) - float(mc.get('start_s', 0))) / int(mc.get('bars', 8))
dur = -(-dur // bar) * bar   # whole bars
words = json.loads((vd / 'narration' / 'words.json').read_text())['words']
assert words and all(w['s'] <= w['e'] for w in words), 'words.json is empty or broken'
data = {'words': [{'w': w['w'], 's': w['s'], 'e': w['e'], 'line': w['line']} for w in words], 'dur': round(dur, 3),
        'houses': 2 if os.environ.get('BT_HOUSES') == '2' else 1,
        'nofix': bool(os.environ.get('BT_NOFIX'))}   # house look; 2 is not yet approved by the owner
work = vd / 'work'
shutil.rmtree(work, ignore_errors=True)
shutil.copytree(HERE / 'fonts', work / 'fonts'); shutil.copytree(HERE / 'vendor', work / 'vendor')
shutil.copy(HERE / 'bt.js', work / 'bt.js')
story = (vd / 'story.js').read_text()
if story.startswith('// cinema'):
    # a writers'-library story: line 1 becomes the import (so error line numbers stay the story's own); the block lets the
    # story use any name without a clash
    for f in ('cinema.js', 'kit.js', 'placement.js'):
        shutil.copy(HERE / f, work / f)
    names = 'cast, place, shot, thing, fx, snd, w, L, END, box, cyl, sph, mesh, grp, plastic, THREE, __done'
    body = story.split('\n', 1)[1] if '\n' in story else ''
    (work / 'story.js').write_text(f"import {{ {names} }} from './kit.js'; {{\n{body}\n}}\n__done();\n")
else:
    shutil.copy(vd / 'story.js', work / 'story.js')
(work / 'index.html').write_text((HERE / 'template.html').read_text().replace('__DATA__', json.dumps(data).replace('</', '<\\/')))
print(f'{dur:.3f}')
