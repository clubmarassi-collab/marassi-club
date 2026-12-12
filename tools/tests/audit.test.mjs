// Audit log tests: the real audDiff/audEntry code from index.html, plus a
// write and a per-booking read on the Firestore emulator with the web SDK.
import test from 'node:test';
import assert from 'node:assert/strict';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
import { between } from './lib.mjs';

const code = between('/*AUDIT-BEGIN', '/*AUDIT-END*/');
const { audDiff, audEntry } = new Function(code + '\nreturn {audDiff, audEntry};')();
const who = { un: 'نسمة', role: 'book', dv: 'برنامج الكمبيوتر — Windows — ab12' };
const bk = o => ({ id: 'b1', no: 'MC-0001', gn: 'أحمد', date: '2026-12-20', hall: 'm', per: 'e', st: 'مبدئي', disc: 0, pays: [{ no: 'R-00001', a: 5000, mt: 'cash' }], ...o });

test('a new booking is one short entry', () => {
  const e = audEntry('bookings', 'b1', 'MC-0001', null, bk(), who);
  assert.equal(e.ch.length, 1);
  assert.equal(e.ch[0].p, '(حجز جديد)');
  assert.match(e.ch[0].n, /MC-0001/);
  assert.equal(e.un, 'نسمة'); assert.equal(e.c, 'bookings'); assert.equal(e.d, 'b1');
});

test('no change gives no entry', () => {
  assert.equal(audEntry('bookings', 'b1', '', bk(), bk(), who), null);
});

test('payments are matched by receipt number, not position', () => {
  const old = bk({ pays: [{ no: 'R-00001', a: 5000 }, { no: 'R-00002', a: 1000 }] });
  const nw = bk({ pays: [{ no: 'R-00002', a: 1500 }, { no: 'R-00001', a: 5000 }, { no: 'R-00003', a: 200 }] });
  const ch = audEntry('bookings', 'b1', '', old, nw, who).ch;
  assert.deepEqual(ch, [
    { p: 'pays[no:R-00002].a', o: '1000', n: '1500' },
    { p: 'pays[no:R-00003]', o: null, n: '{"no":"R-00003","a":200}' },
  ]);
});

test('a removed payment and a changed discount are both recorded', () => {
  const ch = audEntry('bookings', 'b1', '', bk({ disc: 0 }), bk({ disc: 750, pays: [] }), who).ch;
  assert.deepEqual(ch.map(c => c.p).sort(), ['disc', 'pays[no:R-00001]']);
  assert.equal(ch.find(c => c.p == 'disc').n, '750');
  assert.equal(ch.find(c => c.p.startsWith('pays')).n, null);
});

test('WhatsApp bookkeeping fields are not recorded', () => {
  assert.equal(audEntry('bookings', 'b1', '', bk(), bk({ wal: [{ k: 'contract' }], wakQ: 'x' }), who), null);
});

test('password-like fields only show ***', () => {
  const ch = audEntry('costs', 'cfg', 'cfg', { ntfy: 'topic-a', wa: '1' }, { ntfy: 'topic-b', wa: '1' }, who).ch;
  assert.deepEqual(ch, [{ p: 'ntfy', o: '***', n: '***' }]);
});

test('lists match by id; long values are cut; many changes are capped', () => {
  const ch = audEntry('costs', 'sup', 'sup', [{ id: 's1', n: 'a' }, { id: 's2', n: 'b' }], [{ id: 's2', n: 'b' }, { id: 's1', n: 'x'.repeat(1000) }], who).ch;
  assert.equal(ch.length, 1); assert.equal(ch[0].p, '[id:s1].n'); assert.ok(ch[0].n.length < 320);
  const big = Array.from({ length: 200 }, (_, i) => ({ id: 'e' + i, v: i }));
  const e = audEntry('costs', 'emp', 'emp', big, big.map(x => ({ ...x, v: x.v + 1 })), who);
  assert.equal(e.ch.length, 80); assert.ok(e.more > 0);
});

test('a deleted booking is recorded with its old copy', () => {
  const e = audEntry('bookings', 'b1', 'MC-0001', bk(), null, who);
  assert.equal(e.ch[0].p, '(اتمسح)'); assert.match(e.ch[0].o, /R-00001/);
});

test('entries hold only strings and nulls (Firestore can store them as they are)', () => {
  const e = audEntry('bookings', 'b1', '', bk(), bk({ pays: [], extras: [[1, 2]], adds: { x: { q: 2 } } }), who);
  for (const c of e.ch) for (const v of [c.p, c.o, c.n]) assert.ok(v === null || typeof v === 'string');
});

test('written and read back per booking on the emulator', async () => {
  const HOST = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':');
  const app = firebase.initializeApp({ projectId: 'demo-marassi' }, 'audit');
  const fs = app.firestore(); fs.useEmulator(HOST[0], +HOST[1]);
  await fs.collection('audit').doc('a1').set(audEntry('bookings', 'b1', '', bk(), bk({ disc: 10 }), who));
  await fs.collection('audit').doc('a2').set(audEntry('bookings', 'b2', '', bk(), bk({ disc: 20 }), who));
  const q = await fs.collection('audit').where('d', '==', 'b1').limit(300).get();
  assert.equal(q.size, 1); assert.equal(q.docs[0].data().ch[0].n, '10');
  await app.delete();
});
