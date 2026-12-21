// Error reports: passive, light, and never carry personal data.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { HTML } from './lib.mjs';
const src = (HTML.match(/<script>\/\* 2026-12-21 error reports[\s\S]*?<\/script>/) || [''])[0].replace(/^<script>|<\/script>$/g, '');
test('error reporter is in the page head, before everything else, with no outside script', () => {
  assert.ok(src.length > 500); assert.ok(HTML.indexOf(src) < HTML.indexOf('phone light mode'));
  assert.ok(!/<script[^>]+src=["'][^"']*sentry/i.test(HTML), 'no Sentry SDK download');
});
test('a crash is sent scrubbed: no Arabic names, phones, IDs, emails or query strings; at most 8 per open', () => {
  const sent = [], L = {};
  const ctx = { navigator: { userAgent: 'Mozilla/5.0 (iPhone)', onLine: true }, location: { hash: '#bookings', origin: 'https://marassi-app.web.app', pathname: '/' }, crypto: { randomUUID: () => '1234-abcd' }, Math: Object.create(Math), Date, JSON, String, Set, Error,
    fetch: (u, o) => { sent.push({ u, body: o.body }); return Promise.resolve() }, addEventListener: (t, f) => { L[t] = f }, APPV: 1, URL };
  ctx.Math.random = () => 0.1; ctx.window = ctx; vm.createContext(ctx); vm.runInContext(src, ctx);
  const e = new Error('فشل حفظ حجز أحمد علي محمود 01012345678 رقم 29901011234567 a@b.com');
  e.stack = 'Error: x\n    at save (https://marassi-app.web.app/?id=01012345678:10:5)\n    at go (https://marassi-app.web.app/:20:7)';
  L.error({ error: e });
  assert.equal(sent.length, 1); const b = sent[0].body;
  assert.ok(!/[\u0600-\u06FF]{2,}|01012345678|29901011234567|a@b\.com|\?id=/.test(b), b);
  assert.match(sent[0].u, /ingest\.de\.sentry\.io\/api\/4512641865351248\/envelope/);
  const ev = JSON.parse(b.split('\n')[2]); assert.equal(ev.tags.screen, '#bookings'); assert.equal(ev.tags.device, 'iphone'); assert.equal(ev.exception.values[0].stacktrace.frames.length, 2);
  L.error({ error: e }); assert.equal(sent.length, 1, 'same error once per open');
  for (let i = 0; i < 20; i++) { const x = new Error('e' + i); x.stack = 'Error\n at f' + i + ' (a.js:' + i + ':1)'; L.error({ error: x }) }
  assert.equal(sent.length, 8, 'at most 8 per open');
});
