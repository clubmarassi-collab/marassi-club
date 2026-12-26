// Made-up bookings and money for the pictures and tests of the owner's «مراجعة الفلوس» screen. No real name, number or amount.
export function sample(now = Date.now()) {
  // the times start from the same Cairo day as the dates (from the UTC day, the tests failed every night between 00:00 and 02:00 in Cairo)
  const T = new Date(now).toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }), iso = (days, h = 13, m = 0) => { const x = new Date(T + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + days); x.setUTCHours(h - 2, m, 0, 0); return x.toISOString() }, add = n => { const x = new Date(T + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10) };
  const S1 = 'موظفة الحجوزات', S2 = 'المحاسبة', mo = +add(40).slice(5, 7), other = mo % 12 + 1;
  const ph = i => '0100000' + String(1000 + i), bk = (i, o) => ({ id: 'b' + i, no: (o.hall == 'l' ? 'LM-' : 'MC-') + String(9000 + i), cno: 'C-' + (900 + i), hall: 'm', per: 'e', st: 'مؤكد', guests: 200, cu: S1, cts: iso(-10, 14), gp: ph(i), bp: ph(i + 50), pays: [], disc: 0, ...o });
  const pay = (n, d, a, o = {}) => ({ no: 'R-' + String(n).padStart(5, '0'), d: add(d), a, mt: 'cash', ts: iso(d, 15, n % 60), u: S1, ...o });
  const ADS = [{ id: 'gph', n: 'سيشن هدية', p: 0, c: 700, cond: 'hosp', g: 'هدايا', sp: 's1' }, { id: 'gcake', n: 'تورتة هدية', p: 0, c: 450, cond: 'hosp', g: 'هدايا', mo: [other], sp: 's3' }, { id: 'a_sf', n: 'شو فاير', p: 300, c: 100, g: 'أخرى' }];
  const B = [
    bk(1, { gn: 'أحمد', bn: 'منى', date: add(40), m2: 200, adds: { gph: { q: 1, p: 0 } }, pays: [pay(101, -10, 15000)] }),
    bk(2, { gn: 'كريم', bn: 'سارة', date: add(41), cans: 10, adds: { gph: { q: 1, p: 0 } }, pays: [pay(102, -9, 15000)], cts: iso(-9, 14) }),
    bk(3, { gn: 'يوسف', bn: 'هبة', date: add(44), adds: { gph: { q: 1, p: 0 } }, pays: [pay(103, -8, 12000)], cts: iso(-8, 12), disc: 3000, discWhy: 'قريب عميل قديم' }),
    bk(4, { gn: 'عمر', bn: 'نور', date: add(50), m2: 250, disc: 5000, discWhy: 'حجز القاعتين', discBy: 'المالك', discAt: iso(-7), discOk: 1, pays: [pay(104, -7, 20000, { mt: 'insta' })], cts: iso(-7, 11) }),
    bk(5, { gn: 'حسن', bn: 'ريم', date: add(3), disc: 5000, discWhy: 'اتفاق', pays: [pay(105, -6, 19000, { hx: [{ ts: iso(-5, 18), u: 'المالك', old: { a: 20000, d: add(-6), mt: 'cash' } }] })], cts: iso(-6, 11) }),
    bk(6, { gn: 'علي', bn: 'دينا', date: add(-2), pays: [pay(106, -20, 15000), pay(110, -1, 5000)], cts: iso(-20) }),
    bk(7, { gn: 'طارق', bn: 'مريم', date: add(60), hall: 'l', m2: 150, pays: [pay(107, -4, 10000)], cts: iso(-4), amd: [{ n: 1, d: add(-2), ts: iso(-2, 16), by: S1, oldT: 32000, newT: 26000, add: [], rem: [], chg: [['وجبة 2: جاتوه + كانز', 300, 40, 12000, 150, 40, 6000]], meta: [] }] }),
    bk(8, { gn: 'خالد', bn: 'آية', date: add(70), pays: [pay(109, -3, 8000, { d: add(-6) })], cts: iso(-3) }),
  ];
  const sent = {}; for (const [b, p] of [['b1', 101], ['b2', 102], ['b4', 104], ['b5', 105], ['b6', 106], ['b7', 107]]) sent['awr|' + b + '|R-00' + p] = { ts: iso(-5, 9) };
  const D = add(-1), D2 = add(-3);
  return {
    T, S1, S2, B, ADS, NTF: sent, SEQ: { c: 908, i: 110, o: 12 }, C: {}, CFG: { p2: 40, e1: 10 },
    SUP: [{ id: 's1', n: 'المصور' }, { id: 's3', n: 'محل الحلويات' }], EMP: [{ id: 'e1', n: S2, t: 'm', r: 6000 }, { id: 'e2', n: S1, t: 'm', r: 7000 }],
    EXG: [{ id: 'x1', no: 'V-00010', d: add(-4), cat: 'مصاريف إدارية', i: '', a: 650, mt: 'cash', u: S2, ts: iso(-4) }, { id: 'x2', no: 'V-00012', d: add(-12), cat: 'كهرباء', i: 'فاتورة', a: 900, mt: 'cash', u: S2, ts: iso(-3) }],
    CLS: [{ d: D2, v: 2, c: { cash: 8000 }, sys: { cash: 8000 }, df: { cash: 0 }, u: S2, ts: iso(-3, 23) }, { d: D, v: 2, c: { cash: 4500 }, sys: { cash: 5000 }, df: { cash: -500 }, u: S2, ts: iso(-1, 23) }],
    CUS: [{ id: 'c1', k: 'out', d: add(-2), a: 7800, sa: 8000, u: S2, ts: iso(-2, 20) }],
    logs: [{ t: iso(-5, 18), a: 'المالك عدّل إيصال R-00105: 20,000 بقى 19,000', ref: 'MC-9005', un: 'المالك', dv: 'Windows Chrome — جهاز الحجوزات' }, { t: iso(-2, 12, 40), a: '🗑️ مسح دفعة R-00108 – 2,000 – MC-9008', ref: 'MC-9008', un: 'المالك', dv: 'Windows Chrome — جهاز المالك' }],
    audit: [{ t: iso(-2, 16, 20), c: 'costs', d: 'sup', un: S2, role: 'acc', dv: 'Windows Chrome', ch: [{ p: '[id:s1].pays[no:V-00011]', o: JSON.stringify({ n: 'دفعة للمصور', a: 1400 }), n: null }] }, { t: iso(-3, 16, 20), c: 'costs', d: 'emp', un: S2, role: 'acc', dv: 'Windows Chrome', ch: [{ p: '[id:e3].r', o: '250', n: '300' }] }],
  };
}
