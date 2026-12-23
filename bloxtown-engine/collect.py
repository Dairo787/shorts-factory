#!/usr/bin/env python3
"""Fetch finished BloxTown renders from GitHub runs. All or nothing per run: a failed run, a missing or broken file or a
full disk is SKIPPED with the reason, and nothing half-made is left in <dest>. Deletes the run artifact after a good fetch.

    python3 bloxtown-engine/collect.py <dest dir> <run id> [...]      # <dest>/<run id>/<slug>.mp4 + reports
Exit 1 when any run was skipped.
"""
import json, shutil, subprocess, sys, tempfile
from pathlib import Path

REPO = 'Dairo787/shorts-factory'
MIN_FREE = 1.5e9     # bytes free on the destination before a download (owner's disk rule)


def gh(*args):
    p = subprocess.run(['gh', *args], capture_output=True, text=True)
    if p.returncode: raise RuntimeError((p.stderr or p.stdout).strip()[-300:])
    return p.stdout


def fetch(run, dest):
    r = json.loads(gh('run', 'view', run, '-R', REPO, '--json', 'status,conclusion,jobs'))
    if r['status'] != 'completed': raise RuntimeError(f"run is still {r['status']}")
    if r['conclusion'] != 'success':
        step = next((s['name'] for j in r['jobs'] for s in j['steps'] if s['conclusion'] == 'failure'), 'unknown step')
        raise RuntimeError(f"run {r['conclusion']} at step \"{step}\": nothing to deliver")
    free = shutil.disk_usage(dest).free
    if free < MIN_FREE: raise RuntimeError(f'only {free / 1e9:.2f} GB free on {dest} (need {MIN_FREE / 1e9} GB)')
    with tempfile.TemporaryDirectory(dir=dest, prefix='.partial-') as tmp:   # removed whatever happens
        part = Path(tmp) / 'run'; gh('run', 'download', run, '-R', REPO, '-D', str(part))
        mp4s = list(part.rglob('*.mp4'))
        if len(mp4s) != 1: raise RuntimeError(f'{len(mp4s)} videos in the artifact')
        mp4 = mp4s[0]; slug = mp4.stem
        for ext in ('report.json', 'check.json', 'narration.json'):
            json.loads(mp4.with_name(f'{slug}.{ext}').read_text())            # missing or cut off raises
        p = subprocess.run(['ffmpeg', '-v', 'error', '-xerror', '-i', str(mp4), '-f', 'null', '-'], capture_output=True, text=True)
        if p.returncode or p.stderr.strip(): raise RuntimeError(f'video does not decode: {p.stderr.strip()[-200:]}')
        mp4.parent.rename(dest / run)
    for a in json.loads(gh('api', f'repos/{REPO}/actions/runs/{run}/artifacts'))['artifacts']:
        gh('api', '-X', 'DELETE', f"repos/{REPO}/actions/artifacts/{a['id']}")
    return dest / run / mp4.name


def main():
    if len(sys.argv) < 3: sys.exit(__doc__)
    dest = Path(sys.argv[1]); dest.mkdir(parents=True, exist_ok=True); skipped = 0
    for run in sys.argv[2:]:
        try: print(f'OK       {run}  {fetch(run, dest)}')
        except Exception as e: skipped += 1; print(f'SKIPPED  {run}  {type(e).__name__}: {e}')
    sys.exit(1 if skipped else 0)


if __name__ == '__main__':
    main()
