"""Words and sounds of THE PORCH LIGHT. f = frame inside the shot. Every sound is a recording."""
import ast, json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); LEN = ast.literal_eval(re.search(r'^LEN = (\[.*\])', open(f'{D}/porchlight.py').read(), re.M)[1]); n = dict(LEN); SRC = sys.argv[2]
DISSOLVE = {'s07b': 12, 's07c': 12}
WANTED = []   # names of recordings still missing from the library
FLASH = {'s01': [27], 's05': [14, 45], 's08': [46], 's10': [6, 8, 13, 16], 's13a': [37], 's14': [44]}
SAY = lambda who, text, a, b, **k: dict(kind='say', who=who, text=text, at=(a, b), **k)
TEXT = {
    's01': [dict(kind='count', **{'from': 1}, at=(6, 80))],
    's04': [dict(kind='count', **{'from': 1, 'to': 3285}, until=26, at=(1, 50)), SAY('teen', 'Stop waiting up.', 54, 86, dy=-46), SAY('dad', "I'm not.\nIt's just a light.", 90, 128)],
    # one count through three seasons: it stops where a dissolve starts and the next shot goes on, so two numbers never show at once
    's07a': [dict(kind='count', **{'from': 4016, 'to': 4650}, at=(1, 32), join=('out',))], 's07b': [dict(kind='count', **{'from': 4670, 'to': 5304}, at=(1, 32), join=('in', 'out'))], 's07c': [dict(kind='count', **{'from': 5324, 'to': 6204}, at=(1, 44), join=('in',))],
    's09': [dict(kind='count', **{'from': 6205}, at=(8, 70))],
    's11': [SAY('old', 'The bulb died.', 66, 116)],
    's12': [SAY('man', 'How long have you\nbeen standing here?', 8, 58, dy=-64), SAY('old', 'Not long.', 64, 122)],
    's14': [dict(kind='count', **{'from': 1}, at=(6, 62)), dict(kind='line', lines=[[('SOMEONE LEFT', 0)], [('A ', 0), ('LIGHT', 1), (' ON FOR YOU.', 0)]], at=(84, 170), px=92)],
}


def sounds():
    S, k = [], 0
    one = lambda shot, f, s, db, **o: S.append(dict(shot=shot, f=f, s=s, db=db, **o)); bed = lambda shot, a, b, s, db, **o: S.append(dict(shot=shot, f=a, to=b, s=s, db=db, **o))
    def steps(shot, who, kinds, db, rate=1.0, **o):   # footfalls come from the animation itself
        p = f'{SRC}/{shot}.json'
        if not os.path.exists(p): return
        for i, (f, z) in enumerate(json.load(open(p))['steps'].get(who, [])): s = kinds[1] if z > .1 else kinds[0]; one(shot, f, f'{s}_00{(i * 2 + len(shot)) % 5}', db, rate=rate * (1 + .03 * ((i * 7) % 3 - 1)), **o)
    CON, WOOD, SNOW = 'footstep_concrete', 'footstep_wood', 'footstep_snow'
    def click(shot, f, db=-9): one(shot, f, 'metalClick', db, len=.25); one(shot, f, 'impactWood_light_002', db - 8, len=.2)
    # night one
    bed('s01', 0, n['s01'] + n['s02'] + n['s03'], 'countryside', -36, fade=.6); click('s01', 27); steps('s01', 'kid', (CON, WOOD), -17, 1.18)
    bed('s02', 0, n['s02'], 'room_tone', -44); one('s02', 9, 'cloth2', -22); one('s03', 2, 'doorOpen_1', -16); steps('s03', 'kid', (CON, WOOD), -14, 1.15); one('s03', 40, 'cloth1', -17); one('s03', 52, 'cloth3', -20); one('s03', 62, 'cloth4', -21)
    # rain
    for q in ('s04', 's07b'): bed(q, 0, n[q], 'wind', -40, low=700)   # wet wind under the rain, so it is never dead silent
    bed('s04', 0, n['s04'], 'rain', -29, fade=.25); steps('s04', 'teen', (CON, WOOD), -15, .96); one('s04', 20, 'cloth2', -24); one('s04', 104, 'cloth3', -22)
    bed('s05', 0, n['s05'], 'rain', -40, low=900); bed('s05', 0, n['s05'], 'room_tone', -44); click('s05', 14, -6); click('s05', 45, -6); one('s05', 28, 'cloth4', -24)
    # he leaves, the years pass
    bed('s06', 0, n['s06'], 'countryside', -38); steps('s06', 'man', (CON, WOOD), -18, .92); one('s06', 6, 'cloth1', -22)
    bed('s07a', 0, n['s07a'], 'countryside', -36); bed('s07b', -12, n['s07b'], 'rain', -31); bed('s07c', -12, n['s07c'], 'wind', -33)
    # a cold room
    bed('s08', 0, n['s08'], 'room_tone', -40); steps('s08', 'man', (WOOD, WOOD), -16, .92); click('s08', 46, -7); one('s08', 66, 'cloth2', -23)
    # the dark house
    bed('s09', 0, n['s09'] + n['s10'], 'wind', -31); steps('s09', 'man', (SNOW, SNOW), -12, .95); one('s09', 80, 'impactSoft_medium_001', -13); one('s09', 81, 'footstep_snow_003', -15, rate=.8)
    for f in (6, 13): one('s10', f, 'impactGlass_light_001', -24, len=.12, rate=1.7)
    bed('s11', 0, n['s11'] + n['s12'], 'wind', -36); one('s11', 14, 'impactMetal_light_001', -20); one('s11', 34, 'creak_1', -26); one('s11', 30, 'cloth3', -21)
    for f in (86, 96, 106): one('s12', f, 'cloth1', -19, rate=1.25, len=.3)
    one('s12', 74, 'cloth4', -23)
    # a new bulb
    bed('s13a', 0, n['s13a'] + n['s13'], 'wind', -39); [one('s13a', f, 'impactGlass_light_003', -23, len=.10, rate=1.3) for f in (11, 16, 25, 34)]; [one('s13a', f, 'cloth3', -26, len=.3) for f in (13, 22, 31)]; click('s13a', 37, -10); one('s13', 14, 'cloth2', -22); one('s13', 28, 'impactMetal_light_001', -27)
    # the first night again
    bed('s14', 0, n['s14'], 'countryside', -35, fade=.8); steps('s14', 'old', (CON, WOOD), -17, .88); click('s14', 44, -8); one('s14', 58, 'doorOpen_2', -18); steps('s14', 'home', (CON, WOOD), -19)
    return S
