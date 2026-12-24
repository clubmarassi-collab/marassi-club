// CLEANRL1: reopens the app makes by itself (save sent by the second road, owner approval, update banner) go through appReload, which closes the database line first.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
test('the app reopens through appReload in 3 more places (the reopen after the owner approves a device stays as it was: sign-in path) (and the new-version reload already did)', () => {
  assert.equal((HTML.match(/\(typeof appReload=='function'\?appReload\(\):location\.reload\(\)\)/g) || []).length, 3);
  assert.match(HTML, /localStorage\.setItem\('appvRl',String\(Date\.now\(\)\)\);appReload\(\)/);
});
