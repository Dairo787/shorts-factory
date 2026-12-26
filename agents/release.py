#!/usr/bin/env python3
"""One GitHub Release per video, ever. Used by every render workflow (render*.yml) and by publish.yml. Standard library + gh.

    python3 agents/release.py tag <style> <slug>                 # prints the video's release tag: <style>--<slug>
    python3 agents/release.py put <style> <slug> <file>...       # creates the video's release, or updates it in place
    python3 agents/release.py selftest

put: the release is titled "<Channel name> · <video title>" (channel name from agents/channels.json; video title from the
video folder's title.txt, topic.txt or caption.txt (line 1), else line 1 of the caption <slug>.txt). The notes start with the posting status in
plain words, then the caption and the sources. A re-render uploads the new files over the old ones (--clobber), removes
assets that are no longer made, and rewrites title and notes; it never makes a second release.
"""
from __future__ import annotations
import json, os, re, subprocess, sys, tempfile
from datetime import datetime, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
CH = json.loads((HERE / 'channels.json').read_text())['channels']
# where each style keeps its video folders (style ids as in channels.json)
FOLDER = {'stick-figure': 'stick-figure', 'kurzgesagt': 'kurzgesagt', 'low-poly': 'low-poly', 'minecraft': 'minecraft',
          'motion-graphics': 'motion-graphics', 'dan-koe': 'night-parable/stories', 'minimalistic-graphics': 'wirefocus',
          'roblox-in-this-town': 'roblox-town/videos', 'zach-3d-films': 'zach-3d-films'}
SLUG = re.compile(r'^[a-z0-9][a-z0-9-]{0,80}$')   # folder names; with the style this is always a valid, unique git tag


def tag(style, slug):
    if style not in CH: sys.exit(f'unknown style {style!r} (not in agents/channels.json)')
    if not SLUG.match(slug) or slug.endswith('-'): sys.exit(f'bad slug {slug!r}: lower-case letters, digits and hyphens only')
    return f'{style}--{slug}'


def status(style):
    c = CH[style]
    if not c.get('auto_publish'):
        return ('**Post it yourself.** This channel is never posted automatically: download the .mp4 on your phone and post it by hand '
                '(caption below).')
    if c.get('live') and c.get('send_to_phone'):
        return (f'**Posts to YouTube automatically** ({c["name"]}), with the song in the video. It is also sent to your Telegram '
                'for posting elsewhere.')
    if c.get('live'):
        return f'**Posts automatically.** {c["name"]} is live: new videos go out by themselves, nothing to do.'
    return (f'**Waiting for your approval.** Nothing is posted until you approve {c["name"]}\'s first video and the channel is '
            'switched to live.')


def first_line(p):
    try:
        return next((l.strip() for l in Path(p).read_text(errors='replace').splitlines() if l.strip()), '')
    except OSError:
        return ''


def video_title(style, slug, caption=None):
    d = ROOT / FOLDER.get(style, style) / slug
    t = first_line(d / 'title.txt') or first_line(d / 'topic.txt') or first_line(d / 'caption.txt') or (caption and first_line(caption)) or slug.replace('-', ' ').capitalize()
    t = re.sub(r'\s+#\S+', '', t).strip()          # a caption line ends in hashtags: not part of a title
    return t if len(t) <= 90 else t[:89].rstrip() + '…'


def notes(style, slug, files, when=None, run_url=None):
    by = {Path(f).name: f for f in files}
    when = when or datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')
    out = [status(style), '', f'Rendered {when}' + (f' ([run]({run_url}))' if run_url else '') + '. A re-render replaces the files here.']
    cap = by.get(f'{slug}.txt')
    if cap: out += ['', '### Caption', '', Path(cap).read_text(errors='replace').strip()]
    src = by.get(f'{slug}.sources.txt')
    if src: out += ['', '### Sources', '', Path(src).read_text(errors='replace').strip()]
    return '\n'.join(out) + '\n'


def stale(old_assets, files):
    keep = {Path(f).name for f in files}
    return sorted(a for a in old_assets if a not in keep)


def gh(*a, check=True):
    r = subprocess.run(['gh', *a], text=True, capture_output=True)
    if check and r.returncode: sys.exit(f'gh {a[0]} {a[1]} failed: {r.stderr.strip()}')
    return r


def put(style, slug, files):
    t = tag(style, slug)
    missing = [f for f in files if not Path(f).is_file()]
    if missing: sys.exit(f'missing files: {missing}')
    srv, repo, run = (os.environ.get(k) for k in ('GITHUB_SERVER_URL', 'GITHUB_REPOSITORY', 'GITHUB_RUN_ID'))
    url = f'{srv}/{repo}/actions/runs/{run}' if srv and repo and run else None
    cap = next((f for f in files if Path(f).name == f'{slug}.txt'), None)
    title = f'{CH[style]["name"]} · {video_title(style, slug, cap)}'
    with tempfile.NamedTemporaryFile('w', suffix='.md', delete=False) as nf:
        nf.write(notes(style, slug, files, when=os.environ.get('RENDERED_AT'), run_url=url))   # RENDERED_AT: moving an old render
    v = gh('release', 'view', t, '--json', 'assets', check=False)
    if v.returncode == 0:
        old = [a['name'] for a in json.loads(v.stdout)['assets']]
        gh('release', 'upload', t, *files, '--clobber')
        for a in stale(old, files): gh('release', 'delete-asset', t, a, '--yes')
        gh('release', 'edit', t, '--title', title, '--notes-file', nf.name)
        print(f'updated release {t}: {title}')
    elif 'not found' in v.stderr.lower():
        gh('release', 'create', t, *files, '--title', title, '--notes-file', nf.name)
        print(f'created release {t}: {title}')
    else:
        sys.exit(f'gh release view {t} failed: {v.stderr.strip()}')
    os.unlink(nf.name)


def selftest():
    assert tag('stick-figure', 'the-emu-war') == 'stick-figure--the-emu-war'
    for s in CH:                                    # every channel has a name and a plain-words status
        assert CH[s].get('name') and status(s).startswith('**'), s
    assert status('dan-koe').startswith('**Posts to YouTube automatically')
    assert any(status(s).startswith('**Posts automatically') for s in CH if CH[s].get('live'))
    for bad in ('../x', 'A', 'a b', 'a/b', 'a.b', '-x', 'x-', ''):
        try: tag('kurzgesagt', bad); raise AssertionError(bad)
        except SystemExit: pass
    assert not any('--' in s for s in CH)           # so the first '--' of a tag always splits style from slug: no collisions
    with tempfile.TemporaryDirectory() as d:
        cap = Path(d, 'moon.txt'); cap.write_text('\nThe Moon drifts away #space #moon\nmore\n')
        src = Path(d, 'moon.sources.txt'); src.write_text('NASA, https://example.org\n')
        assert video_title('kurzgesagt', 'no-such-video-xyz', cap) == 'The Moon drifts away'
        assert video_title('kurzgesagt', 'no-such-video-xyz') == 'No such video xyz'
        n = notes('kurzgesagt', 'moon', [str(cap), str(src), d + '/moon.mp4'], when='W', run_url='U')
        assert n.startswith(status('kurzgesagt')) and '### Caption' in n and 'NASA' in n and '([run](U))' in n
        assert 'Sources' not in notes('kurzgesagt', 'moon', [str(cap)], when='W')
    assert video_title('motion-graphics', 'x' * 5) == 'Xxxxx'
    assert len(video_title('dan-koe', 'a', None)) <= 90
    assert stale(['a.mp4', 'a.txt', 'a.sheet.jpg'], ['out/a.mp4', 'out/a.txt']) == ['a.sheet.jpg']
    print('release.py selftest ok')


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['tag'] and len(a) == 3: print(tag(a[1], a[2]))
    elif a[:1] == ['put'] and len(a) >= 4: put(a[1], a[2], a[3:])
    elif a == ['selftest']: selftest()
    else: sys.exit(__doc__)
