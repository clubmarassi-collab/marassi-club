import test from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { scripts } from './lib.mjs';

test('every inline script in index.html parses', () => {
  const dir = mkdtempSync(join(tmpdir(), 'mc-'));
  scripts().forEach((s, i) => {
    const f = join(dir, 's' + i + '.js');
    writeFileSync(f, s);
    assert.doesNotThrow(() => execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }), 'script ' + i);
  });
});
