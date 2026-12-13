// READ-ONLY: phone connection reports (diag/ph_*) + app version docs. No names/phones/amounts printed (public repo).
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const s = await db.collection('diag').get();
const ph = s.docs.filter(d => d.id.startsWith('ph_')).sort((a, b) => b.updateTime.toMillis() - a.updateTime.toMillis()).slice(0, 3);
for (const d of ph) {
  let j = {}; try { j = JSON.parse(d.data().j || '{}') } catch (_) {}
  const st = j.st && typeof j.st == 'object' ? { mode: j.st.mode, ready: j.st.ready, owner: j.st.owner, asOwn: j.st.asOwn, slow: j.st.slow, route: j.st.route, modal: j.st.modal } : j.st;
  console.log(d.id, d.updateTime.toDate().toISOString(), JSON.stringify({ at: j.at, up: j.up, ua: (j.ua || '').slice(0, 60), fix: j.fix, mode: j.mode, stuck: j.stuck, hang: j.hang, hangs: j.hangs, rs: j.rs, alsv: j.authls, boot: j.boot, srv: j.srv, live: j.live, kick: j.kick, vis: j.vis, stage: j.stage, standalone: j.standalone, appv: j.appv, st, errs: j.errs }));
}
for (const id of ['appver']) { const d = await db.doc('diag/' + id).get(); console.log(id, JSON.stringify(d.data())) }
console.log('pres', JSON.stringify((await db.collection('presence').get()).docs.map(d=>({id:d.id.slice(0,6),t:d.updateTime.toDate().toISOString()}))))
// run 1797186160
