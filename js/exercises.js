/* عرض الأنشطة: لا يظهر الحل قبل المحاولة أو طلبه */
(function () {
  'use strict';
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html !== undefined) n.innerHTML = html; return n; };
  const btn = (text, fn, cls) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; };
  const toNumber = s => { const t = s.trim().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,]/g, '.'); return t === '' ? NaN : Number(t); };

  function activity(b, solved, onSolve) {
    const box = el('section', 'card', '<h3>' + b.title + '</h3>' + (b.q ? '<p>' + b.q + '</p>' : ''));
    const fb = el('p', 'fb'); fb.setAttribute('aria-live', 'polite');
    const say = (ok, msg) => { fb.className = 'fb ' + (ok ? 'ok' : 'no'); fb.textContent = (ok ? '✓ ' : '✗ ') + msg; };
    if (b.type === 'choice') {
      const row = el('div', 'row');
      b.options.forEach((o, i) => row.append(btn(o, () => {
        if (i === b.answer) { say(true, b.why); onSolve('correct'); } else say(false, 'ليس بعد. فكّر ثم حاول مرة أخرى.');
      })));
      box.append(row);
    } else {
      let fields = b.fields;
      if (b.type === 'count') {
        box.append(el('p', 'card', b.data.join(' · ')));
        fields = b.labels.map(l => [l, b.data.filter(x => x === l).length]);
      }
      const inputs = fields.map(([label]) => {
        const lab = el('label', 'row'); const i = el('input'); i.inputMode = 'decimal'; i.autocomplete = 'off';
        lab.append(el('span', '', label), i); box.append(lab); return i;
      });
      let hint = 0;
      const solution = b.solution || fields.map(([l, v]) => l + ' = ' + v).join('، ');
      const row = el('div', 'row');
      const hintBtn = btn('تلميح', () => {
        say(false, b.hints[hint++]); fb.className = 'fb'; if (hint >= b.hints.length) hintBtn.disabled = true;
      });
      row.append(btn('تحقق', () => {
        let wrong = 0;
        inputs.forEach((i, k) => { const bad = !(Math.abs(toNumber(i.value) - fields[k][1]) < 0.005); i.classList.toggle('bad', bad); i.setAttribute('aria-invalid', bad); wrong += bad; });
        if (wrong) say(false, 'خانات تحتاج مراجعة: ' + wrong + '. استعن بالتلميح.');
        else { say(true, 'إجابة صحيحة. ' + solution); onSolve('correct'); }
      }, 'primary'), hintBtn, btn('اكشف الحل', () => { fb.className = 'fb'; fb.textContent = solution; onSolve('revealed'); }));
      box.append(row);
    }
    box.append(fb);
    if (solved) box.append(el('p', 'mute', solved === 'revealed' ? 'أنجزته سابقاً بعد كشف الحل.' : 'أنجزته سابقاً بنجاح.'));
    return box;
  }

  function quiz(questions, onSubmit) {
    const box = el('section', 'card', '<h3>اختبار قصير</h3>');
    const picks = [];
    const sets = questions.map((q, i) => {
      const fs = el('fieldset', 'card'); fs.append(el('legend', '', (i + 1) + '. ' + q.q));
      q.options.forEach((o, k) => {
        const lab = el('label', 'row'); const r = el('input'); r.type = 'radio'; r.name = 'q' + i; r.onchange = () => { picks[i] = k; };
        lab.style.minHeight = '44px'; lab.append(r, document.createTextNode(o)); fs.append(lab);
      });
      box.append(fs); return fs;
    });
    const result = el('p', 'fb'); result.setAttribute('aria-live', 'polite');
    const submit = btn('سلّم الإجابات', () => {
      if (questions.some((_, i) => picks[i] === undefined)) { result.className = 'fb no'; result.textContent = 'أجب عن كل الأسئلة أولاً.'; return; }
      let score = 0;
      questions.forEach((q, i) => {
        const ok = picks[i] === q.answer; score += ok;
        sets[i].append(el('p', 'fb ' + (ok ? 'ok' : 'no'), (ok ? '✓ ' : '✗ الصحيح: ' + q.options[q.answer] + '. ') + q.why));
        sets[i].disabled = true;
      });
      submit.disabled = true; result.className = 'fb'; result.textContent = 'نتيجتك: ' + score + ' من ' + questions.length;
      box.append(btn('محاولة جديدة', () => box.replaceWith(quiz(questions, onSubmit))));
      onSubmit(score, questions.length);
    }, 'primary');
    box.append(submit, result);
    return box;
  }
  window.ChiUI = { el, btn, activity, quiz };
})();
/* يعزل المعادلات داخل النص العربي كي لا تنعكس */
(function () {
  const atom = '(?:\\([^()\\u0600-\\u06FF]*\\)|\\d+(?:\\.\\d+)?%?|[A-Za-zχ⅓]+)²?';
  const expr = new RegExp(atom + '(?:\\s*[=÷×−+/]\\s*' + atom + ')+', 'g');
  const fix = node => {
    const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    for (let t = w.currentNode.nodeType === 3 ? w.currentNode : w.nextNode(); t; t = w.nextNode()) {
      if (t.data.includes('\u2066') || t.parentElement?.closest('.math,textarea')) continue;
      const out = t.data.replace(expr, '\u2066$&\u2069');
      if (out !== t.data) t.data = out;
    }
  };
  new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(fix))).observe(document.getElementById('app'), { childList: true, subtree: true });
})();
