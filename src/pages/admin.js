// src/pages/admin.js — El-Kafi Games v5 Hidden Admin Console (Tabbed KPI Ops + Quick Templates + Reports Triage + Spotlight + Backup)
import { renderLayout } from '../layout.js';

export function renderAdminPage() {
  const body = `
    <div id="adminApp">
      <div class="row" style="justify-content:space-between;margin-bottom:12px;">
        <div>
          <h1 style="font-size:21px;font-weight:900;">لوحة الإدارة</h1>
          <div style="font-size:12.5px;color:var(--muted);">مراجعة الألعاب، اعتماد المطورين، معالجة البلاغات، والتحكم في الواجهة.</div>
        </div>
        <a class="btn btn-soft btn-sm" href="/api/admin/backup" target="_blank" rel="noopener">نسخة احتياطية JSON</a>
      </div>

      <div class="kpi-grid">
        <div class="kpi"><div class="kpi-val" id="aKpiGames">0</div><div class="kpi-lbl">الألعاب</div></div>
        <div class="kpi"><div class="kpi-val" id="aKpiPending">0</div><div class="kpi-lbl">قيد المراجعة</div></div>
        <div class="kpi"><div class="kpi-val" id="aKpiUsers">0</div><div class="kpi-lbl">المستخدمون</div></div>
        <div class="kpi"><div class="kpi-val" id="aKpiRev">$0.00</div><div class="kpi-lbl">إجمالي الإيرادات</div></div>
      </div>

      <div class="tabs" id="adminTabs">
        <button class="tab-btn active" type="button" data-tab="reviews">المراجعة</button>
        <button class="tab-btn" type="button" data-tab="devreqs">طلبات المطورين</button>
        <button class="tab-btn" type="button" data-tab="reports">البلاغات</button>
        <button class="tab-btn" type="button" data-tab="ads">الإعلانات</button>
        <button class="tab-btn" type="button" data-tab="payouts">المدفوعات</button>
        <button class="tab-btn" type="button" data-tab="settings">الإعدادات والسجل</button>
      </div>

      <section class="tab-panel active" id="tab-reviews">
        <div class="card" style="margin-bottom:12px;">
          <div style="font-size:12.5px;font-weight:800;color:var(--muted);margin-bottom:6px;">قوالب الرد السريع (تُنسخ تلقائياً لمربع الملاحظة):</div>
          <div class="row" id="tplChips">
            <button class="btn btn-soft btn-sm" type="button" data-tpl="الوصف قصير جداً، أضف طريقة اللعب والمميزات.">نقص وصف</button>
            <button class="btn btn-soft btn-sm" type="button" data-tpl="صورة الغلاف غير واضحة أو غير مناسبة للمقاس.">غلاف غير واضح</button>
            <button class="btn btn-soft btn-sm" type="button" data-tpl="اللعبة تظهر شاشة سوداء أو لا تعمل عند التشغيل.">عطل شاشة</button>
            <button class="btn btn-soft btn-sm" type="button" data-tpl="عناصر التحكم على الهاتف غير واضحة أو لا تستجيب.">تحكم غير واضح</button>
          </div>
          <input class="input" id="quickNote" placeholder="ملاحظة المراجعة الاختيارية (تصل للمطور)..." style="margin-top:8px;" />
        </div>
        <div id="reviewsList" style="display:flex;flex-direction:column;gap:12px;"><div class="empty">جاري التحميل...</div></div>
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
            <h2 style="font-size:15.5px;font-weight:900;margin-bottom:10px;">إضافة إعلان جديد (صورة + رابط أو Google AdSense)</h2>
            <form id="adForm">
              <div class="grid-2">
                <div class="field">
                  <label>نوع الإعلان</label>
                  <select class="select" id="adType">
                    <option value="image">إعلان مخصص (صورة + وصف + زر رابط)</option>
                    <option value="adsense">منصة إعلانات (Google AdSense / كود HTML)</option>
                  </select>
                </div>
                <div class="field">
                  <label>مكان الظهور</label>
                  <select class="select" id="adPlacement">
                    <option value="banner_home" selected>بانر في الرئيسية (يظهر فوراً)</option>
                    <option value="banner_play">بانر أسفل اللعبة (يظهر فوراً)</option>
                    <option value="all">في كل الأماكن (الرئيسية + اللعبة + الفاصل)</option>
                    <option value="interstitial">فاصل إعلاني بين الجولات (يحتاج PlaySDK)</option>
                    <option value="rewarded">إعلان بمكافأة (يحتاج PlaySDK)</option>
                  </select>
                </div>
              </div>
              <div class="field"><label>عنوان الإعلان</label><input class="input" id="adTitle" required placeholder="مثال: جرّب منصة الكافي لمواقع المتاجر" /></div>

              <div id="adImageFields">
                <div class="field"><label>وصف الإعلان</label><textarea class="textarea" id="adDesc" placeholder="وصف مختصر وجذاب للإعلان..."></textarea></div>
                <div class="grid-2">
                  <div class="field"><label>نص زر الرابط</label><input class="input" id="adCtaText" value="زيارة الرابط" /></div>
                  <div class="field"><label>رابط الإعلان (URL)</label><input class="input" id="adCtaUrl" type="url" placeholder="https://elkafi.app" /></div>
                </div>
                <div class="field">
                  <label>صورة الإعلان (تُضغط تلقائياً إلى WebP)</label>
                  <input class="input" id="adImgFile" type="file" accept="image/*" />
                  <img id="adImgPrev" alt="" style="display:none;margin-top:8px;max-height:130px;border-radius:12px;border:1px solid var(--border);object-fit:cover;width:100%;" />
                </div>
              </div>

              <div id="adCodeFields" style="display:none;">
                <div class="field">
                  <label>كود Google AdSense أو وحدة الإعلان (HTML)</label>
                  <textarea class="textarea" id="adHtmlCode" dir="ltr" placeholder="<ins class='adsbygoogle' ...></ins>"></textarea>
                </div>
              </div>

              <button class="btn btn-primary" type="submit" id="adSaveBtn" style="width:100%;">نشر الإعلان</button>
            </form>
          </div>

          <div class="card">
            <h2 style="font-size:15.5px;font-weight:900;margin-bottom:10px;">معاينة سريعة وإرشاد</h2>
            <div style="font-size:12.5px;color:var(--muted);line-height:1.8;">
              <p>• <strong>الإعلانات المخصصة:</strong> ممتازة للترويج لـ <code>elkafi.app</code> أو للرعاة المحليين (بنكيلي/متاجر/مطورين) بدون أي عمولة وسيط.</p>
              <p>• <strong>Google AdSense:</strong> اختر «منصة إعلانات»، ألصق كود الوحدة الإعلانية، وضع معرّف الناشر (<code>ca-pub-...</code>) في تبويب الإعدادات.</p>
              <p>• <strong>مكان الظهور:</strong> اختر «بانر في الرئيسية» أو «في كل الأماكن» ليظهر الإعلان فوراً للزوار. أما «فاصل إعلاني» و«بمكافأة» فتظهر فقط عند استدعاء اللعبة لدالة <code>PlaySDK.ad</code>.</p>
              <p>• تتبّع <strong>الظهور والنقرات ونسبة CTR%</strong> يعمل تلقائياً في قاعدة D1.</p>
            </div>
          </div>
        </div>
        <div id="adsList" style="display:flex;flex-direction:column;gap:10px;"><div class="empty">لا توجد إعلانات مضافة بعد</div></div>
      </section>

      <section class="tab-panel" id="tab-payouts">
        <div id="payoutsList" style="display:flex;flex-direction:column;gap:10px;"><div class="empty">جاري التحميل...</div></div>
      </section>

      <section class="tab-panel" id="tab-settings">
        <div class="grid-2">
          <div class="card">
            <h2 style="font-size:15.5px;font-weight:900;margin-bottom:10px;">إعدادات المنصة والبانر</h2>
            <form id="settingsForm">
              <div class="field">
                <label>اللعبة المميزة في البانر الرئيسي (Spotlight)</label>
                <select class="select" id="setFeatured"><option value="">تلقائي (الأكثر لعباً)</option></select>
              </div>
              <div class="field"><label>معرّف Google AdSense (اختياري)</label><input class="input" id="setAdsenseId" dir="ltr" placeholder="ca-pub-XXXXXXXXXXXXXXXX" /></div>
              <div class="field">
                <label>شريط الإعلان العلوي (اتركه فارغاً لإخفائه)</label>
                <input class="input" id="setAnnouncement" placeholder="مثال: تم إطلاق تحديات الأسبوع الجديد!" />
              </div>
              <div class="grid-2">
                <div class="field"><label>نسبة المطور (%)</label><input class="input" id="setShare" type="number" min="0" max="100" /></div>
                <div class="field"><label>الحد الأدنى للسحب ($)</label><input class="input" id="setMinPay" type="number" min="1" /></div>
              </div>
              <div class="grid-2">
                <div class="field">
                  <label>الإعلانات</label>
                  <select class="select" id="setAds"><option value="true">مُفعّلة</option><option value="false">موقوفة</option></select>
                </div>
                <div class="field">
                  <label>وضع الصيانة</label>
                  <select class="select" id="setMaint"><option value="0">عادي (يعمل)</option><option value="1">صيانة مؤقتة</option></select>
                </div>
              </div>
              <button class="btn btn-primary" type="submit" style="width:100%;">حفظ الإعدادات</button>
            </form>
          </div>
          <div class="card">
            <h2 style="font-size:15.5px;font-weight:900;margin-bottom:10px;">سجل التدقيق (Audit Log)</h2>
            <div id="auditList" style="display:flex;flex-direction:column;gap:6px;max-height:360px;overflow-y:auto;font-size:12px;"></div>
          </div>
        </div>
      </section>
    </div>

    <!-- Admin Sandbox Preview Modal -->
    <div class="modal-bg" id="admPrevModal">
      <div class="modal-box" style="max-width:920px;">
        <div class="row" style="justify-content:space-between;margin-bottom:10px;">
          <strong id="admPrevTitle">تجربة اللعبة في العزل</strong>
          <button class="btn btn-danger btn-sm" type="button" id="admPrevClose">إغلاق</button>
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
        if (b) { $('quickNote').value = b.dataset.tpl; window.ekgToast('تم إدراج القالب في مربع الملاحظة'); }
      });

      async function loadAll() {
        const [ov, rv, dr, rp, po, st, au, gm, adRes] = await Promise.all([
          window.ekgApi('/api/admin/overview').catch(() => ({ stats: {} })),
          window.ekgApi('/api/admin/reviews').catch(() => ({ reviews: [] })),
          window.ekgApi('/api/admin/developer-requests').catch(() => ({ requests: [] })),
          window.ekgApi('/api/admin/reports').catch(() => ({ reports: [] })),
          window.ekgApi('/api/admin/payouts').catch(() => ({ payouts: [] })),
          window.ekgApi('/api/admin/settings').catch(() => ({ settings: {} })),
          window.ekgApi('/api/admin/audit').catch(() => ({ logs: [] })),
          window.ekgApi('/api/admin/games').catch(() => ({ games: [] })),
          window.ekgApi('/api/admin/ads').catch(() => ({ ads: [] }))
        ]);

        const s = ov.stats || {};
        $('aKpiGames').textContent = s.games || 0;
        $('aKpiPending').textContent = s.pendingReviews || 0;
        $('aKpiUsers').textContent = s.users || 0;
        $('aKpiRev').textContent = '$' + Number(s.grossRevenueUsd || 0).toFixed(2);

        const reviews = rv.reviews || [];
        $('reviewsList').innerHTML = reviews.length ? reviews.map((r) =>
          '<div class="card">' +
          '<div class="row" style="justify-content:space-between;align-items:flex-start;">' +
          '<div class="row" style="flex:1;min-width:220px;">' +
          (r.thumbnail_url ? '<img src="' + window.ekgEsc(r.thumbnail_url) + '" alt="" style="width:72px;height:50px;object-fit:cover;border-radius:12px;" />' : '') +
          '<div><strong>' + window.ekgEsc(r.title_ar) + '</strong> <span class="badge badge-gold">' + window.ekgEsc(r.version_tag) + '</span>' +
          '<div style="font-size:12px;color:var(--muted);">' + window.ekgEsc(r.developer_email) + ' • ' + (r.bundle_size_kb || 0) + ' KB</div></div></div>' +
          '<div class="row">' +
          '<button class="btn btn-soft btn-sm" type="button" data-prev="' + r.version_id + '">تجربة</button>' +
          '<button class="btn btn-ok btn-sm" type="button" data-dec="approved" data-ver="' + r.version_id + '">نشر</button>' +
          '<button class="btn btn-soft btn-sm" type="button" data-dec="changes_requested" data-ver="' + r.version_id + '">تعديل</button>' +
          '<button class="btn btn-danger btn-sm" type="button" data-dec="rejected" data-ver="' + r.version_id + '">رفض</button>' +
          '</div></div>' +
          (r.description_ar ? '<p style="font-size:12.5px;color:var(--muted);margin-top:8px;">' + window.ekgEsc(r.description_ar) + '</p>' : '') +
          '</div>'
        ).join('') : '<div class="card empty">لا توجد ألعاب بانتظار المراجعة</div>';

        const reqs = dr.requests || [];
        $('devReqsList').innerHTML = reqs.length ? reqs.map((q) =>
          '<div class="card"><div class="row" style="justify-content:space-between;">' +
          '<div><strong>' + window.ekgEsc(q.studio_name) + '</strong> <span class="badge">' + window.ekgEsc(q.status) + '</span>' +
          '<div style="font-size:12px;color:var(--muted);">' + window.ekgEsc(q.email) + ' — ' + window.ekgEsc(q.reason) + '</div></div>' +
          (q.status === 'pending' ? '<div class="row">' +
            '<button class="btn btn-ok btn-sm" type="button" data-dr="approved" data-id="' + q.id + '">قبول</button>' +
            '<button class="btn btn-danger btn-sm" type="button" data-dr="rejected" data-id="' + q.id + '">رفض</button></div>' : '') +
          '</div></div>'
        ).join('') : '<div class="card empty">لا توجد طلبات مطورين حالياً</div>';

        const reps = rp.reports || [];
        $('reportsList').innerHTML = reps.length ? reps.map((p) =>
          '<div class="card"><div class="row" style="justify-content:space-between;">' +
          '<div><strong>' + window.ekgEsc(p.title_ar || p.game_id) + '</strong> <span class="badge badge-danger">' + window.ekgEsc(p.reason) + '</span>' +
          '<div style="font-size:12px;color:var(--muted);">' + window.ekgEsc(p.details || 'بدون تفاصيل') + '</div></div>' +
          (p.status === 'open' ? '<div class="row">' +
            '<button class="btn btn-ok btn-sm" type="button" data-rep="resolved" data-id="' + p.id + '">تم الحل</button>' +
            '<button class="btn btn-soft btn-sm" type="button" data-rep="dismissed" data-id="' + p.id + '">تجاهل</button></div>' : '<span class="badge">' + window.ekgEsc(p.status) + '</span>') +
          '</div></div>'
        ).join('') : '<div class="card empty">لا توجد بلاغات مفتوحة</div>';

        const pays = po.payouts || [];
        $('payoutsList').innerHTML = pays.length ? pays.map((p) =>
          '<div class="card"><div class="row" style="justify-content:space-between;">' +
          '<div><strong>$' + p.amount_usd + ' — ' + window.ekgEsc(p.display_name) + '</strong>' +
          '<div style="font-size:12px;color:var(--muted);">' + window.ekgEsc(p.method) + ' • ' + window.ekgEsc(p.destination) + '</div></div>' +
          '<div class="row">' +
          (p.status === 'pending' ? '<button class="btn btn-ok btn-sm" type="button" data-pay="paid" data-id="' + p.id + '">تم الدفع</button>' +
            '<button class="btn btn-danger btn-sm" type="button" data-pay="rejected" data-id="' + p.id + '">رفض</button>' : '<span class="badge">' + window.ekgEsc(p.status) + '</span>') +
          '</div></div></div>'
        ).join('') : '<div class="card empty">لا توجد طلبات سحب حالياً</div>';

        const cfg = st.settings || {};
        const gamesList = gm.games || [];
        $('setFeatured').innerHTML = '<option value="">تلقائي (الأكثر لعباً)</option>' +
          gamesList.filter((g) => g.status === 'live').map((g) => '<option value="' + g.id + '">' + window.ekgEsc(g.title_ar) + '</option>').join('');

        const adsArr = (adRes && adRes.ads) || [];
        const plMap = { all: 'كل الأماكن', interstitial: 'فاصل إعلاني', rewarded: 'بمكافأة', banner_home: 'بانر الرئيسية', banner_play: 'بانر اللعبة' };
        $('adsList').innerHTML = adsArr.length ? adsArr.map((a) => {
          const ctr = a.impressions ? ((a.clicks / a.impressions) * 100).toFixed(1) : '0.0';
          return '<div class="card"><div class="row" style="justify-content:space-between;align-items:flex-start;">' +
            '<div class="row" style="flex:1;min-width:220px;">' +
            (a.image_url ? '<img src="' + window.ekgEsc(a.image_url) + '" alt="" style="width:74px;height:52px;object-fit:cover;border-radius:10px;" />' : '') +
            '<div><strong>' + window.ekgEsc(a.title) + '</strong> <span class="badge badge-gold">' + (a.ad_type === 'adsense' ? 'AdSense/HTML' : 'صورة+رابط') + '</span> <span class="badge">' + (plMap[a.placement] || a.placement) + '</span>' +
            '<div style="font-size:12px;color:var(--muted);margin-top:3px;">ظهور: ' + (a.impressions || 0) + ' • نقرات: ' + (a.clicks || 0) + ' • CTR: ' + ctr + '%</div></div></div>' +
            '<div class="row">' +
            '<button class="btn ' + (a.is_active ? 'btn-soft' : 'btn-ok') + ' btn-sm" type="button" data-adtoggle="' + (a.is_active ? '0' : '1') + '" data-id="' + a.id + '">' + (a.is_active ? 'إيقاف' : 'تفعيل') + '</button>' +
            '<button class="btn btn-danger btn-sm" type="button" data-addel="' + a.id + '">حذف</button>' +
            '</div></div></div>';
        }).join('') : '<div class="card empty">لا توجد إعلانات مضافة بعد</div>';

        $('setAdsenseId').value = cfg.adsense_client_id || '';
        $('setFeatured').value = cfg.featured_game_id || '';
        $('setAnnouncement').value = cfg.announcement_text || '';
        $('setShare').value = cfg.rev_share_percent || '70';
        $('setMinPay').value = cfg.min_payout_usd || '10';
        $('setAds').value = cfg.ads_enabled === 'false' ? 'false' : 'true';
        $('setMaint').value = cfg.maintenance_mode === '1' ? '1' : '0';

        const logs = au.logs || [];
        $('auditList').innerHTML = logs.length ? logs.map((l) =>
          '<div style="padding:6px 9px;border-radius:8px;background:var(--surface-2);">' +
          '<strong>' + window.ekgEsc(l.action) + '</strong> • ' + window.ekgEsc(l.target_type) + '</div>'
        ).join('') : '<div class="empty">السجل فارغ</div>';
      }

      document.addEventListener('click', async (e) => {
        const prev = e.target.closest('[data-prev]');
        if (prev) {
          try {
            const d = await window.ekgApi('/api/admin/reviews/' + prev.dataset.prev + '/preview');
            $('admPrevTitle').textContent = (d.titleAr || 'معاينة') + ' (' + (d.versionTag || '') + ')';
            $('admPrevFrame').src = d.previewUrl;
            $('admPrevModal').classList.add('open');
          } catch (err) { window.ekgToast(err.message); }
          return;
        }
        const dec = e.target.closest('[data-dec]');
        if (dec) {
          try {
            await window.ekgApi('/api/admin/reviews/' + dec.dataset.ver + '/decision', {
              method: 'POST', body: { decision: dec.dataset.dec, note: $('quickNote').value }
            });
            $('quickNote').value = '';
            window.ekgToast('تم تنفيذ القرار');
            await loadAll();
          } catch (err) { window.ekgToast(err.message); }
          return;
        }
        const dr = e.target.closest('[data-dr]');
        if (dr) {
          await window.ekgApi('/api/admin/developer-requests/' + dr.dataset.id, { method: 'PUT', body: { status: dr.dataset.dr } });
          window.ekgToast('تم تحديث طلب المطور');
          await loadAll();
          return;
        }
        const rp = e.target.closest('[data-rep]');
        if (rp) {
          await window.ekgApi('/api/admin/reports/' + rp.dataset.id, { method: 'PUT', body: { status: rp.dataset.rep } });
          window.ekgToast('تم تحديث البلاغ');
          await loadAll();
          return;
        }
        const adT = e.target.closest('[data-adtoggle]');
        if (adT) {
          await window.ekgApi('/api/admin/ads/' + adT.dataset.id, { method: 'PUT', body: { isActive: adT.dataset.adtoggle === '1' } });
          window.ekgToast('تم تحديث حالة الإعلان');
          await loadAll();
          return;
        }
        const adD = e.target.closest('[data-addel]');
        if (adD && confirm('حذف هذا الإعلان نهائياً؟')) {
          await window.ekgApi('/api/admin/ads/' + adD.dataset.addel, { method: 'DELETE' });
          window.ekgToast('تم حذف الإعلان');
          await loadAll();
          return;
        }
        const pay = e.target.closest('[data-pay]');
        if (pay) {
          await window.ekgApi('/api/admin/payouts/' + pay.dataset.id, { method: 'PUT', body: { status: pay.dataset.pay } });
          window.ekgToast('تم تحديث حالة الدفع');
          await loadAll();
        }
      });

      $('admPrevClose').addEventListener('click', () => { $('admPrevModal').classList.remove('open'); $('admPrevFrame').src = 'about:blank'; });

      $('settingsForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await window.ekgApi('/api/admin/settings', {
            method: 'PUT',
            body: {
              adsense_client_id: $('setAdsenseId').value.trim(),
              featured_game_id: $('setFeatured').value,
              announcement_text: $('setAnnouncement').value,
              rev_share_percent: $('setShare').value,
              min_payout_usd: $('setMinPay').value,
              ads_enabled: $('setAds').value,
              maintenance_mode: $('setMaint').value
            }
          });
          window.ekgToast('تم حفظ إعدادات المنصة');
        } catch (err) { window.ekgToast(err.message); }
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
        const u = URL.createObjectURL(f);
        $('adImgPrev').src = u;
        $('adImgPrev').style.display = 'block';
        try {
          const img = new Image();
          img.src = u;
          await new Promise((r, j) => { img.onload = r; img.onerror = j; });
          const sc = Math.min(1, 960 / img.width);
          const c = document.createElement('canvas');
          c.width = Math.round(img.width * sc);
          c.height = Math.round(img.height * sc);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          const b = await new Promise((r) => c.toBlob(r, 'image/webp', 0.8));
          if (b) adImgBlob = b;
        } catch {}
      });
      $('adForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = $('adSaveBtn');
        btn.disabled = true;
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
            body: {
              adType,
              placement: $('adPlacement').value,
              title: $('adTitle').value,
              description: $('adDesc').value,
              ctaText: $('adCtaText').value,
              ctaUrl: $('adCtaUrl').value,
              imageUrl,
              htmlCode: $('adHtmlCode').value
            }
          });
          $('adForm').reset();
          $('adImageFields').style.display = 'block';
          $('adCodeFields').style.display = 'none';
          $('adImgPrev').style.display = 'none';
          adImgBlob = null;
          window.ekgToast('تم نشر الإعلان بنجاح');
          await loadAll();
        } catch (err) { window.ekgToast(err.message); }
        finally { btn.disabled = false; }
      });

      await loadAll();
    })();
  `;

  return renderLayout({ title: 'لوحة الإدارة', active: 'home', bodyHtml: body, pageScript: script });
}
