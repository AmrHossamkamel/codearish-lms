/**
 * CodeArish v2.0 — Editorial Split-Pane Lessons Reader
 * Features: Dynamic Supabase Tracks, Syntax Highlighting + Line Numbers, '/' Search Shortcut, Crisp SVG Icons
 */
(function () {
  'use strict';

  let searchQuery = '';

  function getOrderedTracks() {
    return Object.values((window.COURSE_DATA && window.COURSE_DATA.tracks) || {}).sort(
      (a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)
    );
  }

  function getTrack(trackId) {
    const tracks = (window.COURSE_DATA && window.COURSE_DATA.tracks) || {};
    if (tracks[trackId]) return tracks[trackId];
    const ordered = getOrderedTracks();
    return ordered[0] || null;
  }

  /* -------------------- Safe Zero-Dependency Syntax Highlighter -------------------- */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function highlightLine(rawLine) {
    const escaped = escapeHtml(rawLine);
    if (!escaped) return '&nbsp;';

    // Full-line comments (HTML, JS, CSS, Python)
    if (/^\s*(&lt;!--|\/\/|\/\*|#)/.test(escaped)) {
      return `<span class="hl-cm">${escaped}</span>`;
    }

    // Single-pass tokenizer so emitted <span class="..."> is never re-matched
    const tokenRe =
      /(&quot;(?:\\.|[^&])*?&quot;|'(?:\\.|[^'])*'|`(?:\\.|[^`])*`|&lt;\/?[a-zA-Z0-9!-]+|\b(?:const|let|var|function|return|if|else|for|while|def|import|from|class|new|async|await|true|false|null|display|flex|grid|box-sizing)\b|\b\d+(?:px|rem|%|vh)?\b)/g;

    return escaped.replace(tokenRe, (match) => {
      if (match.startsWith('&quot;') || match.startsWith("'") || match.startsWith('`')) {
        return `<span class="hl-str">${match}</span>`;
      }
      if (match.startsWith('&lt;')) {
        return `<span class="hl-tag">${match}</span>`;
      }
      if (/^\d/.test(match)) {
        return `<span class="hl-num">${match}</span>`;
      }
      return `<span class="hl-kw">${match}</span>`;
    });
  }

  function renderTrackTabs(activeTrackId) {
    const tabsEl = document.getElementById('lesson-track-tabs');
    if (!tabsEl) return;
    const tracks = getOrderedTracks();
    tabsEl.innerHTML = '';

    tracks.forEach((track) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `track-tab${track.id === activeTrackId ? ' active' : ''}`;
      btn.setAttribute('data-track-tab', track.id);
      btn.textContent = track.shortTitle;
      btn.addEventListener('click', () => {
        window.AppState.currentTrack = track.id;
        window.AppState.currentLessonId = null;
        searchQuery = '';
        const input = document.getElementById('lesson-search-input');
        if (input) input.value = '';
        window.renderLessonsView();
      });
      tabsEl.appendChild(btn);
    });
  }

  function renderSidebar(track) {
    const listEl = document.getElementById('lessons-sidebar-list');
    const nameEl = document.getElementById('sidebar-track-name');
    const countEl = document.getElementById('sidebar-track-count');
    if (!listEl || !track) return;

    const lessons = track.lessons || [];
    const completed = window.AppState.completedLessons;
    const completedCount = lessons.filter((l) => completed.has(l.id)).length;
    if (nameEl) nameEl.textContent = `دروس ${track.shortTitle}`;
    if (countEl) countEl.textContent = `${completedCount} / ${lessons.length}`;

    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? lessons.filter(
          (l) =>
            l.title.toLowerCase().includes(q) ||
            (l.summary || '').toLowerCase().includes(q) ||
            (l.points || []).some((p) => p.toLowerCase().includes(q))
        )
      : lessons;

    listEl.innerHTML = '';

    if (filtered.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'form-hint';
      empty.style.cssText = 'padding:12px; text-align:center;';
      empty.textContent = lessons.length === 0 ? 'لا توجد دروس في هذا المسار بعد.' : 'لا توجد دروس مطابقة لبحثك.';
      listEl.appendChild(empty);
      return;
    }

    filtered.forEach((lesson, idx) => {
      const isDone = completed.has(lesson.id);
      const isActive = window.AppState.currentLessonId === lesson.id;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `lesson-list-item${isActive ? ' active' : ''}${isDone ? ' completed' : ''}`;
      btn.setAttribute('data-lesson-id', lesson.id);

      const labelWrap = document.createElement('span');
      labelWrap.textContent = `${idx + 1}. ${lesson.title}`;

      const ring = document.createElement('span');
      ring.className = 'lesson-status-ring';
      ring.innerHTML = isDone ? window.iconSvg('check', 12) : '';

      btn.appendChild(labelWrap);
      btn.appendChild(ring);
      btn.addEventListener('click', () => {
        window.AppState.currentLessonId = lesson.id;
        window.renderLessonsView();
      });

      listEl.appendChild(btn);
    });
  }

  function renderVideoTheater(track, lesson) {
    const box = document.createElement('div');
    box.className = 'video-theater';

    const videos = Array.isArray(track.videos) && track.videos.length > 0
      ? track.videos
      : track.hasVideo && track.videoSrc
      ? [{ id: 'default', lessonId: lesson ? lesson.id : null, title: track.videoTitle || `فيديو الشرح — ${track.shortTitle}`, videoSrc: track.videoSrc, durationLabel: '0:50' }]
      : [];

    // Pick video matching current lesson first, else first video in track playlist
    let activeIdx = videos.findIndex((v) => lesson && v.lessonId === lesson.id);
    if (activeIdx === -1) activeIdx = 0;
    let activeVideo = videos[activeIdx] || null;

    const bar = document.createElement('div');
    bar.className = 'video-theater-bar';
    bar.innerHTML = `<span style="display:inline-flex;align-items:center;gap:8px;">${window.iconSvg('video', 16)} <span id="video-theater-title"></span></span><span class="tag tag-accent tnum">${videos.length > 0 ? `${videos.length} فيديو متاح` : 'شرح فيديو AI'}</span>`;
    bar.querySelector('#video-theater-title').textContent = activeVideo
      ? activeVideo.title
      : track.videoTitle || `فيديو الشرح — ${track.shortTitle}`;
    box.appendChild(bar);

    if (activeVideo) {
      const videoEl = document.createElement('video');
      videoEl.className = 'lesson-video-player';
      videoEl.controls = true;
      videoEl.playsInline = true;
      videoEl.preload = 'metadata';

      const videoErrorBanner = document.createElement('div');
      videoErrorBanner.className = 'form-alert error hidden';
      videoErrorBanner.style.cssText = 'margin:10px 14px;';

      function loadVideoSource(rawSrc) {
        videoErrorBanner.classList.add('hidden');
        videoEl.pause();
        videoEl.removeAttribute('src');
        videoEl.innerHTML = '';

        const cleanSrc = String(rawSrc || '').trim();
        const localMatch = cleanSrc.match(/^(assets\/videos\/[a-zA-Z0-9_-]+)\.mp4(?:\?.*)?$/);

        if (localMatch) {
          const base = localMatch[1];
          videoEl.poster = `${base}.jpg?v=7`;

          // 1st priority: Royalty-free WebM (VP8 + Opus) — guaranteed video playback on Linux Chromium/Firefox/Chrome/Edge
          const webmSource = document.createElement('source');
          webmSource.src = `${base}.webm?v=7`;
          webmSource.type = 'video/webm';
          videoEl.appendChild(webmSource);

          // 2nd priority: H.264 Constrained Baseline + AAC MP4 — universal fallback (Safari/iOS/all devices)
          const mp4Source = document.createElement('source');
          mp4Source.src = `${base}.mp4?v=7`;
          mp4Source.type = 'video/mp4';
          videoEl.appendChild(mp4Source);
        } else {
          videoEl.removeAttribute('poster');
          const srcTag = document.createElement('source');
          srcTag.src = cleanSrc;
          if (/\.webm(\?|$)/i.test(cleanSrc)) srcTag.type = 'video/webm';
          else if (/\.ogg(\?|$)/i.test(cleanSrc)) srcTag.type = 'video/ogg';
          else srcTag.type = 'video/mp4';
          videoEl.appendChild(srcTag);
        }

        videoEl.load();
      }

      videoEl.addEventListener('error', () => {
        videoErrorBanner.textContent = 'تعذّر تشغيل هذا الفيديو في المتصفح الحالي — تأكد من صيغة الملف (MP4 H.264 أو WebM) أو أعد المحاولة.';
        videoErrorBanner.classList.remove('hidden');
      });

      loadVideoSource(activeVideo.videoSrc);
      box.appendChild(videoEl);
      box.appendChild(videoErrorBanner);

      // Unlimited Multi-Video Playlist Strip
      if (videos.length > 1) {
        const strip = document.createElement('div');
        strip.className = 'video-playlist-strip';
        strip.innerHTML = `<div class="video-playlist-head"><span>قائمة فيديوهات مسار ${escapeHtml(track.shortTitle)}</span><span class="tnum">${videos.length} فيديوهات</span></div>`;

        const grid = document.createElement('div');
        grid.className = 'video-playlist-grid';
        videos.forEach((vid, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `playlist-item-btn${idx === activeIdx ? ' active' : ''}`;
          btn.setAttribute('data-video-idx', String(idx));
          btn.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;min-width:0;">${window.iconSvg('play', 12)} <span class="pl-title" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></span></span><span class="form-hint tnum">${escapeHtml(vid.durationLabel || '')}</span>`;
          btn.querySelector('.pl-title').textContent = vid.title;
          btn.addEventListener('click', () => {
            loadVideoSource(vid.videoSrc);
            bar.querySelector('#video-theater-title').textContent = vid.title;
            grid.querySelectorAll('.playlist-item-btn').forEach((b, bIdx) => b.classList.toggle('active', bIdx === idx));
          });
          grid.appendChild(btn);
        });
        strip.appendChild(grid);
        box.appendChild(strip);
      }
    } else {
      const placeholder = document.createElement('div');
      placeholder.className = 'video-placeholder';
      placeholder.id = `video-placeholder-${track.id}`;
      placeholder.innerHTML = `
        <div class="video-play-badge">${window.iconSvg('play', 20)}</div>
        <strong>لا توجد فيديوهات لهذا المسار بعد</strong>
        <p class="form-hint" style="max-width:44ch;">يمكن للمشرف رفع عدد غير محدود من الفيديوهات لهذا المسار من «إدارة المحتوى ← الفيديوهات».</p>
      `;
      box.appendChild(placeholder);
    }
    return box;
  }

  function renderLessonContent(track) {
    const area = document.getElementById('lesson-content-area');
    if (!area || !track) return;

    const lessons = track.lessons || [];
    area.innerHTML = '';

    if (lessons.length === 0) {
      area.innerHTML = `
        <div style="text-align:center; padding:32px 16px;">
          <h2 class="lesson-title">${escapeHtml(track.title)}</h2>
          <p class="lesson-summary" style="margin:10px auto;">لم تُضف دروس لهذا المسار بعد. يمكن للمشرف إضافة دروس من لوحة إدارة المحتوى.</p>
        </div>`;
      return;
    }

    let lessonIdx = lessons.findIndex((l) => l.id === window.AppState.currentLessonId);
    if (lessonIdx === -1) {
      lessonIdx = 0;
      window.AppState.currentLessonId = lessons[0].id;
    }
    const lesson = lessons[lessonIdx];
    const isCompleted = window.AppState.completedLessons.has(lesson.id);

    // 1. Header
    const header = document.createElement('div');
    header.className = 'lesson-header';

    const leftDiv = document.createElement('div');
    const tag = document.createElement('span');
    tag.className = 'tag tag-accent tnum';
    tag.textContent = `${track.shortTitle} · الدرس ${lessonIdx + 1} من ${lessons.length}`;

    const h2 = document.createElement('h2');
    h2.className = 'lesson-title';
    h2.textContent = lesson.title;

    const meta = document.createElement('div');
    meta.className = 'lesson-meta';
    meta.textContent = `المدة التقديرية: ${lesson.duration}`;

    leftDiv.appendChild(tag);
    leftDiv.appendChild(h2);
    leftDiv.appendChild(meta);

    const completeBtn = document.createElement('button');
    completeBtn.type = 'button';
    completeBtn.id = 'toggle-lesson-complete-btn';
    completeBtn.className = isCompleted ? 'btn btn-success btn-sm' : 'btn btn-secondary btn-sm';
    completeBtn.innerHTML = isCompleted
      ? `${window.iconSvg('check', 15)} <span>تم إكمال الدرس</span>`
      : `${window.iconSvg('checkCircle', 15)} <span>تحديد كمكتمل</span>`;

    completeBtn.addEventListener('click', async () => {
      const nextState = !window.AppState.completedLessons.has(lesson.id);
      completeBtn.disabled = true;
      if (window.CloudSync && typeof window.CloudSync.setLessonCompleted === 'function') {
        await window.CloudSync.setLessonCompleted(track.id, lesson.id, nextState);
      }
      window.showToast(
        nextState ? 'تم حفظ إتمام الدرس في حسابك' : 'تم إلغاء تحديد الدرس كمكتمل',
        nextState ? 'success' : 'info'
      );
      window.renderLessonsView();
    });

    const headerActions = document.createElement('div');
    headerActions.style.cssText = 'display:flex; gap:8px; flex-wrap:wrap;';
    if (window.AppState.profile && window.AppState.profile.role === 'admin' && typeof window.openAdminEditLesson === 'function') {
      const adminEditBtn = document.createElement('button');
      adminEditBtn.type = 'button';
      adminEditBtn.className = 'btn btn-secondary btn-sm';
      adminEditBtn.innerHTML = `${window.iconSvg('edit', 14)} <span>تعديل الدرس</span>`;
      adminEditBtn.addEventListener('click', () => window.openAdminEditLesson(lesson.id, track.id));
      headerActions.appendChild(adminEditBtn);
    }
    headerActions.appendChild(completeBtn);

    header.appendChild(leftDiv);
    header.appendChild(headerActions);
    area.appendChild(header);

    // 2. Unlimited Multi-Video Playlist Theater
    area.appendChild(renderVideoTheater(track, lesson));

    // 3. Summary & Points
    const p = document.createElement('p');
    p.className = 'lesson-summary';
    p.textContent = lesson.summary;
    area.appendChild(p);

    if (Array.isArray(lesson.points) && lesson.points.length > 0) {
      const ul = document.createElement('ul');
      ul.className = 'lesson-points';
      lesson.points.forEach((pt) => {
        const li = document.createElement('li');
        li.textContent = pt;
        ul.appendChild(li);
      });
      area.appendChild(ul);
    }

    // 4. Line-Numbered Syntax-Highlighted Code Block
    const codeCard = document.createElement('div');
    codeCard.className = 'code-card';

    const codeHead = document.createElement('div');
    codeHead.className = 'code-card-head';

    const fileSpan = document.createElement('span');
    fileSpan.className = 'mono';
    fileSpan.textContent = lesson.codeTitle || 'example.html';

    const actions = document.createElement('div');
    actions.className = 'code-card-actions';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn btn-secondary btn-sm';
    copyBtn.id = 'lesson-copy-code-btn';
    copyBtn.innerHTML = `${window.iconSvg('copy', 14)} <span>نسخ الكود</span>`;
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(lesson.code || '');
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = lesson.code || '';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      copyBtn.innerHTML = `${window.iconSvg('check', 14)} <span>تم النسخ</span>`;
      window.showToast('تم نسخ الكود بنجاح', 'success');
      setTimeout(() => {
        copyBtn.innerHTML = `${window.iconSvg('copy', 14)} <span>نسخ الكود</span>`;
      }, 1800);
    });

    const tryBtn = document.createElement('button');
    tryBtn.type = 'button';
    tryBtn.className = 'btn btn-primary btn-sm';
    tryBtn.id = 'lesson-try-code-btn';
    tryBtn.innerHTML = `${window.iconSvg('code', 14)} <span>جرّب في المعمل</span>`;
    tryBtn.addEventListener('click', () => {
      window.navigateTo('playground');
      if (typeof window.loadCodeIntoPlayground === 'function') {
        window.loadCodeIntoPlayground(lesson.playground || { html: lesson.code, css: '', js: '' });
      }
      window.showToast('تم تحميل مثال الدرس في معمل الكود', 'success');
    });

    actions.appendChild(copyBtn);
    actions.appendChild(tryBtn);
    codeHead.appendChild(fileSpan);
    codeHead.appendChild(actions);

    const linesWrap = document.createElement('div');
    linesWrap.className = 'code-lines-wrap';
    const rawLines = (lesson.code || '').split('\n');
    rawLines.forEach((rawLine, i) => {
      const lineDiv = document.createElement('div');
      lineDiv.className = 'code-line';
      lineDiv.innerHTML = `<span class="code-ln">${i + 1}</span><span class="code-src">${highlightLine(rawLine)}</span>`;
      linesWrap.appendChild(lineDiv);
    });

    codeCard.appendChild(codeHead);
    codeCard.appendChild(linesWrap);
    area.appendChild(codeCard);

    // 4b. Auto-Graded Interactive Coding Challenge (v3.0)
    if (typeof window.renderChallengePanel === 'function') {
      const chPanel = window.renderChallengePanel(lesson, track);
      if (chPanel) area.appendChild(chPanel);
    }

    // 4c. Personal Cloud Notes & Lesson Q&A Discussions (v3.0)
    if (typeof window.renderLessonNotesBox === 'function' && typeof window.renderLessonQABox === 'function') {
      const extrasGrid = document.createElement('div');
      extrasGrid.className = 'lesson-extras-grid';
      extrasGrid.appendChild(window.renderLessonNotesBox(lesson.id));
      extrasGrid.appendChild(window.renderLessonQABox(lesson.id));
      area.appendChild(extrasGrid);
    }

    // 5. Prev / Next Lesson Footer
    const footerNav = document.createElement('div');
    footerNav.className = 'lesson-footer-nav';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'btn btn-secondary btn-sm';
    prevBtn.innerHTML = `${window.iconSvg('arrowRight', 15)} <span>الدرس السابق</span>`;
    prevBtn.disabled = lessonIdx === 0;
    prevBtn.addEventListener('click', () => {
      if (lessonIdx > 0) {
        window.AppState.currentLessonId = lessons[lessonIdx - 1].id;
        window.renderLessonsView();
      }
    });

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'btn btn-primary btn-sm';
    if (lessonIdx < lessons.length - 1) {
      nextBtn.innerHTML = `<span>الدرس التالي</span> ${window.iconSvg('arrowLeft', 15)}`;
      nextBtn.addEventListener('click', () => {
        window.AppState.currentLessonId = lessons[lessonIdx + 1].id;
        window.renderLessonsView();
      });
    } else {
      nextBtn.innerHTML = `${window.iconSvg('award', 15)} <span>ابدأ اختبار ${escapeHtml(track.shortTitle)}</span>`;
      nextBtn.addEventListener('click', () => {
        if (typeof window.selectQuizTrack === 'function') window.selectQuizTrack(track.id);
        window.navigateTo('quiz');
      });
    }

    footerNav.appendChild(prevBtn);
    footerNav.appendChild(nextBtn);
    area.appendChild(footerNav);
  }

  window.renderLessonsView = function renderLessonsView() {
    const track = getTrack(window.AppState.currentTrack || 'html');
    if (!track) return;
    window.AppState.currentTrack = track.id;

    renderTrackTabs(track.id);
    if (!window.AppState.currentLessonId || !(track.lessons || []).some((l) => l.id === window.AppState.currentLessonId)) {
      window.AppState.currentLessonId = track.lessons && track.lessons[0] ? track.lessons[0].id : null;
    }
    renderSidebar(track);
    renderLessonContent(track);
  };

  window.initLessonsModule = function initLessonsModule() {
    const searchInput = document.getElementById('lesson-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value || '';
        renderSidebar(getTrack(window.AppState.currentTrack || 'html'));
      });
    }

    // '/' keyboard shortcut focuses lesson search when viewing lessons
    document.addEventListener('keydown', (e) => {
      if (
        e.key === '/' &&
        window.AppState.currentView === 'lessons' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)
      ) {
        e.preventDefault();
        if (searchInput) searchInput.focus();
      }
    });
  };
})();
