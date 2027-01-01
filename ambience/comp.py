"""Bring a finished scene to life. The scene itself is rendered once per light; every frame here is the sum of those lights, each with its own
flicker, plus moving things. Every motion runs a whole number of cycles in the loop, so the last frame leads into the first.
python3 comp.py PLATES OUT LOOP_SECONDS [still|clip|loop|raw|part] [fps]"""
import os, sys, importlib; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import engine
if __name__ == '__main__': engine.main(importlib.import_module('move_' + engine.SCENE).frame)
