import { renderLayout } from '../layout.js';

export function renderSponsorPage() {
  const body = `
    <div style="max-width:720px;margin:0 auto;padding:4px 0 28px;">
      <div class="card" style="margin-bottom:14px;">
        <h1 style="font-size:20px;font-weight:900;margin-bottom:6px;">أعلن معنا أو ارعَ بطولة 🏆</h1>
        <p style="font-size:13px;color:var(--muted);line-height:1.7;margin:0;">
          وصل متجرك أو تطبيقك أو قناتك إلى لاعبي <strong>الكافي للألعاب</strong> في موريتانيا والعالم العربي عبر الموقع وتطبيق أندرويد وقناة تلجرام. الدفع محلي وبسيط بالأوقية (MRU).
        </p>
      </div>

      <div id="spnPackages" style="display:grid;grid-template-columns:1fr;gap:10px;margin-bottom:14px;">
        <div class="card empty">جاري تحميل الباقات...</div>
      </div>

      <div class="card" id="spnPayBox" style="margin-bottom:14px;display:none;">
        <strong style="display:block;font-size:14px;margin-bottom:8px;">💳 أرقام التحويل المحلية (موريتانيا)</strong>
        <div id="spnPayList" style="display:flex;flex-wrap:wrap;gap:8px;font-size:13px;"></div>
      </div>

      <div class="card">
        <h2 style="font-size:16px;font-weight:900;margin-bottom:10px;">إرسال طلب الحجز</h2>
        <form id="spnForm">
          <div class="field">
            <label>الباقة المطلوبة</label>
            <select class="select" id="spnPkg">
              <option value="banner_home">إعلان بنر في الرئيسية — 500 MRU (7 أيام)</option>
              <option value="interstitial">إعلان بين الجولات — 900 MRU (7 أيام)</option>
              <option value="tournament_sponsor">رعاية بطولة أسبوعية + تلجرام — 2000 MRU</option>
            </select>
          </div>
          <div class="grid-2">
            <div class="field"><label>اسم المعلن / المتجر</label><input class="input" id="spnName" maxlength="80" required /></div>
            <div class="field"><label>رقم الهاتف (واتساب)</label><input class="input" id="spnPhone" dir="ltr" placeholder="22XXXXXX" maxlength="40" required /></div>
          </div>
          <div class="field"><label>عنوان الإعلان أو البطولة</label><input class="input" id="spnTitle" maxlength="90" required /></div>
          <div class="field"><label>وصف مختصر (اختياري)</label><input class="input" id="spnDesc" maxlength="260" /></div>
          <div class="grid-2">
            <div class="field"><label>رابط موقعك / صفحتك</label><input class="input" id="spnUrl" type="url" dir="ltr" placeholder="https://" /></div>
            <div class="field"><label>رابط صورة الإعلان (اختياري)</label><input class="input" id="spnImg" type="url" dir="ltr" placeholder="https://" /></div>
          </div>
          <div class="grid-2">
            <div class="field">
              <label>وسيلة الدفع المستخدمة</label>
              <select class="select" id="spnMethod">
                <option value="bankily">بنكيلي (Bankily)</option>
                <option value="sedad">سداد (Sedad)</option>
                <option value="masrvi">مصرفي (Masrvi)</option>
              </select>
            </div>
            <div class="field"><label>رقم عملية التحويل (TX ID)</label><input class="input" id="spnTx" dir="ltr" placeholder="مثال: 9482716..." maxlength="80" required /></div>
          </div>
          <button class="btn btn-primary" type="submit" style="width:100%;">إرسال الطلب للمراجعة</button>
        </form>
      </div>
    </div>
  `;

  const script = `
    (async function () {
      const $ = (id) => document.getElementById(id);
      try {
        const d = await window.ekgApi('/api/sponsors/packages');
        const pkgs = d.packages || [];
        $('spnPackages').innerHTML = pkgs.map((p) =>
          '<div class="card" style="padding:14px;">' +
          '<div class="row" style="justify-content:space-between;margin-bottom:4px;">' +
          '<strong style="font-size:14.5px;">' + window.ekgEsc(p.title) + '</strong>' +
          '<span class="badge badge-gold">' + p.priceMru + ' MRU</span></div>' +
          '<div style="font-size:12.5px;color:var(--muted);">' + window.ekgEsc(p.desc) + '</div></div>'
        ).join('');
        const pa = d.paymentAccounts || {};
        const accs = [];
        if (pa.bankily) accs.push('<span class="badge">بنكيلي: <strong dir="ltr">' + window.ekgEsc(pa.bankily) + '</strong></span>');
        if (pa.sedad) accs.push('<span class="badge">سداد: <strong dir="ltr">' + window.ekgEsc(pa.sedad) + '</strong></span>');
        if (pa.masrvi) accs.push('<span class="badge">مصرفي: <strong dir="ltr">' + window.ekgEsc(pa.masrvi) + '</strong></span>');
        if (accs.length) { $('spnPayBox').style.display = 'block'; $('spnPayList').innerHTML = accs.join(''); }
      } catch {}

      $('spnForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const r = await window.ekgApi('/api/sponsors/order', {
            method: 'POST',
            body: {
              packageType: $('spnPkg').value,
              advertiserName: $('spnName').value,
              contactPhone: $('spnPhone').value,
              title: $('spnTitle').value,
              description: $('spnDesc').value,
              targetUrl: $('spnUrl').value,
              imageUrl: $('spnImg').value,
              paymentMethod: $('spnMethod').value,
              txRef: $('spnTx').value
            }
          });
          $('spnForm').reset();
          window.ekgToast('تم استلام طلبك (' + r.amountMru + ' MRU) — سيتم التفعيل بعد التحقق ✅');
        } catch (err) { window.ekgToast(err.message); }
      });
    })();
  `;

  return renderLayout({ title: 'أعلن معنا', active: 'home', bodyHtml: body, pageScript: script });
}
