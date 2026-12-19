"""OpenAI API calls for the Topic Intelligence agent and the caption writer (owner approved the OpenAI API, 2026-12-19).

One function, `ask`, sends a system and a user message and gets back JSON that matches a schema (structured output).
Every call is priced and written to agents/usage.jsonl; a call is refused once this month's spend would pass the
budget (OPENAI_BUDGET_USD, default $3). The key comes from OPENAI_API_KEY (a GitHub Actions secret, or a line in
ai-town/backend/.env on the Mac). Standard library only.
"""
from __future__ import annotations
import datetime, json, os, re, urllib.error, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
USAGE = ROOT / 'agents' / 'usage.jsonl'
MODEL = os.environ.get('OPENAI_MODEL', 'gpt-5.4-mini')
# USD per 1M tokens (input, output), from developers.openai.com/api/docs/pricing on 2026-12-19. Unknown model: the
# dearest listed price, so the budget guard errs on the safe side.
PRICES = {'gpt-5.4-mini': (0.75, 4.50), 'gpt-5.4-nano': (0.20, 1.25), 'gpt-4.1-mini': (0.40, 1.60), 'gpt-6.1-terra': (1.00, 5.00)}
BUDGET = float(os.environ.get('OPENAI_BUDGET_USD', '3'))


class BudgetExceeded(Exception):
    pass


def key() -> str:
    k = os.environ.get('OPENAI_API_KEY')
    env = ROOT.parent / 'ai-town' / 'backend' / '.env'
    if not k and env.exists():
        m = re.search(r'^OPENAI_API_KEY=(.+)$', env.read_text(), re.M)
        k = m and m.group(1).strip()
    if not k:
        raise SystemExit('OPENAI_API_KEY is not set (GitHub secret or ai-town/backend/.env)')
    return k


def month_spend(month: str | None = None) -> float:
    month = month or datetime.date.today().strftime('%Y-%m')
    if not USAGE.exists():
        return 0.0
    rows = [json.loads(l) for l in USAGE.read_text().splitlines() if l.strip()]
    return sum(r['usd'] for r in rows if r['at'][:7] == month)


def price(model: str, tin: int, tout: int) -> float:
    pin, pout = PRICES.get(model, max(PRICES.values()))
    return (tin * pin + tout * pout) / 1e6


def ask(purpose: str, system: str, user: str, schema: dict, *, max_out: int = 12000, model: str = MODEL) -> tuple[dict, dict]:
    """Returns (parsed JSON, usage record). Raises BudgetExceeded before calling if the month's budget is spent."""
    spent = month_spend()
    if spent + price(model, len(system + user) // 3, max_out) > BUDGET:
        raise BudgetExceeded(f'OpenAI budget: ${spent:.2f} of ${BUDGET:.2f} spent this month; this call could pass it')
    body = {'model': model, 'max_output_tokens': max_out,
            'input': [{'role': 'system', 'content': system}, {'role': 'user', 'content': user}],
            'text': {'format': {'type': 'json_schema', 'name': 'result', 'schema': schema, 'strict': True}}}
    req = urllib.request.Request('https://api.openai.com/v1/responses', data=json.dumps(body).encode(),
                                 headers={'Authorization': f'Bearer {key()}', 'Content-Type': 'application/json'})
    try:
        r = json.load(urllib.request.urlopen(req, timeout=300))
    except urllib.error.HTTPError as e:
        raise SystemExit(f'OpenAI API error {e.code}: {e.read().decode()[:500]}')
    text = next(c['text'] for o in r.get('output', []) if o.get('type') == 'message' for c in o['content'] if c.get('type') == 'output_text')
    u = r.get('usage', {})
    rec = {'at': datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'), 'purpose': purpose, 'model': r.get('model', model),
           'response_id': r.get('id'), 'input_tokens': u.get('input_tokens', 0), 'output_tokens': u.get('output_tokens', 0)}
    rec['usd'] = round(price(model, rec['input_tokens'], rec['output_tokens']), 5)
    USAGE.parent.mkdir(exist_ok=True)
    with USAGE.open('a') as f:
        f.write(json.dumps(rec) + '\n')
    return json.loads(text), rec
