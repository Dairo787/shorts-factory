"""job.json to workflow outputs. "full": "1080:32" renders every frame of the story ("only" limits the shots) in chunks."""
import ast, json, re
J = json.load(open('job.json')); st = J['story']; assert re.fullmatch(r'[a-z0-9]+', st); P = list(J.get('parts', []))
if J.get('full'):
    src = open(f'engine/{st}.py').read(); LEN = ast.literal_eval(re.search(r'^LEN = (\[.*\])', src, re.M)[1]); c = J.get('chunk', 24)
    P += [f'{s}:{a}-{min(n, a + c - 1)}:{J["full"]}' for s, n in LEN if not J.get('only') or s in J['only'] for a in range(1, n + 1, c)]
assert len(P) <= 250; assert all(re.fullmatch(r'[a-z0-9:,\- ]+', p) for p in P)
assert re.fullmatch(r'(full|clip:[a-z0-9,]+)?', J.get('cut', ''))
print('parts=' + json.dumps(P)); print('story=' + st); print('cut=' + J.get('cut', '')); print('runs=' + ' '.join(str(int(r)) for r in J.get('runs', [])))
