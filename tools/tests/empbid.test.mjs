// EMPBID1: the owner's ✏️ on a day-staff payment can link it to a wedding; only the link moves, never cash.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const cut = (a, b) => { const i = HTML.indexOf(a); const j = HTML.indexOf(b, i); assert.ok(i > 0 && j > i, a); return HTML.slice(i, j); };
const src = cut('function oedBidSel(R){', '\nfunction oedModal(');
const B = [{ id: 'w1', no: 'MC-0010', date: '2026-12-10', gn: 'A', hall: 'm' }, { id: 'w2', no: 'MC-0018', date: '2026-12-23', gn: 'B', hall: 'm' }, { id: 'w3', no: 'MC-0001', date: '2026-09-01', gn: 'C' }, { id: 'w4', no: 'X', date: '2026-12-20', st: 'ملغي' }];
const sel = new Function('B', 'esc', 'today', src + ';return oedBidSel')(B, String, () => '2026-12-24');
test('the wedding list: day staff only, weddings near the payment date, current link kept selected', () => {
  const h = sel({ e: { t: 'd' }, o: { d: '2026-12-23', a: 200 } });
  assert.match(h, /name="bid"/); assert.match(h, /MC-0010/); assert.match(h, /MC-0018/); assert.doesNotMatch(h, /MC-0001/); assert.doesNotMatch(h, /value="w4"/);
  assert.match(sel({ e: { t: 'd' }, o: { d: '2026-12-23', bid: 'w2' } }), /value="w2" selected/);
  assert.equal(sel({ e: { t: 'm' }, o: { d: '2026-12-23' } }), '', 'monthly salary has no wedding');
});
test('saving sets or clears only the link, and the link is part of the change history', () => {
  const save = cut('async function oedSave(f){', '\nconst ch=OED_F'.slice(1));
  assert.match(save, /if\(k=='emp'&&fd\.has\('bid'\)\)\{const v=String\(fd\.get\('bid'\)\|\|''\);if\(v&&B\.some\(b=>b\.id==v&&b\.st!='ملغي'\)\)nw\.bid=v;else delete nw\.bid;/);
  assert.match(HTML, /const OED_F=\[[^\]]*'bid','wd'\]/);
  assert.match(cut("  :k=='emp'?`", "  :k=='elc'?"), /oedBidSel\(R\)/);
});
