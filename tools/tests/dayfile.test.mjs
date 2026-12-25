// DAYFILE1/2 (2026-12-24, 25): the small day file for the owner's own PC. Off until switched on, owner only, local only, one way, and no client's personal details. Invented data only; totals, lines, gifts and receipts come from the app's real functions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, between, line } from './lib.mjs';
process.env.TZ = 'Africa/Cairo';
const src = HTML.slice(HTML.indexOf('/*DAYFILE1 '), HTML.indexOf('setTimeout(()=>{dfRun()'));
const biz = between('const HALLS={m:', 'const attDays=').slice(0, -'const attDays='.length), one = re => re.exec(HTML)[0];
const D = '2026-12-24', at = (hm, d = D) => new Date(`${d}T${hm}:00+02:00`).toISOString();
const STAFF = 'موظفة تجربة', OWN = 'المالك';
const PHONE = '01000000001', WHO = { gn: 'فلان التجريبي', gp: PHONE, gi: '29900000000001', bn: 'علانة المثالية', bp: '01000000002', gn2: 'ترتان الوهمي', gp2: '01000000003', bn2: '', wano: '+201000000004', notes: 'كلم فلان على ' + PHONE, discWhy: 'صاحب فلان التجريبي', evn: 'مناسبة فلان' };
const pay = (no, a, ts, o = {}) => ({ no, a, d: String(ts).slice(0, 10), mt: 'cash', ts, u: STAFF, ...o });
const amd = (hm, o) => ({ n: 1, d: D, ts: at(hm), by: STAFF, oldT: 0, newT: 0, add: [], rem: [], chg: [], meta: [], ...o });
function data() {
  return {
    CFG: { p1: 40, p2: 60, p3: 100, p4: 150, p5: 50, canSell: 15, watSell: 10, patSell: 3, chef: 500, mixS: 300, ses1: 700, ses2: 900, e1: 20, e2: 5, e3: 10 },
    ADS: [{ id: 'a1', n: 'مروحة تجربة', p: 500, c: 200, g: 'أخرى' }, { id: 'a2', n: 'تورتة هدية تجربة', p: 0, c: 700, cond: 'hosp', g: 'أخرى' }, { id: 'a3', n: 'فقرة فلان التجريبي', p: 400, c: 0, g: 'أخرى' }, { id: 'a4', n: 'بند ٠١٠٠-٠٠٠-٠٠٠١', p: 50, c: 0, g: 'أخرى' }],
    USR: [{ id: 'u1', n: STAFF, role: 'book', h: 'x' }], LOG: [], LOC: [], OTH: [], EMP: [{ id: 'e1', n: 'اسم عامل', t: 'd', h: 'm', c: 3, r: 200 }, { id: 'e2', n: 'اسم تاني', t: 'd', h: 'm', c: 1, r: 200, off: [{ d: D }] }, { id: 'e3', n: 'شهري', t: 'm', h: 'm' }],
    B: [
      // made on the day, with its deposit, a discount, a gift and extras
      { id: 'b1', no: 'MC-0901', cno: 'C-00901', ...WHO, hall: 'm', date: '2027-02-10', per: 'e', st: 'مؤكد', guests: 300, m3: 200, m1: 100, cans: 50, disc: 1000, cts: at('13:00'), cu: STAFF, adds: { a1: { q: 1, p: 500 }, a2: { q: 1, p: 0 }, a3: { q: 1, p: 400 }, a4: { q: 2, p: 50 } }, shows: [{ t: 'فقرة عمو فلان ' + PHONE, p: 250, c: 100 }], extras: [{ t: 'بوفيه من فلان', p: 600 }], pays: [pay('R-00901', 5000, at('13:01')), pay('R-00902', 3000, at('17:30'), { mt: 'insta' })] },
      // tonight's wedding, made earlier, edited today
      { id: 'b2', no: 'MC-0902', ...WHO, hall: 'm', date: D, per: 'e', st: 'مؤكد', guests: 320, m3: 210, m1: 100, cans: 40, po: { m1: 0, cans: 12 }, cts: at('12:00', '2026-12-01'), cu: STAFF, pays: [pay('R-00800', 9000, at('12:01', '2026-12-01'))],
        amd: [amd('15:20', { oldT: 46000, newT: 47500, add: [['مروحة تجربة', 1, 500, 500], ['كلام حر عن فلان ' + PHONE, 1, 250, 250]], rem: [['تصوير درون', 1, 900, 900]], chg: [['وجبة 3: كاملة', 200, 100, 20000, 210, 95, 19950]], meta: [['عدد المعازيم', '300', '320'], ['اسم العريس', 'فلان', 'ترتان'], ['هاتف العريس', PHONE, '01000000002'], ['ملاحظات', 'سر', 'سر تاني'], ['تاريخ الفرح', '2026-12-23', D], ['الفترة', 'نهاري', 'مسائي']] }), amd('15:20', { ts: at('15:20', '2026-12-20'), oldT: 1, newT: 40000 })] },
      // made and cancelled on the day
      { id: 'b3', no: 'LM-0903', ...WHO, hall: 'l', date: '2027-03-05', per: 'd', st: 'ملغي', guests: 100, m2: 100, disc: 200, cts: at('10:00'), cu: STAFF, pays: [pay('R-00903', 1000, at('10:00'))], cx: { d: D, why: 'فلان غيّر رأيه', back: 0, keep: 1000, ts: at('18:00'), u: OWN } },
      // free, on the day, nothing touched
      { id: 'b4', no: 'LM-0904', ...WHO, hall: 'l', date: D, per: 'd', st: 'مؤكد', free: true, freeAmt: 0, guests: 80, m2: 80, disc: 300, cts: at('10:00', '2026-12-02'), cu: STAFF, pays: [] },
      { id: 'b5', no: 'MC-0905', ...WHO, hall: 'm', date: '2027-04-01', per: 'e', st: 'مبدئي', guests: 200, cts: at('10:00', '2026-12-03'), cu: STAFF, disc: 700, discBy: OWN, discAt: at('14:10'), pays: [] },
      // nothing to do with this day
      { id: 'b6', no: 'MC-0906', ...WHO, hall: 'm', date: '2027-04-02', per: 'e', st: 'مؤكد', guests: 210, cts: at('10:00', '2026-12-04'), cu: STAFF, pays: [pay('R-00806', 4000, at('10:00', '2026-12-04'))] },
    ],
  };
}
const freeze = o => { if (o && typeof o == 'object') { Object.values(o).forEach(freeze); Object.freeze(o) } return o };
function rig(edit, env = {}) {
  const d = data(); if (edit) edit(d); freeze(d.B); freeze(d.USR); freeze(d.LOG);
  const st = { w: [], mk: [] };
  const base = {
    S: { owner: true }, OFF: () => false, window: { __mcDesk: {} }, wkOwnPc: () => true, localStorage: { getItem: k => k == 'mcdayfile' ? '1' : null },
    DESK: { fs: { mkdir: async p => st.mk.push(p), writeFile: async (p, x) => st.w.push([p, x]), readFile: async () => { if (env.missing) throw new Error('no'); return '{}' } } },
  };
  const quiet = () => 0, E = { setTimeout: quiet, setInterval: quiet, addEventListener: quiet, document: { addEventListener: quiet }, ...base, ...env.env, D: d };
  const f = new Function(...Object.keys(E), `const esc=s=>String(s),I=()=>'',LS={get:(k,x)=>x,set(){}},db=null,ntM=n=>String(n),meName=()=>'المالك';${biz}
${line('const ROLEN=')}
${one(/^const mrGifts=.*$/m)}
const logAll=()=>D.LOG;
Object.assign(CFG,D.CFG);B=D.B;ADS=D.ADS;USR=D.USR;LOC=D.LOC;OTH=D.OTH;EMP=D.EMP;PXH=D.PXH||[];
${src};return {dayFile,dfRun,dfHm,dfCan,total,paid,gross}`)(...Object.values(E));
  return { st, d, f, j: x => f.dayFile(x || D) };
}
const bk = (j, no) => j.bookings.find(b => b.booking == no), ch = (j, no) => j.changes.filter(c => c.booking == no);
const PERSONAL = ['فلان', 'علان', 'ترتان', 'اسم', 'التجريبي', 'الوهمي', 'سر', 'كلام', 'كلم', 'صاحب', 'رأيه', 'بوفيه', 'عمو', '0100', '٠١٠٠', '299000', '+20', 'C-00'];

test('no client name, phone, ID or note anywhere, even inside other fields', () => {
  const j = rig(d => {
    d.B[0].cu = 'فلان التجريبي ' + PHONE; d.B[1].amd[0].by = PHONE; d.B[0].pays[0].u = 'فلان'; d.B[0].pays[1].no = PHONE;
    d.B[4].no = PHONE; d.B[4].discBy = 'صاحب فلان'; d.B[2].date = 'يوم فلان'; d.B[2].cx.u = 'فلان';
    d.OTH.push({ id: 'o1', a: 700, d: D, mt: PHONE, cat: 'كلام فيه اسم', w: 'فلان', ref: PHONE, no: 'R-' + PHONE, ts: at('16:00'), u: PHONE });
    d.LOC.push({ id: 'l1', no: 'PH-0009', ...WHO, st: 'مؤكد', date: D, pays: [pay('R-00910', 800, at('16:30'), { u: 'فلان' })] });
    d.LOG.push({ t: at('19:00'), a: '🗑️ المالك مسح دفعة 900 ج (نقدي) إيصال R-00777 بتاريخ 2026-12-20', ref: 'فلان ' + PHONE, un: 'فلان' }, { t: at('19:01'), a: 'تعديل حجز – #MC-0901 فلان التجريبي', ref: 'MC-0901', un: OWN });
    d.USR.push({ id: 'u9', n: 'موظف ' + PHONE, role: 'book' });
  }).j(), t = JSON.stringify(j);
  for (const bad of PERSONAL) assert.ok(!t.includes(bad), bad + ' in ' + t);
  assert.ok(!/\d{7}/.test(t.replace(/\d{4}-\d\d-\d\d/g, '')), 'no long number'); assert.equal(j.receipts.length, 5);
  const keys = new Set(); JSON.stringify(j, (k, v) => { if (k && isNaN(k)) keys.add(k); return v });
  assert.deepEqual([...keys].sort(), ['amount', 'before_discount', 'booking', 'bookings', 'bookings_made', 'by', 'can_price', 'cans', 'changes', 'count', 'created', 'date', 'day', 'deliveries', 'deposit', 'discount', 'discounts', 'events', 'extras', 'field', 'from', 'gifts', 'guests', 'hall', 'item', 'kind', 'meal_price', 'meals', 'method', 'new', 'old', 'paid', 'period', 'price', 'qty', 'quotes', 'receipt', 'receipts', 'role', 'status', 't', 'to', 'tomorrow', 'type', 'wages', 'water']);
});
test('a booking made that day: date, hall, guests, meals, agreed price, deposit, discount, gifts and extras', () => {
  const r = rig(), b = bk(r.j(), 'MC-0901');
  // 25,000 hall + 100×40 + 200×100 + 50×15 cans + 500 + 400 + 2×50 + 250 + 600 = 51,600, less 1,000
  assert.deepEqual(b, { booking: 'MC-0901', created: '13:00', by: STAFF, status: 'confirmed', date: '2027-02-10', period: 'evening', hall: 'مراسي', guests: 300, meals: 300, price: 50600, before_discount: 51600, discount: 1000, deposit: 5000, paid: 8000,
    gifts: [{ item: 'تورتة هدية تجربة', qty: 1 }], extras: [{ item: 'بند إضافي', qty: 1, price: 250 }, { item: 'مروحة تجربة', qty: 1, price: 500 }, { item: 'بند إضافي', qty: 1, price: 400 }, { item: 'بند إضافي', qty: 2, price: 50 }, { item: 'كانزات إضافية', qty: 50, price: 15 }, { item: 'بند إضافي', qty: 1, price: 600 }] });
  assert.equal(b.price, r.f.total(r.d.B[0])); assert.equal(b.paid, r.f.paid(r.d.B[0]));
});
test('receipts: Cairo time of recording, amount, way of paying, booking, receipt number and who recorded it', () => {
  const r = rig(d => { d.OTH.push({ id: 'o1', a: 700, d: D, mt: 'insta', cat: 'x', ts: '2026-12-24T22:30:00Z', u: STAFF }); d.B[4].pays = [{ no: 'R-00950', a: 1, d: D, mt: 'cash' }] }), j = r.j();
  assert.deepEqual(j.receipts, [{ t: '10:00', amount: 1000, kind: 'cash', method: 'cash', type: 'booking', receipt: 'R-00903', booking: 'LM-0903', by: STAFF }, { t: '13:01', amount: 5000, kind: 'cash', method: 'cash', type: 'booking', receipt: 'R-00901', booking: 'MC-0901', by: STAFF }, { t: '17:30', amount: 3000, kind: 'other', method: 'insta', type: 'booking', receipt: 'R-00902', booking: 'MC-0901', by: STAFF }]); // a payment with no time is left out
  assert.deepEqual(r.j('2026-12-25').receipts, [{ t: '00:30', amount: 700, kind: 'other', method: 'insta', type: 'other_income', by: STAFF }]); // 22:30Z is already the 25th in Cairo
});
test('one payment split over both halls is one receipt with its full amount and both booking numbers', () => {
  const j = rig(d => { d.B[0].pays = [pay('R-00901', 3000, at('13:01'), { sp: 'b2', tot: 5000, spn: 'R-00960' })]; d.B[1].pays = [pay('R-00960', 2000, at('13:01'), { sp: 'b1', tot: 5000, spn: 'R-00901' })] }).j();
  assert.deepEqual(j.receipts.filter(x => x.t == '13:01'), [{ t: '13:01', amount: 5000, kind: 'cash', method: 'cash', type: 'booking', receipt: 'R-00901', booking: 'MC-0901', booking2: 'MC-0902', by: STAFF }]);
});
test('an edited booking: each change with old, new, time and who; names, phones and notes are not even mentioned', () => {
  const j = rig().j(), c = ch(j, 'MC-0902'), x = { t: '15:20', booking: 'MC-0902' };
  assert.deepEqual(c, [
    { ...x, field: 'price', old: 46000, new: 47500 }, { ...x, field: 'guests', old: 300, new: 320 }, { ...x, field: 'event_date', old: '2026-12-23', new: D }, { ...x, field: 'period', old: 'day', new: 'evening' },
    { ...x, field: 'item_qty', item: 'مروحة تجربة', old: 0, new: 1, price: 500 }, { ...x, field: 'item_qty', item: 'بند إضافي', old: 0, new: 1, price: 250 }, { ...x, field: 'item_qty', item: 'تصوير درون', old: 1, new: 0, price: 900 },
    { ...x, field: 'item_qty', item: 'وجبة 3: كاملة', old: 200, new: 210, price: 95 }, { ...x, field: 'item_price', item: 'وجبة 3: كاملة', old: 100, new: 95 },
  ].map(o => ({ ...o, by: STAFF })));
  assert.ok(bk(j, 'MC-0902') && !bk(j, 'MC-0902').created, 'touched, not made, that day'); assert.deepEqual(bk(j, 'MC-0902').gifts, [{ item: 'قطعة جاتوه', qty: 100 }]);
  assert.deepEqual(rig().j('2026-12-20').changes.map(z => [z.field, z.new]), [['price', 40000]]);
});
test('an edited or removed receipt keeps the old figure', () => {
  const j = rig(d => {
    d.B[5].pays[0] = { ...d.B[5].pays[0], a: 3500, mt: 'insta', hx: [{ ts: at('11:00'), u: OWN, old: { a: 4000, mt: 'cash', d: '2026-12-04' } }, { ts: at('11:30'), u: OWN, old: { a: 3800, mt: 'cash', d: '2026-12-04' } }] };
    d.LOG.push({ t: at('19:00'), a: '🗑️ المالك مسح دفعة 2,900 ج (نقدي) إيصال R-00777 بتاريخ 2026-12-20', ref: 'MC-0906', un: OWN });
  }).j(), x = { booking: 'MC-0906', receipt: 'R-00806', by: OWN };
  assert.deepEqual(ch(j, 'MC-0906'), [{ t: '11:00', ...x, field: 'receipt_amount', old: 4000, new: 3800 }, { t: '11:30', ...x, field: 'receipt_amount', old: 3800, new: 3500 }, { t: '11:30', ...x, field: 'receipt_method', old: 'cash', new: 'insta' }, { t: '19:00', ...x, receipt: 'R-00777', field: 'receipt_removed', old: 2900, new: 0 }]);
  assert.equal(bk(j, 'MC-0906').paid, 3500); assert.ok(!j.receipts.some(r => r.receipt == 'R-00806'), 'it was received on another day');
});
test('a cancelled booking stays visible as cancelled, with its receipt; its discount and event are not counted', () => {
  const j = rig().j(), b = bk(j, 'LM-0903');
  assert.equal(b.status, 'cancelled'); assert.equal(b.deposit, 1000); assert.deepEqual(ch(j, 'LM-0903'), [{ t: '18:00', booking: 'LM-0903', field: 'status', new: 'cancelled', by: OWN }]);
  assert.ok(!j.discounts.some(x => x.booking == 'LM-0903')); assert.deepEqual(j.bookings_made, [{ t: '10:00', booking: 'LM-0903', by: STAFF }, { t: '13:00', booking: 'MC-0901', by: STAFF }]);
  assert.ok(!rig(d => { d.B[1].st = 'ملغي' }).j().events.some(e => e.booking == 'MC-0902'));
});
test('the owner\'s decisions: discount, gift and free price, with the result and no invented old value', () => {
  const j = rig(d => { Object.assign(d.B[5], { giftAt: at('12:00'), giftBy: OWN, giftOk: 0 }); Object.assign(d.B[3], { freeAt: at('12:30'), freeBy: OWN, freeAmt: 2000 }) }).j();
  assert.deepEqual(j.discounts, [{ t: '13:00', amount: 1000, booking: 'MC-0901' }, { t: '14:10', amount: 700, booking: 'MC-0905', by: OWN }]);
  assert.deepEqual(ch(j, 'MC-0905'), [{ t: '14:10', booking: 'MC-0905', field: 'discount', new: 700, by: OWN }]); assert.deepEqual(ch(j, 'MC-0906'), [{ t: '12:00', booking: 'MC-0906', field: 'gift', new: 'refused', by: OWN }]);
  const f = bk(j, 'LM-0904'); assert.equal(f.free, true); assert.equal(f.price, 2000); assert.equal(f.discount, 0); assert.deepEqual(ch(j, 'LM-0904'), [{ t: '12:30', booking: 'LM-0904', field: 'free_price', new: 2000, by: OWN }]);
});
test('tonight\'s events keep the shape the camera program already reads', () => {
  const j = rig().j();
  assert.deepEqual(j.events, [{ hall: 'مراسي', booking: 'MC-0902', from: '18:00', to: '22:00', guests: 320, meals: 310, cans: 250, meal_price: 68, can_price: 12, water: 42 }, { hall: 'لامور', booking: 'LM-0904', from: '13:00', to: '17:00', guests: 80, meals: 80, cans: 80, meal_price: 60, can_price: 15, water: 0 }]);
  assert.deepEqual(rig().j('2026-12-23').tomorrow.map(e => [e.hall, e.booking, e.from, e.cans, e.water]), [['مراسي', 'MC-0902', '18:00', 250, 42], ['لامور', 'LM-0904', '13:00', 80, 0]]);
  assert.deepEqual(j.wages, [{ role: 'عمال اليومية', hall: 'مراسي', count: 3 }]);
});
test('after a price change an old booking keeps the price it was made at, here too', () => {
  const up = d => { d.CFG.p3 = 130; d.CFG.canSell = 20; d.PXH = [{ id: 'h1', k: 'c.p3', v: 100, to: at('09:00'), d: D }, { id: 'h2', k: 'c.canSell', v: 15, to: at('09:00'), d: D }] };
  const ev = no => rig(up).j().events.find(e => e.booking == no); assert.equal(ev('MC-0902').meal_price, 68); assert.equal(ev('LM-0904').can_price, 15);
});
test('an empty day, and a booking with almost nothing in it', () => {
  assert.deepEqual(rig().j('2026-11-01'), { day: '2026-11-01', receipts: [], discounts: [], bookings_made: [], bookings: [], changes: [], quotes: [], events: [], tomorrow: [], wages: [], deliveries: [] });
  const j = rig(d => { d.B.push({ id: 'z', no: 'MC-0999', cts: at('09:00') }) }).j(); assert.equal(bk(j, 'MC-0999').deposit, 0); assert.equal(bk(j, 'MC-0999').date, null);
});
test('writes today and yesterday in one local folder, and again only when something changed; the system\'s own data is untouched', async () => {
  const r = rig(), was = JSON.stringify(r.d); assert.equal(await r.f.dfRun(), 'ok'); assert.equal(r.st.w.length, 2);
  assert.ok(r.st.w.every(([p]) => /^~\/AppData\/Local\/HallWatch\/from-system\/\d{4}-\d\d-\d\d\.json$/.test(p))); await r.f.dfRun(); assert.equal(r.st.w.length, 2);
  r.j(); assert.equal(JSON.stringify(r.d), was);
});
test('writes nothing: switched off, staff, another PC, a browser, an offline copy, nothing loaded yet, or the program not installed', async () => {
  for (const env of [{ localStorage: { getItem: () => null } }, { S: { owner: false } }, { S: { owner: false, asOwn: 1 } }, { wkOwnPc: () => false }, { window: {} }, { OFF: () => true }, { DESK: null }]) { const { st, f } = rig(null, { env }); assert.equal(await f.dfRun(), ''); assert.equal(st.w.length + st.mk.length, 0) }
  { const { st, f } = rig(d => { d.B = [] }); assert.equal(await f.dfRun(), ''); assert.equal(st.w.length, 0) }
  const { st, f } = rig(null, { missing: 1 }); assert.equal(await f.dfRun(), 'none'); assert.equal(st.w.length + st.mk.length, 0);
});
test('one way: the block saves nothing to the system, asks the server for nothing and sends nothing', () => {
  for (const bad of ['db.', 'db)', 'sv(', 'put(', 'fetch(', 'childProcess', 'lg(', 'diagPut', 'XMLHttp', 'sendBeacon', 'setItem', '.collection', '.push({...b', 'editsRep', 'mrAud', 'drLoad', 'logOlder']) assert.ok(!src.includes(bad), bad);
  assert.equal(HTML.split("'mcdayfile'").length - 1, 2, 'the switch is read in one place and set in one place (the owner\'s settings)');
});
