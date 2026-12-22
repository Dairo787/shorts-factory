"""Caption writer: one post caption per finished video, for every channel except Glow of Wealth and WireFocus (the
owner writes those). Format (owner, 2026-12-19): line 1 the main message of the video, line 2 three to five relevant
hashtags. Written from the finished script and the video's topic, checked, saved next to the video as
<video>.caption.txt (a plain file the owner can edit before posting) and recorded in captions/history.jsonl.

    python3 agents/captions.py <style> --script SCRIPT.txt --video VIDEO.mp4 [--topic "..."] [--out FILE]
    python3 agents/captions.py selftest       # format checks, no API call
"""
from __future__ import annotations
import argparse, datetime, difflib, json, re, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import oai
from topic_intel import log as topic_log  # same activity file, so AI Town shows the caption step too

ROOT = Path(__file__).resolve().parents[1]
RULES = json.loads((ROOT / 'agents' / 'caption_rules.json').read_text())
HISTORY = ROOT / 'captions' / 'history.jsonl'
SCHEMA = {'type': 'object', 'additionalProperties': False, 'required': ['message', 'hashtags'],
          'properties': {'message': {'type': 'string'}, 'hashtags': {'type': 'array', 'items': {'type': 'string'}}}}


def history(style: str) -> list[str]:
    if not HISTORY.exists():
        return []
    return [r['message'] for r in map(json.loads, HISTORY.read_text().splitlines()) if r['channel'] == style]


def problems(style: str, c: dict, previous: list[str]) -> list[str]:
    ch, low = RULES['channels'][style], lambda tags: {t.lower() for t in tags}
    msg, tags, out = c['message'].strip(), c['hashtags'], []
    if not msg or '\n' in msg or len(msg) > RULES['message_max_chars']:
        out.append(f"the message must be one line of at most {RULES['message_max_chars']} characters")
    if '#' in msg:
        out.append('no hashtags inside the message')
    if not RULES['hashtags_min'] <= len(tags) <= RULES['hashtags_max']:
        out.append(f"use {RULES['hashtags_min']} to {RULES['hashtags_max']} hashtags, not {len(tags)}")
    if any(not re.fullmatch(r'#[A-Za-z0-9]+', t) for t in tags):
        out.append('each hashtag is # followed by letters and digits only')
    if len(low(tags)) != len(tags):
        out.append('a hashtag is repeated')
    bad = low(tags) & low(RULES['banned_everywhere'] + ch['banned'])
    if bad:
        out.append(f'banned hashtags: {" ".join(sorted(bad))}')
    missing = low(ch['required']) - low(tags)
    if missing:
        out.append(f'required hashtags missing: {" ".join(sorted(missing))}')
    twin = next((p for p in previous if difflib.SequenceMatcher(None, p.lower(), msg.lower()).ratio() > 0.8), None)
    if twin:
        out.append(f'too close to an earlier caption: "{twin}"')
    return out


def write(style: str, script: str, topic: str = '') -> dict:
    if style in RULES['owner_writes']:
        raise SystemExit(f'{style}: the owner writes these captions; none generated')
    ch, previous = RULES['channels'][style], history(style)
    system = (f"You write the post caption for one {ch['name']} video ({ch['style']} short on TikTok, YouTube Shorts and "
              f"Instagram). Caption identity: {ch['identity']} Line 1 is the main message: short, natural, memorable, it "
              "reinforces the central idea of the video the viewer just watched. Do not describe the whole video and do "
              "not give away the ending or the explanation: leave the answer for the video. Every statement must agree with the "
              "script; never add, twist or contradict a fact. If the script gives something as one account, a legend or disputed, the "
              "message must stay just as careful ('may have', 'one account says'), never state it as settled. The message is one line with no hashtags and no line breaks. "
              "Then 3 to 5 hashtags chosen for this video's actual "
              "subject and the channel's niche; no generic tags such as #fyp, #viral or #trending."
              + (f" Always include {' '.join(ch['required'])}." if ch['required'] else '')
              + (f" Never use {' '.join(ch['banned'])}." if ch['banned'] else ''))
    user = f"TOPIC: {topic or '(see script)'}\n\nFINISHED SCRIPT:\n{script}\n\nEARLIER CAPTIONS ON THIS CHANNEL (do not repeat):\n" + ('\n'.join(previous[-30:]) or '(none)')
    for attempt in range(3):
        c, rec = oai.ask(f'caption:{style}', system, user, SCHEMA, max_out=2000)
        c['message'] = c['message'].strip()
        bad = problems(style, c, previous)
        if not bad:
            return dict(c, usd=rec['usd'], model=rec['model'])
        topic_log('caption-retry', style, '; '.join(bad))
        user += '\n\nYOUR LAST CAPTION FAILED THESE CHECKS, FIX THEM: ' + '; '.join(bad)
    raise SystemExit(f'{style}: no caption passed the checks after 3 tries: {bad}')


def main() -> None:
    if sys.argv[1:] == ['selftest']:
        return selftest()
    ap = argparse.ArgumentParser()
    ap.add_argument('style'); ap.add_argument('--script', required=True); ap.add_argument('--video', required=True)
    ap.add_argument('--topic', default=''); ap.add_argument('--out')
    a = ap.parse_args()
    c = write(a.style, Path(a.script).read_text(), a.topic)
    out = Path(a.out or Path(a.video).with_suffix('.caption.txt'))
    out.write_text(f"{c['message']}\n{' '.join(c['hashtags'])}\n")
    HISTORY.parent.mkdir(exist_ok=True)
    with HISTORY.open('a') as f:
        f.write(json.dumps({'at': datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'), 'channel': a.style,
                            'video': str(a.video), 'topic': a.topic, 'message': c['message'], 'hashtags': c['hashtags'], 'model': c['model']}) + '\n')
    topic_log('caption', a.style, f'caption saved for {Path(a.video).name}: "{c["message"]}"', usd=c['usd'])
    print(out.read_text(), end='')


def selftest() -> None:
    ok = {'message': 'In this town, the mayor counts every lie you tell.', 'hashtags': ['#InThisTown', '#Roblox', '#RobloxStory']}
    assert problems('roblox-in-this-town', ok, []) == []
    assert any('required' in p for p in problems('roblox-in-this-town', dict(ok, hashtags=['#Roblox', '#a', '#b']), []))
    assert any('banned' in p for p in problems('roblox-in-this-town', dict(ok, hashtags=['#InThisTown', '#GamingStories', '#fyp']), []))
    assert any('3 to 5' in p for p in problems('stick-figure', {'message': 'x', 'hashtags': ['#history']}, []))
    assert any('earlier' in p for p in problems('stick-figure', {'message': 'Rome burned for six days.', 'hashtags': ['#a', '#b', '#c']}, ['Rome burned for six days!']))
    try:
        write('dan-koe', 'x'); raise AssertionError('dan-koe must be refused')
    except SystemExit:
        pass
    print('selftest ok')


if __name__ == '__main__':
    main()
