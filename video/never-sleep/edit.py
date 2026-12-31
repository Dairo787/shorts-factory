"""What if you never slept again: python3 edit.py <folder with n1_001.jpg ...> <out.mp4>      ('sound' instead of a folder: only the mix)"""
import os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{H}/..'); from cut import cut, cue, bed, shots
SH = shots('neversleep'); t0 = {n: a / 30 for n, a, _ in SH}; end = SH[-1][2] / 30; at = lambda n, f: t0[n] + f / 30   # f = frame inside the shot
# only recorded effects that match the picture, quiet under the voice
C = [cue('metal_click', at('n1', f), -25) for f in (2, 31)] + [cue('cloth', at('n1', 10), -26), cue('whoosh', at('n2', 18), -23), cue('whoosh', at('n2', 62), -23), cue('whoosh', at('n2', 104), -23)]
C += [cue('heart_thump', at('n3', 15 + 13.8 * i), -22) for i in range(5)] + [cue('whoosh', at('n4', 4), -25), cue('cloth', at('n5', 6), -24), cue('cloth', at('n5', 30), -25), cue('cloth', at('n5', 52), -26)]
C += [cue('whoosh', at('n7', 28), -24), cue('whoosh_quick', at('n7', 68), -25)] + [cue('metal_click', at('n8', f), -21) for f in (4, 34, 64)] + [cue('whoosh', at('n9', f), -26) for f in (6, 32)]
C += [cue('whoosh', at('n10', 6), -23), cue('step_snow', at('n11', 38), -20), cue('step_snow', at('n11', 45), -19), cue('step_snow', at('n11', 52), -19), cue('step_snow', at('n11', 58), -21), cue('whoosh_quick', at('n11', 60), -18)]
B = [bed('room_tone', 0, t0['n2'], -29), bed('wind', t0['n2'], t0['n3'], -22, .1), bed('room_tone', t0['n3'], t0['n6'], -28), bed('inside_flow', t0['n6'], t0['n7'], -21, .06), bed('room_tone', t0['n7'], t0['n9'], -28), bed('wind', t0['n9'], end, -21, .1)]
cut(H, SH, *sys.argv[1:3], C, B)
