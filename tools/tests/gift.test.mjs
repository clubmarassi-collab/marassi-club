// «سعر خاص» = 0 / «هدية» → the line is a gift (0) for every kind of line.
import test from 'node:test';
import assert from 'node:assert/strict';
import { between, PXNOW } from './lib.mjs';

const code = between('const PO=', 'const isParty=').slice(0, -'const isParty='.length);
const ADS = [{ id: 'cam', n: 'كاميرا', p: 1000 }];
const { revRows, total, prIn } = new Function('MQ', 'HALLS', 'perN', 'base', 'DRONE', 'CFG', 'sesN', 'SH', 'ADS',
  PXNOW + code + '\nreturn {revRows,total,prIn};')(b => ({ m1: +b.m1 || 0 }), { m: { n: 'مراسي' } }, () => '', () => 30000, 0, { p1: 25 }, {}, () => [], ADS);
const bk = o => ({ hall: 'm', per: 'e', disc: 0, ...o });

test('0 and the word «هدية» both mean gift; empty means list price', () => {
  assert.deepEqual(['', 'هدية', 'هديه', '0', '٠', '١٥٠٠', 'x'].map(prIn), [null, 0, 0, 0, 0, 1500, null]);
});
test('a marked add-on (g) is 0; an old p=0 without the mark keeps the list price', () => {
  assert.equal(total(bk({ adds: { cam: { q: 1, p: 0, g: 1 } } })), 30000);
  assert.equal(total(bk({ adds: { cam: { q: 1, p: 0 } } })), 31000);
});
test('a meal with special price 0 is a gift line', () => {
  const r = revRows(bk({ m1: 100, po: { m1: 0 } }));
  assert.equal(r[1][3], 0);
  assert.equal(total(bk({ m1: 100, po: { m1: 0 } })), 30000);
});
