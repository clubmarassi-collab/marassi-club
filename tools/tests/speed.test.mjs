// 2026-12-18 speed fix: fewer repeated server reads, no full page download every 3 min, real «waiting to be sent» flag.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, between, line } from './lib.mjs';
import { readFileSync } from 'node:fs';

test('the database layer passes on «waiting to be sent» for documents and lists', () => {
  const src = line('const enc = v =>') + '\n' + line('const dec = v =>') + '\n' + line('const wrapDoc = d =>') + '\n' + line('const wrapQS0 = q =>');
  const { wrapDoc, wrapQS0 } = new Function(src + '; return { wrapDoc, wrapQS0 }')();
  const d = { id: 'b1', exists: true, data: () => ({ x: 1 }), metadata: { hasPendingWrites: true, fromCache: false } };
  assert.equal(wrapDoc(d).metadata.hasPendingWrites, true);
  assert.deepEqual(wrapDoc(d).data(), { x: 1 });
  const q = wrapQS0({ docs: [d], size: 1, empty: false, metadata: { fromCache: true, hasPendingWrites: true } });
  assert.equal(q.metadata.hasPendingWrites, true);
  assert.equal(q.metadata.fromCache, true);
  assert.equal(q.docs[0].metadata.hasPendingWrites, true);
  // a document with no metadata (older callers) still works
  assert.equal(wrapDoc({ id: 'x', exists: false, data: () => null }).metadata.hasPendingWrites, false);
});

test('new-version check listens once instead of asking the server every 20 s', () => {
  const src = between('let APVX=null,APVT=0;', "()=>{apvSub.on=0})}catch(_){apvSub.on=0}}");
  let subs = 0, cb = null, er = null;
  const db = { doc: p => { assert.equal(p, 'diag/appver'); return { onSnapshot: (f, e) => { subs++; cb = f; er = e } } } };
  const api = new Function('db', src + '; return { apvSub, get x(){return APVX}, get t(){return APVT} }')(db);
  api.apvSub(); api.apvSub(); api.apvSub();
  assert.equal(subs, 1, 'one listener, not one per tick');
  cb({ exists: true, data: () => ({ v: 99 }) });
  assert.equal(api.x.v, 99); assert.ok(api.t > 0);
  er(new Error('x')); api.apvSub();
  assert.equal(subs, 2, 'listener is re-armed after an error');
  // the 20 s loop asks the server directly only when no listener is running, or every 10 min as a backup
  assert.match(HTML, /apvSub\(\);if\(Date\.now\(\)-APVT>\(apvSub\.on\?600000:20000\)\)/);
  assert.doesNotMatch(HTML, /setInterval\(async\(\)=>\{try\{if\(!db\|\|!navigator\.onLine\)return;const g=await tmo\(db\.doc\('diag\/appver'\)\.get\(\)/);
});

test('live-page check no longer downloads the whole page every 3 minutes', () => {
  assert.ok(HTML.includes("fetch(location.origin+'/',{cache:'no-cache'})"));
  assert.ok(!HTML.includes("fetch(location.origin+'/?v='+Date.now(),{cache:'no-store'})"));
});

test('print-test commands: listener + backup read every 2 min, not every 10 s', () => {
  assert.ok(HTML.includes("let PRNCX=null,PRNCT=0;function prncSub(){}"));
  assert.match(HTML, /if\(Date\.now\(\)-PRNCT>\(prncSub\.on\?120000:10000\)\)\{const g=await tmo\(db\.doc\('diag\/prncmd'\)\.get\(\),6000\)/);
  assert.ok(!HTML.includes("const g=await tmo(db.doc('diag/prncmd').get(),6000);const x=g&&g.exists!==false?g.data():null;"));
});

test('a PC in the slow no-copy mode wipes and refills its on-device copy at most once a week (one day made reopening slow)', () => {
  assert.ok(HTML.includes('Date.now() - last > 7 * 864e5'));
  assert.ok(!HTML.includes('Date.now() - last > 1 * 864e5'));
});

test('opening the system revalidates the page instead of downloading all of it every time', () => {
  const SW = readFileSync(new URL('../../sw.js', import.meta.url), 'utf8');
  assert.ok(SW.includes("fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' })"));
  assert.ok(!SW.includes("cache: 'no-store', credentials"));
});

test('the browser is asked to keep the saved sign-in and data (no wipe to free space)', () => {
  assert.ok(HTML.includes("navigator.storage.persisted().then(p => p || navigator.storage.persist())"));
});
