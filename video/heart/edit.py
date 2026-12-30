"""Why does your heart keep beating: python3 edit.py <folder with h1_001.jpg ...> <out.mp4>      ('sound' instead of a folder: only the mix)"""
import os, re, sys, math
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{H}/..'); from cut import cut, cue, bed, shots
SH = shots('heart'); t0 = {n: a / 30 for n, a, _ in SH}; end = SH[-1][2] / 30
# the picture and the sound share one list of beats: read it from the shots
src = lambda f, pat: re.search(pat, open(f'{H}/../../cinema/{f}.py').read(), re.S | re.M).group(0); exec(src('body', r'^def every.*?return out') + '\n' + src('heart', r'^SIGNAL = .*?every\(92[^\n]*'))
shot = lambda t: [n for n, a, _ in SH if a / 30 <= t + 1e-6][-1]; INSIDE = ('h2', 'h3', 'h4', 'h5', 'h6a', 'h6b')
# only recorded effects that match the picture, quiet under the voice: a thump at every beat, a monitor in the hospital
C = [cue('heart_thump', t - .03, -13 if shot(t) in INSIDE else -15) for t in BEATS if 0 < t < end - .3]
C += [cue('monitor_bip', t, -22 if shot(t) == 'h9' else -19) for t in BEATS if shot(t) in ('h9', 'h10') and t < end - .15]
C += [cue('whoosh', t0['h2'] - .15, -19), cue('whoosh', SIGNAL[0] + .1, -19), cue('whoosh_quick', t0['h6b'] - .05, -17), cue('whoosh', t0['h7'] + .1, -20), cue('whoosh', t0['h7'] + 2.4, -20)]
C += [cue('cloth', t0['h1'] + .35, -23), cue('metal_click', 27.45, -15), cue('knife', 27.12, -22), cue('cloth', t0['h10'] + .3, -23), cue('breath_run_m', t0['h8c'] + .1, -20, dur=1.5)]
C += [cue('step_jog', t0['h8c'] + f / 30, -17) for f in map(int, os.environ.get('STEPS', '5,14,22,31,39,47').split(','))]
B = [bed('room_tone', 0, t0['h2'], -30, .05), bed('inside_flow', t0['h2'], t0['h7'], -24), bed('countryside', t0['h7'], t0['h8c'], -27), bed('wind', t0['h8c'], t0['h9'], -25, .05), bed('room_tone', t0['h9'], end, -27)]
cut(H, SH, *sys.argv[1:3], C, B)
