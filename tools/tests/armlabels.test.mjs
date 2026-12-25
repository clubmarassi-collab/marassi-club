// The paper that prints by itself after a save is armed by the pressed button's own words (/حفظ|تأكيد/). 26/12/2026: the buttons were reworded, so the list of buttons that arm it is pinned here: new words can't start or stop a print unnoticed.
import test from 'node:test'; import assert from 'node:assert/strict'; import { HTML } from './lib.mjs';
const ARM = /حفظ|تأكيد/, clean = t => t.replace(/<[^>]*>/g, '').replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g, m => ARM.test(m) ? m.replace(/[^\u0600-\u06ff ]/g, '') : '').replace(/\s+/g, ' ').trim();
const armed = [...new Set([...HTML.matchAll(/<button\b((?:[^>`]|\$\{[^}]*\})*?)>([\s\S]*?)<\/button>/g)].filter(m => m[2].length < 900 && ARM.test(m[2])).map(m => clean(m[2])))].sort();
const asks = [...new Set([...HTML.matchAll(/'([^'\n]{1,40})'\s*,\s*'btn-(?:p|s|dd|g)[^']*'/g)].map(m => m[1]).filter(t => ARM.test(t)))].sort();
const ARMED = ["'+I('upload')+'حفظ PDF","تأكيد الإلغاء","تأكيد الاستلام","تأكيد الحجز","جارٍ الحفظحفظ التعديلاتحفظ وطباعة العقد","حفظ","حفظ إقفال اليوم","حفظ التعديل","حفظ الرقم","حفظ الصور بدلًا من ذلك","حفظ الصور فقط","حفظ العنوان","حفظ الورقة في السكانر","حفظ دون طباعة","حفظ وتصوير صفحة أخرى","حفظ وطباعة","حفظ وطباعة إيصال الصرف","حفظ وطباعة الإيصال","حفظ وطباعة العقد","حفظ وطباعة الملحق","✓ تأكيد الكود"];
const ASKS = ["تأكيد","تأكيد رغم ذلك","حفظ التعديل","حفظ رغم ذلك","حفظ على أي حال"];
test('the rule itself has not moved', () => assert.ok(HTML.includes("if(b&&((b.type=='submit'&&b.form)||/حفظ|تأكيد/.test(b.textContent||'')))window.PRAUTO=Date.now()")));
test('the same buttons arm the paper that prints by itself', () => assert.deepEqual(armed, ARMED));
test('the same questions arm it', () => assert.deepEqual(asks, ASKS));
test('no button is left in the old everyday wording', () => { for (const w of ['>شيل<', '>جرّب تاني<', '>ما جاش<', '>رجّعه<', '>خلصت<', '>حفظ بس<', '>مالوش حاجة<', '>النهارده<', '>لأ<']) assert.ok(!HTML.includes(w + '/button>'), w) });
