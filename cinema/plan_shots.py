"""Print the job list for a full render, e.g. plan_shots.py 6 -> ["shot:s1:1-6", ...]"""
import sys, json, re, os
D = os.path.dirname(os.path.abspath(__file__)); T = re.findall(r"^    \('(\w+)', (\d+), (\d+)", open(f'{D}/run200.py').read(), re.M); k = int(sys.argv[1]); only = sys.argv[2:]
print(json.dumps([f'shot:{n}:{a}-{min(a + k - 1, int(e) - int(b))}' for n, b, e in T if not only or n in only for a in range(1, int(e) - int(b) + 1, k)]))
