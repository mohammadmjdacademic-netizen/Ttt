/* المصدر الوحيد لقوانين كاي سكوير. لا تكرر الحساب في ملفات الواجهة. */
(function (root) {
  'use strict';
  const D = root.ChiDist || (typeof require !== 'undefined' ? require('./distributions.js') : null);
  const sum = a => a.reduce((s, x) => s + x, 0);
  function assertCounts(list) {
    for (const v of list) if (!Number.isInteger(v) || v < 0) throw new RangeError('التكرار المرصود عدد صحيح غير سالب');
    if (!(sum(list) > 0)) throw new RangeError('مجموع التكرارات يجب أن يكون أكبر من صفر');
  }
  /** E من النسب المفترضة (مجموعها 1)، أو متساوية إن لم تعط */
  function expectedGoodness(observed, props) {
    assertCounts(observed);
    const k = observed.length;
    if (k < 2) throw new RangeError('يلزم فئتان على الأقل');
    const p = props || observed.map(() => 1 / k);
    if (p.length !== k || p.some(x => !(x > 0) || !isFinite(x)) || Math.abs(sum(p) - 1) > 1e-9)
      throw new RangeError('النسب يجب أن تكون موجبة ومجموعها 1');
    return p.map(x => x * sum(observed));
  }
  /** E_ij = مجموع الصف × مجموع العمود ÷ المجموع الكلي */
  function expectedIndependence(table) {
    if (!Array.isArray(table) || table.length < 2 || table[0].length < 2 || table.some(r => r.length !== table[0].length))
      throw new RangeError('يلزم جدول مكتمل بصفين وعمودين على الأقل');
    assertCounts(table.flat());
    const rows = table.map(sum), cols = table[0].map((_, j) => sum(table.map(r => r[j]))), n = sum(rows);
    if (rows.includes(0) || cols.includes(0)) throw new RangeError('لا يسمح بصف أو عمود مجموعه صفر');
    return { rows, cols, n, expected: rows.map(r => cols.map(c => r * c / n)) };
  }
  const contribution = (o, e) => {
    if (!(e > 0) || !isFinite(e)) throw new RangeError('التكرار المتوقع يجب أن يكون موجباً');
    return (o - e) * (o - e) / e;
  };
  /** فحص التكرارات المتوقعة: إرشاد تقريبي وليس قانوناً مطلقاً */
  function checkExpected(flatE) {
    const small = flatE.filter(e => e < 5).length, tiny = flatE.filter(e => e < 1).length;
    const ok = tiny === 0 && small / flatE.length <= 0.2;
    return { ok, small, tiny, message: ok ? 'التكرارات المتوقعة مقبولة وفق الإرشاد الشائع.'
      : 'تنبيه: تكرارات متوقعة صغيرة (إرشاد شائع: لا أقل من 1، ولا أكثر من 20% أقل من 5). فكّر بدمج الفئات منطقياً أو باختبار دقيق.' };
  }
  function finish(o, e, df, alpha) {
    const contributions = o.map((x, i) => contribution(x, e[i]));
    const chi2 = sum(contributions);
    const critical = D.criticalValue(alpha, df), p = D.pValue(chi2, df);
    return { contributions, chi2, df, alpha, critical, p, reject: chi2 > critical, conditions: checkExpected(e) };
  }
  /** estimated: عدد المعلمات المقدرة من البيانات */
  function goodnessOfFit(observed, opts) {
    const { props, alpha = 0.05, estimated = 0 } = opts || {};
    const expected = expectedGoodness(observed, props);
    const df = observed.length - 1 - estimated;
    return Object.assign({ expected }, finish(observed, expected, df, alpha));
  }
  function independence(table, opts) {
    const { alpha = 0.05 } = opts || {};
    const x = expectedIndependence(table);
    const df = (table.length - 1) * (table[0].length - 1);
    return Object.assign(x, finish(table.flat(), x.expected.flat(), df, alpha));
  }
  const api = { sum, expectedGoodness, expectedIndependence, contribution, checkExpected, goodnessOfFit, independence };
  root.ChiStats = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
