#!/usr/bin/env python3
"""Maintenance & Housekeeping Department: the remote crew that keeps this repository clean, organised and healthy.

Runs on GitHub Actions (.github/workflows/maintenance.yml), so it never needs the owner's computer. Free, no AI model.

    python3 maintenance/keeper.py <agent> --mode daily|weekly|monthly   # one agent's round (see AGENTS)
    python3 maintenance/keeper.py decide --approve ID,ID --decline ID --restore ID   # the owner's decisions
    python3 maintenance/keeper.py selftest                              # the safety rules, no network

What it may do alone: delete Actions caches nobody used for days (GitHub rebuilds them), and move known junk files
(policy.json "clutter") into maintenance/quarantine/, from where they can be put back.
What it never does: touch anything in policy.json "protected", releases, published videos, topic history or backups.
Everything else becomes a proposal in maintenance/proposals.json and waits for the owner.
Every operation is one line in maintenance/activity.jsonl: what, why, and how to undo it.
"""
from __future__ import annotations
import argparse, ast, collections, datetime as dt, difflib, fnmatch, hashlib, json, os, re, shutil, subprocess, sys, tarfile, tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
REPO = os.environ.get('GITHUB_REPOSITORY', 'Dairo787/shorts-factory')
AGENTS = {'inspector': 'System Inspector', 'janitor': 'Digital Janitor', 'organizer': 'File Organizer',
          'code': 'Code Maintainer', 'database': 'Database Caretaker', 'backup': 'Backup and Recovery Agent',
          'supervisor': 'Maintenance Supervisor'}
MODES = ('daily', 'weekly', 'monthly')   # weekly also does the daily round, monthly does both
VIDEO_FOLDERS = {'stick-figure': 'stick-figure', 'kurzgesagt': 'kurzgesagt', 'low-poly': 'low-poly', 'minecraft': 'minecraft',
                 'motion-graphics': 'motion-graphics', 'dan-koe': 'night-parable/stories', 'minimalistic-graphics': 'wirefocus'}
NOT_VIDEOS = {'engine', 'examples', 'lib', 'narration', 'music'}
STATE = ['topics', 'publish', 'performance', 'captions', 'agents', 'maintenance', '.github', 'writing-standard']
NOW = dt.datetime.now(dt.timezone.utc)
RUN = os.environ.get('GITHUB_RUN_ID', 'local')
MODE = 'daily'


def iso(t: dt.datetime) -> str: return t.astimezone(dt.timezone.utc).isoformat(timespec='seconds')
def when(s: str) -> dt.datetime: return dt.datetime.fromisoformat(s.replace('Z', '+00:00'))
def hours(s: str) -> float: return (NOW - when(s)).total_seconds() / 3600
def deep(mode: str) -> bool: return MODES.index(MODE) >= MODES.index(mode)
def policy() -> dict: return json.loads((HERE / 'policy.json').read_text())
def rows(p: Path) -> list[dict]: return [json.loads(l) for l in p.read_text().splitlines() if l.strip()] if p.exists() else []


def sh(*a: str, cwd: Path = ROOT, check=True, stdin: str | None = None) -> str:
    r = subprocess.run(a, cwd=cwd, capture_output=True, text=True, input=stdin)
    if check and r.returncode: raise RuntimeError(f"{' '.join(a[:4])}: {r.stderr.strip()[:300]}")
    return r.stdout


def gh(path: str, key: str | None = None, pages=False):
    out = json.loads(sh('gh', 'api', *(['--paginate', '--slurp'] if pages else []), f'repos/{REPO}/{path}'.rstrip('/')))
    if not pages: return out[key] if key else out
    return [x for page in out for x in (page[key] if key else page)]


def match(path: str, patterns: list[str]) -> bool:
    """Glob match where a leading **/ also covers the top folder."""
    return any(fnmatch.fnmatch(path, p) or (p.startswith('**/') and fnmatch.fnmatch(path, p[3:])) for p in patterns)


def tracked() -> list[tuple[str, str, int]]:
    """(path, blob id, size) of every file in git, without the quarantine."""
    out = []
    for line in sh('git', 'ls-tree', '-r', '-l', '-z', 'HEAD').split('\0'):
        if line:
            meta, path = line.split('\t', 1); _, kind, sha, size = meta.split()
            if kind == 'blob' and not path.startswith('maintenance/quarantine/'): out.append((path, sha, int(size)))
    return out


# ---- the audit log, findings and proposals ----

class Desk:
    """One agent's round: everything it does goes through here, so nothing happens without a log line."""

    def __init__(self, agent: str):
        self.agent, self.findings, self.counts = agent, [], collections.Counter()
        self.pol = policy()

    def log(self, action: str, message: str, result='done', why='', undo='', **data) -> None:
        line = {'at': iso(dt.datetime.now(dt.timezone.utc)), 'run': RUN, 'mode': MODE, 'agent': self.agent, 'action': action,
                'result': result, 'message': message, **({'why': why} if why else {}), **({'undo': undo} if undo else {}), **data}
        with (HERE / 'activity.jsonl').open('a') as f: f.write(json.dumps(line, ensure_ascii=False) + '\n')
        print(f'[{AGENTS[self.agent]}] {result}: {message}')
        self.counts[result] += 1

    def find(self, level: str, title: str, detail='', items: list[str] | None = None) -> None:
        """level: ok | info | warn | problem. Plain language: the owner reads this."""
        self.findings.append({'agent': self.agent, 'level': level, 'title': title, 'detail': detail, 'items': (items or [])[:40],
                              'more': max(0, len(items or []) - 40)})
        self.log('check', title, 'found' if level in ('warn', 'problem') else 'checked', why=detail)

    def propose(self, action: str, targets: list[str], title: str, why: str, risk: str, undo: str) -> None:
        """Something only the owner may decide. The same proposal is never made twice, also not after a no."""
        pid = hashlib.sha256(json.dumps([action, sorted(targets)]).encode()).hexdigest()[:8]
        box = proposals()
        old = next((p for p in box if p['id'] == pid), None)
        if old and old['status'] != 'open': return
        for p in box:  # an open one that asks for less of the same is out of date
            if p['status'] == 'open' and p['action'] == action and set(p['targets']) < set(targets):
                p.update(status='replaced', decided=iso(NOW), by=pid)
                self.log('propose', f"{p['title']}: replaced by a newer proposal", 'done', proposal=p['id'])
        if not old:
            box.append({'id': pid, 'agent': self.agent, 'action': action, 'targets': targets, 'title': title, 'why': why, 'risk': risk,
                        'undo': undo, 'status': 'open', 'created': iso(NOW)})
            self.log('propose', title, 'waiting for the owner', why=why, undo=undo, proposal=pid)
        save_proposals(box)

    def quarantine(self, paths: list[str], why: str, approved=False) -> list[str]:
        """Move files aside, never delete them. Protected files are refused, whoever asks."""
        moved = []
        for path in paths:
            src = (ROOT / path).resolve()
            if ROOT not in src.parents or not src.is_file(): self.log('quarantine', f'{path}: not a file here', 'refused'); continue
            if match(path, self.pol['protected']): self.log('quarantine', f'{path}: protected, left alone', 'refused', why); continue
            if not approved and not match(path, self.pol['clutter']):
                self.log('quarantine', f'{path}: not known junk, needs the owner', 'refused', why); continue
            qid = hashlib.sha256(f'{path}{iso(NOW)}'.encode()).hexdigest()[:8]
            dest = HERE / 'quarantine' / qid / path
            dest.parent.mkdir(parents=True, exist_ok=True); shutil.move(src, dest)
            book = HERE / 'quarantine' / 'manifest.jsonl'
            with book.open('a') as f:
                f.write(json.dumps({'id': qid, 'path': path, 'at': iso(NOW), 'why': why, 'sha256': digest(dest), 'by': self.agent}) + '\n')
            self.log('quarantine', f'{path} moved to quarantine', 'done', why, f'Run the maintenance workflow with restore = {qid}', id=qid)
            moved.append(path)
        return moved

    def close(self) -> None:
        box = scratch(); box.setdefault('findings', []).extend(self.findings)
        box.setdefault('counts', {})[self.agent] = dict(self.counts)
        (HERE / '.run.json').write_text(json.dumps(box))


def scratch() -> dict:
    p = HERE / '.run.json'   # hand-over between the agents of one run; never committed
    return json.loads(p.read_text()) if p.exists() else {}


def proposals() -> list[dict]:
    p = HERE / 'proposals.json'
    return json.loads(p.read_text())['proposals'] if p.exists() else []


def save_proposals(box: list[dict]) -> None:
    (HERE / 'proposals.json').write_text(json.dumps({'_about': 'Waiting for the owner. Approve or decline: Actions > maintenance > Run workflow, or in AI Town.',
                                                     'proposals': box}, indent=1, ensure_ascii=False) + '\n')


def digest(p: Path) -> str:
    h = hashlib.sha256()
    with p.open('rb') as f:
        while chunk := f.read(1 << 20): h.update(chunk)
    return h.hexdigest()


# ---- System Inspector ----

def inspector(d: Desk) -> None:
    runs = gh(f"actions/runs?per_page=100&created=%3E{iso(NOW - dt.timedelta(hours=d.pol['run_look_back_hours']))[:19]}Z", 'workflow_runs', pages=True)
    runs = [r for r in runs if str(r['id']) != RUN]
    bad = [r for r in runs if r['conclusion'] in ('failure', 'timed_out', 'startup_failure')]
    fixed = [r for r in bad if any(o['name'] == r['name'] and o['conclusion'] == 'success' and o['created_at'] > r['created_at'] for o in runs)]
    still = [r for r in bad if r not in fixed]
    line = lambda r: f"{r['name']}: {r['display_title']} ({r['created_at'][:16].replace('T', ' ')} UTC, run {r['id']})"
    d.find('problem' if still else 'ok', f'{len(still)} failed production runs still need attention' if still else 'No open production failures',
           f"{len(runs)} runs in the last {d.pol['run_look_back_hours']} hours, {len(bad)} failed, {len(fixed)} of those have a later good run of the same workflow",
           [line(r) for r in still])
    stuck = [r for r in runs if r['status'] in ('in_progress', 'queued', 'pending') and hours(r['created_at']) > d.pol['run_stuck_hours']]
    if stuck: d.find('warn', f'{len(stuck)} runs look stuck', f"open for more than {d.pol['run_stuck_hours']} hours; nothing was cancelled", [line(r) for r in stuck])

    # Timers that should have fired. GitHub delays or drops scheduled runs now and then.
    active = {w['path'] for w in gh('actions/workflows?per_page=100', 'workflows') if w['state'] == 'active'}
    late = []
    for f in sorted((ROOT / '.github/workflows').glob('*.yml')):
        path = f'.github/workflows/{f.name}'
        crons = re.findall(r"cron:\s*'([^']+)'", f.read_text())
        if not crons or path not in active or f.name == 'maintenance.yml': continue
        days = min(31 if c.split()[2] != '*' else 7 if c.split()[4] != '*' else 1 for c in crons)
        last = gh(f'actions/workflows/{f.name}/runs?event=schedule&per_page=1', 'workflow_runs')
        if not last: late.append(f'{f.stem}: no scheduled run yet')
        elif hours(last[0]['created_at']) > days * 24 + 12: late.append(f"{f.stem}: last ran by itself {hours(last[0]['created_at']) / 24:.1f} days ago")
    d.find('warn' if late else 'ok', f'{len(late)} timers did not fire on time' if late else 'All timers fired on time', '', late)

    # Production that stopped half way.
    left, unposted = [], []
    for style, q in queues().items():
        for t in q['topics']:
            if t['status'] == 'reserved' and hours(t['history'][-1]['at']) > d.pol['topic_reserved_hours']:
                left.append(f"{q['name']}: {t['id']} \"{t['title']}\" reserved {hours(t['history'][-1]['at']):.0f} hours ago")
                d.propose('topic-unused', [style, t['id']], f"Put the abandoned topic \"{t['title']}\" back in the {q['name']} queue",
                          'A writer reserved it and never finished, so no video will be made from it.', 'Low: only its status changes, the history stays.',
                          'The topic history keeps every step; set the status back to reserved.')
    posted = {(r['style'], r['slug']) for r in rows(ROOT / 'publish/log.jsonl') if r['platform'] == 'youtube' and r.get('slug')}
    channels = json.loads((ROOT / 'agents/channels.json').read_text())['channels']
    rel = gh('releases?per_page=100', pages=True)
    for r in rel:
        style, _, slug = r['tag_name'].partition('--')
        c = channels.get(style)
        if c and c.get('live') and c.get('auto_publish') and (style, slug) not in posted and hours(r['published_at'] or r['created_at']) > d.pol['video_unposted_hours']:
            unposted.append(f"{c['name']}: {r['name']}")
    d.find('warn' if left else 'ok', f'{len(left)} topics were reserved and abandoned' if left else 'No abandoned topics', '', left)
    d.find('info' if unposted else 'ok', f'{len(unposted)} finished videos on live channels are not on YouTube' if unposted else 'Every finished video of a live channel is posted',
           'Often on purpose (test or replaced versions). Nothing is posted or removed by maintenance.', unposted)

    broken = []
    for path, _, _ in tracked():
        try:
            if path.endswith('.json'): json.loads((ROOT / path).read_text())
            elif path.endswith('.jsonl'): rows(ROOT / path)
        except (ValueError, UnicodeDecodeError) as e: broken.append(f'{path}: {str(e)[:80]}')
    d.find('problem' if broken else 'ok', f'{len(broken)} data files cannot be read' if broken else 'All data files can be read', '', broken)
    if deep('monthly'): security(d)


SECRET = re.compile(r'ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}|sk-(?:proj-|ant-)?[A-Za-z0-9_-]{32,}|AIza[0-9A-Za-z_-]{35}|xox[abp]-[0-9A-Za-z-]{20,}'
                    r'|-----BEGIN [A-Z ]*PRIVATE KEY-----|GOCSPX-[A-Za-z0-9_-]{20,}|1//0[A-Za-z0-9_-]{40,}|\b\d{8,10}:AA[A-Za-z0-9_-]{32,}')


def security(d: Desk) -> None:
    hits = []
    for path, _, size in tracked():
        if size > 2_000_000 or Path(path).suffix in ('.wav', '.mp3', '.m4a', '.png', '.jpg', '.woff2', '.ttf', '.glb'): continue
        for n, line in enumerate((ROOT / path).read_text(errors='ignore').splitlines(), 1):
            if SECRET.search(line): hits.append(f'{path} line {n}')   # the place only, never the value
    d.find('problem' if hits else 'ok', f'{len(hits)} places look like a password or key' if hits else 'No passwords or keys in the files',
           'Replace the key at its provider first, then remove it here.' if hits else '', hits)
    open_, unpinned, risky = [], set(), []
    for f in sorted((ROOT / '.github/workflows').glob('*.yml')):
        t = f.read_text()
        if not re.search(r'^permissions:', t, re.M) and 'permissions:' not in t: open_.append(f.name)
        if 'pull_request_target' in t: risky.append(f'{f.name}: runs with secrets on pull requests from strangers')
        unpinned |= {u for u in re.findall(r'uses:\s*([\w.-]+/[\w./-]+@[\w.-]+)', t) if not u.startswith('actions/') and not re.search(r'@[0-9a-f]{40}$', u)}
    d.find('problem' if risky else 'ok', 'Workflows are open to strangers' if risky else 'No workflow runs with secrets for strangers', '', risky)
    if open_: d.find('info', f'{len(open_)} workflows do not state their permissions', 'They get the read-only default, which is safe.', open_)
    if unpinned: d.find('info', f'{len(unpinned)} third-party actions are not pinned to an exact version', '', sorted(unpinned))


# ---- Digital Janitor ----

def janitor(d: Desk) -> None:
    caches = gh('actions/caches?per_page=100', 'actions_caches', pages=True)
    freed = 0
    for c in caches:
        idle = hours(c['last_accessed_at']) / 24
        if idle < d.pol['cache_unused_days']: continue   # a cache in use has a fresh access time
        sh('gh', 'api', '-X', 'DELETE', f"repos/{REPO}/actions/caches/{c['id']}")
        freed += c['size_in_bytes']
        d.log('delete-cache', f"Build cache {c['key'][:60]} removed ({c['size_in_bytes'] / 1e6:.0f} MB)", 'done',
              f'Not used for {idle:.1f} days', 'Nothing to undo: the next run that needs it downloads it again')
    total = sum(c['size_in_bytes'] for c in caches) - freed
    d.find('warn' if total / 1e9 > d.pol['warn']['caches_gb'] else 'ok', f"Build caches use {total / 1e9:.1f} of {d.pol['cache_limit_gb']} GB",
           f'{freed / 1e9:.1f} GB freed.' if freed else 'Nothing old enough to remove.')
    junk = [p for p, _, _ in tracked() if match(p, d.pol['clutter'])]
    moved = d.quarantine(junk, 'Known junk file (system or temporary file)')
    d.find('ok', f'{len(moved)} junk files moved to quarantine' if moved else 'No junk files', '', moved)
    old = [p for p, _, _ in tracked() if match(p, ['**/*.bak*'])]
    if old: d.find('info', f'{len(old)} old .bak copies in the project', 'Kept: backups are never removed automatically.', old)
    # Leftovers of finished runs remove themselves (their expiry date); the janitor only makes sure they have one.
    arts = gh('actions/artifacts?per_page=100', 'artifacts', pages=True)
    live = [a for a in arts if not a['expired']]
    d.find('ok', f"{len(live)} temporary run files, {sum(a['size_in_bytes'] for a in live) / 1e6:.0f} MB", 'Each has an expiry date and is removed by GitHub.')


# ---- File Organizer ----

def organizer(d: Desk) -> None:
    files = tracked(); info = gh('')
    rel = gh('releases?per_page=100', pages=True)
    assets = [(r['tag_name'], a) for r in rel for a in r['assets']]
    caches = gh('actions/cache/usage')['active_caches_size_in_bytes']
    use = {'at': iso(NOW), 'repo_mb': round(info['size'] / 1024, 1), 'files': len(files), 'files_mb': round(sum(s for *_, s in files) / 1e6, 1),
           'videos': len(rel), 'videos_gb': round(sum(a['size'] for _, a in assets) / 1e9, 2), 'caches_gb': round(caches / 1e9, 2)}
    past = rows(HERE / 'storage.jsonl')
    with (HERE / 'storage.jsonl').open('a') as f: f.write(json.dumps(use) + '\n')
    w = d.pol['warn']
    full = use['repo_mb'] > w['repo_mb'] or use['videos_gb'] > w['releases_gb']
    grew = f" Since {past[0]['at'][:10]}: project {use['repo_mb'] - past[0]['repo_mb']:+.0f} MB, videos {use['videos_gb'] - past[0]['videos_gb']:+.2f} GB." if past else ''
    d.find('warn' if full else 'ok', f"Storage: project {use['repo_mb']:.0f} MB, {use['videos']} finished videos {use['videos_gb']} GB", 'All free on GitHub.' + grew)

    same = collections.defaultdict(list)
    for path, sha, size in files:
        if size > 2000: same[(sha, size)].append(path)
    dup = {k: v for k, v in same.items() if len(v) > 1}
    waste = sum(size * (len(v) - 1) for (_, size), v in dup.items())
    d.find('info' if dup else 'ok', f'{len(dup)} files exist more than once ({waste / 1e6:.1f} MB extra)' if dup else 'No duplicate files',
           'Kept: every video keeps its own copy so it can be re-rendered on its own.' if dup else '',
           [' = '.join(v[:4]) + (f' and {len(v) - 4} more' if len(v) > 4 else '') for _, v in sorted(dup.items(), key=lambda kv: -kv[0][1] * len(kv[1]))])
    twin = collections.defaultdict(set)
    for tag, a in assets:
        if a['name'].endswith('.mp4') and a.get('digest'): twin[a['digest']].add(tag)
    twins = [' = '.join(sorted(v)) for v in twin.values() if len(v) > 1]
    if twins: d.find('warn', f'{len(twins)} videos were released twice', 'Finished videos are never removed automatically.', twins)

    if deep('weekly'):
        odd = []
        for style, folder in VIDEO_FOLDERS.items():
            for v in sorted((ROOT / folder).iterdir()) if (ROOT / folder).is_dir() else []:
                if not v.is_dir() or v.name in NOT_VIDEOS or v.name.startswith('.'): continue
                names = {f.name for f in v.rglob('*') if f.is_file()}
                if not re.fullmatch(r'[a-z0-9][a-z0-9-]*', v.name): odd.append(f'{folder}/{v.name}: folder name breaks the naming rule')
                if not any(n.endswith(('.js', '.json', '.html', '.py')) for n in names): odd.append(f'{folder}/{v.name}: no story file')
                if 'script.txt' not in names and style != 'dan-koe': odd.append(f'{folder}/{v.name}: no script.txt')
        d.find('info' if odd else 'ok', f'{len(odd)} video folders are incomplete or misnamed' if odd else 'Every video folder is complete and named by the rules', '', odd)
        empty = [p for p, _, s in files if s == 0 and Path(p).name not in ('.gitkeep', '__init__.py', '.nojekyll')]
        if empty: d.find('info', f'{len(empty)} empty files', '', empty)
        big = [f'{p} ({s / 1e6:.0f} MB)' for p, _, s in files if s > w['file_mb'] * 1e6]
        if big: d.find('info', f"{len(big)} files are larger than {w['file_mb']} MB", '', big)
    if deep('monthly'):
        by = collections.Counter()
        for p, _, s in files: by[p.split('/')[0]] += s
        chan = collections.Counter()
        for tag, a in assets: chan[tag.split('--')[0]] += a['size']
        d.find('info', 'Where the space goes', '', [f'{k}: {v / 1e6:.0f} MB in the project' for k, v in by.most_common(8)] +
               [f'{k}: {v / 1e6:.0f} MB of finished videos' for k, v in chan.most_common()])


# ---- Code Maintainer ----

def code(d: Desk) -> None:
    files = tracked(); text = {}
    for p, _, s in files:
        if Path(p).suffix in ('.py', '.js', '.mjs', '.cjs', '.sh', '.yml', '.json', '.html', '.md', '.txt') and s < 1_500_000:
            text[p] = (ROOT / p).read_text(errors='ignore')
    broken = []
    for p, t in text.items():
        if p.endswith('.py'):
            try: ast.parse(t)
            except SyntaxError as e: broken.append(f'{p} line {e.lineno}: {e.msg}')
        elif p.endswith(('.mjs', '.cjs')) and shutil.which('node'):
            r = subprocess.run(['node', '--check', p], cwd=ROOT, capture_output=True, text=True)
            if r.returncode: broken.append(f'{p}: does not parse')
        elif p.endswith('.sh') and subprocess.run(['bash', '-n', p], cwd=ROOT, capture_output=True).returncode: broken.append(f'{p}: does not parse')
    d.find('problem' if broken else 'ok', f'{len(broken)} scripts are broken' if broken else 'Every script can be read by its language', '', broken)
    tools = [p for p in text if Path(p).suffix in ('.py', '.sh', '.mjs', '.cjs')]
    unused = []
    for p in tools:
        name, stem = Path(p).name, Path(p).stem
        if not any(name in t or re.search(rf'\bimport {re.escape(stem)}\b|\bfrom {re.escape(stem)}\b', t) for q, t in text.items() if q != p): unused.append(p)
    d.find('info' if unused else 'ok', f'{len(unused)} scripts are not mentioned anywhere else' if unused else 'No unused scripts',
           'Possibly run by hand or by a cloud writer. Nothing is removed without the owner.', unused)
    twins, by_name = [], collections.defaultdict(list)
    for p in tools + [p for p in text if p.endswith('.js') and '/engine/' in p]: by_name[Path(p).name].append(p)
    for name, ps in by_name.items():
        for i, a in enumerate(ps):
            for b in ps[i + 1:]:
                if len(text[a]) > 1500 and text[a] != text[b] and len(text[a]) < 120_000 and difflib.SequenceMatcher(None, text[a].splitlines(), text[b].splitlines()).ratio() > 0.8:
                    twins.append(f'{a} and {b}')
    if twins: d.find('info', f'{len(twins)} pairs of scripts are nearly the same', 'Technical debt: a fix in one is easily forgotten in the other.', twins)
    todo = [f'{p}: {len(m)}' for p, t in text.items() if not p.endswith('.md') and p != 'maintenance/keeper.py' and (m := re.findall(r'\b(?:TODO|FIXME|HACK)\b', t))]
    if todo: d.find('info', f'{len(todo)} files carry a to-do note', '', todo)

    # Dependencies: what is behind, what nobody uses. Never changed here.
    behind = []
    for p in [p for p in text if Path(p).name == 'package.json']:
        deps = json.loads(text[p]).get('dependencies', {})
        for name, ver in deps.items():
            latest = sh('npm', 'view', name, 'version', check=False).strip() if shutil.which('npm') else ''
            if latest and latest != ver.lstrip('^~'): behind.append(f'{name} {ver}, newest is {latest} ({p})')
            if not any(name in t for q, t in text.items() if q != p and not q.endswith('.md')): behind.append(f'{name}: installed but not used ({p})')
    used = collections.defaultdict(set)
    for p, t in text.items():
        if p.startswith('.github/'):
            for u, v in re.findall(r'uses:\s*(actions/[\w-]+)@v(\d+)', t): used[u].add(int(v))
    for u, vs in sorted(used.items()):
        tag = json.loads(sh('gh', 'api', f'repos/{u}/releases/latest', check=False) or '{}').get('tag_name', '')
        if (m := re.match(r'v(\d+)', tag)) and int(m[1]) > min(vs): behind.append(f'{u} v{min(vs)}, newest is v{m[1]}')
    d.find('info' if behind else 'ok', f'{len(behind)} building blocks have a newer version or are unused' if behind else 'All building blocks are current',
           'Updates can break rendering, so they need a test render and the owner.', behind)
    docs(d, text, {p for p, *_ in files})


def docs(d: Desk, text: dict[str, str], files: set[str]) -> None:
    names = {Path(p).name for p in files}
    folders = {str(q) for p in files for q in Path(p).parents}
    dead, wrong = [], []
    channels = json.loads((ROOT / 'agents/channels.json').read_text())['channels']
    for p, t in text.items():
        if not p.endswith('.md') or p.startswith('maintenance/') or Path(p).name == 'LOG.md' or '/writing/' in p: continue
        for ref in set(re.findall(r'`([\w./-]+\.(?:py|sh|mjs|cjs|yml|json|jsonl|md))`', t)) | set(re.findall(r'\]\((?!http)([\w./-]+\.\w+)\)', t)):
            here = os.path.normpath(os.path.join(os.path.dirname(p), ref))
            if ref.lstrip('./') not in files and here not in files and Path(ref).name not in names and str(Path(ref).parent) not in folders: dead.append(f'{p} mentions {ref}')
            elif '/' not in ref and ref.endswith('.yml') and ref not in names: dead.append(f'{p} mentions {ref}')
        for c in channels.values():
            if not c.get('live'): continue
            for line in t.splitlines():
                if c['name'] in line and re.search(r'\b(not live|is not posted|waiting for (?:the )?(?:owner|approval))', line, re.I):
                    wrong.append(f"{p}: says {c['name']} is not posting, but it is live"); break
    d.find('info' if dead else 'ok', f'{len(dead)} places in the documents name a file that is not in this project' if dead else 'Documents only mention files that exist', 'Some of these files exist only on the owner\'s computer.' if dead else '', dead)
    d.find('warn' if wrong else 'ok', f'{len(wrong)} documents contradict the channel settings' if wrong else 'Documents agree with the channel settings', '', wrong)


# ---- Database Caretaker ----

def queues() -> dict[str, dict]:
    return {p.stem: json.loads(p.read_text()) for p in sorted((ROOT / 'topics').glob('*.json'))}


def database(d: Desk) -> None:
    log = rows(ROOT / 'publish/log.jsonl')
    ids = collections.Counter((r['platform'], r['id']) for r in log if r.get('id'))
    twice = collections.defaultdict(set)
    for r in log:
        if r['platform'] == 'youtube' and r.get('slug') and r.get('privacy') == 'public': twice[(r['style'], r['slug'])].add(r['id'])
    double = [f'{s}: {v} was posted {len(x)} times' for (s, v), x in twice.items() if len(x) > 1]
    copies = [f'{k[0]} {k[1]}' for k, n in ids.items() if n > 1]
    d.find('warn' if double or copies else 'ok', f'{len(double) + len(copies)} double entries in the publishing log' if double or copies else 'Publishing log has no double posts', '', double + copies)
    problems, stale, n = [], {}, 0
    channels = json.loads((ROOT / 'agents/channels.json').read_text())['channels']
    posted = {(r['style'], r.get('slug')) for r in log if r['platform'] == 'youtube' and r.get('privacy') == 'public' and when(r['at']) <= NOW}   # live, never private or scheduled
    for style, q in queues().items():
        seen, titles = set(), {}
        for t in q['topics']:
            n += 1
            if t['id'] in seen: problems.append(f"{style}: id {t['id']} is used twice")
            seen.add(t['id'])
            if t['status'] not in ('unused', 'reserved', 'in_production', 'published', 'rejected'): problems.append(f"{style}: {t['id']} has unknown status {t['status']}")
            if t['history'][-1]['status'] != t['status']: problems.append(f"{style}: {t['id']} status does not match its history")
            key = re.sub(r'\W+', ' ', t['title'].lower()).strip()
            if key in titles and t['status'] == 'unused': problems.append(f"{style}: \"{t['title']}\" is in the queue twice ({titles[key]}, {t['id']})")
            titles[key] = t['id']
            if t['status'] == 'in_production':
                slug = next((m[1] for h in reversed(t['history']) if (m := re.search(r'video ([a-z0-9-]+)', h.get('note', '')))), None)
                if (style, slug) in posted: stale.setdefault(style, []).append(t['id'])
        if style not in channels: problems.append(f'{style}: a topic queue without a channel')
    d.find('problem' if problems else 'ok', f'{len(problems)} mistakes in the topic queues' if problems else f'{n} topics checked, no mistakes', '', problems)
    total = sum(map(len, stale.values()))
    d.find('info' if total else 'ok', f'{total} topics still say "in production" although their video is posted' if total else 'Topic statuses match what was posted', '',
           [f'{channels[s]["name"]}: {len(v)}' for s, v in stale.items() if s in channels])
    for style, tids in stale.items():
        d.propose('topics-published', [style, *tids], f'Mark {len(tids)} posted {channels[style]["name"]} topics as published',
                  'Their videos are on YouTube, but the queue still says "in production".', 'Low: only the status changes, the history stays.',
                  'Every change is a line in the topic history and in git.')
    if deep('weekly'):
        ours = {r['id'] for r in log if r['platform'] == 'youtube'}
        lost = [r['video_id'] for r in rows(ROOT / 'performance/videos.jsonl') if r['platform'] == 'youtube' and r['video_id'] not in ours]
        d.find('warn' if lost else 'ok', f'{len(lost)} result records belong to no posted video' if lost else 'Every result record belongs to a posted video', '', lost)
        tags = {r['tag_name'] for r in gh('releases?per_page=100', pages=True)}
        gone = [f'{r["style"]}: {r["slug"]}' for r in log if r['platform'] == 'youtube' and r.get('tag') and r['tag'] not in tags]
        d.find('info' if gone else 'ok', f'{len(gone)} posted videos have no file on the Releases page' if gone else 'Every posted video still has its file on the Releases page', '', gone)


# ---- Backup and Recovery Agent ----

def backup(d: Desk) -> None:
    out = Path(os.environ.get('BACKUP_DIR', tempfile.mkdtemp())); out.mkdir(parents=True, exist_ok=True)
    stamp = NOW.strftime('%Y-%m-%d')
    made = []
    state = out / f'records-{stamp}.tar.gz'
    with tarfile.open(state, 'w:gz') as t:
        for s in STATE:
            if (ROOT / s).exists(): t.add(ROOT / s, s, filter=lambda i: None if '__pycache__' in i.name or i.name.endswith('.run.json') else i)
    made.append(state)
    with tempfile.TemporaryDirectory() as tmp:   # recovery test: unpack somewhere else, compare every file
        with tarfile.open(state) as t: t.extractall(tmp, filter='data')
        pairs = [(p, ROOT / p.relative_to(tmp)) for p in Path(tmp).rglob('*') if p.is_file()]
        wrong = [str(b.relative_to(ROOT)) for a, b in pairs if digest(a) != digest(b)]
        parsed = sum(len(json.loads(p.read_text())['topics']) for p in (Path(tmp) / 'topics').glob('*.json'))
    ok = not wrong and pairs and parsed
    d.find('ok' if ok else 'problem', f'Records backup made and restored in a test: {len(pairs)} files, {parsed} topics' if ok else 'The records backup could NOT be restored',
           'Topics, publishing log, results, captions, channel settings, workflows.', wrong)
    if deep('monthly'):
        bundle = out / f'project-{stamp}.bundle'
        sh('git', 'bundle', 'create', str(bundle), 'HEAD', '--branches', '--tags')
        with tempfile.TemporaryDirectory() as tmp:
            sh('git', 'clone', '-q', str(bundle), f'{tmp}/r'); back = Path(tmp) / 'r'
            sh('git', 'checkout', '-q', sh('git', 'rev-parse', 'HEAD').strip(), cwd=back)
            tree = lambda c: sh('git', 'rev-parse', 'HEAD^{tree}', cwd=c).strip()
            count = lambda c: sh('git', 'rev-list', '--count', 'HEAD', cwd=c).strip()
            same = tree(back) == tree(ROOT) and count(back) == count(ROOT)
            tests = [t for t in ('agents/release.py', 'agents/topic_intel.py', 'maintenance/keeper.py')
                     if subprocess.run([sys.executable, t, 'selftest'], cwd=back, capture_output=True).returncode]
        good = same and not tests
        d.find('ok' if good else 'problem', f'Full project backup made and rebuilt in a test: {count(ROOT)} versions, {bundle.stat().st_size / 1e6:.0f} MB' if good else 'The full project backup could NOT be rebuilt',
               'The copy is identical and its own tools run.' if good else '', tests)
        made.append(bundle)
        # Finished videos live on the Releases page: download a few and compare with the checksum GitHub stored.
        vids = [(r['tag_name'], a) for r in gh('releases?per_page=100', pages=True) for a in r['assets'] if a['name'].endswith('.mp4') and a.get('digest')]
        pick = vids[:: max(1, len(vids) // 3)][:3]; bad = []
        with tempfile.TemporaryDirectory() as tmp:
            for tag, a in pick:
                sh('gh', 'release', 'download', tag, '-R', REPO, '-p', a['name'], '-D', tmp, '--clobber')
                if 'sha256:' + digest(Path(tmp) / a['name']) != a['digest']: bad.append(f"{tag}: {a['name']}")
        d.find('problem' if bad else 'ok', f'{len(bad)} finished videos are damaged' if bad else f'{len(pick)} of {len(vids)} finished videos downloaded as a test, all intact', '', bad)
    book = HERE / 'backups.json'
    known = json.loads(book.read_text()) if book.exists() else []
    for p in made:
        known.append({'name': p.name, 'made': iso(NOW), 'bytes': p.stat().st_size, 'sha256': digest(p), 'run': RUN, 'artifact': f'maintenance-backup-{MODE}',
                      'recovery_test': 'passed' if all(f['level'] == 'ok' for f in d.findings) else 'failed'})
        d.log('backup', f'{p.name} saved ({p.stat().st_size / 1e6:.1f} MB)', 'done', 'Recovery point', f"gh run download {RUN} -n maintenance-backup-{MODE}  (kept {d.pol['backup_keep_days']} days)")
    book.write_text(json.dumps(known[-60:], indent=1) + '\n')


# ---- Maintenance Supervisor ----

MARK = {'problem': 'Needs attention', 'warn': 'Look at this', 'info': 'Good to know', 'ok': 'Fine'}


def supervisor(d: Desk) -> None:
    box = scratch(); found = box.get('findings', [])
    waiting = [p for p in proposals() if p['status'] == 'open']
    n = collections.Counter(f['level'] for f in found)
    silent = [AGENTS[a] for a in expected() if a not in box.get('counts', {})]
    head = 'problem' if n['problem'] or silent else 'warn' if n['warn'] else 'ok'
    title = {'ok': 'All clean and healthy', 'warn': f"{n['warn']} things to look at", 'problem': f"{n['problem'] + len(silent)} things need attention"}[head]
    d.log('report', f'{MODE.capitalize()} report: {title}. {len(waiting)} proposals wait for the owner', 'done')
    report = {'at': iso(NOW), 'mode': MODE, 'run': RUN, 'status': head, 'title': title, 'findings': found, 'waiting': [p['id'] for p in waiting], 'did_not_finish': silent}
    folder = HERE / 'reports'; folder.mkdir(exist_ok=True)
    (folder / 'latest.json').write_text(json.dumps(report, indent=1, ensure_ascii=False) + '\n')
    md = [f'# {MODE.capitalize()} maintenance report, {iso(NOW)[:16].replace("T", " ")} UTC', '', f'**{title}.**', '']
    if silent: md += ['Did not finish: ' + ', '.join(silent), '']
    for level in ('problem', 'warn', 'info', 'ok'):
        group = [f for f in found if f['level'] == level]
        if not group: continue
        md += [f'## {MARK[level]}', '']
        for f in group:
            md.append(f"- **{f['title']}** ({AGENTS[f['agent']]})" + (f". {f['detail']}" if f['detail'] else ''))
            md += [f'  - {i}' for i in f['items']] + ([f"  - and {f['more']} more"] if f['more'] else [])
        md.append('')
    acts = [a for a in rows(HERE / 'activity.jsonl') if a['run'] == RUN and a['action'] not in ('check', 'report', 'propose') and a['result'] == 'done']
    md += ['## What was done', ''] + ([f"- {a['message']}. Why: {a.get('why', '')}. Undo: {a.get('undo', '')}" for a in acts] or ['- Nothing was changed.']) + ['']
    md += ['## Waiting for the owner', ''] + ([f"- `{p['id']}` {p['title']}. {p['why']} Risk: {p['risk']}" for p in waiting] or ['- Nothing.'])
    if waiting: md += ['', 'Approve or decline: Actions, maintenance, Run workflow (or the Maintenance building in AI Town).']
    (folder / 'latest.md').write_text('\n'.join(md) + '\n')
    if MODE != 'daily': shutil.copy(folder / 'latest.md', folder / f"{NOW.strftime('%Y-%m-%d')}-{MODE}.md")
    if os.environ.get('GITHUB_STEP_SUMMARY'): Path(os.environ['GITHUB_STEP_SUMMARY']).write_text('\n'.join(md))


def expected() -> list[str]:
    return ['inspector', 'janitor', 'organizer', 'database'] + (['code', 'backup'] if deep('weekly') else [])


# ---- the owner's decisions ----

def decide(approve: str, decline: str, restore: str) -> None:
    d = Desk('supervisor'); box = proposals(); split = lambda s: [x for x in re.split(r'[\s,]+', s or '') if x]
    for pid in split(decline):
        for p in box:
            if p['id'] == pid and p['status'] == 'open':
                p.update(status='declined', decided=iso(NOW)); d.log('decline', f"Declined: {p['title']}", 'done', 'Owner decision', proposal=pid)
    for pid in split(approve):
        p = next((p for p in box if p['id'] == pid), None)
        if not p or p['status'] != 'open': d.log('approve', f'{pid[:12]}: no open proposal with this id', 'refused'); continue
        what, targets = p['action'], p['targets']
        if what == 'topics-published':
            for tid in targets[1:]: sh(sys.executable, 'agents/topic_intel.py', 'set', targets[0], tid, 'published', 'video is posted (maintenance, approved by the owner)')
        elif what == 'topic-unused':
            t = next(t for t in queues()[targets[0]]['topics'] if t['id'] == targets[1])
            if t['status'] != 'reserved': d.log('approve', f"{p['title']}: it moved on by itself, nothing to do", 'refused')
            else: sh(sys.executable, 'agents/topic_intel.py', 'set', targets[0], targets[1], 'unused', 'returned: abandoned reservation (maintenance, approved by the owner)')
        elif what == 'quarantine': d.quarantine(targets, p['why'], approved=True)
        else: d.log('approve', f'{what}: maintenance cannot do this', 'refused'); continue
        p.update(status='done', decided=iso(NOW)); d.log('approve', f"Done: {p['title']}", 'done', 'Owner approval', p['undo'], proposal=pid)
    save_proposals(box)
    book = {r['id']: r for r in rows(HERE / 'quarantine/manifest.jsonl')}
    for qid in split(restore):
        r = book.get(qid)
        src = r and HERE / 'quarantine' / qid / r['path']
        if not r or not src.is_file() or (ROOT / r['path']).exists(): d.log('restore', f'{qid[:12]}: not in quarantine, or a file is already in its place', 'refused'); continue
        assert digest(src) == r['sha256'], f'{qid}: the quarantined file changed'
        (ROOT / r['path']).parent.mkdir(parents=True, exist_ok=True); shutil.move(src, ROOT / r['path'])
        d.log('restore', f"{r['path']} put back from quarantine", 'done', 'Owner decision', id=qid)


def selftest() -> None:
    """The safety rules, on a throwaway folder."""
    global ROOT, HERE
    pol = policy()
    keep = ['agents/publish.py', 'topics/low-poly.json', 'publish/log.jsonl', 'low-poly/pig-war/story.js', 'low-poly/pig-war/narration/a.wav',
            'x/final.mp4', 'README.md', 'a/b.py.bak-1', '.github/workflows/render.yml', 'kurzgesagt/engine/lib.js', 'script.txt', 'maintenance/activity.jsonl']
    for p in keep: assert match(p, pol['protected']), p
    assert not match('low-poly/.DS_Store', pol['protected']) and match('low-poly/.DS_Store', pol['clutter']) and match('.DS_Store', pol['clutter'])
    old = ROOT, HERE
    with tempfile.TemporaryDirectory() as tmp:
        ROOT = Path(tmp).resolve(); HERE = ROOT / 'maintenance'; HERE.mkdir()
        shutil.copy(old[1] / 'policy.json', HERE)
        for p in ('low-poly/.DS_Store', 'topics/x.json', 'notes/odd.dat'): (ROOT / p).parent.mkdir(exist_ok=True); (ROOT / p).write_text(p)
        d = Desk('janitor')
        assert d.quarantine(['low-poly/.DS_Store', 'topics/x.json', 'notes/odd.dat', '../../etc/hosts', 'none.txt'], 'test') == ['low-poly/.DS_Store']
        assert (ROOT / 'topics/x.json').exists() and (ROOT / 'notes/odd.dat').exists() and not (ROOT / 'low-poly/.DS_Store').exists()
        assert d.quarantine(['topics/x.json'], 'test', approved=True) == []          # protected stays protected, approval or not
        d.propose('quarantine', ['notes/odd.dat'], 'Move odd.dat', 'unused', 'low', 'restore')
        d.propose('quarantine', ['notes/odd.dat'], 'Move odd.dat', 'unused', 'low', 'restore')
        assert len(proposals()) == 1
        decide('nope', '', ''); assert (ROOT / 'notes/odd.dat').exists()
        decide(proposals()[0]['id'], '', ''); assert not (ROOT / 'notes/odd.dat').exists() and proposals()[0]['status'] == 'done'
        decide(proposals()[0]['id'], '', '')                                             # a second yes does nothing
        d.propose('mark', ['a'], 'Mark a', 'w', 'low', 'u'); d.propose('mark', ['a', 'b'], 'Mark a and b', 'w', 'low', 'u')
        assert [p['status'] for p in proposals()] == ['done', 'replaced', 'open']       # the newer question takes over
        for r in rows(HERE / 'quarantine/manifest.jsonl'): decide('', '', r['id'])
        assert (ROOT / 'notes/odd.dat').read_text() == 'notes/odd.dat' and (ROOT / 'low-poly/.DS_Store').exists()
        log = rows(HERE / 'activity.jsonl')
        assert sum(r['result'] == 'refused' for r in log) >= 5 and all(r.get('undo') for r in log if r['action'] == 'quarantine' and r['result'] == 'done')
    ROOT, HERE = old
    fake = 'ghp_' + 'a' * 36
    assert SECRET.search(f'token={fake}') and not SECRET.search('secrets.GH_PAT')
    print('selftest ok')


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('agent', choices=[*AGENTS, 'decide', 'selftest'])
    ap.add_argument('--mode', choices=MODES, default='daily')
    for o in ('approve', 'decline', 'restore'): ap.add_argument(f'--{o}', default='')
    a = ap.parse_args(); MODE = a.mode
    if a.agent == 'selftest': selftest()
    elif a.agent == 'decide': decide(a.approve, a.decline, a.restore)
    else:
        desk = Desk(a.agent)
        globals()[a.agent](desk)
        if a.agent != 'supervisor': desk.close()
