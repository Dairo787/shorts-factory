"""python3 video/test_gate.py: the gate lets a good video through and stops each kind of bad one (no network)."""
import hashlib, json, os, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import gate
T = tempfile.mkdtemp(); gate.V = f'{T}/video'; D = f'{T}/video/a-b'; os.makedirs(f'{D}/narration'); os.makedirs(f'{T}/cinema'); os.makedirs(f'{T}/cut'); gate.on_page = lambda u, q: q == 'four words on page'
def put(p, t): open(f'{D}/{p}', 'w').write(t if isinstance(t, str) else json.dumps(t))
def good():
    put('script.txt', 'Why is it so?\nIt takes about five hours.\n'); put('02-claim-ledger.md', '| Id | Claim | S | E | Safe |\n|---|---|---|---|---|\n| C1 | it is so | u | q | yes |\n| C2 | about 5 hours | u | q | yes, with "about" |\n')
    put('04-draft.md', '# Draft\n\nL01 Why is it so? [C1]\nL02 It takes about five hours. [C2]\n'); put('credits.txt', '"x" by y\n'); put('post.txt', 'Title\n#a\n\nSources:\nu\n\n"x" by y\n'); open(f'{T}/cinema/ab.py', 'w').write('Person("ian")')
    put('facts.json', dict(sha=gate.facts_sha('a-b'), lines=[dict(line=l, ok=True, url='u', quote='four words on page') for l in gate.lines('a-b')]))
    put('narration/report.json', dict(voice='Carter', flagged=[])); put('narration/words.json', [dict(w=w) for w in 'Why is it so? It takes about five hours.'.split()])
    open(f'{T}/cut/a-b.mp4', 'wb').write(b'film'); open(f'{T}/cut/edit.log', 'w').write("CHECK 9 frames; ['4: flash +5.0']\nself-check ok\nDONE x\n"); put('look.json', dict(sha=hashlib.sha256(b'film').hexdigest()[:16], ok=True, problems=[], jumps_ok=[4]))
pre = lambda: gate.words('a-b') + gate.facts('a-b') + gate.narration('a-b') + gate.texts('a-b'); fin = lambda: gate.final('a-b', f'{T}/cut')
good(); assert pre() == [] and fin() == [], (pre(), fin())
for name, p, t in [('number', '02-claim-ledger.md', '| C1 | a | u | q | yes |\n| C2 | about 6 hours | u | q | yes |'), ('unsafe', '02-claim-ledger.md', '| C1 | a | u | q | no |\n| C2 | 5 | u | q | yes |'), ('no id', '04-draft.md', 'L01 Why is it so? [C1]'), ('changed script', 'script.txt', 'Why is it so?\nIt takes about five long hours.'), ('pause', 'script.txt', 'Why is it so? <pause>'),
                   ('flag', 'narration/report.json', dict(voice='Carter', flagged=['x'])), ('voice', 'narration/report.json', dict(voice='Bob')), ('misread', 'narration/words.json', [dict(w='Why')]), ('credit', 'post.txt', 'Title\nSources:'), ('fact no', 'facts.json', None), ('model', '../../cinema/ab.py', 'Person("2003")')]:
    good()
    if name == 'fact no': f = json.loads(gate.read('a-b', 'facts.json')); f['lines'][0]['ok'] = False; t = f
    put(p, t); assert pre(), name
for name, t in [('no', dict(ok=False, problems=['x'])), ('other film', dict(sha='0')), ('jump', dict(jumps_ok=[]))]:
    good(); k = json.loads(gate.read('a-b', 'look.json')); k.update(t); put('look.json', k); assert fin(), name
good(); open(f'{T}/cut/edit.log', 'w').write("CHECK 9 frames; ['4: black']\nself-check ok\nDONE x\n"); assert fin(), 'black'
good(); [put(f'look-{i}.json', '{}') for i in (1, 2, 3)]; assert fin(), 'rounds'
print('gate: ok')
