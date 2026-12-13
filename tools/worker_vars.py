"""Set plain-text vars on the Worker marassi-whatsapp, keeping every other binding as it is (type "inherit").
Prints names and counts only: no values, no token (public repo)."""
import json, os, sys, urllib.request, urllib.error, uuid


def die(m):
    print('::error::' + str(m))
    sys.exit(1)


def note(m):
    print('::notice::' + str(m))


SCRIPT = 'marassi-whatsapp'
API = 'https://api.cloudflare.com/client/v4'
TOKEN = os.environ.get('CF_TOKEN', '')
if not TOKEN:
    die('CLOUDFLARE_API_TOKEN secret is missing')


def call(method, path, body=None, ctype=None, soft=False):
    req = urllib.request.Request(API + path, data=body, method=method, headers={'Authorization': 'Bearer ' + TOKEN, **({'Content-Type': ctype} if ctype else {})})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            j = json.loads(r.read() or b'{}')
    except urllib.error.HTTPError as e:
        try:
            j = json.loads(e.read() or b'{}')
        except Exception:
            j = {}
        codes = [x.get('code') for x in j.get('errors') or []]
        if soft:
            note(f'{method} {path.split("?")[0]} -> HTTP {e.code} {codes}')
            return None
        die(f'{method} {path.split("/workers/")[-1] if "/workers/" in path else path.split("?")[0]} -> HTTP {e.code} {codes}')
    if not j.get('success', False):
        if soft:
            return None
        die(f'{method} failed: {[x.get("code") for x in j.get("errors") or []]}')
    return j.get('result')


want = json.load(open(sys.argv[1], encoding='utf-8'))
assert isinstance(want, dict) and want and all(isinstance(k, str) and isinstance(v, str) for k, v in want.items()), 'worker-vars.json: {"NAME": "text"}'

acct = os.environ.get('CF_ACCOUNT', '').strip()
if not acct:
    ids = {a['id'] for a in (call('GET', '/accounts?per_page=50', soft=True) or []) if a.get('id')}
    if not ids:   # some Workers-only tokens can't list accounts: try memberships
        ids = {m['account']['id'] for m in (call('GET', '/memberships?per_page=50', soft=True) or []) if (m.get('account') or {}).get('id')}
    if len(ids) != 1:
        v = call('GET', '/user/tokens/verify', soft=True) or {}
        die(f'token sees {len(ids)} accounts (token status: {v.get("status", "?")}); add secret CLOUDFLARE_ACCOUNT_ID')
    acct = ids.pop()
base = f'/accounts/{acct}/workers/scripts/{SCRIPT}/settings'

cur = call('GET', base) or {}
binds = cur.get('bindings') or []
by = {b['name']: b for b in binds}
note('bindings now: %s %s' % (len(binds), sorted(f"{b['name']}:{b['type']}" for b in binds if b['type'] != 'plain_text')))
for k in want:
    if k in by and by[k]['type'] != 'plain_text':
        die(f'{k} is a {by[k]["type"]} binding on the Worker; refusing to touch it')
todo = [k for k, v in want.items() if not (k in by and by[k].get('text') == v)]
if not todo:
    note('already set, nothing to do: %s' % sorted(want))
    sys.exit(0)

new = [{'name': b['name'], 'type': 'inherit'} for b in binds if b['name'] not in want]
new += [{'name': k, 'type': 'plain_text', 'text': v} for k, v in want.items()]
settings = {'bindings': new, 'annotations': {'workers/message': 'vars ' + ','.join(sorted(todo)) + ' (marassi-club worker-vars.yml)'}}
bd = uuid.uuid4().hex
body = (f'--{bd}\r\nContent-Disposition: form-data; name="settings"; filename="settings.json"\r\nContent-Type: application/json\r\n\r\n'
        + json.dumps(settings) + f'\r\n--{bd}--\r\n').encode()
call('PATCH', base, body, 'multipart/form-data; boundary=' + bd)

after = call('GET', base) or {}
ab = {b['name']: b for b in after.get('bindings') or []}
missing = sorted(set(by) - set(ab))
wrong = [k for k, v in want.items() if not (k in ab and ab[k].get('type') == 'plain_text' and ab[k].get('text') == v)]
changed = [n for n in by if n in ab and n not in want and ab[n]['type'] != by[n]['type']]
note('bindings after: %d set: %s missing: %s type changed: %s not applied: %s' % (len(ab), sorted(todo), missing, changed, wrong))
if missing or wrong or changed:
    die('verification failed')
note('OK')
