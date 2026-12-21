#!/usr/bin/env python3
"""Per-video numbers at 48 h, 7 d and 28 d after posting (writing-standard/performance-review.md, sections 1 and 7).

Reads publish/log.jsonl (one line per post, written by publish.yml) and appends one record per platform, video and
snapshot to performance/videos.jsonl. Free official sources only: YouTube Analytics API (+ Data API statistics),
Instagram Graph media insights, Zernio's analytics endpoint for TikTok (included in the Zernio plan).
Only numbers an API returned are stored; anything the API did not return is null. Nothing is estimated.

    python3 agents/metrics.py run                   # GitHub Actions (metrics.yml), daily
    python3 agents/metrics.py length <video.mp4>    # duration in seconds from the mp4 header (publish.yml logs it)
    python3 agents/metrics.py selftest
"""
from __future__ import annotations
import json, struct, sys, urllib.parse
from datetime import datetime, timedelta, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import publish as P  # noqa: E402  (tokens, http(), channel names)

LOG = HERE.parent / 'publish' / 'log.jsonl'
OUT = HERE.parent / 'performance' / 'videos.jsonl'
# snapshot -> (due after hours, last hour it may still be taken); a snapshot missed past its window is skipped, never back-filled
SNAPS = {'48h': (48, 96), '7d': (168, 240), '28d': (672, 840)}
METRICS = ('views', 'engaged_views', 'stayed_to_watch_pct', 'avg_view_duration_s', 'avg_pct_viewed',
           'likes', 'comments', 'shares', 'subs_gained')


class Later(Exception):
    """The platform has no numbers for this video yet; try again on the next run."""


def length(path):
    """Seconds, from the mp4 'mvhd' box (standard library only)."""
    b = Path(path).read_bytes(); i = b.find(b'mvhd')
    if i < 0: sys.exit(f'{path}: no mvhd box')
    v = b[i + 4]
    scale, dur = struct.unpack('>IQ', b[i + 24:i + 36]) if v == 1 else struct.unpack('>II', b[i + 16:i + 24])
    return round(dur / scale, 2)


def _get(url, headers=None):
    return P.http('GET', url, headers=headers)[2]


# ---------- per platform: -> (metrics in the standard's names, the platform's own numbers as returned) ----------
def youtube(post, last_chance):
    style, vid = post['style'], post['id']
    auth = {'Authorization': 'Bearer ' + P.yt_access(style)}
    stats = _get('https://www.googleapis.com/youtube/v3/videos?' + urllib.parse.urlencode(dict(part='statistics', id=vid)), auth)
    stats = (stats.get('items') or [{}])[0].get('statistics', {})
    names = ['views', 'engagedViews', 'averageViewDuration', 'averageViewPercentage', 'likes', 'comments', 'shares', 'subscribersGained']
    q = dict(ids='channel==MINE', startDate=post['at'][:10], endDate=datetime.now(timezone.utc).strftime('%Y-%m-%d'), filters=f'video=={vid}')
    try:
        rep = _get('https://youtubeanalytics.googleapis.com/v2/reports?' + urllib.parse.urlencode({**q, 'metrics': ','.join(names)}), auth)
    except SystemExit as e:  # engagedViews may be refused for a video filter: ask again without it
        if 'HTTP 400' not in str(e): raise
        names.remove('engagedViews')
        rep = _get('https://youtubeanalytics.googleapis.com/v2/reports?' + urllib.parse.urlencode({**q, 'metrics': ','.join(names)}), auth)
    rows = rep.get('rows') or []
    if not rows and not last_chance: raise Later('YouTube Analytics has no rows yet')
    a = dict(zip([h['name'] for h in rep.get('columnHeaders', [])], rows[0])) if rows else {}
    m = dict(views=a.get('views'), engaged_views=a.get('engagedViews'), avg_view_duration_s=a.get('averageViewDuration'),
             avg_pct_viewed=a.get('averageViewPercentage'), likes=a.get('likes'), comments=a.get('comments'),
             shares=a.get('shares'), subs_gained=a.get('subscribersGained'))
    return m, {'analytics': a, 'statistics': stats}


IG_METRICS = ('views', 'reach', 'likes', 'comments', 'shares', 'saved', 'total_interactions',
              'ig_reels_avg_watch_time', 'ig_reels_video_view_total_time')


def _ig_values(data):
    out = {}
    for d in data or []:
        v = (d.get('total_value') or {}).get('value')
        if v is None and d.get('values'): v = d['values'][0].get('value')
        out[d['name']] = v
    return out


def instagram(post, last_chance):
    tok = P.get_secret(P.secret_name('IG_TOKEN', post['style']))
    url = lambda ms: f'{P.IG}/{post["id"]}/insights?' + urllib.parse.urlencode(dict(metric=','.join(ms), access_token=tok))
    try:
        raw = _ig_values(_get(url(IG_METRICS)).get('data'))
    except SystemExit:  # one refused metric fails the whole call: ask one by one, keep what answers
        raw = {}
        for m in IG_METRICS:
            try: raw.update(_ig_values(_get(url([m])).get('data')))
            except SystemExit as e: print(f'note: instagram {m}: {str(e)[:200]}', file=sys.stderr)
    if not raw and not last_chance: raise Later('Instagram returned no insights yet')
    ms = raw.get('ig_reels_avg_watch_time')  # Meta documents this in milliseconds
    m = dict(views=raw.get('views'), likes=raw.get('likes'), comments=raw.get('comments'), shares=raw.get('shares'),
             avg_view_duration_s=None if ms is None else round(ms / 1000, 2))
    return m, raw


def tiktok(post, last_chance):
    r = _get(f'{P.ZN}/analytics?' + urllib.parse.urlencode(dict(postId=post['id'])), P.zn_auth())
    a = r.get('analytics')
    if a is None:
        for p in r.get('posts') or r.get('data') or []:
            if post['id'] in (p.get('_id'), p.get('latePostId'), p.get('postId')): a = p.get('analytics'); break
    if not a and not last_chance: raise Later('Zernio returned no analytics yet')
    a = a or {}
    m = dict(views=a.get('views'), likes=a.get('likes'), comments=a.get('comments'), shares=a.get('shares'))
    return m, a


SOURCES = {'youtube': youtube, 'instagram': instagram, 'tiktok': tiktok}


def due(post, have, now):
    """-> [(snapshot, age_h, last_chance)] not yet stored and inside their window."""
    age = (now - datetime.fromisoformat(post['at'].replace('Z', '+00:00'))).total_seconds() / 3600
    return [(s, round(age, 1), age + 24 > hi) for s, (lo, hi) in SNAPS.items()
            if lo <= age <= hi and (post['platform'], post['id'], s) not in have]


def record(post, snap, age_h, m, raw, now):
    name = P.CH.get(post['style'], {}).get('name')
    return {'video_id': post['id'], 'script_id': post.get('slug'), 'platform': post['platform'], 'published': post['at'][:10],
            'snapshot': snap, 'length_s': post.get('length_s'), 'metrics': {k: m.get(k) for k in METRICS},
            'decisions': {'style': post['style'], 'channel': name},
            'review': {'advisory_total': None, 'opening_hook': None, 'creative_decision': None, 'prediction': None},
            'url': post.get('url'), 'taken_at': now.strftime('%Y-%m-%dT%H:%M:%SZ'), 'age_h': age_h, 'platform_metrics': raw}


def run(now=None):
    now = now or datetime.now(timezone.utc)
    posts = [json.loads(l) for l in LOG.read_text().splitlines() if l.strip()] if LOG.exists() else []
    posts = [p for p in posts if p.get('id') and p.get('platform') in SOURCES and p.get('privacy', 'public') == 'public']
    have = set()
    if OUT.exists():
        for l in OUT.read_text().splitlines():
            if l.strip(): r = json.loads(l); have.add((r['platform'], r['video_id'], r['snapshot']))
    new, failed = [], 0
    for p in posts:
        for snap, age_h, last in due(p, have, now):
            try:
                m, raw = SOURCES[p['platform']](p, last)
            except Later as e:
                print(f'{p["platform"]} {p.get("slug")} {snap}: {e}; next run'); continue
            except SystemExit as e:
                print(f'{p["platform"]} {p.get("slug")} {snap}: FAILED {str(e)[:300]}'); failed += 1; continue
            new.append(record(p, snap, age_h, m, raw, now)); have.add((p['platform'], p['id'], snap))
            print(f'{p["platform"]} {p.get("slug")} {snap}: {json.dumps(new[-1]["metrics"])}')
    if new:
        OUT.parent.mkdir(exist_ok=True)
        with OUT.open('a') as f:
            for r in new: f.write(json.dumps(r) + '\n')
    print(f'{len(new)} snapshot(s) stored, {failed} failed, {len(posts)} post(s) in the log')
    return failed


def selftest():
    import tempfile
    t0 = datetime(2026, 12, 1, 12, tzinfo=timezone.utc); p = dict(platform='youtube', id='x', at='2026-12-01T12:00:00Z')
    assert due(p, set(), t0 + timedelta(hours=47)) == []
    assert due(p, set(), t0 + timedelta(hours=50)) == [('48h', 50.0, False)]
    assert due(p, set(), t0 + timedelta(hours=80)) == [('48h', 80.0, True)]
    assert due(p, {('youtube', 'x', '48h')}, t0 + timedelta(hours=50)) == []
    assert due(p, set(), t0 + timedelta(hours=100)) == []          # missed window: skipped, not back-filled
    assert [d[0] for d in due(p, set(), t0 + timedelta(days=7, hours=2))] == ['7d']
    assert _ig_values([{'name': 'views', 'values': [{'value': 12}]}, {'name': 'likes', 'total_value': {'value': 3}}]) == {'views': 12, 'likes': 3}
    r = record(dict(p, style='stick-figure', slug='s', length_s=41.0), '48h', 50.0, {'views': 5}, {}, t0)
    assert r['metrics']['views'] == 5 and r['metrics']['likes'] is None and r['decisions']['channel'] == 'StickFolkFacts'
    mvhd = b'\0\0\0\x6cmvhd' + b'\0' * 12 + struct.pack('>II', 1000, 41500) + b'\0' * 80   # version 0, 41.5 s
    with tempfile.NamedTemporaryFile(suffix='.mp4', delete=False) as f: f.write(b'\0\0\0\x08free' + mvhd)
    assert length(f.name) == 41.5
    print('selftest ok')


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['run']: sys.exit(1 if run() else 0)
    elif a[:1] == ['length']: print(length(a[1]))
    elif a[:1] == ['selftest']: selftest()
    else: sys.exit(__doc__)
