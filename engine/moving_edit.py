"""Words of MOVING DAY and the storyboard frames. f = frame inside the shot. Sounds come with the test clip."""
import ast, os, re
D = os.path.dirname(os.path.abspath(__file__)); RAW = dict(ast.literal_eval(re.search(r'^LEN = (\[.*\])', open(f'{D}/moving.py').read(), re.M)[1]))
SPLIT = {'s01': ('s01t', 's01b')}
LEN = [(s, RAW[SPLIT.get(s, (s,))[0]]) for s in ('s01', 's02', 's02b', 's03', 's04', 's05', 's06', 's07', 's08', 's08b', 's09', 's10', 's11', 's12')]; n = dict(LEN)
def LINE(s, y, px, *lines, a=1, **k): return dict(kind='line', lines=list(lines), at=(a, n[s]), y=y, px=px, **k)
TAGS = lambda s, a=1: [dict(kind='tag', who=w, text=w.upper(), at=(a, n[s])) for w in ('leo', 'sam')]
MSG = lambda s, a, text, x, y, px=62: dict(kind='msg', text=text, at=(a, n[s]), x=x, y=y, px=px)
TEXT = {'s01': [LINE('s01', .045, 84, [('PARTY: ', 0), ('40', 1), (' CAME', 0)]), LINE('s01', .545, 84, [('MOVING DAY: ', 0), ('0', 1), (' CAME', 0)])],
        's02': TAGS('s02'),
        's03': [MSG('s03', 10, 'Who can help\nme move?', .5, .17)],
        's04': [MSG('s04', 8, 'Busy!', .40, .36), MSG('s04', 22, 'Sick!', .58, .47), MSG('s04', 36, 'Next time!', .42, .58), dict(kind='msg', text='Sam is typing . . .', at=(50, 64), x=.52, y=.69, px=48), MSG('s04', 65, 'SAM: What\'s the\naddress?', .52, .70, 56)],
        's07': [MSG('s07', 58, 'LEO: Who can\nhelp me move?', .40, .27, 54)],
        's05': [LINE('s05', .09, 92, [('7 AM', 1)])], 's06': [LINE('s06', .09, 92, [('8 AM', 1)])],
        's09': [LINE('s09', .08, 74, [('40', 1), (' CAME TO THE PARTY.', 0)], [('1', 1), (' CAME TO HELP.', 0)], a=50, gap=20)],
        's10': [LINE('s10', .09, 84, [('ONE YEAR LATER', 0)]), dict(kind='draft', text='Who can help\nme move?', at=(26, n['s10']), x=.5, y=.40, px=62)],
        's12': [LINE('s12', .09, 88, [('BE THE ONE', 0)], [('WHO ', 0), ('SHOWS UP', 1), ('.', 0)], a=16, gap=14)]}
BOARD = [('s01', 14), ('s02', 44), ('s02b', 24), ('s02b', 52), ('s02b', 74), ('s03', 30), ('s04', 80), ('s05', 60), ('s06', 42), ('s07', 70), ('s08', 40), ('s08b', 36), ('s09', 70), ('s10', 80), ('s11', 36), ('s11', 114), ('s12', 70)]
WANTED = []


def sounds(): return []
