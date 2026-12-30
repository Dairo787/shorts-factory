"""Checks of a Zany video in the cinema look. It never renders and never posts. Plain Python, runs on any machine.

  python3 video/gate.py pre <video>     before the full render: ledger, fact check (pages are opened again), narration, credits, retired model
  python3 video/gate.py sha <video>     the values the two checkers copy into facts.json and look.json
  python3 video/gate.py final <video> <cut folder>     after the cut: every frame checked, look check says yes about exactly this mp4

Exit 0 = GOOD / READY, exit 1 = the reasons. Folder video/<video>/: script.txt, 02-claim-ledger.md, 04-draft.md, narration/, post.txt,
credits.txt, edit.py, facts.json, look.json, look-1.json and look-2.json (earlier rejections). Never weaken a check to get a video through."""
import hashlib, html, json, os, re, sys, urllib.request
V = os.path.dirname(os.path.abspath(__file__)); RETIRED = ('2003',); MAX_FIXES = 2   # person 2003: retired by the owner
WORDS = dict(zip('two three four five six seven eight nine ten eleven twelve twenty thirty forty fifty hundred thousand million billion'.split(), '2 3 4 5 6 7 8 9 10 11 12 20 30 40 50 hundred thousand million billion'.split()))

def read(*p): return open(os.path.join(V, *p), encoding='utf-8').read()
def sha(*b): h = hashlib.sha256(); [h.update(x) for x in b]; return h.hexdigest()[:16]
def lines(v): return [l.strip() for l in read(v, 'script.txt').splitlines() if l.strip()]
def facts_sha(v): return sha(read(v, 'script.txt').encode(), read(v, '02-claim-ledger.md').encode())
def plain(s): return ' '.join(re.findall(r'[a-z0-9]+', html.unescape(s).lower().replace('\u2019', "'")))
def numbers(s): return {WORDS.get(w, w) for w in re.findall(r'[a-z]+|\d+', s.lower().replace(',', '')) if w in WORDS or w.isdigit()}

def on_page(url, quote):
    """True if the quoted words are really on the page."""
    r = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=40); page = r.read(8_000_000).decode(r.headers.get_content_charset() or 'utf-8', 'replace')
    page = re.sub(r'(?s)<(script|style)\b.*?</\1>', ' ', page); return any(plain(quote) in plain(re.sub(r'<[^>]+>', gap, page)) for gap in (' ', ''))

def words(v):
    """Every line rests on ledger rows that are safe to narrate and hold the same numbers."""
    rows = {c[0]: c for l in read(v, '02-claim-ledger.md').splitlines() if re.match(r'\|\s*C\d+\s*\|', l) for c in [[x.strip() for x in l.strip().strip('|').split('|')]]}
    draft = {m[1].strip(): re.findall(r'C\d+', m[2]) for m in re.finditer(r'^L\d+ (.+?) \[([^\]]+)\]\s*$', read(v, '04-draft.md'), re.M)}; bad = [] if rows else ['the ledger has no readable rows']
    if '<pause' in read(v, 'script.txt') or '\n\n' in read(v, 'script.txt').strip(): bad.append('script has a <pause> or a blank line')
    for l in lines(v):
        ids = draft.get(l)
        if not ids: bad.append(f'no ledger id for "{l}"'); continue
        bad += [f'{i} is not in the ledger ("{l}")' for i in ids if i not in rows] + [f'{i} is not marked safe ("{l}")' for i in ids if i in rows and not rows[i][-1].lower().startswith('yes')]
        have = set().union(*(numbers(rows[i][1]) for i in ids if i in rows)); bad += [f'number {n} of "{l}" is not in the claim' for n in numbers(l) - have]
    return bad

def facts(v):
    try: f = json.loads(read(v, 'facts.json'))
    except FileNotFoundError: return ['no facts.json: the independent fact check is missing']
    if f['sha'] != facts_sha(v): return ['script or ledger changed after the fact check']
    rows = {r['line']: r for r in f['lines']}; bad = []
    for l in lines(v):
        r = rows.get(l)
        if not r or r['ok'] is not True: bad.append(f'fact check does not say yes: "{l}" {(r or {}).get("why", "")}'); continue
        if len(plain(r['quote']).split()) < 4: bad.append(f'quote too short: "{l}"'); continue
        try:
            if not on_page(r['url'], r['quote']): bad.append(f'quote is not on {r["url"]} ("{l}")')
        except Exception as e: bad.append(f'page does not open: {r["url"]} ({e})')
    return bad

def narration(v):
    r = json.loads(read(v, 'narration/report.json')); w = json.loads(read(v, 'narration/words.json')); w = w if isinstance(w, list) else w['words']; bad = [f'narration flagged: {x}' for x in r.get('flagged', [])]
    if r.get('voice') != 'Carter': bad.append(f'narrator is {r.get("voice")}, not Carter')
    said, want = plain(' '.join((x.get('w') or x['word']) for x in w)).replace(' ', ''), plain(' '.join(lines(v))).replace(' ', '')
    return bad + ([] if said == want else ['the narration does not say the words of script.txt'])

def texts(v):
    p = read(v, 'post.txt'); c = [l for l in read(v, 'credits.txt').splitlines() if l.strip()]; code = read('..', 'cinema', v.replace('-', '') + '.py')
    return [f'missing in post.txt: {l[:70]}' for l in c if l not in p] + ([] if 'Sources:' in p else ['post.txt has no sources']) + ([] if len(p.splitlines()[0]) < 60 else ['title is 60 characters or longer']) + [f'retired person {m}' for m in RETIRED if re.search(rf'\b{m}\b', code)]

def final(v, cut):
    log = open(f'{cut}/edit.log').read(); m = hashlib.sha256(open(f'{cut}/{v}.mp4', 'rb').read()).hexdigest() if os.path.exists(f'{cut}/{v}.mp4') else re.search(r'^SHA256 (\w+)', log, re.M)[1]
    try: k = json.loads(read(v, 'look.json'))
    except FileNotFoundError: return ['no look.json: the independent look check is missing']
    bad = [] if 'DONE' in log and 'self-check ok' in log else ['the cut did not finish']; old = [f for f in os.listdir(f'{V}/{v}') if re.fullmatch(r'look-\d+\.json', f)]
    seen = re.search(r'^CHECK \d+ frames; \[(.+)\]', log, re.M)   # a cell or a sign passing the lens is a jump too, so the look checker has to name each one
    for x in re.findall(r"'(\d+): (\w+)", seen[1]) if seen else []:
        if x[1] in ('black', 'frozen') or int(x[0]) not in k.get('jumps_ok', []): bad.append(f'frame {x[0]}: {x[1]}')
    if k['sha'] != m[:16]: bad.append('look.json is about another mp4')
    if k['ok'] is not True or k['problems']: bad.append('look check says no: ' + '; '.join(k['problems']))
    return bad + ([f'{len(old)} earlier looks said no, only {MAX_FIXES} fix rounds are allowed'] if len(old) > MAX_FIXES else [])

if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) < 2 or a[0] not in ('pre', 'sha', 'final', 'words') or not re.fullmatch(r'[a-z0-9-]+', a[1]): sys.exit(__doc__)
    if a[0] == 'sha': print(json.dumps(dict(facts=facts_sha(a[1]), look='first 16 characters of the SHA256 line in cut/edit.log'))); sys.exit()
    bad = final(a[1], a[2]) if a[0] == 'final' else words(a[1]) if a[0] == 'words' else words(a[1]) + facts(a[1]) + narration(a[1]) + texts(a[1])
    print('\n'.join(bad) or {'final': 'READY (not posted)'}.get(a[0], 'GOOD')); sys.exit(bool(bad))
