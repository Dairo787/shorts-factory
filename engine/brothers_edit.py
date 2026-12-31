"""Words of TWO BROTHERS and the storyboard frames. f = frame inside the shot. Every sound is a recording; only the test-clip shots (1, 2, 4, 11) have sounds so far."""
import ast, json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); RAW = dict(ast.literal_eval(re.search(r'^LEN = (\[.*\])', open(f'{D}/brothers.py').read(), re.M)[1]))
SPLIT = {'s01': ('s01t', 's01b'), 's02': ('s02t', 's02b'), 's07': ('s07t', 's07b')}
LEN = [(s, RAW[SPLIT.get(s, (s,))[0]]) for s in ('s01', 's02', 's03', 's04', 's05', 's06', 's07', 's08', 's09', 's10', 's11', 's12')]; n = dict(LEN)
TAG = lambda who, text, b=75: dict(kind='tag', who=who, text=text, at=(1, b)); TAGS = [TAG('max', 'MAX'), TAG('ben', 'BEN')]
YEAR = lambda s, v: dict(kind='count', label='YEAR ', **{'from': v}, at=(1, n[s]))
TEXT = {'s01': TAGS + [TAG('dad', 'DAD'), TAG('dad2', 'DAD')], 's03': TAGS[:1], 's04': TAGS[1:2],
        's05': [YEAR('s05', 1)], 's06': [YEAR('s06', 2)], 's07': [YEAR('s07', 4)], 's08': [YEAR('s08', 6)], 's09': [YEAR('s09', 8)],
        's12': [TAG('max', 'MAX', 105), TAG('ben', 'BEN', 105), dict(kind='line', lines=[[('ONE BOUGHT SOMETHING', 0)], [('TO BE ', 0), ('SEEN', 1), (' IN.', 0)], [('ONE BOUGHT SOMETHING', 0)], [('THAT ', 0), ('WORKED', 1), ('.', 0)]], at=(20, 105), px=70, y=.085)]}
BOARD = [(s, 100 if s == 's12' else 40) for s, _ in LEN]   # one still per shot


WANTED = ['car_drive', 'van_engine', 'group_laugh']   # not in the libraries; the owner has to say yes to the download first


def sounds():
    S, SRC = [], sys.argv[2]
    one = lambda shot, f, s, db, **o: S.append(dict(shot=shot, f=f, s=s, db=db, **o)); bed = lambda shot, a, b, s, db, **o: S.append(dict(shot=shot, f=a, to=b, s=s, db=db, **o))
    def steps(shot, who, db, **o):   # footfalls come from the animation itself
        p = f'{SRC}/{shot}.json'
        if os.path.exists(p):
            for i, (f, _) in enumerate(json.load(open(p))['steps'].get(who, [])): one(shot, f, f'step_stone_{(i * 2) % 5}', db, rate=1 + .03 * ((i * 7) % 3 - 1), **o)
    for q in ('s01', 's02', 's04', 's11'): bed(q, 0, n[q], 'wind', -41, fade=.25)
    # the envelope
    one('s01', 8, 'cloth1', -18); one('s01', 27, 'bookPlace2', -12); one('s01', 31, 'bookFlip1', -15); one('s01', 46, 'bookFlip2', -18); one('s01', 57, 'cloth3', -19)
    # both drive off
    bed('s02', 0, n['s02'], 'car_drive', -20, pan=.25, fade=.15); bed('s02', 0, n['s02'], 'van_engine', -23, pan=-.25, fade=.15)
    one('s02', 9, 'whoosh', -20, pan=.3); one('s02', 14, 'impactMetal_heavy_001', -13, rate=.7, pan=-.3); one('s02', 17, 'impactMetal_medium_002', -18, rate=.6, pan=-.3)
    for f in (30, 46, 61): one('s02', f, 'impactMetal_light_002', -25, rate=.8, len=.25, pan=-.3)
    # the push, the laughing
    bed('s04', 0, n['s04'], 'crowd', -34); steps('s04', 'ben', -16)
    for f, k in ((4, 1), (37, 2), (66, 3)): one('s04', f, f'creak_{k}', -19, rate=.8)
    bed('s04', 3, n['s04'], 'group_laugh', -21, pan=.2)
    # the key
    one('s11', 3, 'door_open_1', -18, pan=-.4); steps('s11', 'ben', -19); one('s11', 38, 'cloth2', -19)
    for f, db in ((52, -17), (58, -22), (94, -13), (103, -20)): one('s11', f, 'metalClick', db, len=.25); one('s11', f + 2, 'impactMetal_light_000', db - 7, rate=1.7, len=.15)
    one('s11', 72, 'cloth4', -21)
    return S
