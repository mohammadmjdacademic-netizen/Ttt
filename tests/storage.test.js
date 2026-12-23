const test = require('node:test'), assert = require('node:assert');
const B = require('../js/backup.js');
const s = { schema: 1, progress: { u3: { solved: { a: 'correct' }, done: true, best: 100 } }, notes: { u3: 'x' }, attempts: [{ unit: 'u3', date: 'd', score: 3, total: 3 }] };
test('تصدير ثم استيراد', () => assert.deepStrictEqual(B.parse(B.make(s)), s));
test('رفض النسخ التالفة', () => ['{', '{}', '{"app":"chi-square-masterclass","schema":1,"data":{}}', B.make({ ...s, attempts: [{}] })].forEach(t => assert.throws(() => B.parse(t))));
test('الدمج لا يحذف ولا يكرر', () => { const m = B.merge(s, s); assert.equal(m.attempts.length, 1); assert.equal(m.notes.u3, 'x'); assert.equal(B.merge(s, { progress: {}, notes: {}, attempts: [] }).progress.u3.best, 100); });
test('CSV يحيّد الصيغ', () => assert.ok(B.csv([['=1+1']]).includes("\"'=1+1\"")));
