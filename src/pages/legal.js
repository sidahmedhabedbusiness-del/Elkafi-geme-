// src/pages/legal.js — Privacy Policy, Terms of Use & Disclaimer (Arabic)
import { renderLayout } from '../layout.js';

export function renderLegalPage(initialTab = 'privacy') {
  const tab = ['privacy', 'terms', 'disclaimer'].includes(initialTab) ? initialTab : 'privacy';
  const titles = {
    privacy: 'سياسة الخصوصية',
    terms: 'شروط الاستخدام',
    disclaimer: 'إخلاء المسؤولية'
  };

  const bodyHtml = `
    <div style="max-width:860px;margin:0 auto;">
      <div class="card" style="margin-bottom:14px;">
        <h1 style="font-size:clamp(20px,4.5vw,26px);font-weight:900;margin-bottom:4px;">السياسات والشروط القانونية</h1>
        <p style="font-size:13px;color:var(--muted);">آخر تحديث: ديسمبر 2026 — منصة الكافي للألعاب (Elkafi Games)</p>
      </div>

      <div class="tabs" role="tablist">
        <a class="tab-btn ${tab === 'privacy' ? 'active' : ''}" href="/privacy">سياسة الخصوصية</a>
        <a class="tab-btn ${tab === 'terms' ? 'active' : ''}" href="/terms">شروط الاستخدام</a>
        <a class="tab-btn ${tab === 'disclaimer' ? 'active' : ''}" href="/disclaimer">إخلاء المسؤولية</a>
      </div>

      ${tab === 'privacy' ? `
      <article class="card" style="line-height:1.85;font-size:14.5px;">
        <h2 style="font-size:19px;font-weight:900;margin-bottom:10px;color:var(--accent);">سياسة الخصوصية</h2>
        <p style="margin-bottom:12px;">نحترم خصوصيتك في <strong>الكافي للألعاب</strong> ونلتزم بحماية بياناتك الشخصية عند استخدام موقعنا (<code>games.elkafi.app</code>)، أو تطبيق أندرويد، أو تطبيق تلجرام المصغر (Mini App).</p>

        <h3 style="font-size:15.5px;font-weight:800;margin:14px 0 6px;">1. البيانات التي نجمعها</h3>
        <ul style="padding-right:20px;color:var(--muted);margin-bottom:10px;">
          <li>بيانات الحساب الأساسية: الاسم المعروض، البريد الإلكتروني، وكلمة المرور (تُحفظ مشفّرة بشكل أحادي الاتجاه ولا يمكن لأحد الاطلاع عليها).</li>
          <li>عند تسجيل الدخول بحساب <strong>Google</strong>: نتحقق من هويتك عبر رمز Google الرسمي ونحصل فقط على الاسم والبريد الإلكتروني المؤكد.</li>
          <li>عند الدخول عبر <strong>تلجرام (Telegram Mini App)</strong>: نتحقق من توقيع <code>initData</code> ونحفظ معرّف تلجرام واسم المستخدم لربط حسابك وإرسال إشعارات البطولات.</li>
          <li>بيانات اللعب والتقدم: النقاط (XP)، الكوينز، نتائج البطولات، الحفظ السحابي للألعاب، والإنجازات.</li>
          <li>بيانات تقنية للحماية من الغش: عنوان IP (مؤقتاً لتحديد معدل الطلبات ومنع الاحتيال في الإحالات).</li>
        </ul>

        <h3 style="font-size:15.5px;font-weight:800;margin:14px 0 6px;">2. كيف نستخدم البيانات</h3>
        <p style="color:var(--muted);margin-bottom:10px;">نستخدم بياناتك لتشغيل الحسابات، حفظ تقدمك في الألعاب، إدارة البطولات ولوحات الصدارة، مراجعة طلبات استبدال الجوائز، إرسال الإشعارات، وتحسين أداء المنصة.</p>

        <h3 style="font-size:15.5px;font-weight:800;margin:14px 0 6px;">3. ملفات تعريف الارتباط والتخزين المحلي</h3>
        <p style="color:var(--muted);margin-bottom:10px;">نستخدم كوكيز جلسة آمنة (<code>HttpOnly / Secure</code>) لإبقائك مسجل الدخول، وتخزيناً محلياً (<code>localStorage</code>) لحفظ تفضيل المظهر، رمز الإحالة، والألعاب المحمّلة للعمل بدون إنترنت.</p>

        <h3 style="font-size:15.5px;font-weight:800;margin:14px 0 6px;">4. الإعلانات والأطراف الثالثة</h3>
        <p style="color:var(--muted);margin-bottom:10px;">تعرض المنصة إعلانات من شبكات إعلانية خارجية مثل <strong>A-ADS</strong> وإعلانات رعاة محليين. نحن لا نبيع بياناتك الشخصية لأي طرف ثالث.</p>

        <h3 style="font-size:15.5px;font-weight:800;margin:14px 0 6px;">5. حذف البيانات والتواصل</h3>
        <p style="color:var(--muted);">يمكنك في أي وقت تعديل اسمك أو طلب حذف حسابك وبياناتك عبر التواصل مع الإدارة من خلال بوت تلجرام الرسمي <strong>@elkafi_game</strong> أو صفحة الحساب.</p>
      </article>` : ''}

      ${tab === 'terms' ? `
      <article class="card" style="line-height:1.85;font-size:14.5px;">
        <h2 style="font-size:19px;font-weight:900;margin-bottom:10px;color:var(--accent);">شروط الاستخدام</h2>
        <p style="margin-bottom:12px;">باستخدامك لمنصة <strong>الكافي للألعاب</strong> فإنك توافق على الالتزام بهذه الشروط:</p>

        <h3 style="font-size:15.5px;font-weight:800;margin:14px 0 6px;">1. الاستخدام المقبول والحسابات</h3>
        <ul style="padding-right:20px;color:var(--muted);margin-bottom:10px;">
          <li>أنت مسؤول عن الحفاظ على سرية بيانات الدخول الخاصة بحسابك.</li>
          <li>يُحظر إنشاء حسابات وهمية أو متعددة بغرض استغلال نظام الدعوات (الإحالات) أو البطولات.</li>
          <li>يُحظر استخدام لغة مسيئة أو محتوى مخالف في الدردشة أو التقييمات أو أسماء المستخدمين.</li>
        </ul>

        <h3 style="font-size:15.5px;font-weight:800;margin:14px 0 6px;">2. اللعب النظيف والبطولات</h3>
        <p style="color:var(--muted);margin-bottom:10px;">يُمنع منعاً باتاً استخدام برامج الغش أو التلاعب بالنتائج (Score Manipulation) أو ثغرات الألعاب. تحتفظ الإدارة بحق استبعاد أي نتيجة مشبوهة أو إيقاف الحساب المخالف.</p>

        <h3 style="font-size:15.5px;font-weight:800;margin:14px 0 6px;">3. الكوينز ومتجر الجوائز</h3>
        <p style="color:var(--muted);margin-bottom:10px;">الكوينز داخل المنصة هي نقاط ولاء رقمية وليست عملة نقدية أو أداة مالية. تخضع طلبات الاستبدال (مثل الرصيد أو الجوائز) للمراجعة اليدوية للتأكد من عدم وجود غش أو احتيال، ويُعاد الرصيد تلقائياً إلى محفظتك في حال رفض الطلب.</p>

        <h3 style="font-size:15.5px;font-weight:800;margin:14px 0 6px;">4. المطورون والمحتوى المرفوع</h3>
        <p style="color:var(--muted);margin-bottom:10px;">يجب أن تكون الألعاب التي يرفعها المطورون أصلية أو مرخصة، وخالية من الأكواد الضارة أو المحتوى غير اللائق. تخضع كل لعبة للمراجعة قبل نشرها للجمهور.</p>

        <h3 style="font-size:15.5px;font-weight:800;margin:14px 0 6px;">5. التعديلات وإيقاف الخدمة</h3>
        <p style="color:var(--muted);">نحتفظ بحق تحديث هذه الشروط أو تعديل ميزات المنصة أو إيقاف أي حساب يخالف القواعد في أي وقت.</p>
      </article>` : ''}

      ${tab === 'disclaimer' ? `
      <article class="card" style="line-height:1.85;font-size:14.5px;">
        <h2 style="font-size:19px;font-weight:900;margin-bottom:10px;color:var(--accent);">إخلاء المسؤولية</h2>

        <h3 style="font-size:15.5px;font-weight:800;margin:14px 0 6px;">1. توفر الخدمة "كما هي"</h3>
        <p style="color:var(--muted);margin-bottom:10px;">تُقدَّم منصة <strong>الكافي للألعاب</strong> وتطبيق أندرويد والبطولات "كما هي" دون أي ضمانات صريحة أو ضمنية بعدم انقطاع الخدمة أو خلوها الكامل من الأخطاء التقنية.</p>

        <h3 style="font-size:15.5px;font-weight:800;margin:14px 0 6px;">2. ألعاب المطورين والروابط الخارجية</h3>
        <p style="color:var(--muted);margin-bottom:10px;">تُشغَّل الألعاب في نطاق معزول للحماية، ومع ذلك فإن محتوى الألعاب المرفوعة من طرف مطورين مستقلين أو أي روابط لمواقع خارجية يقع على مسؤولية أصحابها.</p>

        <h3 style="font-size:15.5px;font-weight:800;margin:14px 0 6px;">3. الإعلانات والرعايات</h3>
        <p style="color:var(--muted);margin-bottom:10px;">الإعلانات المعروضة عبر شبكات خارجية (مثل A-ADS) أو المعلنين المحليين لا تمثل بالضرورة تأييداً أو ضماناً من المنصة للمنتجات أو الخدمات المعلَن عنها.</p>

        <h3 style="font-size:15.5px;font-weight:800;margin:14px 0 6px;">4. الأرباح والجوائز</h3>
        <p style="color:var(--muted);">الأرقام التقديرية لأرباح المطورين أو قيم الجوائز هي تقديرات تشغيلية قد تتغير حسب عائدات الإعلانات الفعلية وتوفر الميزانية، ولا تُعد وعداً بدخل ثابت.</p>
      </article>` : ''}
    </div>
  `;

  return renderLayout({
    title: titles[tab],
    active: '',
    bodyHtml,
    ogTitle: `${titles[tab]} — الكافي للألعاب`,
    ogDescription: `${titles[tab]} لمنصة الكافي للألعاب.`
  });
}
