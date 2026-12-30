"""Print the job list for a full render, e.g. plan_shots.py heart 6 -> ["shot:h1:1-6", ...]; more words = only these shots"""
import sys, json, re, os
D = os.path.dirname(os.path.abspath(__file__)); T = re.findall(r"\('([a-z]\w+)', (\d+), (\d+)\)", open(f'{D}/{sys.argv[1]}.py').read()); k = int(sys.argv[2]); only = sys.argv[3:]
print(json.dumps([f'shot:{n}:{a}-{min(a + k - 1, int(e) - int(b))}' for n, b, e in T if not only or n in only for a in range(1, int(e) - int(b) + 1, k)]))
