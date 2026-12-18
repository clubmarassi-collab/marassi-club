// 2026-12-18: the deploy's «Patch app» step added enc/dec by matching the old wrapDoc line. #91 changed that line,
// the enc patch was skipped, but set/update still got «enc(v)» → every save threw «enc is not defined».
// This runs the real patch step from build.yml on the page and checks the result before it can ship.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { HTML } from './lib.mjs';

const YML = readFileSync(new URL('../../.github/workflows/build.yml', import.meta.url), 'utf8');
function patchStep() {
  const i = YML.indexOf('- name: Patch app');
  const r = YML.indexOf('run: |', i);
  const lines = YML.slice(r + 'run: |'.length).split('\n').slice(1);
  const out = [];
  for (const l of lines) { if (l.trim() && !l.startsWith('          ')) break; out.push(l.slice(10)); }
  return out.join('\n');
}
function build(html) {
  const d = mkdtempSync(join(tmpdir(), 'mcb-'));
  writeFileSync(join(d, 'index.html'), html);
  writeFileSync(join(d, 'patch.py'), patchStep());
  execFileSync('git', ['init', '-q'], { cwd: d });
  execFileSync('python3', ['-I', join(d, 'patch.py')], { cwd: d, stdio: 'pipe' });
  return readFileSync(join(d, 'index.html'), 'utf8');
}
const standalone = h => { const i = h.indexOf('standalone mode (Firebase instead of Claude)'); return h.slice(i, h.indexOf('</script>', i)); };
const ok = blk => !/\benc\(/.test(blk) || /const enc = /.test(blk);

test('the deployed page defines enc wherever the build makes saves call enc()', () => {
  const blk = standalone(build(HTML));
  assert.ok(/ref\.set\(enc\(v\)/.test(blk), 'set goes through enc');
  assert.ok(/const enc = /.test(blk) && /const dec = /.test(blk));
  assert.ok(ok(blk));
});
test('the check catches the #91 break (old anchor gone, enc missing)', () => {
  const broken = HTML.replace(/\n  const enc = [^\n]*/, '').replace(/\n  const dec = [^\n]*/, '');
  assert.equal(ok(standalone(build(broken))), false);
});
test('enc/dec round-trip nested lists, and the REST road uses the same wrap', () => {
  const blk = standalone(HTML);
  const [e, d] = new Function('let enc, dec; enc = ' + blk.match(/const enc = (v => [^\n]*);\n/)[1] + '; dec = ' + blk.match(/const dec = (v => [^\n]*);\n/)[1] + '; return [enc, dec];')();
  const v = { a: [[1, 2], [3]], b: { c: [[{ x: 1 }]] }, u: undefined };
  assert.deepEqual(e(v), { a: [{ _na_: [1, 2] }, { _na_: [3] }], b: { c: [{ _na_: [{ x: 1 }] }] } });
  assert.deepEqual(d(e(v)), { a: [[1, 2], [3]], b: { c: [[{ x: 1 }]] } });
  const a = HTML.indexOf('function fsTo(v){'), b = HTML.indexOf('function obxUrl(', a);
  const [to, from] = new Function(HTML.slice(a, b) + '\nreturn [fsTo, fsFrom];')();
  assert.deepEqual(from(to({ a: [[1, 2], 'z'] })), { a: [[1, 2], 'z'] });
  assert.deepEqual(to([[1]]).arrayValue.values[0], { mapValue: { fields: { _na_: { arrayValue: { values: [{ integerValue: '1' }] } } } } });
});
