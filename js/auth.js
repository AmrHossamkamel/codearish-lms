/**
 * CodeArish v4.1 — Auth Gate, Student/Admin Sign Up, Forgot/Reset Password, Change Password & Supabase Sync
 */
(function () {
  'use strict';

  let pendingEmail = '';
  let forgotEmail = '';
  let syncInFlight = null;
  let recoveryModalOpened = false;

  function translateAuthError(message) {
    if (!message) return 'حدث خطأ غير متوقع، حاول مرة أخرى.';
    const lower = message.toLowerCase();
    if (lower.includes('invalid login credentials')) {
      return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
    }
    if (lower.includes('email not confirmed')) {
      return 'حسابك بانتظار التفعيل — اضغط على رابط التفعيل في رسالة البريد الإلكتروني أولاً.';
    }
    if (lower.includes('user already registered') || lower.includes('already been registered')) {
      return 'هذا البريد الإلكتروني مسجّل بالفعل — استخدم تبويب تسجيل الدخول.';
    }
    if (lower.includes('password should be at least')) {
      return 'كلمة المرور يجب أن تتكون من 6 أحرف على الأقل.';
    }
    if (lower.includes('new password should be different') || lower.includes('same password')) {
      return 'كلمة المرور الجديدة يجب أن تكون مختلفة عن كلمة المرور الحالية.';
    }
    if (lower.includes('otp_expired') || lower.includes('expired') || lower.includes('invalid flow state')) {
      return 'انتهت صلاحية الرابط أو تم استخدامه مسبقاً — يمكنك طلب رابط جديد الآن.';
    }
    if (lower.includes('for security purposes, you can only request this after')) {
      const match = message.match(/(\d+)\s*second/i);
      const sec = match ? match[1] : '60';
      return `لأسباب أمنية، يرجى الانتظار ${sec} ثانية قبل إعادة إرسال الطلب.`;
    }
    if (lower.includes('rate limit') || lower.includes('too many requests')) {
      return 'تم إرسال عدة محاولات متتالية، انتظر قليلاً ثم أعد المحاولة.';
    }
    if (
      lower.includes('invalid email') ||
      lower.includes('unable to validate email') ||
      (lower.includes('email address') && lower.includes('is invalid'))
    ) {
      return 'عنوان البريد الإلكتروني غير صالح — يرجى إدخال بريد إلكتروني صحيح.';
    }
    if (lower.includes('weak password')) {
      return 'كلمة المرور ضعيفة — استخدم 8 أحرف على الأقل تحتوي على حروف وأرقام.';
    }
    return `خطأ: ${message}`;
  }

  function showFormAlert(elId, message, type = 'error') {
    const el = document.getElementById(elId);
    if (!el) return;
    el.textContent = message;
    el.className = `form-alert ${type}`;
    el.classList.remove('hidden');
  }

  function clearFormAlert(elId) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.textContent = '';
    el.classList.add('hidden');
  }

  function getPasswordStrength(pw) {
    if (!pw) return null;
    let score = 0;
    if (pw.length >= 6) score += 1;
    if (pw.length >= 10) score += 1;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
    if (/\d/.test(pw)) score += 1;
    if (/[^A-Za-z0-9]/.test(pw)) score += 1;
    if (score <= 2) return { level: 'weak', label: 'ضعيفة' };
    if (score === 3) return { level: 'medium', label: 'متوسطة' };
    return { level: 'strong', label: 'قوية' };
  }

  function bindPasswordStrength(inputId, meterId) {
    const input = document.getElementById(inputId);
    const meter = document.getElementById(meterId);
    if (!input || !meter) return;
    const labelEl = meter.querySelector('.pw-strength-label');

    const update = () => {
      const val = input.value;
      const res = getPasswordStrength(val);
      if (!res) {
        meter.classList.add('hidden');
        return;
      }
      meter.classList.remove('hidden');
      meter.setAttribute('data-level', res.level);
      if (labelEl) labelEl.textContent = res.label;
    };

    input.addEventListener('input', update);
    input.addEventListener('change', update);
  }

  function resetPasswordStrength(meterId) {
    const meter = document.getElementById(meterId);
    if (meter) meter.classList.add('hidden');
  }

  function setSignupRole(role) {
    const isAdmin = role === 'admin';
    document.getElementById('signup-role').value = isAdmin ? 'admin' : 'student';
    document.getElementById('role-student-btn').classList.toggle('active', !isAdmin);
    document.getElementById('role-admin-btn').classList.toggle('active', isAdmin);
    const codeGroup = document.getElementById('admin-code-group');
    const codeInput = document.getElementById('signup-admin-code');
    if (codeGroup) codeGroup.classList.toggle('hidden', !isAdmin);
    if (codeInput) codeInput.required = isAdmin;
  }

  function switchAuthTab(tab) {
    const isSignup = tab === 'signup';
    const isForgot = tab === 'forgot';
    document.getElementById('auth-mode-tabs').classList.toggle('hidden', isForgot);
    document.getElementById('auth-pending-panel').classList.add('hidden');
    const forgotSent = document.getElementById('forgot-sent-panel');
    if (forgotSent) forgotSent.classList.add('hidden');

    document.getElementById('tab-login-btn').classList.toggle('active', tab === 'login');
    document.getElementById('tab-signup-btn').classList.toggle('active', isSignup);
    document.getElementById('login-form').classList.toggle('hidden', tab !== 'login');
    document.getElementById('signup-form').classList.toggle('hidden', !isSignup);
    const forgotForm = document.getElementById('forgot-form');
    if (forgotForm) forgotForm.classList.toggle('hidden', !isForgot);

    const titleMap = {
      login: 'تسجيل الدخول إلى لوحتك',
      signup: 'إنشاء حساب جديد في كود عريش',
      forgot: 'استعادة كلمة المرور',
    };
    document.getElementById('auth-modal-title').textContent = titleMap[tab] || titleMap.login;
    clearFormAlert('auth-alert');
  }

  function showPendingConfirmView(email) {
    pendingEmail = email;
    document.getElementById('auth-mode-tabs').classList.add('hidden');
    document.getElementById('login-form').classList.add('hidden');
    document.getElementById('signup-form').classList.add('hidden');
    const forgotForm = document.getElementById('forgot-form');
    const forgotSent = document.getElementById('forgot-sent-panel');
    if (forgotForm) forgotForm.classList.add('hidden');
    if (forgotSent) forgotSent.classList.add('hidden');
    clearFormAlert('auth-alert');
    document.getElementById('auth-modal-title').textContent = 'تفعيل حسابك عبر البريد';
    document.getElementById('pending-confirm-email').textContent = email;
    document.getElementById('auth-pending-panel').classList.remove('hidden');
  }

  function showForgotSentView(email) {
    forgotEmail = email;
    document.getElementById('auth-mode-tabs').classList.add('hidden');
    document.getElementById('login-form').classList.add('hidden');
    document.getElementById('signup-form').classList.add('hidden');
    document.getElementById('auth-pending-panel').classList.add('hidden');
    const forgotForm = document.getElementById('forgot-form');
    const forgotSent = document.getElementById('forgot-sent-panel');
    if (forgotForm) forgotForm.classList.add('hidden');
    clearFormAlert('auth-alert');
    document.getElementById('auth-modal-title').textContent = 'تفقد بريدك الإلكتروني';
    const emailEl = document.getElementById('forgot-sent-email');
    if (emailEl) emailEl.textContent = email;
    if (forgotSent) forgotSent.classList.remove('hidden');
  }

  function switchProfileTab(tab) {
    const isSecurity = tab === 'security';
    const infoBtn = document.getElementById('profile-tab-info-btn');
    const secBtn = document.getElementById('profile-tab-security-btn');
    const infoForm = document.getElementById('profile-form');
    const secForm = document.getElementById('profile-security-form');
    if (infoBtn) infoBtn.classList.toggle('active', !isSecurity);
    if (secBtn) secBtn.classList.toggle('active', isSecurity);
    if (infoForm) infoForm.classList.toggle('hidden', isSecurity);
    if (secForm) secForm.classList.toggle('hidden', !isSecurity);
    clearFormAlert('profile-alert');
  }

  function openResetPasswordModal() {
    if (recoveryModalOpened) return;
    recoveryModalOpened = true;
    clearFormAlert('reset-alert');
    const form = document.getElementById('reset-password-form');
    if (form) form.reset();
    resetPasswordStrength('reset-pw-strength');
    window.closeModal('auth-modal');
    window.openModal('reset-password-modal');
  }

  window.openAuthModal = function openAuthModal(tab = 'login', preselectTrack = null) {
    switchAuthTab(tab);
    if (preselectTrack) {
      const sel = document.getElementById('signup-track');
      if (sel && Array.from(sel.options).some((o) => o.value === preselectTrack)) {
        sel.value = preselectTrack;
      }
    }
    window.openModal('auth-modal');
  };

  function getDefaultHomeView() {
    return window.AppState.profile && window.AppState.profile.role === 'admin' ? 'admin' : 'dashboard';
  }

  function getDisplayName() {
    if (window.AppState.profile && window.AppState.profile.full_name) {
      return window.AppState.profile.full_name;
    }
    if (window.AppState.user) {
      return (
        (window.AppState.user.user_metadata && window.AppState.user.user_metadata.full_name) ||
        window.AppState.user.email.split('@')[0]
      );
    }
    return 'طالب كود عريش';
  }

  window.getCurrentStudentName = getDisplayName;

  /* -------------------- Auth Gate: Switch Public Landing vs Authenticated Shell -------------------- */
  function setShellMode(authenticated) {
    document.body.classList.toggle('mode-auth', authenticated);
    document.body.classList.toggle('mode-guest', !authenticated);

    const isAdmin = Boolean(window.AppState.profile && window.AppState.profile.role === 'admin');
    const navAdmin = document.getElementById('nav-admin-tab');
    const mobileAdmin = document.getElementById('mobile-admin-tab');
    const dashAdminBtn = document.getElementById('dash-open-admin-btn');
    const roleSub = document.getElementById('app-role-subtitle');

    if (navAdmin) navAdmin.classList.toggle('hidden', !isAdmin);
    if (mobileAdmin) mobileAdmin.classList.toggle('hidden', !isAdmin);
    if (dashAdminBtn) dashAdminBtn.classList.toggle('hidden', !isAdmin);
    if (roleSub) roleSub.textContent = isAdmin ? 'مشرف المحتوى (Admin)' : 'مساحة الطالب';
  }

  function renderAppAccountSlot() {
    const desktopSlot = document.getElementById('app-account-slot');
    const mobileSlot = document.getElementById('app-mobile-account-slot');
    if (!window.AppState.user) return;

    const name = getDisplayName();
    const initial = name.trim().charAt(0).toUpperCase() || 'ط';

    if (desktopSlot) {
      desktopSlot.innerHTML = '';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'account-trigger';
      btn.id = 'open-profile-btn';
      btn.title = 'ملفي الشخصي والأمان وتسجيل الخروج';

      const initSpan = document.createElement('span');
      initSpan.className = 'account-initial';
      initSpan.textContent = initial;

      const labelSpan = document.createElement('span');
      labelSpan.textContent = name.split(' ')[0];

      btn.appendChild(initSpan);
      btn.appendChild(labelSpan);
      btn.addEventListener('click', () => openProfileModal('info'));
      desktopSlot.appendChild(btn);
    }

    if (mobileSlot) {
      mobileSlot.innerHTML = '';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-secondary btn-sm';
      btn.style.width = '100%';
      btn.innerHTML = `${window.iconSvg('user', 15)} <span></span>`;
      btn.querySelector('span').textContent = `ملفي: ${name}`;
      btn.addEventListener('click', () => openProfileModal('info'));
      mobileSlot.appendChild(btn);
    }
  }

  function openProfileModal(initialTab = 'info') {
    if (!window.AppState.user) return;
    switchProfileTab(initialTab);
    const secForm = document.getElementById('profile-security-form');
    if (secForm) secForm.reset();
    resetPasswordStrength('change-pw-strength');

    const isAdmin = Boolean(window.AppState.profile && window.AppState.profile.role === 'admin');
    document.getElementById('profile-role-pill').textContent = isAdmin ? 'مشرف (Admin)' : 'طالب';
    document.getElementById('profile-email-display').value = window.AppState.user.email || '';
    document.getElementById('profile-name-input').value = getDisplayName();
    document.getElementById('profile-university-input').value =
      (window.AppState.profile && window.AppState.profile.university) || window.APP_CONFIG.university;
    const trackSel = document.getElementById('profile-track-input');
    if (trackSel && window.AppState.profile && window.AppState.profile.preferred_track) {
      trackSel.value = window.AppState.profile.preferred_track;
    }
    window.openModal('profile-modal');
  }

  /* -------------------- Cloud Sync (Supabase PostgreSQL) -------------------- */
  async function syncAllFromCloud() {
    if (syncInFlight) return syncInFlight;
    const sb = window.getSupabaseClient();
    const user = window.AppState.user;
    if (!sb || !user) return;

    syncInFlight = (async () => {
      try {
        const { data: profileData } = await sb
          .from('profiles')
          .select('id, full_name, university, role, preferred_track')
          .eq('id', user.id)
          .maybeSingle();

        if (profileData) {
          window.AppState.profile = profileData;
        } else {
          window.AppState.profile = {
            id: user.id,
            full_name: (user.user_metadata && user.user_metadata.full_name) || user.email.split('@')[0],
            university: window.APP_CONFIG.university,
            role: 'student',
            preferred_track: 'html',
          };
        }

        if (window.AppState.profile.preferred_track) {
          window.AppState.currentTrack = window.AppState.profile.preferred_track;
        }

        if (window.CurriculumStore && typeof window.CurriculumStore.loadFullCurriculum === 'function') {
          await window.CurriculumStore.loadFullCurriculum();
        }
        if (window.ChallengesStore && typeof window.ChallengesStore.loadAll === 'function') {
          await window.ChallengesStore.loadAll();
        }
        if (window.InboxStore && typeof window.InboxStore.loadStudentInbox === 'function') {
          await window.InboxStore.loadStudentInbox();
          if (window.AppState.profile && window.AppState.profile.role === 'admin') {
            await window.InboxStore.loadAdminReviews();
          }
        }

        const [progressRes, quizRes, snippetsRes] = await Promise.all([
          sb.from('lesson_progress').select('lesson_id').eq('user_id', user.id),
          sb.from('quiz_results').select('track_id, score, total_questions, percentage').eq('user_id', user.id),
          sb
            .from('saved_snippets')
            .select('id, title, html_code, css_code, js_code, updated_at')
            .eq('user_id', user.id)
            .order('updated_at', { ascending: false }),
        ]);

        window.AppState.completedLessons = new Set((progressRes.data || []).map((r) => r.lesson_id));

        const scoresMap = {};
        (quizRes.data || []).forEach((r) => {
          scoresMap[r.track_id] = {
            score: r.score,
            total: r.total_questions,
            percentage: r.percentage,
          };
        });
        window.AppState.quizBestScores = scoresMap;
        window.AppState.savedSnippets = snippetsRes.data || [];

        setShellMode(true);
        renderAppAccountSlot();
        window.updateProgressUI();
        if (typeof window.renderDashboard === 'function') window.renderDashboard();
        if (typeof window.renderLessonsView === 'function') window.renderLessonsView();
        if (typeof window.renderSavedSnippets === 'function') window.renderSavedSnippets();
        if (typeof window.renderQuizView === 'function') window.renderQuizView();
        if (typeof window.renderAdminCMS === 'function') window.renderAdminCMS();
      } catch (err) {
        console.error('Cloud sync error:', err);
      } finally {
        syncInFlight = null;
      }
    })();

    return syncInFlight;
  }

  window.CloudSync = {
    async setLessonCompleted(trackId, lessonId, completed) {
      if (completed) window.AppState.completedLessons.add(lessonId);
      else window.AppState.completedLessons.delete(lessonId);
      window.updateProgressUI();
      if (typeof window.renderDashboard === 'function') window.renderDashboard();

      const sb = window.getSupabaseClient();
      const user = window.AppState.user;
      if (!sb || !user) return { synced: false };

      if (completed) {
        const { error } = await sb
          .from('lesson_progress')
          .upsert({ user_id: user.id, track_id: trackId, lesson_id: lessonId }, { onConflict: 'user_id,lesson_id' });
        if (error) return { synced: false, error };
      } else {
        const { error } = await sb.from('lesson_progress').delete().eq('user_id', user.id).eq('lesson_id', lessonId);
        if (error) return { synced: false, error };
      }
      return { synced: true };
    },

    async saveQuizScore(trackId, score, total, percentage) {
      const existing = window.AppState.quizBestScores[trackId];
      const shouldUpdate = !existing || percentage >= existing.percentage;
      if (shouldUpdate) {
        window.AppState.quizBestScores[trackId] = { score, total, percentage };
      }
      window.updateProgressUI();
      if (typeof window.renderDashboard === 'function') window.renderDashboard();

      const sb = window.getSupabaseClient();
      const user = window.AppState.user;
      if (!sb || !user) return { synced: false };

      if (shouldUpdate) {
        const { error } = await sb.from('quiz_results').upsert(
          {
            user_id: user.id,
            track_id: trackId,
            score,
            total_questions: total,
            percentage,
            completed_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,track_id' }
        );
        if (error) return { synced: false, error };
      }
      return { synced: true };
    },

    async saveSnippet(title, htmlCode, cssCode, jsCode) {
      const sb = window.getSupabaseClient();
      const user = window.AppState.user;
      if (!sb || !user) return { synced: false, requiresAuth: true };

      const { data, error } = await sb
        .from('saved_snippets')
        .insert({
          user_id: user.id,
          title,
          html_code: htmlCode,
          css_code: cssCode,
          js_code: jsCode,
        })
        .select('id, title, html_code, css_code, js_code, updated_at')
        .single();

      if (error) return { synced: false, error };
      window.AppState.savedSnippets.unshift(data);
      if (typeof window.renderSavedSnippets === 'function') window.renderSavedSnippets();
      if (typeof window.renderDashboard === 'function') window.renderDashboard();
      return { synced: true, data };
    },

    async deleteSnippet(id) {
      const sb = window.getSupabaseClient();
      const user = window.AppState.user;
      if (!sb || !user) return { synced: false };

      const { error } = await sb.from('saved_snippets').delete().eq('id', id).eq('user_id', user.id);
      if (error) return { synced: false, error };
      window.AppState.savedSnippets = window.AppState.savedSnippets.filter((s) => s.id !== id);
      if (typeof window.renderSavedSnippets === 'function') window.renderSavedSnippets();
      if (typeof window.renderDashboard === 'function') window.renderDashboard();
      return { synced: true };
    },
  };

  /* -------------------- Auth URL Return Detector (?confirmed=true, ?reset=true, hash errors) -------------------- */
  function readAuthUrlState() {
    const params = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));

    const urlError =
      hashParams.get('error_description') ||
      hashParams.get('error_code') ||
      hashParams.get('error') ||
      params.get('error_description') ||
      params.get('error_code') ||
      params.get('error') ||
      '';

    const isRecovery =
      params.get('reset') === 'true' ||
      hashParams.get('type') === 'recovery' ||
      params.get('type') === 'recovery';

    const isConfirmed =
      !isRecovery &&
      !urlError &&
      (params.get('confirmed') === 'true' ||
        hashParams.get('type') === 'signup' ||
        params.get('type') === 'signup');

    return {
      urlError,
      isRecovery,
      isConfirmed,
      needsUrlClean: Boolean(
        urlError ||
          isRecovery ||
          isConfirmed ||
          params.has('code') ||
          hashParams.has('access_token')
      ),
    };
  }

  function cleanAuthUrl() {
    try {
      const cleanUrl = `${window.location.origin}${window.location.pathname}`;
      window.history.replaceState({}, document.title, cleanUrl);
    } catch (_) {
      // ignore
    }
  }

  function showConfirmSuccessScreen() {
    const desc = document.getElementById('confirm-success-desc');
    const name = getDisplayName();
    if (desc) {
      desc.textContent = window.AppState.user
        ? `أهلاً بك يا ${name}! تم عمل الـ Confirm وتفعيل حسابك بنجاح، ولوحتك ومسارك الدراسي جاهزان الآن.`
        : 'تم عمل الـ Confirm وتفعيل بريدك الإلكتروني بنجاح! سجّل دخولك الآن للوصول إلى لوحتك ومسارك الدراسي.';
    }
    const enterBtn = document.getElementById('confirm-enter-dashboard-btn');
    if (enterBtn) {
      enterBtn.textContent = window.AppState.user ? 'الدخول إلى لوحتي ومساري الآن' : 'تسجيل الدخول الآن';
    }
    window.openModal('confirm-success-modal');
  }

  async function requestPasswordResetEmail(email) {
    const sb = window.getSupabaseClient();
    if (!sb) return { error: { message: 'Supabase client unavailable' } };
    return sb.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}${window.location.pathname}?reset=true`,
    });
  }

  /* -------------------- Bind Form Handlers -------------------- */
  function bindAuthHandlers() {
    document.querySelectorAll('[data-open-auth]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.openAuthModal(btn.getAttribute('data-open-auth') || 'login');
      });
    });

    document.querySelectorAll('[data-auth-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchAuthTab(btn.getAttribute('data-auth-tab')));
    });

    document.querySelectorAll('[data-signup-role]').forEach((btn) => {
      btn.addEventListener('click', () => setSignupRole(btn.getAttribute('data-signup-role')));
    });

    document.querySelectorAll('[data-profile-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchProfileTab(btn.getAttribute('data-profile-tab')));
    });

    // Show / Hide Password eye toggles
    document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-toggle-password');
        const input = document.getElementById(targetId);
        if (!input) return;
        const showing = input.type === 'text';
        input.type = showing ? 'password' : 'text';
        btn.setAttribute('aria-label', showing ? 'إظهار كلمة المرور' : 'إخفاء كلمة المرور');
        if (typeof window.iconSvg === 'function') {
          btn.innerHTML = window.iconSvg(showing ? 'eye' : 'eyeOff', 16);
        }
      });
    });

    // Password strength meters
    bindPasswordStrength('signup-password', 'signup-pw-strength');
    bindPasswordStrength('reset-new-password', 'reset-pw-strength');
    bindPasswordStrength('change-new-password', 'change-pw-strength');

    // Forgot Password navigation inside Auth modal
    const openForgotBtn = document.getElementById('open-forgot-btn');
    if (openForgotBtn) {
      openForgotBtn.addEventListener('click', () => {
        const loginEmail = (document.getElementById('login-email')?.value || '').trim();
        const forgotInput = document.getElementById('forgot-email');
        if (forgotInput && loginEmail && !forgotInput.value) {
          forgotInput.value = loginEmail;
        }
        switchAuthTab('forgot');
        if (forgotInput) forgotInput.focus();
      });
    }

    const forgotBackBtn = document.getElementById('forgot-back-login-btn');
    if (forgotBackBtn) forgotBackBtn.addEventListener('click', () => switchAuthTab('login'));

    const forgotSentBackBtn = document.getElementById('forgot-sent-back-btn');
    if (forgotSentBackBtn) forgotSentBackBtn.addEventListener('click', () => switchAuthTab('login'));

    const backToLogin = document.getElementById('back-to-login-btn');
    if (backToLogin) backToLogin.addEventListener('click', () => switchAuthTab('login'));

    // Resend confirmation email
    const resendBtn = document.getElementById('resend-confirm-btn');
    if (resendBtn) {
      resendBtn.addEventListener('click', async () => {
        const sb = window.getSupabaseClient();
        if (!sb || !pendingEmail) return;
        resendBtn.disabled = true;
        resendBtn.textContent = 'جاري إعادة الإرسال…';
        try {
          const { error } = await sb.auth.resend({
            type: 'signup',
            email: pendingEmail,
            options: {
              emailRedirectTo: `${window.location.origin}${window.location.pathname}?confirmed=true`,
            },
          });
          if (error) {
            window.showToast(translateAuthError(error.message), 'error');
          } else {
            window.showToast('تمت إعادة إرسال رسالة التفعيل إلى بريدك', 'success');
          }
        } finally {
          resendBtn.disabled = false;
          resendBtn.textContent = 'إعادة إرسال الرسالة';
        }
      });
    }

    // Resend password reset link
    const resendForgotBtn = document.getElementById('resend-forgot-btn');
    if (resendForgotBtn) {
      resendForgotBtn.addEventListener('click', async () => {
        if (!forgotEmail) return;
        resendForgotBtn.disabled = true;
        resendForgotBtn.textContent = 'جاري إعادة الإرسال…';
        try {
          const { error } = await requestPasswordResetEmail(forgotEmail);
          if (error) {
            window.showToast(translateAuthError(error.message), 'error');
          } else {
            window.showToast('تمت إعادة إرسال رابط إعادة التعيين إلى بريدك', 'success');
          }
        } finally {
          resendForgotBtn.disabled = false;
          resendForgotBtn.textContent = 'إعادة إرسال الرابط';
        }
      });
    }

    const enterDashBtn = document.getElementById('confirm-enter-dashboard-btn');
    if (enterDashBtn) {
      enterDashBtn.addEventListener('click', () => {
        window.closeModal('confirm-success-modal');
        if (window.AppState.user) {
          window.navigateTo(getDefaultHomeView());
        } else {
          window.openAuthModal('login');
        }
      });
    }

    // Forgot Password Form Submit
    const forgotForm = document.getElementById('forgot-form');
    if (forgotForm) {
      forgotForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearFormAlert('auth-alert');
        const email = document.getElementById('forgot-email').value.trim();
        const submitBtn = document.getElementById('forgot-submit-btn');
        if (!email) return;

        submitBtn.disabled = true;
        submitBtn.textContent = 'جاري إرسال الرابط…';
        try {
          const { error } = await requestPasswordResetEmail(email);
          if (error) {
            showFormAlert('auth-alert', translateAuthError(error.message));
            return;
          }
          showForgotSentView(email);
          window.showToast('تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك', 'success');
        } catch (err) {
          showFormAlert('auth-alert', translateAuthError(err.message));
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'إرسال رابط إعادة التعيين';
        }
      });
    }

    // Set New Password Form (Recovery Modal)
    const resetForm = document.getElementById('reset-password-form');
    if (resetForm) {
      resetForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearFormAlert('reset-alert');
        const sb = window.getSupabaseClient();
        if (!sb) return;

        const newPassword = document.getElementById('reset-new-password').value;
        const confirmPassword = document.getElementById('reset-confirm-password').value;
        const submitBtn = document.getElementById('reset-submit-btn');

        if (newPassword.length < 6) {
          showFormAlert('reset-alert', 'كلمة المرور يجب أن تتكون من 6 أحرف على الأقل.');
          return;
        }
        if (newPassword !== confirmPassword) {
          showFormAlert('reset-alert', 'كلمتا المرور غير متطابقتين — يرجى التأكد وإعادة المحاولة.');
          return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = 'جاري حفظ كلمة المرور…';
        try {
          const { data, error } = await sb.auth.updateUser({ password: newPassword });
          if (error) {
            showFormAlert('reset-alert', translateAuthError(error.message));
            return;
          }
          recoveryModalOpened = false;
          resetForm.reset();
          resetPasswordStrength('reset-pw-strength');
          window.closeModal('reset-password-modal');
          cleanAuthUrl();
          if (data && data.user) {
            window.AppState.user = data.user;
            await syncAllFromCloud();
            window.navigateTo(getDefaultHomeView());
          }
          window.showToast('تم تعيين كلمة المرور الجديدة بنجاح! أهلاً بك', 'success');
        } catch (err) {
          showFormAlert('reset-alert', translateAuthError(err.message));
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'حفظ كلمة المرور الجديدة';
        }
      });
    }

    // Login
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearFormAlert('auth-alert');
        const sb = window.getSupabaseClient();
        if (!sb) return;

        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;
        const submitBtn = document.getElementById('login-submit-btn');

        submitBtn.disabled = true;
        submitBtn.textContent = 'جاري الدخول…';
        try {
          const { data, error } = await sb.auth.signInWithPassword({ email, password });
          if (error) {
            showFormAlert('auth-alert', translateAuthError(error.message));
            return;
          }
          window.AppState.user = data.user;
          await syncAllFromCloud();
          window.closeModal('auth-modal');
          loginForm.reset();
          window.navigateTo(getDefaultHomeView());
          window.showToast(`أهلاً بعودتك يا ${getDisplayName()}`, 'success');
        } catch (err) {
          showFormAlert('auth-alert', translateAuthError(err.message));
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'دخول إلى لوحتي';
        }
      });
    }

    // Sign Up (Student or Admin)
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
      signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearFormAlert('auth-alert');
        const sb = window.getSupabaseClient();
        if (!sb) return;

        const requestedRole = document.getElementById('signup-role').value;
        const adminCode = document.getElementById('signup-admin-code').value.trim();
        if (requestedRole === 'admin' && adminCode.toUpperCase() !== 'ARISH2026') {
          showFormAlert('auth-alert', 'كود تفعيل المشرف غير صحيح. تحقق من الكود المعتمد أو سجّل كطالب.');
          return;
        }

        const fullName = document.getElementById('signup-name').value.trim();
        const preferredTrack = document.getElementById('signup-track').value || 'html';
        const university = document.getElementById('signup-university').value.trim() || window.APP_CONFIG.university;
        const email = document.getElementById('signup-email').value.trim();
        const password = document.getElementById('signup-password').value;
        const confirmPassword = (document.getElementById('signup-password-confirm')?.value || '');

        if (password !== confirmPassword) {
          showFormAlert('auth-alert', 'كلمتا المرور غير متطابقتين — يرجى التأكد من كتابة نفس كلمة المرور.');
          return;
        }

        const submitBtn = document.getElementById('signup-submit-btn');

        submitBtn.disabled = true;
        submitBtn.textContent = 'جاري إنشاء الحساب…';
        try {
          const { data, error } = await sb.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo: `${window.location.origin}${window.location.pathname}?confirmed=true`,
              data: {
                full_name: fullName,
                university,
                preferred_track: preferredTrack,
                requested_role: requestedRole,
                admin_code: requestedRole === 'admin' ? adminCode : '',
              },
            },
          });

          if (error) {
            showFormAlert('auth-alert', translateAuthError(error.message));
            return;
          }

          if (data.session && data.user) {
            window.AppState.user = data.user;
            await syncAllFromCloud();
            window.closeModal('auth-modal');
            signupForm.reset();
            resetPasswordStrength('signup-pw-strength');
            window.navigateTo(getDefaultHomeView());
            window.showToast(`أهلاً بك يا ${fullName}! تم إنشاء حسابك بنجاح`, 'success');
          } else if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
            showFormAlert('auth-alert', 'هذا البريد الإلكتروني مسجّل بالفعل — استخدم تبويب تسجيل الدخول.');
          } else {
            showPendingConfirmView(email);
          }
        } catch (err) {
          showFormAlert('auth-alert', translateAuthError(err.message));
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'إنشاء الحساب وإرسال رابط التفعيل';
        }
      });
    }

    // Profile Info Update
    const profileForm = document.getElementById('profile-form');
    if (profileForm) {
      profileForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearFormAlert('profile-alert');
        const sb = window.getSupabaseClient();
        const user = window.AppState.user;
        if (!sb || !user) return;

        const fullName = document.getElementById('profile-name-input').value.trim();
        const university = document.getElementById('profile-university-input').value.trim();
        const preferredTrack = document.getElementById('profile-track-input').value || 'html';
        const saveBtn = document.getElementById('profile-save-btn');

        saveBtn.disabled = true;
        saveBtn.textContent = 'جاري الحفظ…';
        try {
          const { data, error } = await sb
            .from('profiles')
            .update({
              full_name: fullName,
              university,
              preferred_track: preferredTrack,
              updated_at: new Date().toISOString(),
            })
            .eq('id', user.id)
            .select('id, full_name, university, role, preferred_track')
            .single();

          if (error) {
            showFormAlert('profile-alert', translateAuthError(error.message));
            return;
          }
          window.AppState.profile = data;
          window.AppState.currentTrack = data.preferred_track || window.AppState.currentTrack;
          renderAppAccountSlot();
          if (typeof window.renderDashboard === 'function') window.renderDashboard();
          showFormAlert('profile-alert', 'تم حفظ بياناتك بنجاح', 'success');
          window.showToast('تم تحديث ملفك الشخصي', 'success');
        } finally {
          saveBtn.disabled = false;
          saveBtn.textContent = 'حفظ التغييرات';
        }
      });
    }

    // Profile Security: Change Password directly while signed in
    const securityForm = document.getElementById('profile-security-form');
    if (securityForm) {
      securityForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearFormAlert('profile-alert');
        const sb = window.getSupabaseClient();
        if (!sb || !window.AppState.user) return;

        const newPassword = document.getElementById('change-new-password').value;
        const confirmPassword = document.getElementById('change-confirm-password').value;
        const submitBtn = document.getElementById('change-password-btn');

        if (newPassword.length < 6) {
          showFormAlert('profile-alert', 'كلمة المرور يجب أن تتكون من 6 أحرف على الأقل.');
          return;
        }
        if (newPassword !== confirmPassword) {
          showFormAlert('profile-alert', 'كلمتا المرور غير متطابقتين — يرجى التأكد وإعادة المحاولة.');
          return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = 'جاري تحديث كلمة المرور…';
        try {
          const { error } = await sb.auth.updateUser({ password: newPassword });
          if (error) {
            showFormAlert('profile-alert', translateAuthError(error.message));
            return;
          }
          securityForm.reset();
          resetPasswordStrength('change-pw-strength');
          showFormAlert('profile-alert', 'تم تحديث كلمة المرور بنجاح!', 'success');
          window.showToast('تم تغيير كلمة المرور بنجاح', 'success');
        } catch (err) {
          showFormAlert('profile-alert', translateAuthError(err.message));
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'تحديث كلمة المرور';
        }
      });
    }

    // Profile Security: Send reset password link to user's email
    const profileResetEmailBtn = document.getElementById('profile-send-reset-email-btn');
    if (profileResetEmailBtn) {
      profileResetEmailBtn.addEventListener('click', async () => {
        clearFormAlert('profile-alert');
        const email = window.AppState.user && window.AppState.user.email;
        if (!email) return;

        profileResetEmailBtn.disabled = true;
        profileResetEmailBtn.textContent = 'جاري إرسال الرابط…';
        try {
          const { error } = await requestPasswordResetEmail(email);
          if (error) {
            showFormAlert('profile-alert', translateAuthError(error.message));
            return;
          }
          showFormAlert('profile-alert', `تم إرسال رابط إعادة تعيين كلمة المرور إلى ${email}`, 'success');
          window.showToast('تم إرسال رابط إعادة التعيين إلى بريدك الإلكتروني', 'success');
        } finally {
          profileResetEmailBtn.disabled = false;
          profileResetEmailBtn.textContent = 'إرسال رابط إعادة تعيين لبريدي الإلكتروني';
        }
      });
    }

    // Logout → Back to Public Landing Page!
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', async () => {
        const sb = window.getSupabaseClient();
        if (sb) await sb.auth.signOut();
        window.AppState.user = null;
        window.AppState.profile = null;
        window.AppState.completedLessons = new Set();
        window.AppState.quizBestScores = {};
        window.AppState.savedSnippets = [];
        recoveryModalOpened = false;
        setShellMode(false);
        window.closeModal('profile-modal');
        window.showToast('تم تسجيل الخروج — نراك قريباً');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  window.initAuthModule = async function initAuthModule() {
    bindAuthHandlers();
    const urlState = readAuthUrlState();

    const sb = window.getSupabaseClient();
    if (!sb) {
      setShellMode(false);
      return;
    }

    // Subscribe BEFORE getSession so PASSWORD_RECOVERY event is never missed
    sb.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        window.AppState.user = session ? session.user : window.AppState.user;
        openResetPasswordModal();
        return;
      }

      const nextUser = session ? session.user : null;
      const changed = (nextUser && nextUser.id) !== (window.AppState.user && window.AppState.user.id);
      window.AppState.user = nextUser;
      if (nextUser && changed) {
        syncAllFromCloud();
      } else if (!nextUser && event === 'SIGNED_OUT') {
        window.AppState.profile = null;
        setShellMode(false);
      }
    });

    try {
      const { data } = await sb.auth.getSession();
      if (data && data.session && data.session.user) {
        window.AppState.user = data.session.user;
        await syncAllFromCloud();
        window.navigateTo(getDefaultHomeView());
      } else {
        setShellMode(false);
      }
    } catch (err) {
      console.error('Session check failed:', err);
      setShellMode(false);
    }

    if (urlState.needsUrlClean) {
      cleanAuthUrl();
    }

    if (urlState.urlError) {
      const openTab = urlState.isRecovery || urlState.urlError.toLowerCase().includes('otp') ? 'forgot' : 'login';
      window.openAuthModal(openTab);
      showFormAlert('auth-alert', translateAuthError(urlState.urlError));
    } else if (urlState.isRecovery && window.AppState.user) {
      openResetPasswordModal();
    } else if (urlState.isRecovery && !window.AppState.user) {
      window.openAuthModal('forgot');
      showFormAlert('auth-alert', 'انتهت صلاحية رابط إعادة التعيين أو لم يعد صالحاً — اطلب رابطاً جديداً الآن.');
    } else if (urlState.isConfirmed) {
      showConfirmSuccessScreen();
    }
  };
})();
