/* توزيع كاي سكوير: دالة جاما الناقصة المنتظمة (سلسلة + كسر مستمر) */
(function (root) {
  'use strict';
  function lnGamma(z) { // Lanczos
    const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
      -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (z < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * z))) - lnGamma(1 - z);
    z -= 1;
    let x = c[0];
    for (let i = 1; i < 9; i++) x += c[i] / (z + i);
    const t = z + 7.5;
    return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  }
  /** Q(a,x): الذيل العلوي المنتظم. المدخلات: a>0 و x>=0. المخرج: [0,1] */
  function gammaQ(a, x) {
    if (!(a > 0) || !(x >= 0) || !isFinite(x)) throw new RangeError('مدخلات غير صالحة للتوزيع');
    if (x === 0) return 1;
    const pre = Math.exp(-x + a * Math.log(x) - lnGamma(a));
    if (x < a + 1) {
      let ap = a, term = 1 / a, sum = term;
      for (let n = 0; n < 2000; n++) { ap++; term *= x / ap; sum += term; if (Math.abs(term) < Math.abs(sum) * 1e-16) break; }
      return 1 - sum * pre;
    }
    const tiny = 1e-300;
    let b = x + 1 - a, c = 1 / tiny, d = 1 / b, h = d;
    for (let i = 1; i < 2000; i++) {
      const an = -i * (i - a); b += 2;
      d = an * d + b; if (Math.abs(d) < tiny) d = tiny;
      c = b + an / c; if (Math.abs(c) < tiny) c = tiny;
      d = 1 / d; const del = d * c; h *= del;
      if (Math.abs(del - 1) < 1e-16) break;
    }
    return pre * h;
  }
  function checkDf(df) { if (!Number.isInteger(df) || df < 1) throw new RangeError('df يجب أن تكون عدداً صحيحاً ≥ 1'); }
  /** P-value للطرف العلوي */
  function pValue(chi2, df) { checkDf(df); return gammaQ(df / 2, chi2 / 2); }
  /** القيمة الحرجة بالتنصيف */
  function criticalValue(alpha, df) {
    checkDf(df);
    if (!(alpha > 0 && alpha < 1)) throw new RangeError('α يجب أن تكون بين 0 و 1');
    let lo = 0, hi = df + 10;
    while (pValue(hi, df) > alpha) hi *= 2;
    for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (pValue(m, df) > alpha) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  const api = { lnGamma, gammaQ, pValue, criticalValue };
  root.ChiDist = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
