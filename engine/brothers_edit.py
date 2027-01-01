"""Words of TWO BROTHERS and the storyboard frames. f = frame inside the shot. Every sound is a recording."""
import ast, json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); RAW = dict(ast.literal_eval(re.search(r'^LEN = (\[.*\])', open(f'{D}/brothers.py').read(), re.M)[1]))
SPLIT = {'s02': ('s02t', 's02b'), 's07': ('s07t', 's07b')}
LEN = [(s, RAW[SPLIT.get(s, (s,))[0]]) for s in ('s01', 's01c', 's01v', 's02', 's03', 's04', 's05', 's06', 's07', 's08', 's09', 's10', 's11', 's11b', 's11c', 's12')]; n = dict(LEN)
TAG = lambda who, text, b=75: dict(kind='tag', who=who, text=text, at=(1, b)); TAGS = [TAG('max', 'MAX'), TAG('ben', 'BEN')]
YEAR = lambda s, v: dict(kind='count', label='YEAR ', **{'from': v}, at=(1, n[s]))
TEXT = {'s01c': [TAG('max', 'MAX')], 's01v': [TAG('ben', 'BEN')], 's01': [TAG('max', 'MAX', 135), TAG('ben', 'BEN', 135), TAG('dad', 'DAD', 135), dict(kind='line', lines=[[('TWO BROTHERS.', 0)], [('$5,000', 1), (' EACH.', 0)]], at=(1, 135), px=92, y=.12)], 's03': TAGS[:1], 's04': TAGS[1:2],
        's05': [YEAR('s05', 1)], 's06': [YEAR('s06', 2)], 's07': [YEAR('s07', 4)], 's08': [YEAR('s08', 6)], 's09': [YEAR('s09', 8)],
        's12': [TAG('max', 'MAX', 105), TAG('ben', 'BEN', 105), dict(kind='line', lines=[[('ONE BOUGHT SOMETHING', 0)], [('TO BE ', 0), ('SEEN', 1), (' IN.', 0)], [('ONE BOUGHT SOMETHING', 0)], [('THAT ', 0), ('WORKED', 1), ('.', 0)]], at=(20, 105), px=70, y=.085)]}
BOARD = [(s, 100 if s == 's12' else 40) for s, _ in LEN]   # one still per shot


WANTED = []   # names of recordings still missing from the library


def sounds():
    S, SRC = [], sys.argv[2]
    one = lambda shot, f, s, db, **o: S.append(dict(shot=shot, f=f, s=s, db=db, **o)); bed = lambda shot, a, b, s, db, **o: S.append(dict(shot=shot, f=a, to=b, s=s, db=db, **o))
    def steps(shot, who, db, **o):   # footfalls come from the animation itself
        p = f'{SRC}/{shot}.json'
        if os.path.exists(p):
            for i, (f, _) in enumerate(json.load(open(p))['steps'].get(who, [])): one(shot, f, f'step_stone_{(i * 2) % 5}', db, rate=1 + .03 * ((i * 7) % 3 - 1), **o)
    for q in ('s01', 's01c', 's01v', 's02', 's03', 's04', 's05', 's06', 's08', 's09', 's10', 's11', 's11b', 's11c', 's12'): bed(q, 0, n[q], 'wind', -37, fade=.25)
    # each buys: envelope across, key back
    for q in ('s01c', 's01v'):
        one(q, 13, 'cloth1', -13); one(q, 26, 'bookPlace2', -6); one(q, 30, 'bookFlip1', -10); one(q, 49, 'metalClick', -6, len=.3); one(q, 51, 'impactMetal_light_002', -12, rate=1.6, len=.2); one(q, 64, 'metalClick', -13, len=.2)
    # the crowd and the photo
    bed('s03', 0, n['s03'], 'crowd', -30); steps('s03', 'f1', -19); steps('s03', 'f2', -19); one('s03', 60, 'metalLatch', -14, len=.2); one('s03', 74, 'metalLatch', -14, len=.2)
    # a loaf for a coin
    for q in ('s05', 's12'): one(q, 12, 'handleCoins', -10, len=.6); one(q, 49, 'handleCoins2', -12, len=.5); one(q, 56, 'cloth4', -14)
    # the bill
    one('s06', 10, 'bookFlip2', -8); one('s06', 22, 'bookFlip3', -10); one('s06', 34, 'bookPlace3', -12); one('s06', 5, 'impactMetal_light_001', -20, rate=.7, len=.3)
    # year four: rain on one side, a busy counter on the other
    bed('s07', 0, n['s07'], 'rain', -27, pan=-.15); bed('s07', 0, n['s07'], 'crowd', -34, pan=.3); one('s07', 28, 'cloth2', -14, pan=.3); one('s07', 40, 'handleCoins', -12, pan=.3, len=.5)
    # the shop, the scrap, the window
    one('s08', 6, 'doorOpen_1', -14); steps('s08', 'old', -19)
    one('s09', 30, 'cloth3', -12); one('s09', 8, 'impactMetal_light_003', -18, rate=.6, len=.4); one('s09', 55, 'impactMetal_medium_002', -24, rate=.5, len=.4)
    steps('s10', 'max', -15); one('s10', 60, 'cloth2', -18)
    for f in range(70, 100, 8): one('s12', f, 'impactSoft_medium_000', -18, rate=1.8, len=.12, pan=-.3)
    # the envelopes
    one('s01', 34, 'cloth1', -11); one('s01', 52, 'bookPlace2', -5); one('s01', 57, 'bookFlip1', -8); one('s01', 74, 'bookFlip2', -11); one('s01', 112, 'cloth3', -12)
    # both drive off
    bed('s02', 0, n['s02'], 'car_drive', -23, pan=.25, fade=.15, skip=4.3); bed('s02', 0, n['s02'], 'van_engine', -26, pan=-.25, fade=.15)
    one('s02', 14, 'impactMetal_heavy_001', -13, rate=.7, pan=-.3); one('s02', 17, 'impactMetal_medium_002', -18, rate=.6, pan=-.3)
    for f in (30, 46, 61): one('s02', f, 'impactMetal_light_002', -25, rate=.8, len=.25, pan=-.3)
    # the push, the laughing
    bed('s04', 0, n['s04'], 'crowd', -36); steps('s04', 'ben', -16)
    for f, k in ((4, 1), (37, 2), (66, 3)): one('s04', f, f'creak_{k}', -19, rate=.8)
    bed('s04', 3, n['s04'], 'group_laugh', -23, pan=.2)
    # the key
    one('s11', 3, 'door_open_1', -11, pan=-.4); steps('s11', 'ben', -12)
    for f, db in ((12, -13), (48, -9), (56, -15)): one('s11', f, 'metalClick', db, len=.25); one('s11', f + 2, 'impactMetal_light_000', db - 7, rate=1.7, len=.15)
    one('s11b', 8, 'cloth4', -14)
    for f, db in ((25, -3), (28, -9)): one('s11b', f, 'metalClick', db, len=.3); one('s11b', f + 1, 'impactMetal_light_002', db - 5, rate=1.6, len=.2)
    one('s11c', 6, 'cloth2', -13); one('s11c', 30, 'cloth1', -15); one('s11c', 20, 'metalClick', -16, len=.2)
    return S
