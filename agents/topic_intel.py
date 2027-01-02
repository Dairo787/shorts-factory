"""Topic Intelligence agent: one topic queue per channel, refilled from OpenAI when it runs low (owner, 2026-12-19).

Queue: topics/<style id>.json. Every topic keeps its status (unused, reserved, in_production, published, rejected),
its source (provider, model, batch, response id) and a history of every status change. Each step the agent takes is
one line in topics/activity.jsonl, which AI Town reads to show the agent at work. A topic in the queue is only a
candidate: it still has to pass the channel's research, script and creative checks before anything is made.
BloxTown refills are saved as 'pending' and cannot be reserved until the owner says yes (owner, 2027-01-02):
`set roblox-in-this-town <id> unused "owner approved"`, or `rejected`.

    python3 agents/topic_intel.py check                    # count each queue (no API call)
    python3 agents/topic_intel.py replenish [style ...]    # request 30 for every queue under 10 unused
    python3 agents/topic_intel.py replenish <style>:<n>    # request n for that queue now, however many are unused
    python3 agents/topic_intel.py reserve <style>          # take the oldest unused topic (prints it as JSON)
    python3 agents/topic_intel.py set <style> <topic id> <status> [note]
    python3 agents/topic_intel.py ask <style>[:n]          # ask OpenAI for n (default 1) and only PRINT the answer: nothing is saved to the queue
    python3 agents/topic_intel.py selftest                 # dedupe and queue logic, no API call
"""
from __future__ import annotations
import datetime, difflib, json, re, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import oai

ROOT = Path(__file__).resolve().parents[1]
TOPICS, BRIEFS = ROOT / 'topics', ROOT / 'topics' / 'briefs'
ACTIVITY = TOPICS / 'activity.jsonl'
CHANNELS = {'stick-figure': 'StickFolkFacts', 'kurzgesagt': 'Explainer Atlas', 'low-poly': 'Poly Jitter',
            'minecraft': 'Cubic Curious', 'zach-3d-films': 'Zany Experiments', 'motion-graphics': 'InfoMotion Daily',
            'roblox-in-this-town': 'BloxTown', 'dan-koe': 'Glow of Wealth', 'minimalistic-graphics': 'WireFocus'}
STATUSES = ('pending', 'unused', 'reserved', 'in_production', 'published', 'rejected')
BATCH, LOW = 30, 10
STOP = set('a an the of to in on for and or is are was be your you how why what when who it its this that with from at by as'.split())


def now() -> str:
    return datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds')


def log(action: str, channel: str | None, message: str, **data) -> None:
    TOPICS.mkdir(exist_ok=True)
    with ACTIVITY.open('a') as f:
        f.write(json.dumps({'at': now(), 'agent': 'topic-intelligence', 'action': action, 'channel': channel, 'message': message, **data}) + '\n')
    print(f'[{action}] {channel or "-"}: {message}', file=sys.stderr)  # stdout stays clean JSON for reserve/set


def load(style: str) -> dict:
    p = TOPICS / f'{style}.json'
    return json.loads(p.read_text()) if p.exists() else {'channel': style, 'name': CHANNELS[style], 'topics': []}


def save(q: dict) -> None:
    (TOPICS / f"{q['channel']}.json").write_text(json.dumps(q, indent=1, ensure_ascii=False) + '\n')


def counts(q: dict) -> dict:
    return {s: sum(t['status'] == s for t in q['topics']) for s in STATUSES}


def words(s: str) -> set:
    return {w for w in re.findall(r'[a-z0-9]+', s.lower()) if w not in STOP}


def similar(a: str, b: str) -> bool:
    """Same or substantially similar title: near-identical spelling, or most meaningful words shared."""
    wa, wb = words(a), words(b)
    jac = len(wa & wb) / max(1, len(wa | wb))
    return jac >= 0.6 or difflib.SequenceMatcher(None, ' '.join(sorted(wa)), ' '.join(sorted(wb))).ratio() >= 0.85


def made_titles(style: str) -> list[str]:
    """Titles listed under the brief's 'Already made' heading: they count as used even if they never were queued."""
    p = BRIEFS / f'{style}.md'
    if not p.exists():
        return []
    out, on = [], False
    for line in p.read_text().splitlines():
        if line.startswith('## '):
            on = line.lower().startswith(('## already made', '## dropped'))
        elif on and line.strip():
            out.append(re.sub(r'^\s*(?:[-*]|\d+[.)])\s+', '', line).strip())  # list markers only: '5 AM' keeps its 5
    # 'New Title (listed as: Old Title)' counts as both titles
    return [p.strip(' )') for t in out for p in t.split('(listed as:') if p.strip(' )')]


def review(q: dict, proposals: list[dict], style: str) -> tuple[list[dict], list[tuple[dict, str]]]:
    """Keep proposals unlike every queued topic (any status), every made title and each other."""
    known = [t['title'] for t in q['topics']] + made_titles(style)
    keep, drop = [], []
    for p in proposals:
        title = p['title'].strip()
        clash = next((k for k in known if similar(title, k)), None)
        if not title or len(title) > 90:
            drop.append((p, 'empty or over 90 characters'))
        elif re.search(r'[a-z][A-Z]', title):
            drop.append((p, 'garbled capitals'))
        elif clash:
            drop.append((p, f'too similar to "{clash}"'))
        else:
            keep.append(p); known.append(title)
    return keep, drop


SCHEMA = {'type': 'object', 'additionalProperties': False, 'required': ['topics'], 'properties': {'topics': {
    'type': 'array', 'items': {'type': 'object', 'additionalProperties': False,
                               'required': ['title', 'idea', 'hook', 'subarea'],
                               'properties': {'title': {'type': 'string'}, 'idea': {'type': 'string'},
                                              'hook': {'type': 'string'}, 'subarea': {'type': 'string'}}}}}}
SYSTEM = ('You are the topic researcher for one short-form video channel (YouTube Shorts, TikTok, Instagram Reels). '
          'You propose original topics that fit exactly this channel\'s identity, never generic ideas that could run on '
          'any channel. Never copy another creator\'s video ideas or titles. Only propose what can be made honestly: '
          'no invented facts, no claims you could not source. Follow the brief strictly.')


# BloxTown has its own generator prompt and a second editor call that rejects weak ideas (owner, 2026-12-24). Other
# channels are unchanged. The standard itself is in topics/briefs/roblox-in-this-town.md, which both calls read.
BLOXTOWN = 'roblox-in-this-town'
BT_MODEL = 'gpt-6.1-terra'  # invention and judging need more than the default mini model
BT_SYSTEM = ('You are a creative storyteller inventing ideas for BloxTown, short narrated Roblox stories about towns with one '
             'unusual rule. You start from a moment an ordinary viewer has lived (something annoying, embarrassing, unfair, '
             'tempting or secretly wished for), turn it into one clear town rule, and then play it forward: who abuses it, who '
             'suffers, how it gets out of hand and how it ends in a way nobody saw coming. You brainstorm widely, then offer only '
             'ideas that make a viewer think "imagine if I lived in a town like that, what would happen?". Never offer a weak idea '
             'to reach a number. Never copy another creator\'s ideas or titles. Follow the brief strictly.')
BT_EDITOR = ('You are the sceptical story editor of BloxTown. You did not write these ideas and most ideas are not good enough. '
             'Score each one from 1 to 5 (5 excellent, 4 good, 3 average, below 3 weak): interesting (would an ordinary viewer '
             'care?), clear (is the rule understood at once from its first sentence, with the sound off?), story (characters, '
             'conflict and several escalating situations, not one joke repeated), ending (a surprising and satisfying final '
             'payoff that the idea actually states and that follows from the rule), fresh (a different core idea from every '
             'existing topic and every other candidate). Set variation to true only when a viewer would feel they had already '
             'seen this video: the same mechanic leading to the same kind of story (lies make you shorter / fibs shrink you). '
             'Then name that topic in same_as. A shared theme or object, or the general shape "doing X has a consequence", which '
             'every idea here has, is not a variation. Otherwise variation is false and same_as is empty.')
SCORES = ('interesting', 'clear', 'story', 'ending', 'fresh')
PASS = 4  # every score must reach this
EDIT_SCHEMA = {'type': 'object', 'additionalProperties': False, 'required': ['verdicts'], 'properties': {'verdicts': {
    'type': 'array', 'items': {'type': 'object', 'additionalProperties': False, 'required': ['n', 'reason', 'variation', 'same_as', *SCORES],
                               'properties': {'n': {'type': 'integer'}, 'reason': {'type': 'string'}, 'same_as': {'type': 'string'},
                                              'variation': {'type': 'boolean'},
                                              **{s: {'type': 'integer'} for s in SCORES}}}}}}


def bloxtown_task(n: int) -> str:
    return (f'TASK: brainstorm widely, then return your {n} strongest ideas; return fewer if you have fewer strong ones. '
            'Cover many different everyday situations: no area (school, family, friends, money, popularity, phones and social '
            'media, rules and chores, embarrassment, crushes, everyday frustrations) in more than one idea in five, and about '
            'one idea in five a completely unusual concept. No two ideas with the same mechanic (for example "do X and your '
            'body changes" counts as one mechanic). For each: title (starts "In This Town, ", states the rule in plain words, '
            'under 70 characters), idea (three sentences: the everyday feeling it comes from; how it escalates between named '
            'characters; the surprising ending: a concrete event that turns the rule on someone, never a lesson or a cute '
            'wrap-up), hook (the first narrated sentence, starting "In this town, "), subarea (the area).')


def judge(proposals: list[dict], verdicts: list[dict], n: int) -> tuple[list[dict], list[tuple[dict, str]]]:
    """Best n proposals that pass every score and are no variation of anything; a proposal without a verdict is dropped."""
    by_n = {v['n']: v for v in verdicts}
    keep, drop = [], []
    for i, p in enumerate(proposals, 1):
        v = by_n.get(i)
        if not v:
            drop.append((p, 'no editor verdict'))
        elif v['variation'] or any(v[s] < PASS for s in SCORES):
            why = f"variation of {v['same_as']}" if v['variation'] else 'weak'
            drop.append((p, f"{why} ({', '.join(f'{s} {v[s]}' for s in SCORES)}): {v['reason']}"))
        else:
            keep.append((sum(v[s] for s in SCORES), p))
    return [p for _, p in sorted(keep, key=lambda x: -x[0])][:n], drop


def request(style: str, q: dict, n: int = BATCH) -> list[dict]:
    brief = (BRIEFS / f'{style}.md').read_text()
    history = [f"{t['title']} ({t['status']})" for t in q['topics']]
    user = (f"CHANNEL BRIEF\n{brief}\n\nTOPICS ALREADY IN THIS CHANNEL'S QUEUE (any status; do not repeat or rephrase "
            f"them):\n" + ('\n'.join(history) or '(none yet)') +
            f"\n\nTASK: propose {n} new, original topics for {CHANNELS[style]}. Spread them across the sub-areas and "
            "story shapes the brief allows, as evenly as the niche allows: no sub-area in more than 4 topics, no central "
            "object or metaphor (a jar, a clock, a door...) in more than 2 topics, and no two topics with the same core idea. "
            "For each: title (the working video title in Title Case, not capitals, under 70 characters), idea (two sentences: what the video shows and the payoff), hook (the "
            "first-second hook or opening image), subarea (which part of the niche it covers).")
    system, model = SYSTEM, oai.MODEL
    if style == BLOXTOWN:
        system, model = BT_SYSTEM, BT_MODEL
        user = user[:user.index('TASK:')] + bloxtown_task(min(2 * n, BATCH))
    out, rec = oai.ask(f'topics:{style}', system, user, SCHEMA, model=model, max_out=20000)  # 30 ideas plus reasoning
    log('request', style, f'received {len(out["topics"])} ideas from {rec["model"]}', tokens=rec['input_tokens'] + rec['output_tokens'], usd=rec['usd'], response_id=rec['response_id'])
    ideas = [dict(p, _source={'provider': 'openai', 'model': rec['model'], 'response_id': rec['response_id']}) for p in out['topics']]
    if style != BLOXTOWN:
        return ideas
    known = [t['title'] for t in q['topics']] + made_titles(style)
    listing = '\n'.join(f"{i}. {p['title']} | {p['idea']}" for i, p in enumerate(ideas, 1))
    edit, erec = oai.ask(f'topics-edit:{style}', BT_EDITOR,
                         f"CHANNEL BRIEF\n{brief}\n\nEXISTING TOPICS\n" + '\n'.join(known) + f'\n\nCANDIDATES\n{listing}', EDIT_SCHEMA, model=BT_MODEL)
    keep, drop = judge(ideas, edit['verdicts'], n)
    log('review', style, f'editor kept {len(keep)} of {len(ideas)} ideas', usd=erec['usd'], response_id=erec['response_id'],
        rejected=[{'title': p['title'], 'why': why} for p, why in drop])
    return keep


def add(q: dict, keep: list[dict], batch: str, status: str = 'unused') -> None:
    style, n = q['channel'], len(q['topics'])
    for i, p in enumerate(keep, 1):
        q['topics'].append({'id': f'{style}-{n + i:04d}', 'title': p['title'].strip(), 'idea': p['idea'], 'hook': p['hook'],
                            'subarea': p['subarea'], 'status': status, 'created': now(),
                            'source': dict(p.get('_source', {}), batch=batch),
                            'history': [{'at': now(), 'status': status, 'note': f'added from batch {batch}'}]})


def replenish(styles: list[str]) -> None:
    for arg in styles or CHANNELS:
        style, _, n = arg.partition(':')  # 'style:20' = ask for 20 now (owner-approved top-up), even if not low
        q = load(style); c = counts(q)
        log('check', style, f"{c['unused']} unused, {c['reserved']} reserved, {c['in_production']} in production, {c['published']} published", counts=c)
        if c['unused'] + c['pending'] >= LOW and not n:  # ideas waiting for the owner count too
            continue
        n = int(n or BATCH)
        log('replenish', style, f"requesting {n} topics" + ('' if c['unused'] >= LOW else f" (reserve low: {c['unused']} < {LOW})"))
        try:
            proposals = request(style, q, n)
        except oai.BudgetExceeded as e:
            log('error', style, str(e)); return
        keep, drop = review(q, proposals, style)
        log('review', style, f'kept {len(keep)}, rejected {len(drop)} as duplicates or unusable',
            rejected=[{'title': p['title'], 'why': why} for p, why in drop])
        batch = f"b-{datetime.datetime.now(datetime.timezone.utc):%Y%m%d-%H%M%S}"
        add(q, keep, batch, 'pending' if style == BLOXTOWN else 'unused'); save(q)
        log('save', style, f"saved {len(keep)} topics; {counts(q)['unused']} unused, {counts(q)['pending']} waiting for the owner", batch=batch)


def ask(arg: str) -> None:
    """Owner's look-only request (2026-12-21): show exactly what OpenAI returns; the queue is never written."""
    style, _, n = arg.partition(':'); q = load(style)
    log('ask', style, f"asking for {n or 1} topic(s) to show the owner only; the queue is not changed")
    proposals = request(style, q, int(n or 1))
    _, drop = review(q, proposals, style)
    print(json.dumps({'returned_by_openai': [{k: v for k, v in p.items() if k != '_source'} for p in proposals],
                      'source': proposals[0]['_source'] if proposals else None,
                      'duplicate_check': [{'title': p['title'], 'why': why} for p, why in drop]}, indent=1, ensure_ascii=False))


def set_status(style: str, tid: str, status: str, note: str = '') -> dict:
    assert status in STATUSES, f'status must be one of {STATUSES}'
    q = load(style); t = next(t for t in q['topics'] if t['id'] == tid)
    if t['status'] == 'published' and status != 'published':
        raise SystemExit(f'{tid} is published: it can never go back into the queue')
    t['status'] = status; t['history'].append({'at': now(), 'status': status, 'note': note})
    save(q); log('status', style, f'{tid} "{t["title"]}" -> {status}', topic=tid)
    return t


def reserve(style: str) -> dict:
    q = load(style)
    t = next((t for t in q['topics'] if t['status'] == 'unused'), None)
    if t is None:
        raise SystemExit(f'no unused topic for {style}: run replenish')
    return set_status(style, t['id'], 'reserved', 'taken for production')


def selftest() -> None:
    assert similar('Why Your Raise Disappears', 'Why your raise disappears!')
    assert not similar('The Umbrella', 'Priced in Hours')
    q = {'channel': 'dan-koe', 'topics': [{'title': 'Two Snowballs', 'status': 'published'}]}
    keep, drop = review(q, [{'title': 'Two snowballs'}, {'title': 'The Leaky Bucket'}, {'title': 'The leaky bucket!'}], 'none')
    assert [p['title'] for p in keep] == ['The Leaky Bucket'] and len(drop) == 2, (keep, drop)
    assert review({'topics': []}, [{'title': 'Why A SneezE Comes Out'}], 'none')[1][0][1] == 'garbled capitals'
    good = dict({s: 4 for s in SCORES}, variation=False, same_as='', reason='')
    keep, drop = judge([{'title': t} for t in 'abcde'],
                       [dict(good, n=1), dict(good, n=2, ending=3), dict(good, n=3, variation=True, same_as='x'), dict(good, n=4, fresh=5)], 5)
    assert [p['title'] for p in keep] == ['d', 'a'] and [p['title'] for p, _ in drop] == ['b', 'c', 'e'], (keep, drop)
    q = {'channel': BLOXTOWN, 'topics': []}
    add(q, [{'title': 'x', 'idea': '', 'hook': '', 'subarea': ''}], 'b', 'pending')
    assert counts(q)['pending'] == 1 and not any(t['status'] == 'unused' for t in q['topics']), q
    print('selftest ok')


if __name__ == '__main__':
    cmd, *args = sys.argv[1:] or ['check']
    if cmd == 'check':
        for s in CHANNELS:
            log('check', s, json.dumps(counts(load(s))))
    elif cmd == 'replenish':
        replenish(args)
    elif cmd == 'ask':
        ask(args[0])
    elif cmd == 'reserve':
        print(json.dumps(reserve(args[0]), indent=1))
    elif cmd == 'set':
        print(json.dumps(set_status(*args[:3], ' '.join(args[3:])), indent=1))
    elif cmd == 'selftest':
        selftest()
    else:
        raise SystemExit(__doc__)
