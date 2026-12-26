#!/usr/bin/env python3
"""The daily BloxTown videos, GitHub side (workflow bloxtown-daily.yml; the writer's brief is DAILY.md). A video the
checker passes is released and published to YouTube in the next free slot (owner approved 2026-12-26); anything else is
not published and the run fails with the reason in its log.

    python3 bloxtown-engine/daily.py job [slug]              # reads daily/job.txt (or the slug) -> slug= / fail= for $GITHUB_OUTPUT
    python3 bloxtown-engine/daily.py deliver <artifacts dir> # env SLUG, FAIL, RESULT, SEED, GH_TOKEN
    python3 bloxtown-engine/daily.py selftest

daily/job.txt, line 1: the story slug, or "FAIL <one short reason>". Line 2: the date and time (so the push is a change).
"""
import json, os, re, shutil, subprocess, sys, tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
STYLE = 'roblox-in-this-town'
SEEDS = (1000, 2000, 3000)   # the first narration run plus at most 2 retries with other seeds


def parse_job(text):
    line = next((l.strip() for l in text.splitlines() if l.strip()), '')
    if line.startswith('FAIL'): return '', line[4:].strip() or 'the writer gave no reason'
    if re.fullmatch(r'[a-z0-9][a-z0-9-]{1,60}', line): return line, ''
    return '', f'daily/job.txt is not a story slug: {line[:60]!r}'


def plan(slug, fail, result, seed, check, takes):
    """-> ('send', None) | ('retry', next seed) | ('tell', message). check / takes: the run's JSON files, or None."""
    if fail: return 'tell', f'No BloxTown video: {fail}'
    if result == 'success':
        if not check: return 'tell', f'No BloxTown video: {slug} rendered but has no checker verdict, so it was not sent.'
        if check.get('verdict') == 'PASS': return 'send', None
        why = next((r for rs in check.get('checks', {}).values() for r in rs), 'no reason listed')
        return 'tell', f'No BloxTown video: the checker blocked {slug}. First reason: {why}'
    if takes and not takes.get('clean'):
        if seed in SEEDS[:-1]: return 'retry', SEEDS[SEEDS.index(seed) + 1]
        return 'tell', f'No BloxTown video: no clean narration take for {slug} after {len(SEEDS)} runs.'
    return 'tell', f'No BloxTown video: the run for {slug or "?"} failed before a video existed.'


def deliver(art):
    art = Path(art); env = os.environ.get
    slug, fail, result, seed = env('SLUG', ''), env('FAIL', ''), env('RESULT', ''), int(env('SEED') or SEEDS[0])
    def read(name):
        f = next(art.rglob(name), None) if art.is_dir() else None
        return json.loads(f.read_text()) if f else None
    what, arg = plan(slug, fail, result, seed, slug and read(f'{slug}.check.json'), read('takes.json'))
    if what == 'retry':
        subprocess.run(['gh', 'workflow', 'run', 'bloxtown-daily.yml', '-f', f'seed_base={arg}', '-f', f'slug={slug}'], check=True)
    elif what == 'tell':
        sys.exit(f'::error::{arg}')
    else:
        publish(slug, art)


def publish(slug, art):
    """The video's release, then publish.yml: it takes the next free slot and refuses a video that is already posted."""
    with tempfile.TemporaryDirectory() as d:
        files = [Path(d, f'{slug}.mp4'), Path(d, f'{slug}.txt')]
        shutil.copy(next(art.rglob(f'{slug}.mp4')), files[0])
        shutil.copy(HERE / 'stories' / slug / 'caption.txt', files[1])
        for name in (f'{slug}.sheet.jpg', f'{slug}.report.json'):
            f = next(art.rglob(name), None)
            if f: files.append(Path(d, name)); shutil.copy(f, files[-1])
        subprocess.run([sys.executable, str(HERE.parent / 'agents' / 'release.py'), 'put', STYLE, slug, *map(str, files)], check=True)
    subprocess.run(['gh', 'workflow', 'run', 'publish.yml', '-f', f'style={STYLE}', '-f', f'slug={slug}', '-f', 'platforms=youtube'], check=True)


def selftest():
    assert parse_job('grade-house\n2026-12-26') == ('grade-house', '') and parse_job('FAIL cold read\nx') == ('', 'cold read')
    assert parse_job('../etc')[1] and parse_job('')[1]
    ok = dict(verdict='PASS', checks={}); bad = dict(verdict='BLOCK', checks={'file': [], 'narration': ['voice heard wrong']})
    assert plan('s', '', 'success', 1000, ok, None) == ('send', None)
    assert plan('s', '', 'success', 1000, bad, None)[0] == 'tell' and 'voice heard wrong' in plan('s', '', 'success', 1000, bad, None)[1]
    assert plan('s', '', 'success', 1000, None, None)[0] == 'tell'                      # no verdict: never sent
    assert plan('s', '', 'failure', 1000, ok, None)[0] == 'tell'                        # a failed run: never sent
    assert plan('s', '', 'failure', 1000, None, {'clean': 0}) == ('retry', 2000)
    assert plan('s', '', 'failure', 2000, None, {'clean': 0}) == ('retry', 3000)
    assert plan('s', '', 'failure', 3000, None, {'clean': 0})[0] == 'tell' and plan('s', '', 'failure', 1234, None, {'clean': 0})[0] == 'tell'
    assert plan('s', '', 'failure', 1000, None, {'clean': 3})[0] == 'tell'              # render broke, not the voice: no rerun
    assert plan('', 'no topic', 'skipped', 1000, None, None) == ('tell', 'No BloxTown video: no topic')
    print('selftest ok')


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'job':
        slug, fail = parse_job(sys.argv[2] if sys.argv[2:] and sys.argv[2] else (HERE / 'daily' / 'job.txt').read_text())
        if slug and not (HERE / 'stories' / slug / 'story.js').is_file(): slug, fail = '', f'story {slug} is not in the repo'
        print(f'slug={slug}\nfail={fail[:400]}')
    elif cmd == 'deliver': deliver(sys.argv[2])
    elif cmd == 'selftest': selftest()
    else: sys.exit(__doc__)
