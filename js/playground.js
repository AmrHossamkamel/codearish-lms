/**
 * CodeArish v2.0 — IDE Live Playground
 * Features: HTML/CSS/JS Tabs, Desktop/Mobile (375px) Preview Toggle, Live JS Console (postMessage), Supabase Snippets
 */
(function () {
  'use strict';

  let debounceTimer = null;

  function getEditors() {
    return {
      html: document.getElementById('pg-editor-html'),
      css: document.getElementById('pg-editor-css'),
      js: document.getElementById('pg-editor-js'),
    };
  }

  function switchEditorTab(tab) {
    const editors = getEditors();
    ['html', 'css', 'js'].forEach((key) => {
      if (editors[key]) editors[key].classList.toggle('hidden', key !== tab);
    });
    document.querySelectorAll('[data-editor-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-editor-tab') === tab);
    });
  }

  function clearConsole() {
    const out = document.getElementById('pg-console-output');
    if (out) out.innerHTML = '<div class="console-empty">مخرجات console.log والأخطاء ستظهر هنا…</div>';
  }

  function appendConsoleLine(level, text) {
    const out = document.getElementById('pg-console-output');
    if (!out) return;
    const empty = out.querySelector('.console-empty');
    if (empty) empty.remove();

    const line = document.createElement('div');
    line.className = `console-line ${level === 'error' ? 'error' : 'info'}`;
    line.textContent = `${level === 'error' ? '[ERR] ' : '> '}${text}`;
    out.appendChild(line);
    out.scrollTop = out.scrollHeight;
  }

  window.runPlayground = function runPlayground() {
    const view = document.getElementById('view-playground');
    if (!view || !view.classList.contains('active')) return;

    const editors = getEditors();
    const iframe = document.getElementById('pg-preview-iframe');
    if (!editors.html || !iframe) return;

    clearConsole();

    const htmlCode = editors.html.value || '';
    const cssCode = editors.css ? editors.css.value : '';
    const jsCode = editors.js ? editors.js.value : '';

    const srcdoc = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <style>${cssCode}</style>
</head>
<body>
  ${htmlCode}
  <script>
    (function() {
      function send(level, args) {
        try {
          var text = Array.prototype.map.call(args, function(a) {
            if (typeof a === 'object') { try { return JSON.stringify(a); } catch(e) { return String(a); } }
            return String(a);
          }).join(' ');
          parent.postMessage({ source: 'codearish-playground', level: level, text: text }, '*');
        } catch (_) {}
      }
      var origLog = console.log;
      var origWarn = console.warn;
      var origErr = console.error;
      console.log = function() { send('log', arguments); origLog && origLog.apply(console, arguments); };
      console.warn = function() { send('log', arguments); origWarn && origWarn.apply(console, arguments); };
      console.error = function() { send('error', arguments); origErr && origErr.apply(console, arguments); };
      window.addEventListener('error', function(e) { send('error', [e.message]); });
    })();
    try {
      ${jsCode}
    } catch (err) {
      console.error('JS Error: ' + err.message);
    }
  <\/script>
</body>
</html>`;

    iframe.srcdoc = srcdoc;
  };

  window.loadCodeIntoPlayground = function loadCodeIntoPlayground(bundle) {
    const editors = getEditors();
    if (!editors.html || !bundle) return;
    editors.html.value = bundle.html || '';
    if (editors.css) editors.css.value = bundle.css || '';
    if (editors.js) editors.js.value = bundle.js || '';
    requestAnimationFrame(() => window.runPlayground());
  };

  function loadTemplate(templateKey) {
    const templates = window.COURSE_DATA && window.COURSE_DATA.playgroundTemplates;
    if (!templates || !templates[templateKey]) return;
    window.loadCodeIntoPlayground(templates[templateKey]);
  }

  window.renderSavedSnippets = function renderSavedSnippets() {
    const listEl = document.getElementById('saved-snippets-list');
    const helperEl = document.getElementById('snippets-helper-text');
    if (!listEl) return;

    listEl.innerHTML = '';
    const snippets = window.AppState.savedSnippets || [];

    if (helperEl) {
      helperEl.textContent =
        snippets.length > 0
          ? `${snippets.length} كود محفوظ في حسابك السحابي`
          : 'اضغط «حفظ في حسابي» لحفظ كودك الحالي على Supabase.';
    }

    snippets.forEach((snippet) => {
      const card = document.createElement('div');
      card.className = 'snippet-card';

      const title = document.createElement('strong');
      title.style.fontSize = '0.92rem';
      title.textContent = snippet.title;

      const actions = document.createElement('div');
      actions.style.cssText = 'display:flex; gap:8px;';

      const loadBtn = document.createElement('button');
      loadBtn.type = 'button';
      loadBtn.className = 'btn btn-primary btn-sm';
      loadBtn.style.flex = '1';
      loadBtn.textContent = 'فتح في المعمل';
      loadBtn.addEventListener('click', () => {
        window.loadCodeIntoPlayground({
          html: snippet.html_code,
          css: snippet.css_code,
          js: snippet.js_code,
        });
        window.showToast(`تم تحميل «${snippet.title}»`, 'success');
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-danger btn-sm';
      delBtn.textContent = 'حذف';
      delBtn.addEventListener('click', async () => {
        delBtn.disabled = true;
        if (window.CloudSync) {
          const res = await window.CloudSync.deleteSnippet(snippet.id);
          if (res.synced) window.showToast('تم حذف الكود المحفوظ');
        }
      });

      actions.appendChild(loadBtn);
      actions.appendChild(delBtn);
      card.appendChild(title);
      card.appendChild(actions);
      listEl.appendChild(card);
    });
  };

  window.refreshPlaygroundView = function refreshPlaygroundView() {
    window.renderSavedSnippets();
    requestAnimationFrame(() => window.runPlayground());
  };

  window.initPlaygroundModule = function initPlaygroundModule() {
    // Receive live console output strictly from our sandboxed preview iframe
    window.addEventListener('message', (event) => {
      const iframe = document.getElementById('pg-preview-iframe');
      if (!iframe || event.source !== iframe.contentWindow) return;
      if (event.data && event.data.source === 'codearish-playground') {
        appendConsoleLine(event.data.level, event.data.text);
      }
    });

    document.querySelectorAll('[data-editor-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchEditorTab(btn.getAttribute('data-editor-tab')));
    });

    // Desktop / Mobile viewport preview toggle
    const stage = document.getElementById('pg-preview-stage');
    const desktopBtn = document.getElementById('pg-viewport-desktop');
    const mobileBtn = document.getElementById('pg-viewport-mobile');
    if (desktopBtn && mobileBtn && stage) {
      desktopBtn.innerHTML = `${window.iconSvg('monitor', 14)} <span>كمبيوتر</span>`;
      mobileBtn.innerHTML = `${window.iconSvg('smartphone', 14)} <span>موبايل</span>`;

      desktopBtn.addEventListener('click', () => {
        stage.classList.remove('mobile-mode');
        desktopBtn.className = 'btn btn-secondary btn-sm';
        mobileBtn.className = 'btn btn-ghost btn-sm';
      });
      mobileBtn.addEventListener('click', () => {
        stage.classList.add('mobile-mode');
        mobileBtn.className = 'btn btn-secondary btn-sm';
        desktopBtn.className = 'btn btn-ghost btn-sm';
      });
    }

    const clearBtn = document.getElementById('pg-clear-console-btn');
    if (clearBtn) clearBtn.addEventListener('click', clearConsole);

    const editors = getEditors();
    const autoRun = document.getElementById('pg-autorun-checkbox');
    Object.values(editors).forEach((ta) => {
      if (!ta) return;
      ta.addEventListener('input', () => {
        if (autoRun && autoRun.checked) {
          clearTimeout(debounceTimer);
          debounceTimer = setTimeout(window.runPlayground, 320);
        }
      });
    });

    const runBtn = document.getElementById('pg-run-btn');
    if (runBtn) {
      runBtn.innerHTML = `${window.iconSvg('play', 14)} <span>تشغيل الكود</span>`;
      runBtn.addEventListener('click', window.runPlayground);
    }

    const templateSelect = document.getElementById('playground-template-select');
    if (templateSelect) {
      templateSelect.addEventListener('change', (e) => {
        loadTemplate(e.target.value);
        window.showToast('تم تحميل المثال الجاهز');
      });
    }

    const exportBtn = document.getElementById('pg-export-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const htmlVal = editors.html ? editors.html.value : '';
        const cssVal = editors.css ? editors.css.value : '';
        const jsVal = editors.js ? editors.js.value : '';
        const standalone = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>مشروع أكاديمية كود عريش</title>
  <style>
${cssVal}
  </style>
</head>
<body>
${htmlVal}
  <script>
${jsVal}
  <\/script>
</body>
</html>`;
        const blob = new Blob([standalone], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'codearish-project.html';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        window.showToast('تم تحميل مشروعك كصفحة ويب مستقلة (codearish-project.html)', 'success');
      });
    }

    const resetBtn = document.getElementById('pg-reset-btn');
    if (resetBtn) {
      resetBtn.innerHTML = `${window.iconSvg('refresh', 14)} <span>إعادة ضبط</span>`;
      resetBtn.addEventListener('click', () => {
        loadTemplate(templateSelect ? templateSelect.value : 'welcome');
        window.showToast('تمت إعادة ضبط المعمل');
      });
    }

    const saveBtn = document.getElementById('pg-save-btn');
    if (saveBtn) {
      saveBtn.innerHTML = `${window.iconSvg('cloud', 14)} <span>حفظ في حسابي</span>`;
      saveBtn.addEventListener('click', async () => {
        if (!window.AppState.user) return;
        const defaultTitle = `مشروع ${new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}`;
        const title = window.prompt('أدخل اسماً لحفظ هذا الكود في حسابك:', defaultTitle);
        if (!title || !title.trim()) return;

        saveBtn.disabled = true;
        saveBtn.textContent = 'جاري الحفظ…';
        try {
          const res = await window.CloudSync.saveSnippet(
            title.trim(),
            editors.html.value,
            editors.css.value,
            editors.js.value
          );
          if (res.synced) {
            window.showToast(`تم حفظ «${title.trim()}» في Supabase`, 'success');
          } else {
            window.showToast('تعذر حفظ الكود، حاول مرة أخرى', 'error');
          }
        } finally {
          saveBtn.disabled = false;
          saveBtn.innerHTML = `${window.iconSvg('cloud', 14)} <span>حفظ في حسابي</span>`;
        }
      });
    }

    // Add console.log to counter template so users immediately see Live Console in action!
    if (window.COURSE_DATA && window.COURSE_DATA.playgroundTemplates && window.COURSE_DATA.playgroundTemplates.counter) {
      window.COURSE_DATA.playgroundTemplates.counter.js = `let count = 0;
const numEl = document.getElementById('num');
console.log('العدّاد جاهز — اضغط الأزرار لمتابعة السجل هنا');
document.getElementById('inc').onclick = () => { count++; numEl.textContent = count; console.log('زيادة =>', count); };
document.getElementById('dec').onclick = () => { count--; numEl.textContent = count; console.log('نقصان =>', count); };
document.getElementById('rst').onclick = () => { count = 0; numEl.textContent = count; console.log('تم تصفير العداد'); };`;
    }

    loadTemplate('welcome');
  };
})();
