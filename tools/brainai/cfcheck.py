"""READ-ONLY: what the Cloudflare token can do for the brain (plan, Workers AI, D1). Prints statuses only, never values or the token."""
import json, os, urllib.request, urllib.error
T, A = os.environ['CF_TOKEN'], os.environ.get('CF_ACCOUNT', '').strip()
API = 'https://api.cloudflare.com/client/v4'
def call(m, p, body=None):
    r = urllib.request.Request(API + p, data=json.dumps(body).encode() if body else None, method=m, headers={'Authorization': 'Bearer ' + T, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r, timeout=90) as x: return x.status, json.loads(x.read() or b'{}')
    except urllib.error.HTTPError as e:
        try: j = json.loads(e.read() or b'{}')
        except Exception: j = {}
        return e.code, j
def errs(j): return [(e.get('code'), str(e.get('message'))[:120]) for e in (j.get('errors') or [])]
s0, j0 = call('GET', '/accounts?per_page=50')
if not A:
    ids = [a.get('id') for a in (j0.get('result') or [])]
    print('accounts seen', len(ids)); A = ids[0] if len(ids) == 1 else A
print('plan-ish', [((a.get('settings') or {}).get('default_nameservers'), a.get('type')) for a in (j0.get('result') or [])])
s, j = call('GET', '/user/tokens/verify'); print('verify', s, (j.get('result') or {}).get('status'), errs(j))
s, j = call('GET', f'/accounts/{A}/workers/scripts'); print('scripts', s, [x.get('id') for x in (j.get('result') or [])], errs(j))
s, j = call('GET', f'/accounts/{A}/workers/subdomain'); print('subdomain', s, (j.get('result') or {}).get('subdomain'), errs(j))
s, j = call('GET', f'/accounts/{A}/subscriptions'); print('subscriptions', s, [(x.get('rate_plan', {}).get('id'), x.get('price'), (x.get('product') or {}).get('name') if isinstance(x.get('product'), dict) else x.get('product')) for x in (j.get('result') or [])], errs(j))
s, j = call('GET', f'/accounts/{A}/workers/account-settings'); print('account-settings', s, list((j.get('result') or {}).keys()), errs(j))
s, j = call('GET', f'/accounts/{A}/d1/database'); print('d1', s, [(x.get('name')) for x in (j.get('result') or [])], errs(j))
s, j = call('GET', f'/accounts/{A}/storage/kv/namespaces'); print('kv', s, [(x.get('title')) for x in (j.get('result') or [])], errs(j))
for m in ['@cf/openai/gpt-oss-120b', '@cf/qwen/qwen3-30b-a3b-fp8', '@cf/zai-org/glm-4.7-flash']:
    body = {'messages': [{'role': 'system', 'content': 'رد بالمصري في جملة واحدة.'}, {'role': 'user', 'content': 'عندي قاعة أفراح فيها 3 أفراح الشهر ده وكل فرح بيكسب 10000 جنيه والمصاريف الثابتة 25000. أنا كسبان ولا خسران وبكام؟'}], 'max_tokens': 900}
    if 'gpt-oss' in m: body = {'input': [{'role': 'system', 'content': 'رد بالمصري في جملة واحدة.'}, {'role': 'user', 'content': body['messages'][1]['content']}], 'reasoning': {'effort': 'low'}}
    import time; t = time.time(); s, j = call('POST', f'/accounts/{A}/ai/run/{m}', body)
    r = j.get('result') or {}
    txt = ''
    if isinstance(r, dict):
        txt = r.get('response') or ''
        if not txt and r.get('choices'): txt = (r['choices'][0].get('message') or {}).get('content') or ''
        if not txt and r.get('output'):
            for o in r['output']:
                for c in (o.get('content') or []):
                    if c.get('type') == 'output_text': txt += c.get('text', '')
    print('ai', m, s, round(time.time() - t, 1), 's', errs(j), 'usage', r.get('usage') if isinstance(r, dict) else None, '|', str(txt)[:300].replace('\n', ' '))
