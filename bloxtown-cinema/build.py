#!/usr/bin/env python3
"""Presentation test layer: cinema.js + <story>/scene.js -> <story>/story.js, then the production build (unchanged).

    python3 bloxtown-cinema/build.py bloxtown-cinema/stories/<slug>      # prints the duration, like the production build
"""
import subprocess, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
vd = Path(sys.argv[1]).resolve()
(vd / 'story.js').write_text((HERE / 'cinema.js').read_text() + '\n' + (vd / 'scene.js').read_text())
sys.exit(subprocess.call([sys.executable, str(HERE.parent / 'bloxtown-engine' / 'engine' / 'build.py'), str(vd)]))
