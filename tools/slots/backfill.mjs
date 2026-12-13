// One-off (owner approved 2026-12-13, card «أنفّذ الخطة دي عشان تقفل الحجز المزدوج خالص؟» → «نفّذ الخطة كلها»):
// write the server slot lock slots/<hall>_<date>_<d|e> for every active booking from today on that has none yet,
// so bookings made before the lock (Dec 11) are covered too.
// ADD-ONLY: create() never overwrites an existing slot; nothing is deleted; bookings are not touched.
// Two active bookings on one slot are NOT locked, only counted (the owner gets an alert in the app).
// Prints counts only — no names, phones or amounts (public repo).
// Owner (2026-12-13): FIRST run mode=list — prints every pair on the same hall + day + period (booking numbers/date only)
// and writes nothing. mode=write only after the owner has seen that list.
// Usage: node backfill.mjs <backup-out.json> list|write
import { writeFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const slotKey = (x) => (x.hall || 'm') + '_' + x.date + '_' + (x.per == 'd' ? 'd' : 'e');
const MODE = process.argv[3] === 'write' ? 'write' : 'list';
const today = new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10); // Cairo (UTC+2)

const [bs, ss] = await Promise.all([db.collection('bookings').get(), db.collection('slots').get()]);
if (!bs.size) throw new Error('no bookings read: stopping');
writeFileSync(process.argv[2], JSON.stringify({
  at: new Date().toISOString(),
  bookings: bs.docs.map((d) => ({ id: d.id, data: d.data() })),
  slots: ss.docs.map((d) => ({ id: d.id, data: d.data() })),
}));
const slots = new Map(ss.docs.map((d) => [d.id, d.data()]));
const groups = new Map();
const all = new Map();
for (const d of bs.docs) {
  const b = { ...d.data(), id: d.data().id || d.id };
  if (b.st == 'ملغي' || !b.date) continue;
  const ka = slotKey(b); if (!all.has(ka)) all.set(ka, []); all.get(ka).push(b);
  if (b.date < today) continue;
  const k = slotKey(b);
  if (!groups.has(k)) groups.set(k, []);
  groups.get(k).push(b);
}
const pairs = [...all].filter(([, L]) => L.length > 1).map(([k, L]) => ({ slot: k, past: L[0].date < today, bookings: L.map((b) => b.no || b.id) }));
if (MODE === 'list') {
  const missing = [...groups].filter(([k, L]) => L.length === 1 && !slots.has(k)).length;
  console.log(JSON.stringify({ mode: 'list', bookings: bs.size, upcoming_slots: groups.size, upcoming_without_lock: missing, same_slot_pairs: pairs }, null, 1));
  process.exit(0);
}
const res = { bookings: bs.size, upcoming_active: 0, slots_before: ss.size, created: 0, already_ok: 0, duplicates: 0, slot_points_elsewhere: 0 };
for (const [k, L] of groups) {
  res.upcoming_active += L.length;
  if (L.length > 1) { res.duplicates++; continue; }
  const b = L[0], s = slots.get(k);
  if (s) { if (s.bid == b.id) res.already_ok++; else res.slot_points_elsewhere++; continue; }
  try {
    await db.doc('slots/' + k).create({ bid: b.id, no: b.no || '', gn: b.gn || '', at: new Date().toISOString(), u: 'backfill' });
    res.created++;
  } catch (e) {
    if (e && e.code === 6) res.already_ok++; else throw e; // 6 = ALREADY_EXISTS (saved from a device meanwhile)
  }
}
await db.collection('log').doc('slots_' + Date.now()).set({ t: new Date().toISOString(), a: '🔒 تسجيل الحجوزات الجاية في قفل منع الحجز المزدوج: ' + res.created + ' ميعاد' + (res.duplicates ? ' • فيه ' + res.duplicates + ' ميعاد عليه حجزين — راجعهم' : ''), ref: '', u: '', un: 'السيستم (بطلب المالك)', dv: 'server' });
console.log(JSON.stringify({ mode: 'write', ...res, same_slot_pairs: pairs }, null, 1));
