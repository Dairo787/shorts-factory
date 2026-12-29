"""Credits for the video description: python3 cinema/credits.py malibu civic98 ... (names from assets.json). CC0 items need none."""
import json, os, sys
J = json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/assets.json')); O, U = J['objaverse'], J['urls']
print('3D models (CC BY 4.0, changed): ' + '; '.join(f"\"{O[n]['title']}\" by {O[n]['by']}, {O[n]['src']}" if n in O else U[n + '.glb']['credit'] for n in sys.argv[1:]))
