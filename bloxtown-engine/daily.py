#!/usr/bin/env python3
"""The daily BloxTown video, GitHub side (workflow bloxtown-daily.yml; the writer's brief is DAILY.md). Nothing is posted:
a video the checker passes goes to the owner's Telegram with its caption, anything else is one short message.

    python3 bloxtown-engine/daily.py job                     # reads daily/job.txt -> slug= / fail= for $GITHUB_OUTPUT
    python3 bloxtown-engine/daily.py deliver <artifacts dir> # env SLUG, FAIL, RESULT, SEED (and the Telegram secrets)
    python3 bloxtown-engine/daily.py watchdog                # one message when the writer pushed no job today
    python3 bloxtown-engine/daily.py selftest

daily/job.txt, line 1: the story slug, or "FAIL <one short reason>". Line 2: the date and time (so the push is a change).
"""
import json, os, re, subprocess, sys
from datetime import datetime, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'agents'))
STYLE = 'roblox-in-this-town'
SEEDS = (1000, 2000, 3000)   # the first narration run plus at most 2 retries with other seeds


def parse_job(text):
    line = next((l.strip() for l in text.splitlines() if l.strip()), '')
    if line.startswith('FAIL'): return '', line[4:].strip() or 'the writer gave no reason'
    if re.fullmatch(r'[a-z0-9][a-z0-9-]{1,60}', line): return line, ''
    return '', f'daily/job.txt is not a story slug: {line[:60]!r}'


def plan(slug, fail, result, seed, check, takes):
    """-> ('send', None) | ('retry', next seed) | ('tell', message). check / takes: the run's JSON files, or None."""
    if fail: return 'tell', f'No BloxTown video today: {fail}'
    if result == 'success':
        if not check: return 'tell', f'No BloxTown video today: {slug} rendered but has no checker verdict, so it was not sent.'
        if check.get('verdict') == 'PASS': return 'send', None
        why = next((r for rs in check.get('checks', {}).values() for r in rs), 'no reason listed')
        return 'tell', f'No BloxTown video today: the checker blocked {slug}. First reason: {why}'
    if takes and not takes.get('clean'):
        if seed in SEEDS[:-1]: return 'retry', SEEDS[SEEDS.index(seed) + 1]
        return 'tell', f'No BloxTown video today: no clean narration take for {slug} after {len(SEEDS)} runs.'
    return 'tell', f'No BloxTown video today: the run for {slug or "?"} failed before a video existed.'


def message(text):
    import publish
    if os.environ.get('RUN_URL'): text = f'{text[:600]}\n{os.environ["RUN_URL"]}'
    publish.tg('sendMessage', {'chat_id': publish.get_secret('TELEGRAM_CHAT_ID'), 'text': text})


def deliver(art):
    art = Path(art); env = os.environ.get
    slug, fail, result, seed = env('SLUG', ''), env('FAIL', ''), env('RESULT', ''), int(env('SEED') or SEEDS[0])
    def read(name):
        f = next(art.rglob(name), None) if art.is_dir() else None
        return json.loads(f.read_text()) if f else None
    what, arg = plan(slug, fail, result, seed, slug and read(f'{slug}.check.json'), read('takes.json'))
    print(what)   # the reason goes to the owner's Telegram only, not into this public log
    if what == 'retry':
        subprocess.run(['gh', 'workflow', 'run', 'bloxtown-daily.yml', '-f', f'seed_base={arg}'], check=True)
    elif what == 'tell':
        message(arg)
    else:
        import publish
        cap = HERE / 'stories' / slug / 'caption.txt'
        if not publish.telegram(STYLE, str(next(art.rglob(f'{slug}.mp4'))), str(cap)): sys.exit('Telegram sent nothing')


def missed(runs, now):
    """True when the newest writer-started run is from yesterday or the day before: today's is missing. After the owner
    stops the writer this goes quiet again by itself."""
    ages = [(now - datetime.fromisoformat(r['createdAt'].replace('Z', '+00:00'))).total_seconds() / 3600 for r in runs if r['event'] != 'schedule']
    return bool(ages) and 18 < min(ages) < 66


def watchdog():
    p = subprocess.run(['gh', 'run', 'list', '--workflow=bloxtown-daily.yml', '--limit', '30', '--json', 'event,createdAt'],
                       capture_output=True, text=True, check=True)
    if missed(json.loads(p.stdout), datetime.now(timezone.utc)):
        message('No BloxTown video today: the writer pushed nothing. Check the routine at claude.ai/code/routines.')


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
    assert plan('', 'no topic', 'skipped', 1000, None, None) == ('tell', 'No BloxTown video today: no topic')
    now = datetime(2027, 1, 2, 13, tzinfo=timezone.utc)
    run = lambda d, h, e='push': dict(event=e, createdAt=f'2027-01-{d:02d}T{h:02d}:00:00Z')
    assert not missed([run(2, 9)], now) and missed([run(1, 9)], now) and not missed([run(1, 9), run(2, 9)], now)
    assert missed([run(1, 9), run(2, 12, 'schedule')], now) and not missed([], now)
    assert not missed([dict(event='push', createdAt='2026-12-29T09:00:00Z')], now)
    print('selftest ok')


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'job':
        slug, fail = parse_job((HERE / 'daily' / 'job.txt').read_text())
        if slug and not (HERE / 'stories' / slug / 'story.js').is_file(): slug, fail = '', f'story {slug} is not in the repo'
        print(f'slug={slug}\nfail={fail[:400]}')
    elif cmd == 'deliver': deliver(sys.argv[2])
    elif cmd == 'watchdog': watchdog()
    elif cmd == 'selftest': selftest()
    else: sys.exit(__doc__)
