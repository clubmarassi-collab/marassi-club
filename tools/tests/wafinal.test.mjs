// Owner 20/12: WhatsApp check in the background; only the final save needs one client number ✓ on WhatsApp (owner can override). Internet down → hotspot message.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
test('step 2 no longer blocks on WhatsApp, it only starts the checks', () => {
  const i = HTML.indexOf('if(st===2&&WA_REQ'), line = HTML.slice(i, HTML.indexOf('\n', i));
  assert.match(line, /WAF1/); assert.match(line, /wkqAsk\(n\)/); assert.doesNotMatch(line, /e\[k\]=/);
});
test('final save: staff blocked until one number is ✓, with the reason; owner can save anyway', () => {
  const i = HTML.indexOf('async function wizSubmit'), body = HTML.slice(i, HTML.indexOf('\nfunction ', i + 30) > 0 ? HTML.indexOf('\nfunction ', i + 30) : i + 20000);
  const blk = body.slice(body.indexOf('/*WAF1*/'));
  assert.match(blk, /if\(!S\.owner\)\{toast\('⛔ الحجز مش هيتحفظ غير لما رقم واحد على الأقل يبقى عليه ✓ واتساب/);
  assert.match(blk, /return\}/); assert.match(blk, /إنت المالك — تقدر تحفظ برضه/);
  assert.match(blk, /شغّلي الهوت سبوت/); assert.match(blk, /مش بيرد/);
  assert.ok(body.indexOf('/*WAF1*/') < body.indexOf('w.saving=true') || body.indexOf('w.saving=true') < 0);
});
test('review step shows a live WhatsApp box for the client numbers', () => {
  assert.ok(HTML.includes('راجع كل البيانات قبل الحفظ.</p>${waBox(d)}'));
  const i = HTML.indexOf('function waBox('), f = HTML.slice(i, HTML.indexOf('\nfunction wkqUI', i));
  const waBox = new Function('wakNum', 'wkSt', 'wkHint', 'esc', 'navigator', f + ';return waBox')(n => String(n || '').replace(/\D/g, '').length == 11 ? n : '', n => n == '01011111111' ? 'ok' : 'wait', n => n == '01011111111' ? '✓' : '⏳', s => s, { onLine: false });
  const h = waBox({ gp: '01011111111', bp: '01022222222' });
  assert.match(h, /id="wabox"/); assert.match(h, /#1f9d55/); assert.match(h, /data-wkf="gp"/); assert.match(h, /data-wkf="bp"/); assert.match(h, /الهوت سبوت/);
  assert.equal(waBox({}), '');
});
test('internet down: hotspot message that clears by itself', () => {
  assert.match(HTML, /📶 النت قطع — شغّلي الهوت سبوت من تليفونك ووصّلي الكمبيوتر بيه/);
  assert.match(HTML, /شغّلي الهوت سبوت من تليفونك ووصّلي الجهاز بيه/);
});
test('a notification opens the client picture and the booking edit history', () => {
  assert.match(HTML, /NDET1\*\/try\{row\('الحالة'[\s\S]{0,300}row\('الباقي'/);
  const i = HTML.indexOf('function nDet('), f = HTML.slice(i, HTML.indexOf('\n', HTML.indexOf('\n', i) + 1));
  assert.match(f, /data-audit="\$\{esc\(b\.id\)\}">سجل التعديلات \(القديم والجديد والمسؤول والوقت\)/);
});
