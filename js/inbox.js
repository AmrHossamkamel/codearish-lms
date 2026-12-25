/**
 * CodeArish v4.0 — Student Inbox & Admin Written Answer Review Queue
 */
(function () {
  'use strict';

  window.InboxStore = {
    messages: [],
    mySubmissions: [],
    adminSubmissions: [],

    getUnreadCount() {
      return this.messages.filter((m) => !m.is_read).length;
    },

    getPendingAdminCount() {
      return this.adminSubmissions.filter((s) => s.status === 'pending').length;
    },

    updateBadges() {
      const unread = this.getUnreadCount();
      ['nav-inbox-badge', 'mobile-inbox-badge'].forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.textContent = String(unread);
        el.classList.toggle('hidden', unread === 0);
      });

      const pending = this.getPendingAdminCount();
      const admBadge = document.getElementById('admin-pending-reviews-badge');
      if (admBadge) {
        admBadge.textContent = String(pending);
        admBadge.classList.toggle('hidden', pending === 0);
      }
    },

    async loadStudentInbox() {
      const sb = window.getSupabaseClient();
      const user = window.AppState.user;
      if (!sb || !user) return;

      try {
        const [msgRes, subRes] = await Promise.all([
          sb
            .from('student_inbox')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(50),
          sb
            .from('written_submissions')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(30),
        ]);

        this.messages = msgRes.data || [];
        this.mySubmissions = subRes.data || [];
        this.updateBadges();
      } catch (err) {
        console.error('Inbox load error:', err);
      }
    },

    async loadAdminReviews() {
      const isAdmin = Boolean(window.AppState.profile && window.AppState.profile.role === 'admin');
      const sb = window.getSupabaseClient();
      if (!sb || !isAdmin) return;

      try {
        const { data, error } = await sb
          .from('written_submissions')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(100);

        if (!error) {
          this.adminSubmissions = data || [];
          this.updateBadges();
        }
      } catch (err) {
        console.error('Admin reviews load error:', err);
      }
    },
  };

  function statusTagMeta(status) {
    if (status === 'approved') return { cls: 'tag-success', text: 'مقبول وممتاز ✓' };
    if (status === 'needs_revision') return { cls: 'tag-danger', text: 'يحتاج مراجعة' };
    if (status === 'pending') return { cls: 'tag-accent', text: 'قيد مراجعة المشرف' };
    return { cls: 'tag-accent', text: 'رسالة من المشرف' };
  }

  function formatArDate(iso) {
    try {
      return new Intl.DateTimeFormat('ar-EG', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
    } catch (_) {
      return '';
    }
  }

  /* -------------------- Student Inbox View (#view-inbox) -------------------- */
  window.renderInboxView = async function renderInboxView() {
    await window.InboxStore.loadStudentInbox();
    const listEl = document.getElementById('inbox-messages-list');
    const subsEl = document.getElementById('inbox-submissions-list');
    const unreadSummary = document.getElementById('inbox-unread-summary');
    if (!listEl) return;

    const messages = window.InboxStore.messages;
    const unread = window.InboxStore.getUnreadCount();
    if (unreadSummary) {
      unreadSummary.textContent =
        unread > 0 ? `لديك ${unread} رسالة غير مقروءة من المشرف` : 'جميع رسائلك مقروءة — تصلك هنا كل تقييمات وتعقيبات المشرف.';
    }

    listEl.innerHTML = '';
    if (messages.length === 0) {
      listEl.innerHTML = '<p class="form-hint" style="padding:18px; text-align:center;">صندوق الوارد فارغ حالياً — عندما تجيب على سؤال مفتوح ويراجعه المشرف سيصلك رده هنا فوراً.</p>';
    } else {
      messages.forEach((msg) => {
        const card = document.createElement('article');
        card.className = `inbox-msg-card${msg.is_read ? '' : ' unread'}`;

        const top = document.createElement('div');
        top.className = 'inbox-msg-top';

        const meta = statusTagMeta(msg.status_tag);
        const left = document.createElement('div');
        left.style.cssText = 'display:flex; align-items:center; gap:8px; flex-wrap:wrap;';

        const tag = document.createElement('span');
        tag.className = `tag ${meta.cls}`;
        tag.textContent = meta.text;
        left.appendChild(tag);

        if (!msg.is_read) {
          const newTag = document.createElement('span');
          newTag.className = 'tag tag-accent';
          newTag.textContent = 'جديد';
          left.appendChild(newTag);
        }

        const dateEl = document.createElement('span');
        dateEl.className = 'form-hint';
        dateEl.textContent = `${msg.sender_name} · ${formatArDate(msg.created_at)}`;
        left.appendChild(dateEl);
        top.appendChild(left);

        if (!msg.is_read) {
          const readBtn = document.createElement('button');
          readBtn.type = 'button';
          readBtn.className = 'btn btn-secondary btn-sm';
          readBtn.textContent = 'تحديد كمقروء';
          readBtn.addEventListener('click', async () => {
            const sb = window.getSupabaseClient();
            const { error } = await sb.from('student_inbox').update({ is_read: true }).eq('id', msg.id);
            if (!error) {
              msg.is_read = true;
              window.InboxStore.updateBadges();
              window.renderInboxView();
            }
          });
          top.appendChild(readBtn);
        }

        const subject = document.createElement('h3');
        subject.style.cssText = 'font-size:1.02rem; font-weight:700; margin:10px 0 6px;';
        subject.textContent = msg.subject;

        const body = document.createElement('p');
        body.style.cssText = 'font-size:0.92rem; color:var(--ink-secondary); white-space:pre-wrap; line-height:1.7;';
        body.textContent = msg.body;

        card.appendChild(top);
        card.appendChild(subject);
        card.appendChild(body);
        listEl.appendChild(card);
      });
    }

    // Student's submitted written answers status list
    if (subsEl) {
      subsEl.innerHTML = '';
      const subs = window.InboxStore.mySubmissions;
      if (subs.length === 0) {
        subsEl.innerHTML = '<p class="form-hint">لم ترسل أي إجابة مقالية بعد — جرب الأسئلة التطبيقية داخل قسم الاختبارات.</p>';
      } else {
        subs.forEach((s) => {
          const meta = statusTagMeta(s.status);
          const item = document.createElement('div');
          item.className = 'admin-item-row';
          item.style.flexDirection = 'column';
          item.style.alignItems = 'stretch';

          const header = document.createElement('div');
          header.style.cssText = 'display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;';
          const qStrong = document.createElement('strong');
          qStrong.style.fontSize = '0.9rem';
          qStrong.textContent = s.question_text;
          const badge = document.createElement('span');
          badge.className = `tag ${meta.cls}`;
          badge.textContent = s.admin_score !== null && s.admin_score !== undefined ? `${meta.text} (${s.admin_score}%)` : meta.text;
          header.appendChild(qStrong);
          header.appendChild(badge);

          const ans = document.createElement('div');
          ans.className = 'form-hint';
          ans.style.cssText = 'margin-top:6px; white-space:pre-wrap;';
          ans.textContent = `إجابتك: ${s.student_answer}`;

          item.appendChild(header);
          item.appendChild(ans);
          if (s.admin_feedback) {
            const fb = document.createElement('div');
            fb.style.cssText = 'margin-top:8px; padding:8px 10px; border-radius:6px; background:var(--bg-surface); border-right:3px solid var(--accent); font-size:0.86rem;';
            fb.textContent = `رد المشرف: ${s.admin_feedback}`;
            item.appendChild(fb);
          }
          subsEl.appendChild(item);
        });
      }
    }
  };

  /* -------------------- Admin Written Reviews Queue (#admin-panel-reviews) -------------------- */
  window.renderAdminReviewsPanel = async function renderAdminReviewsPanel() {
    await window.InboxStore.loadAdminReviews();
    const listEl = document.getElementById('admin-reviews-list');
    const filterEl = document.getElementById('admin-reviews-filter');
    if (!listEl) return;

    const filter = filterEl ? filterEl.value : 'all';
    const items = window.InboxStore.adminSubmissions.filter((s) => (filter === 'all' ? true : s.status === filter));

    listEl.innerHTML = '';
    if (items.length === 0) {
      listEl.innerHTML = '<p class="form-hint" style="padding:18px; text-align:center;">لا توجد إجابات طلاب مطابقة لهذا الفلتر حالياً.</p>';
      return;
    }

    items.forEach((sub) => {
      const meta = statusTagMeta(sub.status);
      const card = document.createElement('div');
      card.className = 'review-submission-card';
      card.setAttribute('data-submission-id', String(sub.id));

      const top = document.createElement('div');
      top.style.cssText = 'display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:10px;';
      top.innerHTML = `<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;"><strong class="rev-student"></strong><span class="tag tnum">${sub.track_id.toUpperCase()}</span><span class="tag ${meta.cls}">${meta.text}</span></div><span class="form-hint">${formatArDate(sub.created_at)}</span>`;
      top.querySelector('.rev-student').textContent = sub.student_name;

      const qBox = document.createElement('div');
      qBox.style.cssText = 'font-weight:600; font-size:0.94rem; margin-bottom:8px;';
      qBox.textContent = `السؤال: ${sub.question_text}`;

      const ansBox = document.createElement('pre');
      ansBox.className = 'review-answer-pre';
      ansBox.textContent = sub.student_answer;

      // Admin Reply Form
      const form = document.createElement('form');
      form.className = 'review-reply-form';

      const controlsRow = document.createElement('div');
      controlsRow.className = 'form-row-2';

      const statusSel = document.createElement('select');
      statusSel.className = 'form-input rev-status-select';
      statusSel.innerHTML = `
        <option value="approved">مقبول وممتاز (Approved)</option>
        <option value="needs_revision">يحتاج مراجعة وتعديل (Needs Revision)</option>
      `;
      statusSel.value = sub.status === 'needs_revision' ? 'needs_revision' : 'approved';

      const scoreInput = document.createElement('input');
      scoreInput.type = 'number';
      scoreInput.min = '0';
      scoreInput.max = '100';
      scoreInput.className = 'form-input tnum rev-score-input';
      scoreInput.placeholder = 'الدرجة من 100 (اختياري)';
      scoreInput.value = sub.admin_score !== null && sub.admin_score !== undefined ? String(sub.admin_score) : '95';

      controlsRow.appendChild(statusSel);
      controlsRow.appendChild(scoreInput);

      const fbTextarea = document.createElement('textarea');
      fbTextarea.className = 'form-input rev-feedback-input';
      fbTextarea.rows = 2;
      fbTextarea.required = true;
      fbTextarea.placeholder = 'اكتب تعقيبك أو ملاحظات المراجعة للطالب — سيصل هذا الرد فوراً لصندوق الوارد (Inbox)…';
      fbTextarea.value = sub.admin_feedback || '';

      const sendBtn = document.createElement('button');
      sendBtn.type = 'submit';
      sendBtn.className = 'btn btn-primary btn-sm rev-send-btn';
      sendBtn.innerHTML = `${window.iconSvg('mail', 14)} <span>إرسال الرد لصندوق وارد الطالب</span>`;

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const sb = window.getSupabaseClient();
        const adminUser = window.AppState.user;
        if (!sb || !adminUser) return;

        const nextStatus = statusSel.value;
        const scoreVal = scoreInput.value.trim() !== '' ? Math.min(100, Math.max(0, Number(scoreInput.value))) : null;
        const feedback = fbTextarea.value.trim();
        if (!feedback) return;

        sendBtn.disabled = true;
        sendBtn.textContent = 'جاري إرسال الرد…';
        try {
          const { error: updErr } = await sb
            .from('written_submissions')
            .update({
              status: nextStatus,
              admin_feedback: feedback,
              admin_score: scoreVal,
              reviewed_by: adminUser.id,
              reviewed_at: new Date().toISOString(),
            })
            .eq('id', sub.id);

          if (updErr) {
            window.showToast(`تعذر حفظ المراجعة: ${updErr.message}`, 'error');
            return;
          }

          const senderName =
            typeof window.getCurrentStudentName === 'function' ? window.getCurrentStudentName() : 'مشرف الأكاديمية';
          const statusTitle = nextStatus === 'approved' ? 'تم قبول إجابتك ✓' : 'ملاحظات مراجعة على إجابتك';
          const subject = `${statusTitle} — مسار ${sub.track_id.toUpperCase()}`;
          const body = `السؤال: ${sub.question_text}\n\nتعقيب المشرف:\n${feedback}${scoreVal !== null ? `\n\nالدرجة الممنوحة: ${scoreVal}%` : ''}`;

          const { error: msgErr } = await sb.from('student_inbox').insert({
            user_id: sub.user_id,
            sender_name: senderName,
            subject,
            body,
            submission_id: sub.id,
            status_tag: nextStatus,
          });

          if (msgErr) {
            window.showToast(`تم حفظ التقييم لكن تعذر إرسال رسالة الوارد: ${msgErr.message}`, 'error');
            return;
          }

          window.showToast(`تم إرسال ردّك إلى صندوق وارد ${sub.student_name} بنجاح`, 'success');
          await window.InboxStore.loadStudentInbox();
          await window.renderAdminReviewsPanel();
        } finally {
          sendBtn.disabled = false;
          sendBtn.innerHTML = `${window.iconSvg('mail', 14)} <span>إرسال الرد لصندوق وارد الطالب</span>`;
        }
      });

      form.appendChild(controlsRow);
      form.appendChild(fbTextarea);
      form.appendChild(sendBtn);

      card.appendChild(top);
      card.appendChild(qBox);
      card.appendChild(ansBox);
      card.appendChild(form);
      listEl.appendChild(card);
    });
  };

  window.initInboxModule = function initInboxModule() {
    const markAllBtn = document.getElementById('inbox-mark-all-read-btn');
    if (markAllBtn) {
      markAllBtn.addEventListener('click', async () => {
        const sb = window.getSupabaseClient();
        const user = window.AppState.user;
        if (!sb || !user) return;
        const { error } = await sb
          .from('student_inbox')
          .update({ is_read: true })
          .eq('user_id', user.id)
          .eq('is_read', false);
        if (!error) {
          window.showToast('تم تحديد جميع الرسائل كمقروءة', 'success');
          window.renderInboxView();
        }
      });
    }

    const revFilter = document.getElementById('admin-reviews-filter');
    if (revFilter) revFilter.addEventListener('change', () => window.renderAdminReviewsPanel());
  };
})();
