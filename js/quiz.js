/**
 * CodeArish v4.0 — Hybrid Quiz Engine (Auto-Graded MCQ + Admin-Reviewed Written Questions) + Official Diploma
 */
(function () {
  'use strict';

  let activeQuizTrack = 'html';
  let currentIndex = 0;
  let mcqScore = 0;
  let mcqTotal = 0;
  let writtenSubmittedCount = 0;
  let answered = false;

  function getOrderedTracks() {
    return Object.values((window.COURSE_DATA && window.COURSE_DATA.tracks) || {}).sort(
      (a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)
    );
  }

  window.openTrackCertificate = function openTrackCertificate(trackId, finalScore, total, pct) {
    const track = (window.COURSE_DATA.tracks || {})[trackId];
    const studentName =
      typeof window.getCurrentStudentName === 'function' ? window.getCurrentStudentName() : 'طالب كود عريش';

    document.getElementById('cert-student-name').textContent = studentName;
    document.getElementById('cert-track-text').textContent = `قد أتمّ بنجاح اختبار مسار ${track ? track.title : trackId}`;
    document.getElementById('cert-score-badge').textContent = `النتيجة: ${finalScore} من ${total} (${pct}%)`;
    document.getElementById('cert-date-text').textContent = `تاريخ الإصدار: ${new Intl.DateTimeFormat('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date())}`;

    window.openModal('certificate-modal');
  };

  window.selectQuizTrack = function selectQuizTrack(trackId) {
    if (!window.COURSE_DATA.tracks[trackId]) return;
    activeQuizTrack = trackId;
    currentIndex = 0;
    mcqScore = 0;
    mcqTotal = 0;
    writtenSubmittedCount = 0;
    answered = false;
    window.renderQuizView();
  };

  function renderTrackSelector() {
    const selector = document.getElementById('quiz-track-selector');
    if (!selector) return;
    const tracks = getOrderedTracks();
    if (!tracks.some((t) => t.id === activeQuizTrack) && tracks[0]) {
      activeQuizTrack = tracks[0].id;
    }

    selector.innerHTML = '';
    tracks.forEach((track) => {
      const list = (window.COURSE_DATA.quizzes || {})[track.id] || [];
      const mcqCnt = list.filter((q) => (q.questionType || 'mcq') === 'mcq').length;
      const writtenCnt = list.filter((q) => q.questionType === 'written').length;
      const best = window.AppState.quizBestScores[track.id];

      const card = document.createElement('button');
      card.type = 'button';
      card.className = `quiz-select-card${track.id === activeQuizTrack ? ' active' : ''}`;
      card.setAttribute('data-quiz-track', track.id);

      const badge = document.createElement('span');
      badge.className = 'tag';
      badge.style.borderColor = track.accentColor || '#F5A623';
      badge.style.color = track.accentColor || '#F5A623';
      badge.textContent = track.shortTitle;

      const title = document.createElement('strong');
      title.textContent = `اختبار ${track.title}`;

      const sub = document.createElement('span');
      sub.className = 'form-hint tnum';
      sub.id = `quiz-best-${track.id}`;
      const breakdown = writtenCnt > 0 ? `${mcqCnt} اختيار + ${writtenCnt} مراجعة مشرف` : `${list.length} سؤال`;
      sub.textContent = best
        ? `أعلى نتيجة تلقائية: ${best.score}/${best.total} (${best.percentage}%) · ${breakdown}`
        : `${breakdown} · لم يُختبر بعد`;

      card.appendChild(badge);
      card.appendChild(title);
      card.appendChild(sub);
      card.addEventListener('click', () => window.selectQuizTrack(track.id));
      selector.appendChild(card);
    });
  }

  function renderResult(container) {
    const pct = mcqTotal > 0 ? Math.round((mcqScore / mcqTotal) * 100) : 100;
    const passed = mcqTotal === 0 ? true : pct >= 60;
    const track = window.COURSE_DATA.tracks[activeQuizTrack];

    if (mcqTotal > 0 && window.CloudSync && typeof window.CloudSync.saveQuizScore === 'function') {
      window.CloudSync.saveQuizScore(activeQuizTrack, mcqScore, mcqTotal, pct);
    }

    renderTrackSelector();
    container.innerHTML = '';

    const box = document.createElement('div');
    box.style.cssText = 'text-align:center; display:flex; flex-direction:column; align-items:center; gap:14px; padding:12px 0;';

    const scoreTag = document.createElement('div');
    scoreTag.className = 'diploma-crest tnum';
    scoreTag.style.cssText = `width:96px; height:96px; border-radius:50%; font-size:1.65rem; font-weight:700; border-color:${passed ? 'var(--success)' : 'var(--accent)'}; color:${passed ? 'var(--success)' : 'var(--accent)'};`;
    scoreTag.textContent = mcqTotal > 0 ? `${pct}%` : '✓';

    const heading = document.createElement('h2');
    heading.style.fontSize = '1.35rem';
    heading.textContent = passed ? 'ممتاز — أنهيت الاختبار بنجاح' : 'محاولة جيدة — راجع الدروس وحاول مجدداً';

    const detail = document.createElement('p');
    detail.style.color = 'var(--ink-secondary)';
    const parts = [];
    if (mcqTotal > 0) parts.push(`الأسئلة التلقائية (MCQ): ${mcqScore} من ${mcqTotal} (${pct}%)`);
    if (writtenSubmittedCount > 0) {
      parts.push(`تم إرسال ${writtenSubmittedCount} إجابة تطبيقية للمشرف — سيصلك الرد في صندوق الوارد (Inbox)`);
    }
    detail.textContent = parts.join(' · ') || `أنهيت اختبار مسار ${track ? track.title : activeQuizTrack}.`;

    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex; flex-wrap:wrap; gap:10px; justify-content:center; margin-top:6px;';

    if (passed && mcqTotal > 0) {
      const certBtn = document.createElement('button');
      certBtn.type = 'button';
      certBtn.className = 'btn btn-primary';
      certBtn.id = 'show-certificate-btn';
      certBtn.innerHTML = `${window.iconSvg('award', 16)} <span>عرض شهادة الإتمام</span>`;
      certBtn.addEventListener('click', () => window.openTrackCertificate(activeQuizTrack, mcqScore, mcqTotal, pct));
      actions.appendChild(certBtn);
    }

    if (writtenSubmittedCount > 0) {
      const inboxBtn = document.createElement('button');
      inboxBtn.type = 'button';
      inboxBtn.className = 'btn btn-secondary';
      inboxBtn.innerHTML = `${window.iconSvg('mail', 15)} <span>متابعة صندوق الوارد (Inbox)</span>`;
      inboxBtn.addEventListener('click', () => window.navigateTo('inbox'));
      actions.appendChild(inboxBtn);
    }

    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'btn btn-secondary';
    retryBtn.id = 'retry-quiz-btn';
    retryBtn.innerHTML = `${window.iconSvg('refresh', 15)} <span>إعادة الاختبار</span>`;
    retryBtn.addEventListener('click', () => {
      currentIndex = 0;
      mcqScore = 0;
      mcqTotal = 0;
      writtenSubmittedCount = 0;
      answered = false;
      window.renderQuizView();
    });
    actions.appendChild(retryBtn);

    box.appendChild(scoreTag);
    box.appendChild(heading);
    box.appendChild(detail);
    box.appendChild(actions);
    container.appendChild(box);
  }

  window.renderQuizView = function renderQuizView() {
    renderTrackSelector();
    const container = document.getElementById('quiz-container');
    if (!container || !window.COURSE_DATA) return;

    const questions = (window.COURSE_DATA.quizzes && window.COURSE_DATA.quizzes[activeQuizTrack]) || [];
    if (questions.length === 0) {
      container.innerHTML = '<p class="form-hint" style="text-align:center; padding:24px;">لا توجد أسئلة مضافة لهذا المسار بعد — يمكن للمشرف إضافة عدد غير محدود من الأسئلة.</p>';
      return;
    }

    if (currentIndex >= questions.length) {
      renderResult(container);
      return;
    }

    const item = questions[currentIndex];
    const isWritten = item.questionType === 'written';
    answered = false;
    container.innerHTML = '';

    // Progress Header
    const header = document.createElement('div');
    header.style.cssText = 'display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; font-size:0.86rem; color:var(--ink-secondary); font-weight:600;';
    header.innerHTML = `<span class="tnum">السؤال ${currentIndex + 1} من ${questions.length}</span><span class="tag ${isWritten ? 'tag-accent' : ''}">${isWritten ? 'سؤال تطبيقي · مراجعة المشرف' : 'اختيار من متعدد · تصحيح تلقائي'}</span><span class="tnum" id="quiz-live-score">الدرجة التلقائية: ${mcqScore}</span>`;
    container.appendChild(header);

    const rail = document.createElement('div');
    rail.className = 'bar-rail';
    const fill = document.createElement('div');
    fill.className = 'bar-fill';
    fill.style.backgroundColor = 'var(--accent)';
    fill.style.width = `${Math.round(((currentIndex + 1) / questions.length) * 100)}%`;
    rail.appendChild(fill);
    container.appendChild(rail);

    const qText = document.createElement('h2');
    qText.className = 'quiz-question-text';
    qText.textContent = item.q;
    container.appendChild(qText);

    const feedbackDiv = document.createElement('div');
    feedbackDiv.className = 'quiz-feedback hidden';

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'btn btn-primary hidden';
    nextBtn.id = 'quiz-next-btn';
    nextBtn.style.alignSelf = 'flex-start';
    nextBtn.innerHTML =
      currentIndex === questions.length - 1
        ? `<span>عرض النتيجة النهائية</span> ${window.iconSvg('arrowLeft', 15)}`
        : `<span>السؤال التالي</span> ${window.iconSvg('arrowLeft', 15)}`;
    nextBtn.addEventListener('click', () => {
      currentIndex += 1;
      window.renderQuizView();
    });

    if (isWritten) {
      // Written / Open-Ended Question submitted for Admin Review → Inbox Feedback!
      const form = document.createElement('form');
      form.style.cssText = 'display:flex; flex-direction:column; gap:12px;';

      if (item.explanation) {
        const hintP = document.createElement('p');
        hintP.className = 'form-hint';
        hintP.textContent = `معيار التقييم: ${item.explanation}`;
        form.appendChild(hintP);
      }

      const ta = document.createElement('textarea');
      ta.id = 'quiz-written-answer';
      ta.className = 'form-input';
      ta.rows = 5;
      ta.required = true;
      ta.minLength = 2;
      ta.placeholder = 'اكتب إجابتك أو الكود المطلوب هنا بالتفصيل — سيراجعها المشرف ويرسل لك رده في صندوق الوارد (Inbox)…';

      const btnRow = document.createElement('div');
      btnRow.style.cssText = 'display:flex; gap:10px; flex-wrap:wrap;';

      const submitBtn = document.createElement('button');
      submitBtn.type = 'submit';
      submitBtn.id = 'quiz-written-submit-btn';
      submitBtn.className = 'btn btn-primary';
      submitBtn.innerHTML = `${window.iconSvg('mail', 15)} <span>إرسال الإجابة للمشرف للمراجعة</span>`;

      const skipBtn = document.createElement('button');
      skipBtn.type = 'button';
      skipBtn.className = 'btn btn-ghost btn-sm';
      skipBtn.textContent = 'تخطي هذا السؤال';
      skipBtn.addEventListener('click', () => {
        currentIndex += 1;
        window.renderQuizView();
      });

      btnRow.appendChild(submitBtn);
      btnRow.appendChild(skipBtn);
      form.appendChild(ta);
      form.appendChild(btnRow);

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (answered) return;
        const ans = ta.value.trim();
        if (ans.length < 2) return;

        const sb = window.getSupabaseClient();
        const user = window.AppState.user;
        if (!sb || !user) return;

        submitBtn.disabled = true;
        submitBtn.textContent = 'جاري إرسال إجابتك للمشرف…';
        try {
          const { error } = await sb.from('written_submissions').insert({
            user_id: user.id,
            track_id: activeQuizTrack,
            question_id: item.id,
            question_text: item.q,
            student_answer: ans,
          });
          if (error) {
            window.showToast(`تعذر إرسال الإجابة: ${error.message}`, 'error');
            submitBtn.disabled = false;
            submitBtn.innerHTML = `${window.iconSvg('mail', 15)} <span>إرسال الإجابة للمشرف للمراجعة</span>`;
            return;
          }
          answered = true;
          writtenSubmittedCount += 1;
          ta.disabled = true;
          submitBtn.classList.add('hidden');
          skipBtn.classList.add('hidden');
          feedbackDiv.className = 'quiz-feedback correct';
          feedbackDiv.textContent = 'تم إرسال إجابتك إلى المشرف بنجاح ✓ — سيراجعها المشرف ويرسل لك تقييمه وتعقيبه مباشرة في صندوق الوارد (Inbox).';
          nextBtn.classList.remove('hidden');
          if (window.InboxStore) {
            window.InboxStore.loadStudentInbox();
            if (window.AppState.profile && window.AppState.profile.role === 'admin') {
              window.InboxStore.loadAdminReviews();
            }
          }
          window.showToast('تم إرسال إجابتك للمشرف للمراجعة', 'success');
        } catch (err) {
          window.showToast('حدث خطأ أثناء الإرسال', 'error');
          submitBtn.disabled = false;
        }
      });

      container.appendChild(form);
    } else {
      // Standard Auto-Graded MCQ Question
      const optionsDiv = document.createElement('div');
      optionsDiv.className = 'quiz-options';

      (item.options || []).forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quiz-option';
        btn.setAttribute('data-option-idx', String(idx));

        const leftWrap = document.createElement('span');
        leftWrap.style.cssText = 'display:inline-flex; align-items:center; gap:10px;';

        const keyBadge = document.createElement('span');
        keyBadge.className = 'quiz-opt-key';
        keyBadge.textContent = String(idx + 1);

        const textSpan = document.createElement('span');
        textSpan.textContent = opt;

        leftWrap.appendChild(keyBadge);
        leftWrap.appendChild(textSpan);

        const statusSpan = document.createElement('span');
        btn.appendChild(leftWrap);
        btn.appendChild(statusSpan);

        btn.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          mcqTotal += 1;
          const isCorrect = idx === item.answer;
          if (isCorrect) mcqScore += 1;

          optionsDiv.querySelectorAll('.quiz-option').forEach((oBtn, oIdx) => {
            oBtn.disabled = true;
            if (oIdx === item.answer) {
              oBtn.classList.add('correct');
              oBtn.lastChild.innerHTML = window.iconSvg('check', 16);
            } else if (oIdx === idx && !isCorrect) {
              oBtn.classList.add('wrong');
              oBtn.lastChild.innerHTML = window.iconSvg('x', 16);
            }
          });

          const scoreEl = document.getElementById('quiz-live-score');
          if (scoreEl) scoreEl.textContent = `الدرجة التلقائية: ${mcqScore}`;
          feedbackDiv.className = `quiz-feedback ${isCorrect ? 'correct' : 'wrong'}`;
          feedbackDiv.textContent = `${isCorrect ? 'إجابة صحيحة —' : 'إجابة غير صحيحة —'} ${item.explanation}`;
          nextBtn.classList.remove('hidden');
        });

        optionsDiv.appendChild(btn);
      });

      container.appendChild(optionsDiv);
    }

    container.appendChild(feedbackDiv);
    container.appendChild(nextBtn);
  };

  window.initQuizModule = function initQuizModule() {
    const printBtn = document.getElementById('cert-print-btn');
    if (printBtn) {
      printBtn.innerHTML = `${window.iconSvg('printer', 15)} <span>طباعة / حفظ PDF</span>`;
      printBtn.addEventListener('click', () => window.print());
    }

    document.addEventListener('keydown', (e) => {
      if (window.AppState.currentView !== 'quiz') return;
      if (document.querySelector('.modal-backdrop:not(.hidden)')) return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;

      if (['1', '2', '3', '4'].includes(e.key) && !answered) {
        const idx = Number(e.key) - 1;
        const btn = document.querySelector(`#quiz-container .quiz-option[data-option-idx="${idx}"]`);
        if (btn && !btn.disabled) btn.click();
      } else if (e.key === 'Enter' && answered) {
        const nextBtn = document.getElementById('quiz-next-btn');
        if (nextBtn && !nextBtn.classList.contains('hidden')) nextBtn.click();
      }
    });
  };
})();
