"""Put the live site back to the version before the newest one (Firebase Hosting). Only the one newest update is undone.
Runs on GitHub Actions after google-github-actions/auth (no keys in this file).
  python3 rollback.py SITE --current       -> print the live version id only
  python3 rollback.py SITE                 -> show the last releases only (writes nothing)
  python3 rollback.py SITE --do            -> roll back the newest update
  python3 rollback.py SITE --do --expect V -> only if the live version is still V (the auto-rollback right after a failed deploy)
Refuses when the newest release is itself a rollback (pressing twice must not bring the bad version back)."""
import json, sys, urllib.request
import google.auth, google.auth.transport.requests

API = 'https://firebasehosting.googleapis.com/v1beta1/sites/%s/channels/live/releases'

def call(url, tok, method='GET'):
    r = urllib.request.Request(url, method=method, headers={'Authorization': 'Bearer ' + tok, 'Content-Type': 'application/json'}, data=b'{}' if method == 'POST' else None)
    with urllib.request.urlopen(r, timeout=60) as res:
        return json.loads(res.read() or b'{}')

def main(a):
    site, do = a[0], '--do' in a
    exp = a[a.index('--expect') + 1] if '--expect' in a and a.index('--expect') + 1 < len(a) else ''
    if '--expect' in a and not exp.strip():
        # 2026-12-23: an empty value used to switch the check off and roll back whatever was newest
        sys.exit('STOP: --expect was given without a version (the live version could not be read) - nothing changed')
    cr, _ = google.auth.default(scopes=['https://www.googleapis.com/auth/firebase.hosting', 'https://www.googleapis.com/auth/cloud-platform'])
    cr.refresh(google.auth.transport.requests.Request())
    rel = call(API % site + '?pageSize=6', cr.token).get('releases', [])
    short = lambda v: (v or '').rsplit('/', 1)[-1]
    if '--current' in a:
        print(short(((rel[0] if rel else {}).get('version') or {}).get('name'))); return
    for r in rel:
        print(r.get('releaseTime', '')[:19], r.get('type', ''), short((r.get('version') or {}).get('name')))
    if len(rel) < 2:
        sys.exit('STOP: fewer than 2 releases, nothing to go back to')
    cur, prev = rel[0], rel[1]
    cv, pv = (cur.get('version') or {}).get('name', ''), (prev.get('version') or {}).get('name', '')
    if not do:
        print('dry run: would go back from', short(cv), 'to', short(pv)); return
    if exp and short(exp) != short(cv):
        sys.exit('STOP: live version is %s, not %s (someone deployed since) - nothing changed' % (short(cv), short(exp)))
    if cur.get('type') == 'ROLLBACK' and '--force' not in a:
        sys.exit('STOP: the newest release is already a rollback - nothing changed')
    if not pv or pv == cv:
        sys.exit('STOP: no different previous version')
    out = call(API % site + '?versionName=' + pv, cr.token, 'POST')
    print('ROLLED BACK to', short((out.get('version') or {}).get('name')))

if __name__ == '__main__':
    main(sys.argv[1:])
