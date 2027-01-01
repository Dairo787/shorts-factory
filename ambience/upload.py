#!/usr/bin/env python3
"""Send one long ambience video to YouTube (Poly Jitter), straight from the cloud machine. Standard library; account functions come from agents/publish.py.
python3 ambience/upload.py send SLUG FILM.mp4 THUMB.jpg     upload, set the thumbnail; public videos wait for the next free weekly slot
python3 ambience/upload.py text SLUG                        show title, description and slot without any account
python3 ambience/upload.py selftest [BIGFILE]               everything against a pretend YouTube on this machine
What may happen is decided by ambience/upload.json: {"allowed": "no" | "private" | "public"}. Only the owner's yes changes it."""
import sys, os, json, time, hashlib, http.client, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo
from pathlib import Path
HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE.parent / 'agents')); STYLE = 'low-poly'; API = 'https://www.googleapis.com'; CHUNK = 64 << 20      # YouTube wants multiples of 256 KB
ZONE, DAY, HOUR = ZoneInfo('Europe/Copenhagen'), 4, 17      # Friday 17:00
def slot(taken, now):
    """The first Friday 17:00 in Copenhagen, at least 2 hours ahead (YouTube needs time for a long file), with no long video within 3 days of it."""
    d = now.astimezone(ZONE).date()
    while True:
        s = datetime(d.year, d.month, d.day, HOUR, tzinfo=ZONE)
        if d.weekday() == DAY and s > now + timedelta(hours=2) and all(abs(s - t) > timedelta(days=3) for t in taken): return s.astimezone(timezone.utc)
        d += timedelta(days=1)
def info(slug, root=HERE / 'videos'):
    v = json.loads((root / f'{slug}.json').read_text()); t, d = v['title'].strip(), v['description'].strip(); tags = v.get('hashtags', [])
    bad = [m for m, x in (('title over 100 letters', len(t) > 100), ('title has < or >', any(c in t + d for c in '<>')), ('description over 4900 letters', len(d) > 4900), ('no description', len(d) < 80), ('needs 2 to 5 hashtags', not 2 <= len(tags) <= 5 or not all(h.startswith('#') for h in tags)), ('claims about AI or human work are not allowed', any(w in (t + d).lower() for w in ('no ai', 'human made', 'human-made', 'handmade', 'without ai')))) if x]
    if bad: sys.exit(f'{slug}: ' + '; '.join(bad))
    return v, t, d + '\n\n' + ' '.join(tags)
def call(method, url, data=None, headers=None, length=None):
    """One request with a file part as body; returns (status, headers, body) for every answer, also errors."""
    u = urllib.parse.urlsplit(url); c = (http.client.HTTPSConnection if u.scheme == 'https' else http.client.HTTPConnection)(u.netloc, timeout=300)
    try: c.request(method, u.path + ('?' + u.query if u.query else ''), body=data, headers={**(headers or {}), **({'Content-Length': str(length)} if length is not None else {})}); r = c.getresponse(); return r.status, {k.lower(): v for k, v in r.getheaders()}, r.read()
    finally: c.close()
class part:
    """A piece of a file that is read while it is sent, so the whole video is never in memory."""
    def __init__(s, f, a, n): s.f, s.left = f, n; f.seek(a)
    def read(s, k=1 << 20): b = s.f.read(min(k if k > 0 else s.left, s.left)); s.left -= len(b); return b
def send_file(session, path, auth, chunk=CHUNK, wait=5, tries=12):
    """Resumable upload: piece by piece; after an error it asks how much has arrived and goes on from there. auth() -> fresh headers."""
    size = os.path.getsize(path); at = 0; bad = 0
    def arrived(h): return int(h['range'].split('-')[1]) + 1 if 'range' in h else 0
    with open(path, 'rb') as f:
        ask = False
        while True:
            try:
                if ask: st, h, b = call('PUT', session, None, {**auth(), 'Content-Range': f'bytes */{size}'}, 0)
                else: n = min(chunk, size - at); st, h, b = call('PUT', session, part(f, at, n), {**auth(), 'Content-Type': 'video/mp4', 'Content-Range': f'bytes {at}-{at + n - 1}/{size}'}, n)
            except (OSError, http.client.HTTPException) as e: st, h, b = 0, {}, repr(e).encode()
            if st in (200, 201): return json.loads(b)
            if st == 308:
                new = arrived(h)
                if new > at: bad = 0; print(f'sent {new / size:.0%}', flush=True)
                elif not ask: bad += 1
                at = new; ask = False
                if bad <= tries: continue
            elif st not in (0, 401, 408, 429, 500, 502, 503, 504): sys.exit(f'YouTube refused the upload: HTTP {st} {b[:400].decode(errors="replace")}')
            else: bad += 1
            if bad > tries: sys.exit(f'upload gave up after {tries} errors in a row: {st} {b[:200]!r}')
            ask = True; time.sleep(min(wait * 2 ** (bad - 1), 300))
def send(slug, film, thumb, allowed=None, api=API, token=None, taken=None, status=None, log=None, **kw):
    allowed = allowed or json.loads((HERE / 'upload.json').read_text())['allowed']
    if allowed not in ('private', 'public'): sys.exit('uploading is switched off (ambience/upload.json). Nothing was sent.')
    v, title, desc = info(slug); check = json.loads(Path(film + '.check.json').read_text())
    if not check.get('ok'): sys.exit('the film did not pass its checks (verify.py). Nothing was sent.')
    if os.path.getsize(thumb) > 2_000_000: sys.exit('thumbnail is over 2 MB')
    import publish as p; tk = {'t': 0, 'v': ''}
    def auth():
        if time.time() - tk['t'] > 2400: tk.update(t=time.time(), v=(token or (lambda: p.yt_access(STYLE)))())      # a key lives one hour; a long upload may need more than one
        return {'Authorization': 'Bearer ' + tk['v']}
    if allowed == 'public': p.channel(STYLE)      # the channel's own switch must be on too
    may = status or p.http('GET', api + '/youtube/v3/channels?part=status&mine=true', headers=auth())[2]['items'][0]['status'].get('longUploadsStatus')
    if check['video_s'] > 900 and may != 'allowed': sys.exit(f'the channel may not upload more than 15 minutes yet (longUploadsStatus: {may}). The owner must verify it by phone at youtube.com/verify. Nothing was sent.')
    ups = taken if taken is not None else p.yt_uploads(auth())
    if title in {t for t, _ in ups}: sys.exit('a public or scheduled video already has this title. Nothing was sent.')
    body = dict(snippet=dict(title=title, description=desc, categoryId='10', tags=v.get('tags', [])[:15], defaultLanguage='en'), status=dict(privacyStatus='private', selfDeclaredMadeForKids=False, containsSyntheticMedia=False)); when = None
    if allowed == 'public': when = slot([w for t, w in ups if t in {json.loads(f.read_text())['title'] for f in (HERE / 'videos').glob('*.json')}], datetime.now(timezone.utc)).strftime('%Y-%m-%dT%H:%M:%SZ'); body['status']['publishAt'] = when
    st, h, b = call('POST', api + '/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', d := json.dumps(body).encode(), {**auth(), 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': 'video/mp4', 'X-Upload-Content-Length': str(os.path.getsize(film))}, len(d))
    if st != 200: sys.exit(f'YouTube did not open the upload: HTTP {st} {b[:400].decode(errors="replace")}')
    vid = send_file(h['location'], film, auth, **kw)['id']; out = dict(platform='youtube', style=STYLE, slug=slug, id=vid, url=f'https://www.youtube.com/watch?v={vid}', title=title, privacy=allowed, length_s=check['video_s'], **({'publish_at': when} if when else {}))
    print(json.dumps(out), flush=True); (Path(log) if log else Path(film).with_name('sent.json')).write_text(json.dumps(out))      # written first: a failed thumbnail must not lead to a second upload
    t = Path(thumb).read_bytes(); st, _, b = call('POST', api + f'/upload/youtube/v3/thumbnails/set?videoId={vid}&uploadType=media', t, {**auth(), 'Content-Type': 'image/jpeg'}, len(t))
    print('thumbnail', 'ok' if st == 200 else f'NOT set: HTTP {st} {b[:200].decode(errors="replace")}', flush=True); return out
def selftest(big=None):
    """A pretend YouTube that loses connections, keeps only half of a piece, and answers 503."""
    import tempfile, threading, resource
    from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
    G = dict(got=0, sha=hashlib.sha256(), puts=0, thumb=0, meta=None, auths=set(), total=0)
    class Y(BaseHTTPRequestHandler):
        protocol_version = 'HTTP/1.1'
        def log_message(s, *a): pass
        def ans(s, code, body=b'', **h): s.send_response(code); [s.send_header(k.replace('_', '-'), v) for k, v in h.items()]; s.send_header('Content-Length', str(len(body))); s.end_headers(); s.wfile.write(body)
        def take(s, n, keep):
            k = 0
            while k < n:
                b = s.rfile.read(min(1 << 20, n - k))
                if not b: break
                q = b[:max(0, keep - k)]; G['sha'].update(q); G['got'] += len(q); k += len(b)
        def do_POST(s):
            b = s.rfile.read(int(s.headers['Content-Length'])); G['auths'].add(s.headers['Authorization'])
            if 'thumbnails' in s.path: G['thumb'] = len(b); return s.ans(200, b'{}')
            G['meta'] = json.loads(b); G['total'] = int(s.headers['X-Upload-Content-Length']); s.ans(200, b'', Location=f'http://127.0.0.1:{s.server.server_port}/session')
        def do_PUT(s):
            n = int(s.headers['Content-Length']); r = s.headers['Content-Range']; G['puts'] += 1; here = {'Range': f'bytes=0-{G["got"] - 1}'} if G['got'] else {}
            if r.startswith('bytes */'): return s.ans(200, b'{"id":"TEST"}') if G['got'] == G['total'] else s.ans(308, b'', **here)
            a = int(r.split()[1].split('-')[0]); assert a == G['got'], (a, G['got'])
            if G['puts'] == 2: s.take(n, n // 2 >> 18 << 18); return s.ans(503, b'busy')          # half kept, then an error
            if G['puts'] == 5: s.take(n, n // 3); s.close_connection = True; s.connection.close(); return          # line cut
            s.take(n, n); s.ans(200, b'{"id":"TEST"}') if G['got'] == G['total'] else s.ans(308, b'', Range=f'bytes=0-{G["got"] - 1}')
    srv = ThreadingHTTPServer(('127.0.0.1', 0), Y); threading.Thread(target=srv.serve_forever, daemon=True).start(); D = Path(tempfile.mkdtemp()); f = big or str(D / 'film.mp4')
    if not big: Path(f).write_bytes(os.urandom((9 << 20) + 12345))
    want = hashlib.sha256()
    with open(f, 'rb') as q:
        while b := q.read(1 << 20): want.update(b)
    chk = Path(f + '.check.json'); own = not chk.exists(); chk.write_text(json.dumps(dict(ok=True, video_s=3600))) if own else None; (D / 't.jpg').write_bytes(b'x' * 1000); m0 = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss; kw = dict(api=f'http://127.0.0.1:{srv.server_port}', token=lambda: 'k', taken=[], log=D / 'sent.json', wait=.01, chunk=CHUNK if big else 1 << 20); slug = sorted((HERE / 'videos').glob('*.json'))[0].stem
    def refused(**k):
        try: send(slug, f, str(D / 't.jpg'), **{**kw, **k}); return False
        except SystemExit as e: return str(e)
    assert 'switched off' in refused(allowed='no') and 'phone' in refused(allowed='private', status='eligible') and G['meta'] is None
    assert 'already has this title' in refused(allowed='private', status='allowed', taken=[(info(slug)[1], datetime.now(timezone.utc))]) and G['meta'] is None
    o = send(slug, f, str(D / 't.jpg'), allowed='private', status='allowed', **kw); m1 = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss; mb = (m1 - m0) / (1 << 20 if sys.platform == 'darwin' else 1024)
    assert o['id'] == 'TEST' and G['sha'].hexdigest() == want.hexdigest() and G['got'] == os.path.getsize(f) and G['thumb'] == 1000 and G['meta']['status']['privacyStatus'] == 'private' and 'publishAt' not in G['meta']['status'] and mb < 120, (G['got'], mb)
    if own: chk.unlink()
    cph = lambda *a: datetime(*a, tzinfo=ZONE)
    assert slot([], cph(2027, 1, 2, 12)) == cph(2027, 1, 8, 17) and slot([], cph(2027, 1, 8, 16)) == cph(2027, 1, 15, 17) and slot([cph(2027, 1, 8, 17)], cph(2027, 1, 3)) == cph(2027, 1, 15, 17) and slot([cph(2027, 1, 6, 9)], cph(2027, 1, 6, 10)) == cph(2027, 1, 15, 17)
    assert slot([], cph(2027, 3, 27)).hour == 15 and slot([], cph(2027, 3, 20)).hour == 16      # summer time starts on 2027-03-28
    for s in (HERE / 'videos').glob('*.json'): info(s.stem)
    print(f'upload selftest ok: {G["got"] / 1e6:.0f} MB arrived unchanged in {G["puts"]} requests, {mb:.0f} MB more memory')
if __name__ == '__main__':
    c, *a = sys.argv[1:] or ['help']
    if c == 'send': send(*a[:3])
    elif c == 'text': v, t, d = info(a[0]); print(t, '\n', d, '\n', 'next slot if nothing is scheduled:', slot([], datetime.now(timezone.utc)).astimezone(ZONE), sep='\n')
    elif c == 'selftest': selftest(*a[:1])
    else: sys.exit(__doc__)
