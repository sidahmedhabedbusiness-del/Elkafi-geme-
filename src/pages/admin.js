// src/pages/admin.js — El-Kafi Games Admin Dashboard Pro (v13)
import { renderLayout } from '../layout.js';

export function renderAdminPage() {
  const body = `
    <style>
      .adm-head { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; margin-bottom:12px; }
      .adm-head-actions { display:flex; flex-wrap:wrap; align-items:center; gap:6px; }
      .adm-tabs-wrap { display:flex; flex-wrap:nowrap; overflow-x:auto; gap:6px; padding:6px 4px 10px; margin-bottom:12px; border-bottom:1px solid var(--border); scrollbar-width:thin; }
      .adm-tabs-wrap .tab-btn { flex:0 0 auto; white-space:nowrap; display:inline-flex; align-items:center; gap:5px; }
      .adm-badge { display:inline-flex; align-items:center; justify-content:center; min-width:18px; height:18px; padding:0 5px; border-radius:99px; font-size:10.5px; font-weight:800; background:var(--danger); color:#fff; line-height:1; }
      .adm-badge.zero { display:none; }
      .adm-bar { display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-bottom:12px; padding:10px 12px; background:var(--surface); border:1px solid var(--border); border-radius:12px; }
      .adm-bar .input, .adm-bar .select { width:auto; min-width:130px; flex:0 1 auto; }
      .adm-bar .grow { flex:1 1 180px; }
      .adm-table-wrap { overflow-x:auto; border:1px solid var(--border); border-radius:12px; background:var(--surface); }
      .adm-table { width:100%; border-collapse:collapse; font-size:12.5px; min-width:560px; }
      .adm-table th, .adm-table td { padding:9px 10px; border-bottom:1px solid var(--border); text-align:right; vertical-align:middle; }
      .adm-table th { background:var(--surface-2); font-weight:800; color:var(--muted); font-size:11.5px; white-space:nowrap; }
      .adm-table tr:last-child td { border-bottom:0; }
      .adm-table tr:hover td { background:rgba(212,168,83,0.04); }
      .adm-mini-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(145px,1fr)); gap:8px; margin-bottom:12px; }
      .adm-mini { background:var(--surface-2); border:1px solid var(--border); border-radius:12px; padding:10px 12px; }
      .adm-mini-val { font-size:18px; font-weight:900; color:var(--text); }
      .adm-mini-lbl { font-size:11.5px; color:var(--muted); }
      .adm-modal .modal-box { max-width:720px; width:96%; max-height:90vh; overflow-y:auto; }
      .adm-sep { border-top:1px solid var(--border); margin:12px 0; padding-top:12px; }
      .adm-subhead { font-size:14px; font-weight:900; margin-bottom:8px; }
      .adm-note { padding:8px 10px; border-radius:9px; background:var(--surface-2); font-size:12px; display:flex; justify-content:space-between; align-items:center; gap:8px; }
      .adm-muted { font-size:12px; color:var(--muted); }
      .adm-bulk { display:none; align-items:center; gap:8px; flex-wrap:wrap; padding:8px 12px; margin-bottom:10px; border-radius:10px; background:var(--surface-2); border:1px solid var(--accent); font-size:12.5px; }
      .adm-bulk.show { display:flex; }
    </style>

    <div id="adminApp">
      <div class="adm-head">
        <div>
          <h1 style="font-size:21px;font-weight:900;">لوحة الإدارة Pro v13</h1>
          <div class="adm-muted">تحكم شامل، تحليلات متقدمة، مكافحة غش، إشراف، أكواد، وصحة النظام.</div>
        </div>
        <div class="adm-head-actions">
          <select class="select" id="admAutoRefresh" style="width:auto;padding:6px 10px;font-size:12px;">
            <option value="0">تحديث تلقائي: متوقف</option>
            <option value="30">كل 30 ثانية</option>
            <option value="60">كل 60 ثانية</option>
          </select>
          <button class="btn btn-soft btn-sm" type="button" id="admRefreshBtn">🔄 تحديث</button>
          <a class="btn btn-soft btn-sm" href="/api/admin/backup" target="_blank" rel="noopener">نسخة احتياطية JSON</a>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi"><div class="kpi-val" id="aKpiGames">0</div><div class="kpi-lbl">الألعاب (<span id="aKpiLive">0</span> منشورة)</div></div>
        <div class="kpi"><div class="kpi-val" id="aKpiPending">0</div><div class="kpi-lbl">مراجعات / بلاغات (<span id="aKpiReports">0</span>)</div></div>
        <div class="kpi"><div class="kpi-val" id="aKpiUsers">0</div><div class="kpi-lbl">المستخدمون</div></div>
        <div class="kpi"><div class="kpi-val" id="aKpiRev">$0.00</div><div class="kpi-lbl">إجمالي الإيرادات</div></div>
      </div>

      <div class="card" id="adminChartCard" style="margin-bottom:14px;display:none;">
        <div class="row" style="justify-content:space-between;margin-bottom:6px;">
          <strong style="font-size:14px;">📊 نشاط المنصة (آخر 14 يوماً)</strong>
          <span class="badge badge-danger" id="openErrBadge" style="display:none;cursor:pointer;">0 أخطاء</span>
        </div>
        <svg id="adminChartSvg" viewBox="0 0 100 105" preserveAspectRatio="none" style="width:100%;height:110px;"></svg>
      </div>

      <div class="adm-tabs-wrap" id="adminTabs">
        <button class="tab-btn active" type="button" data-tab="reviews">المراجعة <span class="adm-badge zero" id="bdg-reviews">0</span></button>
        <button class="tab-btn" type="button" data-tab="analytics">التحليلات</button>
        <button class="tab-btn" type="button" data-tab="games">الألعاب</button>
        <button class="tab-btn" type="button" data-tab="users">المستخدمون</button>
        <button class="tab-btn" type="button" data-tab="reports">البلاغات <span class="adm-badge zero" id="bdg-reports">0</span></button>
        <button class="tab-btn" type="button" data-tab="errors">الأخطاء <span class="adm-badge zero" id="bdg-errors">0</span></button>
        <button class="tab-btn" type="button" data-tab="scores">مكافحة الغش</button>
        <button class="tab-btn" type="button" data-tab="moderation">الحماية والإشراف</button>
        <button class="tab-btn" type="button" data-tab="chat">الدردشة</button>
        <button class="tab-btn" type="button" data-tab="challenges">التحديات</button>
        <button class="tab-btn" type="button" data-tab="tournaments">البطولات</button>
        <button class="tab-btn" type="button" data-tab="promos">أكواد وإعلانات</button>
        <button class="tab-btn" type="button" data-tab="devreqs">طلبات المطورين <span class="adm-badge zero" id="bdg-devreqs">0</span></button>
        <button class="tab-btn" type="button" data-tab="ads">الإعلانات</button>
        <button class="tab-btn" type="button" data-tab="payouts">المدفوعات <span class="adm-badge zero" id="bdg-payouts">0</span></button>
        <button class="tab-btn" type="button" data-tab="economy">الاقتصاد والرعاة</button>
        <button class="tab-btn" type="button" data-tab="system">صحة النظام</button>
        <button class="tab-btn" type="button" data-tab="settings">الإعدادات</button>
      </div>

      <!-- REVIEWS -->
      <section class="tab-panel active" id="tab-reviews">
        <div class="card" style="margin-bottom:12px;">
          <div style="font-size:12px;font-weight:800;color:var(--muted);margin-bottom:6px;">قوالب الرد السريع:</div>
          <div class="row" id="tplChips">
            <button class="btn btn-soft btn-xs" type="button" data-tpl="الوصف قصير جداً، أضف طريقة اللعب والمميزات.">نقص وصف</button>
            <button class="btn btn-soft btn-xs" type="button" data-tpl="صورة الغلاف غير واضحة أو غير مناسبة.">غلاف غير واضح</button>
            <button class="btn btn-soft btn-xs" type="button" data-tpl="اللعبة تظهر شاشة سوداء أو لا تعمل عند التشغيل.">عطل شاشة</button>
            <button class="btn btn-soft btn-xs" type="button" data-tpl="عناصر التحكم على الهاتف غير واضحة أو لا تستجيب.">تحكم غير واضح</button>
          </div>
          <input class="input" id="quickNote" placeholder="ملاحظة المراجعة (تصل كإشعار للمطور)..." style="margin-top:8px;" />
        </div>
        <div id="reviewsList" style="display:flex;flex-direction:column;gap:12px;"><div class="empty">جاري التحميل...</div></div>
      </section>

      <!-- ANALYTICS -->
      <section class="tab-panel" id="tab-analytics">
        <div class="adm-bar">
          <strong style="font-size:13.5px;">📈 تحليلات المنصة</strong>
          <select class="select" id="anDays">
            <option value="7">آخر 7 أيام</option>
            <option value="14">آخر 14 يوماً</option>
            <option value="30" selected>آخر 30 يوماً</option>
            <option value="90">آخر 90 يوماً</option>
          </select>
          <button class="btn btn-cyan btn-xs" type="button" id="anReloadBtn">تحديث</button>
        </div>
        <div class="adm-mini-grid" id="anKpis"></div>
        <div class="card" style="margin-bottom:12px;">
          <strong style="font-size:13.5px;display:block;margin-bottom:8px;">نشاط الجلسات اليومي</strong>
          <svg id="anChartSvg" viewBox="0 0 100 105" preserveAspectRatio="none" style="width:100%;height:150px;"></svg>
        </div>
        <div class="grid-2" style="margin-bottom:12px;">
          <div class="card">
            <div class="adm-subhead">🔥 أفضل 10 ألعاب</div>
            <div class="adm-table-wrap"><table class="adm-table"><thead><tr><th>اللعبة</th><th>الجلسات</th><th>المطور</th></tr></thead><tbody id="anTopGames"></tbody></table></div>
          </div>
          <div class="card">
            <div class="adm-subhead">🗂 توزيع التصنيفات</div>
            <div class="adm-table-wrap"><table class="adm-table"><thead><tr><th>التصنيف</th><th>الألعاب</th><th>الجلسات</th></tr></thead><tbody id="anCategories"></tbody></table></div>
          </div>
        </div>
        <div class="card" id="anCompressionCard">
          <div class="adm-subhead">🗜 ضغط أصول R2</div>
          <div id="anCompressionBody" class="adm-muted">جاري التحميل...</div>
        </div>
      </section>

      <!-- GAMES -->
      <section class="tab-panel" id="tab-games">
        <div class="adm-bar">
          <input class="input grow" id="gameSearchInput" placeholder="ابحث بعنوان اللعبة أو المطور..." />
          <select class="select" id="gameStatusFilter">
            <option value="">كل الحالات</option>
            <option value="live">live (منشورة)</option>
            <option value="suspended">suspended (موقوفة)</option>
            <option value="pending">pending (معلّقة)</option>
          </select>
          <button class="btn btn-soft btn-sm" type="button" id="gameExportCsv">تصدير CSV</button>
        </div>
        <div class="adm-bulk" id="gamesBulkBar">
          <strong id="gamesBulkCount">0 محدد</strong>
          <button class="btn btn-ok btn-xs" type="button" data-gbulk="live">تفعيل</button>
          <button class="btn btn-danger btn-xs" type="button" data-gbulk="suspended">إيقاف</button>
          <button class="btn btn-soft btn-xs" type="button" id="gamesBulkClear">إلغاء التحديد</button>
        </div>
        <div id="allGamesList" style="display:flex;flex-direction:column;gap:10px;"><div class="empty">اضغط التبويب للتحميل...</div></div>
      </section>

      <!-- USERS -->
      <section class="tab-panel" id="tab-users">
        <form id="userSearchForm" class="adm-bar">
          <input class="input grow" id="userSearchInput" placeholder="ابحث بالاسم أو البريد..." />
          <select class="select" id="userRoleFilter">
            <option value="">كل الأدوار</option>
            <option value="player">player</option>
            <option value="dev">dev</option>
            <option value="admin">admin</option>
          </select>
          <select class="select" id="userSuspFilter">
            <option value="">كل الحالات</option>
            <option value="0">نشط</option>
            <option value="1">محظور</option>
          </select>
          <select class="select" id="userSortFilter">
            <option value="newest">الأحدث</option>
            <option value="xp">الأعلى XP</option>
            <option value="coins">الأعلى كوينز</option>
          </select>
          <button class="btn btn-primary btn-sm" type="submit">بحث</button>
          <button class="btn btn-soft btn-sm" type="button" id="userExportCsv">CSV</button>
        </form>
        <div class="adm-bulk" id="usersBulkBar">
          <strong id="usersBulkCount">0 محدد</strong>
          <button class="btn btn-danger btn-xs" type="button" data-ubulk="suspend">حظر</button>
          <button class="btn btn-ok btn-xs" type="button" data-ubulk="unsuspend">فك الحظر</button>
          <button class="btn btn-soft btn-xs" type="button" data-ubulk="role_dev">ترقية مطور</button>
          <button class="btn btn-soft btn-xs" type="button" data-ubulk="role_player">إرجاع لاعب</button>
          <button class="btn btn-soft btn-xs" type="button" id="usersBulkClear">إلغاء</button>
        </div>
        <div id="usersList" style="display:flex;flex-direction:column;gap:9px;"><div class="empty">اضغط التبويب للتحميل...</div></div>
      </section>

      <!-- REPORTS -->
      <section class="tab-panel" id="tab-reports">
        <div id="reportsList" style="display:flex;flex-direction:column;gap:10px;"><div class="empty">جاري التحميل...</div></div>
      </section>

      <!-- ERRORS -->
      <section class="tab-panel" id="tab-errors">
        <div class="adm-bar">
          <select class="select" id="errResolvedFilter">
            <option value="0">غير محلولة</option>
            <option value="1">محلولة</option>
            <option value="">الكل</option>
          </select>
          <input class="input grow" id="errSearchInput" placeholder="بحث في نص الخطأ أو اللعبة..." />
          <button class="btn btn-primary btn-sm" type="button" id="errSearchBtn">بحث</button>
          <button class="btn btn-ok btn-sm" type="button" id="errResolveAllBtn">حل جميع الأخطاء</button>
        </div>
        <div id="errorsList" style="display:flex;flex-direction:column;gap:9px;"><div class="empty">جاري التحميل...</div></div>
      </section>

      <!-- SCORES / ANTI-CHEAT -->
      <section class="tab-panel" id="tab-scores">
        <div class="adm-bar">
          <input class="input grow" id="scoreGameFilter" placeholder="معرّف اللعبة (game_id) اختياري..." />
          <select class="select" id="scoreFlagFilter">
            <option value="">كل النتائج</option>
            <option value="0">غير موثقة / مشبوهة</option>
            <option value="1">موثقة</option>
          </select>
          <button class="btn btn-primary btn-sm" type="button" id="scoreSearchBtn">تصفية</button>
        </div>
        <div class="adm-table-wrap">
          <table class="adm-table">
            <thead><tr><th>اللعبة</th><th>اللاعب</th><th>النتيجة</th><th>الحالة</th><th>إجراء</th></tr></thead>
            <tbody id="scoresBody"><tr><td colspan="5" class="empty">جاري التحميل...</td></tr></tbody>
          </table>
        </div>
      </section>

      <!-- MODERATION -->
      <section class="tab-panel" id="tab-moderation">
        <div class="grid-2">
          <div class="card">
            <div class="adm-subhead">🛡 الكلمات المحظورة</div>
            <form id="bwForm" class="row" style="margin-bottom:10px;">
              <input class="input" id="bwWord" required placeholder="أضف كلمة محظورة..." style="flex:1;" />
              <button class="btn btn-primary btn-sm" type="submit">إضافة</button>
            </form>
            <div id="bwList" style="display:flex;flex-wrap:wrap;gap:6px;"><div class="empty">لا توجد كلمات</div></div>
          </div>
          <div class="card">
            <div class="adm-subhead">⭐ إشراف تقييمات الألعاب</div>
            <div id="ratingsList" style="display:flex;flex-direction:column;gap:8px;max-height:420px;overflow-y:auto;"><div class="empty">جاري التحميل...</div></div>
          </div>
        </div>
      </section>

      <!-- CHAT -->
      <section class="tab-panel" id="tab-chat">
        <div class="adm-bar">
          <input class="input" id="chatRoomFilter" placeholder="الغرفة (مثال: global)" />
          <input class="input grow" id="chatSearchInput" placeholder="بحث في الرسائل..." />
          <button class="btn btn-primary btn-sm" type="button" id="chatFilterBtn">تصفية</button>
          <button class="btn btn-danger btn-sm" type="button" id="chatClearRoomBtn">مسح الغرفة</button>
        </div>
        <div id="admChatList" style="display:flex;flex-direction:column;gap:8px;"><div class="empty">جاري التحميل...</div></div>
      </section>

      <!-- CHALLENGES -->
      <section class="tab-panel" id="tab-challenges">
        <div class="card" style="margin-bottom:12px;">
          <h2 style="font-size:15.5px;font-weight:900;margin-bottom:10px;">إضافة تحدٍّ أسبوعي جديد</h2>
          <form id="chForm">
            <div class="grid-2">
              <div class="field"><label>عنوان التحدي</label><input class="input" id="chTitle" required placeholder="مثال: العب 5 جلسات" /></div>
              <div class="field">
                <label>النوع</label>
                <select class="select" id="chType">
                  <option value="play_sessions">جلسات لعب</option>
                  <option value="submit_scores">تسجيل نتائج في الصدارة</option>
                  <option value="rate_games">تقييم ألعاب</option>
                  <option value="favorites">إضافة للمفضلة</option>
                  <option value="chat_messages">رسائل دردشة</option>
                </select>
              </div>
            </div>
            <div class="field"><label>الوصف</label><input class="input" id="chDesc" placeholder="اشرح للاعب المطلوب..." /></div>
            <div class="grid-3">
              <div class="field"><label>الهدف</label><input class="input" id="chTarget" type="number" min="1" value="3" /></div>
              <div class="field"><label>مكافأة XP</label><input class="input" id="chXp" type="number" min="5" value="50" /></div>
              <div class="field"><label>المدة (أيام)</label><input class="input" id="chDays" type="number" min="1" max="90" value="7" /></div>
            </div>
            <button class="btn btn-primary btn-sm" type="submit">نشر التحدي</button>
          </form>
        </div>
        <div id="challengesList" style="display:flex;flex-direction:column;gap:9px;"><div class="empty">جاري التحميل...</div></div>
      </section>

      <!-- TOURNAMENTS -->
      <section class="tab-panel" id="tab-tournaments">
        <div class="card" style="margin-bottom:12px;">
          <h2 style="font-size:15.5px;font-weight:900;margin-bottom:10px;">🏆 إنشاء بطولة جديدة</h2>
          <form id="trnForm">
            <div class="grid-2">
              <div class="field"><label>عنوان البطولة</label><input class="input" id="trnTitle" required placeholder="مثال: بطولة الأسبوع" /></div>
              <div class="field"><label>اللعبة</label><select class="select" id="trnGame" required></select></div>
            </div>
            <div class="grid-3">
              <div class="field"><label>الجائزة (وصف)</label><input class="input" id="trnPrize" placeholder="وسام بطل الأسبوع" /></div>
              <div class="field"><label>مكافأة XP للأول</label><input class="input" id="trnXp" type="number" min="10" value="150" /></div>
              <div class="field"><label>المدة (أيام)</label><input class="input" id="trnDays" type="number" min="1" max="60" value="7" /></div>
            </div>
            <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;margin-bottom:10px;cursor:pointer;color:var(--muted);">
              <input type="checkbox" id="trnAnnounceTg" checked />
              إرسال إعلان البطولة تلقائياً عبر بوت تلجرام
            </label>
            <button class="btn btn-primary btn-sm" type="submit">إطلاق البطولة</button>
          </form>
        </div>
        <div id="admTrnList" style="display:flex;flex-direction:column;gap:9px;"><div class="empty">لا توجد بطولات بعد</div></div>
      </section>

      <!-- PROMOS & ANNOUNCEMENTS -->
      <section class="tab-panel" id="tab-promos">
        <div class="grid-2">
          <div class="card">
            <div class="adm-subhead">🎁 أكواد الهدايا (Promo Codes)</div>
            <form id="promoForm" style="margin-bottom:10px;">
              <div class="grid-2">
                <div class="field"><label>الكود</label><input class="input" id="prCode" dir="ltr" required placeholder="WELCOME50" /></div>
                <div class="field"><label>كوينز</label><input class="input" id="prCoins" type="number" min="0" value="50" /></div>
              </div>
              <div class="grid-2">
                <div class="field"><label>XP</label><input class="input" id="prXp" type="number" min="0" value="0" /></div>
                <div class="field"><label>أقصى استخدامات</label><input class="input" id="prMax" type="number" min="1" value="100" /></div>
              </div>
              <button class="btn btn-primary btn-sm" type="submit">إنشاء كود</button>
            </form>
            <div id="promosList" style="display:flex;flex-direction:column;gap:8px;"></div>
          </div>
          <div class="card">
            <div class="adm-subhead">📣 الإعلانات المجدولة (Announcements)</div>
            <form id="annForm" style="margin-bottom:10px;">
              <div class="field"><label>العنوان</label><input class="input" id="annTitle" required /></div>
              <div class="field"><label>النص</label><textarea class="textarea" id="annBody" rows="2"></textarea></div>
              <div class="grid-2">
                <div class="field"><label>النوع</label><select class="select" id="annKind"><option value="info">info</option><option value="warn">warn</option><option value="promo">promo</option></select></div>
                <div class="field"><label>رابط (اختياري)</label><input class="input" id="annLink" dir="ltr" placeholder="/home" /></div>
              </div>
              <button class="btn btn-cyan btn-sm" type="submit">إضافة إعلان</button>
            </form>
            <div id="annsList" style="display:flex;flex-direction:column;gap:8px;"></div>
          </div>
        </div>
      </section>

      <!-- DEV REQS -->
      <section class="tab-panel" id="tab-devreqs">
        <div id="devReqsList" style="display:flex;flex-direction:column;gap:10px;"><div class="empty">جاري التحميل...</div></div>
      </section>

      <!-- ADS -->
      <section class="tab-panel" id="tab-ads">
        <div class="grid-2" style="margin-bottom:14px;">
          <div class="card">
            <h2 style="font-size:15.5px;font-weight:900;margin-bottom:10px;">إضافة إعلان جديد</h2>
            <form id="adForm">
              <div class="grid-2">
                <div class="field">
                  <label>نوع الإعلان</label>
                  <select class="select" id="adType">
                    <option value="image">إعلان مخصص (صورة + رابط)</option>
                    <option value="adsense">Google AdSense / HTML</option>
                  </select>
                </div>
                <div class="field">
                  <label>مكان الظهور</label>
                  <select class="select" id="adPlacement">
                    <option value="banner_home" selected>بانر الرئيسية</option>
                    <option value="banner_play">بانر أسفل اللعبة</option>
                    <option value="all">كل الأماكن</option>
                    <option value="interstitial">فاصل إعلاني</option>
                    <option value="rewarded">إعلان بمكافأة</option>
                  </select>
                </div>
              </div>
              <div class="field"><label>عنوان الإعلان</label><input class="input" id="adTitle" required /></div>
              <div id="adImageFields">
                <div class="field"><label>الوصف</label><textarea class="textarea" id="adDesc"></textarea></div>
                <div class="grid-2">
                  <div class="field"><label>نص الزر</label><input class="input" id="adCtaText" value="زيارة الرابط" /></div>
                  <div class="field"><label>الرابط (URL)</label><input class="input" id="adCtaUrl" type="url" placeholder="https://elkafi.app" /></div>
                </div>
                <div class="field">
                  <label>صورة الإعلان (يدعم GIF المتحرك / PNG / JPG / WebP)</label>
                  <input class="input" id="adImgFile" type="file" accept="image/gif,image/png,image/jpeg,image/webp,image/*" />
                  <div style="font-size:11.5px;color:var(--muted);margin-top:4px;">يمكنك رفع صورة GIF متحركة مباشرةً وستظهر كإعلان بانر متحرك في المكان المختار.</div>
                  <img id="adImgPrev" alt="" style="display:none;margin-top:8px;max-height:160px;border-radius:12px;object-fit:contain;background:rgba(0,0,0,0.2);width:100%;" />
                </div>
              </div>
              <div id="adCodeFields" style="display:none;">
                <div class="field"><label>كود AdSense / HTML</label><textarea class="textarea" id="adHtmlCode" dir="ltr"></textarea></div>
              </div>
              <button class="btn btn-primary" type="submit" id="adSaveBtn" style="width:100%;">نشر الإعلان</button>
            </form>
          </div>
          <div class="card">
            <h2 style="font-size:15.5px;font-weight:900;margin-bottom:8px;">ملاحظات سريعة</h2>
            <p style="font-size:12.5px;color:var(--muted);line-height:1.8;">• الإعلانات المخصصة محمية من روابط XSS وتُحسب تلقائياً بالظهور والنقرات وCTR%.<br>• الفواصل الإعلانية والإعلانات بمكافأة محمية بفحص جلسة اللعب وسقف يومي لمنع التلاعب بالأرباح.<br>• يمكنك الآن تعديل أي إعلان حالي مباشرة من زر <strong>تعديل</strong>.</p>
          </div>
        </div>
        <div id="adsList" style="display:flex;flex-direction:column;gap:10px;"><div class="empty">لا توجد إعلانات</div></div>
      </section>

      <!-- PAYOUTS -->
      <section class="tab-panel" id="tab-payouts">
        <div class="card" style="margin-bottom:12px;border-color:rgba(16,185,129,0.4);">
          <h2 style="font-size:15px;font-weight:900;margin:0 0 8px;">إعدادات محافظ الاستلام (Crypto)</h2>
          <div class="grid-2" style="gap:8px;margin-bottom:8px;">
            <div><label style="font-size:11.5px;color:var(--muted);">USDT (BEP-20)</label><input class="input" id="admCwUsdtBep20" placeholder="0x..." /></div>
            <div><label style="font-size:11.5px;color:var(--muted);">BNB (BEP-20)</label><input class="input" id="admCwBnbBep20" placeholder="0x..." /></div>
            <div><label style="font-size:11.5px;color:var(--muted);">USDT (TRC-20)</label><input class="input" id="admCwUsdtTrc20" placeholder="T..." /></div>
            <div><label style="font-size:11.5px;color:var(--muted);">TON</label><input class="input" id="admCwTon" placeholder="UQ..." /></div>
          </div>
          <button class="btn btn-primary btn-xs" type="button" id="admSaveCryptoWallets">حفظ المحافظ</button>
        </div>
        <div class="card" style="margin-bottom:12px;">
          <h2 style="font-size:15px;font-weight:900;margin:0 0 8px;">طلبات الإيداع والسحب بالعملات المشفرة</h2>
          <div id="admCryptoList" style="display:flex;flex-direction:column;gap:8px;"><div class="empty">جاري التحميل...</div></div>
        </div>
        <div id="payoutsList" style="display:flex;flex-direction:column;gap:10px;"><div class="empty">جاري التحميل...</div></div>
      </section>

      <!-- ECONOMY -->
      <section class="tab-panel" id="tab-economy">
        <div class="kpi-grid" style="margin-bottom:12px;">
          <div class="kpi"><div class="kpi-val" id="ecoCoins">0</div><div class="kpi-lbl">إجمالي الكوينز المتداولة</div></div>
          <div class="kpi"><div class="kpi-val" id="ecoSpnMru">0 MRU</div><div class="kpi-lbl">إيراد الرعايات المؤكد</div></div>
          <div class="kpi"><div class="kpi-val" id="ecoPendRed">0</div><div class="kpi-lbl">استبدالات معلّقة</div></div>
          <div class="kpi"><div class="kpi-val" id="ecoPendSpn">0</div><div class="kpi-lbl">رعايات معلّقة</div></div>
        </div>
        <div class="grid-2" style="margin-bottom:12px;">
          <div class="card">
            <h2 style="font-size:15px;font-weight:900;margin-bottom:8px;">طلبات استبدال الجوائز</h2>
            <div id="admRedemptionsList" style="display:flex;flex-direction:column;gap:8px;"><div class="empty">لا توجد طلبات</div></div>
          </div>
          <div class="card">
            <h2 style="font-size:15px;font-weight:900;margin-bottom:8px;">طلبات الإعلانات والرعاية المحلية</h2>
            <div id="admSponsorsList" style="display:flex;flex-direction:column;gap:8px;"><div class="empty">لا توجد طلبات</div></div>
          </div>
        </div>
        <div class="grid-2" style="margin-bottom:12px;">
          <div class="card">
            <h2 style="font-size:15px;font-weight:900;margin-bottom:8px;">إضافة جائزة للمتجر</h2>
            <form id="rwForm" style="margin-bottom:10px;">
              <div class="field"><label>اسم الجائزة</label><input class="input" id="rwTitle" required /></div>
              <div class="grid-2">
                <div class="field"><label>النوع</label><select class="select" id="rwKind"><option value="cosmetic">عنصر رقمي</option><option value="mobile_credit">رصيد إنترنت</option><option value="cash_payout">سحب محلي</option></select></div>
                <div class="field"><label>التكلفة (كوينز)</label><input class="input" id="rwCost" type="number" min="10" value="100" required /></div>
              </div>
              <div class="grid-2">
                <div class="field"><label>القيمة (MRU)</label><input class="input" id="rwMru" type="number" min="0" value="0" /></div>
                <div class="field"><label>المخزون (-1 بلا حد)</label><input class="input" id="rwStock" type="number" value="-1" /></div>
              </div>
              <button class="btn btn-primary btn-sm" type="submit">إضافة للمتجر</button>
            </form>
            <div id="admRewardsList" style="display:flex;flex-direction:column;gap:7px;"></div>
          </div>
          <div class="card">
            <h2 style="font-size:15px;font-weight:900;margin-bottom:8px;">تسوية الأرباح الحقيقية (للمطورين)</h2>
            <p style="font-size:12px;color:var(--muted);margin-bottom:8px;">أدخل صافي الإيراد الفعلي المحصّل بالدولار لتوزيع حصة المطورين المؤكدة والقابلة للسحب.</p>
            <form id="stlForm" style="margin-bottom:10px;">
              <div class="grid-2">
                <div class="field"><label>الشهر (YYYY-MM)</label><input class="input" id="stlMonth" dir="ltr" placeholder="2026-12" required /></div>
                <div class="field"><label>الإيراد الفعلي ($)</label><input class="input" id="stlAmount" type="number" step="0.01" min="0.5" required /></div>
              </div>
              <div class="field"><label>ملاحظة</label><input class="input" id="stlNotes" placeholder="أرباح AdMob + رعاة" /></div>
              <button class="btn btn-ok btn-sm" type="submit">تنفيذ التسوية وتوزيع الأرباح</button>
            </form>
            <div id="admSettlementsList" style="display:flex;flex-direction:column;gap:6px;font-size:12px;"></div>
          </div>
        </div>
        <div class="grid-2">
          <div class="card">
            <div class="adm-subhead">💳 سجل حركات الكوينز</div>
            <div id="ecoTxList" style="display:flex;flex-direction:column;gap:6px;max-height:280px;overflow-y:auto;font-size:12px;"></div>
          </div>
          <div class="card">
            <div class="adm-subhead">🤝 الإحالات ومكافحة الاحتيال</div>
            <div id="ecoRefList" style="display:flex;flex-direction:column;gap:6px;max-height:280px;overflow-y:auto;font-size:12px;"></div>
          </div>
        </div>
        <div class="card" style="margin-top:12px;">
          <div class="adm-subhead">💝 الإكراميات (Game Tips)</div>
          <div id="ecoTipsList" style="display:flex;flex-direction:column;gap:6px;max-height:220px;overflow-y:auto;font-size:12px;"></div>
        </div>
      </section>

      <!-- SYSTEM HEALTH -->
      <section class="tab-panel" id="tab-system">
        <div class="adm-bar">
          <button class="btn btn-primary btn-sm" type="button" id="sysPurgeCacheBtn">🧹 مسح كاش الكتالوج</button>
          <button class="btn btn-cyan btn-sm" type="button" id="sysCleanupSessBtn">🗑 تنظيف الجلسات المنتهية</button>
          <button class="btn btn-soft btn-sm" type="button" id="sysReloadBtn">🔄 تحديث</button>
        </div>
        <div class="adm-mini-grid" id="sysHealthGrid"></div>
        <div class="card">
          <div class="row" style="justify-content:space-between;margin-bottom:8px;">
            <div class="adm-subhead" style="margin:0;">📜 سجل التدقيق المتقدم (Audit Log)</div>
            <button class="btn btn-soft btn-xs" type="button" id="auditExportCsv">تصدير CSV</button>
          </div>
          <div class="adm-bar" style="margin-bottom:8px;">
            <input class="input" id="auditActionFilter" placeholder="تصفية الإجراء (action)..." />
            <input class="input grow" id="auditSearchInput" placeholder="بحث في السجل..." />
            <button class="btn btn-primary btn-xs" type="button" id="auditFilterBtn">بحث</button>
          </div>
          <div id="auditList" style="display:flex;flex-direction:column;gap:6px;max-height:360px;overflow-y:auto;font-size:12px;"></div>
        </div>
      </section>

      <!-- SETTINGS -->
      <section class="tab-panel" id="tab-settings">
        <div class="grid-2">
          <div class="card">
            <h2 style="font-size:15.5px;font-weight:900;margin-bottom:10px;">إعدادات المنصة</h2>
            <form id="settingsForm">
              <div class="field"><label>اللعبة المميزة (Spotlight)</label><select class="select" id="setFeatured"><option value="">تلقائي (الأكثر لعباً)</option></select></div>
              <div class="field"><label>معرّف Google AdSense</label><input class="input" id="setAdsenseId" dir="ltr" placeholder="ca-pub-XXXXXXXXXXXXXXXX" /></div>
              <div class="field"><label>شريط الإعلان العلوي</label><input class="input" id="setAnnouncement" placeholder="اتركه فارغاً لإخفائه" /></div>
              <div class="grid-2">
                <div class="field"><label>نسبة المطور (%)</label><input class="input" id="setShare" type="number" min="0" max="100" /></div>
                <div class="field"><label>الحد الأدنى للسحب ($)</label><input class="input" id="setMinPay" type="number" min="1" /></div>
              </div>
              <div class="grid-2">
                <div class="field"><label>أقصى حجم حزمة (MB)</label><input class="input" id="setMaxMb" type="number" min="5" max="100" /></div>
                <div class="field"><label>فاصل الإعلان (ثوانٍ)</label><input class="input" id="setCooldown" type="number" min="15" /></div>
              </div>
              <div class="grid-3">
                <div class="field"><label>الإعلانات</label><select class="select" id="setAds"><option value="true">مُفعّلة</option><option value="false">موقوفة</option></select></div>
                <div class="field"><label>وضع الصيانة</label><select class="select" id="setMaint"><option value="false">يعمل</option><option value="true">صيانة</option></select></div>
                <div class="field"><label>التسجيل</label><select class="select" id="setReg"><option value="true">مفتوح</option><option value="false">مغلق</option></select></div>
              </div>
              <div class="field"><label>تضمين الألعاب في المواقع الخارجية (Embed)</label><select class="select" id="setEmbeds"><option value="true">مسموح</option><option value="false">موقوف</option></select></div>
              <div class="adm-sep">
                <div class="row" style="justify-content:space-between;margin-bottom:8px;">
                  <strong style="font-size:13.5px;">🔔 تنبيهات الإدارة وبوت البطولات (Telegram / Discord)</strong>
                  <div class="row" style="gap:6px;">
                    <button class="btn btn-soft btn-xs" type="button" id="setupTgWebhookBtn">تفعيل أوامر البوت</button>
                    <button class="btn btn-cyan btn-xs" type="button" id="testWebhookBtn">اختبار التنبيه</button>
                  </div>
                </div>
                <div class="field"><label>رابط Discord Webhook</label><input class="input" id="setDiscord" dir="ltr" placeholder="https://discord.com/api/webhooks/..." /></div>
                <div class="grid-2">
                  <div class="field"><label>Telegram Bot Token</label><input class="input" id="setTgToken" dir="ltr" type="password" autocomplete="off" placeholder="123456:ABC..." /></div>
                  <div class="field"><label>Telegram Chat ID (الإدارة)</label><input class="input" id="setTgChat" dir="ltr" placeholder="-100..." /></div>
                </div>
                <div class="field"><label>Telegram Chat ID لقناة/مجموعة البطولات (اختياري)</label><input class="input" id="setTgTrnChat" dir="ltr" placeholder="@your_channel أو -100..." /></div>
                <div class="grid-2" style="gap:10px;margin-top:8px;">
                  <div class="field"><label>بوت تسجيل الدخول — اسم المستخدم (بدون @)</label><input class="input" id="setTgLoginUser" dir="ltr" placeholder="elkafi_admin_bot" /></div>
                  <div class="field"><label>بوت تسجيل الدخول — Token</label><input class="input" id="setTgLoginToken" dir="ltr" type="password" autocomplete="off" placeholder="123456:ABC..." /></div>
                </div>
                <div style="margin-top:8px;">
                  <button type="button" class="btn btn-soft btn-sm" id="testStarsBtn" onclick="(async()=>{const b=document.getElementById('testStarsBtn');b.disabled=true;try{const r=await fetch('/api/shop/stars-invoice',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({packId:'pack_50'})});const d=await r.json();if(!r.ok||!d.invoiceUrl)throw new Error((d.error&&d.error.message)||'فشل إنشاء الفاتورة');const tg=window.Telegram&&Telegram.WebApp;if(tg&&tg.initData&&typeof tg.openInvoice==='function'){try{tg.openInvoice(d.invoiceUrl);}catch{window.open(d.invoiceUrl,'_blank','noopener');}}else{window.open(d.invoiceUrl,'_blank','noopener');}}catch(e){alert(e.message||'تعذّر إنشاء الفاتورة');}finally{b.disabled=false;}})()">⭐ تجربة الدفع بنجوم تلجرام (50 كوينز = 25 ⭐)</button>
                </div>
                <div class="field"><label>Google Client ID (لتسجيل الدخول بحساب Google)</label><input class="input" id="setGoogleClientId" dir="ltr" placeholder="1234567890-xxxx.apps.googleusercontent.com" /></div>
                <div class="grid-2">
                  <div class="field"><label>Resend API Key (لإرسال روابط التفعيل والحذف بالإيميل)</label><input class="input" id="setResendKey" dir="ltr" type="password" autocomplete="off" placeholder="re_..." /></div>
                  <div class="field"><label>بريد الإرسال (From Email)</label><input class="input" id="setFromEmail" dir="ltr" placeholder="noreply@elkafi.app" /></div>
                </div>
                <div class="grid-2">
                  <div class="field"><label>AdGem App ID (جدار العروض والمهام)</label><input class="input" id="setAdgemAppId" dir="ltr" placeholder="مثال: 12345" /></div>
                  <div class="field"><label>AdGem Postback Secret</label><input class="input" id="setAdgemSecret" dir="ltr" type="password" autocomplete="off" placeholder="مفتاح سري للتحقق من S2S" /></div>
                </div>
              </div>
              <div class="adm-sep">
                <strong style="display:block;font-size:13.5px;margin-bottom:8px;">💰 إعدادات الدفع المحلي (موريتانيا) والكوينز</strong>
                <div class="grid-3">
                  <div class="field"><label>بنكيلي (Bankily)</label><input class="input" id="setBankily" dir="ltr" placeholder="22XXXXXX" /></div>
                  <div class="field"><label>سداد (Sedad)</label><input class="input" id="setSedad" dir="ltr" placeholder="22XXXXXX" /></div>
                  <div class="field"><label>مصرفي (Masrvi)</label><input class="input" id="setMasrvi" dir="ltr" placeholder="22XXXXXX" /></div>
                </div>
                <div class="grid-3">
                  <div class="field"><label>سعر الصرف (MRU/$)</label><input class="input" id="setMruRate" type="number" min="1" value="40" /></div>
                  <div class="field"><label>مكافأة الداعي (كوينز)</label><input class="input" id="setRefInv" type="number" min="0" value="40" /></div>
                  <div class="field"><label>مكافأة المدعو (كوينز)</label><input class="input" id="setRefFr" type="number" min="0" value="20" /></div>
                </div>
              </div>
              <button class="btn btn-primary" type="submit" style="width:100%;">حفظ الإعدادات</button>
            </form>
          </div>
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div class="card">
              <h2 style="font-size:15.5px;font-weight:900;margin-bottom:8px;">📢 إرسال إشعار جماعي لجميع المستخدمين</h2>
              <form id="broadcastForm">
                <div class="field"><label>عنوان الإشعار</label><input class="input" id="bcTitle" required /></div>
                <div class="field"><label>النص</label><input class="input" id="bcBody" /></div>
                <div class="field"><label>الرابط</label><input class="input" id="bcLink" value="/home" /></div>
                <button class="btn btn-cyan btn-sm" type="submit">إرسال للجميع</button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- MODALS -->
    <div class="modal-bg" id="admPrevModal">
      <div class="modal-box" style="max-width:920px;">
        <div class="row" style="justify-content:space-between;margin-bottom:10px;">
          <strong id="admPrevTitle">تجربة اللعبة في العزل</strong>
          <button class="btn btn-danger btn-xs" type="button" id="admPrevClose">إغلاق</button>
        </div>
        <iframe id="admPrevFrame" style="width:100%;height:520px;border:0;border-radius:12px;background:#000;" sandbox="allow-scripts allow-same-origin allow-pointer-lock"></iframe>
      </div>
    </div>

    <div class="modal-bg adm-modal" id="userDetailModal">
      <div class="modal-box">
        <div class="row" style="justify-content:space-between;margin-bottom:10px;">
          <strong id="udTitle">تفاصيل المستخدم</strong>
          <button class="btn btn-danger btn-xs" type="button" data-close-modal="userDetailModal">إغلاق</button>
        </div>
        <div id="udBody"><div class="empty">جاري التحميل...</div></div>
      </div>
    </div>

    <div class="modal-bg adm-modal" id="gameEditModal">
      <div class="modal-box">
        <div class="row" style="justify-content:space-between;margin-bottom:10px;">
          <strong id="geTitle">تعديل اللعبة</strong>
          <button class="btn btn-danger btn-xs" type="button" data-close-modal="gameEditModal">إغلاق</button>
        </div>
        <form id="geForm">
          <input type="hidden" id="geId" />
          <div class="field"><label>عنوان اللعبة</label><input class="input" id="geTitleInput" required /></div>
          <div class="field"><label>الوصف</label><textarea class="textarea" id="geDescInput" rows="3"></textarea></div>
          <div class="grid-3">
            <div class="field"><label>التصنيف</label><input class="input" id="geCatInput" /></div>
            <div class="field"><label>الحالة</label><select class="select" id="geStatusInput"><option value="live">live</option><option value="suspended">suspended</option><option value="pending">pending</option></select></div>
            <div class="field"><label>أقصى نتيجة/ثانية</label><input class="input" id="geMaxScoreSec" type="number" min="0" /></div>
          </div>
          <label style="display:flex;align-items:center;gap:8px;margin-bottom:10px;font-size:12.5px;"><input type="checkbox" id="geFeaturedInput" /> لعبة مميزة (Featured)</label>
          <button class="btn btn-primary btn-sm" type="submit">حفظ التعديلات</button>
        </form>
      </div>
    </div>

    <div class="modal-bg adm-modal" id="gameVersModal">
      <div class="modal-box">
        <div class="row" style="justify-content:space-between;margin-bottom:10px;">
          <strong id="gvTitle">سجل إصدارات اللعبة</strong>
          <button class="btn btn-danger btn-xs" type="button" data-close-modal="gameVersModal">إغلاق</button>
        </div>
        <div id="gvBody"><div class="empty">جاري التحميل...</div></div>
      </div>
    </div>

    <div class="modal-bg adm-modal" id="adEditModal">
      <div class="modal-box">
        <div class="row" style="justify-content:space-between;margin-bottom:10px;">
          <strong>تعديل الإعلان</strong>
          <button class="btn btn-danger btn-xs" type="button" data-close-modal="adEditModal">إغلاق</button>
        </div>
        <form id="aeForm">
          <input type="hidden" id="aeId" />
          <div class="field"><label>العنوان</label><input class="input" id="aeTitle" required /></div>
          <div class="field"><label>الوصف</label><textarea class="textarea" id="aeDesc" rows="2"></textarea></div>
          <div class="grid-2">
            <div class="field"><label>مكان الظهور</label><select class="select" id="aePlacement"><option value="banner_home">banner_home</option><option value="banner_play">banner_play</option><option value="all">all</option><option value="interstitial">interstitial</option><option value="rewarded">rewarded</option></select></div>
            <div class="field"><label>الحالة</label><select class="select" id="aeActive"><option value="1">مُفعّل</option><option value="0">موقوف</option></select></div>
          </div>
          <div class="grid-2">
            <div class="field"><label>نص الزر</label><input class="input" id="aeCtaText" /></div>
            <div class="field"><label>الرابط</label><input class="input" id="aeCtaUrl" dir="ltr" /></div>
          </div>
          <div class="field"><label>رابط الصورة</label><input class="input" id="aeImageUrl" dir="ltr" /></div>
          <div class="field"><label>كود HTML</label><textarea class="textarea" id="aeHtmlCode" dir="ltr" rows="2"></textarea></div>
          <button class="btn btn-primary btn-sm" type="submit">حفظ الإعلان</button>
        </form>
      </div>
    </div>
  `;

  const script = `
    (function () {
      const $ = (id) => document.getElementById(id);
      const esc = (s) => window.ekgEsc(s == null ? '' : String(s));
      const api = (url, opts) => window.ekgApi(url, opts);
      const toast = (m) => window.ekgToast(m);
      const loaded = {};
      let activeTab = 'reviews';
      let refreshTimer = null;
      let cacheUsers = [];
      let cacheGames = [];
      let cacheAds = [];
      let cacheAudit = [];
      const selectedUsers = new Set();
      const selectedGames = new Set();

      function setBadge(id, count) {
        const el = $(id);
        if (!el) return;
        const n = Number(count || 0);
        el.textContent = n;
        el.classList.toggle('zero', n <= 0);
      }

      function csvDownload(filename, headers, rows) {
        const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
        const lines = [headers.map(q).join(',')].concat(rows.map((r) => r.map(q).join(',')));
        const blob = new Blob([lines.join('\\n')], { type: 'text/csv;charset=utf-8;' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }

      function switchTab(tab) {
        activeTab = tab;
        document.querySelectorAll('#adminTabs .tab-btn').forEach((x) => x.classList.toggle('active', x.dataset.tab === tab));
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === 'tab-' + tab));
        if (!loaded[tab]) loadTab(tab);
      }

      document.querySelectorAll('#adminTabs .tab-btn').forEach((b) => {
        b.addEventListener('click', () => switchTab(b.dataset.tab));
      });

      document.addEventListener('click', (e) => {
        const cm = e.target.closest('[data-close-modal]');
        if (cm) { const m = $(cm.dataset.closeModal); if (m) m.classList.remove('open'); }
      });

      $('openErrBadge').addEventListener('click', () => switchTab('errors'));
      $('admRefreshBtn').addEventListener('click', () => { loadOverview(); loadTab(activeTab, true); toast('تم التحديث'); });
      $('admAutoRefresh').addEventListener('change', () => {
        if (refreshTimer) { clearInterval(refreshTimer); refreshTimer = null; }
        const sec = Number($('admAutoRefresh').value || 0);
        if (sec > 0) refreshTimer = setInterval(() => { loadOverview(); loadTab(activeTab, true); }, sec * 1000);
      });

      $('tplChips').addEventListener('click', (e) => {
        const b = e.target.closest('[data-tpl]');
        if (b) { $('quickNote').value = b.dataset.tpl; toast('تم إدراج القالب'); }
      });

      function renderBarChart(svgId, daily) {
        const el = $(svgId);
        if (!el || !daily || !daily.length) return;
        const maxP = Math.max(1, ...daily.map((x) => Number(x.plays || x.count || 0)));
        el.innerHTML = daily.map((x, i) => {
          const val = Number(x.plays || x.count || 0);
          const h = Math.max(4, Math.round((val / maxP) * 90));
          return '<rect x="' + (i * (100 / daily.length) + 0.5) + '%" y="' + (100 - h) + '" width="' + Math.max(2, (88 / daily.length)) + '%" height="' + h + '" rx="3" fill="#d4a853"><title>' + esc(x.day || x.date || '') + ': ' + val + '</title></rect>';
        }).join('');
      }

      async function loadOverview() {
        const ov = await api('/api/admin/overview').catch(() => ({ stats: {}, daily: [] }));
        const s = ov.stats || {};
        $('aKpiGames').textContent = s.games || 0;
        $('aKpiLive').textContent = s.liveGames || 0;
        $('aKpiPending').textContent = s.pendingReviews || 0;
        $('aKpiReports').textContent = s.openReports || 0;
        $('aKpiUsers').textContent = s.users || 0;
        $('aKpiRev').textContent = '$' + Number(s.grossRevenueUsd || 0).toFixed(2);
        setBadge('bdg-reviews', s.pendingReviews || 0);
        setBadge('bdg-reports', s.openReports || 0);
        setBadge('bdg-errors', s.openErrors || 0);
        setBadge('bdg-devreqs', s.pendingDevRequests || 0);
        setBadge('bdg-payouts', s.pendingPayouts || 0);
        if (s.openErrors > 0) {
          $('openErrBadge').style.display = 'inline-flex';
          $('openErrBadge').textContent = s.openErrors + ' أخطاء مفتوحة';
        } else {
          $('openErrBadge').style.display = 'none';
        }
        const daily = ov.daily || [];
        if (daily.length) {
          $('adminChartCard').style.display = 'block';
          renderBarChart('adminChartSvg', daily);
        }
      }

      async function loadReviews() {
        const rv = await api('/api/admin/reviews').catch(() => ({ reviews: [] }));
        const reviews = rv.reviews || [];
        setBadge('bdg-reviews', reviews.length);
        $('reviewsList').innerHTML = reviews.length ? reviews.map((r) =>
          '<div class="card"><div class="row" style="justify-content:space-between;align-items:flex-start;">' +
          '<div class="row" style="flex:1;min-width:220px;">' +
          (r.thumbnail_url ? '<img src="' + esc(r.thumbnail_url) + '" alt="" style="width:72px;height:50px;object-fit:cover;border-radius:12px;" />' : '') +
          '<div><strong>' + esc(r.title_ar) + '</strong> <span class="badge badge-gold">v' + esc(r.version_tag) + '</span>' +
          '<div class="adm-muted">' + esc(r.developer_email) + ' • ' + (r.bundle_size_kb || 0) + ' KB</div></div></div>' +
          '<div class="row">' +
          '<button class="btn btn-cyan btn-xs" type="button" data-ai-mod="' + esc((r.title_ar + ' - ' + (r.description_ar || '')).slice(0, 400)) + '">فحص AI</button>' +
          '<button class="btn btn-soft btn-xs" type="button" data-prev="' + r.version_id + '">تجربة</button>' +
          '<button class="btn btn-ok btn-xs" type="button" data-dec="approved" data-ver="' + r.version_id + '">نشر</button>' +
          '<button class="btn btn-soft btn-xs" type="button" data-dec="changes_requested" data-ver="' + r.version_id + '">تعديل</button>' +
          '<button class="btn btn-danger btn-xs" type="button" data-dec="rejected" data-ver="' + r.version_id + '">رفض</button>' +
          '</div></div>' +
          (r.description_ar ? '<p class="adm-muted" style="margin-top:8px;">' + esc(r.description_ar) + '</p>' : '') + '</div>'
        ).join('') : '<div class="card empty">لا توجد ألعاب بانتظار المراجعة</div>';
      }

      async function loadAnalytics() {
        const days = $('anDays').value || '30';
        const [an, cp] = await Promise.all([
          api('/api/admin/analytics?days=' + days).catch(() => ({})),
          api('/api/admin/compression').catch(() => ({}))
        ]);
        const s = an.summary || an.kpis || an;
        $('anKpis').innerHTML = [
          ['الجلسات', s.totalPlays || s.plays || 0],
          ['لاعبون نشطون', s.activeUsers || s.activeStreaks || 0],
          ['ربط تلجرام', s.telegramLinks || 0],
          ['لفات يومية', s.dailySpins || 0],
          ['إحالات', s.referrals || s.totalReferrals || 0],
          ['سلاسل نشطة', s.activeStreaks || 0]
        ].map((k) => '<div class="adm-mini"><div class="adm-mini-val">' + esc(k[1]) + '</div><div class="adm-mini-lbl">' + k[0] + '</div></div>').join('');
        renderBarChart('anChartSvg', an.daily || an.series || []);
        const top = an.topGames || [];
        $('anTopGames').innerHTML = top.length ? top.map((g) => '<tr><td>' + esc(g.title_ar || g.title || g.id) + '</td><td>' + (g.plays || g.plays_count || 0) + '</td><td>' + esc(g.developer_name || '') + '</td></tr>').join('') : '<tr><td colspan="3" class="empty">لا توجد بيانات</td></tr>';
        const cats = an.categories || an.categoryBreakdown || [];
        $('anCategories').innerHTML = cats.length ? cats.map((c) => '<tr><td>' + esc(c.category || 'عام') + '</td><td>' + (c.games || c.count || 0) + '</td><td>' + (c.plays || 0) + '</td></tr>').join('') : '<tr><td colspan="3" class="empty">لا توجد بيانات</td></tr>';
        const saved = cp.savedMb != null ? cp.savedMb + ' MB' : (cp.savedBytes ? (cp.savedBytes / 1048576).toFixed(2) + ' MB' : '—');
        $('anCompressionBody').innerHTML = cp.totalFiles != null || cp.savedBytes != null
          ? 'ملفات مضغوطة: <strong>' + (cp.compressedFiles || cp.totalFiles || 0) + '</strong> • مساحة موفّرة: <strong>' + saved + '</strong>'
          : 'لا توجد بيانات ضغط R2 بعد.';
      }

      function renderGamesList() {
        const q = ($('gameSearchInput').value || '').trim().toLowerCase();
        const st = $('gameStatusFilter').value || '';
        const list = cacheGames.filter((g) => (!st || g.status === st) && (!q || String(g.title_ar || '').toLowerCase().includes(q) || String(g.developer_name || '').toLowerCase().includes(q)));
        $('gamesBulkBar').classList.toggle('show', selectedGames.size > 0);
        $('gamesBulkCount').textContent = selectedGames.size + ' محدد';
        $('allGamesList').innerHTML = list.length ? list.map((g) =>
          '<div class="card"><div class="row" style="justify-content:space-between;">' +
          '<div class="row" style="gap:10px;"><input type="checkbox" data-gsel="' + esc(g.id) + '" ' + (selectedGames.has(String(g.id)) ? 'checked' : '') + ' />' +
          '<div><strong>' + esc(g.title_ar) + '</strong> <span class="badge ' + (g.status === 'live' ? 'badge-ok' : 'badge-warn') + '">' + esc(g.status) + '</span>' +
          (g.featured ? ' <span class="badge badge-gold">مميزة</span>' : '') +
          '<div class="adm-muted">' + (g.plays_count || 0) + ' جلسة • المطور: ' + esc(g.developer_name || '') + ' • أخطاء: ' + (g.open_errors || 0) + '</div></div></div>' +
          '<div class="row">' +
          '<button class="btn btn-soft btn-xs" type="button" data-gedit="' + esc(g.id) + '">تعديل</button>' +
          '<button class="btn btn-cyan btn-xs" type="button" data-gvers="' + esc(g.id) + '">الإصدارات</button>' +
          '<button class="btn btn-soft btn-xs" type="button" data-gfeat="' + esc(g.id) + '">⭐</button>' +
          '<button class="btn ' + (g.status === 'live' ? 'btn-danger' : 'btn-ok') + ' btn-xs" type="button" data-gstat="' + (g.status === 'live' ? 'suspended' : 'live') + '" data-gid="' + esc(g.id) + '">' + (g.status === 'live' ? 'إيقاف' : 'تفعيل') + '</button>' +
          '<button class="btn btn-danger btn-xs" type="button" data-gdel="' + esc(g.id) + '">حذف</button>' +
          '</div></div></div>'
        ).join('') : '<div class="card empty">لا توجد ألعاب مطابقة</div>';
      }

      async function loadGames() {
        const gm = await api('/api/admin/games').catch(() => ({ games: [] }));
        cacheGames = gm.games || [];
        renderGamesList();
        const liveOpts = cacheGames.filter((g) => g.status === 'live').map((g) => '<option value="' + esc(g.id) + '">' + esc(g.title_ar) + '</option>').join('');
        if ($('trnGame')) $('trnGame').innerHTML = liveOpts;
        if ($('setFeatured')) $('setFeatured').innerHTML = '<option value="">تلقائي (الأكثر لعباً)</option>' + liveOpts;
      }

      async function loadUsers() {
        const params = new URLSearchParams();
        const q = ($('userSearchInput').value || '').trim();
        const role = $('userRoleFilter').value || '';
        const susp = $('userSuspFilter').value || '';
        const sort = $('userSortFilter').value || '';
        if (q) params.set('q', q);
        if (role) params.set('role', role);
        if (susp !== '') params.set('suspended', susp);
        if (sort) params.set('sort', sort);
        params.set('limit', '100');
        const d = await api('/api/admin/users?' + params.toString()).catch(() => ({ users: [] }));
        cacheUsers = d.users || [];
        renderUsersList();
      }

      function renderUsersList() {
        $('usersBulkBar').classList.toggle('show', selectedUsers.size > 0);
        $('usersBulkCount').textContent = selectedUsers.size + ' محدد';
        $('usersList').innerHTML = cacheUsers.length ? cacheUsers.map((u) =>
          '<div class="card"><div class="row" style="justify-content:space-between;">' +
          '<div class="row" style="gap:10px;"><input type="checkbox" data-usel="' + esc(u.id) + '" ' + (selectedUsers.has(String(u.id)) ? 'checked' : '') + ' />' +
          '<div><strong>' + esc(u.display_name || 'لاعب') + '</strong> <span class="badge badge-gold">' + esc(u.role) + '</span>' +
          (u.is_suspended ? ' <span class="badge badge-danger">محظور</span>' : '') +
          '<div class="adm-muted">' + esc(u.email) + ' • ' + (u.xp || 0) + ' XP' + (u.coins != null ? ' • ' + u.coins + ' كوينز' : '') + '</div></div></div>' +
          '<div class="row">' +
          '<button class="btn btn-cyan btn-xs" type="button" data-udetail="' + esc(u.id) + '">تفاصيل</button>' +
          (u.role !== 'admin' ? '<button class="btn btn-soft btn-xs" type="button" data-urole="' + (u.role === 'dev' ? 'player' : 'dev') + '" data-uid="' + esc(u.id) + '">' + (u.role === 'dev' ? 'إرجاع لاعب' : 'ترقية مطور') + '</button>' +
            '<button class="btn ' + (u.is_suspended ? 'btn-ok' : 'btn-danger') + ' btn-xs" type="button" data-ususp="' + (u.is_suspended ? '0' : '1') + '" data-uid="' + esc(u.id) + '">' + (u.is_suspended ? 'فك الحظر' : 'حظر') + '</button>' : '') +
          '</div></div></div>'
        ).join('') : '<div class="card empty">لا يوجد مستخدمون</div>';
      }

      async function openUserDetail(uid) {
        $('userDetailModal').classList.add('open');
        $('udBody').innerHTML = '<div class="empty">جاري التحميل...</div>';
        try {
          const [d, n] = await Promise.all([
            api('/api/admin/users/' + uid + '/details'),
            api('/api/admin/notes?target_type=user&target_id=' + encodeURIComponent(uid)).catch(() => ({ notes: [] }))
          ]);
          const u = d.user || d;
          $('udTitle').textContent = (u.display_name || u.email || 'مستخدم') + ' — تفاصيل';
          const notes = n.notes || [];
          $('udBody').innerHTML =
            '<div class="adm-mini-grid">' +
            '<div class="adm-mini"><div class="adm-mini-val">' + (u.xp || 0) + '</div><div class="adm-mini-lbl">XP</div></div>' +
            '<div class="adm-mini"><div class="adm-mini-val">' + (u.coins || 0) + '</div><div class="adm-mini-lbl">كوينز</div></div>' +
            '<div class="adm-mini"><div class="adm-mini-val">' + (d.playsCount || d.sessionsCount || 0) + '</div><div class="adm-mini-lbl">جلسات</div></div>' +
            '<div class="adm-mini"><div class="adm-mini-val">' + (d.activeSessions || 0) + '</div><div class="adm-mini-lbl">جلسات نشطة</div></div>' +
            '</div>' +
            '<div class="adm-muted" style="margin-bottom:8px;">البريد: ' + esc(u.email) + ' • الدور: ' + esc(u.role) + ' • ' + (u.is_suspended ? 'محظور' : 'نشط') + '</div>' +
            '<div class="row" style="margin-bottom:10px;"><button class="btn btn-danger btn-xs" type="button" data-urevoke="' + esc(uid) + '">إنهاء جميع الجلسات (Force Logout)</button></div>' +
            '<div class="adm-sep"><div class="adm-subhead">تعديل XP / الكوينز</div>' +
            '<form id="udBalForm" data-uid="' + esc(uid) + '" class="row"><input class="input" id="udXpDelta" type="number" placeholder="XP (+/-)" style="width:110px;" /><input class="input" id="udCoinsDelta" type="number" placeholder="كوينز (+/-)" style="width:110px;" /><input class="input" id="udBalReason" placeholder="السبب" style="flex:1;min-width:120px;" /><button class="btn btn-primary btn-xs" type="submit">تطبيق</button></form></div>' +
            '<div class="adm-sep"><div class="adm-subhead">إرسال إشعار مباشر</div>' +
            '<form id="udDmForm" data-uid="' + esc(uid) + '" class="row"><input class="input" id="udDmTitle" placeholder="العنوان" required style="width:140px;" /><input class="input" id="udDmBody" placeholder="نص الرسالة" style="flex:1;min-width:140px;" /><button class="btn btn-cyan btn-xs" type="submit">إرسال</button></form></div>' +
            '<div class="adm-sep"><div class="adm-subhead">ملاحظات الإدارة الداخلية</div>' +
            '<form id="udNoteForm" data-uid="' + esc(uid) + '" class="row" style="margin-bottom:8px;"><input class="input" id="udNoteText" placeholder="اكتب ملاحظة داخلية..." required style="flex:1;" /><button class="btn btn-soft btn-xs" type="submit">حفظ</button></form>' +
            '<div id="udNotesList" style="display:flex;flex-direction:column;gap:6px;">' + (notes.length ? notes.map((x) => '<div class="adm-note"><span>' + esc(x.note) + '</span><button class="btn btn-danger btn-xs" type="button" data-notedel="' + x.id + '" data-uid="' + esc(uid) + '">حذف</button></div>').join('') : '<div class="adm-muted">لا توجد ملاحظات</div>') + '</div></div>';
        } catch (err) {
          $('udBody').innerHTML = '<div class="empty">' + esc(err.message || 'تعذر التحميل') + '</div>';
        }
      }

      async function loadReports() {
        const rp = await api('/api/admin/reports').catch(() => ({ reports: [] }));
        const reps = rp.reports || [];
        $('reportsList').innerHTML = reps.length ? reps.map((p) =>
          '<div class="card"><div class="row" style="justify-content:space-between;">' +
          '<div><strong>' + esc(p.title_ar || p.game_id) + '</strong> <span class="badge badge-danger">' + esc(p.reason) + '</span>' +
          '<div class="adm-muted">' + esc(p.details || 'بدون تفاصيل') + '</div></div>' +
          (p.status === 'open' ? '<div class="row"><button class="btn btn-ok btn-xs" type="button" data-rep="resolved" data-id="' + p.id + '">تم الحل</button><button class="btn btn-soft btn-xs" type="button" data-rep="dismissed" data-id="' + p.id + '">تجاهل</button></div>' : '<span class="badge">' + esc(p.status) + '</span>') +
          '</div></div>'
        ).join('') : '<div class="card empty">لا توجد بلاغات</div>';
      }

      async function loadErrors() {
        const params = new URLSearchParams();
        const res = $('errResolvedFilter').value;
        const q = ($('errSearchInput').value || '').trim();
        if (res !== '') params.set('resolved', res);
        if (q) params.set('q', q);
        const d = await api('/api/admin/errors?' + params.toString()).catch(() => ({ errors: [] }));
        const list = d.errors || [];
        $('errorsList').innerHTML = list.length ? list.map((er) =>
          '<div class="card"><div class="row" style="justify-content:space-between;align-items:flex-start;">' +
          '<div style="flex:1;min-width:200px;"><strong>' + esc(er.game_title || er.game_id || 'عام') + '</strong> <span class="badge ' + (er.is_resolved ? 'badge-ok' : 'badge-danger') + '">' + (er.is_resolved ? 'محلول' : 'مفتوح') + '</span>' +
          '<div style="font-size:12.5px;margin-top:4px;word-break:break-word;">' + esc(er.message || er.error_message || '') + '</div>' +
          '<div class="adm-muted">' + window.ekgTimeAgo(er.created_at) + '</div></div>' +
          (!er.is_resolved ? '<button class="btn btn-ok btn-xs" type="button" data-erres="' + er.id + '">تم الحل</button>' : '') +
          '</div></div>'
        ).join('') : '<div class="card empty">لا توجد أخطاء</div>';
      }

      async function loadScores() {
        const params = new URLSearchParams();
        const g = ($('scoreGameFilter').value || '').trim();
        const v = $('scoreFlagFilter').value;
        if (g) params.set('game_id', g);
        if (v !== '') params.set('verified', v);
        const d = await api('/api/admin/scores?' + params.toString()).catch(() => ({ scores: [] }));
        const list = d.scores || [];
        $('scoresBody').innerHTML = list.length ? list.map((sc) =>
          '<tr><td>' + esc(sc.game_title || sc.game_id) + '</td><td>' + esc(sc.display_name || sc.user_id) + '</td><td><strong>' + (sc.best_score || sc.score || 0) + '</strong></td>' +
          '<td><span class="badge ' + (sc.is_verified ? 'badge-ok' : 'badge-warn') + '">' + (sc.is_verified ? 'موثقة' : 'مراجعة') + '</span></td>' +
          '<td class="row"><button class="btn btn-soft btn-xs" type="button" data-scver="' + (sc.is_verified ? '0' : '1') + '" data-gid="' + esc(sc.game_id) + '" data-uid="' + esc(sc.user_id) + '">' + (sc.is_verified ? 'تعليم مشبوه' : 'توثيق') + '</button>' +
          '<button class="btn btn-danger btn-xs" type="button" data-scdel="1" data-gid="' + esc(sc.game_id) + '" data-uid="' + esc(sc.user_id) + '">حذف</button></td></tr>'
        ).join('') : '<tr><td colspan="5" class="empty">لا توجد نتائج</td></tr>';
      }

      async function loadModeration() {
        const [bw, rt] = await Promise.all([
          api('/api/admin/banned-words').catch(() => ({ words: [] })),
          api('/api/admin/ratings').catch(() => ({ ratings: [] }))
        ]);
        const words = bw.words || [];
        $('bwList').innerHTML = words.length ? words.map((w) =>
          '<span class="badge badge-danger" style="gap:6px;">' + esc(w.word) + ' <button type="button" data-bwdel="' + w.id + '" style="background:none;border:0;color:inherit;cursor:pointer;font-weight:900;">×</button></span>'
        ).join('') : '<div class="adm-muted">لا توجد كلمات محظورة</div>';
        const rats = rt.ratings || [];
        $('ratingsList').innerHTML = rats.length ? rats.map((r) =>
          '<div class="adm-note"><div><strong>' + esc(r.game_title || r.game_id) + '</strong> • ' + esc(r.display_name || r.user_id) + ' • ⭐' + (r.stars || r.rating || 0) + (r.comment ? '<div class="adm-muted">' + esc(r.comment) + '</div>' : '') + '</div>' +
          '<button class="btn btn-danger btn-xs" type="button" data-ratdel="1" data-gid="' + esc(r.game_id) + '" data-uid="' + esc(r.user_id) + '">حذف</button></div>'
        ).join('') : '<div class="adm-muted">لا توجد تقييمات</div>';
      }

      async function loadChat() {
        const params = new URLSearchParams();
        const room = ($('chatRoomFilter').value || '').trim();
        const q = ($('chatSearchInput').value || '').trim();
        if (room) params.set('room', room);
        if (q) params.set('q', q);
        params.set('limit', '100');
        const chatRes = await api('/api/admin/chat?' + params.toString()).catch(() => ({ messages: [] }));
        const msgs = chatRes.messages || [];
        $('admChatList').innerHTML = msgs.length ? msgs.map((m) =>
          '<div class="card" style="padding:10px 12px;"><div class="row" style="justify-content:space-between;">' +
          '<div style="font-size:12.5px;"><strong>' + esc(m.display_name) + '</strong> <span class="badge">' + esc(m.room) + '</span>: ' + esc(m.message) + '</div>' +
          '<button class="btn btn-danger btn-xs" type="button" data-chatdel="' + m.id + '">حذف</button></div></div>'
        ).join('') : '<div class="card empty">لا توجد رسائل</div>';
      }

      async function loadChallenges() {
        const chRes = await api('/api/admin/challenges').catch(() => ({ challenges: [] }));
        const chs = chRes.challenges || [];
        $('challengesList').innerHTML = chs.length ? chs.map((c) =>
          '<div class="card"><div class="row" style="justify-content:space-between;">' +
          '<div><strong>' + esc(c.title_ar) + '</strong> <span class="badge badge-gold">+' + c.xp_reward + ' XP</span>' +
          '<div class="adm-muted">' + esc(c.challenge_type) + ' • هدف: ' + c.target_value + '</div></div>' +
          '<div class="row">' +
          '<button class="btn ' + (c.is_active ? 'btn-soft' : 'btn-ok') + ' btn-xs" type="button" data-chtog="' + (c.is_active ? '0' : '1') + '" data-id="' + c.id + '">' + (c.is_active ? 'إيقاف' : 'تفعيل') + '</button>' +
          '<button class="btn btn-danger btn-xs" type="button" data-chdel="' + c.id + '">حذف</button>' +
          '</div></div></div>'
        ).join('') : '<div class="card empty">لا توجد تحديات</div>';
      }

      async function loadTournaments() {
        if (!cacheGames.length) await loadGames();
        const trnRes = await api('/api/admin/tournaments').catch(() => ({ tournaments: [] }));
        const trns = trnRes.tournaments || [];
        $('admTrnList').innerHTML = trns.length ? trns.map((t) =>
          '<div class="card"><div class="row" style="justify-content:space-between;">' +
          '<div><strong>🏆 ' + esc(t.title_ar) + '</strong> <span class="badge ' + (t.status === 'active' ? 'badge-ok' : '') + '">' + (t.status === 'active' ? 'نشطة' : 'منتهية') + '</span>' +
          '<div class="adm-muted">' + esc(t.game_title || '') + ' • ' + (t.players_count || 0) + ' مشارك • +' + t.xp_reward + ' XP</div></div>' +
          '<div class="row">' +
          (t.status === 'active' ? '<button class="btn btn-cyan btn-xs" type="button" data-trnann="' + t.id + '">📣 تلجرام</button><button class="btn btn-ok btn-xs" type="button" data-trnend="' + t.id + '">إنهاء وتتويج</button>' : '') +
          '<button class="btn btn-danger btn-xs" type="button" data-trndel="' + t.id + '">حذف</button></div></div></div>'
        ).join('') : '<div class="card empty">لا توجد بطولات بعد</div>';
      }

      async function loadPromos() {
        const [pr, an] = await Promise.all([
          api('/api/admin/promos').catch(() => ({ promos: [] })),
          api('/api/admin/announcements').catch(() => ({ announcements: [] }))
        ]);
        const promos = pr.promos || [];
        $('promosList').innerHTML = promos.length ? promos.map((p) =>
          '<div class="adm-note"><div><strong>' + esc(p.code) + '</strong> • ' + (p.coins_reward || 0) + ' كوينز / ' + (p.xp_reward || 0) + ' XP • ' + (p.used_count || 0) + '/' + (p.max_uses || 1) + '</div>' +
          '<div class="row"><button class="btn btn-soft btn-xs" type="button" data-prtog="' + (p.is_active ? '0' : '1') + '" data-id="' + p.id + '">' + (p.is_active ? 'إيقاف' : 'تفعيل') + '</button>' +
          '<button class="btn btn-danger btn-xs" type="button" data-prdel="' + p.id + '">حذف</button></div></div>'
        ).join('') : '<div class="adm-muted">لا توجد أكواد</div>';
        const anns = an.announcements || [];
        $('annsList').innerHTML = anns.length ? anns.map((a) =>
          '<div class="adm-note"><div><strong>' + esc(a.title) + '</strong> <span class="badge">' + esc(a.kind || 'info') + '</span></div>' +
          '<div class="row"><button class="btn btn-soft btn-xs" type="button" data-anntog="' + (a.is_active ? '0' : '1') + '" data-id="' + a.id + '">' + (a.is_active ? 'إيقاف' : 'تفعيل') + '</button>' +
          '<button class="btn btn-danger btn-xs" type="button" data-anndel="' + a.id + '">حذف</button></div></div>'
        ).join('') : '<div class="adm-muted">لا توجد إعلانات</div>';
      }

      async function loadDevReqs() {
        const dr = await api('/api/admin/developer-requests').catch(() => ({ requests: [] }));
        const reqs = dr.requests || [];
        $('devReqsList').innerHTML = reqs.length ? reqs.map((q) =>
          '<div class="card"><div class="row" style="justify-content:space-between;">' +
          '<div><strong>' + esc(q.studio_name) + '</strong> <span class="badge">' + esc(q.status) + '</span>' +
          '<div class="adm-muted">' + esc(q.email) + ' — ' + esc(q.reason) + '</div></div>' +
          (q.status === 'pending' ? '<div class="row"><button class="btn btn-ok btn-xs" type="button" data-dr="approved" data-id="' + q.id + '">قبول</button><button class="btn btn-danger btn-xs" type="button" data-dr="rejected" data-id="' + q.id + '">رفض</button></div>' : '') +
          '</div></div>'
        ).join('') : '<div class="card empty">لا توجد طلبات مطورين</div>';
      }

      async function loadAds() {
        const adRes = await api('/api/admin/ads').catch(() => ({ ads: [] }));
        cacheAds = adRes.ads || [];
        const plMap = { all: 'كل الأماكن', interstitial: 'فاصل إعلاني', rewarded: 'بمكافأة', banner_home: 'بانر الرئيسية', banner_play: 'بانر اللعبة' };
        $('adsList').innerHTML = cacheAds.length ? cacheAds.map((a) => {
          const ctr = a.impressions ? ((a.clicks / a.impressions) * 100).toFixed(1) : '0.0';
          return '<div class="card"><div class="row" style="justify-content:space-between;align-items:flex-start;">' +
            '<div class="row" style="flex:1;min-width:220px;">' + (a.image_url ? '<img src="' + esc(a.image_url) + '" alt="" style="width:74px;height:52px;object-fit:cover;border-radius:10px;" />' : '') +
            '<div><strong>' + esc(a.title) + '</strong> <span class="badge badge-gold">' + (plMap[a.placement] || a.placement) + '</span>' +
            '<div class="adm-muted">ظهور: ' + (a.impressions || 0) + ' • نقرات: ' + (a.clicks || 0) + ' • CTR: ' + ctr + '%</div></div></div>' +
            '<div class="row"><button class="btn btn-cyan btn-xs" type="button" data-adedit="' + a.id + '">تعديل</button>' +
            '<button class="btn ' + (a.is_active ? 'btn-soft' : 'btn-ok') + ' btn-xs" type="button" data-adtoggle="' + (a.is_active ? '0' : '1') + '" data-id="' + a.id + '">' + (a.is_active ? 'إيقاف' : 'تفعيل') + '</button>' +
            '<button class="btn btn-danger btn-xs" type="button" data-addel="' + a.id + '">حذف</button></div></div></div>';
        }).join('') : '<div class="card empty">لا توجد إعلانات</div>';
      }

      async function loadPayouts() {
        const po = await api('/api/admin/payouts').catch(() => ({ payouts: [] }));
        const pays = po.payouts || [];
        $('payoutsList').innerHTML = pays.length ? pays.map((p) =>
          '<div class="card"><div class="row" style="justify-content:space-between;">' +
          '<div><strong>$' + p.amount_usd + ' — ' + esc(p.display_name) + '</strong>' +
          '<div class="adm-muted">' + esc(p.method) + ' • ' + esc(p.destination) + '</div></div>' +
          '<div class="row">' +
          (p.status === 'pending' ? '<button class="btn btn-ok btn-xs" type="button" data-pay="paid" data-id="' + p.id + '">تم الدفع</button><button class="btn btn-danger btn-xs" type="button" data-pay="rejected" data-id="' + p.id + '">رفض</button>' : '<span class="badge">' + esc(p.status) + '</span>') +
          '</div></div></div>'
        ).join('') : '<div class="card empty">لا توجد طلبات سحب</div>';

        // Crypto wallets & requests
        try {
          const st = await api('/api/admin/settings').catch(() => ({ settings: {} }));
          const s = st.settings || {};
          if ($('admCwUsdtBep20')) $('admCwUsdtBep20').value = s.crypto_wallet_usdt_bep20 || '';
          if ($('admCwBnbBep20')) $('admCwBnbBep20').value = s.crypto_wallet_bnb_bep20 || '';
          if ($('admCwUsdtTrc20')) $('admCwUsdtTrc20').value = s.crypto_wallet_usdt_trc20 || '';
          if ($('admCwTon')) $('admCwTon').value = s.crypto_wallet_ton || '';
        } catch {}
        const saveBtn = $('admSaveCryptoWallets');
        if (saveBtn && !saveBtn.dataset.bound) {
          saveBtn.dataset.bound = '1';
          saveBtn.addEventListener('click', async () => {
            saveBtn.disabled = true;
            try {
              await api('/api/admin/settings', { method: 'PUT', body: {
                crypto_wallet_usdt_bep20: ($('admCwUsdtBep20').value || '').trim(),
                crypto_wallet_bnb_bep20: ($('admCwBnbBep20').value || '').trim(),
                crypto_wallet_usdt_trc20: ($('admCwUsdtTrc20').value || '').trim(),
                crypto_wallet_ton: ($('admCwTon').value || '').trim()
              } });
              toast('تم حفظ عناوين محافظ الاستلام');
            } catch (e) { toast((e && e.message) || 'تعذّر الحفظ'); }
            finally { saveBtn.disabled = false; }
          });
        }
        const cr = await api('/api/admin/crypto/requests').catch(() => ({ requests: [] }));
        const cList = cr.requests || [];
        const cBox = $('admCryptoList');
        if (cBox) {
          cBox.innerHTML = cList.length ? cList.map((r) =>
            '<div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;padding:8px;border:1px solid var(--border);border-radius:10px;">' +
            '<div><strong>' + (r.kind === 'deposit' ? 'إيداع' : 'سحب') + ' • ' + r.coins + ' كوينز ($' + r.usd_amount + ') — ' + esc(r.display_name || r.user_id) + '</strong>' +
            '<div class="adm-muted">' + esc(r.currency) + ' (' + esc(r.network) + ') • ' + esc(r.kind === 'deposit' ? ('TxID: ' + r.tx_hash) : ('Wallet: ' + r.wallet_address)) + '</div></div>' +
            '<div class="row">' +
            (r.status === 'pending'
              ? '<button class="btn btn-ok btn-xs" type="button" data-crypto-act="approved" data-id="' + r.id + '">موافقة</button><button class="btn btn-danger btn-xs" type="button" data-crypto-act="rejected" data-id="' + r.id + '">رفض</button>'
              : '<span class="badge">' + esc(r.status) + '</span>') +
            '</div></div>'
          ).join('') : '<div class="empty">لا توجد طلبات عملات مشفرة</div>';
          if (!cBox.dataset.bound) {
            cBox.dataset.bound = '1';
            cBox.addEventListener('click', async (e) => {
              const btn = e.target.closest('[data-crypto-act]');
              if (!btn) return;
              const note = prompt('ملاحظة (اختياري):', '') || '';
              btn.disabled = true;
              try {
                await api('/api/admin/crypto/requests/' + btn.dataset.id, { method: 'PUT', body: { status: btn.dataset.cryptoAct, note } });
                toast('تم تحديث طلب العملات المشفرة');
                loadPayouts();
              } catch (err) { toast((err && err.message) || 'تعذّر التحديث'); btn.disabled = false; }
            });
          }
        }
      }

      async function loadEconomy() {
        const [rw, rd, sp, st, sum, tx, rf, tp] = await Promise.all([
          api('/api/admin/rewards').catch(() => ({ items: [] })),
          api('/api/admin/redemptions').catch(() => ({ redemptions: [] })),
          api('/api/admin/sponsors').catch(() => ({ orders: [] })),
          api('/api/admin/settlements').catch(() => ({ settlements: [] })),
          api('/api/admin/economy/summary').catch(() => ({})),
          api('/api/admin/transactions').catch(() => ({ transactions: [] })),
          api('/api/admin/referrals').catch(() => ({ referrals: [] })),
          api('/api/admin/tips').catch(() => ({ tips: [] }))
        ]);
        if (sum) {
          $('ecoCoins').textContent = Number(sum.totalCoins || 0).toLocaleString();
          $('ecoSpnMru').textContent = Number(sum.approvedSponsorMru || 0).toLocaleString() + ' MRU';
          $('ecoPendRed').textContent = sum.pendingRedemptions || 0;
          $('ecoPendSpn').textContent = sum.pendingSponsors || 0;
        }
        const rds = rd.redemptions || [];
        $('admRedemptionsList').innerHTML = rds.length ? rds.map((r) =>
          '<div style="padding:9px;border-radius:10px;background:var(--surface-2);font-size:12.5px;">' +
          '<div class="row" style="justify-content:space-between;"><strong>' + esc(r.item_title) + '</strong><span class="badge">' + esc(r.status) + '</span></div>' +
          '<div class="adm-muted">' + esc(r.display_name || '') + ' • ' + r.coin_cost + ' كوينز • ' + esc((r.delivery_method || '') + ' ' + (r.destination || '')) + '</div>' +
          (r.status === 'pending' ? '<div class="row" style="gap:6px;margin-top:6px;"><button class="btn btn-ok btn-xs" type="button" data-rdm-dec="approved" data-rdm-id="' + r.id + '">تم التنفيذ</button><button class="btn btn-danger btn-xs" type="button" data-rdm-dec="rejected" data-rdm-id="' + r.id + '">رفض وإرجاع</button></div>' : '') +
          '</div>'
        ).join('') : '<div class="empty">لا توجد طلبات استبدال</div>';
        const sps = sp.orders || [];
        $('admSponsorsList').innerHTML = sps.length ? sps.map((o) =>
          '<div style="padding:9px;border-radius:10px;background:var(--surface-2);font-size:12.5px;">' +
          '<div class="row" style="justify-content:space-between;"><strong>' + esc(o.title) + '</strong><span class="badge badge-gold">' + o.amount_mru + ' MRU • ' + esc(o.status) + '</span></div>' +
          '<div class="adm-muted">' + esc(o.advertiser_name + ' (' + o.contact_phone + ') • ' + o.payment_method + ' TX:' + o.tx_ref) + (o.target_url ? ' • <a href="' + esc(o.target_url) + '" target="_blank" style="color:var(--accent);">الرابط</a>' : '') + '</div>' +
          '<div class="row" style="gap:6px;margin-top:6px;">' +
          (o.status === 'pending' ? '<button class="btn btn-ok btn-xs" type="button" data-spn-dec="approved" data-spn-id="' + o.id + '">تأكيد وتفعيل</button><button class="btn btn-danger btn-xs" type="button" data-spn-dec="rejected" data-spn-id="' + o.id + '">رفض</button>' : '') +
          '<button class="btn btn-soft btn-xs" type="button" data-spn-del="' + o.id + '">حذف</button>' +
          '</div></div>'
        ).join('') : '<div class="empty">لا توجد طلبات رعاية</div>';
        const rws = rw.items || [];
        $('admRewardsList').innerHTML = rws.map((it) =>
          '<div class="row" style="justify-content:space-between;padding:7px;border-radius:9px;background:var(--surface-2);font-size:12.5px;">' +
          '<span>' + esc(it.title_ar) + ' — ' + it.coin_cost + ' كوينز</span>' +
          '<div class="row"><button class="btn btn-soft btn-xs" type="button" data-rw-edit="' + it.id + '" data-cost="' + it.coin_cost + '" data-title="' + esc(it.title_ar) + '">تعديل</button>' +
          '<button class="btn btn-danger btn-xs" type="button" data-rw-del="' + it.id + '">حذف</button></div></div>'
        ).join('');
        const stls = st.settlements || [];
        $('admSettlementsList').innerHTML = stls.length ? stls.map((x) =>
          '<div class="row" style="justify-content:space-between;padding:6px 8px;border-radius:8px;background:var(--surface-2);">' +
          '<span>' + esc(x.period_month) + ' • إيراد $' + Number(x.real_revenue_usd).toFixed(2) + '</span>' +
          '<span style="color:var(--ok);">للمطورين: $' + Number(x.dev_pool_usd).toFixed(2) + '</span></div>'
        ).join('') : '<div class="empty">لا توجد تسويات بعد</div>';
        const txs = tx.transactions || [];
        $('ecoTxList').innerHTML = txs.length ? txs.map((t) =>
          '<div class="adm-note"><span>' + esc(t.display_name || t.user_id) + ' • ' + esc(t.reason || t.kind || '') + '</span><strong style="color:' + (Number(t.amount) >= 0 ? 'var(--ok)' : 'var(--danger)') + ';">' + (Number(t.amount) >= 0 ? '+' : '') + t.amount + '</strong></div>'
        ).join('') : '<div class="adm-muted">لا توجد حركات</div>';
        const refs = rf.referrals || [];
        $('ecoRefList').innerHTML = refs.length ? refs.map((r) =>
          '<div class="adm-note"><span>' + esc(r.inviter_name || r.inviter_id) + ' → ' + esc(r.invitee_name || r.invitee_id) + ' (' + esc(r.status || 'pending') + ')</span>' +
          '<div class="row"><button class="btn btn-ok btn-xs" type="button" data-refdec="approved" data-id="' + esc(r.invitee_id) + '">قبول</button>' +
          '<button class="btn btn-danger btn-xs" type="button" data-refdec="rejected" data-id="' + esc(r.invitee_id) + '">رفض</button></div></div>'
        ).join('') : '<div class="adm-muted">لا توجد إحالات</div>';
        const tips = tp.tips || [];
        $('ecoTipsList').innerHTML = tips.length ? tips.map((x) =>
          '<div class="adm-note"><span>' + esc(x.sender_name || x.user_id) + ' → ' + esc(x.game_title || x.game_id) + '</span><strong>' + (x.amount || x.coins || 0) + ' كوينز</strong></div>'
        ).join('') : '<div class="adm-muted">لا توجد إكراميات</div>';
      }

      async function loadSystem() {
        const h = await api('/api/admin/health').catch(() => ({ tables: {} }));
        const tables = h.tables || h.counts || {};
        const entries = Object.keys(tables);
        $('sysHealthGrid').innerHTML = entries.length
          ? entries.map((k) => '<div class="adm-mini"><div class="adm-mini-val">' + tables[k] + '</div><div class="adm-mini-lbl">' + esc(k) + '</div></div>').join('')
          : '<div class="adm-mini"><div class="adm-mini-val">OK</div><div class="adm-mini-lbl">الحالة</div></div>';
        await loadAudit();
      }

      async function loadAudit() {
        const params = new URLSearchParams();
        const act = ($('auditActionFilter').value || '').trim();
        const q = ($('auditSearchInput').value || '').trim();
        if (act) params.set('action', act);
        if (q) params.set('q', q);
        params.set('limit', '100');
        const au = await api('/api/admin/audit?' + params.toString()).catch(() => ({ logs: [] }));
        cacheAudit = au.logs || [];
        $('auditList').innerHTML = cacheAudit.length ? cacheAudit.map((l) =>
          '<div style="padding:6px 9px;border-radius:8px;background:var(--surface-2);"><strong>' + esc(l.action) + '</strong> • ' + esc(l.target_type) + (l.actor_email ? ' • ' + esc(l.actor_email) : '') + ' • ' + window.ekgTimeAgo(l.created_at) + '</div>'
        ).join('') : '<div class="empty">السجل فارغ</div>';
      }

      async function loadSettings() {
        if (!cacheGames.length) await loadGames();
        const st = await api('/api/admin/settings').catch(() => ({ settings: {} }));
        const cfg = st.settings || {};
        $('setAdsenseId').value = cfg.adsense_client_id || '';
        $('setFeatured').value = cfg.featured_game_id || '';
        $('setAnnouncement').value = cfg.announcement_text || '';
        $('setShare').value = cfg.rev_share_percent || '70';
        $('setMinPay').value = cfg.min_payout_usd || '10';
        $('setMaxMb').value = cfg.max_bundle_mb || '25';
        $('setCooldown').value = cfg.midgame_cooldown_sec || '180';
        $('setAds').value = cfg.ads_enabled === 'false' ? 'false' : 'true';
        $('setMaint').value = (cfg.maintenance_mode === '1' || cfg.maintenance_mode === 'true') ? 'true' : 'false';
        $('setReg').value = cfg.allow_public_registration === 'false' ? 'false' : 'true';
        $('setEmbeds').value = cfg.embeds_enabled === 'false' ? 'false' : 'true';
        $('setDiscord').value = cfg.discord_webhook_url || '';
        $('setTgToken').value = cfg.telegram_bot_token || '';
        $('setTgChat').value = cfg.telegram_chat_id || '';
        $('setTgTrnChat').value = cfg.telegram_tournaments_chat_id || '';
        $('setTgLoginUser').value = cfg.telegram_login_bot_username || 'elkafi_admin_bot';
        $('setTgLoginToken').value = cfg.telegram_login_bot_token || '';
        $('setGoogleClientId').value = cfg.google_client_id || '';
        $('setResendKey').value = cfg.resend_api_key || '';
        $('setFromEmail').value = cfg.from_email || '';
        $('setAdgemAppId').value = cfg.adgem_app_id || '';
        $('setAdgemSecret').value = cfg.adgem_postback_secret || '';
        $('setBankily').value = cfg.pay_bankily_number || '';
        $('setSedad').value = cfg.pay_sedad_number || '';
        $('setMasrvi').value = cfg.pay_masrvi_number || '';
        $('setMruRate').value = cfg.mru_per_usd || '40';
        $('setRefInv').value = cfg.referral_bonus_coins || '40';
        $('setRefFr').value = cfg.referral_invitee_coins || '20';
      }

      async function loadTab(tab, force) {
        if (loaded[tab] && !force) return;
        loaded[tab] = true;
        if (tab === 'reviews') return loadReviews();
        if (tab === 'analytics') return loadAnalytics();
        if (tab === 'games') return loadGames();
        if (tab === 'users') return loadUsers();
        if (tab === 'reports') return loadReports();
        if (tab === 'errors') return loadErrors();
        if (tab === 'scores') return loadScores();
        if (tab === 'moderation') return loadModeration();
        if (tab === 'chat') return loadChat();
        if (tab === 'challenges') return loadChallenges();
        if (tab === 'tournaments') return loadTournaments();
        if (tab === 'promos') return loadPromos();
        if (tab === 'devreqs') return loadDevReqs();
        if (tab === 'ads') return loadAds();
        if (tab === 'payouts') return loadPayouts();
        if (tab === 'economy') return loadEconomy();
        if (tab === 'system') return loadSystem();
        if (tab === 'settings') return loadSettings();
      }

      // Filter & Export Handlers
      $('anDays').addEventListener('change', loadAnalytics);
      $('anReloadBtn').addEventListener('click', loadAnalytics);
      $('gameSearchInput').addEventListener('input', renderGamesList);
      $('gameStatusFilter').addEventListener('change', renderGamesList);
      $('gameExportCsv').addEventListener('click', () => csvDownload('games.csv', ['id', 'title_ar', 'status', 'plays_count', 'developer_name', 'open_errors'], cacheGames.map((g) => [g.id, g.title_ar, g.status, g.plays_count, g.developer_name, g.open_errors])));
      $('userSearchForm').addEventListener('submit', (e) => { e.preventDefault(); loadUsers(); });
      $('userRoleFilter').addEventListener('change', loadUsers);
      $('userSuspFilter').addEventListener('change', loadUsers);
      $('userSortFilter').addEventListener('change', loadUsers);
      $('userExportCsv').addEventListener('click', () => csvDownload('users.csv', ['id', 'display_name', 'email', 'role', 'is_suspended', 'xp', 'coins'], cacheUsers.map((u) => [u.id, u.display_name, u.email, u.role, u.is_suspended, u.xp, u.coins])));
      $('usersBulkClear').addEventListener('click', () => { selectedUsers.clear(); renderUsersList(); });
      $('gamesBulkClear').addEventListener('click', () => { selectedGames.clear(); renderGamesList(); });
      $('errSearchBtn').addEventListener('click', loadErrors);
      $('errResolvedFilter').addEventListener('change', loadErrors);
      $('errResolveAllBtn').addEventListener('click', async () => {
        if (!confirm('تحديد جميع الأخطاء كمحلولة؟')) return;
        await api('/api/admin/errors/resolve-all', { method: 'POST' });
        toast('تم حل جميع الأخطاء'); loadErrors(); loadOverview();
      });
      $('scoreSearchBtn').addEventListener('click', loadScores);
      $('scoreFlagFilter').addEventListener('change', loadScores);
      $('chatFilterBtn').addEventListener('click', loadChat);
      $('chatClearRoomBtn').addEventListener('click', async () => {
        const room = ($('chatRoomFilter').value || '').trim();
        if (!room) return toast('اكتب اسم الغرفة أولاً');
        if (!confirm('مسح جميع رسائل غرفة ' + room + '؟')) return;
        await api('/api/admin/chat/clear-room?room=' + encodeURIComponent(room), { method: 'DELETE' });
        toast('تم مسح الغرفة'); loadChat();
      });
      $('sysReloadBtn').addEventListener('click', loadSystem);
      $('sysPurgeCacheBtn').addEventListener('click', async () => {
        await api('/api/admin/cache/purge', { method: 'POST' });
        toast('تم مسح كاش الكتالوج');
      });
      $('sysCleanupSessBtn').addEventListener('click', async () => {
        await api('/api/admin/sessions/cleanup', { method: 'POST' });
        toast('تم تنظيف الجلسات المنتهية'); loadSystem();
      });
      $('auditFilterBtn').addEventListener('click', loadAudit);
      $('auditExportCsv').addEventListener('click', () => csvDownload('audit.csv', ['action', 'target_type', 'actor_email', 'created_at'], cacheAudit.map((l) => [l.action, l.target_type, l.actor_email || '', l.created_at])));

      // Form Submissions
      $('bwForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await api('/api/admin/banned-words', { method: 'POST', body: { word: $('bwWord').value.trim() } });
        $('bwForm').reset(); toast('تمت إضافة الكلمة'); loadModeration();
      });
      $('promoForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await api('/api/admin/promos', { method: 'POST', body: { code: $('prCode').value.trim(), coinsReward: Number($('prCoins').value), xpReward: Number($('prXp').value), maxUses: Number($('prMax').value) } });
        $('promoForm').reset(); toast('تم إنشاء الكود'); loadPromos();
      });
      $('annForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await api('/api/admin/announcements', { method: 'POST', body: { title: $('annTitle').value, body: $('annBody').value, kind: $('annKind').value, link: $('annLink').value } });
        $('annForm').reset(); toast('تمت إضافة الإعلان'); loadPromos();
      });
      $('chForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await api('/api/admin/challenges', { method: 'POST', body: { titleAr: $('chTitle').value, descriptionAr: $('chDesc').value, challengeType: $('chType').value, targetValue: Number($('chTarget').value), xpReward: Number($('chXp').value), durationDays: Number($('chDays').value) } });
        $('chForm').reset(); toast('تم نشر التحدي'); loadChallenges();
      });
      $('trnForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const r = await api('/api/admin/tournaments', { method: 'POST', body: { titleAr: $('trnTitle').value, gameId: $('trnGame').value, prizeText: $('trnPrize').value, xpReward: Number($('trnXp').value), durationDays: Number($('trnDays').value), announceTelegram: $('trnAnnounceTg').checked } });
          $('trnForm').reset(); $('trnAnnounceTg').checked = true;
          toast(r.telegramSent ? 'تم إطلاق البطولة وإعلانها على تلجرام! ✅' : 'تم إطلاق البطولة!');
          loadTournaments();
        } catch (err) { toast(err.message); }
      });
      $('rwForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await api('/api/admin/rewards', { method: 'POST', body: { titleAr: $('rwTitle').value, kind: $('rwKind').value, coinCost: Number($('rwCost').value), mruValue: Number($('rwMru').value), stock: Number($('rwStock').value) } });
          $('rwForm').reset(); toast('تمت إضافة الجائزة للمتجر'); loadEconomy();
        } catch (err) { toast(err.message); }
      });
      $('stlForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!confirm('توزيع حصة المطورين المؤكدة من هذا الإيراد الحقيقي؟')) return;
        try {
          const r = await api('/api/admin/settlements', { method: 'POST', body: { periodMonth: $('stlMonth').value, realRevenueUsd: Number($('stlAmount').value), notes: $('stlNotes').value } });
          $('stlForm').reset(); toast('تمت التسوية! حصة المطورين: $' + r.devPoolUsd + ' (' + r.distributedDevs + ' مطور)'); loadEconomy();
        } catch (err) { toast(err.message); }
      });
      $('geForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await api('/api/admin/games/' + $('geId').value, { method: 'PUT', body: { titleAr: $('geTitleInput').value, descriptionAr: $('geDescInput').value, category: $('geCatInput').value, status: $('geStatusInput').value, maxScorePerSec: Number($('geMaxScoreSec').value || 0), featured: $('geFeaturedInput').checked } });
        $('gameEditModal').classList.remove('open'); toast('تم تحديث اللعبة'); loadGames();
      });
      $('aeForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await api('/api/admin/ads/' + $('aeId').value, { method: 'PUT', body: { title: $('aeTitle').value, description: $('aeDesc').value, placement: $('aePlacement').value, isActive: $('aeActive').value === '1', ctaText: $('aeCtaText').value, ctaUrl: $('aeCtaUrl').value, imageUrl: $('aeImageUrl').value, htmlCode: $('aeHtmlCode').value } });
        $('adEditModal').classList.remove('open'); toast('تم تحديث الإعلان'); loadAds();
      });
      $('setupTgWebhookBtn').addEventListener('click', async () => {
        const btn = $('setupTgWebhookBtn'); btn.disabled = true; btn.textContent = 'جاري التفعيل...';
        try { const r = await api('/api/admin/telegram/setup-webhook', { method: 'POST' }); toast('تم تفعيل أوامر البوت @' + (r.botUsername || '') + ' بنجاح! ✅'); }
        catch (err) { toast(err.message); }
        finally { btn.disabled = false; btn.textContent = 'تفعيل أوامر البوت'; }
      });
      $('testWebhookBtn').addEventListener('click', async () => {
        try { const r = await api('/api/admin/webhook/test', { method: 'POST' }); toast(r.sent ? 'تم إرسال التنبيه التجريبي بنجاح! ✅' : 'احفظ رابط Discord أو Telegram أولاً'); }
        catch (err) { toast(err.message); }
      });
      $('broadcastForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const r = await api('/api/admin/notifications/broadcast', { method: 'POST', body: { title: $('bcTitle').value, body: $('bcBody').value, link: $('bcLink').value } });
        $('broadcastForm').reset(); toast('تم إرسال الإشعار لـ ' + (r.sent || 0) + ' مستخدم');
      });
      $('settingsForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await api('/api/admin/settings', {
            method: 'POST',
            body: {
              adsense_client_id: $('setAdsenseId').value.trim(),
              featured_game_id: $('setFeatured').value,
              announcement_text: $('setAnnouncement').value,
              rev_share_percent: $('setShare').value,
              min_payout_usd: $('setMinPay').value,
              max_bundle_mb: $('setMaxMb').value,
              midgame_cooldown_sec: $('setCooldown').value,
              ads_enabled: $('setAds').value,
              maintenance_mode: $('setMaint').value,
              allow_public_registration: $('setReg').value,
              embeds_enabled: $('setEmbeds').value,
              discord_webhook_url: $('setDiscord').value.trim(),
              telegram_bot_token: $('setTgToken').value.trim(),
              telegram_chat_id: $('setTgChat').value.trim(),
              telegram_tournaments_chat_id: $('setTgTrnChat').value.trim(),
              telegram_login_bot_username: $('setTgLoginUser').value.trim().replace(/^@/, ''),
              telegram_login_bot_token: $('setTgLoginToken').value.trim(),
              google_client_id: $('setGoogleClientId').value.trim(),
              resend_api_key: $('setResendKey').value.trim(),
              from_email: $('setFromEmail').value.trim(),
              adgem_app_id: $('setAdgemAppId').value.trim(),
              adgem_postback_secret: $('setAdgemSecret').value.trim(),
              pay_bankily_number: $('setBankily').value.trim(),
              pay_sedad_number: $('setSedad').value.trim(),
              pay_masrvi_number: $('setMasrvi').value.trim(),
              mru_per_usd: $('setMruRate').value.trim(),
              referral_bonus_coins: $('setRefInv').value.trim(),
              referral_invitee_coins: $('setRefFr').value.trim()
            }
          });
          toast('تم حفظ إعدادات المنصة');
        } catch (err) { toast(err.message); }
      });

      // Delegated Modal Forms (User Detail)
      document.addEventListener('submit', async (e) => {
        if (e.target.id === 'udBalForm') {
          e.preventDefault();
          const uid = e.target.dataset.uid;
          await api('/api/admin/users/' + uid + '/adjust-balance', { method: 'POST', body: { xpDelta: Number($('udXpDelta').value || 0), coinsDelta: Number($('udCoinsDelta').value || 0), reason: $('udBalReason').value } });
          toast('تم تعديل الرصيد'); openUserDetail(uid); loadUsers();
        } else if (e.target.id === 'udDmForm') {
          e.preventDefault();
          const uid = e.target.dataset.uid;
          await api('/api/admin/notifications/broadcast', { method: 'POST', body: { userId: uid, title: $('udDmTitle').value, body: $('udDmBody').value } });
          toast('تم إرسال الإشعار للمستخدم'); e.target.reset();
        } else if (e.target.id === 'udNoteForm') {
          e.preventDefault();
          const uid = e.target.dataset.uid;
          await api('/api/admin/notes', { method: 'POST', body: { targetType: 'user', targetId: uid, note: $('udNoteText').value } });
          toast('تم حفظ الملاحظة'); openUserDetail(uid);
        }
      });

      // Delegated Checkboxes
      document.addEventListener('change', (e) => {
        const us = e.target.closest('[data-usel]');
        if (us) { if (us.checked) selectedUsers.add(us.dataset.usel); else selectedUsers.delete(us.dataset.usel); $('usersBulkBar').classList.toggle('show', selectedUsers.size > 0); $('usersBulkCount').textContent = selectedUsers.size + ' محدد'; }
        const gs = e.target.closest('[data-gsel]');
        if (gs) { if (gs.checked) selectedGames.add(gs.dataset.gsel); else selectedGames.delete(gs.dataset.gsel); $('gamesBulkBar').classList.toggle('show', selectedGames.size > 0); $('gamesBulkCount').textContent = selectedGames.size + ' محدد'; }
      });

      // Delegated Click Actions
      document.addEventListener('click', async (e) => {
        const ub = e.target.closest('[data-ubulk]');
        if (ub && selectedUsers.size) {
          await api('/api/admin/users/bulk', { method: 'POST', body: { ids: Array.from(selectedUsers), action: ub.dataset.ubulk } });
          selectedUsers.clear(); toast('تم تنفيذ الإجراء الجماعي'); loadUsers(); return;
        }
        const gb = e.target.closest('[data-gbulk]');
        if (gb && selectedGames.size) {
          await api('/api/admin/games/bulk', { method: 'POST', body: { ids: Array.from(selectedGames), action: 'status', status: gb.dataset.gbulk } });
          selectedGames.clear(); toast('تم تنفيذ الإجراء الجماعي'); loadGames(); return;
        }
        const ud = e.target.closest('[data-udetail]');
        if (ud) { openUserDetail(ud.dataset.udetail); return; }
        const urev = e.target.closest('[data-urevoke]');
        if (urev && confirm('إنهاء جميع جلسات هذا المستخدم؟')) {
          await api('/api/admin/users/' + urev.dataset.urevoke + '/revoke-sessions', { method: 'POST' });
          toast('تم إنهاء الجلسات'); openUserDetail(urev.dataset.urevoke); return;
        }
        const nd = e.target.closest('[data-notedel]');
        if (nd) {
          await api('/api/admin/notes/' + nd.dataset.notedel, { method: 'DELETE' });
          openUserDetail(nd.dataset.uid); return;
        }
        const ge = e.target.closest('[data-gedit]');
        if (ge) {
          const g = cacheGames.find((x) => String(x.id) === String(ge.dataset.gedit));
          if (!g) return;
          $('geId').value = g.id; $('geTitleInput').value = g.title_ar || ''; $('geDescInput').value = g.description_ar || '';
          $('geCatInput').value = g.category || ''; $('geStatusInput').value = g.status || 'live';
          $('geMaxScoreSec').value = g.max_score_per_sec || 0; $('geFeaturedInput').checked = !!g.featured;
          $('gameEditModal').classList.add('open'); return;
        }
        const gv = e.target.closest('[data-gvers]');
        if (gv) {
          $('gameVersModal').classList.add('open'); $('gvBody').innerHTML = '<div class="empty">جاري التحميل...</div>';
          const r = await api('/api/admin/games/' + gv.dataset.gvers + '/versions').catch(() => ({ versions: [] }));
          const vs = r.versions || [];
          $('gvBody').innerHTML = vs.length ? vs.map((v) => '<div class="adm-note" style="margin-bottom:6px;"><span><strong>v' + esc(v.version_tag) + '</strong> • ' + esc(v.status) + ' • ' + (v.bundle_size_kb || 0) + ' KB</span><span class="adm-muted">' + window.ekgTimeAgo(v.created_at) + '</span></div>').join('') : '<div class="empty">لا توجد إصدارات</div>';
          return;
        }
        const ae = e.target.closest('[data-adedit]');
        if (ae) {
          const a = cacheAds.find((x) => String(x.id) === String(ae.dataset.adedit));
          if (!a) return;
          $('aeId').value = a.id; $('aeTitle').value = a.title || ''; $('aeDesc').value = a.description || '';
          $('aePlacement').value = a.placement || 'banner_home'; $('aeActive').value = a.is_active ? '1' : '0';
          $('aeCtaText').value = a.cta_text || ''; $('aeCtaUrl').value = a.cta_url || '';
          $('aeImageUrl').value = a.image_url || ''; $('aeHtmlCode').value = a.html_code || '';
          $('adEditModal').classList.add('open'); return;
        }
        const er = e.target.closest('[data-erres]');
        if (er) { await api('/api/admin/errors/' + er.dataset.erres + '/resolve', { method: 'PUT' }); toast('تم حل الخطأ'); loadErrors(); loadOverview(); return; }
        const scv = e.target.closest('[data-scver]');
        if (scv) { await api('/api/admin/scores/' + scv.dataset.gid + '/' + scv.dataset.uid, { method: 'PUT', body: { isVerified: scv.dataset.scver === '1' } }); toast('تم التحديث'); loadScores(); return; }
        const scd = e.target.closest('[data-scdel]');
        if (scd && confirm('حذف النتيجة؟')) { await api('/api/admin/scores/' + scd.dataset.gid + '/' + scd.dataset.uid, { method: 'DELETE' }); toast('تم الحذف'); loadScores(); return; }
        const bwd = e.target.closest('[data-bwdel]');
        if (bwd) { await api('/api/admin/banned-words/' + bwd.dataset.bwdel, { method: 'DELETE' }); loadModeration(); return; }
        const rtd = e.target.closest('[data-ratdel]');
        if (rtd) { await api('/api/admin/ratings/' + rtd.dataset.gid + '/' + rtd.dataset.uid, { method: 'DELETE' }); loadModeration(); return; }
        const prt = e.target.closest('[data-prtog]');
        if (prt) { await api('/api/admin/promos/' + prt.dataset.id, { method: 'PUT', body: { isActive: prt.dataset.prtog === '1' } }); loadPromos(); return; }
        const prd = e.target.closest('[data-prdel]');
        if (prd && confirm('حذف الكود؟')) { await api('/api/admin/promos/' + prd.dataset.id, { method: 'DELETE' }); loadPromos(); return; }
        const ant = e.target.closest('[data-anntog]');
        if (ant) { await api('/api/admin/announcements/' + ant.dataset.id, { method: 'PUT', body: { isActive: ant.dataset.anntog === '1' } }); loadPromos(); return; }
        const and = e.target.closest('[data-anndel]');
        if (and && confirm('حذف الإعلان؟')) { await api('/api/admin/announcements/' + and.dataset.id, { method: 'DELETE' }); loadPromos(); return; }
        const rfd = e.target.closest('[data-refdec]');
        if (rfd) { await api('/api/admin/referrals/' + rfd.dataset.id, { method: 'PUT', body: { status: rfd.dataset.refdec } }); toast('تم تحديث الإحالة'); loadEconomy(); return; }
        const rwe = e.target.closest('[data-rw-edit]');
        if (rwe) {
          const nc = prompt('التكلفة الجديدة (كوينز) لـ ' + rwe.dataset.title + ':', rwe.dataset.cost);
          if (nc !== null && !isNaN(Number(nc))) { await api('/api/admin/rewards/' + rwe.dataset.rwEdit, { method: 'PUT', body: { coinCost: Number(nc) } }); toast('تم التحديث'); loadEconomy(); }
          return;
        }
        const ta = e.target.closest('[data-trnann]');
        if (ta) { try { await api('/api/admin/tournaments/' + ta.dataset.trnann + '/announce', { method: 'POST' }); toast('تم إرسال إعلان البطولة إلى تلجرام! 📣'); } catch (err) { toast(err.message); } return; }
        const te = e.target.closest('[data-trnend]');
        if (te && confirm('إنهاء البطولة وتتويج المراكز الـ 3 الأولى؟')) { const r = await api('/api/admin/tournaments/' + te.dataset.trnend + '/end', { method: 'POST' }); toast('تم تتويج ' + ((r.winners || []).length) + ' فائزين وإشعارهم!'); loadTournaments(); return; }
        const td = e.target.closest('[data-trndel]');
        if (td && confirm('حذف البطولة نهائياً؟')) { await api('/api/admin/tournaments/' + td.dataset.trndel, { method: 'DELETE' }); toast('تم حذف البطولة'); loadTournaments(); return; }
        const aiM = e.target.closest('[data-ai-mod]');
        if (aiM) { try { const r = await api('/api/admin/ai/moderate', { method: 'POST', body: { text: aiM.dataset.aiMod } }); toast(r.verdict || 'تم الفحص'); } catch (err) { toast(err.message); } return; }
        const prev = e.target.closest('[data-prev]');
        if (prev) { const d = await api('/api/admin/reviews/' + prev.dataset.prev + '/preview'); $('admPrevTitle').textContent = (d.titleAr || 'معاينة') + ' (v' + (d.versionTag || '') + ')'; $('admPrevFrame').src = d.previewUrl; $('admPrevModal').classList.add('open'); return; }
        const dec = e.target.closest('[data-dec]');
        if (dec) { await api('/api/admin/reviews/' + dec.dataset.ver + '/decision', { method: 'POST', body: { decision: dec.dataset.dec, note: $('quickNote').value } }); $('quickNote').value = ''; toast('تم تنفيذ القرار وإشعار المطور'); loadReviews(); loadOverview(); return; }
        const ur = e.target.closest('[data-urole]');
        if (ur) { await api('/api/admin/users/' + ur.dataset.uid, { method: 'PUT', body: { role: ur.dataset.urole } }); toast('تم تحديث الدور'); loadUsers(); return; }
        const us = e.target.closest('[data-ususp]');
        if (us) { await api('/api/admin/users/' + us.dataset.uid, { method: 'PUT', body: { isSuspended: us.dataset.ususp === '1' } }); toast('تم تحديث حالة المستخدم'); loadUsers(); return; }
        const gf = e.target.closest('[data-gfeat]');
        if (gf) { await api('/api/admin/games/' + gf.dataset.gfeat, { method: 'PUT', body: { featured: true } }); toast('تم تعيينها كلعبة مميزة'); loadGames(); return; }
        const gs = e.target.closest('[data-gstat]');
        if (gs) { await api('/api/admin/games/' + gs.dataset.gid, { method: 'PUT', body: { status: gs.dataset.gstat } }); toast('تم تحديث حالة اللعبة'); loadGames(); return; }
        const gd = e.target.closest('[data-gdel]');
        if (gd && confirm('حذف اللعبة نهائياً؟')) { await api('/api/admin/games/' + gd.dataset.gdel, { method: 'DELETE' }); toast('تم حذف اللعبة'); loadGames(); loadOverview(); return; }
        const ct = e.target.closest('[data-chtog]');
        if (ct) { await api('/api/admin/challenges/' + ct.dataset.id, { method: 'PUT', body: { isActive: ct.dataset.chtog === '1' } }); loadChallenges(); return; }
        const cd = e.target.closest('[data-chdel]');
        if (cd) { await api('/api/admin/challenges/' + cd.dataset.id, { method: 'DELETE' }); loadChallenges(); return; }
        const chd = e.target.closest('[data-chatdel]');
        if (chd) { await api('/api/admin/chat/' + chd.dataset.chatdel, { method: 'DELETE' }); loadChat(); return; }
        const dr = e.target.closest('[data-dr]');
        if (dr) { const note = prompt('ملاحظة اختيارية للمطور:', '') || ''; await api('/api/admin/developer-requests/' + dr.dataset.id, { method: 'PUT', body: { status: dr.dataset.dr, note } }); toast('تم تحديث طلب المطور وإشعاره'); loadDevReqs(); loadOverview(); return; }
        const rp = e.target.closest('[data-rep]');
        if (rp) { await api('/api/admin/reports/' + rp.dataset.id, { method: 'PUT', body: { status: rp.dataset.rep } }); toast('تم تحديث البلاغ'); loadReports(); loadOverview(); return; }
        const adT = e.target.closest('[data-adtoggle]');
        if (adT) { await api('/api/admin/ads/' + adT.dataset.id, { method: 'PUT', body: { isActive: adT.dataset.adtoggle === '1' } }); loadAds(); return; }
        const adD = e.target.closest('[data-addel]');
        if (adD && confirm('حذف الإعلان نهائياً؟')) { await api('/api/admin/ads/' + adD.dataset.addel, { method: 'DELETE' }); loadAds(); return; }
        const pay = e.target.closest('[data-pay]');
        if (pay) { const note = prompt('ملاحظة التحويل (اختياري):', '') || ''; await api('/api/admin/payouts/' + pay.dataset.id, { method: 'PUT', body: { status: pay.dataset.pay, note } }); toast('تم تحديث حالة الدفع'); loadPayouts(); loadOverview(); return; }
        const rd = e.target.closest('[data-rdm-dec]');
        if (rd) { const note = prompt('ملاحظة للاعب (اختياري):', '') || ''; try { await api('/api/admin/redemptions/' + rd.dataset.rdmId + '/decision', { method: 'POST', body: { status: rd.dataset.rdmDec, note } }); toast('تم تحديث الطلب'); loadEconomy(); } catch (err) { toast(err.message); } return; }
        const sp = e.target.closest('[data-spn-dec]');
        if (sp) { const note = prompt('ملاحظة للمعلن (اختياري):', '') || ''; try { await api('/api/admin/sponsors/' + sp.dataset.spnId + '/decision', { method: 'POST', body: { status: sp.dataset.spnDec, note } }); toast('تم تحديث طلب الرعاية'); loadEconomy(); } catch (err) { toast(err.message); } return; }
        const spDel = e.target.closest('[data-spn-del]');
        if (spDel && confirm('حذف طلب الرعاية نهائياً؟')) { try { await api('/api/admin/sponsors/' + spDel.dataset.spnDel, { method: 'DELETE' }); toast('تم حذف طلب الرعاية'); loadEconomy(); } catch (err) { toast(err.message); } return; }
        const rwd = e.target.closest('[data-rw-del]');
        if (rwd && confirm('حذف الجائزة من المتجر؟')) { await api('/api/admin/rewards/' + rwd.dataset.rwDel, { method: 'DELETE' }); loadEconomy(); }
      });

      $('admPrevClose').addEventListener('click', () => { $('admPrevModal').classList.remove('open'); $('admPrevFrame').src = 'about:blank'; });

      let adImgBlob = null;
      let adImgName = 'ad.webp';
      $('adType').addEventListener('change', () => {
        const isCode = $('adType').value === 'adsense';
        $('adImageFields').style.display = isCode ? 'none' : 'block';
        $('adCodeFields').style.display = isCode ? 'block' : 'none';
      });
      $('adImgFile').addEventListener('change', async () => {
        adImgBlob = null;
        adImgName = 'ad.webp';
        const f = $('adImgFile').files[0];
        if (!f) { $('adImgPrev').style.display = 'none'; return; }
        const u = URL.createObjectURL(f); $('adImgPrev').src = u; $('adImgPrev').style.display = 'block';
        const isGif = f.type === 'image/gif' || /\.gif$/i.test(f.name || '');
        if (isGif) {
          adImgName = f.name || 'ad.gif';
          try {
            const buf = await f.arrayBuffer();
            adImgBlob = new Blob([buf], { type: 'image/gif' });
          } catch {}
          return;
        }
        try {
          const img = new Image(); img.src = u;
          await new Promise((r, j) => { img.onload = r; img.onerror = j; });
          const sc = Math.min(1, 960 / img.width);
          const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          const b = await new Promise((r) => c.toBlob(r, 'image/webp', 0.8));
          if (b) { adImgBlob = b; adImgName = 'ad.webp'; }
        } catch {}
      });
      $('adForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = $('adSaveBtn'); btn.disabled = true;
        try {
          let imageUrl = '';
          const adType = $('adType').value;
          if (adType === 'image' && (adImgBlob || $('adImgFile').files[0])) {
            const fd = new FormData();
            if (adImgBlob) {
              fd.append('file', adImgBlob, adImgName || 'ad.gif');
            } else {
              const f = $('adImgFile').files[0];
              fd.append('file', new Blob([await f.arrayBuffer()], { type: f.type || 'image/png' }), f.name || 'ad.png');
            }
            const up = await api('/api/admin/upload/ad-image', { method: 'POST', isForm: true, body: fd });
            imageUrl = up.url || '';
          }
          await api('/api/admin/ads', {
            method: 'POST',
            body: { adType, placement: $('adPlacement').value, title: $('adTitle').value, description: $('adDesc').value, ctaText: $('adCtaText').value, ctaUrl: $('adCtaUrl').value, imageUrl, htmlCode: $('adHtmlCode').value }
          });
          $('adForm').reset(); $('adImageFields').style.display = 'block'; $('adCodeFields').style.display = 'none'; $('adImgPrev').style.display = 'none'; adImgBlob = null;
          toast('تم نشر الإعلان بنجاح'); loadAds();
        } catch (err) { toast(err.message); }
        finally { btn.disabled = false; }
      });

      // Initial load: only overview + active tab (reviews)
      loadOverview();
      loadTab('reviews');
    })();
  `;

  return renderLayout({ title: 'لوحة الإدارة', active: 'home', bodyHtml: body, pageScript: script });
}
