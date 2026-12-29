"""Turn job.json into the workflow matrix (one entry per cloud machine)."""
import json, os
J = json.load(open(os.path.join(os.path.dirname(__file__), 'job.json')))
print('what=' + J['what']); print('matrix=' + json.dumps([str(p) for p in J['parts']]))
