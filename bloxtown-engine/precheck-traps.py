#!/usr/bin/env python3
"""Trap test for precheck.py: known bad videos must BLOCK for the right reason, the owner-approved ones should PASS.

    python3 bloxtown-engine/precheck-traps.py <cases dir> <final renders dir> [name ...]

<cases dir>/<run>/<slug>/ = the story folder as it was for that run (script.txt, story.js and narration from git history;
heard.json from the check-bloxtown workflow). <final renders dir>/<run>/.../<slug>.mp4 = the downloaded video.
Prints a markdown table; exit 1 if a trap is missed or an approved video is blocked.
"""
import glob, json, re, shutil, subprocess, sys, tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
# name: (run, slug, what, expected [(check, regex)]); no expectation = approved video, must pass
CASES = {
    'cut-signs': ('50910297099', 'green-hair', 'signboards cut by the frame', [('scene', 'SCHOOL|POOL')]),
    'head-cut': ('51007040593', 'stranger-alarm', 'Hart\'s head half out of frame', [('scene', 'head of "hart"')]),
    'phone-whistle': ('51020300700', 'fountain-goodbye', 'whistle that reads as a phone', [('scene', 'whistle|phone')]),
    'old-mr-pause': ('51294261656', 'lie-shrink', 'hard pause after "Old Mr."', [('narration', 'Mr\\. Hale')]),
    'not-once': ('51334269790', 'lie-shrink', 'no pause after "not once"', [('narration', 'once\\. The')]),
    'camera-hedge': ('51008698574', 'birthday-shadow', 'camera inside the hedge (found by the render session)', [('scene', 'view blocked')]),
    'planted-line': ('51302646898', 'stranger-alarm', 'planted: script line the voice never says', [('narration', 'script says')]),
    'planted-word': ('51302646898', 'stranger-alarm', 'planted: "ten years" in the script, voice says it differently', [('narration', 'script says "two')]),
    'ok-birthday': ('51022346591', 'birthday-shadow', 'approved', []),
    'ok-fountain': ('51284489239', 'fountain-goodbye', 'approved', []),
    'ok-stranger': ('51302646898', 'stranger-alarm', 'approved', []),
    'ok-green-hair': ('50985626813', 'green-hair', 'approved (re-render)', []),
    'ok-pet-storm': ('50985632938', 'pet-storm', 'approved', []),
    'ok-laugh-float': ('50906799031', 'laugh-float', 'approved, known sign problems left in by the owner', []),
}
PLANT = {'planted-line': ('Mom gave me a big hug. Still ringing.', 'Mom ran back home and locked the door.'),
         'planted-word': ('in ten years', 'in two years')}


def story(name, src, tmp):
    """A copy of the story folder; planted cases change script.txt and words.json alike and leave the voice alone."""
    d = tmp / src.name; shutil.copytree(src, d, ignore=shutil.ignore_patterns('work'))
    if name in PLANT:
        old, new = PLANT[name]; t = (d / 'script.txt').read_text(); assert old in t, old
        lines = [l for l in t.replace(old, new).splitlines() if l.strip()]; (d / 'script.txt').write_text('\n'.join(lines) + '\n')
        w = json.loads((d / 'narration/words.json').read_text()); i = next(k for k, l in enumerate(lines) if new in l)
        mine = [x for x in w['words'] if x['line'] == i]; toks = lines[i].split(); a, b = mine[0]['s'], mine[-1]['e']
        if len(toks) == len(mine):
            for x, tok in zip(mine, toks): x['w'] = tok
        else:
            at = w['words'].index(mine[0]); step = (b - a) / len(toks)
            w['words'][at:at + len(mine)] = [dict(w=tok, s=round(a + k * step, 3), e=round(a + (k + 1) * step, 3), line=i) for k, tok in enumerate(toks)]
        (d / 'narration/words.json').write_text(json.dumps(w))
    return d


def main():
    cases, final = Path(sys.argv[1]), Path(sys.argv[2]); rows, ok = [], True
    for name in sys.argv[3:] or list(CASES):
        run, slug, what, expect = CASES[name]
        video = next(Path(p) for p in glob.glob(f'{final}/{run}/**/{slug}.mp4', recursive=True))
        with tempfile.TemporaryDirectory(prefix='bt-trap-') as tmp:
            tmp = Path(tmp); d = story(name, cases / run / slug, tmp)
            p = subprocess.run([sys.executable, HERE / 'precheck.py', video, '--story', d, '--json', tmp / 'out.json'], capture_output=True, text=True)
            print(f'=== {name} (exit {p.returncode})\n{p.stdout}{p.stderr[-800:]}', flush=True)
            r = json.loads((tmp / 'out.json').read_text())
        if expect:
            hit = [x for c, rx in expect for x in r['checks'].get(c, []) if re.search(rx, x) and not x.startswith('check could not run')]
            good = bool(hit); result = 'caught' if good else 'MISSED'
        else:
            good = r['verdict'] == 'PASS'; result = 'passed' if good else 'blocked'
        ok &= good
        other = [k for k, v in r['checks'].items() if v and k not in [e[0] for e in expect]]
        rows.append(f"| {name} | {what} | {run} | {result} | {', '.join(other) or '-'} |")
    print('| Trap | What is wrong | Run | Result | Other checks that also blocked |\n|---|---|---|---|---|\n' + '\n'.join(rows))
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
