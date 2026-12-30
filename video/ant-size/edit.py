"""What if you were shrunk to the size of an ant: python3 edit.py <folder with a1_001.jpg ...> <out.mp4>      ('sound' instead of a folder: only the mix)"""
import os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{H}/..'); from cut import cut, cue, bed, shots
SH = shots('antsize'); t0 = {n: a / 30 for n, a, _ in SH}; end = SH[-1][2] / 30; at = lambda n, f: t0[n] + f / 30   # f = frame inside the shot
# only recorded effects that match the picture, quiet under the voice
C = [cue('cloth', at('a1', 12), -23), cue('whoosh_quick', at('a2a', 0), -18, dur=1.2), cue('impact_soft', at('a2b', 9), -17), cue('cloth', at('a2b', 22), -23)]
C += [cue('cloth', at('a4', 3), -22), cue('impact_soft', at('a4', 8), -23), cue('cloth', at('a6', 6), -23), cue('cloth', at('a6', 38), -24), cue('whoosh', at('a7', 8), -22), cue('cloth', at('a8', 26), -23)]
C += [cue('step_generic', at('a5', f), -21) for f in (int(x) for x in os.environ.get('A5', '9,26,43,60,77,94').split(','))]
C += [cue('whoosh', at('a8', 26), -20), cue('body_hit', at('a8', 40), -20), cue('pour', at('a8', 41), -21, dur=.9), cue('cloth', at('a9', 10), -22), cue('pour', at('a9', 30), -25, dur=1.2)]
C += [cue('step_generic', at('a10', f), -19) for f in (int(x) for x in os.environ.get('A10', '14,42,70').split(','))] + [cue('pour', at('a10', 8), -27, dur=2.4), cue('whoosh', at('a12', 12), -23)]
B = [bed('room_tone', 0, t0['a2a'], -28), bed('wind', t0['a2a'], at('a2b', 9), -22, .04), bed('room_tone', at('a2b', 9), t0['a3'], -28), bed('wind', t0['a3'], t0['a4'], -20, .06), bed('room_tone', t0['a4'], t0['a11'], -28), bed('underwater', t0['a11'], t0['a12'], -19, .05), bed('room_tone', t0['a12'], end, -28)]
cut(H, SH, *sys.argv[1:3], C, B)
