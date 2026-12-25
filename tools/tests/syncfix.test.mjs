// 2026-12-18 sync + printer fix: second road for stuck saves, outbox never removes the wrong save, printer waiting list.
import test from 'node:test';
import A from 'node:assert/strict';
import { between, HTML } from './lib.mjs';

const MERGE = between('function obxMerge(c,d,base,mine,srv)', 'm.forEach(x=>{const k=obxK(x);if(seen.has(k))return;if(b&&BM.has(k))return;out.push(x)});return out}');
const REST = between('const OBXR_V=1', "return OBX_NM[o.c]||'بيانات'}catch(_){return 'بيانات'}}");
const FLUSH = between('let obxBusy=false,obxRo=false;', 'finally{obxBusy=false;try{netBar()}catch(_){}}}');
const PRNQ = between("const PRNQ_K='mcprnq';", 'finally{prnqRun.busy=0}}');

function env(fetchImpl, extra = {}) {
  const LS = new Map();
  const g = {
    localStorage: { getItem: k => LS.has(k) ? LS.get(k) : null, setItem: (k, v) => LS.set(k, String(v)), removeItem: k => LS.delete(k) },
    navigator: { onLine: true }, fetch: fetchImpl, AbortController, setTimeout: () => 0, clearTimeout: () => {},
    firebase: { auth: () => ({ currentUser: { getIdToken: async () => 'TK' } }), app: () => ({ options: { projectId: 'marassi-app' } }) },
    netBar: () => {}, obxIdle: () => false, awDiag: () => {}, B: [], location: { reload() {} }, ...extra };
  const names = Object.keys(g);
  const f = new Function(...names, MERGE + '\n' + REST + '\nreturn {fsTo,fsFrom,obxRestTry,OBXR,obxName};');
  return { ...f(...names.map(n => g[n])), LS };
}
const res = (status, body) => ({ status, ok: status >= 200 && status < 300, json: async () => body });

test('values go to the web address and come back the same', () => {
  const { fsTo, fsFrom } = env(async () => res(200, {}));
  const v = { a: 1, b: 2.5, c: 'x', d: null, e: true, f: [1, 'y', { z: -3 }], g: {}, h: [], i: 2 ** 60 };
  A.deepStrictEqual(fsFrom(fsTo(v)), { ...v, i: 2 ** 60 });
  A.deepStrictEqual(fsTo(7), { integerValue: '7' });
  A.deepStrictEqual(fsTo(0.1), { doubleValue: 0.1 });
  // a type this app never writes itself (a server time) is kept exactly as it was
  const ts = { timestampValue: '2026-12-18T10:00:00Z' };
  A.deepStrictEqual(fsTo(fsFrom(ts)), ts);
});

test('stuck save: reads server copy, merges only this device\'s change, writes only if nobody saved in between', async () => {
  const calls = [];
  const srv = { fields: { j: { stringValue: JSON.stringify([{ id: 1, a: 11 }, { id: 3, a: 4 }]) } }, updateTime: '2026-12-18T18:40:00.123456Z' };
  const { obxRestTry } = env(async (url, opt) => { calls.push([url, opt.method || 'GET', opt.body]); return (opt.method ? res(200, {}) : res(200, srv)); });
  const o = { c: 'costs', d: 'exg', b: { j: JSON.stringify([{ id: 1, a: 10 }]) }, v: { j: JSON.stringify([{ id: 1, a: 10 }, { id: 9, a: 7 }]) }, tr: 2 };
  A.equal(await obxRestTry(o), true);
  A.equal(calls.length, 2);
  A.match(calls[0][0], /projects\/marassi-app\/databases\/\(default\)\/documents\/costs\/exg$/);
  A.equal(calls[1][1], 'POST'); A.match(calls[1][0], /projects\/marassi-app\/databases\/\(default\)\/documents:commit$/);
  const w = JSON.parse(calls[1][2]).writes; A.equal(w.length, 1); A.deepStrictEqual(w[0].currentDocument, { updateTime: '2026-12-18T18:40:00.123456Z' }); A.equal(w[0].update.name, 'projects/marassi-app/databases/(default)/documents/costs/exg');
  A.deepStrictEqual(JSON.parse(w[0].update.fields.j.stringValue), [{ id: 1, a: 11 }, { id: 3, a: 4 }, { id: 9, a: 7 }]);
});

test('someone saved in between → read again and merge again (no overwrite)', async () => {
  let n = 0; const seen = [];
  const { obxRestTry } = env(async (url, opt) => {
    if (!opt.method) { n++; return res(200, { fields: { x: { integerValue: String(n) } }, updateTime: 't' + n }); }
    seen.push(opt.body); return seen.length == 1 ? res(400, {}) : res(200, {});
  });
  A.equal(await obxRestTry({ c: 'diag', d: 'wapull_last', b: null, v: { r: 'nodesk' }, tr: 3 }), true);
  A.equal(n, 2); A.equal(JSON.parse(seen[1]).writes[0].currentDocument.updateTime, 't2');
});

test('new document uses «must not exist yet»; delete of a missing document counts as done', async () => {
  const urls = [];
  const { obxRestTry } = env(async (url, opt) => { urls.push(opt.method || 'GET'); if (!opt.method) return res(404, {}); A.deepStrictEqual(JSON.parse(opt.body).writes[0].currentDocument, { exists: false }); return res(200, {}); });
  A.equal(await obxRestTry({ c: 'diag', d: 'x', v: { a: 1 }, tr: 2 }), true);
  A.deepStrictEqual(urls, ['GET', 'POST']);
  const e2 = env(async () => res(404, {}));
  A.equal(await e2.obxRestTry({ c: 'bookings', d: 'b1', del: true, tr: 2 }), true);
});

test('daily free limit used up (429): save stays, tries again only after 10 min', async () => {
  let n = 0; const e = env(async () => { n++; return res(429, {}); });
  A.equal(await e.obxRestTry({ c: 'diag', d: 'x', v: {}, tr: 2 }), false);
  A.ok(e.OBXR.quota > 0);
  A.equal(await e.obxRestTry({ c: 'diag', d: 'x', v: {}, tr: 3 }), false);
  A.equal(n, 1);
});

test('outbox: a save that finishes after the list changed removes ITSELF, never another waiting save', async () => {
  // A (waiting), C (being sent). While C waits on the server, the user saves B again → B moves to the end.
  const store = new Map();
  let release; const gate = new Promise(r => release = r);
  const db = { collection: c => ({ doc: d => ({ set: v => (d == 'C' ? gate : Promise.resolve()).then(() => store.set(c + '/' + d, v)), delete: () => Promise.resolve(), get: async () => ({ exists: false }) }) }) };
  const now = Date.now();
  const OBX = [{ c: 'k', d: 'A', v: 1, t: now, tr: 3, na: now + 1e9 }, { c: 'k', d: 'B', v: 2, t: now, tr: 3, na: now + 1e9 }, { c: 'k', d: 'C', v: 3, t: now }];
  const g = { OBX, db, window: {}, obxSave() {}, tmo: p => p, obxMerge: (c, d, b, m) => m, awDiag() {}, obxHeal() {}, obxRestTry: async () => false, diagPut() {}, devKey: () => 'x', toast() {}, netBar() {}, S: {}, paintShell() {}, Date };
  const names = Object.keys(g);
  const { obxFlush } = new Function(...names, FLUSH + '\nreturn {obxFlush};')(...names.map(n => g[n]));
  const run = obxFlush();
  await new Promise(r => setImmediate(r));
  // dbw for B while C is in flight: B (index 1) removed, new B pushed at the end
  OBX.splice(1, 1); OBX.push({ c: 'k', d: 'B', v: 22, t: Date.now() });
  release(); await run;
  A.equal(store.get('k/C'), 3);
  A.equal(store.get('k/B'), 22, 'the new save of B went out');
  A.deepStrictEqual(OBX.map(o => o.d), ['A'], 'only A (still backing off) waits');
});

test('outbox: a stuck save that goes by the second road leaves the list', async () => {
  const db = { collection: () => ({ doc: () => ({ set: () => new Promise(() => {}), get: async () => ({ exists: false }) }) }) };
  const OBX = [{ c: 'diag', d: 'wapull_last', v: { r: 1 }, t: Date.now() - 60e3, tr: 1 }];
  const g = { OBX, db, window: {}, obxSave() {}, tmo: () => Promise.reject({ code: 'timeout' }), obxMerge: (c, d, b, m) => m, awDiag() {}, obxHeal() {}, obxRestTry: async o => o.tr >= 2, diagPut() {}, devKey: () => 'x', toast() {}, netBar() {}, S: {}, paintShell() {}, Date };
  const names = Object.keys(g);
  const { obxFlush } = new Function(...names, FLUSH + '\nreturn {obxFlush};')(...names.map(n => g[n]));
  await obxFlush();
  A.equal(OBX.length, 0);
});

test('stuck-save bar: internal notes never alarm staff; names are plain words', () => {
  const nb = HTML.slice(HTML.indexOf('function netBar(){'), HTML.indexOf('\n', HTML.indexOf('function netBar(){')));
  A.match(nb, /o\.c!='diag'/);
  A.doesNotMatch(nb, /String\(o\.d\)\.slice\(-6\)/);
  A.match(HTML, /OBX\.some\(o=>o&&o\.c!='diag'\)\)return;\/\* never while a save is still waiting/);
});

test('printer waiting list: 15 min only, printing by hand cancels the waiting copy', () => {
  const LS = new Map(); let t = 1_000_000;
  const g = { localStorage: { getItem: k => LS.get(k) ?? null, setItem: (k, v) => LS.set(k, v) }, Date: { now: () => t } };
  const names = Object.keys(g);
  const q = new Function(...names, PRNQ + '\nreturn {prnqGet,prnqAdd,prnqDrop};')(...names.map(n => g[n]));
  q.prnqAdd(['p1.png'], 'R-00184'); q.prnqAdd(['p2.png'], 'MC-0033');
  A.equal(q.prnqGet().length, 2);
  q.prnqAdd(['p3.png'], 'R-00184');                 // same paper failed again → one copy only
  A.deepStrictEqual(q.prnqGet().map(x => x.k), ['MC-0033', 'R-00184']);
  q.prnqDrop('MC-0033');                            // staff printed it by hand
  A.deepStrictEqual(q.prnqGet().map(x => x.k), ['R-00184']);
  t += 16 * 60e3;                                   // older than 15 min → never printed
  A.equal(q.prnqGet().length, 0);
});

test('printer check wakes the printer before calling it off, and needs two misses', () => {
  const chk = between('const PRN_CHK=', '\nasync function prnHealth');
  A.match(chk, /Send-Wol/); A.match(chk, /Knock 80/); A.match(chk, /Get-NetNeighbor/);
  const ph = between('async function prnHealth(force){', 'setTimeout(()=>prnHealth(false),60e3);');
  A.match(ph, /force\|\|\(PRNH\.miss>=2&&prnqGet\(\)\.length\)/); // 20/12: two misses AND a failed print waiting
  A.match(ph, /PRNH\.miss\?60e3:5\*60e3/);
  A.match(ph, /prnqRun\(\)/);
});
