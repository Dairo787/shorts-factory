"""Words of TWO BROTHERS and the storyboard frames. f = frame inside the shot. Sounds are added after the story is approved."""
import ast, os, re
D = os.path.dirname(os.path.abspath(__file__)); RAW = dict(ast.literal_eval(re.search(r'^LEN = (\[.*\])', open(f'{D}/brothers.py').read(), re.M)[1]))
SPLIT = {'s01': ('s01t', 's01b'), 's02': ('s02t', 's02b'), 's07': ('s07t', 's07b')}
LEN = [(s, RAW[SPLIT.get(s, (s,))[0]]) for s in ('s01', 's02', 's03', 's04', 's05', 's06', 's07', 's08', 's09', 's10', 's11', 's12')]; n = dict(LEN)
TAGS = [dict(kind='tag', who='max', text='MAX', at=(1, 75)), dict(kind='tag', who='ben', text='BEN', at=(1, 75))]
YEAR = lambda s, v: dict(kind='count', label='YEAR ', **{'from': v}, at=(1, n[s]))
TEXT = {'s01': TAGS, 's03': TAGS[:1], 's04': TAGS[1:2],
        's05': [YEAR('s05', 1)], 's06': [YEAR('s06', 2)], 's07': [YEAR('s07', 4)], 's08': [YEAR('s08', 6)], 's09': [YEAR('s09', 8)],
        's12': [dict(kind='line', lines=[[('ONE BOUGHT SOMETHING', 0)], [('TO BE ', 0), ('SEEN', 1), (' IN.', 0)], [('ONE BOUGHT SOMETHING', 0)], [('THAT ', 0), ('WORKED', 1), ('.', 0)]], at=(20, 105), px=70, y=.085)]}
BOARD = [(s, 100 if s == 's12' else 40) for s, _ in LEN]   # one still per shot


def sounds(): return []
