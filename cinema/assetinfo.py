"""Print the size of every part of the plant and car models (to pick whole trees and wheels)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
reset()
for n in 'jacaranda_tree island_tree_01 island_tree_02 island_tree_03 tree_small_02 fir_tree_01 pine_tree_01 searsia_lucida shrub_01 shrub_02 shrub_03 shrub_04 grass_medium_01 grass_medium_02 grass_bermuda_01'.split():
    for o in ph(n): print('PH', n, o.name.replace(n, '~'), [round(x, 2) for x in o.dimensions], len(o.data.polygons) if o.type == 'MESH' else o.type, [m.type for m in o.modifiers], flush=True)
for n, l in (('carconcept', 4.6), ('volvo_s90', 4.96), ('civic98', 4.2), ('malibu', 4.9), ('sprinter', 6.9), ('mb_a45', 4.35), ('sedan240', 4.8)):
    try: reset(); Car(n, l, drop='(?i)plate|licen')
    except Exception as e: import traceback; traceback.print_exc()
