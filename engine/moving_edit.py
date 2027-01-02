"""Words of MOVING DAY and the storyboard frames. f = frame inside the shot. Sounds come with the test clip."""
import ast, json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); RAW = dict(ast.literal_eval(re.search(r'^LEN = (\[.*\])', open(f'{D}/moving.py').read(), re.M)[1]))
SPLIT = {'s01': ('s01t', 's01b')}
LEN = [(s, RAW[SPLIT.get(s, (s,))[0]]) for s in ('s01', 's02', 's02b', 's03', 's04', 's05', 's06', 's07', 's08', 's08b', 's09', 's09b', 's10', 's11', 's12')]; n = dict(LEN)
def LINE(s, y, px, *lines, a=1, **k): return dict(kind='line', lines=list(lines), at=(a, n[s]), y=y, px=px, **k)
TAGS = lambda s, a=1: [dict(kind='tag', who=w, text=w.upper(), at=(a, n[s])) for w in ('leo', 'sam')]
MSG = lambda s, a, text, x, y, px=62: dict(kind='msg', text=text, at=(a, n[s]), x=x, y=y, px=px)
TEXT = {'s02b': [MSG('s02b', 10, 'SAM: Cheers, Leo?', .64, .27, 52)],
        's01': [LINE('s01', .045, 84, [('PARTY: ', 0), ('40', 1), (' CAME', 0)]), LINE('s01', .545, 84, [('MOVING DAY: ', 0), ('0', 1), (' CAME', 0)])],
        's02': TAGS('s02'),
        's03': [MSG('s03', 10, 'Who can help\nme move?', .5, .17)],
        's04': [MSG('s04', 8, 'Busy!', .40, .36), MSG('s04', 22, 'Sick!', .58, .47), MSG('s04', 36, 'Next time!', .42, .58), dict(kind='msg', text='Sam is typing . . .', at=(50, 64), x=.52, y=.69, px=48), MSG('s04', 65, 'SAM: What\'s the\naddress?', .52, .70, 56)],
        's07': [MSG('s07', 58, 'LEO: Who can\nhelp me move?', .40, .27, 54)],
        's05': [LINE('s05', .09, 92, [('7 AM', 1)])], 's06': [LINE('s06', .09, 92, [('8 AM', 1)])],
        's09': [LINE('s09', .08, 74, [('40', 1), (' CAME TO THE PARTY.', 0)], [('1', 1), (' CAME TO HELP.', 0)], a=50, gap=20)],
        's09b': [LINE('s09b', .09, 84, [('ONE YEAR LATER', 0)])],
        's10': [dict(kind='draft', text='Who can help\nme move?', at=(26, n['s10']), x=.5, y=.40, px=62)],
        's12': [LINE('s12', .09, 88, [('BE THE ONE', 0)], [('WHO ', 0), ('SHOWS UP', 1), ('.', 0)], a=16, gap=14)]}
BOARD = [('s01', 14), ('s02', 44), ('s02b', 24), ('s02b', 52), ('s02b', 74), ('s03', 30), ('s04', 80), ('s05', 60), ('s06', 42), ('s07', 70), ('s08', 40), ('s08b', 36), ('s09', 96), ('s09b', 24), ('s10', 70), ('s11', 36), ('s11', 114), ('s12', 70)]
WANTED = []


def sounds():
    """Recordings only. shortcut: no sounds yet for s09 and s12, and s01-s08 are rough; finish before the full render."""
    S, SRC = [], sys.argv[2]
    one = lambda shot, f, s, db, **o: S.append(dict(shot=shot, f=f, s=s, db=db, **o)); bed = lambda shot, s, db, **o: S.append(dict(shot=shot, f=0, to=n[shot], s=s, db=db, **o))
    def steps(shot, who, kind, db):   # footfalls come from the animation itself
        p = f'{SRC}/{shot}.json'
        if os.path.exists(p):
            for i, (f, _) in enumerate(json.load(open(p))['steps'].get(who, [])): one(shot, f, f'step_{kind}_{(i * 2) % 5}', db, rate=1 + .03 * ((i * 7) % 3 - 1))
    # the party: Sam holds out a cup, Leo never notices
    for q in ('s01', 's02', 's02b'): bed(q, 'crowd', -29, fade=.15)
    one('s02b', 14, 'cloth1', -14); one('s02b', 32, 'cloth3', -15); steps('s02b', 'leo', 'wood', -14)
    # moving day: messages, the empty morning, the van
    for q in ('s03', 's04'): bed(q, 'room_tone', -38, fade=.2)
    for q in ('s05', 's06', 's07', 's08'): bed(q, 'wind', -36, fade=.25)
    bed('s06', 'rain', -30, fade=.2); bed('s07', 'van_engine', -28, fade=.2)
    for q, f in (('s03', 10), ('s04', 8), ('s04', 22), ('s04', 36), ('s04', 65), ('s07', 58)): one(q, f, 'metalClick', -17, len=.07, rate=2.2)
    one('s05', 20, 'soft_heavy_0', -12); one('s08', 30, 'creak_2', -17)
    # the fridge
    bed('s08b', 'wind', -36, fade=.25); one('s08b', 4, 'creak_1', -13); one('s08b', 18, 'creak_2', -16); one('s08b', 23, 'soft_heavy_0', -9); one('s08b', 40, 'metal_0', -22, len=.3); steps('s08b', 'sam', 'stone', -13)
    # the calendar, and off he goes
    bed('s09b', 'room_tone', -40, fade=.25); one('s09b', 18, 'bookPlace1', -12); one('s09b', 40, 'cloth2', -15); steps('s09b', 'leo', 'wood', -11); one('s09b', 70, 'door_open_1', -14)
    # a year later: the door, the typing
    bed('s10', 'wind', -37, fade=.25);
    for i, f in enumerate(range(28, 62, 3)): one('s10', f, 'metalClick', -24, len=.04, rate=1.7 + .1 * (i % 3))
    # there already: arms up, down the step, the same cup
    bed('s11', 'wind', -37, fade=.25); bed('s11', 'countryside', -42, fade=.25); one('s11', 16, 'cloth2', -11); one('s11', 56, 'cloth4', -15); steps('s11', 'sam', 'stone', -12); one('s11', 100, 'soft_1', -10); one('s11', 101, 'cloth1', -18)
    return S
