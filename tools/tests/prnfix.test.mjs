// PRNFIX1 2026-12-23: no second copy when the printer is slow, one print per paper at a time, the paper's name taken when printing starts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const a = HTML.indexOf('async function deskPrint(auto)'), b = HTML.indexOf('\n(async()=>{try{DESK=await', a);
const src = HTML.slice(a, b);
const mk = (sr, delay = 0, swap = true) => {
  const log = { toasts: [], counts: [], wp: 0, sp: [] };
  const PRN = { name: 'MC-0001_R' };
  const env = {
    DESK: { window: { print: async () => { log.wp++; return true } } },
    silentPrint: async (nm) => { log.sp.push(nm); if (swap) PRN.name = 'MC-0002'; if (delay) await new Promise((r) => setTimeout(r, delay)); return sr },
    prnCount: (k, nm) => log.counts.push(nm), toast: (t) => log.toasts.push(t), prnFail: () => log.toasts.push('FAIL'), pdfSave: () => {},
    window: { print: () => { log.wp++ } }, navigator: { userAgent: 'Windows', platform: 'Win32', maxTouchPoints: 0 }, PRN,
  };
  const f = new Function(...Object.keys(env), src + '\nreturn deskPrint;')(...Object.values(env));
  return { f, log, PRN };
};
test('printer too slow to answer: no fallback print, staff told to look at the printer', async () => {
  const { f, log } = mk('unknown'); await f(false);
  assert.equal(log.wp, 0); assert.deepEqual(log.counts, []); assert.match(log.toasts.at(-1), /مش متأكدين/);
});
test('the print is counted under the paper that was printed, even if another paper opened meanwhile', async () => {
  const { f, log } = mk(true); await f(false);
  assert.deepEqual(log.sp, ['MC-0001_R']); assert.deepEqual(log.counts, ['MC-0001_R']);
});
test('a second press on the same paper while it prints does not send a second job', async () => {
  const { f, log } = mk(true, 50, false); f.t = 0; const p1 = f(false); f.t = 0; const p2 = f(false); await Promise.all([p1, p2]);
  assert.equal(log.sp.length, 1); assert.ok(log.toasts.some((t) => /لسه بيطبع/.test(t)));
});
test('the silent print never resends on a timeout, and waits long enough for a sleeping printer', () => {
  const s = HTML.slice(HTML.indexOf('async function silentPrint(nm)'), HTML.indexOf('async function silentPrint(nm)') + 2500);
  assert.ok(/psRun\(ps,240000\)\}catch\(e\)\{waLog\('print\.err',eMsg\(e\)\);return 'unknown'/.test(s));
  assert.ok(/if\(!out\)return 'unknown'/.test(s)); assert.ok(/prnqAdd\(names,nm\)/.test(s) && /prnqDrop\(nm\)/.test(s));
});
