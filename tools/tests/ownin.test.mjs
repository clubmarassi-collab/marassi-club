// OWNIN1: the owner's sign-in rests after 5 wrong passwords, on that device only, and always ends. Invented data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, between } from './lib.mjs';
const rig = (o = {}) => { const st = { ...o.st }, rang = [], T = { v: 1e12 }; const f = new Function('st', 'rang', 'T', 'o', `const Date=class extends globalThis.Date{constructor(...a){super(...(a.length?a:[T.v]))}static now(){return T.v}};const LS={get:(k,d)=>k in st?JSON.parse(st[k]):d,set:(k,v)=>{st[k]=JSON.stringify(v)}},localStorage={getItem:k=>k in st?st[k]:null,setItem:(k,v)=>{st[k]=v},removeItem:k=>{delete st[k]}},PCNM={A:'نسمة',O:'المالك'},S={owner:true},isMob=()=>!!o.mob,OFF=()=>!!o.off,wkOwnPc=()=>st.mcpcname=='O',pcNameLearn=async()=>{},otrGet=async()=>o.otr,devFp=async()=>'h1',today=()=>'d',lg=(a,b,n)=>rang.push(n),sha=async p=>'#'+p,setInterval=()=>{},setTimeout=globalThis.setTimeout.bind(null,()=>{}),db={doc:()=>({get:async()=>{if(o.dead)throw 1;return o.doc}})};let OWNH=o.h||'';` + between('/*OWNIN1-BEGIN', '/*OWNIN1-END*/') + 'return {ownPass,owtLeft,owtGet,ownInNote,ownTrNote}'); return { ...f(st, rang, T, o), st, rang, T } };
test('five wrong, a rest that ends, the right password clears it', async () => {
  const r = rig({ h: '#ok' }); for (let i = 0; i < 4; i++) assert.match(await r.ownPass('x'), /غير صحيحة/); assert.equal(r.rang.length, 0); assert.match(await r.ownPass('x'), /بعد 2:00$/); assert.equal(r.rang.length, 1); assert.equal(r.rang[0].sy, 1);
  assert.match(await r.ownPass('ok'), /بعد/); r.T.v += 120001; assert.equal(await r.ownPass('ok'), ''); assert.equal(r.st.mc2owt, undefined);
});
test('never longer than 5 minutes, whatever the clock or the count', async () => {
  const r = rig({ h: '#ok' }); for (let k = 0; k < 6; k++) { for (let i = 0; i < 5; i++) await r.ownPass('x'); assert.ok(r.owtLeft() > 0 && r.owtLeft() <= 300e3); r.T.v += 300001; assert.equal(r.owtLeft(), 0) }
  for (const u of [1e15, 1e12 + 864e5]) assert.equal(rig({ st: { mc2owt: JSON.stringify({ n: 0, k: 9, t: 1e12, u }) } }).owtLeft(), 0); assert.equal(rig({ st: { mc2owt: JSON.stringify({ n: 4, k: 9, t: 2e12, u: 2e12 }) } }).owtGet().n, 0);
});
test('a device without the password asks the server; no answer never lets in; none ever set stays as it was', async () => {
  const d = (j, x) => ({ exists: true, data: () => ({ j: JSON.stringify(j) }), ...x }); assert.match(await rig({ doc: d('#ok') }).ownPass('x'), /غير صحيحة/); assert.equal(await rig({ doc: d('#ok') }).ownPass('ok'), '');
  assert.match(await rig({ dead: 1 }).ownPass('x'), /لم نتمكن/); assert.match(await rig({ doc: d('#ok', { metadata: { fromCache: true } }) }).ownPass('ok'), /لم نتمكن/); assert.equal(await rig({ doc: { exists: false } }).ownPass('x'), ''); assert.match(await rig({ off: 1 }).ownPass('x'), /غير صحيحة/);
});
test('bell: another PC and a new phone, not his PC nor his phone; an office PC left open once a day', async () => {
  const n = async o => { const r = rig(o); await r.ownInNote(false); return r.rang.length }; assert.equal(await n({ st: { mcpcname: 'A' } }), 1); assert.equal(await n({ st: { mcpcname: 'O' } }), 0); assert.equal(await n({ mob: 1, otr: { l: [{ h: 'h1' }] } }), 0); assert.equal(await n({ mob: 1, otr: { l: [] } }), 1); assert.equal(await n({ mob: 1, otr: null }), 1);
  const t = async st => { const r = rig({ st }); await r.ownTrNote(); await r.ownTrNote(); return r.rang.length }; assert.equal(await t({ mcpcname: 'A', mc2trust: '1' }), 1); assert.equal(await t({ mcpcname: 'O', mc2trust: '1' }), 0); assert.equal(await t({ mcpcname: 'A' }), 0);
});
test('both sign-in ways ask ownPass, and the staff part does not', () => { const L = HTML.split('\n').filter(l => l.includes("fd.get('u')=='__own'")); assert.equal(L.join('').split('await ownPass(').length - 1, 2); assert.ok(!/u\.h[^;]*owt/.test(L.join(''))) });
