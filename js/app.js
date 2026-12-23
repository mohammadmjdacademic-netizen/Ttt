/* تهيئة التطبيق والتنقل */
(function () {
  'use strict';
  const { el, btn, activity, quiz } = ChiUI, S = ChiStore, L = ChiLessons;
  const app = document.getElementById('app');
  const PLAN = ['التهيئة والتشخيص','أساسيات البيانات','أساسيات الاحتمالات','قصة المدرسة','الفعلي والمتوقع','اكتشاف القانون','الفرضيات','حسن المطابقة','الاستقلالية','درجات الحرية والقيم الحرجة','شروط الاختبار','الدلالة وP-value','القرار والاستنتاج','الأخطاء والمقارنة','تطبيقات واقعية','المراجعة والامتحان'];
  const alertBox = document.getElementById('alert');
  const warn = m => { alertBox.textContent = m; alertBox.hidden = false; };
  const prog = id => S.state.progress[id] || (S.state.progress[id] = { solved: {}, done: false, best: 0 });
  const needed = u => u.blocks.filter(b => b.type).map(b => b.id);

  function apply() {
    const s = S.settings.get(), r = document.documentElement;
    if (s.theme) r.dataset.theme = s.theme; else delete r.dataset.theme;
    r.style.setProperty('--fs', (s.fs || 100) + '%');
  }
  function download(name, text, type) {
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    } catch (e) { warn('تعذر التصدير في هذا المتصفح.'); }
  }

  function home() {
    const done = L.filter(u => S.state.progress[u.id]?.done).length;
    app.append(el('h1', '', 'من قصة مدرسة إلى χ²'), el('p', 'mute', 'أنجزت ' + done + ' من ' + L.length + ' وحدات متاحة (الإصدار التجريبي).'));
    PLAN.forEach((title, n) => {
      const u = L.find(x => x.num === n);
      const c = el(u ? 'a' : 'div', 'card' + (u ? '' : ' mute'), '<b>الوحدة ' + n + ': ' + title + '</b><br>' + (u ? (S.state.progress[u.id]?.done ? '<span class="done">✓ مكتملة</span>' : 'ابدأ ←') : 'قيد الإعداد'));
      if (u) c.href = '#/unit/' + u.id;
      app.append(c);
    });
  }

  function unit(u) {
    const p = prog(u.id);
    const status = el('p', 'done');
    const update = () => {
      p.done = needed(u).every(id => p.solved[id]) && S.state.attempts.some(a => a.unit === u.id);
      status.textContent = p.done ? '✓ أكملت هذه الوحدة' : '';
      S.save();
    };
    app.append(el('h1', '', 'الوحدة ' + u.num + ': ' + u.title), el('p', 'mute', 'الهدف: ' + u.goal));
    u.blocks.forEach(b => {
      if (b.type) app.append(activity(b, p.solved[b.id], how => { if (p.solved[b.id] !== 'correct') p.solved[b.id] = how; update(); }));
      else app.append(el('section', 'card', b.html + (b.chart ? ChiCharts.bars(b.chart.labels, b.chart.o, b.chart.e) : '')));
    });
    app.append(quiz(u.quiz, (score, total) => {
      S.state.attempts.push({ unit: u.id, date: new Date().toISOString(), score, total });
      p.best = Math.max(p.best, Math.round(score / total * 100)); update();
    }));
    const note = el('textarea'); note.value = S.state.notes[u.id] || ''; note.setAttribute('aria-label', 'ملاحظاتي');
    let timer; note.oninput = () => { S.state.notes[u.id] = note.value; clearTimeout(timer); timer = setTimeout(S.save, 400); };
    note.onblur = () => S.save();
    const n = el('section', 'card', '<h3>ملاحظاتي</h3>'); n.append(note); app.append(n, status);
    const nav = el('div', 'row');
    const i = L.indexOf(u);
    if (L[i + 1]) nav.append(btn('الوحدة التالية', () => { location.hash = '#/unit/' + L[i + 1].id; }, 'primary'));
    nav.append(btn('طباعة الدرس', () => print()));
    app.append(nav);
    update();
  }

  function data() {
    app.append(el('h1', '', 'تقدمي وبياناتي'));
    const t = el('section', 'card', '<div class="scroll"><table><tr><th>الوحدة</th><th>أفضل نتيجة</th><th>المحاولات</th></tr>'
      + L.map(u => '<tr><td>' + u.title + '</td><td>' + (Number(S.state.progress[u.id]?.best) || 0) + '%</td><td>' + S.state.attempts.filter(a => a.unit === u.id).length + '</td></tr>').join('') + '</table></div>');
    app.append(t);
    const set = el('section', 'card', '<h3>المظهر</h3>'), row = el('div', 'row');
    [['حسب الجهاز', ''], ['فاتح', 'light'], ['داكن', 'dark']].forEach(([n, v]) => row.append(btn(n, () => { S.settings.set({ theme: v }); apply(); })));
    [['خط أكبر', 10], ['خط أصغر', -10]].forEach(([n, d]) => row.append(btn(n, () => { S.settings.set({ fs: Math.min(150, Math.max(80, (S.settings.get().fs || 100) + d)) }); apply(); })));
    set.append(row); app.append(set);

    const bk = el('section', 'card', '<h3>النسخ الاحتياطي</h3><p class="mute">بياناتك محفوظة في هذا المتصفح فقط. صدّر نسخة من وقت لآخر.</p>'), r = el('div', 'row');
    const preview = el('div');
    r.append(btn('تصدير JSON', () => download('chi-backup.json', ChiBackup.make(S.state), 'application/json'), 'primary'),
      btn('تصدير النتائج CSV', () => download('chi-results.csv', ChiBackup.csv([['unit', 'date', 'score', 'total'], ...S.state.attempts.map(a => [a.unit, a.date, a.score, a.total])]), 'text/csv;charset=utf-8')),
      btn('طباعة', () => print()));
    const file = el('input'); file.type = 'file'; file.accept = '.json,application/json'; file.setAttribute('aria-label', 'استيراد نسخة احتياطية');
    file.onchange = async () => {
      preview.textContent = '';
      try {
        const f = file.files[0]; if (!f) return;
        if (f.size > 5e6) throw new Error('الملف كبير جداً.');
        const d = ChiBackup.parse(await f.text());
        preview.append(el('p', '', 'في النسخة: ' + d.attempts.length + ' محاولة، ' + Object.keys(d.notes).length + ' ملاحظة. الحالي: ' + S.state.attempts.length + ' محاولة، ' + Object.keys(S.state.notes).length + ' ملاحظة.'),
          btn('دمج', async () => { await S.replace(ChiBackup.merge(S.state, d)); render(); }, 'primary'),
          btn('استبدال', async () => { if (confirm('ستُحذف بياناتك الحالية وتحل محلها النسخة. متابعة؟')) { await S.replace(d); render(); } }),
          btn('إلغاء', () => { preview.textContent = ''; file.value = ''; }));
      } catch (e) { preview.append(el('p', 'no', e.message)); }
    };
    bk.append(r, el('p', '', 'استيراد:'), file, preview); app.append(bk);
  }

  function render() {
    app.textContent = '';
    const u = L.find(x => '#/unit/' + x.id === location.hash);
    if (u) unit(u); else if (location.hash === '#/data') data(); else home();
    scrollTo(0, 0);
  }
  S.init(warn).then(() => {
    apply(); render(); addEventListener('hashchange', () => { render(); app.focus(); });
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => warn('تعذر تفعيل العمل دون إنترنت.'));
  });
})();
