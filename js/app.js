/**
 * CodeArish v2.0 — Core Controller (Theme, Living Hero Workbench, Auth-Gated Router, Dashboard, Modal Focus Trap)
 */
(function () {
  'use strict';

  const THEME_STORAGE_KEY = 'codearish_theme';
  let lastFocusedElement = null;

  window.AppState = {
    currentView: 'dashboard',
    currentTrack: 'html',
    currentLessonId: null,
    user: null,
    profile: null,
    completedLessons: new Set(),
    quizBestScores: {},
    savedSnippets: [],
  };

  /* -------------------- Toasts -------------------- */
  window.showToast = function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-14px)';
      toast.style.transition = 'opacity 220ms ease, transform 220ms ease';
      setTimeout(() => toast.remove(), 240);
    }, 3200);
  };

  /* -------------------- Theme Management (Default: Dark Carbon) -------------------- */
  function applyTheme(theme) {
    const resolved = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', resolved);
    const metaTheme = document.getElementById('meta-theme-color');
    if (metaTheme) metaTheme.setAttribute('content', resolved === 'dark' ? '#0C0E12' : '#F6F6F2');

    document.querySelectorAll('.theme-icon-slot').forEach((slot) => {
      slot.innerHTML = window.iconSvg(resolved === 'dark' ? 'sun' : 'moon', 18);
    });

    try {
      localStorage.setItem(THEME_STORAGE_KEY, resolved);
    } catch (_) {
      // ignore
    }
  }

  function initTheme() {
    let saved = 'dark';
    try {
      saved = localStorage.getItem(THEME_STORAGE_KEY) || 'dark';
    } catch (_) {
      saved = 'dark';
    }
    applyTheme(saved);

    document.querySelectorAll('.theme-toggle-trigger').forEach((btn) => {
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        window.showToast(next === 'dark' ? 'تم التبديل إلى الوضع الداكن' : 'تم التبديل إلى الوضع الفاتح');
      });
    });
  }

  /* -------------------- Living Interactive Hero Workbench -------------------- */
  function initHeroWorkbench() {
    const codeEl = document.getElementById('hero-workbench-code');
    const stageDemo = document.getElementById('hero-stage-demo');
    const captionEl = document.getElementById('hero-stage-caption');
    const titleEl = document.getElementById('hero-demo-title');
    const subEl = document.getElementById('hero-demo-sub');
    const demoBtn = document.getElementById('hero-demo-btn');
    if (!codeEl || !stageDemo) return;

    let currentLayer = 'html';
    let demoCount = 0;

    const snippets = {
      html: `<span class="hl-cm">&lt;!-- الطبقة 1: بناء هيكل العنصر بـ HTML --&gt;</span>\n<span class="hl-tag">&lt;article</span> <span class="hl-attr">class</span>=<span class="hl-str">"student-card"</span><span class="hl-tag">&gt;</span>\n  <span class="hl-tag">&lt;h3&gt;</span>بطاقة طالب — كود عريش<span class="hl-tag">&lt;/h3&gt;</span>\n  <span class="hl-tag">&lt;button</span> <span class="hl-attr">id</span>=<span class="hl-str">"checkIn"</span><span class="hl-tag">&gt;</span>تسجيل حضور<span class="hl-tag">&lt;/button&gt;</span>\n<span class="hl-tag">&lt;/article&gt;</span>`,
      css: `<span class="hl-cm">/* الطبقة 2: تصميم وتنسيق دقيق بـ CSS3 */</span>\n<span class="hl-tag">.student-card</span> {\n  <span class="hl-attr">border</span>: <span class="hl-num">1px</span> solid <span class="hl-str">#F5A623</span>;\n  <span class="hl-attr">padding</span>: <span class="hl-num">18px</span>;\n  <span class="hl-attr">display</span>: <span class="hl-kw">flex</span>;\n  <span class="hl-attr">justify-content</span>: <span class="hl-kw">space-between</span>;\n}`,
      js: `<span class="hl-cm">// الطبقة 3: إضافة التفاعل الحي بـ JavaScript</span>\n<span class="hl-kw">let</span> count = <span class="hl-num">0</span>;\ncheckIn.<span class="hl-attr">addEventListener</span>(<span class="hl-str">'click'</span>, () =&gt; {\n  count++;\n  checkIn.textContent = <span class="hl-str">\`تم التسجيل (\${count})\`</span>;\n});`,
    };

    function renderLayer(layer) {
      currentLayer = layer;
      codeEl.innerHTML = snippets[layer] || snippets.html;
      document.querySelectorAll('[data-hero-layer]').forEach((btn) => {
        const active = btn.getAttribute('data-hero-layer') === layer;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', String(active));
      });

      stageDemo.classList.toggle('styled', layer === 'css' || layer === 'js');
      if (layer === 'html') {
        captionEl.textContent = 'الهيكل الدلالي فقط (HTML)';
        titleEl.style.color = 'var(--ink-primary)';
        subEl.textContent = 'هيكل الصفحة جاهز — جرّب تفعيل طبقة CSS أو JS بالأعلى.';
        demoBtn.textContent = 'تسجيل حضور (ثابت)';
      } else if (layer === 'css') {
        captionEl.textContent = 'تنسيق وألوان محاذية (HTML + CSS)';
        titleEl.style.color = 'var(--accent)';
        subEl.textContent = 'تم تطبيق حدود ذهبية وتنسيق Flexbox — انتقل لـ JS لتجربة الزر!';
        demoBtn.textContent = 'تسجيل حضور (منسّق)';
      } else {
        captionEl.textContent = 'تفاعل حي مكتمل (HTML + CSS + JS)';
        titleEl.style.color = 'var(--accent)';
        subEl.textContent = 'اضغط على زر «تسجيل حضور» الآن لتجربة حدث JavaScript حي!';
        demoBtn.textContent = `تسجيل حضور (${demoCount})`;
      }
    }

    document.querySelectorAll('[data-hero-layer]').forEach((btn) => {
      btn.addEventListener('click', () => renderLayer(btn.getAttribute('data-hero-layer')));
    });

    if (demoBtn) {
      demoBtn.addEventListener('click', () => {
        if (currentLayer !== 'js') {
          renderLayer('js');
        }
        demoCount += 1;
        demoBtn.textContent = `تم التسجيل (${demoCount})`;
      });
    }

    renderLayer('html');
  }

  /* -------------------- Modal Focus Management (Web Interface Guidelines) -------------------- */
  function getFocusable(container) {
    return Array.from(
      container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter((el) => el.offsetParent !== null);
  }

  window.openModal = function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    lastFocusedElement = document.activeElement;
    modal.classList.remove('hidden');
    requestAnimationFrame(() => {
      const focusables = getFocusable(modal);
      if (focusables[0]) focusables[0].focus();
    });
  };

  window.closeModal = function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.add('hidden');
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
      lastFocusedElement = null;
    }
  };

  function initModals() {
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => window.closeModal(btn.getAttribute('data-close-modal')));
    });

    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) window.closeModal(backdrop.id);
      });
    });

    document.addEventListener('keydown', (e) => {
      const openModal = document.querySelector('.modal-backdrop:not(.hidden)');
      if (!openModal) return;

      if (e.key === 'Escape') {
        window.closeModal(openModal.id);
        return;
      }

      if (e.key === 'Tab') {
        const focusables = getFocusable(openModal);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* -------------------- Auth-Gated Authenticated Router -------------------- */
  window.navigateTo = function navigateTo(viewName) {
    if (!window.AppState.user) {
      if (typeof window.openAuthModal === 'function') window.openAuthModal('login');
      return;
    }

    const isAdmin = Boolean(window.AppState.profile && window.AppState.profile.role === 'admin');
    const validViews = isAdmin
      ? ['dashboard', 'lessons', 'playground', 'quiz', 'leaderboard', 'inbox', 'admin']
      : ['dashboard', 'lessons', 'playground', 'quiz', 'leaderboard', 'inbox'];
    const target = validViews.includes(viewName) ? viewName : 'dashboard';
    window.AppState.currentView = target;

    document.querySelectorAll('.app-view').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `view-${target}`);
    });

    document.querySelectorAll('[data-app-nav]').forEach((el) => {
      if (el.classList.contains('topbar-link') || el.classList.contains('mobile-drawer-link')) {
        el.classList.toggle('active', el.getAttribute('data-app-nav') === target);
      }
    });

    const appDrawer = document.getElementById('app-mobile-drawer');
    const appMenuBtn = document.getElementById('app-mobile-menu-btn');
    if (appDrawer) appDrawer.classList.remove('open');
    if (appMenuBtn) appMenuBtn.setAttribute('aria-expanded', 'false');

    if (target === 'dashboard') window.renderDashboard();
    if (target === 'lessons' && typeof window.renderLessonsView === 'function') window.renderLessonsView();
    if (target === 'playground' && typeof window.refreshPlaygroundView === 'function') window.refreshPlaygroundView();
    if (target === 'quiz' && typeof window.renderQuizView === 'function') window.renderQuizView();
    if (target === 'leaderboard' && typeof window.renderLeaderboardView === 'function') window.renderLeaderboardView();
    if (target === 'inbox' && typeof window.renderInboxView === 'function') window.renderInboxView();
    if (target === 'admin' && typeof window.renderAdminCMS === 'function') window.renderAdminCMS();

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /* -------------------- Progress Ring & KPIs -------------------- */
  window.updateProgressUI = function updateProgressUI() {
    const tracks = Object.values(window.COURSE_DATA.tracks || {});
    let totalLessons = 0;
    const validLessonIds = new Set();
    tracks.forEach((t) => {
      (t.lessons || []).forEach((l) => {
        totalLessons += 1;
        validLessonIds.add(l.id);
      });
    });

    let completedCount = 0;
    window.AppState.completedLessons.forEach((id) => {
      if (validLessonIds.has(id)) completedCount += 1;
    });

    const overallPct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
    const navText = document.getElementById('nav-progress-text');
    const ring = document.getElementById('nav-ring-circle');
    if (navText) navText.textContent = `${overallPct}%`;
    if (ring) {
      const circumference = 56.55;
      ring.style.strokeDashoffset = String(circumference - (overallPct / 100) * circumference);
    }
  };

  /* -------------------- Personal Student Dashboard -------------------- */
  window.renderDashboard = function renderDashboard() {
    if (!window.AppState.user) return;
    const profile = window.AppState.profile || {};
    const name = typeof window.getCurrentStudentName === 'function' ? window.getCurrentStudentName() : 'طالب كود عريش';
    const isAdmin = profile.role === 'admin';
    const preferredTrackId = profile.preferred_track || 'html';
    const tracks = Object.values(window.COURSE_DATA.tracks || {}).sort((a, b) => {
      if (a.id === preferredTrackId) return -1;
      if (b.id === preferredTrackId) return 1;
      return (a.sortOrder || 0) - (b.sortOrder || 0);
    });

    // Banner
    document.getElementById('dash-role-badge').textContent = isAdmin ? 'حساب مشرف (Admin)' : 'حساب طالب';
    document.getElementById('dash-university-badge').textContent = profile.university || window.APP_CONFIG.university;
    document.getElementById('dash-greeting-title').textContent = `أهلاً بك، ${name}`;

    // Find next uncompleted lesson in preferred track (or any track)
    const preferredTrack = window.COURSE_DATA.tracks[preferredTrackId] || tracks[0];
    let nextTrack = preferredTrack;
    let nextLesson = preferredTrack && (preferredTrack.lessons || []).find((l) => !window.AppState.completedLessons.has(l.id));
    if (!nextLesson) {
      for (const t of tracks) {
        const found = (t.lessons || []).find((l) => !window.AppState.completedLessons.has(l.id));
        if (found) {
          nextTrack = t;
          nextLesson = found;
          break;
        }
      }
    }

    const nextSummaryEl = document.getElementById('dash-next-lesson-summary');
    const continueBtn = document.getElementById('dash-continue-btn');
    if (nextLesson && nextTrack) {
      nextSummaryEl.textContent = `خطوتك التالية في مسار ${nextTrack.shortTitle}: «${nextLesson.title}»`;
      continueBtn.textContent = `أكمل: ${nextLesson.title}`;
      continueBtn.onclick = () => {
        window.AppState.currentTrack = nextTrack.id;
        window.AppState.currentLessonId = nextLesson.id;
        window.navigateTo('lessons');
      };
    } else {
      nextSummaryEl.textContent = 'أتممت جميع الدروس المتاحة! يمكنك مراجعة الاختبارات أو التجربة في معمل الكود.';
      continueBtn.textContent = 'افتح معمل الكود';
      continueBtn.onclick = () => window.navigateTo('playground');
    }

    // KPI Strip
    let totalLessons = 0;
    let doneCount = 0;
    tracks.forEach((t) => {
      (t.lessons || []).forEach((l) => {
        totalLessons += 1;
        if (window.AppState.completedLessons.has(l.id)) doneCount += 1;
      });
    });

    const solvedChallenges = window.ChallengesStore ? window.ChallengesStore.getSolvedCount() : 0;
    const totalChallenges = window.ChallengesStore ? Object.keys(window.ChallengesStore.byLesson || {}).length : 12;
    const xpVal = typeof window.computeCurrentUserXP === 'function' ? window.computeCurrentUserXP() : 0;
    const rankInfo = typeof window.getRankInfo === 'function' ? window.getRankInfo(xpVal) : { title: 'مبرمج مبتدئ' };

    document.getElementById('kpi-lessons-val').textContent = `${doneCount} / ${totalLessons}`;
    const chValEl = document.getElementById('kpi-challenges-val');
    if (chValEl) chValEl.textContent = `${solvedChallenges} / ${totalChallenges}`;
    const xpEl = document.getElementById('kpi-xp-val');
    if (xpEl) xpEl.textContent = `${xpVal} XP`;
    const rankEl = document.getElementById('kpi-rank-val');
    if (rankEl) rankEl.textContent = rankInfo.title;
    document.getElementById('kpi-snippets-val').textContent = String((window.AppState.savedSnippets || []).length);

    document.getElementById('kpi-icon-lessons').innerHTML = window.iconSvg('book', 16);
    document.getElementById('kpi-icon-track').innerHTML = window.iconSvg('layers', 16);
    document.getElementById('kpi-icon-quiz').innerHTML = window.iconSvg('award', 16);
    document.getElementById('kpi-icon-snippets').innerHTML = window.iconSvg('cloud', 16);

    // Tracks List
    const tracksListEl = document.getElementById('dash-tracks-list');
    tracksListEl.innerHTML = '';
    tracks.forEach((track) => {
      const lessons = track.lessons || [];
      const done = lessons.filter((l) => window.AppState.completedLessons.has(l.id)).length;
      const pct = lessons.length > 0 ? Math.round((done / lessons.length) * 100) : 0;
      const isPref = track.id === preferredTrackId;

      const card = document.createElement('div');
      card.className = `dash-track-item${isPref ? ' preferred' : ''}`;

      const top = document.createElement('div');
      top.className = 'dash-track-top';

      const idWrap = document.createElement('div');
      idWrap.className = 'dash-track-id';

      const mono = document.createElement('span');
      mono.className = 'track-monogram';
      mono.style.borderColor = track.accentColor || '#F5A623';
      mono.style.color = track.accentColor || '#F5A623';
      mono.textContent = track.iconText || track.shortTitle.slice(0, 2);

      const nameWrap = document.createElement('div');
      const h3 = document.createElement('h3');
      h3.style.fontSize = '1rem';
      h3.textContent = track.title;
      const meta = document.createElement('div');
      meta.className = 'form-hint tnum';
      meta.textContent = `${done} من ${lessons.length} درس (${pct}%)`;
      nameWrap.appendChild(h3);
      nameWrap.appendChild(meta);
      idWrap.appendChild(mono);
      idWrap.appendChild(nameWrap);

      const btns = document.createElement('div');
      btns.style.cssText = 'display:flex; gap:8px; align-items:center;';
      if (isPref) {
        const badge = document.createElement('span');
        badge.className = 'tag tag-accent';
        badge.textContent = 'مسارك المختار';
        btns.appendChild(badge);
      }

      const openBtn = document.createElement('button');
      openBtn.type = 'button';
      openBtn.className = 'btn btn-primary btn-sm';
      openBtn.textContent = done > 0 ? 'متابعة' : 'ابدأ المسار';
      openBtn.addEventListener('click', () => {
        window.AppState.currentTrack = track.id;
        window.AppState.currentLessonId = null;
        window.navigateTo('lessons');
      });

      const quizBtn = document.createElement('button');
      quizBtn.type = 'button';
      quizBtn.className = 'btn btn-secondary btn-sm';
      quizBtn.textContent = 'الاختبار';
      quizBtn.addEventListener('click', () => {
        if (typeof window.selectQuizTrack === 'function') window.selectQuizTrack(track.id);
        window.navigateTo('quiz');
      });

      btns.appendChild(openBtn);
      btns.appendChild(quizBtn);
      top.appendChild(idWrap);
      top.appendChild(btns);

      const rail = document.createElement('div');
      rail.className = 'bar-rail';
      const fill = document.createElement('div');
      fill.className = 'bar-fill';
      fill.style.width = `${pct}%`;
      fill.style.backgroundColor = track.accentColor || '#F5A623';
      rail.appendChild(fill);

      card.appendChild(top);
      card.appendChild(rail);
      tracksListEl.appendChild(card);
    });

    // Earned Certificates & Quiz Scores
    const certsEl = document.getElementById('dash-certs-list');
    certsEl.innerHTML = '';
    const entries = Object.entries(window.AppState.quizBestScores || {});
    if (entries.length === 0) {
      certsEl.innerHTML = '<p class="form-hint">لم تُنهِ أي اختبار بعد — اجتز اختبار مسار بنسبة 60% فأكثر لإصدار شهادتك الرسمية.</p>';
    } else {
      entries.forEach(([tid, res]) => {
        const t = window.COURSE_DATA.tracks[tid];
        const row = document.createElement('div');
        row.className = 'admin-item-row';
        const info = document.createElement('div');
        const strong = document.createElement('strong');
        strong.textContent = t ? t.title : tid;
        const sub = document.createElement('div');
        sub.className = 'form-hint tnum';
        sub.textContent = `أعلى درجة: ${res.score}/${res.total} (${res.percentage}%)`;
        info.appendChild(strong);
        info.appendChild(sub);
        row.appendChild(info);

        if (res.percentage >= 60 && typeof window.openTrackCertificate === 'function') {
          const certBtn = document.createElement('button');
          certBtn.type = 'button';
          certBtn.className = 'btn btn-secondary btn-sm';
          certBtn.innerHTML = `${window.iconSvg('award', 14)} <span>الشهادة</span>`;
          certBtn.addEventListener('click', () => window.openTrackCertificate(tid, res.score, res.total, res.percentage));
          row.appendChild(certBtn);
        }
        certsEl.appendChild(row);
      });
    }

    // Recent Saved Snippets
    const snipEl = document.getElementById('dash-snippets-preview');
    snipEl.innerHTML = '';
    const snippets = (window.AppState.savedSnippets || []).slice(0, 3);
    if (snippets.length === 0) {
      snipEl.innerHTML = '<p class="form-hint">لا توجد أكواد محفوظة بعد — جرّب معمل الكود واحفظ أول مشروع لك على Supabase.</p>';
    } else {
      snippets.forEach((s) => {
        const row = document.createElement('div');
        row.className = 'admin-item-row';
        const title = document.createElement('strong');
        title.style.fontSize = '0.9rem';
        title.textContent = s.title;
        const openBtn = document.createElement('button');
        openBtn.type = 'button';
        openBtn.className = 'btn btn-ghost btn-sm';
        openBtn.textContent = 'فتح';
        openBtn.addEventListener('click', () => {
          window.navigateTo('playground');
          if (typeof window.loadCodeIntoPlayground === 'function') {
            window.loadCodeIntoPlayground({ html: s.html_code, css: s.css_code, js: s.js_code });
          }
        });
        row.appendChild(title);
        row.appendChild(openBtn);
        snipEl.appendChild(row);
      });
    }
  };

  /* -------------------- Shell Drawers & Navigation Listeners -------------------- */
  function initDrawersAndNav() {
    document.querySelectorAll('[data-app-nav]').forEach((btn) => {
      btn.addEventListener('click', () => window.navigateTo(btn.getAttribute('data-app-nav')));
    });

    const pubMenuBtn = document.getElementById('public-mobile-menu-btn');
    const pubDrawer = document.getElementById('public-mobile-drawer');
    if (pubMenuBtn && pubDrawer) {
      pubMenuBtn.addEventListener('click', () => {
        const open = pubDrawer.classList.toggle('open');
        pubMenuBtn.setAttribute('aria-expanded', String(open));
      });
    }

    const appMenuBtn = document.getElementById('app-mobile-menu-btn');
    const appDrawer = document.getElementById('app-mobile-drawer');
    if (appMenuBtn && appDrawer) {
      appMenuBtn.addEventListener('click', () => {
        const open = appDrawer.classList.toggle('open');
        appMenuBtn.setAttribute('aria-expanded', String(open));
      });
    }

    document.querySelectorAll('[data-close-drawer]').forEach((el) => {
      el.addEventListener('click', () => {
        const target = document.getElementById(el.getAttribute('data-close-drawer'));
        if (target) target.classList.remove('open');
      });
    });

    // Inject search icon in lessons
    const searchIcon = document.getElementById('lesson-search-icon');
    if (searchIcon) searchIcon.innerHTML = window.iconSvg('search', 16);
  }

  /* -------------------- Bootstrap -------------------- */
  document.addEventListener('DOMContentLoaded', async () => {
    initTheme();
    initModals();
    initDrawersAndNav();
    initHeroWorkbench();

    if (typeof window.initCMSModule === 'function') window.initCMSModule();
    if (typeof window.initCommunityModule === 'function') window.initCommunityModule();
    if (typeof window.initInboxModule === 'function') window.initInboxModule();
    if (typeof window.initLessonsModule === 'function') window.initLessonsModule();
    if (typeof window.initPlaygroundModule === 'function') window.initPlaygroundModule();
    if (typeof window.initQuizModule === 'function') window.initQuizModule();

    // Load public tracks catalog for Landing Page first
    if (window.CurriculumStore && typeof window.CurriculumStore.loadPublicTracks === 'function') {
      await window.CurriculumStore.loadPublicTracks();
    }

    // Initialize Auth Gate & session restoration
    if (typeof window.initAuthModule === 'function') {
      await window.initAuthModule();
    }
  });
})();
