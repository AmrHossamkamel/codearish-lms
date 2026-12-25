/**
 * CodeArish v3.0 — Auto-Graded Interactive Coding Challenge Engine
 * Executes declarative DOM, Computed CSS, and JavaScript function/event tests safely inside a sandboxed iframe.
 */
(function () {
  'use strict';

  window.ChallengesStore = {
    byLesson: {}, // { lessonId: challengeRow }
    submissions: {}, // { challengeId: submissionRow }

    async loadAll() {
      const sb = window.getSupabaseClient();
      const user = window.AppState.user;
      if (!sb || !user) return;

      try {
        const [chRes, subRes] = await Promise.all([
          sb.from('coding_challenges').select('*'),
          sb.from('challenge_submissions').select('*').eq('user_id', user.id),
        ]);

        const byLesson = {};
        (chRes.data || []).forEach((row) => {
          byLesson[row.lesson_id] = row;
        });
        this.byLesson = byLesson;

        const subs = {};
        (subRes.data || []).forEach((row) => {
          subs[row.challenge_id] = row;
        });
        this.submissions = subs;
      } catch (err) {
        console.error('Challenges load error:', err);
      }
    },

    getSolvedCount() {
      return Object.values(this.submissions).filter((s) => s.passed).length;
    },

    getTotalChallengeXP() {
      return Object.values(this.submissions)
        .filter((s) => s.passed)
        .reduce((sum, s) => sum + Number(s.xp_earned || 50), 0);
    },
  };

  let activeRunnerToken = null;
  let activeRunnerCallback = null;

  window.addEventListener('message', (event) => {
    const iframe = document.getElementById('challenge-runner-iframe');
    if (!iframe || event.source !== iframe.contentWindow) return;
    if (!event.data || event.data.source !== 'codearish-challenge-runner') return;
    if (event.data.token !== activeRunnerToken) return;
    if (typeof activeRunnerCallback === 'function') {
      activeRunnerCallback(event.data.results || [], event.data.runtimeError || null);
    }
  });

  function buildRunnerSrcdoc(htmlCode, cssCode, jsCode, tests, token) {
    const safeTestsJson = JSON.stringify(tests || []).replace(/<\/script/gi, '<\\/script');
    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <style>
    body { font-family: Tahoma, sans-serif; direction: rtl; background: #0C0E12; color: #F3F4F0; padding: 14px; margin: 0; }
    ${cssCode}
  </style>
</head>
<body>
  ${htmlCode}
  <script>
    var __runtimeError = null;
    window.addEventListener('error', function(e) { __runtimeError = e.message; });
    try {
      ${jsCode}
    } catch (err) {
      __runtimeError = err.message;
    }

    (function runTests() {
      var tests = ${safeTestsJson};
      var results = [];

      function evalOne(t) {
        try {
          if (t.type === 'selector_exists') {
            var el = document.querySelector(t.selector);
            return { label: t.label, pass: Boolean(el), detail: el ? '' : 'العنصر المطلوب غير موجود: ' + t.selector };
          }
          if (t.type === 'selector_text_nonempty') {
            var el2 = document.querySelector(t.selector);
            var ok2 = Boolean(el2 && el2.textContent.trim().length > 0);
            return { label: t.label, pass: ok2, detail: ok2 ? '' : 'اكتب نصاً واضحاً داخل ' + t.selector };
          }
          if (t.type === 'selector_count_min') {
            var cnt = document.querySelectorAll(t.selector).length;
            var ok3 = cnt >= (t.min || 1);
            return { label: t.label, pass: ok3, detail: ok3 ? '' : 'العدد الحالي: ' + cnt + ' والمطلوب على الأقل ' + t.min };
          }
          if (t.type === 'attr_exists') {
            var el4 = document.querySelector(t.selector);
            var val4 = el4 ? el4.getAttribute(t.attr) : null;
            var ok4 = Boolean(val4 && val4.trim().length > 0);
            return { label: t.label, pass: ok4, detail: ok4 ? '' : 'تأكد من إضافة الصفة ' + t.attr + ' بقيمة غير فارغة' };
          }
          if (t.type === 'css_prop') {
            var el5 = document.querySelector(t.selector);
            var actual5 = el5 ? getComputedStyle(el5)[t.prop] : '';
            var ok5 = actual5 === t.expected;
            return { label: t.label, pass: ok5, detail: ok5 ? '' : 'القيمة الحالية: ' + (actual5 || 'غير محددة') + ' والمطلوب: ' + t.expected };
          }
          if (t.type === 'css_prop_min_px') {
            var el6 = document.querySelector(t.selector);
            var px = el6 ? parseFloat(getComputedStyle(el6)[t.prop]) || 0 : 0;
            var ok6 = px >= (t.min || 1);
            return { label: t.label, pass: ok6, detail: ok6 ? '' : 'القيمة الحالية: ' + Math.round(px) + 'px والمطلوب ' + t.min + 'px فأكثر' };
          }
          if (t.type === 'css_prop_min_num') {
            var el7 = document.querySelector(t.selector);
            var num = el7 ? parseFloat(getComputedStyle(el7)[t.prop]) || 0 : 0;
            var ok7 = num >= (t.min || 1);
            return { label: t.label, pass: ok7, detail: ok7 ? '' : 'القيمة الحالية: ' + num + ' والمطلوب ' + t.min + ' فأكثر' };
          }
          if (t.type === 'js_var_type') {
            var exists = typeof window[t.name] !== 'undefined';
            var actualType = typeof window[t.name];
            var ok8 = exists && actualType === t.expected;
            return { label: t.label, pass: ok8, detail: ok8 ? '' : 'النوع الحالي: ' + actualType + ' (استخدم var أو window.' + t.name + ')' };
          }
          if (t.type === 'js_var_nonempty') {
            var val9 = window[t.name];
            var ok9 = typeof val9 === 'string' && val9.trim().length > 0;
            return { label: t.label, pass: ok9, detail: ok9 ? '' : 'أعطِ المتغير ' + t.name + ' قيمة نصية غير فارغة' };
          }
          if (t.type === 'js_var_min') {
            var val10 = Number(window[t.name]);
            var ok10 = !Number.isNaN(val10) && val10 >= t.min;
            return { label: t.label, pass: ok10, detail: ok10 ? '' : 'القيمة الحالية: ' + window[t.name] + ' والمطلوب أكبر من ' + (t.min - 1) };
          }
          if (t.type === 'js_fn_call') {
            var fn = window[t.fn];
            if (typeof fn !== 'function') {
              return { label: t.label, pass: false, detail: 'الدالة ' + t.fn + ' غير معرّفة' };
            }
            var got = fn.apply(null, t.args || []);
            var ok11 = JSON.stringify(got) === JSON.stringify(t.expected);
            return { label: t.label, pass: ok11, detail: ok11 ? '' : 'أرجعت الدالة: ' + JSON.stringify(got) + ' والمتوقع: ' + JSON.stringify(t.expected) };
          }
          if (t.type === 'js_click_changes_text') {
            var b = document.querySelector(t.buttonSelector);
            var target = document.querySelector(t.targetSelector);
            if (!b || !target) return { label: t.label, pass: false, detail: 'الزر أو العنصر المستهدف غير موجود' };
            var before = target.textContent;
            b.click();
            var after = target.textContent;
            var ok12 = before !== after;
            return { label: t.label, pass: ok12, detail: ok12 ? '' : 'لم يتغير نص ' + t.targetSelector + ' بعد النقر على ' + t.buttonSelector };
          }
          return { label: t.label, pass: false, detail: 'نوع اختبار غير معروف' };
        } catch (e) {
          return { label: t.label, pass: false, detail: 'خطأ أثناء التنفيذ: ' + e.message };
        }
      }

      for (var i = 0; i < tests.length; i++) {
        results.push(evalOne(tests[i]));
      }
      parent.postMessage({
        source: 'codearish-challenge-runner',
        token: ${JSON.stringify(token)},
        results: results,
        runtimeError: __runtimeError
      }, '*');
    })();
  <\/script>
</body>
</html>`;
  }

  window.renderChallengePanel = function renderChallengePanel(lesson, track) {
    const challenge = window.ChallengesStore.byLesson[lesson.id];
    if (!challenge) return null;

    const existingSub = window.ChallengesStore.submissions[challenge.id];
    const isSolved = Boolean(existingSub && existingSub.passed);

    const card = document.createElement('section');
    card.className = 'challenge-panel';
    card.id = 'lesson-challenge-panel';
    card.setAttribute('aria-label', 'التحدي العملي بالتصحيح التلقائي');

    // Header
    const head = document.createElement('div');
    head.className = 'challenge-head';

    const titleWrap = document.createElement('div');
    const badges = document.createElement('div');
    badges.style.cssText = 'display:flex; gap:8px; flex-wrap:wrap; margin-bottom:6px;';

    const xpTag = document.createElement('span');
    xpTag.className = 'tag tag-accent tnum';
    xpTag.textContent = `+${challenge.xp_reward || 50} XP`;

    const statusTag = document.createElement('span');
    statusTag.id = 'challenge-status-badge';
    statusTag.className = isSolved ? 'tag tag-success' : 'tag';
    statusTag.textContent = isSolved ? 'تم اجتياز التحدي ✓' : 'تحدي عملي بتصحيح تلقائي';

    badges.appendChild(xpTag);
    badges.appendChild(statusTag);

    const h3 = document.createElement('h3');
    h3.style.fontSize = '1.1rem';
    h3.textContent = 'تحدي الدرس العملي';

    const promptP = document.createElement('p');
    promptP.className = 'lesson-summary';
    promptP.style.marginTop = '4px';
    promptP.textContent = challenge.prompt;

    titleWrap.appendChild(badges);
    titleWrap.appendChild(h3);
    titleWrap.appendChild(promptP);
    head.appendChild(titleWrap);
    card.appendChild(head);

    // Hint box (hidden initially)
    const hintBox = document.createElement('div');
    hintBox.className = 'form-alert success hidden';
    hintBox.id = 'challenge-hint-box';
    hintBox.textContent = `تلميح: ${challenge.hint}`;
    card.appendChild(hintBox);

    // Editor + Preview Split
    const split = document.createElement('div');
    split.className = 'challenge-split';

    const editorBox = document.createElement('div');
    editorBox.className = 'ide-pane';

    const defaultTab = track.id === 'css' ? 'css' : track.id === 'js' ? 'js' : 'html';
    const tabBar = document.createElement('div');
    tabBar.className = 'ide-pane-bar';

    const tabGroup = document.createElement('div');
    tabGroup.className = 'ide-tabs';

    const stateCode = {
      html: existingSub ? existingSub.submitted_html : challenge.starter_html || '',
      css: existingSub ? existingSub.submitted_css : challenge.starter_css || '',
      js: existingSub ? existingSub.submitted_js : challenge.starter_js || '',
    };

    const textareas = {};
    ['html', 'css', 'js'].forEach((lang) => {
      const tBtn = document.createElement('button');
      tBtn.type = 'button';
      tBtn.className = `editor-tab${lang === defaultTab ? ' active' : ''}`;
      tBtn.setAttribute('data-ch-tab', lang);
      tBtn.textContent = lang === 'html' ? 'HTML' : lang === 'css' ? 'CSS' : 'JS';
      tBtn.addEventListener('click', () => {
        tabGroup.querySelectorAll('.editor-tab').forEach((b) => b.classList.toggle('active', b === tBtn));
        ['html', 'css', 'js'].forEach((k) => textareas[k].classList.toggle('hidden', k !== lang));
      });
      tabGroup.appendChild(tBtn);

      const ta = document.createElement('textarea');
      ta.className = `code-textarea challenge-textarea${lang === defaultTab ? '' : ' hidden'}`;
      ta.id = `challenge-editor-${lang}`;
      ta.spellcheck = false;
      ta.value = stateCode[lang];
      ta.setAttribute('aria-label', `محرر التحدي ${lang.toUpperCase()}`);
      textareas[lang] = ta;
    });

    tabBar.appendChild(tabGroup);
    editorBox.appendChild(tabBar);
    ['html', 'css', 'js'].forEach((lang) => editorBox.appendChild(textareas[lang]));

    // Right side: Preview + Test Results
    const rightPane = document.createElement('div');
    rightPane.className = 'ide-pane';

    const prevBar = document.createElement('div');
    prevBar.className = 'ide-pane-bar';
    prevBar.innerHTML = `<span style="font-size:0.82rem; font-weight:600; color:var(--ink-secondary);">نتيجة التحدي والاختبارات</span>`;

    const iframe = document.createElement('iframe');
    iframe.id = 'challenge-runner-iframe';
    iframe.className = 'challenge-iframe';
    iframe.title = 'معاينة التحدي البرمجي';
    iframe.sandbox = 'allow-scripts';

    const resultsList = document.createElement('div');
    resultsList.className = 'challenge-tests-list';
    resultsList.id = 'challenge-tests-results';
    resultsList.setAttribute('aria-live', 'polite');

    // Initial unrun test checklist
    (challenge.tests || []).forEach((t) => {
      const item = document.createElement('div');
      item.className = 'test-case-row';
      item.innerHTML = `<span class="test-dot"></span><span></span>`;
      item.querySelector('span:last-child').textContent = t.label;
      resultsList.appendChild(item);
    });

    rightPane.appendChild(prevBar);
    rightPane.appendChild(iframe);
    rightPane.appendChild(resultsList);

    split.appendChild(editorBox);
    split.appendChild(rightPane);
    card.appendChild(split);

    // Action Bar
    const actionBar = document.createElement('div');
    actionBar.className = 'challenge-actions';

    const runTestsBtn = document.createElement('button');
    runTestsBtn.type = 'button';
    runTestsBtn.className = 'btn btn-primary btn-sm';
    runTestsBtn.id = 'challenge-run-tests-btn';
    runTestsBtn.innerHTML = `${window.iconSvg('play', 14)} <span>تحقق من الحل (Run Tests)</span>`;

    const hintBtn = document.createElement('button');
    hintBtn.type = 'button';
    hintBtn.className = 'btn btn-secondary btn-sm';
    hintBtn.id = 'challenge-hint-btn';
    hintBtn.textContent = 'إظهار تلميح';
    hintBtn.addEventListener('click', () => {
      hintBox.classList.toggle('hidden');
    });

    const solutionBtn = document.createElement('button');
    solutionBtn.type = 'button';
    solutionBtn.className = 'btn btn-ghost btn-sm';
    solutionBtn.id = 'challenge-solution-btn';
    solutionBtn.textContent = 'تعبئة الحل النموذجي';
    solutionBtn.addEventListener('click', () => {
      textareas.html.value = challenge.solution_html || '';
      textareas.css.value = challenge.solution_css || '';
      textareas.js.value = challenge.solution_js || '';
      window.showToast('تم تحميل الحل النموذجي — اضغط «تحقق من الحل» لتشغيل الاختبارات');
    });

    const resetChBtn = document.createElement('button');
    resetChBtn.type = 'button';
    resetChBtn.className = 'btn btn-ghost btn-sm';
    resetChBtn.textContent = 'إعادة البدء';
    resetChBtn.addEventListener('click', () => {
      textareas.html.value = challenge.starter_html || '';
      textareas.css.value = challenge.starter_css || '';
      textareas.js.value = challenge.starter_js || '';
      window.showToast('تمت إعادة ضبط كود التحدي');
    });

    runTestsBtn.addEventListener('click', () => {
      const h = textareas.html.value;
      const c = textareas.css.value;
      const j = textareas.js.value;

      activeRunnerToken = `${challenge.id}-${Date.now()}`;
      runTestsBtn.disabled = true;
      runTestsBtn.textContent = 'جاري تشغيل الاختبارات…';

      activeRunnerCallback = async (results, runtimeError) => {
        runTestsBtn.disabled = false;
        runTestsBtn.innerHTML = `${window.iconSvg('play', 14)} <span>تحقق من الحل (Run Tests)</span>`;

        resultsList.innerHTML = '';
        if (runtimeError) {
          const errDiv = document.createElement('div');
          errDiv.className = 'test-case-row fail';
          errDiv.textContent = `خطأ برمجي (Runtime Error): ${runtimeError}`;
          resultsList.appendChild(errDiv);
        }

        let passedCount = 0;
        results.forEach((r) => {
          if (r.pass) passedCount += 1;
          const row = document.createElement('div');
          row.className = `test-case-row ${r.pass ? 'pass' : 'fail'}`;
          row.innerHTML = `<span>${window.iconSvg(r.pass ? 'check' : 'x', 14)}</span><div><strong></strong><div class="form-hint"></div></div>`;
          row.querySelector('strong').textContent = r.label;
          row.querySelector('.form-hint').textContent = r.detail || (r.pass ? 'اجتاز الاختبار' : '');
          resultsList.appendChild(row);
        });

        const total = results.length;
        const allPassed = total > 0 && passedCount === total && !runtimeError;

        // Persist submission to Supabase
        const sb = window.getSupabaseClient();
        const user = window.AppState.user;
        if (sb && user) {
          const xpEarned = allPassed ? Number(challenge.xp_reward || 50) : 0;
          const prevPassed = Boolean(window.ChallengesStore.submissions[challenge.id]?.passed);
          const payload = {
            user_id: user.id,
            challenge_id: challenge.id,
            track_id: track.id,
            passed: allPassed || prevPassed,
            passed_tests: passedCount,
            total_tests: total,
            xp_earned: allPassed || prevPassed ? Number(challenge.xp_reward || 50) : 0,
            submitted_html: h,
            submitted_css: c,
            submitted_js: j,
            updated_at: new Date().toISOString(),
          };
          const { data } = await sb
            .from('challenge_submissions')
            .upsert(payload, { onConflict: 'user_id,challenge_id' })
            .select('*')
            .single();
          if (data) window.ChallengesStore.submissions[challenge.id] = data;
        }

        if (allPassed) {
          statusTag.className = 'tag tag-success';
          statusTag.textContent = 'تم اجتياز التحدي ✓';
          // Auto-mark lesson completed too!
          if (window.CloudSync && !window.AppState.completedLessons.has(lesson.id)) {
            await window.CloudSync.setLessonCompleted(track.id, lesson.id, true);
          }
          if (typeof window.renderDashboard === 'function') window.renderDashboard();
          window.showToast(`ممتاز! اجتزت جميع الاختبارات (${passedCount}/${total}) وكسبت +${challenge.xp_reward || 50} XP`, 'success');
        } else {
          window.showToast(`اجتزت ${passedCount} من ${total} اختبارات — راجع الملاحظات وحاول مجدداً`, 'error');
        }
      };

      iframe.srcdoc = buildRunnerSrcdoc(h, c, j, challenge.tests, activeRunnerToken);
    });

    actionBar.appendChild(runTestsBtn);
    actionBar.appendChild(hintBtn);
    actionBar.appendChild(solutionBtn);
    actionBar.appendChild(resetChBtn);
    card.appendChild(actionBar);

    // Paint initial starter preview once mounted
    requestAnimationFrame(() => {
      iframe.srcdoc = buildRunnerSrcdoc(stateCode.html, stateCode.css, stateCode.js, [], 'init-preview');
    });

    return card;
  };
})();
