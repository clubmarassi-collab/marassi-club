// READ-ONLY: when was one booking created. No names/phones/amounts printed (public repo).
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const NO = 'MC-0043';
const s = await db.collection('bookings').get();
const hits = s.docs.filter(d => { const x = d.data(); return x.no == NO || x.prevNo == NO });
const mask = (t, x) => { t = String(t || ''); for (const k of ['gn', 'bn', 'gn2', 'bn2']) if (x[k] && String(x[k]).length > 2) t = t.split(String(x[k])).join('«اسم»'); return t.replace(/\d[\d\s,.]{4,}\d/g, '#').slice(0, 140) };
for (const d of hits) {
  const x = d.data();
  console.log('DOC', d.id, 'created', d.createTime.toDate().toISOString(), 'updated', d.updateTime.toDate().toISOString());
  console.log(JSON.stringify({ no: x.no, prevNo: x.prevNo, hall: x.hall, date: x.date, cd: x.cd, cts: x.cts, cu: x.cu, cno: x.cno, st: x.st, src: x.src, imp: x.imp }));
  (x.pays || []).forEach(p => console.log('PAY', JSON.stringify({ no: p.no, d: p.d, ts: p.ts, u: p.u, mt: p.mt })));
  (x.amd || []).forEach(a => console.log('AMD', JSON.stringify({ d: a.d, ts: a.ts, u: a.u, sx: a.sx })));
  const all = [];
  for (const c of ['log', 'audit']) {
    const q = await db.collection(c).get();
    q.docs.forEach(e => { const y = e.data(); const js = JSON.stringify(y); if (js.includes(d.id) || js.includes(NO)) all.push([y.t || e.createTime.toDate().toISOString(), c, y.un || y.u || '', mask(y.a || y.ti || y.k || '', x)]) });
  }
  all.sort((a, b) => a[0] < b[0] ? -1 : 1).forEach(r => console.log('EV', r.join(' | ')));
  // other bookings with same cd, to see if 19-11 is a common default
  const sameCd = s.docs.map(z => z.data()).filter(z => z.cd == x.cd).map(z => z.no + ' cts=' + (z.cts || '').slice(0, 10) + ' cu=' + (z.cu || ''));
  console.log('SAME_CD', x.cd, sameCd.length, sameCd.join(', '));
}
console.log('found', hits.length);
