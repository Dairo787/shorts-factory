#!/usr/bin/env python3
"""Automatic posting to YouTube Shorts and Instagram Reels for the channels in agents/channels.json. Standard library only.

Owner, on the Mac, once per channel (your own login in your own browser; the token goes straight into a GitHub
secret, it is never printed or saved on disk):
    python3 agents/publish.py yt-connect <style> --client ~/Downloads/client_secret.json
    python3 agents/publish.py ig-connect <style>          # paste the token from the Meta app dashboard
GitHub Actions (publish.yml, ig-refresh.yml):
    python3 agents/publish.py youtube <style> <video.mp4> <text.txt> [--privacy public|unlisted|private]
    python3 agents/publish.py instagram <style> <public video url> <text.txt>
    python3 agents/publish.py tiktok <style> <video.mp4> <text.txt>     # via Zernio if tiktok_via is zernio; send_to_phone channels go to Telegram
    python3 agents/publish.py telegram <style> <video.mp4> <text.txt>   # video + tap-to-copy caption to the owner's Telegram (post by hand)
    python3 agents/publish.py telegram-connect            # stores the chat id of whoever just sent /start to the bot
    python3 agents/publish.py tiktok-accounts             # stores the Zernio TikTok account ids as secrets (nothing printed)
    python3 agents/publish.py ig-refresh                  # renews every Instagram token (60-day tokens)
    python3 agents/publish.py selftest

<text.txt>: the caption writer's file (one line: message + hashtags), or a title line, a caption line, then anything.
Refuses styles whose channels.json entry has "auto_publish": false.
Every post is logged to publish/log.jsonl by the workflow.
"""
from __future__ import annotations
import getpass, shutil, json, os, re, secrets, subprocess, sys, time, urllib.error, urllib.parse, urllib.request, webbrowser
from pathlib import Path
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo
from http.server import BaseHTTPRequestHandler, HTTPServer  # not "import http.server": def http() below would hide it

HERE = Path(__file__).resolve().parent
REPO = 'Dairo787/shorts-factory'
ROOT = Path(__file__).resolve().parent.parent
CH = json.loads((HERE / 'channels.json').read_text())['channels']
# yt-analytics.readonly: agents/metrics.py reads each video's numbers with the same token (one consent covers both)
YT_SCOPES = ('https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly '
             'https://www.googleapis.com/auth/yt-analytics.readonly')


def secret_name(kind, style):
    return f"{kind}_{style.upper().replace('-', '_')}"


def get_secret(name):
    v = os.environ.get(name) or json.loads(os.environ.get('SECRETS_JSON') or '{}').get(name)
    if not v: sys.exit(f'secret {name} is not set')
    return v.strip()


def gh_secret_set(name, value):
    """Store a secret without printing it (gh reads the value from stdin)."""
    env = dict(os.environ)
    if os.environ.get('GH_PAT'): env['GH_TOKEN'] = os.environ['GH_PAT']  # in Actions: GITHUB_TOKEN cannot write secrets
    gh = shutil.which('gh') or os.path.expanduser('~/.local/bin/gh')
    r = subprocess.run([gh, 'secret', 'set', name, '-R', REPO], input=value, text=True, capture_output=True, env=env)
    if r.returncode: sys.exit(f'could not store {name}: {r.stderr.strip()[-300:]}')


def redact(url):
    return re.sub(r'/(bot[^/]+|\d{6,})(?=/|$)', '/***', url.split('?')[0])


def http(method, url, data=None, headers=None, form=None):
    if form is not None: data = urllib.parse.urlencode(form).encode(); headers = {**(headers or {}), 'Content-Type': 'application/x-www-form-urlencoded'}
    req = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            body = r.read(); return r.status, dict(r.headers), (json.loads(body) if body.strip() else {})
    except urllib.error.HTTPError as e:
        raise SystemExit(f'{method} {redact(url)} -> HTTP {e.code}: {e.read().decode(errors="replace")[:500]}')


def channel(style, public=True):
    c = CH.get(style)
    if not c: sys.exit(f'unknown style {style}')
    if not c.get('auto_publish'): sys.exit(f'{style}: automatic posting is off for this style (owner rule)')
    if public and not c.get('live'): sys.exit(f'{style}: not live yet; only private YouTube tests until the owner approves the first video')
    return c


def read_text(path):
    """-> (title, caption). Caption writer file: one line 'message #tag #tag'; else line 1 title, rest caption.
    A line 1 that ends like a sentence is the hook, not a title, so it stays in the caption too."""
    lines = [l.strip() for l in Path(path).read_text().splitlines() if l.strip()]
    if not lines: sys.exit(f'{path} is empty')
    if len(lines) == 1:
        msg = re.sub(r'(\s#\w+)+\s*$', '', lines[0]).strip()
        return msg, lines[0]
    hook = lines[0].endswith(('.', '!', '?'))
    return lines[0], '\n'.join(lines if hook else lines[1:])


def social(caption, extra=()):
    """TikTok/Instagram/by-hand caption: the message and up to 5 hashtags (both apps' limit), without the sources.
    extra: the channel's own hashtags, filling the places the caption leaves free."""
    head = re.split(r'(?im)^sources?\b', caption)[0]
    tag = r'#[^\W\d]\w*'
    found = [*re.findall(tag, head), *extra]
    tags = list({t.lower(): t for t in found if t.lower() != '#shorts'}.values())[:5]
    msg = '\n'.join(m for m in (re.sub(tag, '', l).strip() for l in head.splitlines()) if m)
    tail = ' '.join(tags)
    return f'{msg[:2199 - len(tail)].strip()} {tail}'.strip()


def with_tags(caption, tags):
    """A caption without hashtags gets the channel's own."""
    return caption if not tags or re.search(r'#[^\W\d]\w*', caption) else f'{caption}\n\n{" ".join(tags)}'


def yt_title(t):
    t = re.sub(r'[<>]', '', t).strip()
    return t if len(t) <= 100 else t[:99].rsplit(' ', 1)[0] + '…'


# ---------- YouTube ----------
def known(style):
    """Connecting is not posting: every style may be connected; channel() still gates every post."""
    if style not in CH: sys.exit(f'unknown style {style}')


def wrong_slot(style, names):
    """-> the other configured channel that was signed in, or None. Names we don't know are accepted."""
    got = {norm(n) for n in names}
    return next((c['name'] for k, c in CH.items() if k != style and norm(c['name']) in got), None)


def yt_connect(style, client_file):
    known(style)
    f = Path(client_file).expanduser()
    if not f.exists():  # Google names the download client_secret_<id>.json: take the newest one in Downloads
        found = sorted(Path('~/Downloads').expanduser().glob('client_secret*.json'), key=lambda x: x.stat().st_mtime)
        if not found: sys.exit(f'{f} not found: download the Desktop client JSON from Google Cloud first')
        f = found[-1]
    c = json.loads(f.read_text())
    c = c.get('installed') or c.get('web') or c
    cid, csec = c['client_id'], c['client_secret']
    state, got = secrets.token_urlsafe(16), {}

    class H(BaseHTTPRequestHandler):
        def do_GET(self):
            q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
            if q.get('state', [''])[0] == state: got.update({k: v[0] for k, v in q.items()})
            self.send_response(200); self.send_header('Content-Type', 'text/html'); self.end_headers()
            self.wfile.write(b'<h2>Done. You can close this tab and go back to the Terminal.</h2>')
        def log_message(self, *a): pass

    srv = HTTPServer(('127.0.0.1', 0), H)
    redirect = f'http://127.0.0.1:{srv.server_port}'
    url = 'https://accounts.google.com/o/oauth2/v2/auth?' + urllib.parse.urlencode(dict(
        client_id=cid, redirect_uri=redirect, response_type='code', scope=YT_SCOPES, access_type='offline',
        prompt='consent select_account', state=state))
    print(f'Opening Google sign-in for {style}. Pick the {CH[style]["name"]} YouTube channel.\n{url}\n')
    webbrowser.open(url)
    while 'code' not in got and 'error' not in got: srv.handle_request()
    if 'error' in got: sys.exit(f'Google said: {got["error"]}')
    _, _, tok = http('POST', 'https://oauth2.googleapis.com/token', form=dict(
        code=got['code'], client_id=cid, client_secret=csec, redirect_uri=redirect, grant_type='authorization_code'))
    if 'refresh_token' not in tok: sys.exit('no refresh token returned; remove the app at myaccount.google.com/permissions and retry')
    _, _, me = http('GET', 'https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true',
                    headers={'Authorization': 'Bearer ' + tok['access_token']})
    names = [i['snippet']['title'] for i in me.get('items', [])]
    other = wrong_slot(style, names)  # signed in as another channel: store nothing
    if other: sys.exit(f'NOT saved: you signed in as {other}, but the command says {style} ({CH[style]["name"]}). Run it again.')
    gh_secret_set('YT_CLIENT_ID', cid); gh_secret_set('YT_CLIENT_SECRET', csec)
    gh_secret_set(secret_name('YT_TOKEN', style), tok['refresh_token'])
    print(f'Connected {style} to YouTube channel: {", ".join(names) or "(none found!)"}. Stored as {secret_name("YT_TOKEN", style)}.')


def yt_access(style):
    _, _, t = http('POST', 'https://oauth2.googleapis.com/token', form=dict(
        client_id=get_secret('YT_CLIENT_ID'), client_secret=get_secret('YT_CLIENT_SECRET'),
        refresh_token=get_secret(secret_name('YT_TOKEN', style)), grant_type='refresh_token'))
    return t['access_token']


SLOT_ZONE, SLOT_HOURS = ZoneInfo('America/New_York'), (8, 12, 18)  # 3 a day (owner 2026-12-24): 14:00, 18:00, 00:00 Copenhagen


def yt_uploads(auth):
    """The channel's last 50 uploads as (title, when it is or will be public); private without a date is left out."""
    api = 'https://www.googleapis.com/youtube/v3/'
    _, _, ch = http('GET', api + 'channels?part=contentDetails&mine=true', headers=auth)
    pl = ch['items'][0]['contentDetails']['relatedPlaylists']['uploads']
    try: _, _, items = http('GET', api + f'playlistItems?part=contentDetails&maxResults=50&playlistId={pl}', headers=auth)
    except SystemExit as e:
        if 'HTTP 404' in str(e): return []  # a channel with no uploads yet has no playlist
        raise
    ids = ','.join(i['contentDetails']['videoId'] for i in items.get('items', []))
    if not ids: return []
    _, _, vs = http('GET', api + f'videos?part=snippet,status&id={ids}', headers=auth)
    out = []
    for v in vs.get('items', []):
        st = v['status']
        when = st.get('publishAt') or (v['snippet']['publishedAt'] if st['privacyStatus'] == 'public' else None)
        if when: out.append((v['snippet']['title'], datetime.fromisoformat(when.replace('Z', '+00:00'))))
    return out


def already_posted(style, slug, log=None):
    """The public YouTube post of this video in publish/log.jsonl, also when its title there differs (owner's own posts)."""
    p = log or ROOT / 'publish' / 'log.jsonl'
    rows = [json.loads(l) for l in p.read_text().splitlines() if l.strip()] if p.exists() else []
    return next((r for r in rows if (r['platform'], r['style'], r.get('slug'), r.get('privacy')) == ('youtube', style, slug, 'public')), None)


def list_uploads(style):
    """The channel's name, then its public and scheduled videos, newest first."""
    auth = {'Authorization': 'Bearer ' + yt_access(style)}
    _, _, me = http('GET', 'https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true', headers=auth)
    print('channel:', ', '.join(i['snippet']['title'] for i in me.get('items', [])) or '(none)')
    for t, w in sorted(yt_uploads(auth), key=lambda u: u[1], reverse=True):
        print(f'{w:%Y-%m-%d %H:%M}Z {"scheduled" if w > datetime.now(timezone.utc) else "public   "} {t}')


def slots_for(style):
    return CH.get(style, {}).get('slot_hours', SLOT_HOURS)


def next_slot(taken, now, hours=SLOT_HOURS):
    """The first daily slot, at least 15 minutes ahead, with no video within 90 minutes of it (3 per channel per day; channels.json slot_hours overrides)."""
    d = now.astimezone(SLOT_ZONE).date()
    while True:
        for hour in hours:
            slot = datetime(d.year, d.month, d.day, hour, tzinfo=SLOT_ZONE)
            if slot > now + timedelta(minutes=15) and all(abs(slot - t) > timedelta(minutes=90) for t in taken):
                return slot.astimezone(timezone.utc)
        d += timedelta(days=1)


def youtube(style, video, text, privacy='public', at=None):
    c = channel(style, public=privacy != 'private'); title, caption = read_text(text)
    body = dict(snippet=dict(title=yt_title(title), description=with_tags(caption, c.get('hashtags', ()))[:5000], categoryId=str(c.get('youtube_category', 27))),
                status=dict(privacyStatus=privacy, selfDeclaredMadeForKids=False, containsSyntheticMedia=False))
    size, auth = os.path.getsize(video), {'Authorization': 'Bearer ' + yt_access(style)}
    when = None
    if privacy == 'public':  # scheduled, not instant: YouTube itself makes it public at the slot
        if done := already_posted(style, Path(video).stem):
            print(f'::warning::{style}: {Path(video).stem} is already on YouTube ({done["id"]}): not uploaded again', file=sys.stderr); return None
        ups = yt_uploads(auth)
        if body['snippet']['title'] in {t for t, _ in ups}:
            print(f'::warning::{style}: a public or scheduled video already has this title: not uploaded again', file=sys.stderr); return None
        when = (datetime.fromisoformat(at.replace('Z', '+00:00')) if at else next_slot([w for _, w in ups], datetime.now(timezone.utc), slots_for(style))).strftime('%Y-%m-%dT%H:%M:%SZ')
        body['status'].update(privacyStatus='private', publishAt=when)
    _, h, _ = http('POST', 'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
                   data=json.dumps(body).encode(), headers={**auth, 'Content-Type': 'application/json; charset=UTF-8',
                                                            'X-Upload-Content-Type': 'video/mp4', 'X-Upload-Content-Length': str(size)})
    loc = h.get('Location') or h.get('location')
    _, _, v = http('PUT', loc, data=Path(video).read_bytes(), headers={**auth, 'Content-Type': 'video/mp4'})
    out = dict(platform='youtube', style=style, id=v['id'], url=f'https://youtube.com/shorts/{v["id"]}', privacy=privacy, title=body['snippet']['title'])
    if when: out['publish_at'] = when
    print(json.dumps(out)); return out


# ---------- Instagram ----------
IG = 'https://graph.instagram.com'


def ig_connect(style):
    known(style)
    tok = getpass.getpass(f'Paste the Instagram token for {CH[style]["name"]} (it will not be shown): ').strip()
    _, _, me = http('GET', f'{IG}/me?' + urllib.parse.urlencode(dict(fields='user_id,username,account_type', access_token=tok)))
    gh_secret_set(secret_name('IG_TOKEN', style), tok)
    print(f'Connected {style} to Instagram @{me.get("username")} ({me.get("account_type")}). Stored as {secret_name("IG_TOKEN", style)}.')


def instagram(style, video_url, text):
    channel(style); _, caption = read_text(text); name = secret_name('IG_TOKEN', style)
    if not (os.environ.get(name) or json.loads(os.environ.get('SECRETS_JSON') or '{}').get(name)):
        print(f'::warning::{style}: Instagram is not connected yet: nothing posted there', file=sys.stderr); return None
    tok = get_secret(name)
    _, _, me = http('GET', f'{IG}/me?' + urllib.parse.urlencode(dict(fields='user_id,username', access_token=tok)))
    form = dict(media_type='REELS', video_url=video_url, caption=social(caption), share_to_feed='true', access_token=tok)
    if CH[style].get('ai_label', True): form['is_ai_generated'] = 'true'
    try:
        _, _, ct = http('POST', f'{IG}/{me["user_id"]}/media', form=form)
    except SystemExit as e:
        if 'is_ai_generated' not in str(e): raise
        form.pop('is_ai_generated'); print('note: is_ai_generated not accepted; posted without it', file=sys.stderr)
        _, _, ct = http('POST', f'{IG}/{me["user_id"]}/media', form=form)
    for _ in range(20):  # Meta: poll about once a minute, up to 5 minutes
        time.sleep(30)
        _, _, st = http('GET', f'{IG}/{ct["id"]}?' + urllib.parse.urlencode(dict(fields='status_code,status', access_token=tok)))
        if st.get('status_code') == 'FINISHED': break
        if st.get('status_code') in ('ERROR', 'EXPIRED'): sys.exit(f'Instagram could not process the video: {st}')
    else:
        sys.exit('Instagram did not finish processing in 10 minutes')
    _, _, p = http('POST', f'{IG}/{me["user_id"]}/media_publish', form=dict(creation_id=ct['id'], access_token=tok))
    _, _, m = http('GET', f'{IG}/{p["id"]}?' + urllib.parse.urlencode(dict(fields='permalink', access_token=tok)))
    out = dict(platform='instagram', style=style, id=p['id'], url=m.get('permalink'))
    print(json.dumps(out)); return out


# ---------- TikTok, through Zernio (TikTok's own API allows only private posts for unaudited apps) ----------
ZN = 'https://zernio.com/api/v1'


def zn_auth():
    return {'Authorization': 'Bearer ' + get_secret('ZERNIO_API_KEY')}


def norm(s):
    return re.sub(r'[^a-z0-9]', '', str(s or '').lower())


def tiktok_accounts():
    """Stores each Zernio channel's account id as secret TIKTOK_ACCOUNT_<STYLE>. Run logs are public: no names, no ids."""
    _, _, r = http('GET', f'{ZN}/accounts', headers=zn_auth())
    accts = [a for a in r.get('accounts', []) if a.get('platform') == 'tiktok']
    print(f'{len(accts)} TikTok account(s) in Zernio')
    for style, c in CH.items():
        if c.get('tiktok_via') != 'zernio': continue
        hit = [a for a in accts if any(norm(c['name']) in norm(a.get(k)) for k in ('username', 'displayName', 'name'))]
        if len(hit) == 1:
            gh_secret_set(secret_name('TIKTOK_ACCOUNT', style), hit[0].get('_id') or hit[0].get('accountId') or hit[0]['id'])
        print(f'{style}: ' + ('connected' if len(hit) == 1 else f'{len(hit)} matches: the TikTok name must contain "{c["name"]}"'))


def tiktok(style, video, text, at=None):
    known(style)
    name = secret_name('TIKTOK_ACCOUNT', style)
    acct = os.environ.get(name) or json.loads(os.environ.get('SECRETS_JSON') or '{}').get(name)
    if CH[style].get('send_to_phone') and not (acct and CH[style].get('tiktok_via') == 'zernio'):
        return telegram(style, video, text)  # posted by hand until its Zernio account id is stored
    if CH[style].get('tiktok_via') != 'zernio':
        print(f'{style}: TikTok is not set up: nothing posted there', file=sys.stderr); return None
    c = channel(style); _, caption = read_text(text)
    if not acct:
        print(f'::warning::{style}: TikTok is not connected yet: nothing posted there', file=sys.stderr); return None
    size = os.path.getsize(video)
    _, _, ps = http('POST', f'{ZN}/media/presign', data=json.dumps(dict(filename=Path(video).name, contentType='video/mp4', size=size)).encode(),
                    headers={**zn_auth(), 'Content-Type': 'application/json'})
    http('PUT', ps['uploadUrl'], data=Path(video).read_bytes(), headers={'Content-Type': 'video/mp4'})  # no auth header (presigned)
    body = dict(content=social(caption, c.get('hashtags', ())), mediaItems=[dict(type='video', url=ps['publicUrl'])],
                platforms=[dict(platform='tiktok', accountId=acct)],
                **(dict(scheduledFor=at) if at else dict(publishNow=True)),  # at: UTC like 2026-12-29T13:00:00Z
                tiktokSettings=dict(privacy_level='PUBLIC_TO_EVERYONE', allow_comment=True, allow_duet=True, allow_stitch=True,
                                    content_preview_confirmed=True, express_consent_given=True,
                                    video_made_with_ai=bool(c.get('ai_label', True))))
    _, _, r = http('POST', f'{ZN}/posts', data=json.dumps(body).encode(),
                   headers={**zn_auth(), 'Content-Type': 'application/json', 'Idempotency-Key': f'{style}-{Path(video).stem}'})
    post = r.get('post', r); pl = (post.get('platforms') or [{}])[0]
    if post.get('status') in ('failed', 'partial') or pl.get('status') == 'failed':
        sys.exit(f'TikTok post failed: {pl.get("errorMessage") or post.get("status")}')
    out = dict(platform='tiktok', style=style, id=post.get('_id'), status=pl.get('status') or post.get('status'), url=pl.get('platformPostUrl'))
    if at: out['publish_at'] = at
    print(json.dumps(out)); return out


# ---------- Telegram: the send_to_phone channels, posted by hand (free Bot API, no Mac needed) ----------
TG_LIMIT = 49 * 1024 * 1024  # bots upload at most 50 MB (core.telegram.org/bots/faq)


def tg_paused():
    """Owner 2026-12-26: nothing goes to Telegram while channels.json has "telegram_paused": true."""
    paused = json.loads((ROOT / 'agents' / 'channels.json').read_text()).get('telegram_paused')
    if paused: print('::notice::Telegram is paused (agents/channels.json): nothing sent', file=sys.stderr)
    return paused


def tg(method, fields=None, files=None):
    if tg_paused(): return {}
    url = f'https://api.telegram.org/bot{get_secret("TELEGRAM_BOT_TOKEN")}/{method}'
    if not files:
        _, _, r = http('POST', url, data=json.dumps(fields or {}).encode(), headers={'Content-Type': 'application/json'})  # http() redacts the token
    else:  # multipart/form-data by hand (standard library only)
        b = secrets.token_hex(16); parts = []
        for k, v in (fields or {}).items():
            parts.append(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode())
        for k, path in files.items():
            parts.append(f'--{b}\r\nContent-Disposition: form-data; name="{k}"; filename="{Path(path).name}"\r\n'
                         f'Content-Type: video/mp4\r\n\r\n'.encode() + Path(path).read_bytes() + b'\r\n')
        parts.append(f'--{b}--\r\n'.encode())
        try: _, _, r = http('POST', url, data=b''.join(parts), headers={'Content-Type': f'multipart/form-data; boundary={b}'})
        except SystemExit as e: raise SystemExit(str(e).replace(get_secret('TELEGRAM_BOT_TOKEN'), '***'))
    if not r.get('ok'): sys.exit(f'Telegram {method}: {r.get("description")}')
    return r['result']


def tg_small(video):
    """A copy under the bot limit (TikTok re-encodes anyway); the original is used when it already fits."""
    if os.path.getsize(video) <= TG_LIMIT: return video
    from metrics import length
    out = str(Path(video).with_suffix('.tg.mp4')); kbps = max(300, int(TG_LIMIT * 8 * 0.9 / length(video) / 1000) - 128)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', video, '-c:v', 'libx264', '-b:v', f'{kbps}k', '-maxrate', f'{kbps}k',
                    '-bufsize', f'{2 * kbps}k', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', out], check=True)
    return out


def telegram(style, video, text):
    known(style); title, caption = read_text(text); name = CH[style]['name']
    if tg_paused(): return None
    if not (os.environ.get('TELEGRAM_BOT_TOKEN') or json.loads(os.environ.get('SECRETS_JSON') or '{}').get('TELEGRAM_BOT_TOKEN')):
        print('::warning::Telegram is not connected yet (PUBLISHING.md D2): nothing sent', file=sys.stderr); return None
    v = tg_small(video); chat = get_secret('TELEGRAM_CHAT_ID')
    tg('sendVideo', {'chat_id': chat, 'caption': f'{name} \u00b7 {title}'[:1024], 'supports_streaming': 'true'}, {'video': v})
    esc = social(caption, CH[style].get('hashtags', ())).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    m = tg('sendMessage', {'chat_id': chat, 'parse_mode': 'HTML',
                           'text': f'Caption for <b>{name}</b> (tap to copy):\n\n<code>{esc}</code>'})
    out = dict(platform='telegram', style=style, id=m.get('message_id'), note='sent to the owner to post by hand')
    print(json.dumps(out)); return out


def telegram_connect():
    """Run right after the owner sends /start to the bot: stores that chat id as TELEGRAM_CHAT_ID (never printed)."""
    ups = tg('getUpdates', {'allowed_updates': ['message']})
    msgs = [u['message'] for u in ups if u.get('message', {}).get('text', '').startswith('/start') and u['message']['chat']['type'] == 'private']
    if not msgs: sys.exit('no /start message found: open the bot in Telegram, press Start (or send /start), then run this again')
    if len({x['chat']['id'] for x in msgs}) > 1: sys.exit('more than one chat sent /start to this bot: not choosing one')
    m = msgs[-1]; gh_secret_set('TELEGRAM_CHAT_ID', str(m['chat']['id']))
    print('Connected the Telegram chat. Stored as TELEGRAM_CHAT_ID.')
    tg('sendMessage', {'chat_id': m['chat']['id'], 'text': 'Connected. Videos to post by hand will arrive here, each with its caption.'})


def ig_refresh():
    n = 0
    for style, c in CH.items():
        name = secret_name('IG_TOKEN', style)
        tok = os.environ.get(name) or json.loads(os.environ.get('SECRETS_JSON') or '{}').get(name)
        if not c.get('auto_publish') or not tok: continue
        _, _, r = http('GET', f'{IG}/refresh_access_token?' + urllib.parse.urlencode(dict(grant_type='ig_refresh_token', access_token=tok)))
        gh_secret_set(name, r['access_token']); n += 1
        print(f'{style}: Instagram token renewed, valid {r.get("expires_in", 0) // 86400} days')
    print(f'{n} token(s) renewed')


def selftest():
    assert redact('https://api.telegram.org/bot1:abc/sendMessage?x=1') == 'https://api.telegram.org/***/sendMessage'
    assert redact('https://graph.instagram.com/17841400000/media') == 'https://graph.instagram.com/***/media'
    assert wrong_slot('stick-figure', ['Explainer Atlas.']) == 'Explainer Atlas' and wrong_slot('kurzgesagt', ['Explainer Atlas']) is None
    wf = {f.name: f.read_text() for f in (HERE.parent / '.github' / 'workflows').glob('*.yml')}
    assert not [n for n, t in wf.items() if 'toJSON(secrets)' in t], 'pass secrets one by one (GitHub blocks the run)'
    assert all(secret_name(k, s) in wf['publish.yml'] and secret_name(k, s) in wf['metrics.yml'] for k in ('YT_TOKEN', 'IG_TOKEN') for s in CH)
    assert all(CH[s].get('send_to_phone') and CH[s]['auto_publish'] for s in ('dan-koe', 'minimalistic-graphics'))
    noon = lambda d, h=17: datetime(2026, 12, d, h, tzinfo=timezone.utc)
    assert len(slots_for('dan-koe')) == 4 and slots_for('minimalistic-graphics') == [12] and slots_for('no-such-style') == SLOT_HOURS
    assert slots_for('low-poly') == [8, 14]   # Poly Jitter: 2 a day (owner 2026-12-28)
    assert next_slot([], noon(22, 9)) == noon(22, 13) and next_slot([], noon(22, 13)) == noon(22)
    assert next_slot([noon(22, 13), noon(22)], noon(22, 9)) == noon(22, 23)
    assert next_slot([noon(22, 13), noon(22), noon(22, 23)], noon(22, 9)) == noon(23, 13)
    assert norm('Glow of Wealth!') == 'glowofwealth'
    assert secret_name('YT_TOKEN', 'roblox-in-this-town') == 'YT_TOKEN_ROBLOX_IN_THIS_TOWN'
    import tempfile
    with tempfile.NamedTemporaryFile('w', suffix='.txt', delete=False) as f: f.write('One pig, one island. #History #PigWar #Shorts\n')
    assert read_text(f.name) == ('One pig, one island.', 'One pig, one island. #History #PigWar #Shorts')
    Path(f.name).write_text('The Title\nA caption.\n\nSources: x\n')
    assert read_text(f.name) == ('The Title', 'A caption.\nSources: x')
    Path(f.name).write_text('A hook.\n\nExample only.\n')
    assert read_text(f.name) == ('A hook.', 'A hook.\nExample only.')
    assert len(yt_title('word ' * 40)) <= 100
    assert social('A #1 fact. #a #b #c #d #e #f #Shorts\nNote.\nSources:\n#x http://y') == 'A #1 fact.\nNote. #a #b #c #d #e'
    assert len(social('word ' * 900 + '#a')) <= 2200
    assert social('Hi. #Money', ('#money', '#goals')) == 'Hi. #money #goals'
    assert all(CH[s].get('hashtags') for s, c in CH.items() if c.get('send_to_phone'))
    assert tiktok('low-poly', 'no.mp4', 'no.txt') is None  # only send_to_phone channels reach Telegram
    assert sorted(s for s, c in CH.items() if c.get('tiktok_via') == 'zernio') == ['dan-koe', 'minimalistic-graphics']
    assert tg_paused() in (True, False, None)
    assert already_posted('dan-koe', 'the-ladder')['id'] == '-ZDqWCDhcT4' and not already_posted('dan-koe', 'no-such-video')
    for st, c in CH.items():
        if c.get('live'): continue
        try: channel(st); raise AssertionError(f'{st} must be refused')
        except SystemExit: pass
    assert with_tags('Hi.', ('#a', '#b')) == 'Hi.\n\n#a #b' and with_tags('Hi. #x', ('#a',)) == 'Hi. #x'
    print('selftest ok')


if __name__ == '__main__':
    a = sys.argv[1:]
    opt = lambda k, d=None: a[a.index(k) + 1] if k in a else d
    cmd = a[0] if a else ''
    if cmd == 'yt-connect': yt_connect(a[1], opt('--client', '~/Downloads/client_secret.json'))
    elif cmd == 'ig-connect': ig_connect(a[1])
    elif cmd == 'youtube': youtube(a[1], a[2], a[3], opt('--privacy', 'public'), opt('--at') or None)
    elif cmd == 'uploads': list_uploads(a[1])
    elif cmd == 'instagram': instagram(a[1], a[2], a[3])
    elif cmd == 'tiktok': tiktok(a[1], a[2], a[3], opt('--at') or None)
    elif cmd == 'tiktok-accounts': tiktok_accounts()
    elif cmd == 'telegram': telegram(a[1], a[2], a[3])
    elif cmd == 'telegram-connect': telegram_connect()
    elif cmd == 'ig-refresh': ig_refresh()
    elif cmd == 'selftest': selftest()
    else: sys.exit(__doc__)
