// CLEANRL1: reopens the app makes by itself (save sent by the second road, owner approval, update banner) go through appReload, which closes the database line first.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
test('the app reopens through appReload in 4 more places (and the new-version reload already did)', () => {
  assert.equal((HTML.match(/\(typeof appReload=='function'\?appReload\(\):location\.reload\(\)\)/g) || []).length, 4);
  assert.match(HTML, /localStorage\.setItem\('appvRl',String\(Date\.now\(\)\)\);appReload\(\)/);
});
