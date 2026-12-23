// Slot lock tests on the Firestore emulator, using the web SDK the app uses
// and the exact slotClaim and db-shim lines from index.html.
import test from 'node:test';
import assert from 'node:assert/strict';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
import { between, line } from './lib.mjs';

globalThis.window = globalThis.window || {}; // slotClaim reads window.__mcNoAuth (browser global)
const HOST = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':');
const app = firebase.initializeApp({ projectId: 'demo-marassi' });
const fs = app.firestore();
fs.useEmulator(HOST[0], +HOST[1]);

// wrapDoc decodes with dec (added 2026-12-18), so the test takes the exact dec line too
const dec = eval('(' + line('const dec =').replace(/^const dec =\s*/, '').replace(/;$/, '') + ')');
const wrapDoc = eval('(' + line('const wrapDoc =').replace(/^const wrapDoc =\s*/, '').replace(/;$/, '') + ')');
const enc = eval('(' + line('const enc =').replace(/^const enc =\s*/, '').replace(/;$/, '') + ')');
const txLine = line('tx: fn =>').replace(/^tx:\s*/, '');
const mkTx = new Function('fs', 'wrapDoc', 'enc', 'return ' + txLine)(fs, wrapDoc, enc);
const db = { tx: mkTx };
const code = between('/*SLOT-BEGIN', '/*SLOT-END*/');
const { slotKey, slotClaim } = new Function(code + '\nreturn {slotKey, slotClaim};')();

async function clear() {
  await fetch(`http://${HOST.join(':')}/emulator/v1/projects/demo-marassi/databases/(default)/documents`, { method: 'DELETE' });
}
const bk = (id, o = {}) => ({ id, no: 'MC-' + id, gn: 'عريس ' + id, hall: 'm', date: '2026-12-20', per: 'e', st: 'مبدئي', ...o });

test('an edited booking (list inside a list) is accepted by the real database in a transaction', async () => {
  await clear(); const b = bk('77', { amd: [{ n: 1, add: [['a', 1, 2, 2]], meta: [['d', 'x', 'y']] }] });
  await db.tx(async (t) => { await t.get('bookings/77'); t.set('bookings/77', b); return 'ok'; });
  assert.deepEqual(wrapDoc(await fs.doc('bookings/77').get()).data(), b);
});

test('slot key is hall_date_period', () => {
  assert.equal(slotKey({ hall: 'l', date: '2026-12-20', per: 'd' }), 'l_2026-12-20_d');
  assert.equal(slotKey({ date: '2026-12-20' }), 'm_2026-12-20_e');
});

test('a free slot is taken and written', async () => {
  await clear();
  assert.equal(await slotClaim(db, bk('1'), 'نسمة'), 'ok');
  const s = (await fs.doc('slots/m_2026-12-20_e').get()).data();
  assert.equal(s.bid, '1'); assert.equal(s.u, 'نسمة');
});

test('two devices at the same moment: only one gets the slot', async () => {
  await clear();
  const [a, b] = await Promise.all([slotClaim(db, bk('A')), slotClaim(db, bk('B'))]);
  const oks = [a, b].filter(r => r === 'ok');
  assert.equal(oks.length, 1, JSON.stringify([a, b]));
  const lost = [a, b].find(r => r !== 'ok');
  assert.match(lost.no, /^MC-(A|B)$/);
});

test('an active booking in the slot blocks another booking', async () => {
  await clear();
  await fs.doc('bookings/1').set(bk('1'));
  assert.equal(await slotClaim(db, bk('1')), 'ok');
  assert.deepEqual(await slotClaim(db, bk('2')), { no: 'MC-1', gn: 'عريس 1' });
  // the other period and the other hall stay free
  assert.equal(await slotClaim(db, bk('3', { per: 'd' })), 'ok');
  assert.equal(await slotClaim(db, bk('4', { hall: 'l' })), 'ok');
});

test('a cancelled or moved booking frees its slot', async () => {
  await clear();
  await fs.doc('bookings/1').set(bk('1'));
  await slotClaim(db, bk('1'));
  await fs.doc('bookings/1').set(bk('1', { st: 'ملغي' }));
  assert.equal(await slotClaim(db, bk('2')), 'ok');
  await fs.doc('bookings/2').set(bk('2', { date: '2026-12-21' }));
  assert.equal(await slotClaim(db, bk('3')), 'ok');
  assert.equal((await fs.doc('slots/m_2026-12-20_e').get()).data().bid, '3');
});

test('a slot still being saved from another device blocks for 30 minutes only', async () => {
  await clear();
  await fs.doc('slots/m_2026-12-20_e').set({ bid: 'X', no: 'MC-X', gn: 'x', at: new Date(Date.now() - 5 * 60e3).toISOString() });
  assert.deepEqual(await slotClaim(db, bk('2')), { no: 'MC-X', gn: 'x' });
  await fs.doc('slots/m_2026-12-20_e').set({ bid: 'X', no: 'MC-X', gn: 'x', at: new Date(Date.now() - 40 * 60e3).toISOString() });
  assert.equal(await slotClaim(db, bk('2')), 'ok');
});

test('the same booking saved again keeps its slot', async () => {
  await clear();
  await fs.doc('bookings/1').set(bk('1'));
  assert.equal(await slotClaim(db, bk('1')), 'ok');
  assert.equal(await slotClaim(db, bk('1')), 'ok');
});

test('a cancelled booking or a missing transaction helper writes nothing', async () => {
  await clear();
  assert.equal(await slotClaim(db, bk('1', { st: 'ملغي' })), 'ok');
  assert.equal(await slotClaim({}, bk('1')), 'ok');
  assert.equal(await slotClaim(null, bk('1')), 'ok');
  assert.equal((await fs.collection('slots').get()).size, 0);
});

test('no server answer gives "net" within the time limit', async () => {
  const slow = { tx: () => new Promise(() => {}) };
  const t0 = Date.now();
  assert.equal(await slotClaim(slow, bk('1'), '', 300), 'net');
  assert.ok(Date.now() - t0 < 2000);
  assert.equal(await slotClaim({ tx: async () => { throw new Error('unavailable') } }, bk('1')), 'net');
  const pd = Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied' });
  assert.equal(await slotClaim({ tx: async () => { throw pd } }, bk('1')), 'perm');
});

test('bookings are never changed by the lock', async () => {
  await clear();
  await fs.doc('bookings/1').set(bk('1'));
  const before = JSON.stringify((await fs.doc('bookings/1').get()).data());
  await slotClaim(db, bk('1')); await slotClaim(db, bk('2'));
  assert.equal(JSON.stringify((await fs.doc('bookings/1').get()).data()), before);
});

test.after(async () => { await app.delete(); });
