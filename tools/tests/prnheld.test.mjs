// PRNHELD1 2026-12-23: receipts printed while the contract waits for the owner's discount approval are named R_MC-…;
// prnCust refused that name, so auto-print never sent them to the printer while staff were told the receipt printed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const src = HTML.slice(HTML.indexOf('function prnCust(n)'), HTML.indexOf('\n', HTML.indexOf('function prnCust(n)')));
const prnCust = new Function(src + '\nreturn prnCust;')();
test('held receipts count as customer papers (auto-print sends them)', () => {
  for (const n of ['R_MC-0012', 'R_LM-0007', 'R_PH-3']) assert.equal(prnCust(n), true, n);
});
test('the usual customer papers still count, internal ones still do not', () => {
  for (const n of ['MC-0012', 'C-MC-0012', 'MC-0012_R', 'R-00501', 'V-12']) assert.equal(prnCust(n), true, n);
  for (const n of ['report', 'R_', 'R_X-1', 'expenses']) assert.equal(prnCust(n), false, n);
});
test('the held-receipt branch prints under a name prnCust accepts', () => {
  const f = HTML.slice(HTML.indexOf('function printCR(b)'), HTML.indexOf('function printCR(b)') + 900);
  assert.ok(f.includes("printDoc('R_'+String(b.no||'')"));
});
