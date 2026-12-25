/**
 * CodeArish v3.0 — Practical Community & Analytics Module
 * 1. Personal Cloud Lesson Notes (lesson_notes)
 * 2. Lesson Q&A Discussions with anti-spoofing Admin badge (lesson_comments)
 * 3. XP, Rank Levels & Live Leaderboard (get_leaderboard RPC)
 * 4. Admin Students Analytics Table + Excel UTF-8 CSV Export (get_admin_student_analytics RPC)
 */
(function () {
  'use strict';

  /* -------------------- XP & Rank System -------------------- */
  window.getRankInfo = function getRankInfo(xp) {
    const val = Number(xp || 0);
    if (val >= 600) return { title: 'مهندس ويب متقدم', nextXp: 1000, pct: 100 };
    if (val >= 300) return { title: 'مطوّر متفوّق', nextXp: 600, pct: Math.round(((val - 300) / 300) * 100) };
    if (val >= 100) return { title: 'مطوّر واجهات', nextXp: 300, pct: Math.round(((val - 100) / 200) * 100) };
    return { title: 'مبرمج مبتدئ', nextXp: 100, pct: Math.round((val / 100) * 100) };
  };

  window.computeCurrentUserXP = function computeCurrentUserXP() {
    const lessonsXP = (window.AppState.completedLessons ? window.AppState.completedLessons.size : 0) * 20;
    const challengesXP =
      window.ChallengesStore && typeof window.ChallengesStore.getTotalChallengeXP === 'function'
        ? window.ChallengesStore.getTotalChallengeXP()
        : 0;
    const passedQuizzes = Object.values(window.AppState.quizBestScores || {}).filter((q) => q.percentage >= 60).length;
    return lessonsXP + challengesXP + passedQuizzes * 100;
  };

  /* -------------------- 1. Personal Cloud Lesson Notes -------------------- */
  window.renderLessonNotesBox = function renderLessonNotesBox(lessonId) {
    const box = document.createElement('section');
    box.className = 'extras-card';
    box.id = 'lesson-notes-box';

    const head = document.createElement('div');
    head.className = 'panel-head';
    head.style.marginBottom = '12px';
    head.innerHTML = `<h3 class="panel-title">${window.iconSvg('edit', 16)} <span>ملاحظاتي الخاصة على الدرس</span></h3><span class="form-hint" id="note-sync-meta">محفوظة سحابياً لحسابك فقط</span>`;

    const textarea = document.createElement('textarea');
    textarea.id = 'lesson-note-textarea';
    textarea.className = 'form-input';
    textarea.placeholder = 'اكتب ملخصاً أو ملاحظة سريعة تراجعها قبل الامتحان…';
    textarea.rows = 3;

    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex; justify-content:flex-start; margin-top:10px;';

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'btn btn-secondary btn-sm';
    saveBtn.id = 'lesson-note-save-btn';
    saveBtn.innerHTML = `${window.iconSvg('cloud', 14)} <span>حفظ الملاحظة</span>`;

    saveBtn.addEventListener('click', async () => {
      const sb = window.getSupabaseClient();
      const user = window.AppState.user;
      if (!sb || !user) return;
      saveBtn.disabled = true;
      saveBtn.textContent = 'جاري الحفظ…';
      try {
        const { error } = await sb.from('lesson_notes').upsert(
          {
            user_id: user.id,
            lesson_id: lessonId,
            content: textarea.value,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,lesson_id' }
        );
        if (error) {
          window.showToast(`تعذر حفظ الملاحظة: ${error.message}`, 'error');
        } else {
          const meta = box.querySelector('#note-sync-meta');
          if (meta) meta.textContent = 'تم الحفظ في Supabase ✓';
          window.showToast('تم حفظ ملاحظتك الخاصة', 'success');
        }
      } finally {
        saveBtn.disabled = false;
        saveBtn.innerHTML = `${window.iconSvg('cloud', 14)} <span>حفظ الملاحظة</span>`;
      }
    });

    actions.appendChild(saveBtn);
    box.appendChild(head);
    box.appendChild(textarea);
    box.appendChild(actions);

    // Load saved note asynchronously
    (async () => {
      const sb = window.getSupabaseClient();
      const user = window.AppState.user;
      if (!sb || !user) return;
      const { data } = await sb
        .from('lesson_notes')
        .select('content')
        .eq('user_id', user.id)
        .eq('lesson_id', lessonId)
        .maybeSingle();
      if (data && typeof data.content === 'string') {
        textarea.value = data.content;
      }
    })();

    return box;
  };

  /* -------------------- 2. Lesson Q&A Discussions -------------------- */
  window.renderLessonQABox = function renderLessonQABox(lessonId) {
    const box = document.createElement('section');
    box.className = 'extras-card';
    box.id = 'lesson-qa-box';

    const head = document.createElement('div');
    head.className = 'panel-head';
    head.style.marginBottom = '12px';
    head.innerHTML = `<h3 class="panel-title">${window.iconSvg('book', 16)} <span>أسئلة ومناقشات الدرس</span></h3><span class="form-hint" id="qa-count-meta"></span>`;

    const form = document.createElement('form');
    form.style.cssText = 'display:flex; gap:8px; margin-bottom:14px; flex-wrap:wrap;';

    const input = document.createElement('input');
    input.type = 'text';
    input.id = 'lesson-qa-input';
    input.className = 'form-input';
    input.style.flex = '1';
    input.placeholder = 'اطرح سؤالاً أو أضف إجابة لزملائك حول هذا الدرس…';
    input.required = true;
    input.minLength = 2;
    input.maxLength = 1000;
    input.autocomplete = 'off';

    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'btn btn-primary btn-sm';
    submitBtn.id = 'lesson-qa-submit-btn';
    submitBtn.textContent = 'نشر السؤال';

    form.appendChild(input);
    form.appendChild(submitBtn);

    const listEl = document.createElement('div');
    listEl.id = 'lesson-qa-list';
    listEl.style.cssText = 'display:flex; flex-direction:column; gap:10px;';

    async function loadComments() {
      const sb = window.getSupabaseClient();
      if (!sb || !window.AppState.user) return;
      const { data, error } = await sb
        .from('lesson_comments')
        .select('id, user_id, author_name, author_role, body, created_at')
        .eq('lesson_id', lessonId)
        .order('created_at', { ascending: false })
        .limit(30);

      if (error) return;
      const rows = data || [];
      const countEl = box.querySelector('#qa-count-meta');
      if (countEl) countEl.textContent = `${rows.length} مشاركة`;

      listEl.innerHTML = '';
      if (rows.length === 0) {
        listEl.innerHTML = '<p class="form-hint">لا توجد أسئلة بعد — كن أول من يطرح سؤالاً حول هذا الدرس.</p>';
        return;
      }

      const meId = window.AppState.user.id;
      const isAdmin = Boolean(window.AppState.profile && window.AppState.profile.role === 'admin');

      rows.forEach((c) => {
        const item = document.createElement('div');
        item.className = 'qa-comment-item';

        const top = document.createElement('div');
        top.style.cssText = 'display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:6px; flex-wrap:wrap;';

        const authorWrap = document.createElement('div');
        authorWrap.style.cssText = 'display:flex; align-items:center; gap:8px;';

        const strong = document.createElement('strong');
        strong.style.fontSize = '0.9rem';
        strong.textContent = c.author_name;
        authorWrap.appendChild(strong);

        if (c.author_role === 'admin') {
          const adminTag = document.createElement('span');
          adminTag.className = 'tag tag-accent';
          adminTag.textContent = 'مشرف';
          authorWrap.appendChild(adminTag);
        }

        const dateSpan = document.createElement('span');
        dateSpan.className = 'form-hint';
        dateSpan.textContent = new Intl.DateTimeFormat('ar-EG', { dateStyle: 'medium', timeStyle: 'short' }).format(
          new Date(c.created_at)
        );
        authorWrap.appendChild(dateSpan);
        top.appendChild(authorWrap);

        if (c.user_id === meId || isAdmin) {
          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'btn btn-ghost btn-sm';
          delBtn.style.color = 'var(--danger)';
          delBtn.textContent = 'حذف';
          delBtn.addEventListener('click', async () => {
            const { error: delErr } = await sb.from('lesson_comments').delete().eq('id', c.id);
            if (!delErr) {
              window.showToast('تم حذف المشاركة');
              loadComments();
            }
          });
          top.appendChild(delBtn);
        }

        const bodyP = document.createElement('p');
        bodyP.style.cssText = 'font-size:0.9rem; color:var(--ink-secondary); white-space:pre-wrap; word-break:break-word;';
        bodyP.textContent = c.body;

        item.appendChild(top);
        item.appendChild(bodyP);
        listEl.appendChild(item);
      });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (text.length < 2) return;
      const sb = window.getSupabaseClient();
      const user = window.AppState.user;
      if (!sb || !user) return;

      submitBtn.disabled = true;
      try {
        const { error } = await sb.from('lesson_comments').insert({
          lesson_id: lessonId,
          user_id: user.id,
          body: text,
        });
        if (error) {
          window.showToast(`تعذر النشر: ${error.message}`, 'error');
        } else {
          input.value = '';
          window.showToast('تم نشر مشاركتك', 'success');
          loadComments();
        }
      } finally {
        submitBtn.disabled = false;
      }
    });

    box.appendChild(head);
    box.appendChild(form);
    box.appendChild(listEl);
    loadComments();
    return box;
  };

  /* -------------------- 3. Live Leaderboard View -------------------- */
  window.renderLeaderboardView = async function renderLeaderboardView() {
    const tbody = document.getElementById('leaderboard-tbody');
    const summaryEl = document.getElementById('leaderboard-my-summary');
    if (!tbody) return;

    const myXp = window.computeCurrentUserXP();
    const myRank = window.getRankInfo(myXp);
    if (summaryEl) {
      summaryEl.textContent = `نقاطك الحالية: ${myXp} XP · الرتبة: ${myRank.title}`;
    }

    const sb = window.getSupabaseClient();
    if (!sb || !window.AppState.user) return;

    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:var(--ink-muted); padding:20px;">جاري تحميل لوحة المتصدرين…</td></tr>';
    const { data, error } = await sb.rpc('get_leaderboard');
    if (error) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--danger); padding:20px;">تعذر تحميل البيانات: ${error.message}</td></tr>`;
      return;
    }

    const rows = data || [];
    tbody.innerHTML = '';
    const meId = window.AppState.user.id;

    rows.forEach((r, idx) => {
      const tr = document.createElement('tr');
      if (r.user_id === meId) tr.className = 'highlight-row';
      const rankInfo = window.getRankInfo(r.total_xp);

      const cells = [
        `#${idx + 1}`,
        r.full_name + (r.user_id === meId ? ' (أنت)' : ''),
        rankInfo.title,
        String(r.lessons_done),
        String(r.challenges_solved),
        `${r.total_xp} XP`,
      ];

      cells.forEach((val, cIdx) => {
        const td = document.createElement('td');
        if (cIdx === 0 || cIdx >= 3) td.className = 'tnum';
        if (cIdx === 5) td.style.cssText = 'font-weight:700; color:var(--accent);';
        td.textContent = val;
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
  };

  /* -------------------- 4. Admin Students Analytics & CSV Export -------------------- */
  let cachedAdminStudents = [];

  function renderAdminStudentsTable(query = '') {
    const tbody = document.getElementById('admin-students-tbody');
    if (!tbody) return;
    const q = query.trim().toLowerCase();
    const filtered = q
      ? cachedAdminStudents.filter(
          (s) =>
            (s.full_name || '').toLowerCase().includes(q) ||
            (s.email || '').toLowerCase().includes(q) ||
            (s.preferred_track || '').toLowerCase().includes(q)
        )
      : cachedAdminStudents;

    tbody.innerHTML = '';
    if (filtered.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" style="text-align:center; color:var(--ink-muted); padding:20px;">لا توجد نتائج مطابقة.</td></tr>';
      return;
    }

    filtered.forEach((s) => {
      const tr = document.createElement('tr');
      const cols = [
        s.full_name,
        s.email,
        s.role === 'admin' ? 'مشرف' : 'طالب',
        (s.preferred_track || 'html').toUpperCase(),
        String(s.lessons_done),
        String(s.challenges_solved),
        `${s.avg_quiz_pct}%`,
        `${s.total_xp} XP`,
      ];
      cols.forEach((val, idx) => {
        const td = document.createElement('td');
        if (idx === 1) td.className = 'ltr';
        if (idx >= 4) td.className = 'tnum';
        if (idx === 7) td.style.cssText = 'font-weight:700; color:var(--accent);';
        td.textContent = val;
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
  }

  window.renderAdminStudentsAnalytics = async function renderAdminStudentsAnalytics() {
    const isAdmin = Boolean(window.AppState.profile && window.AppState.profile.role === 'admin');
    if (!isAdmin) return;
    const sb = window.getSupabaseClient();
    const tbody = document.getElementById('admin-students-tbody');
    if (!sb || !tbody) return;

    tbody.innerHTML = '<tr><td colspan="8" style="text-align:center; color:var(--ink-muted); padding:20px;">جاري تحميل تقارير الطلاب…</td></tr>';
    const { data, error } = await sb.rpc('get_admin_student_analytics');
    if (error) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; color:var(--danger); padding:20px;">تعذر تحميل التقارير: ${error.message}</td></tr>`;
      return;
    }

    cachedAdminStudents = data || [];
    const totalStudents = cachedAdminStudents.length;
    const totalChallenges = cachedAdminStudents.reduce((s, r) => s + Number(r.challenges_solved || 0), 0);
    const totalXP = cachedAdminStudents.reduce((s, r) => s + Number(r.total_xp || 0), 0);

    const kUsers = document.getElementById('adm-stat-users');
    const kCh = document.getElementById('adm-stat-challenges');
    const kXp = document.getElementById('adm-stat-xp');
    if (kUsers) kUsers.textContent = String(totalStudents);
    if (kCh) kCh.textContent = String(totalChallenges);
    if (kXp) kXp.textContent = `${totalXP} XP`;

    const searchInput = document.getElementById('admin-students-search');
    renderAdminStudentsTable(searchInput ? searchInput.value : '');
  };

  window.initCommunityModule = function initCommunityModule() {
    const searchInput = document.getElementById('admin-students-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => renderAdminStudentsTable(e.target.value));
    }

    const exportCsvBtn = document.getElementById('admin-export-csv-btn');
    if (exportCsvBtn) {
      exportCsvBtn.addEventListener('click', () => {
        if (cachedAdminStudents.length === 0) {
          window.showToast('لا توجد بيانات للتصدير بعد', 'error');
          return;
        }
        const headers = ['الاسم', 'البريد الإلكتروني', 'الصلاحية', 'المسار', 'الدروس المكتملة', 'التحديات المحلولة', 'متوسط الاختبارات %', 'نقاط XP'];
        const csvLines = [headers.join(',')];
        cachedAdminStudents.forEach((s) => {
          const row = [
            s.full_name,
            s.email,
            s.role,
            s.preferred_track,
            s.lessons_done,
            s.challenges_solved,
            s.avg_quiz_pct,
            s.total_xp,
          ].map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`);
          csvLines.push(row.join(','));
        });

        // UTF-8 BOM so Microsoft Excel opens Arabic cleanly
        const blob = new Blob(['\uFEFF' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `codearish-students-report-${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        window.showToast('تم تحميل تقرير الطلاب (CSV) بنجاح', 'success');
      });
    }
  };
})();
