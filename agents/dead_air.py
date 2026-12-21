#!/usr/bin/env python3
"""Dead-air check: the longest silence between two narrated words (narration/words.json). Standard library only.

    python3 agents/dead_air.py <video dir>...    # exit 1 if any gap is over LIMIT: the render workflow then posts nothing

Owner 2026-12-22: stops of 1-2 s after a sentence lose viewers. Bryce's own breaks inside one take are 0.4-0.6 s; the old
<pause> takes gave about 1.1 s. narrate.py --one-take prevents them; this check catches anything that still gets through.
"""
import json, sys

LIMIT = 1.0  # seconds


def longest(words):
    return max(((round(b['s'] - a['e'], 2), a['w']) for a, b in zip(words, words[1:])), default=(0.0, ''))


if __name__ == '__main__':
    assert longest([dict(w='a', s=0, e=1), dict(w='b', s=1.5, e=2)]) == (0.5, 'a')
    bad = 0
    for d in sys.argv[1:]:
        g, w = longest(json.load(open(f'{d}/narration/words.json'))['words'])
        print(f'{d}: longest silence {g:.2f} s after "{w}" (limit {LIMIT} s)')
        if g > LIMIT: print(f'::error::{d}: {g:.2f} s of dead air after "{w}"'); bad = 1
    sys.exit(bad)
