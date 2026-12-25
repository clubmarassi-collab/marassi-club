// JVGATE1 (25/12/2026): talk without the name is understood on this PC first; nothing goes to Google until it is a question for Jarvis.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const a = HTML.indexOf('/*JVGATE1'), b = HTML.indexOf('/*JVGATE1-END*/'), G = HTML.slice(a, b);
const V = () => new Float32Array(0), wait = ms => new Promise(r => setTimeout(r, ms));
function load(text, { fail = false, slow = 0, ready = true } = {}) {
  const sent = [], asks = [], log = [], LV = { on: true, auto: 2, ready, wk: 1, ans: 0, pre: [], ended: 0 };
  const env = { LV, fetch: async (u, o) => { asks.push([u, o]); if (slow) await wait(slow); if (fail) throw Error('no ears'); return { ok: true, json: async () => ({ ready: 1, text: typeof text == 'function' ? text(asks.length) : text }) } }, vDiag: (s, x) => log.push(s), lown: () => false, lvEnd: () => { LV.on = false; LV.ended++ }, lvOpen: () => { LV.opened = 1 }, laud: u => sent.push(u), earSeen: () => true };
  const k = Object.keys(env); const J = new Function(...k, G + ';return {JG,jgIn,jgScore,jgIs,jgUp,jgPing,jgNew}')(...k.map(x => env[x])); J.jgNew(); return { ...J, LV, sent, asks, log } }
const voice = () => new Int16Array(640).fill(900), hush = () => new Int16Array(640);
const speak = (j, ms) => { for (let i = 0; i < ms / 40; i++) j.jgIn([voice()]) }, quiet = (j, ms) => { for (let i = 0; i < ms / 40; i++) j.jgIn([hush()], 1) };
test('gate: his kind of question passes, office talk does not', () => {
  const j = load(''); for (const t of ['صرفنا كام النهارده', 'عندنا كام فرح الأسبوع الجاي', 'افتح شاشة المصاريف', 'مين لسه عليه فلوس']) assert.ok(j.jgIs(t, true, false), t);
  for (const t of ['اتفضلي ارتاحي يا هانم', 'هاتلي قهوة لو سمحت', 'أنا دفعت العربون الأسبوع اللي فات يا فندم', 'ألو أيوه يا حاج ازيك']) assert.ok(!j.jgIs(t, true, false), t); assert.ok(j.jgIs('يا جارفيز اتفضل', true, false), 'his name always passes'); assert.ok(!j.jgIs('', true, true)) });
test('gate: talk that is not for it never leaves, and is dropped', async () => { const j = load('اتفضلي ارتاحي يا هانم'); speak(j, 2000); await wait(5); quiet(j, 600); await wait(5); quiet(j, 1400); await wait(5); assert.equal(j.sent.length, 0); assert.equal(j.LV.pre.length, 0); assert.equal(j.JG.buf.length, 0); assert.ok(j.asks.length >= 1) });
test('gate: a question goes out whole, from its first word', async () => { const j = load('صرفنا كام النهارده على الكهربا'); speak(j, 1600); await wait(5); speak(j, 400); assert.equal(j.sent.length, 50); quiet(j, 1000); assert.equal(j.sent.length, 75) });
test('gate: each new sentence is judged again', async () => { const j = load(n => n == 1 ? 'صرفنا كام النهارده على الكهربا' : 'اتفضلي ارتاحي يا هانم'); speak(j, 1600); await wait(5); quiet(j, 1300); const n = j.sent.length; speak(j, 2000); await wait(5); quiet(j, 1400); await wait(5); assert.equal(j.sent.length, n) });
test('gate: ears missing → nothing sent, the line closes and only the name opens it', async () => { const j = load('', { fail: true }); j.JG.up = Date.now(); assert.ok(j.jgUp()); speak(j, 1600); await wait(5); assert.equal(j.sent.length, 0); assert.equal(j.LV.ended, 1); assert.ok(!j.jgUp()) });
test('gate: line not open yet → approved words wait for it', async () => { const j = load('صرفنا كام النهارده على الكهربا', { ready: false }); speak(j, 1600); await wait(5); assert.equal(j.sent.length, 0); assert.equal(j.LV.pre.length, 40) });
test('gate: asks this PC only, sends no cookie, and sound has a second lock', () => { assert.match(G, /u:'http:\/\/127\.0\.0\.1:8765\/api\/words'/); assert.equal((G.match(/fetch\(/g) || []).length, 1); assert.match(G, /credentials:'omit'/); assert.match(HTML, /const laud=u=>LV\.auto==2&&JG\.on&&!JG\.ok\?0:lsend\(/); assert.equal((HTML.match(/realtimeInput:\{audio:/g) || []).length, 1) });
