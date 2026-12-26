// src/pages/admin.js — El-Kafi Games v6 Hidden Admin Console (Users + Live Games + Challenges + AI Review + Broadcast + SVG Charts)
import { renderLayout } from '../layout.js';

export function renderAdminPage() {
  const body = `
    <div id="adminApp">
      <div class="row" style="justify-content:space-between;margin-bottom:12px;">
        <div>
          <h1 style="font-size:21px;font-weight:900;">لوحة الإدارة v6</h1>
          <div style="font-size:12.5px;color:var(--muted);">مراجعة الألعاب، إدارة المستخدمين والألعاب الحية، التحديات، الإعلانات، والتقارير.</div>
        </div>
        <a class="btn btn-soft btn-sm" href="/api/admin/backup" target="_blank" rel="noopener">نسخة احتياطية JSON</a>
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
          <span class="badge badge-danger" id="openErrBadge" style="display:none;">0 أخطاء</span>
        </div>
        <svg id="adminChartSvg" viewBox="0 0 100 105" preserveAspectRatio="none" style="width:100%;height:110px;"></svg>
      </div>

      <div class="tabs" id="adminTabs">
        <button class="tab-btn active" type="button" data-tab="reviews">المراجعة</button>
        <button class="tab-btn" type="button" data-tab="games">الألعاب</button>
        <button class="tab-btn" type="button" data-tab="users">المستخدمون</button>
        <button class="tab-btn" type="button" data-tab="challenges">التحديات</button>
        <button class="tab-btn" type="button" data-tab="tournaments">البطولات</button>
        <button class="tab-btn" type="button" data-tab="devreqs">طلبات المطورين</button>
        <button class="tab-btn" type="button" data-tab="reports">البلاغات</button>
        <button class="tab-btn" type="button" data-tab="ads">الإعلانات</button>
        <button class="tab-btn" type="button" data-tab="payouts">المدفوعات</button>
        <button class="tab-btn" type="button" data-tab="economy">الاقتصاد والرعاة</button>
        <button class="tab-btn" type="button" data-tab="chat">الدردشة</button>
        <button class="tab-btn" type="button" data-tab="settings">الإعدادات</button>
      </div>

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

      <section class="tab-panel" id="tab-games">
        <div id="allGamesList" style="display:flex;flex-direction:column;gap:10px;"><div class="empty">جاري التحميل...</div></div>
      </section>

      <section class="tab-panel" id="tab-users">
        <form id="userSearchForm" class="row" style="margin-bottom:12px;">
          <input class="input" id="userSearchInput" placeholder="ابحث بالاسم أو البريد..." style="flex:1;min-width:180px;" />
          <button class="btn btn-primary btn-sm" type="submit">بحث</button>
        </form>
        <div id="usersList" style="display:flex;flex-direction:column;gap:9px;"><div class="empty">جاري التحميل...</div></div>
      </section>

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

      <section class="tab-panel" id="tab-devreqs">
        <div id="devReqsList" style="display:flex;flex-direction:column;gap:10px;"><div class="empty">جاري التحميل...</div></div>
      </section>

      <section class="tab-panel" id="tab-reports">
        <div id="reportsList" style="display:flex;flex-direction:column;gap:10px;"><div class="empty">جاري التحميل...</div></div>
      </section>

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
                <div class="field"><label>صورة الإعلان</label><input class="input" id="adImgFile" type="file" accept="image/*" /><img id="adImgPrev" alt="" style="display:none;margin-top:8px;max-height:130px;border-radius:12px;object-fit:cover;width:100%;" /></div>
              </div>
              <div id="adCodeFields" style="display:none;">
                <div class="field"><label>كود AdSense / HTML</label><textarea class="textarea" id="adHtmlCode" dir="ltr"></textarea></div>
              </div>
              <button class="btn btn-primary" type="submit" id="adSaveBtn" style="width:100%;">نشر الإعلان</button>
            </form>
          </div>
          <div class="card">
            <h2 style="font-size:15.5px;font-weight:900;margin-bottom:8px;">ملاحظات سريعة</h2>
            <p style="font-size:12.5px;color:var(--muted);line-height:1.8;">• الإعلانات المخصصة محمية من روابط XSS وتُحسب تلقائياً بالظهور والنقرات وCTR%.<br>• الفواصل الإعلانية والإعلانات بمكافأة محمية بفحص جلسة اللعب وسقف يومي لمنع التلاعب بالأرباح.</p>
          </div>
        </div>
        <div id="adsList" style="display:flex;flex-direction:column;gap:10px;"><div class="empty">لا توجد إعلانات</div></div>
      </section>

      <section class="tab-panel" id="tab-payouts">
        <div id="payoutsList" style="display:flex;flex-direction:column;gap:10px;"><div class="empty">جاري التحميل...</div></div>
      </section>

      <section class="tab-panel" id="tab-chat">
        <div id="admChatList" style="display:flex;flex-direction:column;gap:8px;"><div class="empty">جاري التحميل...</div></div>
      </section>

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
        <div class="grid-2">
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
      </section>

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
              <div style="border-top:1px solid var(--border);margin:12px 0;padding-top:10px;">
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
                <div class="field"><label>Telegram Chat ID لقناة/مجموعة البطولات (اختياري — إذا تركته فارغاً سيستخدم Chat ID الإدارة)</label><input class="input" id="setTgTrnChat" dir="ltr" placeholder="@your_channel أو -100..." /></div>
                <div style="font-size:11.5px;color:var(--muted);margin-bottom:10px;">💡 بعد حفظ التوكن اضغط <strong>«تفعيل أوامر البوت»</strong> لتعمل أوامر <code>/tournaments</code> و<code>/top</code> و<code>/games</code> و<code>/me</code> و<code>/link</code> و<code>/chatid</code> داخل بوتك مباشرة!</div>
              </div>
              <div style="border-top:1px solid var(--border);margin:12px 0;padding-top:10px;">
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
            <div class="card">
              <h2 style="font-size:15.5px;font-weight:900;margin-bottom:8px;">سجل التدقيق (Audit Log)</h2>
              <div id="auditList" style="display:flex;flex-direction:column;gap:6px;max-height:260px;overflow-y:auto;font-size:12px;"></div>
            </div>
          </div>
        </div>
      </section>
    </div>

    <div class="modal-bg" id="admPrevModal">
      <div class="modal-box" style="max-width:920px;">
        <div class="row" style="justify-content:space-between;margin-bottom:10px;">
          <strong id="admPrevTitle">تجربة اللعبة في العزل</strong>
          <button class="btn btn-danger btn-xs" type="button" id="admPrevClose">إغلاق</button>
        </div>
        <iframe id="admPrevFrame" style="width:100%;height:520px;border:0;border-radius:12px;background:#000;" sandbox="allow-scripts allow-same-origin allow-pointer-lock"></iframe>
      </div>
    </div>
  `;

  const script = `
    (async function () {
      const $ = (id) => document.getElementById(id);

      document.querySelectorAll('#adminTabs .tab-btn').forEach((b) => {
        b.addEventListener('click', () => {
          document.querySelectorAll('#adminTabs .tab-btn').forEach((x) => x.classList.toggle('active', x === b));
          document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === 'tab-' + b.dataset.tab));
        });
      });

      $('tplChips').addEventListener('click', (e) => {
        const b = e.target.closest('[data-tpl]');
        if (b) { $('quickNote').value = b.dataset.tpl; window.ekgToast('تم إدراج القالب'); }
      });

      async function loadUsers(q = '') {
        const d = await window.ekgApi('/api/admin/users' + (q ? '?q=' + encodeURIComponent(q) : '')).catch(() => ({ users: [] }));
        const list = d.users || [];
        $('usersList').innerHTML = list.length ? list.map((u) =>
          '<div class="card"><div class="row" style="justify-content:space-between;">' +
          '<div><strong>' + window.ekgEsc(u.display_name || 'لاعب') + '</strong> <span class="badge badge-gold">' + window.ekgEsc(u.role) + '</span>' +
          (u.is_suspended ? ' <span class="badge badge-danger">محظور</span>' : '') +
          '<div style="font-size:12px;color:var(--muted);">' + window.ekgEsc(u.email) + ' • ' + (u.xp || 0) + ' XP</div></div>' +
          (u.role !== 'admin' ? '<div class="row">' +
            '<button class="btn btn-soft btn-xs" type="button" data-urole="' + (u.role === 'dev' ? 'player' : 'dev') + '" data-uid="' + u.id + '">' + (u.role === 'dev' ? 'إرجاع لاعب' : 'ترقية مطور') + '</button>' +
            '<button class="btn ' + (u.is_suspended ? 'btn-ok' : 'btn-danger') + ' btn-xs" type="button" data-ususp="' + (u.is_suspended ? '0' : '1') + '" data-uid="' + u.id + '">' + (u.is_suspended ? 'فك الحظر' : 'حظر') + '</button>' +
          '</div>' : '') + '</div></div>'
        ).join('') : '<div class="card empty">لا يوجد مستخدمون</div>';
      }

      async function loadAll() {
        const [ov, rv, dr, rp, po, st, au, gm, adRes, chRes, chatRes, trnRes] = await Promise.all([
          window.ekgApi('/api/admin/overview').catch(() => ({ stats: {}, daily: [] })),
          window.ekgApi('/api/admin/reviews').catch(() => ({ reviews: [] })),
          window.ekgApi('/api/admin/developer-requests').catch(() => ({ requests: [] })),
          window.ekgApi('/api/admin/reports').catch(() => ({ reports: [] })),
          window.ekgApi('/api/admin/payouts').catch(() => ({ payouts: [] })),
          window.ekgApi('/api/admin/settings').catch((err) => { if (err && err.message) window.ekgToast(err.message); return { settings: {} }; }),
          window.ekgApi('/api/admin/audit').catch(() => ({ logs: [] })),
          window.ekgApi('/api/admin/games').catch(() => ({ games: [] })),
          window.ekgApi('/api/admin/ads').catch(() => ({ ads: [] })),
          window.ekgApi('/api/admin/challenges').catch(() => ({ challenges: [] })),
          window.ekgApi('/api/admin/chat').catch(() => ({ messages: [] })),
          window.ekgApi('/api/admin/tournaments').catch(() => ({ tournaments: [] }))
        ]);

        const s = ov.stats || {};
        $('aKpiGames').textContent = s.games || 0;
        $('aKpiLive').textContent = s.liveGames || 0;
        $('aKpiPending').textContent = s.pendingReviews || 0;
        $('aKpiReports').textContent = s.openReports || 0;
        $('aKpiUsers').textContent = s.users || 0;
        $('aKpiRev').textContent = '$' + Number(s.grossRevenueUsd || 0).toFixed(2);
        if (s.openErrors > 0) {
          $('openErrBadge').style.display = 'inline-flex';
          $('openErrBadge').textContent = s.openErrors + ' أخطاء مفتوحة';
        }
        const daily = ov.daily || [];
        if (daily.length) {
          $('adminChartCard').style.display = 'block';
          const maxP = Math.max(1, ...daily.map((x) => Number(x.plays || 0)));
          $('adminChartSvg').innerHTML = daily.map((x, i) => {
            const h = Math.max(4, Math.round((Number(x.plays || 0) / maxP) * 90));
            return '<rect x="' + (i * (100 / daily.length) + 0.5) + '%" y="' + (100 - h) + '" width="' + Math.max(2, (88 / daily.length)) + '%" height="' + h + '" rx="3" fill="#d4a853"><title>' + x.day + ': ' + x.plays + ' جلسة</title></rect>';
          }).join('');
        }

        const reviews = rv.reviews || [];
        $('reviewsList').innerHTML = reviews.length ? reviews.map((r) =>
          '<div class="card"><div class="row" style="justify-content:space-between;align-items:flex-start;">' +
          '<div class="row" style="flex:1;min-width:220px;">' +
          (r.thumbnail_url ? '<img src="' + window.ekgEsc(r.thumbnail_url) + '" alt="" style="width:72px;height:50px;object-fit:cover;border-radius:12px;" />' : '') +
          '<div><strong>' + window.ekgEsc(r.title_ar) + '</strong> <span class="badge badge-gold">v' + window.ekgEsc(r.version_tag) + '</span>' +
          '<div style="font-size:12px;color:var(--muted);">' + window.ekgEsc(r.developer_email) + ' • ' + (r.bundle_size_kb || 0) + ' KB</div></div></div>' +
          '<div class="row">' +
          '<button class="btn btn-cyan btn-xs" type="button" data-ai-mod="' + window.ekgEsc((r.title_ar + ' - ' + (r.description_ar || '')).slice(0, 400)) + '">فحص AI</button>' +
          '<button class="btn btn-soft btn-xs" type="button" data-prev="' + r.version_id + '">تجربة</button>' +
          '<button class="btn btn-ok btn-xs" type="button" data-dec="approved" data-ver="' + r.version_id + '">نشر</button>' +
          '<button class="btn btn-soft btn-xs" type="button" data-dec="changes_requested" data-ver="' + r.version_id + '">تعديل</button>' +
          '<button class="btn btn-danger btn-xs" type="button" data-dec="rejected" data-ver="' + r.version_id + '">رفض</button>' +
          '</div></div>' +
          (r.description_ar ? '<p style="font-size:12.5px;color:var(--muted);margin-top:8px;">' + window.ekgEsc(r.description_ar) + '</p>' : '') + '</div>'
        ).join('') : '<div class="card empty">لا توجد ألعاب بانتظار المراجعة</div>';

        const gamesList = gm.games || [];
        $('allGamesList').innerHTML = gamesList.length ? gamesList.map((g) =>
          '<div class="card"><div class="row" style="justify-content:space-between;">' +
          '<div><strong>' + window.ekgEsc(g.title_ar) + '</strong> <span class="badge ' + (g.status === 'live' ? 'badge-ok' : 'badge-warn') + '">' + window.ekgEsc(g.status) + '</span>' +
          '<div style="font-size:12px;color:var(--muted);">' + (g.plays_count || 0) + ' جلسة • المطور: ' + window.ekgEsc(g.developer_name || '') + ' • أخطاء: ' + (g.open_errors || 0) + '</div></div>' +
          '<div class="row">' +
          '<button class="btn btn-soft btn-xs" type="button" data-gfeat="' + g.id + '">تمييز ⭐</button>' +
          '<button class="btn ' + (g.status === 'live' ? 'btn-danger' : 'btn-ok') + ' btn-xs" type="button" data-gstat="' + (g.status === 'live' ? 'suspended' : 'live') + '" data-gid="' + g.id + '">' + (g.status === 'live' ? 'إيقاف' : 'تفعيل') + '</button>' +
          '<button class="btn btn-danger btn-xs" type="button" data-gdel="' + g.id + '">حذف</button>' +
          '</div></div></div>'
        ).join('') : '<div class="card empty">لا توجد ألعاب</div>';

        const chs = chRes.challenges || [];
        $('challengesList').innerHTML = chs.length ? chs.map((c) =>
          '<div class="card"><div class="row" style="justify-content:space-between;">' +
          '<div><strong>' + window.ekgEsc(c.title_ar) + '</strong> <span class="badge badge-gold">+' + c.xp_reward + ' XP</span>' +
          '<div style="font-size:12px;color:var(--muted);">' + window.ekgEsc(c.challenge_type) + ' • هدف: ' + c.target_value + '</div></div>' +
          '<div class="row">' +
          '<button class="btn ' + (c.is_active ? 'btn-soft' : 'btn-ok') + ' btn-xs" type="button" data-chtog="' + (c.is_active ? '0' : '1') + '" data-id="' + c.id + '">' + (c.is_active ? 'إيقاف' : 'تفعيل') + '</button>' +
          '<button class="btn btn-danger btn-xs" type="button" data-chdel="' + c.id + '">حذف</button>' +
          '</div></div></div>'
        ).join('') : '<div class="card empty">لا توجد تحديات</div>';

        const reqs = dr.requests || [];
        $('devReqsList').innerHTML = reqs.length ? reqs.map((q) =>
          '<div class="card"><div class="row" style="justify-content:space-between;">' +
          '<div><strong>' + window.ekgEsc(q.studio_name) + '</strong> <span class="badge">' + window.ekgEsc(q.status) + '</span>' +
          '<div style="font-size:12px;color:var(--muted);">' + window.ekgEsc(q.email) + ' — ' + window.ekgEsc(q.reason) + '</div></div>' +
          (q.status === 'pending' ? '<div class="row"><button class="btn btn-ok btn-xs" type="button" data-dr="approved" data-id="' + q.id + '">قبول</button><button class="btn btn-danger btn-xs" type="button" data-dr="rejected" data-id="' + q.id + '">رفض</button></div>' : '') +
          '</div></div>'
        ).join('') : '<div class="card empty">لا توجد طلبات مطورين</div>';

        const reps = rp.reports || [];
        $('reportsList').innerHTML = reps.length ? reps.map((p) =>
          '<div class="card"><div class="row" style="justify-content:space-between;">' +
          '<div><strong>' + window.ekgEsc(p.title_ar || p.game_id) + '</strong> <span class="badge badge-danger">' + window.ekgEsc(p.reason) + '</span>' +
          '<div style="font-size:12px;color:var(--muted);">' + window.ekgEsc(p.details || 'بدون تفاصيل') + '</div></div>' +
          (p.status === 'open' ? '<div class="row"><button class="btn btn-ok btn-xs" type="button" data-rep="resolved" data-id="' + p.id + '">تم الحل</button><button class="btn btn-soft btn-xs" type="button" data-rep="dismissed" data-id="' + p.id + '">تجاهل</button></div>' : '<span class="badge">' + window.ekgEsc(p.status) + '</span>') +
          '</div></div>'
        ).join('') : '<div class="card empty">لا توجد بلاغات</div>';

        const pays = po.payouts || [];
        $('payoutsList').innerHTML = pays.length ? pays.map((p) =>
          '<div class="card"><div class="row" style="justify-content:space-between;">' +
          '<div><strong>$' + p.amount_usd + ' — ' + window.ekgEsc(p.display_name) + '</strong>' +
          '<div style="font-size:12px;color:var(--muted);">' + window.ekgEsc(p.method) + ' • ' + window.ekgEsc(p.destination) + '</div></div>' +
          '<div class="row">' +
          (p.status === 'pending' ? '<button class="btn btn-ok btn-xs" type="button" data-pay="paid" data-id="' + p.id + '">تم الدفع</button><button class="btn btn-danger btn-xs" type="button" data-pay="rejected" data-id="' + p.id + '">رفض</button>' : '<span class="badge">' + window.ekgEsc(p.status) + '</span>') +
          '</div></div></div>'
        ).join('') : '<div class="card empty">لا توجد طلبات سحب</div>';

        const msgs = chatRes.messages || [];
        $('admChatList').innerHTML = msgs.length ? msgs.map((m) =>
          '<div class="card" style="padding:10px 12px;"><div class="row" style="justify-content:space-between;">' +
          '<div style="font-size:12.5px;"><strong>' + window.ekgEsc(m.display_name) + '</strong> <span class="badge">' + window.ekgEsc(m.room) + '</span>: ' + window.ekgEsc(m.message) + '</div>' +
          '<button class="btn btn-danger btn-xs" type="button" data-chatdel="' + m.id + '">حذف</button></div></div>'
        ).join('') : '<div class="card empty">لا توجد رسائل</div>';

        const cfg = st.settings || {};
        $('setFeatured').innerHTML = '<option value="">تلقائي (الأكثر لعباً)</option>' +
          gamesList.filter((g) => g.status === 'live').map((g) => '<option value="' + g.id + '">' + window.ekgEsc(g.title_ar) + '</option>').join('');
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
        $('setBankily').value = cfg.pay_bankily_number || '';
        $('setSedad').value = cfg.pay_sedad_number || '';
        $('setMasrvi').value = cfg.pay_masrvi_number || '';
        $('setMruRate').value = cfg.mru_per_usd || '40';
        $('setRefInv').value = cfg.referral_bonus_coins || '40';
        $('setRefFr').value = cfg.referral_invitee_coins || '20';
        loadEconomy();
        $('trnGame').innerHTML = gamesList.filter((g) => g.status === 'live').map((g) => '<option value="' + g.id + '">' + window.ekgEsc(g.title_ar) + '</option>').join('');
        const trns = (trnRes && trnRes.tournaments) || [];
        $('admTrnList').innerHTML = trns.length ? trns.map((t) =>
          '<div class="card"><div class="row" style="justify-content:space-between;">' +
          '<div><strong>🏆 ' + window.ekgEsc(t.title_ar) + '</strong> <span class="badge ' + (t.status === 'active' ? 'badge-ok' : '') + '">' + (t.status === 'active' ? 'نشطة' : 'منتهية') + '</span>' +
          '<div style="font-size:12px;color:var(--muted);">' + window.ekgEsc(t.game_title || '') + ' • ' + (t.players_count || 0) + ' مشارك • +' + t.xp_reward + ' XP</div></div>' +
          '<div class="row">' +
          (t.status === 'active' ? '<button class="btn btn-cyan btn-xs" type="button" data-trnann="' + t.id + '">📣 تلجرام</button><button class="btn btn-ok btn-xs" type="button" data-trnend="' + t.id + '">إنهاء وتتويج</button>' : '') +
          '<button class="btn btn-danger btn-xs" type="button" data-trndel="' + t.id + '">حذف</button></div></div></div>'
        ).join('') : '<div class="card empty">لا توجد بطولات بعد</div>';

        const adsArr = (adRes && adRes.ads) || [];
        const plMap = { all: 'كل الأماكن', interstitial: 'فاصل إعلاني', rewarded: 'بمكافأة', banner_home: 'بانر الرئيسية', banner_play: 'بانر اللعبة' };
        $('adsList').innerHTML = adsArr.length ? adsArr.map((a) => {
          const ctr = a.impressions ? ((a.clicks / a.impressions) * 100).toFixed(1) : '0.0';
          return '<div class="card"><div class="row" style="justify-content:space-between;align-items:flex-start;">' +
            '<div class="row" style="flex:1;min-width:220px;">' + (a.image_url ? '<img src="' + window.ekgEsc(a.image_url) + '" alt="" style="width:74px;height:52px;object-fit:cover;border-radius:10px;" />' : '') +
            '<div><strong>' + window.ekgEsc(a.title) + '</strong> <span class="badge badge-gold">' + (plMap[a.placement] || a.placement) + '</span>' +
            '<div style="font-size:12px;color:var(--muted);">ظهور: ' + (a.impressions || 0) + ' • نقرات: ' + (a.clicks || 0) + ' • CTR: ' + ctr + '%</div></div></div>' +
            '<div class="row"><button class="btn ' + (a.is_active ? 'btn-soft' : 'btn-ok') + ' btn-xs" type="button" data-adtoggle="' + (a.is_active ? '0' : '1') + '" data-id="' + a.id + '">' + (a.is_active ? 'إيقاف' : 'تفعيل') + '</button>' +
            '<button class="btn btn-danger btn-xs" type="button" data-addel="' + a.id + '">حذف</button></div></div></div>';
        }).join('') : '<div class="card empty">لا توجد إعلانات</div>';

        const logs = au.logs || [];
        $('auditList').innerHTML = logs.length ? logs.map((l) =>
          '<div style="padding:6px 9px;border-radius:8px;background:var(--surface-2);"><strong>' + window.ekgEsc(l.action) + '</strong> • ' + window.ekgEsc(l.target_type) + ' • ' + window.ekgTimeAgo(l.created_at) + '</div>'
        ).join('') : '<div class="empty">السجل فارغ</div>';

        loadUsers();
      }

      $('userSearchForm').addEventListener('submit', (e) => { e.preventDefault(); loadUsers($('userSearchInput').value.trim()); });
      $('chForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await window.ekgApi('/api/admin/challenges', {
          method: 'POST',
          body: { titleAr: $('chTitle').value, descriptionAr: $('chDesc').value, challengeType: $('chType').value, targetValue: Number($('chTarget').value), xpReward: Number($('chXp').value), durationDays: Number($('chDays').value) }
        });
        $('chForm').reset(); window.ekgToast('تم نشر التحدي'); loadAll();
      });
      $('trnForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const r = await window.ekgApi('/api/admin/tournaments', {
            method: 'POST',
            body: {
              titleAr: $('trnTitle').value,
              gameId: $('trnGame').value,
              prizeText: $('trnPrize').value,
              xpReward: Number($('trnXp').value),
              durationDays: Number($('trnDays').value),
              announceTelegram: $('trnAnnounceTg').checked
            }
          });
          $('trnForm').reset(); $('trnAnnounceTg').checked = true;
          window.ekgToast(r.telegramSent ? 'تم إطلاق البطولة وإعلانها على تلجرام! ✅' : 'تم إطلاق البطولة!');
          loadAll();
        } catch (err) { window.ekgToast(err.message); }
      });
      $('setupTgWebhookBtn').addEventListener('click', async () => {
        const btn = $('setupTgWebhookBtn'); btn.disabled = true; btn.textContent = 'جاري التفعيل...';
        try {
          const r = await window.ekgApi('/api/admin/telegram/setup-webhook', { method: 'POST' });
          window.ekgToast('تم تفعيل أوامر البوت @' + (r.botUsername || '') + ' بنجاح! ✅');
        } catch (err) { window.ekgToast(err.message); }
        finally { btn.disabled = false; btn.textContent = 'تفعيل أوامر البوت'; }
      });
      $('testWebhookBtn').addEventListener('click', async () => {
        try {
          const r = await window.ekgApi('/api/admin/webhook/test', { method: 'POST' });
          window.ekgToast(r.sent ? 'تم إرسال التنبيه التجريبي بنجاح! ✅' : 'احفظ رابط Discord أو Telegram أولاً');
        } catch (err) { window.ekgToast(err.message); }
      });
      $('broadcastForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const r = await window.ekgApi('/api/admin/notifications/broadcast', { method: 'POST', body: { title: $('bcTitle').value, body: $('bcBody').value, link: $('bcLink').value } });
        $('broadcastForm').reset(); window.ekgToast('تم إرسال الإشعار لـ ' + (r.sent || 0) + ' مستخدم');
      });

      document.addEventListener('click', async (e) => {
        const ta = e.target.closest('[data-trnann]');
        if (ta) {
          try { await window.ekgApi('/api/admin/tournaments/' + ta.dataset.trnann + '/announce', { method: 'POST' }); window.ekgToast('تم إرسال إعلان البطولة إلى تلجرام! 📣'); }
          catch (err) { window.ekgToast(err.message); }
          return;
        }
        const te = e.target.closest('[data-trnend]');
        if (te && confirm('إنهاء البطولة وتتويج المراكز الـ 3 الأولى؟')) {
          const r = await window.ekgApi('/api/admin/tournaments/' + te.dataset.trnend + '/end', { method: 'POST' });
          window.ekgToast('تم تتويج ' + ((r.winners || []).length) + ' فائزين وإشعارهم!'); loadAll(); return;
        }
        const td = e.target.closest('[data-trndel]');
        if (td && confirm('حذف البطولة نهائياً؟')) {
          await window.ekgApi('/api/admin/tournaments/' + td.dataset.trndel, { method: 'DELETE' });
          window.ekgToast('تم حذف البطولة'); loadAll(); return;
        }
        const aiM = e.target.closest('[data-ai-mod]');
        if (aiM) {
          try {
            const r = await window.ekgApi('/api/admin/ai/moderate', { method: 'POST', body: { text: aiM.dataset.aiMod } });
            alert('تقييم AI:\\n' + r.verdict);
          } catch (err) { window.ekgToast(err.message); }
          return;
        }
        const prev = e.target.closest('[data-prev]');
        if (prev) {
          const d = await window.ekgApi('/api/admin/reviews/' + prev.dataset.prev + '/preview');
          $('admPrevTitle').textContent = (d.titleAr || 'معاينة') + ' (v' + (d.versionTag || '') + ')';
          $('admPrevFrame').src = d.previewUrl; $('admPrevModal').classList.add('open'); return;
        }
        const dec = e.target.closest('[data-dec]');
        if (dec) {
          await window.ekgApi('/api/admin/reviews/' + dec.dataset.ver + '/decision', { method: 'POST', body: { decision: dec.dataset.dec, note: $('quickNote').value } });
          $('quickNote').value = ''; window.ekgToast('تم تنفيذ القرار وإشعار المطور'); loadAll(); return;
        }
        const ur = e.target.closest('[data-urole]');
        if (ur) { await window.ekgApi('/api/admin/users/' + ur.dataset.uid, { method: 'PUT', body: { role: ur.dataset.urole } }); window.ekgToast('تم تحديث الدور'); loadUsers(); return; }
        const us = e.target.closest('[data-ususp]');
        if (us) { await window.ekgApi('/api/admin/users/' + us.dataset.uid, { method: 'PUT', body: { isSuspended: us.dataset.ususp === '1' } }); window.ekgToast('تم تحديث حالة المستخدم'); loadUsers(); return; }
        const gf = e.target.closest('[data-gfeat]');
        if (gf) { await window.ekgApi('/api/admin/games/' + gf.dataset.gfeat, { method: 'PUT', body: { featured: true } }); window.ekgToast('تم تعيينها كلعبة مميزة'); loadAll(); return; }
        const gs = e.target.closest('[data-gstat]');
        if (gs) { await window.ekgApi('/api/admin/games/' + gs.dataset.gid, { method: 'PUT', body: { status: gs.dataset.gstat } }); window.ekgToast('تم تحديث حالة اللعبة'); loadAll(); return; }
        const gd = e.target.closest('[data-gdel]');
        if (gd && confirm('حذف اللعبة نهائياً؟')) { await window.ekgApi('/api/admin/games/' + gd.dataset.gdel, { method: 'DELETE' }); window.ekgToast('تم حذف اللعبة'); loadAll(); return; }
        const ct = e.target.closest('[data-chtog]');
        if (ct) { await window.ekgApi('/api/admin/challenges/' + ct.dataset.id, { method: 'PUT', body: { isActive: ct.dataset.chtog === '1' } }); loadAll(); return; }
        const cd = e.target.closest('[data-chdel]');
        if (cd) { await window.ekgApi('/api/admin/challenges/' + cd.dataset.id, { method: 'DELETE' }); loadAll(); return; }
        const chd = e.target.closest('[data-chatdel]');
        if (chd) { await window.ekgApi('/api/admin/chat/' + chd.dataset.chatdel, { method: 'DELETE' }); loadAll(); return; }
        const dr = e.target.closest('[data-dr]');
        if (dr) {
          const note = prompt('ملاحظة اختيارية للمطور:', '') || '';
          await window.ekgApi('/api/admin/developer-requests/' + dr.dataset.id, { method: 'PUT', body: { status: dr.dataset.dr, note } });
          window.ekgToast('تم تحديث طلب المطور وإشعاره'); loadAll(); return;
        }
        const rp = e.target.closest('[data-rep]');
        if (rp) { await window.ekgApi('/api/admin/reports/' + rp.dataset.id, { method: 'PUT', body: { status: rp.dataset.rep } }); window.ekgToast('تم تحديث البلاغ'); loadAll(); return; }
        const adT = e.target.closest('[data-adtoggle]');
        if (adT) { await window.ekgApi('/api/admin/ads/' + adT.dataset.id, { method: 'PUT', body: { isActive: adT.dataset.adtoggle === '1' } }); loadAll(); return; }
        const adD = e.target.closest('[data-addel]');
        if (adD && confirm('حذف الإعلان نهائياً؟')) { await window.ekgApi('/api/admin/ads/' + adD.dataset.addel, { method: 'DELETE' }); loadAll(); return; }
        const pay = e.target.closest('[data-pay]');
        if (pay) {
          const note = prompt('ملاحظة التحويل (اختياري):', '') || '';
          await window.ekgApi('/api/admin/payouts/' + pay.dataset.id, { method: 'PUT', body: { status: pay.dataset.pay, note } });
          window.ekgToast('تم تحديث حالة الدفع'); loadAll();
        }
      });

      $('admPrevClose').addEventListener('click', () => { $('admPrevModal').classList.remove('open'); $('admPrevFrame').src = 'about:blank'; });

      $('settingsForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await window.ekgApi('/api/admin/settings', {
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
              pay_bankily_number: $('setBankily').value.trim(),
              pay_sedad_number: $('setSedad').value.trim(),
              pay_masrvi_number: $('setMasrvi').value.trim(),
              mru_per_usd: $('setMruRate').value.trim(),
              referral_bonus_coins: $('setRefInv').value.trim(),
              referral_invitee_coins: $('setRefFr').value.trim()
            }
          });
          window.ekgToast('تم حفظ إعدادات المنصة');
        } catch (err) { window.ekgToast(err.message); }
      });

      // V10: Economy, Rewards, Sponsors & Real Settlements
      async function loadEconomy() {
        try {
          const [rw, rd, sp, st, sum] = await Promise.all([
            window.ekgApi('/api/admin/rewards').catch(() => ({ items: [] })),
            window.ekgApi('/api/admin/redemptions').catch(() => ({ redemptions: [] })),
            window.ekgApi('/api/admin/sponsors').catch(() => ({ orders: [] })),
            window.ekgApi('/api/admin/settlements').catch(() => ({ settlements: [] })),
            window.ekgApi('/api/admin/economy/summary').catch(() => ({}))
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
            '<div class="row" style="justify-content:space-between;"><strong>' + window.ekgEsc(r.item_title) + '</strong><span class="badge">' + r.status + '</span></div>' +
            '<div style="color:var(--muted);">' + window.ekgEsc(r.display_name || '') + ' • ' + r.coin_cost + ' كوينز • ' + window.ekgEsc(r.delivery_method + ' ' + r.destination) + '</div>' +
            (r.status === 'pending' ? '<div class="row" style="gap:6px;margin-top:6px;"><button class="btn btn-ok btn-xs" type="button" data-rdm-dec="approved" data-rdm-id="' + r.id + '">تم التنفيذ</button><button class="btn btn-danger btn-xs" type="button" data-rdm-dec="rejected" data-rdm-id="' + r.id + '">رفض وإرجاع</button></div>' : '') +
            '</div>'
          ).join('') : '<div class="empty">لا توجد طلبات استبدال</div>';

          const sps = sp.orders || [];
          $('admSponsorsList').innerHTML = sps.length ? sps.map((o) =>
            '<div style="padding:9px;border-radius:10px;background:var(--surface-2);font-size:12.5px;">' +
            '<div class="row" style="justify-content:space-between;"><strong>' + window.ekgEsc(o.title) + '</strong><span class="badge badge-gold">' + o.amount_mru + ' MRU • ' + o.status + '</span></div>' +
            '<div style="color:var(--muted);">' + window.ekgEsc(o.advertiser_name + ' (' + o.contact_phone + ') • ' + o.payment_method + ' TX:' + o.tx_ref) + '</div>' +
            (o.status === 'pending' ? '<div class="row" style="gap:6px;margin-top:6px;"><button class="btn btn-ok btn-xs" type="button" data-spn-dec="approved" data-spn-id="' + o.id + '">تأكيد وتفعيل</button><button class="btn btn-danger btn-xs" type="button" data-spn-dec="rejected" data-spn-id="' + o.id + '">رفض</button></div>' : '') +
            '</div>'
          ).join('') : '<div class="empty">لا توجد طلبات رعاية</div>';

          const rws = rw.items || [];
          $('admRewardsList').innerHTML = rws.map((it) =>
            '<div class="row" style="justify-content:space-between;padding:7px;border-radius:9px;background:var(--surface-2);font-size:12.5px;">' +
            '<span>' + window.ekgEsc(it.title_ar) + ' — ' + it.coin_cost + ' كوينز</span>' +
            '<button class="btn btn-danger btn-xs" type="button" data-rw-del="' + it.id + '">حذف</button></div>'
          ).join('');

          const stls = st.settlements || [];
          $('admSettlementsList').innerHTML = stls.length ? stls.map((x) =>
            '<div class="row" style="justify-content:space-between;padding:6px 8px;border-radius:8px;background:var(--surface-2);">' +
            '<span>' + window.ekgEsc(x.period_month) + ' • إيراد $' + Number(x.real_revenue_usd).toFixed(2) + '</span>' +
            '<span style="color:var(--ok);">للمطورين: $' + Number(x.dev_pool_usd).toFixed(2) + '</span></div>'
          ).join('') : '<div class="empty">لا توجد تسويات بعد</div>';
        } catch {}
      }
      $('rwForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await window.ekgApi('/api/admin/rewards', { method: 'POST', body: { titleAr: $('rwTitle').value, kind: $('rwKind').value, coinCost: Number($('rwCost').value), mruValue: Number($('rwMru').value), stock: Number($('rwStock').value) } });
          $('rwForm').reset(); window.ekgToast('تمت إضافة الجائزة للمتجر'); loadEconomy();
        } catch (err) { window.ekgToast(err.message); }
      });
      $('stlForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!confirm('توزيع حصة المطورين المؤكدة من هذا الإيراد الحقيقي؟')) return;
        try {
          const r = await window.ekgApi('/api/admin/settlements', { method: 'POST', body: { periodMonth: $('stlMonth').value, realRevenueUsd: Number($('stlAmount').value), notes: $('stlNotes').value } });
          $('stlForm').reset(); window.ekgToast('تمت التسوية! حصة المطورين: $' + r.devPoolUsd + ' (' + r.distributedDevs + ' مطور)'); loadEconomy();
        } catch (err) { window.ekgToast(err.message); }
      });
      document.addEventListener('click', async (e) => {
        const rd = e.target.closest('[data-rdm-dec]');
        if (rd) {
          const note = prompt('ملاحظة للاعب (اختياري):', '') || '';
          try { await window.ekgApi('/api/admin/redemptions/' + rd.dataset.rdmId + '/decision', { method: 'POST', body: { status: rd.dataset.rdmDec, note } }); window.ekgToast('تم تحديث الطلب'); loadEconomy(); }
          catch (err) { window.ekgToast(err.message); }
          return;
        }
        const sp = e.target.closest('[data-spn-dec]');
        if (sp) {
          const note = prompt('ملاحظة للمعلن (اختياري):', '') || '';
          try { await window.ekgApi('/api/admin/sponsors/' + sp.dataset.spnId + '/decision', { method: 'POST', body: { status: sp.dataset.spnDec, note } }); window.ekgToast('تم تحديث طلب الرعاية'); loadEconomy(); }
          catch (err) { window.ekgToast(err.message); }
          return;
        }
        const rwd = e.target.closest('[data-rw-del]');
        if (rwd && confirm('حذف الجائزة من المتجر؟')) {
          await window.ekgApi('/api/admin/rewards/' + rwd.dataset.rwDel, { method: 'DELETE' }); loadEconomy();
        }
      });

      let adImgBlob = null;
      $('adType').addEventListener('change', () => {
        const isCode = $('adType').value === 'adsense';
        $('adImageFields').style.display = isCode ? 'none' : 'block';
        $('adCodeFields').style.display = isCode ? 'block' : 'none';
      });
      $('adImgFile').addEventListener('change', async () => {
        adImgBlob = null;
        const f = $('adImgFile').files[0];
        if (!f) { $('adImgPrev').style.display = 'none'; return; }
        const u = URL.createObjectURL(f); $('adImgPrev').src = u; $('adImgPrev').style.display = 'block';
        try {
          const img = new Image(); img.src = u;
          await new Promise((r, j) => { img.onload = r; img.onerror = j; });
          const sc = Math.min(1, 960 / img.width);
          const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          const b = await new Promise((r) => c.toBlob(r, 'image/webp', 0.8));
          if (b) adImgBlob = b;
        } catch {}
      });
      $('adForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = $('adSaveBtn'); btn.disabled = true;
        try {
          let imageUrl = '';
          const adType = $('adType').value;
          if (adType === 'image' && $('adImgFile').files[0]) {
            const fd = new FormData();
            const f = $('adImgFile').files[0];
            fd.append('file', adImgBlob || new Blob([await f.arrayBuffer()], { type: f.type || 'image/png' }), adImgBlob ? 'ad.webp' : f.name);
            const up = await window.ekgApi('/api/admin/upload/ad-image', { method: 'POST', isForm: true, body: fd });
            imageUrl = up.url || '';
          }
          await window.ekgApi('/api/admin/ads', {
            method: 'POST',
            body: { adType, placement: $('adPlacement').value, title: $('adTitle').value, description: $('adDesc').value, ctaText: $('adCtaText').value, ctaUrl: $('adCtaUrl').value, imageUrl, htmlCode: $('adHtmlCode').value }
          });
          $('adForm').reset(); $('adImageFields').style.display = 'block'; $('adCodeFields').style.display = 'none'; $('adImgPrev').style.display = 'none'; adImgBlob = null;
          window.ekgToast('تم نشر الإعلان بنجاح'); loadAll();
        } catch (err) { window.ekgToast(err.message); }
        finally { btn.disabled = false; }
      });

      await loadAll();
    })();
  `;

  return renderLayout({ title: 'لوحة الإدارة', active: 'home', bodyHtml: body, pageScript: script });
}
