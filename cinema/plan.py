"""Turn the job into the workflow matrix (one entry per cloud machine). The job is JOB (workflow_dispatch) or job.json:
{"what": "mix", "parts": ["shot:h1:still:540:24", ...]}                      render these parts
{"video": "heart", "full": "864:32", "only": ["h1"], "cut": true}            render a whole video (or only these shots), then cut it
{"video": "heart", "runs": [123, 456], "cut": true}                          only cut: frames of earlier runs, a later run wins
video = folder in video/; its shots are in cinema/<video without dashes>.py. compare = release tag/file.mp4 to compare the cut with."""
import json, os, re, subprocess, sys
D = os.path.dirname(os.path.abspath(__file__)); J = json.loads(os.environ.get('JOB') or open(f'{D}/job.json').read()); v = J.get('video', ''); assert re.fullmatch(r'[a-z0-9-]*', v), v
mod = v.replace('-', ''); P = [str(p) for p in J.get('parts', [])]; assert not (v and not os.path.exists(f'{D}/{mod}.py')), f'no cinema/{mod}.py'
if J.get('full'): P += [p + ':' + J['full'] for p in json.loads(subprocess.check_output([sys.executable, f'{D}/plan_shots.py', mod, str(J.get('chunk', 6)), *J.get('only', [])]))]
assert len(P) <= 256, f'{len(P)} parts, GitHub allows 256: use a bigger "chunk"'
runs = ' '.join(str(int(r)) for r in J.get('runs', [])); cmp = J.get('compare', ''); assert re.fullmatch(r'[\w./-]*', cmp), cmp
for k, x in dict(what=J.get('what', 'mix'), matrix=json.dumps(P), video=v, mod=mod, cut='yes' if J.get('cut') and v else '', runs=runs, compare=cmp).items(): print(f'{k}={x}')
