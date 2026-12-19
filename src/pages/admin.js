// src/pages/admin.js — Locked Admin Panel (Sandbox Preview, Reviews, Payouts, Revenue, Audit)
import { renderLayout } from '../layout.js';

export function renderAdminPage() {
  const body = `
    <style>
      .preview-modal {
        position: fixed; inset: 0; z-index: 90; background: #050608;
        display: flex; flex-direction: column;
      }
      .preview-bar {
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        padding: 10px 14px; background: var(--surface); border-bottom: 1px solid var(--border);
      }
      .preview-frame { flex: 1; width: 100%; border: 0; background: #000; }
    </style>

    <div id="adminLock" class="card reveal d1 hidden" style="max-width:520px;margin:20px auto;text-align:center">
      <h2 style="font-size:19px;font-weight:900;margin-bottom:8px">لوحة الإدارة مقفلة</h2>
      <p style="color:var(--muted);font-size:14px;margin-bottom:16px">الوصول مقتصر على البريد الإلكتروني المعتمد في متغير <code>ADMIN_EMAIL</code> السري على السيرفر.</p>
      <a class="btn btn-primary" href="/account">تسجيل الدخول</a>
    </div>

    <div id="adminApp" class="hidden">
      <div class="kpi-grid reveal d1" id="adminKpis"></div>

      <section class="card reveal d2" style="margin-bottom:18px">
        <h2 style="font-size:17px;font-weight:900;margin-bottom:12px">طابور المراجعة اليدوية</h2>
        <div id="reviewsList" style="color:var(--muted);font-size:13px">جاري التحميل...</div>
      </section>

      <section class="card reveal d2" style="margin-bottom:18px">
        <h2 style="font-size:17px;font-weight:900;margin-bottom:12px">طلبات الانضمام كمطورين</h2><div id="devReqsList" style="color:var(--muted);font-size:13px;margin-bottom:14px"></div><h2 style="font-size:17px;font-weight:900;margin-bottom:12px">طلبات سحب أرباح المطورين</h2>
        <div id="payoutsList" style="color:var(--muted);font-size:13px">جاري التحميل...</div>
      </section>

      <div class="grid-2 reveal d3">
        <section class="card">
          <h2 style="font-size:17px;font-weight:900;margin-bottom:12px">إعدادات المنصة والأرباح</h2>
          <div class="field"><label>الفاصل بين الإعلانات (ثانية)</label><input class="input" id="cooldown" type="number" /></div>
          <div class="field"><label>أقصى حجم للحزمة (MB)</label><input class="input" id="maxMb" type="number" /></div>
          <div class="field"><label>نسبة المطور من الإعلانات (%)</label><input class="input" id="revShare" type="number" min="1" max="100" /></div>
          <div class="field"><label>سعر ألف ظهور Midgame ($)</label><input class="input" id="ecpmMid" type="number" step="0.01" /></div>
          <div class="field"><label>سعر ألف ظهور Rewarded ($)</label><input class="input" id="ecpmRew" type="number" step="0.01" /></div>
          <button class="btn btn-primary" id="saveSetBtn">حفظ الإعدادات</button>
        </section>

        <section class="card">
          <h2 style="font-size:17px;font-weight:900;margin-bottom:12px">سجل التدقيق (Audit Log)</h2>
          <div id="auditList" style="color:var(--muted);font-size:12px"></div>
        </section>
      </div>
    </div>

    <div class="preview-modal hidden" id="previewModal">
      <div class="preview-bar">
        <div><strong id="prevTitle">معاينة Sandbox</strong> <span class="chip warn">وضع الاختبار</span></div>
        <div style="display:flex;gap:6px">
          <button class="btn btn-sm" id="prevFsBtn">ملء الشاشة</button>
          <button class="btn btn-danger btn-sm" id="prevCloseBtn">إغلاق</button>
        </div>
      </div>
      <iframe class="preview-frame" id="prevFrame" allow="fullscreen; autoplay" sandbox="allow-scripts allow-same-origin allow-pointer-lock"></iframe>
    </div>
  `;

  const script = `
    (async function () {
      const $ = (id) => document.getElementById(id);
      const user = await window.ekgAuthReady;
      if (!user || !user.isAdmin) {
        $('adminLock').classList.remove('hidden');
        return;
      }
      $('adminApp').classList.remove('hidden');

      function esc(s) {
        return String(s || '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
      }

      $('prevCloseBtn').onclick = () => {
        $('prevFrame').src = 'about:blank';
        $('previewModal').classList.add('hidden');
      };
      $('prevFsBtn').onclick = () => {
        if ($('prevFrame').requestFullscreen) $('prevFrame').requestFullscreen();
      };

      window.tryGame = async (versionId) => {
        try {
          const d = await window.ekgApi('/api/admin/reviews/' + versionId + '/preview');
          $('prevTitle').textContent = d.titleAr + ' (v' + d.versionTag + ')';
          $('prevFrame').src = d.previewUrl;
          $('previewModal').classList.remove('hidden');
        } catch (e) { window.ekgToast(e.message); }
      };

      async function load() {
        const [ov, rv, po, dr, st, au] = await Promise.all([
          window.ekgApi('/api/admin/overview'),
          window.ekgApi('/api/admin/reviews'),
          window.ekgApi('/api/admin/payouts'),
          window.ekgApi('/api/admin/developer-requests'),
          window.ekgApi('/api/admin/settings'),
          window.ekgApi('/api/admin/audit')
        ]);
        $('adminKpis').innerHTML =
          '<div class="kpi"><div class="val">' + ov.stats.games + '</div><div class="lbl">الألعاب</div></div>' +
          '<div class="kpi"><div class="val">' + ov.stats.pendingReviews + '</div><div class="lbl">بانتظار المراجعة</div></div>' +
          '<div class="kpi"><div class="val">' + ov.stats.users + '</div><div class="lbl">المستخدمون</div></div>' +
          '<div class="kpi"><div class="val">$' + Number(ov.stats.grossRevenueUsd || 0).toFixed(2) + '</div><div class="lbl">إجمالي الإيرادات</div></div>';

        const reviews = rv.reviews || [];
        $('reviewsList').innerHTML = reviews.length ? reviews.map(r =>
          '<div style="padding:14px 0;border-bottom:1px solid var(--border)">'
          + '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px">'
          + '<div style="display:flex;align-items:center;gap:10px">'
          + (r.thumbnail_url ? '<img src="' + esc(r.thumbnail_url) + '" style="width:52px;height:52px;border-radius:12px;object-fit:cover" alt="">' : '')
          + '<div><strong>' + esc(r.title_ar) + '</strong> <span class="chip warn">v' + esc(r.version_tag) + '</span>'
          + '<div style="font-size:12px;color:var(--muted)">' + esc(r.developer_email) + ' • ' + (r.bundle_size_kb || 0) + ' KB</div></div></div>'
          + '<div style="display:flex;flex-wrap:wrap;gap:6px">'
          + '<button class="btn btn-primary btn-sm" onclick="tryGame(\\'' + r.version_id + '\\')">تجربة اللعبة</button>'
          + '<button class="btn btn-ok btn-sm" onclick="decide(\\'' + r.version_id + '\\',\\'approved\\')">نشر</button>'
          + '<button class="btn btn-sm" onclick="decide(\\'' + r.version_id + '\\',\\'changes_requested\\')">تعديل</button>'
          + '<button class="btn btn-danger btn-sm" onclick="decide(\\'' + r.version_id + '\\',\\'rejected\\')">رفض</button>'
          + '</div></div>'
          + (r.description_ar ? '<div style="font-size:12px;color:var(--muted);margin-top:8px">' + esc(r.description_ar) + '</div>' : '')
          + '</div>'
        ).join('') : 'لا توجد ألعاب بانتظار المراجعة حالياً.';

        const reqs = dr.requests || [];
        $('devReqsList').innerHTML = reqs.length ? reqs.map(x =>
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid var(--border)">'
          + '<div><strong>' + esc(x.studio_name) + '</strong> — ' + esc(x.email) + '<div style="font-size:11.5px;color:var(--muted)">' + esc(x.reason) + '</div></div>'
          + '<div style="display:flex;gap:6px">'
          + (x.status === 'pending'
            ? '<button class="btn btn-ok btn-sm" onclick="devReqDecide(\\'' + x.id + '\\',\\'approved\\')">موافقة</button><button class="btn btn-danger btn-sm" onclick="devReqDecide(\\'' + x.id + '\\',\\'rejected\\')">رفض</button>'
            : '<span class="chip">' + esc(x.status) + '</span>')
          + '</div></div>'
        ).join('') : 'لا توجد طلبات مطورين حالياً.';
        const payouts = po.payouts || [];
        $('payoutsList').innerHTML = payouts.length ? payouts.map(p =>
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid var(--border)">'
          + '<div><strong>$' + Number(p.amount_usd).toFixed(2) + '</strong> — ' + esc(p.display_name) + ' (' + esc(p.method) + ': ' + esc(p.destination) + ')</div>'
          + '<div style="display:flex;gap:6px">'
          + (p.status === 'pending'
            ? '<button class="btn btn-ok btn-sm" onclick="payDecide(\\'' + p.id + '\\',\\'paid\\')">تم الدفع</button><button class="btn btn-danger btn-sm" onclick="payDecide(\\'' + p.id + '\\',\\'rejected\\')">رفض</button>'
            : '<span class="chip ' + (p.status === 'paid' ? 'ok' : 'danger') + '">' + esc(p.status) + '</span>')
          + '</div></div>'
        ).join('') : 'لا توجد طلبات سحب حالياً.';

        $('cooldown').value = st.settings.midgame_cooldown_sec || 180;
        $('maxMb').value = st.settings.max_bundle_mb || 50;
        $('revShare').value = st.settings.rev_share_percent || 70;
        $('ecpmMid').value = st.settings.ecpm_midgame_usd || 1.80;
        $('ecpmRew').value = st.settings.ecpm_rewarded_usd || 3.50;

        const logs = au.logs || [];
        $('auditList').innerHTML = logs.length
          ? logs.slice(0, 8).map(l => '<div style="padding:6px 0;border-bottom:1px solid var(--border)"><strong>' + esc(l.action) + '</strong> • ' + esc(l.target_type) + '</div>').join('')
          : 'لا توجد سجلات بعد.';
      }

      window.decide = async (versionId, decision) => {
        let note = '';
        if (decision === 'changes_requested' || decision === 'rejected') {
          note = prompt('اكتب ملاحظة للمطور (اختياري):', '') || '';
        }
        try {
          await window.ekgApi('/api/admin/reviews/' + versionId + '/decision', { method: 'POST', body: { decision, note } });
          window.ekgToast('تم حفظ القرار');
          load();
        } catch (e) { window.ekgToast(e.message); }
      };

      window.devReqDecide = async (id, status) => {
        try {
          await window.ekgApi('/api/admin/developer-requests/' + id, { method: 'PUT', body: { status } });
          window.ekgToast('تم تحديث طلب المطور');
          load();
        } catch (e) { window.ekgToast(e.message); }
      };
      window.payDecide = async (id, status) => {
        try {
          await window.ekgApi('/api/admin/payouts/' + id, { method: 'PUT', body: { status } });
          window.ekgToast('تم تحديث طلب السحب');
          load();
        } catch (e) { window.ekgToast(e.message); }
      };

      $('saveSetBtn').onclick = async () => {
        try {
          await window.ekgApi('/api/admin/settings', {
            method: 'PUT',
            body: {
              midgame_cooldown_sec: $('cooldown').value,
              max_bundle_mb: $('maxMb').value,
              rev_share_percent: $('revShare').value,
              ecpm_midgame_usd: $('ecpmMid').value,
              ecpm_rewarded_usd: $('ecpmRew').value
            }
          });
          window.ekgToast('تم حفظ الإعدادات');
        } catch (e) { window.ekgToast(e.message); }
      };

      load();
    })();
  `;

  return renderLayout({ title: 'لوحة الإدارة', active: 'admin', bodyHtml: body, pageScript: script });
}
