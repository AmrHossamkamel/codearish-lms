/**
 * CodeArish v2.0 — Dynamic Curriculum Store & Admin Studio CMS (Supabase CRUD)
 */
(function () {
  'use strict';

  function sanitizeColor(color) {
    return /^#[0-9a-fA-F]{6}$/.test(color || '') ? color : '#F5A623';
  }

  function mapTrackRow(row) {
    return {
      id: row.id,
      title: row.title,
      shortTitle: row.short_title,
      description: row.description || '',
      accentColor: sanitizeColor(row.accent_color),
      iconText: row.icon_text || '</>',
      sortOrder: Number(row.sort_order || 10),
      previewTopics: Array.isArray(row.preview_topics) ? row.preview_topics : [],
      videoSrc: row.video_src || '',
      videoTitle: row.video_title || `فيديو الشرح — ${row.short_title}`,
      hasVideo: Boolean(row.has_video && row.video_src),
      lessons: [],
      videos: [],
    };
  }

  function mapLessonRow(row) {
    return {
      id: row.id,
      trackId: row.track_id,
      title: row.title,
      duration: row.duration || '5 دقائق',
      summary: row.summary || '',
      points: Array.isArray(row.points) ? row.points : [],
      codeTitle: row.code_title || 'example.html',
      code: row.code || '',
      sortOrder: Number(row.sort_order || 10),
      playground: {
        html: row.playground_html || '',
        css: row.playground_css || '',
        js: row.playground_js || '',
      },
    };
  }

  function mapQuizRow(row) {
    return {
      id: row.id,
      trackId: row.track_id,
      questionType: row.question_type || 'mcq',
      q: row.question,
      options: Array.isArray(row.options) ? row.options : [],
      answer: Number(row.answer_index || 0),
      explanation: row.explanation || '',
      sortOrder: Number(row.sort_order || 10),
    };
  }

  function mapVideoRow(row) {
    return {
      id: row.id,
      trackId: row.track_id,
      lessonId: row.lesson_id || null,
      title: row.title,
      description: row.description || '',
      videoSrc: row.video_src,
      durationLabel: row.duration_label || '0:45',
      sortOrder: Number(row.sort_order || 10),
    };
  }

  function populateTrackSelects() {
    const tracks = Object.values(window.COURSE_DATA.tracks || {}).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    const selectIds = [
      'signup-track',
      'profile-track-input',
      'adm-vid-track',
      'adm-videos-filter-track',
      'adm-lesson-track',
      'adm-lessons-filter-track',
      'adm-quiz-track',
      'adm-quizzes-filter-track',
    ];

    selectIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const prev = el.value;
      el.innerHTML = '';
      tracks.forEach((t) => {
        const opt = document.createElement('option');
        opt.value = t.id;
        opt.textContent = `${t.shortTitle} — ${t.title}`;
        el.appendChild(opt);
      });
      if (prev && tracks.some((t) => t.id === prev)) {
        el.value = prev;
      } else if (tracks[0]) {
        el.value = tracks[0].id;
      }
    });
  }

  /* -------------------- Public Landing Syllabus (Locked Preview) -------------------- */
  window.renderLandingSyllabus = function renderLandingSyllabus() {
    const listEl = document.getElementById('landing-syllabus-list');
    const countEl = document.getElementById('landing-tracks-count');
    const tracks = Object.values(window.COURSE_DATA.tracks || {}).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    if (countEl) countEl.textContent = String(tracks.length);
    if (!listEl) return;

    listEl.innerHTML = '';
    tracks.forEach((track, idx) => {
      const row = document.createElement('div');
      row.className = 'syllabus-row';

      const idxCol = document.createElement('div');
      idxCol.className = 'syllabus-index';
      const bar = document.createElement('span');
      bar.className = 'syllabus-bar';
      bar.style.backgroundColor = track.accentColor || '#F5A623';
      const num = document.createElement('span');
      num.className = 'tnum';
      num.textContent = String(idx + 1).padStart(2, '0');
      idxCol.appendChild(bar);
      idxCol.appendChild(num);

      const titleCol = document.createElement('div');
      titleCol.className = 'syllabus-title-wrap';
      const h3 = document.createElement('h3');
      h3.textContent = track.title;
      const p = document.createElement('p');
      p.textContent = track.description || 'مسار عملي متدرّج مع أمثلة واختبار وشهادة إتمام.';
      titleCol.appendChild(h3);
      titleCol.appendChild(p);

      const topicsCol = document.createElement('div');
      topicsCol.className = 'syllabus-topics';
      const topics =
        track.previewTopics && track.previewTopics.length > 0
          ? track.previewTopics
          : (track.lessons || []).map((l) => l.title);
      topics.slice(0, 4).forEach((topic) => {
        const pill = document.createElement('span');
        pill.className = 'topic-pill';
        pill.innerHTML = `${window.iconSvg('lock', 12)} <span></span>`;
        pill.querySelector('span').textContent = topic;
        topicsCol.appendChild(pill);
      });

      const actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      actionBtn.className = 'btn btn-secondary btn-sm';
      actionBtn.innerHTML = `${window.iconSvg('lock', 14)} <span>افتح المسار</span>`;
      actionBtn.addEventListener('click', () => {
        if (typeof window.openAuthModal === 'function') {
          window.openAuthModal('signup', track.id);
        }
      });

      row.appendChild(idxCol);
      row.appendChild(titleCol);
      row.appendChild(topicsCol);
      row.appendChild(actionBtn);
      listEl.appendChild(row);
    });
  };

  /* -------------------- Supabase Loaders -------------------- */
  window.CurriculumStore = {
    async loadPublicTracks() {
      const sb = window.getSupabaseClient();
      if (!sb) {
        populateTrackSelects();
        window.renderLandingSyllabus();
        return;
      }
      try {
        const { data, error } = await sb
          .from('tracks')
          .select('*')
          .order('sort_order', { ascending: true });

        if (!error && Array.isArray(data) && data.length > 0) {
          const nextTracks = {};
          data.forEach((row) => {
            const existing = window.COURSE_DATA.tracks[row.id];
            const mapped = mapTrackRow(row);
            if (existing && existing.lessons) mapped.lessons = existing.lessons;
            nextTracks[row.id] = mapped;
          });
          window.COURSE_DATA.tracks = nextTracks;
        }
      } catch (err) {
        console.error('Public tracks load error:', err);
      }
      populateTrackSelects();
      window.renderLandingSyllabus();
    },

    async loadFullCurriculum() {
      const sb = window.getSupabaseClient();
      if (!sb || !window.AppState.user) return;
      try {
        const [tracksRes, lessonsRes, quizRes, videosRes] = await Promise.all([
          sb.from('tracks').select('*').order('sort_order', { ascending: true }),
          sb.from('lessons').select('*').order('sort_order', { ascending: true }),
          sb.from('quiz_questions').select('*').order('sort_order', { ascending: true }),
          sb.from('track_videos').select('*').order('sort_order', { ascending: true }),
        ]);

        if (!tracksRes.error && Array.isArray(tracksRes.data) && tracksRes.data.length > 0) {
          const tracksMap = {};
          tracksRes.data.forEach((row) => {
            tracksMap[row.id] = mapTrackRow(row);
          });

          if (!lessonsRes.error && Array.isArray(lessonsRes.data)) {
            lessonsRes.data.forEach((lRow) => {
              if (tracksMap[lRow.track_id]) {
                tracksMap[lRow.track_id].lessons.push(mapLessonRow(lRow));
              }
            });
          }

          if (!videosRes.error && Array.isArray(videosRes.data)) {
            videosRes.data.forEach((vRow) => {
              if (tracksMap[vRow.track_id]) {
                tracksMap[vRow.track_id].videos.push(mapVideoRow(vRow));
              }
            });
          }

          const quizzesMap = {};
          tracksRes.data.forEach((t) => {
            quizzesMap[t.id] = [];
          });
          if (!quizRes.error && Array.isArray(quizRes.data)) {
            quizRes.data.forEach((qRow) => {
              if (!quizzesMap[qRow.track_id]) quizzesMap[qRow.track_id] = [];
              quizzesMap[qRow.track_id].push(mapQuizRow(qRow));
            });
          }

          window.COURSE_DATA.tracks = tracksMap;
          window.COURSE_DATA.quizzes = quizzesMap;
        }
      } catch (err) {
        console.error('Full curriculum load error:', err);
      }

      populateTrackSelects();
      window.renderLandingSyllabus();
      if (typeof window.updateProgressUI === 'function') window.updateProgressUI();
      if (typeof window.renderDashboard === 'function') window.renderDashboard();
      if (typeof window.renderLessonsView === 'function') window.renderLessonsView();
      if (typeof window.renderQuizView === 'function') window.renderQuizView();
      if (typeof window.renderAdminCMS === 'function') window.renderAdminCMS();
    },
  };

  /* -------------------- Admin Studio CMS (Tracks, Lessons, Quizzes CRUD) -------------------- */
  let editingTrackId = null;

  function isAdmin() {
    return Boolean(window.AppState.profile && window.AppState.profile.role === 'admin');
  }

  function renderAdminTracksList() {
    const container = document.getElementById('admin-tracks-list');
    if (!container) return;
    const tracks = Object.values(window.COURSE_DATA.tracks || {}).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    container.innerHTML = '';

    tracks.forEach((track) => {
      const row = document.createElement('div');
      row.className = 'admin-item-row';

      const info = document.createElement('div');
      info.style.cssText = 'display:flex; align-items:center; gap:10px; min-width:0;';

      const mono = document.createElement('span');
      mono.className = 'track-monogram';
      mono.style.borderColor = track.accentColor;
      mono.style.color = track.accentColor;
      mono.textContent = track.iconText || track.shortTitle.slice(0, 2);

      const text = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = `${track.title} (${track.id})`;
      const sub = document.createElement('div');
      sub.className = 'form-hint';
      sub.textContent = `${(track.lessons || []).length} درس · ${((window.COURSE_DATA.quizzes || {})[track.id] || []).length} سؤال`;
      text.appendChild(strong);
      text.appendChild(sub);
      info.appendChild(mono);
      info.appendChild(text);

      const actions = document.createElement('div');
      actions.style.cssText = 'display:flex; gap:6px; flex-shrink:0;';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-secondary btn-sm';
      editBtn.innerHTML = `${window.iconSvg('edit', 14)} <span>تعديل</span>`;
      editBtn.addEventListener('click', () => {
        editingTrackId = track.id;
        document.getElementById('admin-track-form-title').textContent = `تعديل المسار: ${track.shortTitle}`;
        const idInput = document.getElementById('adm-track-id');
        idInput.value = track.id;
        idInput.disabled = true;
        document.getElementById('adm-track-short').value = track.shortTitle;
        document.getElementById('adm-track-title').value = track.title;
        document.getElementById('adm-track-desc').value = track.description || '';
        document.getElementById('adm-track-icon').value = track.iconText || '</>';
        document.getElementById('adm-track-color').value = track.accentColor || '#F5A623';
        document.getElementById('adm-track-video').value = track.videoSrc || '';
        document.getElementById('adm-track-cancel-btn').classList.remove('hidden');
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-danger btn-sm';
      delBtn.innerHTML = `${window.iconSvg('trash', 14)} <span>حذف</span>`;
      delBtn.addEventListener('click', async () => {
        if (!window.confirm(`هل أنت متأكد من حذف مسار "${track.title}" وجميع دروسه وأسئلته؟`)) return;
        const sb = window.getSupabaseClient();
        const { error } = await sb.from('tracks').delete().eq('id', track.id);
        if (error) {
          window.showToast(`تعذر حذف المسار: ${error.message}`, 'error');
          return;
        }
        window.showToast(`تم حذف مسار "${track.shortTitle}"`, 'success');
        await window.CurriculumStore.loadFullCurriculum();
      });

      actions.appendChild(editBtn);
      actions.appendChild(delBtn);
      row.appendChild(info);
      row.appendChild(actions);
      container.appendChild(row);
    });
  }

  function renderAdminLessonsList() {
    const container = document.getElementById('admin-lessons-list');
    const filterEl = document.getElementById('adm-lessons-filter-track');
    if (!container || !filterEl) return;
    const track = window.COURSE_DATA.tracks[filterEl.value];
    container.innerHTML = '';
    const lessons = track ? track.lessons : [];

    if (lessons.length === 0) {
      container.innerHTML = '<p class="form-hint">لا توجد دروس في هذا المسار بعد — أضف أول درس من النموذج.</p>';
      return;
    }

    lessons.forEach((lesson) => {
      const row = document.createElement('div');
      row.className = 'admin-item-row';

      const info = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = `${lesson.sortOrder || ''}. ${lesson.title}`;
      const sub = document.createElement('div');
      sub.className = 'form-hint';
      sub.textContent = `${lesson.id} · ${lesson.duration}`;
      info.appendChild(strong);
      info.appendChild(sub);

      const actions = document.createElement('div');
      actions.style.cssText = 'display:flex; gap:6px; flex-shrink:0;';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-secondary btn-sm';
      editBtn.textContent = 'تعديل';
      editBtn.addEventListener('click', () => {
        document.getElementById('admin-lesson-form-title').textContent = `تعديل الدرس: ${lesson.title}`;
        document.getElementById('adm-lesson-edit-id').value = lesson.id;
        document.getElementById('adm-lesson-track').value = lesson.trackId || filterEl.value;
        document.getElementById('adm-lesson-title').value = lesson.title;
        document.getElementById('adm-lesson-duration').value = lesson.duration;
        document.getElementById('adm-lesson-summary').value = lesson.summary;
        document.getElementById('adm-lesson-points').value = (lesson.points || []).join('\n');
        document.getElementById('adm-lesson-code-title').value = lesson.codeTitle;
        document.getElementById('adm-lesson-order').value = lesson.sortOrder || 1;
        document.getElementById('adm-lesson-code').value = lesson.code;
        document.getElementById('adm-lesson-cancel-btn').classList.remove('hidden');
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-danger btn-sm';
      delBtn.textContent = 'حذف';
      delBtn.addEventListener('click', async () => {
        if (!window.confirm(`حذف الدرس "${lesson.title}"؟`)) return;
        const sb = window.getSupabaseClient();
        const { error } = await sb.from('lessons').delete().eq('id', lesson.id);
        if (error) {
          window.showToast(`تعذر حذف الدرس: ${error.message}`, 'error');
          return;
        }
        window.showToast('تم حذف الدرس', 'success');
        await window.CurriculumStore.loadFullCurriculum();
      });

      actions.appendChild(editBtn);
      actions.appendChild(delBtn);
      row.appendChild(info);
      row.appendChild(actions);
      container.appendChild(row);
    });
  }

  function renderAdminQuizzesList() {
    const container = document.getElementById('admin-quizzes-list');
    const filterEl = document.getElementById('adm-quizzes-filter-track');
    if (!container || !filterEl) return;
    const list = (window.COURSE_DATA.quizzes || {})[filterEl.value] || [];
    container.innerHTML = '';

    if (list.length === 0) {
      container.innerHTML = '<p class="form-hint">لا توجد أسئلة لهذا المسار بعد — أضف أول سؤال من النموذج.</p>';
      return;
    }

    list.forEach((item, idx) => {
      const row = document.createElement('div');
      row.className = 'admin-item-row';

      const info = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = `${idx + 1}. ${item.q}`;
      const sub = document.createElement('div');
      sub.className = 'form-hint';
      sub.textContent =
        item.questionType === 'written'
          ? 'نوع السؤال: مقالي / مراجعة المشرف (يصل الرد في Inbox)'
          : `اختيار من متعدد · الإجابة الصحيحة: ${item.options[item.answer] || ''}`;
      info.appendChild(strong);
      info.appendChild(sub);

      const actions = document.createElement('div');
      actions.style.cssText = 'display:flex; gap:6px; flex-shrink:0;';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-secondary btn-sm';
      editBtn.textContent = 'تعديل';
      editBtn.addEventListener('click', () => {
        document.getElementById('admin-quiz-form-title').textContent = 'تعديل سؤال الاختبار';
        document.getElementById('adm-quiz-edit-id').value = String(item.id || '');
        document.getElementById('adm-quiz-track').value = item.trackId || filterEl.value;
        const typeEl = document.getElementById('adm-quiz-type');
        if (typeEl) {
          typeEl.value = item.questionType || 'mcq';
          toggleQuizTypeFields(typeEl.value);
        }
        document.getElementById('adm-quiz-question').value = item.q || '';
        document.getElementById('adm-quiz-opt0').value = item.options[0] || '';
        document.getElementById('adm-quiz-opt1').value = item.options[1] || '';
        document.getElementById('adm-quiz-opt2').value = item.options[2] || '';
        document.getElementById('adm-quiz-opt3').value = item.options[3] || '';
        document.getElementById('adm-quiz-answer').value = String(item.answer || 0);
        document.getElementById('adm-quiz-explanation').value = item.explanation || '';
        document.getElementById('adm-quiz-cancel-btn').classList.remove('hidden');
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-danger btn-sm';
      delBtn.textContent = 'حذف';
      delBtn.addEventListener('click', async () => {
        if (!item.id) return;
        if (!window.confirm('حذف هذا السؤال من الاختبار؟')) return;
        const sb = window.getSupabaseClient();
        const { error } = await sb.from('quiz_questions').delete().eq('id', item.id);
        if (error) {
          window.showToast(`تعذر الحذف: ${error.message}`, 'error');
          return;
        }
        window.showToast('تم حذف السؤال', 'success');
        await window.CurriculumStore.loadFullCurriculum();
      });

      actions.appendChild(editBtn);
      actions.appendChild(delBtn);
      row.appendChild(info);
      row.appendChild(actions);
      container.appendChild(row);
    });
  }

  function renderAdminVideosList() {
    const container = document.getElementById('admin-videos-list');
    const filterEl = document.getElementById('adm-videos-filter-track');
    if (!container || !filterEl) return;
    const track = window.COURSE_DATA.tracks[filterEl.value];
    const videos = (track && track.videos) || [];
    container.innerHTML = '';

    if (videos.length === 0) {
      container.innerHTML = '<p class="form-hint">لا توجد فيديوهات في هذا المسار بعد — أضف أي عدد تريده من النموذج.</p>';
      return;
    }

    videos.forEach((vid, idx) => {
      const row = document.createElement('div');
      row.className = 'admin-item-row';

      const info = document.createElement('div');
      info.style.minWidth = '0';
      const strong = document.createElement('strong');
      strong.textContent = `${idx + 1}. ${vid.title}`;
      const sub = document.createElement('div');
      sub.className = 'form-hint ltr';
      sub.style.cssText = 'overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:300px;';
      sub.textContent = `${vid.durationLabel} · ${vid.videoSrc}`;
      info.appendChild(strong);
      info.appendChild(sub);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-danger btn-sm';
      delBtn.textContent = 'حذف';
      delBtn.addEventListener('click', async () => {
        if (!window.confirm(`حذف الفيديو "${vid.title}"؟`)) return;
        const sb = window.getSupabaseClient();
        const { error } = await sb.from('track_videos').delete().eq('id', vid.id);
        if (error) {
          window.showToast(`تعذر حذف الفيديو: ${error.message}`, 'error');
          return;
        }
        window.showToast('تم حذف الفيديو من القائمة', 'success');
        await window.CurriculumStore.loadFullCurriculum();
      });

      row.appendChild(info);
      row.appendChild(delBtn);
      container.appendChild(row);
    });
  }

  function toggleQuizTypeFields(qType) {
    const isWritten = qType === 'written';
    const mcqBox = document.getElementById('adm-quiz-mcq-fields');
    if (mcqBox) mcqBox.classList.toggle('hidden', isWritten);
    ['adm-quiz-opt0', 'adm-quiz-opt1', 'adm-quiz-opt2', 'adm-quiz-opt3'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.required = !isWritten;
    });
  }

  function switchAdminSubTab(tabName) {
    document.querySelectorAll('[data-admin-tab]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-admin-tab') === tabName);
    });
    ['tracks', 'videos', 'lessons', 'quizzes', 'reviews', 'students'].forEach((p) => {
      const el = document.getElementById(`admin-panel-${p}`);
      if (el) el.classList.toggle('hidden', p !== tabName);
    });
    if (tabName === 'videos') renderAdminVideosList();
    if (tabName === 'reviews' && typeof window.renderAdminReviewsPanel === 'function') {
      window.renderAdminReviewsPanel();
    }
    if (tabName === 'students' && typeof window.renderAdminStudentsAnalytics === 'function') {
      window.renderAdminStudentsAnalytics();
    }
  }

  window.openAdminEditLesson = function openAdminEditLesson(lessonId, trackId) {
    if (!isAdmin()) return;
    window.navigateTo('admin');
    switchAdminSubTab('lessons');
    const filterEl = document.getElementById('adm-lessons-filter-track');
    if (filterEl && trackId) filterEl.value = trackId;
    renderAdminLessonsList();
    const track = window.COURSE_DATA.tracks[trackId];
    const lesson = track && (track.lessons || []).find((l) => l.id === lessonId);
    if (lesson) {
      document.getElementById('admin-lesson-form-title').textContent = `تعديل الدرس: ${lesson.title}`;
      document.getElementById('adm-lesson-edit-id').value = lesson.id;
      document.getElementById('adm-lesson-track').value = trackId;
      document.getElementById('adm-lesson-title').value = lesson.title;
      document.getElementById('adm-lesson-duration').value = lesson.duration;
      document.getElementById('adm-lesson-summary').value = lesson.summary;
      document.getElementById('adm-lesson-points').value = (lesson.points || []).join('\n');
      document.getElementById('adm-lesson-code-title').value = lesson.codeTitle;
      document.getElementById('adm-lesson-order').value = lesson.sortOrder || 1;
      document.getElementById('adm-lesson-code').value = lesson.code;
      document.getElementById('adm-lesson-cancel-btn').classList.remove('hidden');
      document.getElementById('adm-lesson-title').focus();
    }
  };

  window.renderAdminCMS = function renderAdminCMS() {
    if (!isAdmin()) return;
    populateTrackSelects();

    // Update Admin Dashboard live KPIs
    const tracks = Object.values(window.COURSE_DATA.tracks || {});
    const totalLessons = tracks.reduce((sum, t) => sum + (t.lessons ? t.lessons.length : 0), 0);
    const totalQuizzes = Object.values(window.COURSE_DATA.quizzes || {}).reduce((sum, arr) => sum + arr.length, 0);
    const kT = document.getElementById('admin-kpi-tracks');
    const kL = document.getElementById('admin-kpi-lessons');
    const kQ = document.getElementById('admin-kpi-quizzes');
    if (kT) kT.textContent = String(tracks.length);
    if (kL) kL.textContent = String(totalLessons);
    if (kQ) kQ.textContent = String(totalQuizzes);

    renderAdminTracksList();
    renderAdminVideosList();
    renderAdminLessonsList();
    renderAdminQuizzesList();
    if (window.InboxStore && typeof window.InboxStore.loadAdminReviews === 'function') {
      window.InboxStore.loadAdminReviews();
    }
  };

  let selectedVideoFile = null;

  function resetSelectedVideoFile() {
    selectedVideoFile = null;
    const fileInput = document.getElementById('adm-track-video-file');
    if (fileInput) fileInput.value = '';
    const label = document.getElementById('adm-video-file-label');
    const meta = document.getElementById('adm-video-file-meta');
    const status = document.getElementById('adm-video-upload-status');
    if (label) label.textContent = 'اضغط لاختيار فيديو من اللابتوب أو اسحبه وأفلته هنا';
    if (meta) meta.textContent = 'يُرفع تلقائياً إلى Supabase Storage ويظهر للطلاب فوراً';
    if (status) status.classList.add('hidden');
  }

  function handleVideoFileChosen(file) {
    if (!file) return;
    const allowed = ['video/mp4', 'video/webm', 'video/ogg'];
    if (!allowed.includes(file.type)) {
      window.showToast('يرجى اختيار ملف فيديو بصيغة MP4 أو WebM أو OGG فقط', 'error');
      return;
    }
    const maxBytes = 50 * 1024 * 1024;
    if (file.size > maxBytes) {
      window.showToast('حجم الفيديو يتجاوز 50 ميجابايت — يرجى ضغطه أولاً', 'error');
      return;
    }
    selectedVideoFile = file;
    const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
    const label = document.getElementById('adm-video-file-label');
    const meta = document.getElementById('adm-video-file-meta');
    if (label) label.textContent = `ملف جاهز للرفع: ${file.name}`;
    if (meta) meta.textContent = `الحجم: ${sizeMB} MB · سيتم رفعه إلى Supabase فور الضغط على «حفظ المسار»`;
  }

  function resetTrackForm() {
    editingTrackId = null;
    const form = document.getElementById('admin-track-form');
    if (form) form.reset();
    resetSelectedVideoFile();
    const idInput = document.getElementById('adm-track-id');
    if (idInput) idInput.disabled = false;
    document.getElementById('admin-track-form-title').textContent = 'إضافة مسار / تصنيف جديد';
    document.getElementById('adm-track-cancel-btn').classList.add('hidden');
  }

  function resetLessonForm() {
    const form = document.getElementById('admin-lesson-form');
    if (form) form.reset();
    document.getElementById('adm-lesson-edit-id').value = '';
    document.getElementById('admin-lesson-form-title').textContent = 'إضافة درس جديد';
    document.getElementById('adm-lesson-cancel-btn').classList.add('hidden');
  }

  window.initCMSModule = function initCMSModule() {
    // Admin inner tabs
    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchAdminSubTab(btn.getAttribute('data-admin-tab'));
      });
    });

    // Filters
    const lFilter = document.getElementById('adm-lessons-filter-track');
    if (lFilter) lFilter.addEventListener('change', renderAdminLessonsList);
    const qFilter = document.getElementById('adm-quizzes-filter-track');
    if (qFilter) qFilter.addEventListener('change', renderAdminQuizzesList);

    // Video Upload Dropzone wiring
    const dropzone = document.getElementById('adm-video-dropzone');
    const dropIcon = document.getElementById('adm-video-dropzone-icon');
    const fileInput = document.getElementById('adm-track-video-file');
    const pickBtn = document.getElementById('adm-pick-video-btn');
    if (dropIcon) dropIcon.innerHTML = window.iconSvg('video', 20);
    if (pickBtn && fileInput) {
      pickBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        fileInput.click();
      });
    }
    if (dropzone && fileInput) {
      dropzone.addEventListener('click', () => fileInput.click());
      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('drag-over');
      });
      dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('drag-over');
        const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (file) handleVideoFileChosen(file);
      });
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) handleVideoFileChosen(file);
      });
    }

    // Track CRUD submit (with automatic Supabase Storage video upload!)
    const trackForm = document.getElementById('admin-track-form');
    if (trackForm) {
      trackForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAdmin()) return;
        const sb = window.getSupabaseClient();
        const submitBtn = document.getElementById('adm-track-submit-btn');
        const uploadStatus = document.getElementById('adm-video-upload-status');
        const uploadText = document.getElementById('adm-video-upload-text');
        const uploadBar = document.getElementById('adm-video-upload-bar');

        const id = (editingTrackId || document.getElementById('adm-track-id').value).trim().toLowerCase();
        const shortTitle = document.getElementById('adm-track-short').value.trim();
        const title = document.getElementById('adm-track-title').value.trim();
        const description = document.getElementById('adm-track-desc').value.trim();
        const iconText = document.getElementById('adm-track-icon').value.trim() || shortTitle.slice(0, 2);
        const accentColor = document.getElementById('adm-track-color').value;
        let videoSrc = document.getElementById('adm-track-video').value.trim();

        submitBtn.disabled = true;
        submitBtn.textContent = selectedVideoFile ? 'جاري رفع الفيديو وحفظ المسار…' : 'جاري الحفظ…';

        try {
          if (selectedVideoFile) {
            if (uploadStatus) uploadStatus.classList.remove('hidden');
            if (uploadText) uploadText.textContent = `جاري رفع "${selectedVideoFile.name}" إلى Supabase Storage…`;
            if (uploadBar) uploadBar.style.width = '45%';

            const ext = (selectedVideoFile.name.split('.').pop() || 'mp4').toLowerCase().replace(/[^a-z0-9]/g, '');
            const storagePath = `${id}/${Date.now()}.${ext || 'mp4'}`;
            const { error: uploadErr } = await sb.storage
              .from('course-videos')
              .upload(storagePath, selectedVideoFile, {
                cacheControl: '3600',
                upsert: true,
                contentType: selectedVideoFile.type || 'video/mp4',
              });

            if (uploadErr) {
              window.showToast(`تعذر رفع الفيديو: ${uploadErr.message}`, 'error');
              return;
            }

            if (uploadBar) uploadBar.style.width = '100%';
            if (uploadText) uploadText.textContent = 'تم رفع الفيديو بنجاح!';
            const { data: pubData } = sb.storage.from('course-videos').getPublicUrl(storagePath);
            videoSrc = pubData.publicUrl;
          }

          const payload = {
            id,
            short_title: shortTitle,
            title,
            description,
            icon_text: iconText,
            accent_color: accentColor,
            video_src: videoSrc,
            video_title: `فيديو الشرح — ${shortTitle}`,
            has_video: Boolean(videoSrc),
            sort_order: editingTrackId
              ? (window.COURSE_DATA.tracks[id] && window.COURSE_DATA.tracks[id].sortOrder) || 10
              : Object.keys(window.COURSE_DATA.tracks || {}).length + 1,
          };

          const { error } = await sb.from('tracks').upsert(payload, { onConflict: 'id' });
          if (error) {
            window.showToast(`تعذر حفظ المسار: ${error.message}`, 'error');
            return;
          }
          window.showToast(
            selectedVideoFile
              ? `تم رفع الفيديو وحفظ المسار "${shortTitle}" بنجاح`
              : editingTrackId
              ? `تم تحديث المسار "${shortTitle}"`
              : `تمت إضافة المسار الجديد "${shortTitle}"`,
            'success'
          );
          resetTrackForm();
          await window.CurriculumStore.loadFullCurriculum();
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'حفظ المسار';
        }
      });
    }

    const trackCancel = document.getElementById('adm-track-cancel-btn');
    if (trackCancel) trackCancel.addEventListener('click', resetTrackForm);

    // Lesson CRUD submit
    const lessonForm = document.getElementById('admin-lesson-form');
    if (lessonForm) {
      lessonForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAdmin()) return;
        const sb = window.getSupabaseClient();
        const editId = document.getElementById('adm-lesson-edit-id').value.trim();
        const trackId = document.getElementById('adm-lesson-track').value;
        const title = document.getElementById('adm-lesson-title').value.trim();
        const duration = document.getElementById('adm-lesson-duration').value.trim();
        const summary = document.getElementById('adm-lesson-summary').value.trim();
        const points = document
          .getElementById('adm-lesson-points')
          .value.split('\n')
          .map((s) => s.trim())
          .filter(Boolean);
        const codeTitle = document.getElementById('adm-lesson-code-title').value.trim();
        const sortOrder = Number(document.getElementById('adm-lesson-order').value || 1);
        const code = document.getElementById('adm-lesson-code').value;

        const lessonId = editId || `${trackId}-${Date.now().toString(36)}`;
        const payload = {
          id: lessonId,
          track_id: trackId,
          title,
          duration,
          summary,
          points,
          code_title: codeTitle,
          code,
          playground_html: `<div style="font-family:Tahoma,sans-serif;direction:rtl;background:#0C0E12;color:#F3F4F0;padding:24px;min-height:85vh;">\n  <h2 style="color:#F5A623;">${title}</h2>\n  <pre style="direction:ltr;background:#14171F;padding:14px;border-radius:8px;overflow:auto;">${code.replace(/</g, '&lt;')}</pre>\n</div>`,
          playground_css: '',
          playground_js: '',
          sort_order: sortOrder,
        };

        const { error } = await sb.from('lessons').upsert(payload, { onConflict: 'id' });
        if (error) {
          window.showToast(`تعذر حفظ الدرس: ${error.message}`, 'error');
          return;
        }
        window.showToast(editId ? 'تم تحديث الدرس بنجاح' : 'تمت إضافة الدرس بنجاح', 'success');
        resetLessonForm();
        if (lFilter) lFilter.value = trackId;
        await window.CurriculumStore.loadFullCurriculum();
      });
    }

    const lessonCancel = document.getElementById('adm-lesson-cancel-btn');
    if (lessonCancel) lessonCancel.addEventListener('click', resetLessonForm);

    // Unlimited Video Library Manager Form & Upload
    let selectedLibVideoFile = null;
    const vFilter = document.getElementById('adm-videos-filter-track');
    if (vFilter) vFilter.addEventListener('change', renderAdminVideosList);

    const libDrop = document.getElementById('adm-lib-video-dropzone');
    const libInput = document.getElementById('adm-vid-file');
    const libPick = document.getElementById('adm-lib-pick-btn');
    const libLabel = document.getElementById('adm-lib-video-label');
    const libMeta = document.getElementById('adm-lib-video-meta');

    function setLibFile(file) {
      if (!file) return;
      if (!['video/mp4', 'video/webm', 'video/ogg'].includes(file.type)) {
        window.showToast('اختر ملف فيديو بصيغة MP4 أو WebM أو OGG', 'error');
        return;
      }
      if (file.size > 50 * 1024 * 1024) {
        window.showToast('الحد الأقصى لحجم الملف 50MB', 'error');
        return;
      }
      selectedLibVideoFile = file;
      if (libLabel) libLabel.textContent = `ملف جاهز للرفع: ${file.name}`;
      if (libMeta) libMeta.textContent = `الحجم: ${(file.size / (1024 * 1024)).toFixed(2)} MB`;
    }

    if (libPick && libInput) {
      libPick.addEventListener('click', (e) => {
        e.stopPropagation();
        libInput.click();
      });
    }
    if (libDrop && libInput) {
      libDrop.addEventListener('click', () => libInput.click());
      libDrop.addEventListener('dragover', (e) => {
        e.preventDefault();
        libDrop.classList.add('drag-over');
      });
      libDrop.addEventListener('dragleave', () => libDrop.classList.remove('drag-over'));
      libDrop.addEventListener('drop', (e) => {
        e.preventDefault();
        libDrop.classList.remove('drag-over');
        const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (f) setLibFile(f);
      });
      libInput.addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0];
        if (f) setLibFile(f);
      });
    }

    const videoForm = document.getElementById('admin-video-form');
    if (videoForm) {
      videoForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAdmin()) return;
        const sb = window.getSupabaseClient();
        const submitBtn = document.getElementById('adm-vid-submit-btn');
        const trackId = document.getElementById('adm-vid-track').value;
        const title = document.getElementById('adm-vid-title').value.trim();
        const desc = document.getElementById('adm-vid-desc').value.trim();
        const duration = document.getElementById('adm-vid-duration').value.trim() || '0:45';
        let videoSrc = document.getElementById('adm-vid-src').value.trim();

        if (!selectedLibVideoFile && !videoSrc) {
          window.showToast('اختر ملف فيديو من جهازك أو أدخل رابط الفيديو أولاً', 'error');
          return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = selectedLibVideoFile ? 'جاري رفع الفيديو…' : 'جاري الإضافة…';
        try {
          if (selectedLibVideoFile) {
            const ext = (selectedLibVideoFile.name.split('.').pop() || 'mp4').toLowerCase().replace(/[^a-z0-9]/g, '');
            const path = `${trackId}/${Date.now()}.${ext || 'mp4'}`;
            const { error: upErr } = await sb.storage
              .from('course-videos')
              .upload(path, selectedLibVideoFile, { upsert: true, contentType: selectedLibVideoFile.type || 'video/mp4' });
            if (upErr) {
              window.showToast(`تعذر رفع الفيديو: ${upErr.message}`, 'error');
              return;
            }
            const { data: pub } = sb.storage.from('course-videos').getPublicUrl(path);
            videoSrc = pub.publicUrl;
          }

          const existingCount = ((window.COURSE_DATA.tracks[trackId] && window.COURSE_DATA.tracks[trackId].videos) || []).length;
          const { error } = await sb.from('track_videos').insert({
            track_id: trackId,
            title,
            description: desc,
            video_src: videoSrc,
            duration_label: duration,
            sort_order: existingCount + 1,
          });
          if (error) {
            window.showToast(`تعذر إضافة الفيديو: ${error.message}`, 'error');
            return;
          }
          window.showToast(`تمت إضافة الفيديو "${title}" إلى قائمة المسار`, 'success');
          videoForm.reset();
          selectedLibVideoFile = null;
          if (libLabel) libLabel.textContent = 'اضغط لاختيار فيديو من جهازك أو اسحبه هنا';
          if (libMeta) libMeta.textContent = 'أو اكتب رابط/مسار فيديو بالأسفل';
          if (vFilter) vFilter.value = trackId;
          await window.CurriculumStore.loadFullCurriculum();
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'إضافة الفيديو إلى القائمة';
        }
      });
    }

    // Quiz Question Type Switcher (MCQ vs Admin-Reviewed Written)
    const quizTypeSel = document.getElementById('adm-quiz-type');
    if (quizTypeSel) {
      quizTypeSel.addEventListener('change', (e) => toggleQuizTypeFields(e.target.value));
    }

    // Quiz Question CRUD submit (Add + Edit — MCQ or Written, unlimited!)
    function resetQuizForm() {
      const form = document.getElementById('admin-quiz-form');
      if (form) form.reset();
      document.getElementById('adm-quiz-edit-id').value = '';
      toggleQuizTypeFields('mcq');
      document.getElementById('admin-quiz-form-title').textContent = 'إضافة سؤال اختبار جديد';
      document.getElementById('adm-quiz-cancel-btn').classList.add('hidden');
    }

    const quizCancel = document.getElementById('adm-quiz-cancel-btn');
    if (quizCancel) quizCancel.addEventListener('click', resetQuizForm);

    const quizForm = document.getElementById('admin-quiz-form');
    if (quizForm) {
      quizForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAdmin()) return;
        const sb = window.getSupabaseClient();
        const editId = document.getElementById('adm-quiz-edit-id').value.trim();
        const trackId = document.getElementById('adm-quiz-track').value;
        const questionType = (document.getElementById('adm-quiz-type') && document.getElementById('adm-quiz-type').value) || 'mcq';
        const question = document.getElementById('adm-quiz-question').value.trim();
        const options =
          questionType === 'written'
            ? []
            : [
                document.getElementById('adm-quiz-opt0').value.trim(),
                document.getElementById('adm-quiz-opt1').value.trim(),
                document.getElementById('adm-quiz-opt2').value.trim(),
                document.getElementById('adm-quiz-opt3').value.trim(),
              ];
        const answerIndex = questionType === 'written' ? 0 : Number(document.getElementById('adm-quiz-answer').value || 0);
        const explanation = document.getElementById('adm-quiz-explanation').value.trim();

        let error;
        if (editId) {
          ({ error } = await sb
            .from('quiz_questions')
            .update({ track_id: trackId, question_type: questionType, question, options, answer_index: answerIndex, explanation })
            .eq('id', Number(editId)));
        } else {
          const sortOrder = ((window.COURSE_DATA.quizzes || {})[trackId] || []).length + 1;
          ({ error } = await sb.from('quiz_questions').insert({
            track_id: trackId,
            question_type: questionType,
            question,
            options,
            answer_index: answerIndex,
            explanation,
            sort_order: sortOrder,
          }));
        }
        if (error) {
          window.showToast(`تعذر حفظ السؤال: ${error.message}`, 'error');
          return;
        }
        window.showToast(editId ? 'تم تحديث السؤال بنجاح' : 'تمت إضافة السؤال بنجاح', 'success');
        resetQuizForm();
        if (qFilter) qFilter.value = trackId;
        await window.CurriculumStore.loadFullCurriculum();
      });
    }
  };
})();
