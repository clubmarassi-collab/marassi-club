// DEADDUP1: no function is defined twice in the main page code (the earlier copy is silently dead).
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
test('dayLedger is defined once', () => { assert.equal((HTML.match(/function dayLedger\(/g) || []).length, 1) });
