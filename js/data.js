/**
 * CodeArish — Curriculum Data (Lessons, Code Examples, Playground Templates, Quizzes)
 * 3 Tracks: HTML5, CSS3, JavaScript | 12 Lessons | 15 Quiz Questions
 */
window.COURSE_DATA = {
  tracks: {
    html: {
      id: 'html',
      title: 'مسار أساسيات HTML5',
      shortTitle: 'HTML5',
      badgeClass: 'badge-html',
      hasVideo: true,
      videoSrc: 'assets/videos/html-lesson.mp4',
      videoTitle: 'فيديو الشرح بالذكاء الاصطناعي — أساسيات HTML5',
      lessons: [
        {
          id: 'html-1',
          title: 'مقدمة في HTML وهيكل الصفحة',
          duration: '5 دقائق',
          summary: 'تُعد لغة HTML (HyperText Markup Language) الهيكل الأساسي لأي موقع إلكتروني. فهي تحدد العناوين والفقرات والصور والروابط داخل الصفحة.',
          points: [
            'يبدأ كل ملف HTML بوسم <!DOCTYPE html> لتعريف المتصفح بأننا نستخدم HTML5.',
            'يحتوي وسم <head> على معلومات الصفحة مثل العنوان <title> والترميز UTF-8.',
            'يحتوي وسم <body> على كل المحتوى الظاهر للمستخدم على الشاشة.',
          ],
          codeTitle: 'index.html',
          code: `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <title>أول صفحة ويب</title>
</head>
<body>
  <h1>أهلاً بك في عالم البرمجة!</h1>
  <p>هذه أول صفحة ويب أقوم ببنائها بلغة HTML5.</p>
</body>
</html>`,
          playground: {
            html: `<div class="box">
  <h1>أهلاً بك في عالم البرمجة! 🚀</h1>
  <p>هذه أول صفحة ويب أقوم ببنائها بلغة HTML5.</p>
</div>`,
            css: `body {
  font-family: Tahoma, sans-serif;
  direction: rtl;
  background: #0f172a;
  color: #f8fafc;
  display: grid;
  place-items: center;
  min-height: 90vh;
}
.box {
  background: #1e293b;
  padding: 28px;
  border-radius: 16px;
  border: 1px solid #38bdf8;
  text-align: center;
}`,
            js: '',
          },
        },
        {
          id: 'html-2',
          title: 'العناوين والفقرات وتنسيق النصوص',
          duration: '6 دقائق',
          summary: 'توفر HTML ستة مستويات للعناوين من <h1> (الأكبر والأهم) إلى <h6>، بالإضافة إلى وسوم الفقرات والتأكيد النصي.',
          points: [
            'استخدم <h1> مرة واحدة فقط للعنوان الرئيسي في الصفحة لتحسين التنظيم و SEO.',
            'استخدم <p> للفقرات النصية، و <strong> للنص العريض المهم، و <em> للنص المائل.',
            'يمكنك إضافة خط فاصل باستخدام <hr> أو سطر جديد باستخدام <br>.',
          ],
          codeTitle: 'headings.html',
          code: `<h1>كلية الحاسبات والمعلومات</h1>
<h2>قسم علوم الحاسب</h2>
<p>نحن نتعلم <strong>تطوير الويب</strong> خطوة بخطوة.</p>
<hr>
<p><em>نصيحة:</em> نظّم عناوينك بشكل هرمي واضح.</p>`,
          playground: {
            html: `<article class="card">
  <h1>كلية الحاسبات والمعلومات</h1>
  <h2>قسم علوم الحاسب — جامعة العريش</h2>
  <p>نحن نتعلم <strong>تطوير الويب</strong> خطوة بخطوة.</p>
  <hr>
  <p><em>نصيحة:</em> نظّم عناوينك بشكل هرمي واضح.</p>
</article>`,
            css: `body { font-family: Tahoma, sans-serif; direction: rtl; background: #0b1120; color: #e2e8f0; padding: 24px; }
.card { background: #1e293b; padding: 24px; border-radius: 14px; }
h1 { color: #38bdf8; margin-bottom: 8px; }
h2 { color: #a78bfa; font-size: 1.1rem; margin-bottom: 14px; }
hr { border: none; border-top: 1px solid #334155; margin: 14px 0; }`,
            js: '',
          },
        },
        {
          id: 'html-3',
          title: 'الروابط والصور والقوائم',
          duration: '7 دقائق',
          summary: 'لجعل صفحتك غنية بالمحتوى، نستخدم الوسم <a> للروابط، والوسم <img> للصور، والوسمين <ul> و <ol> للقوائم.',
          points: [
            'تحدد الصفة href عنوان الرابط في <a href="...">، و target="_blank" لفتحه في تبويب جديد.',
            'أضف دائماً الصفة alt في <img> لوصف الصورة لقارئات الشاشة وعند تعذر تحميلها.',
            '<ul> لإنشاء قائمة نقطية غير مرتبة، و <ol> لقائمة مرقّمة مرتبة.',
          ],
          codeTitle: 'links-lists.html',
          code: `<h2>مسارات التعلم</h2>
<ul>
  <li>لغة HTML لبناء الهيكل</li>
  <li>لغة CSS للتصميم والتنسيق</li>
  <li>لغة JavaScript لإضافة التفاعل</li>
</ul>
<a href="https://developer.mozilla.org" target="_blank">توثيق MDN الرسمي</a>`,
          playground: {
            html: `<div class="panel">
  <h2>مسارات التعلم في الأكاديمية</h2>
  <ul>
    <li>لغة HTML لبناء الهيكل</li>
    <li>لغة CSS للتصميم والتنسيق</li>
    <li>لغة JavaScript لإضافة التفاعل</li>
  </ul>
  <a class="link" href="https://developer.mozilla.org" target="_blank">زيارة توثيق MDN ←</a>
</div>`,
            css: `body { font-family: Tahoma, sans-serif; direction: rtl; background: #0f172a; color: #f1f5f9; padding: 24px; }
.panel { background: #1e293b; padding: 22px; border-radius: 14px; }
ul { margin: 14px 20px; line-height: 2; }
.link { display: inline-block; margin-top: 10px; color: #22d3ee; font-weight: bold; }`,
            js: '',
          },
        },
        {
          id: 'html-4',
          title: 'النماذج (Forms) وحقول الإدخال',
          duration: '8 دقائق',
          summary: 'النماذج هي الوسيلة الأساسية لجمع بيانات المستخدم مثل تسجيل الدخول أو إرسال رسالة عبر وسم <form> و <input>.',
          points: [
            'اربط كل حقل إدخال بوسم <label for="id"> لزيادة سهولة الاستخدام وإمكانية الوصول.',
            'تتيح HTML5 أنواعاً ذكية مثل type="email" و type="password" مع صفة required للتحقق التلقائي.',
            'استخدم <button type="submit"> لإرسال النموذج.',
          ],
          codeTitle: 'form.html',
          code: `<form>
  <label for="name">الاسم:</label>
  <input id="name" type="text" placeholder="اكتب اسمك" required>

  <label for="email">البريد الإلكتروني:</label>
  <input id="email" type="email" placeholder="student@arish.edu.eg" required>

  <button type="submit">تسجيل</button>
</form>`,
          playground: {
            html: `<form class="demo-form" onsubmit="event.preventDefault(); document.getElementById('msg').textContent = 'أهلاً بك يا ' + document.getElementById('name').value + '!';">
  <h3>نموذج تسجيل سريع</h3>
  <label for="name">الاسم الكامل</label>
  <input id="name" type="text" placeholder="اكتب اسمك هنا" required>
  <button type="submit">إرسال النموذج</button>
  <p id="msg"></p>
</form>`,
            css: `body { font-family: Tahoma, sans-serif; direction: rtl; background: #0f172a; color: #f8fafc; padding: 24px; }
.demo-form { background: #1e293b; padding: 22px; border-radius: 14px; max-width: 340px; margin: auto; display: flex; flex-direction: column; gap: 10px; }
input { padding: 10px; border-radius: 8px; border: 1px solid #334155; background: #0f172a; color: #fff; }
button { padding: 10px; border: none; border-radius: 8px; background: #6366f1; color: #fff; font-weight: bold; cursor: pointer; }
#msg { color: #34d399; font-weight: bold; }`,
            js: '',
          },
        },
      ],
    },

    css: {
      id: 'css',
      title: 'مسار تصميم وتنسيق CSS3',
      shortTitle: 'CSS3',
      badgeClass: 'badge-css',
      hasVideo: true,
      videoSrc: 'assets/videos/css-lesson.mp4',
      videoTitle: 'فيديو الشرح بالذكاء الاصطناعي — أساسيات CSS3',
      lessons: [
        {
          id: 'css-1',
          title: 'المحددات (Selectors) والألوان والخطوط',
          duration: '6 دقائق',
          summary: 'تتحكم CSS (Cascading Style Sheets) في الشكل البصري للموقع: الألوان، الخلفيات، الخطوط، والأحجام عبر قواعد تعتمد على المحددات.',
          points: [
            'يمكن استهداف العناصر باسم الوسم (h1) أو بالكلاس (.card) أو بالمعرّف (#header).',
            'استخدم متغيرات CSS داخل :root لتسهيل تبديل الألوان بين الوضع الداكن والفاتح.',
            'تتحكم color في لون النص، و background-color في لون الخلفية، و font-weight في سُمك الخط.',
          ],
          codeTitle: 'style.css',
          code: `:root {
  --primary: #6366f1;
}

.hero-title {
  color: var(--primary);
  font-size: 2rem;
  font-weight: 800;
}`,
          playground: {
            html: `<div class="banner">
  <h1 class="hero-title">جمال التصميم مع CSS3 🎨</h1>
  <p>جرّب تغيير قيمة المتغير --primary في تبويب style.css!</p>
</div>`,
            css: `:root {
  --primary: #38bdf8;
}
body { font-family: Tahoma, sans-serif; direction: rtl; background: #0f172a; color: #e2e8f0; padding: 24px; }
.banner { background: #1e293b; padding: 26px; border-radius: 16px; border-right: 5px solid var(--primary); }
.hero-title { color: var(--primary); margin-bottom: 10px; }`,
            js: '',
          },
        },
        {
          id: 'css-2',
          title: 'نموذج الصندوق (Box Model)',
          duration: '7 دقائق',
          summary: 'كل عنصر في HTML هو عبارة عن صندوق يتكوّن من 4 طبقات: المحتوى (Content)، الحشوة الداخلية (Padding)، الإطار (Border)، والهامش الخارجي (Margin).',
          points: [
            'استخدم box-sizing: border-box حتى لا يزداد عرض العنصر عند إضافة padding أو border.',
            'الـ padding يضيف مسافة داخل الصندوق، بينما margin يضيف مسافة خارجه عن العناصر المجاورة.',
            'تُستخدم border-radius لتنعيم زوايا البطاقات والأزرار.',
          ],
          codeTitle: 'box-model.css',
          code: `* {
  box-sizing: border-box;
}

.card {
  padding: 20px;
  border: 2px solid #22d3ee;
  margin: 16px auto;
  border-radius: 12px;
}`,
          playground: {
            html: `<div class="box">
  <h3>نموذج الصندوق (Box Model)</h3>
  <p>المسافة حول هذا النص هي Padding، والإطار السماوي هو Border!</p>
</div>`,
            css: `* { box-sizing: border-box; }
body { font-family: Tahoma, sans-serif; direction: rtl; background: #0f172a; color: #f8fafc; padding: 20px; }
.box {
  background: #1e293b;
  padding: 24px;
  border: 3px solid #22d3ee;
  margin: 16px auto;
  border-radius: 16px;
  max-width: 420px;
}`,
            js: '',
          },
        },
        {
          id: 'css-3',
          title: 'تخطيط Flexbox الحديث',
          duration: '8 دقائق',
          summary: 'يُعد Flexbox أسرع وأقوى طريقة لترتيب العناصر أفقياً أو عمودياً ومحاذاتها بدقة في المنتصف أو بتوزيع متساوٍ.',
          points: [
            'أضف display: flex إلى العنصر الأب لتحويل أبنائه إلى عناصر مرنة.',
            'تتحكم justify-content في التوزيع على المحور الرئيسي، و align-items على المحور العمودي.',
            'استخدم gap لترك مسافات متناسقة بين العناصر بدون الحاجة لـ margin يدوي.',
          ],
          codeTitle: 'flexbox.css',
          code: `.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}`,
          playground: {
            html: `<div class="flex-row">
  <div class="item">بطاقة 1</div>
  <div class="item">بطاقة 2</div>
  <div class="item">بطاقة 3</div>
</div>`,
            css: `body { font-family: Tahoma, sans-serif; direction: rtl; background: #0f172a; color: #fff; padding: 24px; }
.flex-row {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}
.item {
  background: linear-gradient(135deg, #6366f1, #22d3ee);
  padding: 24px 32px;
  border-radius: 12px;
  font-weight: bold;
}`,
            js: '',
          },
        },
        {
          id: 'css-4',
          title: 'التصميم المتجاوب (Responsive & Media Queries)',
          duration: '7 دقائق',
          summary: 'التصميم المتجاوب يضمن أن يظهر موقعك بشكل رائع على الكمبيوتر والتابلت والموبايل باستخدام CSS Grid و @media.',
          points: [
            'تسمح قاعدة @media (max-width: 768px) بتطبيق تنسيقات خاصة بشاشات الهواتف.',
            'استخدم وحدات مرنة مثل % و rem و fr بدلاً من الأبعاد الثابتة بالبكسل.',
            'جرّب دوماً تصغير نافذة المتصفح للتأكد من عدم وجود تمرير أفقي مزعج.',
          ],
          codeTitle: 'responsive.css',
          code: `.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

@media (max-width: 600px) {
  .grid {
    grid-template-columns: 1fr;
  }
}`,
          playground: {
            html: `<div class="grid">
  <div class="tile">HTML5</div>
  <div class="tile">CSS3</div>
  <div class="tile">JavaScript</div>
</div>`,
            css: `body { font-family: Tahoma, sans-serif; direction: rtl; background: #0f172a; color: #fff; padding: 20px; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 12px; }
.tile { background: #1e293b; border: 1px solid #6366f1; padding: 20px; border-radius: 12px; text-align: center; font-weight: bold; }`,
            js: '',
          },
        },
      ],
    },

    js: {
      id: 'js',
      title: 'مسار برمجة JavaScript',
      shortTitle: 'JavaScript',
      badgeClass: 'badge-js',
      hasVideo: true,
      videoSrc: 'assets/videos/js-lesson.mp4',
      videoTitle: 'فيديو الشرح بالذكاء الاصطناعي — أساسيات JavaScript',
      lessons: [
        {
          id: 'js-1',
          title: 'المتغيرات وأنواع البيانات',
          duration: '6 دقائق',
          summary: 'تُستخدم JavaScript لإضافة المنطق والتفاعل لصفحات الويب. نبدأ بتخزين البيانات في متغيرات باستخدام let و const.',
          points: [
            'استخدم const للقيم الثابتة التي لن تُعاد تعيينها، و let للقيم المتغيرة.',
            'أشهر أنواع البيانات: النصوص (String)، الأرقام (Number)، القيم المنطقية (Boolean)، والمصفوفات (Array).',
            'تُستخدم Template Literals (مثل `أهلاً ${name}`) لدمج المتغيرات داخل النصوص بسهولة.',
          ],
          codeTitle: 'variables.js',
          code: `const university = 'جامعة العريش';
let score = 95;
const isPassed = score >= 50;

console.log(\`الجامعة: \${university} | الدرجة: \${score} | ناجح: \${isPassed}\`);`,
          playground: {
            html: `<div class="card">
  <h3>مخرجات المتغيرات</h3>
  <p id="output"></p>
</div>`,
            css: `body { font-family: Tahoma, sans-serif; direction: rtl; background: #0f172a; color: #f8fafc; padding: 24px; }
.card { background: #1e293b; padding: 22px; border-radius: 14px; border: 1px solid #facc15; }
#output { color: #facc15; font-size: 1.1rem; font-weight: bold; margin-top: 10px; }`,
            js: `const university = 'كلية الحاسبات والمعلومات — جامعة العريش';
let score = 98;
document.getElementById('output').textContent = \`الجهة: \${university} | الدرجة: \${score}%\`;`,
          },
        },
        {
          id: 'js-2',
          title: 'الشروط (if / else) والدوال (Functions)',
          duration: '7 دقائق',
          summary: 'تسمح الشروط للبرنامج باتخاذ قرارات، بينما تساعد الدوال في تنظيم الكود وإعادة استخدامه في أكثر من مكان.',
          points: [
            'استخدم === للمقارنة الصارمة (القيمة والنوع معاً) بدلاً من ==.',
            'الدوال تستقبل مدخلات (Parameters) وتُرجع نتيجة باستخدام return.',
            'يمكن كتابة الدوال بالصيغة التقليدية function أو الدوال السهمية Arrow Functions (=>).',
          ],
          codeTitle: 'functions.js',
          code: `function evaluateGrade(score) {
  if (score >= 85) return 'ممتاز 🌟';
  if (score >= 75) return 'جيد جداً 👏';
  if (score >= 50) return 'ناجح ✅';
  return 'حاول مرة أخرى 💪';
}

console.log(evaluateGrade(90));`,
          playground: {
            html: `<div class="card">
  <h3>حاسبة التقدير الجامعي</h3>
  <input id="scoreInput" type="number" value="90" min="0" max="100">
  <button id="checkBtn">احسب التقدير</button>
  <p id="gradeResult"></p>
</div>`,
            css: `body { font-family: Tahoma, sans-serif; direction: rtl; background: #0f172a; color: #fff; padding: 24px; }
.card { background: #1e293b; padding: 22px; border-radius: 14px; display: flex; flex-direction: column; gap: 12px; max-width: 340px; margin: auto; }
input, button { padding: 10px; border-radius: 8px; border: none; }
input { background: #0f172a; color: #fff; border: 1px solid #334155; }
button { background: #6366f1; color: #fff; font-weight: bold; cursor: pointer; }
#gradeResult { color: #34d399; font-weight: bold; font-size: 1.1rem; }`,
            js: `function evaluateGrade(score) {
  if (score >= 85) return 'التقدير: ممتاز 🌟';
  if (score >= 75) return 'التقدير: جيد جداً 👏';
  if (score >= 50) return 'التقدير: ناجح ✅';
  return 'تحتاج لمراجعة بسيطة 💪';
}

document.getElementById('checkBtn').addEventListener('click', () => {
  const val = Number(document.getElementById('scoreInput').value);
  document.getElementById('gradeResult').textContent = evaluateGrade(val);
});`,
          },
        },
        {
          id: 'js-3',
          title: 'التحكم في الصفحة (DOM) والأحداث (Events)',
          duration: '8 دقائق',
          summary: 'من خلال DOM (Document Object Model) تستطيع JavaScript قراءة وتغيير أي عنصر أو لون أو نص في الصفحة عند تفاعل المستخدم.',
          points: [
            'استخدم document.querySelector() أو document.getElementById() للوصول لعناصر الصفحة.',
            'استخدم addEventListener("click", ...) للاستجابة لنقرات الأزرار بشكل منظم.',
            'استخدم textContent بدلاً من innerHTML عند عرض نصوص عادية لتجنب ثغرات XSS.',
          ],
          codeTitle: 'dom-events.js',
          code: `const btn = document.getElementById('counterBtn');
let count = 0;

btn.addEventListener('click', () => {
  count++;
  btn.textContent = \`عدد النقرات: \${count}\`;
});`,
          playground: {
            html: `<div class="center">
  <h2>عدّاد تفاعلي بـ DOM Events</h2>
  <button id="counterBtn">عدد النقرات: 0</button>
</div>`,
            css: `body { font-family: Tahoma, sans-serif; direction: rtl; background: #0f172a; color: #fff; display: grid; place-items: center; min-height: 85vh; }
.center { text-align: center; }
button { margin-top: 14px; padding: 14px 28px; font-size: 1.1rem; font-weight: bold; border: none; border-radius: 12px; background: #22d3ee; color: #0f172a; cursor: pointer; }`,
            js: `const btn = document.getElementById('counterBtn');
let count = 0;
btn.addEventListener('click', () => {
  count++;
  btn.textContent = \`عدد النقرات: \${count}\`;
});`,
          },
        },
        {
          id: 'js-4',
          title: 'حفظ البيانات (localStorage) وربط القواعد السحابية',
          duration: '7 دقائق',
          summary: 'يمكنك حفظ تفضيلات المستخدم محلياً عبر localStorage، أو مزامنة حسابه وبياناته سحابياً عبر Supabase تماماً كما تفعل هذه المنصة!',
          points: [
            'تُستخدم localStorage.setItem(key, value) لحفظ بيانات نصية تبقى حتى بعد إغلاق المتصفح.',
            'عند تخزين المصفوفات أو الكائنات نستخدم JSON.stringify() للحفظ و JSON.parse() للاسترجاع.',
            'للبيانات المشتركة بين الأجهزة وحسابات المستخدمين نستخدم قاعدة بيانات حقيقية مثل Supabase + RLS.',
          ],
          codeTitle: 'storage.js',
          code: `const user = { name: 'زياد', track: 'JavaScript' };
localStorage.setItem('student', JSON.stringify(user));

const saved = JSON.parse(localStorage.getItem('student'));
console.log('مرحباً', saved.name);`,
          playground: {
            html: `<div class="card">
  <h3>جرّب الحفظ المؤقت في الذاكرة</h3>
  <input id="noteInput" placeholder="اكتب ملاحظة قصيرة...">
  <button id="saveNoteBtn">حفظ الملاحظة</button>
  <p id="savedNote"></p>
</div>`,
            css: `body { font-family: Tahoma, sans-serif; direction: rtl; background: #0f172a; color: #fff; padding: 24px; }
.card { background: #1e293b; padding: 22px; border-radius: 14px; display: flex; flex-direction: column; gap: 10px; max-width: 360px; margin: auto; }
input { padding: 10px; border-radius: 8px; border: 1px solid #334155; background: #0f172a; color: #fff; }
button { padding: 10px; border: none; border-radius: 8px; background: #10b981; color: #fff; font-weight: bold; cursor: pointer; }
#savedNote { color: #38bdf8; }`,
            js: `const input = document.getElementById('noteInput');
const out = document.getElementById('savedNote');
document.getElementById('saveNoteBtn').addEventListener('click', () => {
  const txt = input.value.trim();
  out.textContent = txt ? \`تم حفظ ملاحظتك: "\${txt}" ✅\` : 'اكتب ملاحظة أولاً!';
});`,
          },
        },
      ],
    },
  },

  playgroundTemplates: {
    welcome: {
      title: 'بطاقة ترحيب تفاعلية',
      html: `<div class="card">
  <span class="tag">CodeArish Live</span>
  <h1>أهلاً بك في محرر الكود! 💻</h1>
  <p>عدّل الكود في تبويبات HTML و CSS و JS وشاهد التغيير فوراً.</p>
  <button id="magicBtn">اضغط لتغيير اللون</button>
</div>`,
      css: `body {
  font-family: Tahoma, sans-serif;
  direction: rtl;
  background: #0f172a;
  color: #f8fafc;
  display: grid;
  place-items: center;
  min-height: 92vh;
  margin: 0;
}
.card {
  background: #1e293b;
  padding: 28px;
  border-radius: 18px;
  text-align: center;
  max-width: 380px;
  border: 2px solid #6366f1;
  box-shadow: 0 12px 30px rgba(0,0,0,0.4);
}
.tag {
  background: rgba(34,211,238,0.16);
  color: #22d3ee;
  padding: 4px 12px;
  border-radius: 99px;
  font-size: 0.8rem;
  font-weight: bold;
}
button {
  margin-top: 14px;
  padding: 10px 22px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, #6366f1, #22d3ee);
  color: #fff;
  font-weight: bold;
  cursor: pointer;
}`,
      js: `const colors = ['#6366f1', '#22d3ee', '#10b981', '#f97316', '#f43f5e'];
let idx = 0;
document.getElementById('magicBtn').addEventListener('click', () => {
  idx = (idx + 1) % colors.length;
  document.querySelector('.card').style.borderColor = colors[idx];
});`,
    },
    counter: {
      title: 'عدّاد تفاعلي بـ JavaScript',
      html: `<div class="counter-box">
  <h2>العدّاد الذكي</h2>
  <div id="num">0</div>
  <div class="btns">
    <button id="inc">+ زيادة</button>
    <button id="dec">- نقصان</button>
    <button id="rst">تصفير</button>
  </div>
</div>`,
      css: `body { font-family: Tahoma, sans-serif; direction: rtl; background: #0b0f1a; color: #fff; display: grid; place-items: center; min-height: 90vh; margin: 0; }
.counter-box { background: #151e31; padding: 30px; border-radius: 18px; text-align: center; border: 1px solid #334155; }
#num { font-size: 3.5rem; font-weight: bold; color: #22d3ee; margin: 14px 0; }
.btns { display: flex; gap: 10px; justify-content: center; }
button { padding: 10px 18px; border: none; border-radius: 8px; background: #6366f1; color: #fff; font-weight: bold; cursor: pointer; }`,
      js: `let count = 0;
const numEl = document.getElementById('num');
document.getElementById('inc').onclick = () => { count++; numEl.textContent = count; };
document.getElementById('dec').onclick = () => { count--; numEl.textContent = count; };
document.getElementById('rst').onclick = () => { count = 0; numEl.textContent = count; };`,
    },
    card: {
      title: 'بطاقة طالب بـ CSS Flexbox',
      html: `<div class="student-card">
  <div class="avatar">ط</div>
  <div>
    <h3>طالب حاسبات ومعلومات</h3>
    <p>جامعة العريش — مطور ويب مبتدئ</p>
  </div>
</div>`,
      css: `body { font-family: Tahoma, sans-serif; direction: rtl; background: #0f172a; color: #f8fafc; display: grid; place-items: center; min-height: 90vh; margin: 0; }
.student-card { display: flex; align-items: center; gap: 16px; background: #1e293b; padding: 20px 26px; border-radius: 16px; border: 1px solid #38bdf8; }
.avatar { width: 56px; height: 56px; border-radius: 50%; background: linear-gradient(135deg, #6366f1, #22d3ee); display: grid; place-items: center; font-size: 1.5rem; font-weight: bold; }
h3 { margin: 0 0 4px; }
p { margin: 0; color: #94a3b8; font-size: 0.9rem; }`,
      js: '',
    },
  },

  quizzes: {
    html: [
      {
        q: 'ما هو الوسم الصحيح لأكبر وأهم عنوان رئيسي في صفحة HTML؟',
        options: ['<h6>', '<heading>', '<h1>', '<title>'],
        answer: 2,
        explanation: 'الوسم <h1> يمثل العنوان الرئيسي الأكبر والأكثر أهمية في الصفحة.',
      },
      {
        q: 'أي صفة (Attribute) تُستخدم في وسم <a> لتحديد عنوان الرابط؟',
        options: ['src', 'href', 'link', 'url'],
        answer: 1,
        explanation: 'الصفة href (Hypertext Reference) تحدد وجهة الرابط في وسم <a>.',
      },
      {
        q: 'ما أهمية الصفة alt داخل وسم الصورة <img>؟',
        options: [
          'تغيير لون الصورة',
          'تقديم وصف نصي بديل عند تعذر التحميل ولقارئات الشاشة',
          'تكبير حجم الصورة تلقائياً',
          'تحويل الصورة إلى رابط',
        ],
        answer: 1,
        explanation: 'الصفة alt ضرورية لإتاحة الوصول (Accessibility) وتظهر كبديل نصي إذا لم تتحمل الصورة.',
      },
      {
        q: 'أي وسم يُستخدم لإنشاء قائمة نقطية غير مرتبة؟',
        options: ['<ol>', '<list>', '<ul>', '<dl>'],
        answer: 2,
        explanation: 'الوسم <ul> اختصار لـ Unordered List ويُنشئ قائمة نقطية.',
      },
      {
        q: 'ما هو السطر الأول الذي يجب كتابته لتعريف مستند HTML5؟',
        options: ['<!DOCTYPE html>', '<html version="5">', '<meta html5>', '<head type="html5">'],
        answer: 0,
        explanation: 'التصريح <!DOCTYPE html> يُخبر المتصفح بتفسير الصفحة وفق معيار HTML5.',
      },
    ],
    css: [
      {
        q: 'أي خاصية في CSS تتحكم في المسافة الداخلية بين المحتوى والإطار (Border)؟',
        options: ['margin', 'padding', 'gap', 'spacing'],
        answer: 1,
        explanation: 'الخاصية padding تتحكم في الحشوة الداخلية للصندوق، بينما margin للهامش الخارجي.',
      },
      {
        q: 'كيف نستهدف عنصراً يحمل الكلاس card في ملف CSS؟',
        options: ['#card', '.card', '*card', 'card:'],
        answer: 1,
        explanation: 'النقطة (.) تستهدف الكلاس (Class)، بينما (#) تستهدف المعرّف (ID).',
      },
      {
        q: 'أي خاصية تُفعّل نظام التخطيط المرن Flexbox على العنصر الأب؟',
        options: ['position: flex', 'layout: flex', 'display: flex', 'align: flex'],
        answer: 2,
        explanation: 'الخاصية display: flex تحوّل الحاوية إلى Flex Container.',
      },
      {
        q: 'ما فائدة الخاصية box-sizing: border-box؟',
        options: [
          'إخفاء الإطارات تماماً',
          'احتساب الـ padding والـ border ضمن العرض والارتفاع المحددين للعنصر',
          'تحويل العنصر إلى دائرة',
          'إضافة ظل تلقائي',
        ],
        answer: 1,
        explanation: 'تجعل border-box حساب مقاسات العناصر دقيقاً ومتوقعاً دون زيادة غير مرغوبة.',
      },
      {
        q: 'أي قاعدة نستخدمها لتعديل التصميم على شاشات الموبايل؟',
        options: ['@screen', '@mobile', '@media', '@responsive'],
        answer: 2,
        explanation: 'تتيح @media (مثل @media (max-width: 768px)) تطبيق تنسيقات مخصصة حسب حجم الشاشة.',
      },
    ],
    js: [
      {
        q: 'أي كلمة مفتاحية نستخدمها لتعريف ثابت لا يتغير مرجعه في JavaScript الحديثة؟',
        options: ['var', 'const', 'static', 'fixed'],
        answer: 1,
        explanation: 'الكلمة const تُستخدم للقيم الثابتة وهي الخيار الافتراضي المفضّل في JavaScript الحديثة.',
      },
      {
        q: 'ما الفرق بين == و === في JavaScript؟',
        options: [
          'لا يوجد فرق',
          '=== تقارن القيمة والنوع معاً بدون تحويل ضمني',
          '== أسرع دائماً',
          '=== تُستخدم للنصوص فقط',
        ],
        answer: 1,
        explanation: 'عامل المقارنة الصارمة === يتحقق من تساوي القيمة ونوع البيانات معاً.',
      },
      {
        q: 'أي دالة نستخدمها للاستماع لنقرة زر (Click Event) في الـ DOM؟',
        options: ['onClickListen()', 'addEventListener("click", fn)', 'attachClick(fn)', 'watchEvent("click")'],
        answer: 1,
        explanation: 'تُعد addEventListener الطريقة القياسية والمرنة لربط الأحداث بعناصر الصفحة.',
      },
      {
        q: 'ماذا يُرجع التعبير typeof "CodeArish" في JavaScript؟',
        options: ['"text"', '"char"', '"string"', '"word"'],
        answer: 2,
        explanation: 'نوع البيانات النصية في JavaScript هو "string".',
      },
      {
        q: 'كيف نحفظ كائناً (Object) داخل localStorage بشكل صحيح؟',
        options: [
          'نمرره مباشرة دون تحويل',
          'نحوله لنص باستخدام JSON.stringify() أولاً',
          'نحوله لرقم باستخدام Number()',
          'لا يمكن حفظ الكائنات نهائياً',
        ],
        answer: 1,
        explanation: 'يخزن localStorage نصوصاً فقط، لذا نستخدم JSON.stringify() عند الحفظ و JSON.parse() عند الاسترجاع.',
      },
    ],
  },
};
