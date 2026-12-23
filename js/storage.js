/* مصدر الحالة الموحد: IndexedDB للبيانات، localStorage للإعدادات */
(function (root) {
  'use strict';
  const SCHEMA = 1;
  const empty = () => ({ schema: SCHEMA, progress: {}, notes: {}, attempts: [] });
  let db = null, state = empty(), onError = () => {}, queue = Promise.resolve();
  const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  /* ترحيل المخطط: أضف خطوة لكل إصدار جديد */
  function migrate(s) { return Object.assign(empty(), s, { schema: SCHEMA }); }
  async function init(errorHandler) {
    onError = errorHandler;
    try {
      const o = indexedDB.open('chi-masterclass', 1);
      o.onupgradeneeded = () => o.result.createObjectStore('kv');
      db = await req(o);
      const saved = await req(db.transaction('kv').objectStore('kv').get('state'));
      if (saved && saved.schema > SCHEMA) { db = null; onError('بياناتك من إصدار أحدث. لن نكتب فوقها.'); }
      else if (saved) state = migrate(saved);
    } catch (e) { db = null; onError('تعذر فتح التخزين. لن يُحفظ تقدمك بعد إغلاق الصفحة.'); }
  }
  function save() {
    const snapshot = JSON.parse(JSON.stringify(state));
    queue = queue.then(() => new Promise(ok => {
      if (!db) return ok(false);
      const fail = () => { onError('فشل الحفظ (ربما امتلأ التخزين). صدّر نسخة احتياطية الآن.'); ok(false); };
      try {
        const t = db.transaction('kv', 'readwrite');
        t.objectStore('kv').put(snapshot, 'state');
        t.oncomplete = () => ok(true); t.onabort = fail;
      } catch (e) { fail(); }
    }));
    return queue;
  }
  const settings = {
    get() { try { return JSON.parse(localStorage.getItem('chi-settings')) || {}; } catch (e) { return {}; } },
    set(patch) { try { localStorage.setItem('chi-settings', JSON.stringify(Object.assign(this.get(), patch))); } catch (e) { /* تفضيل غير حرج */ } }
  };
  root.ChiStore = { SCHEMA, empty, init, save, settings, get state() { return state; }, replace(s) { state = migrate(s); return save(); } };
})(typeof window !== 'undefined' ? window : globalThis);
