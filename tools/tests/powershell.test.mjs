// The office-PC printer scripts are PowerShell text inside index.html. A typo there only shows on a real PC.
// On GitHub (ubuntu has pwsh) every one is parsed before deploy. Skipped where pwsh isn't installed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { HTML } from './lib.mjs';

let pwsh = true; try { execFileSync('pwsh', ['-NoProfile', '-Command', '1'], { stdio: 'pipe' }) } catch { pwsh = false }
const grab = name => { const m = HTML.match(new RegExp('const ' + name + '=("(?:[^"\\\\]|\\\\.)*");')); assert.ok(m, name + ' found'); return JSON.parse(m[1]) };
const parse = (label, ps) => {
  const d = mkdtempSync(join(tmpdir(), 'ps-')), f = join(d, 'x.ps1'); writeFileSync(f, ps);
  const out = execFileSync('pwsh', ['-NoProfile', '-Command', `$e=$null;[void][System.Management.Automation.Language.Parser]::ParseFile('${f}',[ref]$null,[ref]$e);if($e){$e|%{$_.Message};exit 1}`], { stdio: 'pipe' }).toString();
  assert.equal(out.trim(), '', label + ': ' + out);
};
test('printer wake + print + check scripts parse', { skip: !pwsh && 'pwsh not installed' }, () => {
  const W = grab('PRN_WAKE'), P = grab('PRN_POST'), C = grab('PRN_CHK');
  parse('PRN_CHK', C);
  parse('wake+post', W + "Add-Type -AssemblyName System.Drawing\n$pd=New-Object System.Drawing.Printing.PrintDocument\n" + P);
});
