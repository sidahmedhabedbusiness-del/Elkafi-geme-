import { renderLayout } from '../layout.js';

export function renderShopPage() {
  const body = `
    <div style="max-width:760px;margin:0 auto;padding:8px 0 28px;">
      <div class="card" style="text-align:center;margin-bottom:14px;background:linear-gradient(135deg,rgba(251,191,36,0.12),rgba(225,29,72,0.08));border-color:rgba(251,191,36,0.35);">
        <div style="font-size:34px;margin-bottom:4px;">🪙</div>
        <h1 style="font-size:22px;font-weight:900;margin:0;">متجر الكوينز</h1>
        <p style="font-size:13px;color:var(--muted);margin:6px 0 10px;">اشحن كوينز فوراً عبر <strong>نجوم تلجرام ⭐</strong> لاستخدامها في تحديات 1v1 ودعم المطورين.</p>
        <div id="shopBalWrap" style="display:inline-flex;align-items:center;gap:6px;padding:6px 16px;border-radius:999px;background:rgba(0,0,0,0.28);border:1px solid rgba(251,191,36,0.4);font-weight:900;font-size:14px;color:#fbbf24;">
          رصيدك الحالي: <span id="shopBal">—</span> كوينز
        </div>
      </div>

      <div class="grid-3" id="packsGrid" style="gap:12px;">
        <div class="card" style="text-align:center;display:flex;flex-direction:column;gap:8px;align-items:center;">
          <span class="badge">مبتدئ</span>
          <div style="font-size:32px;">🪙</div>
          <div style="font-size:20px;font-weight:900;">50 كوينز</div>
          <div style="font-size:15px;font-weight:800;color:#fbbf24;">25 ⭐ نجمة</div>
          <button class="btn btn-primary" type="button" style="width:100%;" data-pack="pack_50">شراء الآن</button>
        </div>
        <div class="card" style="text-align:center;display:flex;flex-direction:column;gap:8px;align-items:center;border-color:rgba(251,191,36,0.55);background:rgba(251,191,36,0.06);">
          <span class="badge badge-gold">الأكثر طلباً</span>
          <div style="font-size:32px;">💰</div>
          <div style="font-size:20px;font-weight:900;">150 كوينز</div>
          <div style="font-size:15px;font-weight:800;color:#fbbf24;">70 ⭐ نجمة</div>
          <button class="btn btn-primary" type="button" style="width:100%;" data-pack="pack_150">شراء الآن</button>
        </div>
        <div class="card" style="text-align:center;display:flex;flex-direction:column;gap:8px;align-items:center;">
          <span class="badge" style="background:rgba(34,197,94,0.18);color:#4ade80;">أفضل قيمة</span>
          <div style="font-size:32px;">👑</div>
          <div style="font-size:20px;font-weight:900;">500 كوينز</div>
          <div style="font-size:15px;font-weight:800;color:#fbbf24;">200 ⭐ نجمة</div>
          <button class="btn btn-primary" type="button" style="width:100%;" data-pack="pack_500">شراء الآن</button>
        </div>
      </div>

      <div class="card" style="margin-top:14px;">
        <h2 style="font-size:15px;font-weight:900;margin:0 0 8px;">كيف تحصل على كوينز مجاناً؟</h2>
        <div style="font-size:13px;color:var(--muted);line-height:1.8;">
          <div>• <b>تحديات 1v1:</b> الفائز يحصل على +10 كوينز في كل جولة.</div>
          <div>• <b>مشاهدة الإعلانات:</b> استرد 5 كوينز أو اكسب +5 كوينز يومياً.</div>
          <div>• <b>دعوة الأصدقاء:</b> شارك رابط الإحالة من صفحة <a href="/account" style="color:var(--accent);">حسابي</a>.</div>
        </div>
      </div>
    </div>
  `;

  const script = `
    (async function () {
      try {
        const w = await window.ekgApi('/api/account/wallet').catch(() => null);
        const bal = w && (w.coins_balance ?? w.coinsBalance ?? w.wallet?.coins_balance);
        if (bal !== undefined && bal !== null) {
          document.getElementById('shopBal').textContent = String(bal);
        }
      } catch {}

      document.querySelectorAll('[data-pack]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const packId = btn.dataset.pack;
          btn.disabled = true;
          const oldTxt = btn.textContent;
          btn.textContent = 'جاري إنشاء الفاتورة...';
          try {
            const d = await window.ekgApi('/api/shop/stars-invoice', { method: 'POST', body: { packId } });
            if (!d || !d.invoiceUrl) throw new Error('لم يصل رابط الفاتورة');
            const tg = window.Telegram && window.Telegram.WebApp;
            if (tg && tg.initData && typeof tg.openInvoice === 'function') {
              try {
                tg.openInvoice(d.invoiceUrl, (status) => {
                  if (status === 'paid') { window.ekgToast('🎉 تم الشراء بنجاح! سيتم تحديث رصيدك'); setTimeout(() => location.reload(), 1200); }
                });
              } catch { window.open(d.invoiceUrl, '_blank', 'noopener'); }
            } else {
              window.open(d.invoiceUrl, '_blank', 'noopener');
            }
          } catch (e) {
            window.ekgToast((e && e.message) || 'سجّل الدخول أولاً لشراء الكوينز');
          } finally {
            btn.disabled = false;
            btn.textContent = oldTxt;
          }
        });
      });
    })();
  `;

  return renderLayout({
    title: 'متجر الكوينز',
    active: 'home',
    bodyHtml: body,
    pageScript: script,
    ogTitle: 'متجر الكوينز — الكافي للألعاب',
    ogDescription: 'اشحن كوينز فوراً عبر نجوم تلجرام لتحديات 1v1 ودعم المطورين.'
  });
}
