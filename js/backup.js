/* النسخ الاحتياطي (JSON) وتصدير CSV */
(function (root) {
  'use strict';
  const APP = 'chi-square-masterclass';
  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const make = state => JSON.stringify({ app: APP, schema: 1, exported: new Date().toISOString(), data: state }, null, 2);
  /** يرمي Error برسالة مفهومة إن كانت النسخة تالفة */
  function parse(text) {
    let j; try { j = JSON.parse(text); } catch (e) { throw new Error('الملف ليس JSON صالحاً.'); }
    if (!isObj(j) || j.app !== APP) throw new Error('هذا الملف ليس نسخة من هذه المنصة.');
    if (j.schema !== 1) throw new Error('إصدار النسخة غير مدعوم.');
    const d = j.data;
    if (!isObj(d) || !isObj(d.progress) || !isObj(d.notes) || !Array.isArray(d.attempts)
      || !Object.values(d.progress).every(u => isObj(u) && (u.solved === undefined || isObj(u.solved)))
      || !Object.values(d.notes).every(n => typeof n === 'string')
      || !d.attempts.every(a => isObj(a) && typeof a.unit === 'string' && typeof a.date === 'string' && Number.isFinite(a.score) && Number.isFinite(a.total)))
      throw new Error('بنية النسخة تالفة.');
    return d;
  }
  /** دمج لا يحذف شيئاً من الحالي */
  function merge(cur, inc) {
    const out = JSON.parse(JSON.stringify(cur));
    for (const [id, u] of Object.entries(inc.progress)) {
      const c = out.progress[id] || { solved: {} };
      out.progress[id] = { solved: Object.assign({}, u.solved, c.solved), done: !!(c.done || u.done), best: Math.max(c.best || 0, u.best || 0) };
    }
    for (const [id, n] of Object.entries(inc.notes)) {
      const c = out.notes[id] || '';
      out.notes[id] = !c ? n : c.includes(n) ? c : c + '\n---\n' + n;
    }
    const key = a => a.unit + a.date, seen = new Set(out.attempts.map(key));
    out.attempts.push(...inc.attempts.filter(a => !seen.has(key(a))));
    return out;
  }
  /* يمنع تنفيذ الصيغ عند فتح CSV في Excel */
  const cell = v => { let s = String(v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
  const csv = rows => '\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n');
  const api = { make, parse, merge, csv };
  root.ChiBackup = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
