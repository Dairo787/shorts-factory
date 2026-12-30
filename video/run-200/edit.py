"""Run 200 miles without stopping: python3 edit.py <folder with s1_001.jpg ...> <out.mp4>      ('sound' instead of a folder: only the mix)"""
import os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{H}/..'); from cut import cut, cue, shots
SH = shots('run200')
# sound: only recorded CC0 effects that match the picture, quiet under the voice
t0 = {n: a / 30 for n, a, _ in SH}; end = SH[-1][2] / 30; C = []
steps = lambda n, rate, d, s='step_jog', lu=-18, off=.1: [cue(s, t0[n] + off + k / rate, lu) for k in range(int((d - off - .05) * rate))]; dur = {n: (b - a) / 30 for n, a, b in SH}
C += steps('s1', 5.2, dur['s1'], lu=-19) + steps('s2', 4.5, dur['s2'], 'step_generic', -18) + steps('s3a', 5.2, dur['s3a'], lu=-20) + steps('s5', 5.2, dur['s5'], lu=-20) + steps('s10a', 5.2, dur['s10a'], lu=-18)
C += [cue('whoosh', t0['s1'] + f / 30 - .25, -17) for f in (17, 40, 63)] + [cue('whoosh', t0['s3a'] + f / 30 - .25, -17) for f in (12, 24)] + [cue('whoosh_quick', t0['s3b'] + 20 / 30, -14), cue('cloth', t0['s4'] + .2, -20), cue('cloth', t0['s4'] + 1.3, -21), cue('whoosh', t0['s5'] + .45, -17), cue('cloth', t0['s6'] + .15, -20)]
C += [cue('impact_soft', t0['s7'] + float(os.environ.get('CONTACT', 19)) / 30, -15), cue('impact_soft', t0['s8a'] + float(os.environ.get('LAND', 37)) / 30, -14), cue('whoosh', t0['s8a'] + 1.75, -19)] + steps('s8b', 1.56, dur['s8b'], 'step_jog', -18, .3)
C += [cue('whoosh', t0['s9a'], -16), cue('sizzle', t0['s9a'] + .1, -20, dur=1.4), cue('sizzle', t0['s9b'], -21, dur=1.4), cue('whoosh_quick', t0['s10a'] + .55, -14), cue('body_hit', t0['s10c'] + 12 / 30 + .06, -13)]
B = [dict(sfx='wind', **{'from': 0, 'to': round(t0['s2'], 3)}, lu=-25, fade=.05), dict(sfx='crowd', **{'from': round(t0['s2'], 3), 'to': round(t0['s3a'], 3)}, lu=-27, fade=.08), dict(sfx='wind', **{'from': round(t0['s3a'], 3), 'to': round(t0['s7'], 3)}, lu=-24, fade=.05), dict(sfx='wind', **{'from': round(t0['s7'], 3), 'to': round(t0['s10c'], 3)}, lu=-28, fade=.1), dict(sfx='countryside', **{'from': round(t0['s10c'], 3), 'to': round(end, 3)}, lu=-26, fade=.1)]
cut(H, SH, *sys.argv[1:3], C, B)
