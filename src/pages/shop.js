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

      <div class="tabs" id="payMethodTabs" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px;">
        <button class="tab-btn active" type="button" data-paytab="stars" style="padding:11px;font-weight:900;display:flex;align-items:center;justify-content:center;gap:6px;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
          نجوم تلجرام
        </button>
        <button class="tab-btn" type="button" data-paytab="crypto" style="padding:11px;font-weight:900;display:flex;align-items:center;justify-content:center;gap:6px;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.5 9.5a2.5 2.5 0 0 1 5 0c0 1.5-2.5 2-2.5 3.5"/><path d="M12 17h.01"/></svg>
          العملات المشفرة (Crypto)
        </button>
      </div>

      <div id="payStarsPanel">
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

      <div class="card" style="margin-top:14px;border-color:rgba(56,189,248,0.35);">
        <h2 style="font-size:15.5px;font-weight:900;margin:0 0 6px;">🧮 شراء عدد مخصص حسب رغبتك</h2>
        <p style="font-size:12.5px;color:var(--muted);margin:0 0 10px;">أدخل عدد الكوينز المطلوب (من 10 إلى 5000) وسيُحسب السعر تلقائياً بنجوم تلجرام.</p>
        <div class="row" style="gap:10px;flex-wrap:wrap;align-items:center;">
          <input class="input" id="customCoinsInp" type="number" min="10" max="5000" step="10" value="100" style="flex:1;min-width:140px;" />
          <div style="font-size:15px;font-weight:900;color:#fbbf24;min-width:120px;text-align:center;" id="customPriceOut">السعر: 45 ⭐</div>
          <button class="btn btn-primary" type="button" id="customBuyBtn" style="min-width:140px;">شراء الآن</button>
        </div>
      </div>
      </div>

      <div class="card" style="margin-top:14px;border-color:rgba(251,191,36,0.55);background:linear-gradient(135deg,rgba(251,191,36,0.10),rgba(168,85,247,0.08));">
        <h2 style="font-size:16px;font-weight:900;margin:0 0 6px;display:flex;align-items:center;gap:6px;">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>
          عروض خاصة — باقات الزخارف والألقاب
        </h2>
        <p style="font-size:12.5px;color:var(--muted);margin:0 0 12px;">وفّر حتى <strong>29%</strong> عند شراء باقة كاملة (إطار + لون اسم + لقب).</p>
        <div id="decoBundlesGrid" class="grid-3" style="gap:10px;"><div class="empty">جاري تحميل العروض...</div></div>
      </div>

      <div class="card" style="margin-top:14px;border-color:rgba(168,85,247,0.4);">
        <h2 style="font-size:16px;font-weight:900;margin:0 0 6px;">متجر الإطارات والألقاب بالكوينز</h2>
        <p style="font-size:12.5px;color:var(--muted);margin:0 0 12px;">اشترِ إطارات، خطوط أسماء، وألقاباً تظهر مباشرةً في <strong>الدردشة</strong> و<strong>لوحة الصدارة</strong>.</p>
        <div id="decoShopGrid" class="grid-3" style="gap:10px;"><div class="empty">جاري تحميل الزخارف...</div></div>
      </div>

      <div class="card" id="payCryptoPanel" style="display:none;margin-top:0;border-color:rgba(16,185,129,0.45);background:linear-gradient(135deg,rgba(16,185,129,0.08),rgba(56,189,248,0.06));">
        <div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <h2 style="font-size:16px;font-weight:900;margin:0;display:flex;align-items:center;gap:6px;">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.5 9.5a2.5 2.5 0 0 1 5 0c0 1.5-2.5 2-2.5 3.5"/><path d="M12 17h.01"/></svg>
            الدفع والسحب بالعملات المشفرة (Crypto)
          </h2>
          <div class="tabs" id="cryptoTabs" style="margin:0;">
            <button class="tab-btn active" type="button" data-ctab="deposit">إيداع</button>
            <button class="tab-btn" type="button" data-ctab="withdraw">سحب</button>
          </div>
        </div>
        <p style="font-size:12px;color:var(--muted);margin:0 0 10px;">سعر التحويل: <strong>1$ = 100 كوينز</strong> • الحد الأدنى للإيداع 1$ وللسحب 5$ (500 كوينز).</p>

        <div id="cryptoDepositBox">
          <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <select class="input" id="cryptoDepCur" style="flex:1;min-width:160px;">
              <option value="usdt_bep20">USDT — BNB Chain (BEP-20)</option>
              <option value="bnb_bep20">BNB — BNB Chain (BEP-20)</option>
              <option value="usdt_trc20">USDT — TRON (TRC-20)</option>
              <option value="ton">TON — TON Network</option>
            </select>
            <input class="input" id="cryptoDepCoins" type="number" min="100" step="50" value="500" placeholder="عدد الكوينز" style="flex:1;min-width:120px;" />
          </div>
          <div id="cryptoDepAddrBox" style="padding:10px;border-radius:12px;background:rgba(0,0,0,0.25);border:1px solid var(--border);margin-bottom:8px;">
            <div style="font-size:11.5px;color:var(--muted);margin-bottom:4px;">عنوان المحفظة للإيداع (<span id="cryptoDepNet">BNB Chain BEP-20</span>):</div>
            <div style="font-family:monospace;font-size:12px;word-break:break-all;font-weight:700;color:#fde68a;" id="cryptoDepAddr">جاري التحميل...</div>
            <button class="btn btn-xs" type="button" id="cryptoCopyAddr" style="margin-top:6px;">نسخ العنوان</button>
          </div>
          <div class="row" style="gap:8px;flex-wrap:wrap;">
            <input class="input" id="cryptoTxHash" type="text" placeholder="أدخل رمز العملية (TxHash / TxID) بعد التحويل" style="flex:1;min-width:200px;" />
            <button class="btn btn-primary" type="button" id="cryptoDepBtn">تأكيد الإيداع</button>
          </div>
        </div>

        <div id="cryptoWithdrawBox" style="display:none;">
          <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <select class="input" id="cryptoWdCur" style="flex:1;min-width:160px;">
              <option value="usdt_bep20">USDT — BNB Chain (BEP-20)</option>
              <option value="bnb_bep20">BNB — BNB Chain (BEP-20)</option>
              <option value="usdt_trc20">USDT — TRON (TRC-20)</option>
              <option value="ton">TON — TON Network</option>
            </select>
            <input class="input" id="cryptoWdCoins" type="number" min="500" step="50" value="500" placeholder="عدد الكوينز" style="flex:1;min-width:120px;" />
          </div>
          <div class="row" style="gap:8px;flex-wrap:wrap;">
            <input class="input" id="cryptoWdAddr" type="text" placeholder="عنوان محفظتك للاستلام" style="flex:1;min-width:200px;" />
            <button class="btn btn-primary" type="button" id="cryptoWdBtn">طلب السحب</button>
          </div>
        </div>

        <div id="cryptoHistory" style="margin-top:12px;font-size:12px;color:var(--muted);"></div>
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

      const ccInp = document.getElementById('customCoinsInp');
      const ccOut = document.getElementById('customPriceOut');
      const ccBtn = document.getElementById('customBuyBtn');
      const updateCalc = () => {
        const c = Math.max(10, Math.min(5000, Math.floor(Number(ccInp.value) || 10)));
        const stars = Math.max(5, Math.ceil(c * 0.45));
        ccOut.textContent = 'السعر: ' + stars + ' ⭐';
      };
      if (ccInp) ccInp.addEventListener('input', updateCalc);
      if (ccBtn) ccBtn.addEventListener('click', async () => {
        const customCoins = Math.floor(Number(ccInp.value) || 0);
        if (customCoins < 10 || customCoins > 5000) { window.ekgToast('اختر عدداً بين 10 و 5000 كوينز'); return; }
        ccBtn.disabled = true;
        const old = ccBtn.textContent;
        ccBtn.textContent = 'جاري الإنشاء...';
        try {
          const d = await window.ekgApi('/api/shop/stars-invoice', { method: 'POST', body: { customCoins } });
          if (!d || !d.invoiceUrl) throw new Error('لم يصل رابط الفاتورة');
          const tg = window.Telegram && window.Telegram.WebApp;
          if (tg && tg.initData && typeof tg.openInvoice === 'function') {
            try { tg.openInvoice(d.invoiceUrl, (st) => { if (st === 'paid') { window.ekgToast('🎉 تم الشراء بنجاح!'); setTimeout(() => location.reload(), 1200); } }); }
            catch { window.open(d.invoiceUrl, '_blank', 'noopener'); }
          } else {
            window.open(d.invoiceUrl, '_blank', 'noopener');
          }
        } catch (e) {
          window.ekgToast((e && e.message) || 'سجّل الدخول أولاً لشراء الكوينز');
        } finally {
          ccBtn.disabled = false;
          ccBtn.textContent = old;
        }
      });

      const decoGrid = document.getElementById('decoShopGrid');
      const bundleGrid = document.getElementById('decoBundlesGrid');
      async function loadDecoShop() {
        if (!decoGrid && !bundleGrid) return;
        try {
          const d = await window.ekgApi('/api/shop/decorations');
          const items = (d.items || d.catalog || []).map((i) => ({ ...i, price: i.price ?? i.cost ?? 0 }));
          const bundles = d.bundles || [];
          const owned = new Set(d.owned || []);
          const eq = d.equipped || {};
          if (bundleGrid) {
            if (!bundles.length) { bundleGrid.innerHTML = '<div class="empty">لا توجد عروض حالياً</div>'; }
            else {
              bundleGrid.innerHTML = bundles.map((bn) => {
                const allOwned = (bn.items || []).every((id) => owned.has(id));
                const price = bn.price ?? bn.cost ?? 0;
                const orig = bn.originalCost ?? price;
                return '<div class="card" style="text-align:center;display:flex;flex-direction:column;gap:8px;align-items:center;padding:12px;border-color:rgba(251,191,36,0.45);">' +
                  '<span class="badge badge-gold">' + window.ekgEsc(bn.badge || 'عرض خاص') + '</span>' +
                  '<div style="font-size:15px;font-weight:900;">' + window.ekgEsc(bn.label) + '</div>' +
                  '<div style="font-size:11.5px;color:var(--muted);line-height:1.5;">' + window.ekgEsc(bn.desc || '') + '</div>' +
                  '<div style="display:flex;align-items:center;gap:6px;font-weight:900;">' +
                    '<span style="text-decoration:line-through;color:var(--muted);font-size:12px;">' + orig + '</span>' +
                    '<span style="color:#fbbf24;font-size:16px;">' + price + ' كوينز</span>' +
                  '</div>' +
                  '<button class="' + (allOwned ? 'btn btn-xs' : 'btn btn-primary btn-xs') + '" type="button" style="width:100%;" data-bundle-id="' + window.ekgEsc(bn.id) + '"' + (allOwned ? ' disabled' : '') + '>' + (allOwned ? 'مملوكة بالكامل ✓' : 'شراء الباقة') + '</button>' +
                '</div>';
              }).join('');
            }
          }
          if (decoGrid) {
            if (!items.length) { decoGrid.innerHTML = '<div class="empty">لا توجد عناصر متاحة حالياً</div>'; return; }
            decoGrid.innerHTML = items.map((it) => {
              const isOwned = owned.has(it.id);
              const isEq = (it.type === 'frame' && eq.frame === it.id) || (it.type === 'name_style' && eq.name_style === it.id) || (it.type === 'title' && eq.title === it.label);
              const prevCls = it.type === 'frame' ? it.id : (it.type === 'name_style' ? it.id : '');
              const preview = it.type === 'title'
                ? '<span class="badge badge-gold">' + window.ekgEsc(it.label) + '</span>'
                : '<span class="' + window.ekgEsc(prevCls) + '" style="display:inline-block;padding:4px 10px;border-radius:10px;font-weight:900;font-size:13px;">' + window.ekgEsc(it.label) + '</span>';
              const btnTxt = isEq ? 'مُفعّل ✓' : (isOwned ? 'تفعيل' : ('شراء • ' + it.price + ' كوينز'));
              const btnCls = isEq ? 'btn btn-xs' : (isOwned ? 'btn btn-xs btn-cyan' : 'btn btn-primary btn-xs');
              return '<div class="card" style="text-align:center;display:flex;flex-direction:column;gap:8px;align-items:center;padding:12px;">' +
                '<span class="badge">' + (it.type === 'frame' ? 'إطار' : (it.type === 'name_style' ? 'لون اسم' : 'لقب')) + '</span>' +
                '<div>' + preview + '</div>' +
                '<button class="' + btnCls + '" type="button" style="width:100%;" data-deco-id="' + window.ekgEsc(it.id) + '" data-deco-type="' + window.ekgEsc(it.type) + '" data-deco-label="' + window.ekgEsc(it.label) + '" data-deco-owned="' + (isOwned ? '1' : '0') + '"' + (isEq ? ' disabled' : '') + '>' + btnTxt + '</button>' +
              '</div>';
            }).join('');
          }
        } catch (e) {
          if (decoGrid) decoGrid.innerHTML = '<div class="empty">تعذّر تحميل متجر الإطارات</div>';
          if (bundleGrid) bundleGrid.innerHTML = '<div class="empty">تعذّر تحميل العروض</div>';
        }
      }
      if (bundleGrid) {
        bundleGrid.addEventListener('click', async (e) => {
          const btn = e.target.closest('[data-bundle-id]');
          if (!btn || btn.disabled) return;
          btn.disabled = true;
          try {
            const res = await window.ekgApi('/api/shop/decorations/buy-bundle', { method: 'POST', body: { bundleId: btn.dataset.bundleId } });
            if (res && (res.coins_balance !== undefined || res.balance !== undefined)) {
              const el = document.getElementById('shopBal');
              if (el) el.textContent = String(res.coins_balance ?? res.balance);
            }
            window.ekgToast('تم شراء الباقة وتفعيلها بنجاح!');
            loadDecoShop();
          } catch (err) {
            window.ekgToast((err && err.message) || 'سجّل الدخول أولاً أو تأكد من رصيدك');
            btn.disabled = false;
          }
        });
      }
      if (decoGrid) {
        decoGrid.addEventListener('click', async (e) => {
          const btn = e.target.closest('[data-deco-id]');
          if (!btn || btn.disabled) return;
          const id = btn.dataset.decoId;
          const type = btn.dataset.decoType;
          const label = btn.dataset.decoLabel;
          const isOwned = btn.dataset.decoOwned === '1';
          btn.disabled = true;
          try {
            if (isOwned) {
              const payload = type === 'frame' ? { frame: id } : (type === 'name_style' ? { name_style: id } : { title: label });
              await window.ekgApi('/api/account/decorations', { method: 'POST', body: payload });
              window.ekgToast('تم تفعيل الزخرفة وتظهر الآن في الدردشة ولوحة الصدارة!');
            } else {
              const res = await window.ekgApi('/api/shop/decorations/buy', { method: 'POST', body: { itemId: id } });
              if (res && (res.coins_balance !== undefined || res.balance !== undefined)) {
                const el = document.getElementById('shopBal');
                if (el) el.textContent = String(res.coins_balance ?? res.balance);
              }
              window.ekgToast('تم الشراء والتفعيل بنجاح!');
            }
            loadDecoShop();
          } catch (err) {
            window.ekgToast((err && err.message) || 'سجّل الدخول أولاً أو تأكد من رصيدك');
            btn.disabled = false;
          }
        });
      }
      loadDecoShop();

      // Crypto Deposit / Withdraw logic
      let cryptoCfg = { currencies: [] };
      const cTabs = document.querySelectorAll('#cryptoTabs [data-ctab]');
      const cDepBox = document.getElementById('cryptoDepositBox');
      const cWdBox = document.getElementById('cryptoWithdrawBox');
      cTabs.forEach((b) => b.addEventListener('click', () => {
        cTabs.forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        const isDep = b.dataset.ctab === 'deposit';
        if (cDepBox) cDepBox.style.display = isDep ? '' : 'none';
        if (cWdBox) cWdBox.style.display = isDep ? 'none' : '';
      }));

      function updateDepAddr() {
        const sel = document.getElementById('cryptoDepCur');
        const addrEl = document.getElementById('cryptoDepAddr');
        const netEl = document.getElementById('cryptoDepNet');
        if (!sel || !addrEl) return;
        const cur = (cryptoCfg.currencies || []).find((c) => c.id === sel.value);
        if (netEl) netEl.textContent = cur ? cur.network : '';
        addrEl.textContent = (cur && cur.address) ? cur.address : 'لم يتم تعيين عنوان المحفظة من لوحة الإدارة بعد';
      }
      const depSel = document.getElementById('cryptoDepCur');
      if (depSel) depSel.addEventListener('change', updateDepAddr);

      const copyBtn = document.getElementById('cryptoCopyAddr');
      if (copyBtn) copyBtn.addEventListener('click', async () => {
        const txt = (document.getElementById('cryptoDepAddr') || {}).textContent || '';
        if (!txt || txt.includes('لم يتم')) return;
        try { await navigator.clipboard.writeText(txt); window.ekgToast('تم نسخ العنوان بنجاح'); } catch { window.ekgToast(txt); }
      });

      async function loadCrypto() {
        try {
          cryptoCfg = await window.ekgApi('/api/crypto/config');
          updateDepAddr();
        } catch {}
        try {
          const r = await window.ekgApi('/api/crypto/requests');
          const list = r.requests || [];
          const h = document.getElementById('cryptoHistory');
          if (!h) return;
          if (!list.length) { h.innerHTML = ''; return; }
          const stMap = { pending: 'قيد المراجعة', approved: 'مكتمل ✓', rejected: 'مرفوض' };
          h.innerHTML = '<div style="font-weight:800;margin-bottom:6px;color:var(--text);">آخر طلباتك:</div>' +
            list.slice(0, 5).map((x) => '<div class="row" style="justify-content:space-between;padding:5px 0;border-top:1px solid var(--border);">' +
              '<span>' + (x.kind === 'deposit' ? 'إيداع' : 'سحب') + ' • ' + x.coins + ' كوينز (' + window.ekgEsc(x.currency) + ')</span>' +
              '<span class="badge">' + (stMap[x.status] || x.status) + '</span></div>').join('');
        } catch {}
      }

      const depBtn = document.getElementById('cryptoDepBtn');
      if (depBtn) depBtn.addEventListener('click', async () => {
        const sel = document.getElementById('cryptoDepCur');
        const cur = (cryptoCfg.currencies || []).find((c) => c.id === (sel && sel.value)) || { symbol: 'USDT', network: 'BNB Chain (BEP-20)' };
        const coins = Math.floor(Number((document.getElementById('cryptoDepCoins') || {}).value) || 0);
        const txHash = ((document.getElementById('cryptoTxHash') || {}).value || '').trim();
        depBtn.disabled = true;
        try {
          const res = await window.ekgApi('/api/crypto/deposit', { method: 'POST', body: { currency: cur.symbol, network: cur.network, coins, txHash } });
          if (res && res.autoVerified) {
            if (res.coins_balance !== null && res.coins_balance !== undefined) {
              const el = document.getElementById('shopBal');
              if (el) el.textContent = String(res.coins_balance);
            }
            window.ekgToast('تم التحقق التلقائي من TxHash وإضافة الكوينز فوراً!');
          } else {
            window.ekgToast((res && res.verifyNote) ? ('قيد المراجعة: ' + res.verifyNote) : 'تم إرسال طلب الإيداع! سيتم مراجعته أو تأكيده قريباً.');
          }
          document.getElementById('cryptoTxHash').value = '';
          loadCrypto();
        } catch (e) { window.ekgToast((e && e.message) || 'تعذّر إرسال الطلب'); }
        finally { depBtn.disabled = false; }
      });

      const wdBtn = document.getElementById('cryptoWdBtn');
      if (wdBtn) wdBtn.addEventListener('click', async () => {
        const sel = document.getElementById('cryptoWdCur');
        const cur = (cryptoCfg.currencies || []).find((c) => c.id === (sel && sel.value)) || { symbol: 'USDT', network: 'BNB Chain (BEP-20)' };
        const coins = Math.floor(Number((document.getElementById('cryptoWdCoins') || {}).value) || 0);
        const walletAddress = ((document.getElementById('cryptoWdAddr') || {}).value || '').trim();
        wdBtn.disabled = true;
        try {
          const res = await window.ekgApi('/api/crypto/withdraw', { method: 'POST', body: { currency: cur.symbol, network: cur.network, coins, walletAddress } });
          if (res && (res.coins_balance !== undefined || res.balance !== undefined)) {
            const el = document.getElementById('shopBal');
            if (el) el.textContent = String(res.coins_balance ?? res.balance);
          }
          window.ekgToast('تم إرسال طلب السحب بنجاح!');
          document.getElementById('cryptoWdAddr').value = '';
          loadCrypto();
        } catch (e) { window.ekgToast((e && e.message) || 'تعذّر إرسال طلب السحب'); }
        finally { wdBtn.disabled = false; }
      });
      loadCrypto();

      // Payment method switcher (Telegram Stars vs Crypto)
      const pmTabs = document.querySelectorAll('#payMethodTabs [data-paytab]');
      const pmStars = document.getElementById('payStarsPanel');
      const pmCrypto = document.getElementById('payCryptoPanel');
      pmTabs.forEach((b) => b.addEventListener('click', () => {
        pmTabs.forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        const isStars = b.dataset.paytab === 'stars';
        if (pmStars) pmStars.style.display = isStars ? '' : 'none';
        if (pmCrypto) pmCrypto.style.display = isStars ? 'none' : '';
      }));
    })();
  `;

  return renderLayout({
    title: 'متجر الكوينز',
    active: 'shop',
    bodyHtml: body,
    pageScript: script,
    ogTitle: 'متجر الكوينز — الكافي للألعاب',
    ogDescription: 'اشحن كوينز فوراً عبر نجوم تلجرام لتحديات 1v1 ودعم المطورين.'
  });
}
