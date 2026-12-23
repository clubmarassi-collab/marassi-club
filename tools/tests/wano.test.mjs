// WANO1 2026-12-23: the save check accepts a ✓ number in «رقم الواتساب» and tells staff to type one there,
// but contracts only ever went to the groom's number (MC-0018 failed with 131026 and nothing else was tried).
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const i = HTML.indexOf('function awPhone(b)');
const src = HTML.slice(i, HTML.indexOf('\n', i));
const mk = (ntf = {}, waks = {}) => new Function('NTF', 'WAKS', 'phK', 'AW_HALLNO', src + '\nreturn awPhone;')(ntf, (d) => waks[d], (x) => String(x || '').replace(/\D/g, ''), () => '01000577739');
test('the WhatsApp number field comes first, then the groom', () => {
  const f = mk();
  assert.equal(f({ gp: '01011111145', wano: '01222222233' }), '01222222233');
  assert.equal(f({ gp: '01011111145' }), '01011111145');
  assert.equal(f({ gp: '01011111145', wano: '' }), '01011111145');
});
test('a number known to have no WhatsApp is skipped; the bride\'s number is never used (one number per client)', () => {
  const f = mk({ 'wak|01222222233': { ok: false } });
  assert.equal(f({ gp: '01011111145', wano: '01222222233' }), '01011111145');
  assert.equal(mk()({ bp: '01033333344' }), '');
});
test('the official path says so in the bell when there is no number, and resends after a number change', () => {
  const t = HTML.slice(HTML.indexOf('async function awApiTick()'), HTML.indexOf('async function awTick()'));
  assert.ok(/waApiLive\(\)&&!j\.prev&&!j\.ph&&!NTF\['awno\|'\+b\.id\]/.test(t));
  assert.ok(/f&&f\.ph&&f\.ph!==j\.ph\)\{delete NTF\['apif\|'/.test(t));
  assert.ok(/if\(f&&!f\.ph\)\{f\.ph=j\.ph/.test(t));
});
