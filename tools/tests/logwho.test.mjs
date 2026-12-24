// 24/12/2026: what the program does by itself is never shown under the name of the person whose PC it ran on. Made-up data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { between } from './lib.mjs';
const logWho = new Function(between('const LOGAUTO=', 'async function lg(').replace(/async function lg\($/, '') + ';return logWho')();
const w = a => logWho({ t: '2026-12-23T19:57:00Z', a, un: 'موظفة' });
test('automatic lines say the system, and keep whose PC it was', () => {
  for (const a of ['📲 اتبعت للعميل على واتساب العقد — MC-9001', '📤 اتبعت لـمورد صورة طلبية 2026-12', '🔄 الإقفال اتحدّث لوحده — 15/12', '🪪 بطاقة العريس اتحطت لوحدها على MC-9001', '⚡ قراية عداد المكتب يوم 2026-12-20: 5', '📎 صورة تحويل من الواتساب محتاجة ربط — مفيش دفعة', '⚠️ الطابعة مش متصلة بالشبكة', '⚠️ طلبية مورد ما اتبعتتش على الواتساب', '⛔ إيصال مورد ماتبعتتش: السبب', '⏸️ طلبية مورد ما اتبعتتش']) {
    const l = w(a); assert.equal(l.un, 'السيستم', a); assert.equal(l.un0, 'موظفة', a);
  }
});
test('what a person did keeps the person', () => {
  for (const a of ['تسجيل دفعة 100 ج (نقدي)', 'دخول: موظفة', '🖨️ اتطبع R-9001 — نسخة 1', '⚠️ الطابعة مردتش — R-9001 ماتطبعش', '📎 صورة تحويل اترفعت — MC-9001', '📲 صورة واتساب اتربطت بإيد موظفة — لوحدها', '📤 المالك طلب إعادة إرسال رسالة المورد', '⏸️ المالك وقّف الإرسال الأوتوماتيك', '✋ موظفة أكّدت بنفسها', '⏳ حجز اتحفظ والنت ضعيف — هيتسجل لوحده']) assert.equal(w(a).un, 'موظفة', a);
  assert.equal(logWho(undefined), undefined);
});
test('a login or logout line names the person who came or left', () => {
  const g = (a, un) => logWho({ a, un }).un;
  assert.equal(g('خروج: موظفة', ''), 'موظفة'); assert.equal(g('خروج: موظفة', 'المالك'), 'موظفة'); assert.equal(g('قفل حساب المالك', ''), 'المالك'); assert.equal(g('قفل تلقائي لحساب المالك (5 دقايق)', ''), 'المالك'); assert.equal(g('دخول المالك', ''), 'المالك');
});
