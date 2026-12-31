// src/pages/account.js — El-Kafi Games v6 Account (XP Progress + Heatmap + 12 Achievements + Challenges + Cloud Saves + Profile Edit)
import { renderLayout } from '../layout.js';

export function renderAccountPage() {
  const body = `
    <style>
      .avatar-lg {
        width: 58px; height: 58px; border-radius: 18px; background: linear-gradient(135deg, var(--accent), var(--accent-2));
        color: #161106; font-weight: 900; font-size: 24px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      }
      .ach-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 10px; }
      .ach-card { background: var(--surface-2); border: 1px solid var(--border); border-radius: 15px; padding: 12px; opacity: .52; transition: all .2s; }
      .ach-card.on { opacity: 1; border-color: var(--border-strong); background: var(--accent-soft); }
      .ach-icon { font-size: 24px; margin-bottom: 4px; }
      .heat-row { display: grid; grid-template-columns: repeat(14, 1fr); gap: 5px; margin-top: 8px; }
      .heat-cell { aspect-ratio: 1; border-radius: 6px; background: var(--surface-2); border: 1px solid var(--border); }
      .heat-cell.l1 { background: rgba(212,168,83,.28); border-color: rgba(212,168,83,.4); }
      .heat-cell.l2 { background: rgba(212,168,83,.62); border-color: rgba(212,168,83,.75); }
      .heat-cell.l3 { background: #d4a853; border-color: #f4d382; }
    </style>

    <div id="authBox" class="card" style="max-width:460px;margin:18px auto;">
      <h1 style="font-size:21px;font-weight:900;margin-bottom:4px;">حسابك في الكافي للألعاب</h1>
      <p style="font-size:13px;color:var(--muted);margin-bottom:14px;">سجّل الدخول للحفظ السحابي، لوحات الصدارة، التحديات الأسبوعية، والإنجازات.</p>
      <div class="tabs" style="margin-bottom:12px;">
        <button class="tab-btn active" type="button" id="mLogin">تسجيل الدخول</button>
        <button class="tab-btn" type="button" id="mReg">حساب جديد</button>
      </div>
      <form id="authForm">
        <div class="field" id="nameWrap" style="display:none;"><label>الاسم المعروض</label><input class="input" id="displayName" maxlength="40" placeholder="مثال: بطل الكافي" /></div>
        <div class="field"><label>البريد الإلكتروني</label><input class="input" id="email" type="email" required /></div>
        <div class="field"><label>كلمة المرور (8 أحرف على الأقل)</label><input class="input" id="password" type="password" required minlength="8" /></div>
        <button class="btn btn-primary" type="submit" style="width:100%;" id="authSubmit">دخول</button>
      </form>
      <div id="googleAuthWrap" style="margin-top:14px;padding-top:14px;border-top:1px solid var(--border);text-align:center;">
        <div style="font-size:12px;color:var(--muted);margin-bottom:10px;">أو المتابعة بسرعة عبر</div>
        <div id="googleBtnWrap" style="display:flex;justify-content:center;min-height:42px;">
          <button type="button" id="googleFallbackBtn" class="btn btn-soft" style="width:100%;max-width:300px;gap:10px;border-color:var(--border-strong);">
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.6 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.7-.4-3.9z"/></svg>
            <span>المتابعة بحساب Google</span>
          </button>
        </div>
        <div id="tgBtnWrap" style="display:flex;justify-content:center;margin-top:10px;min-height:42px;">
          <a href="/api/auth/telegram/start" class="btn btn-soft" style="width:100%;max-width:300px;gap:10px;border-color:rgba(42,171,238,0.45);color:#38bdf8;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9.04 15.47 8.7 20.2c.49 0 .7-.21.95-.46l2.28-2.18 4.72 3.46c.87.48 1.48.23 1.71-.8l3.1-14.53c.28-1.29-.47-1.8-1.31-1.48L1.88 11.25c-1.25.49-1.23 1.19-.21 1.5l4.67 1.46L17.2 7.36c.51-.34.97-.15.59.19z"/></svg>
            <span>تسجيل الدخول باستخدام تيليجرام</span>
          </a>
        </div>
        <div id="tgErrBox" style="display:none;margin-top:10px;padding:8px 12px;border-radius:10px;background:rgba(225,29,72,0.14);border:1px solid rgba(225,29,72,0.4);color:#fda4af;font-size:12px;font-weight:700;"></div>
        <script>
          (function(){
            var err = new URLSearchParams(location.search).get('tg_err');
            if (!err) return;
            var msgs = {
              not_configured: 'أضف متغير TELEGRAM_OIDC_SECRET (Client Secret) في إعدادات Cloudflare Workers أولاً.',
              token_failed: 'فشل التحقق من رمز تيليجرام — تأكد من مطابقة Client Secret و Redirect URI.',
              no_code: 'لم يصل رمز الدخول من تيليجرام.',
              no_sub: 'تعذّر قراءة معرّف حساب تيليجرام.',
              suspended: 'هذا الحساب غير متاح.',
              callback_error: 'حدث خطأ أثناء إتمام تسجيل الدخول عبر تيليجرام.'
            };
            var box = document.getElementById('tgErrBox');
            if (box) { box.textContent = msgs[err] || ('خطأ تيليجرام: ' + err); box.style.display = 'block'; }
          })();
        </script>
      </div>
    </div>

    <div id="profileBox" style="display:none;">
      <div class="card" style="margin-bottom:14px;">
        <div class="row" style="justify-content:space-between;align-items:center;">
          <div class="row" style="flex:1;min-width:220px;">
            <div class="avatar-lg" id="pAvatar">ل</div>
            <div style="min-width:0;flex:1;">
              <div class="row" style="gap:7px;">
                <h1 id="pName" style="font-size:20px;font-weight:900;"></h1>
                <span class="badge badge-gold" id="pRole">لاعب</span>
              </div>
              <div id="pEmail" style="font-size:12.5px;color:var(--muted);"></div>
              <div style="margin-top:8px;max-width:340px;">
                <div class="row" style="justify-content:space-between;font-size:11px;font-weight:800;margin-bottom:4px;">
                  <span id="xpLvlTxt">المستوى 1</span>
                  <span id="xpNextTxt" style="color:var(--accent);">0 / 100 XP</span>
                </div>
                <div class="prog-track"><div class="prog-fill" id="xpBar" style="width:0%;"></div></div>
              </div>
            </div>
          </div>
          <button class="btn btn-soft btn-sm" type="button" id="verifyEmailBtn">تأكيد البريد</button>
          <button class="btn btn-danger btn-sm" type="button" id="logoutBtn">خروج</button>
          <button class="btn btn-soft btn-sm" type="button" id="deleteAccBtn" style="color:var(--danger);border-color:rgba(248,113,113,.35);">حذف الحساب</button>
        </div>
      </div>

      <style>
        .deco-grid { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
        .deco-chip { border: 1px solid var(--border); background: var(--surface-2); color: var(--text); border-radius: 999px; padding: 5px 11px; font-size: 12px; font-weight: 700; cursor: pointer; font-family: inherit; transition: transform .1s, border-color .15s; }
        .deco-chip:hover { border-color: var(--accent); }
        .deco-chip.on { border-color: #fbbf24; background: rgba(251,191,36,0.16); color: #fbbf24; }
        .frame-gold { box-shadow: 0 0 0 3px #fbbf24, 0 0 18px rgba(251,191,36,.6) !important; }
        .frame-cyan { box-shadow: 0 0 0 3px #38bdf8, 0 0 18px rgba(56,189,248,.65) !important; }
        .frame-fire { box-shadow: 0 0 0 3px #f43f5e, 0 0 18px rgba(244,63,94,.65) !important; }
        .frame-emerald { box-shadow: 0 0 0 3px #22c55e, 0 0 18px rgba(34,197,94,.6) !important; }
        .frame-purple { box-shadow: 0 0 0 3px #a855f7, 0 0 18px rgba(168,85,247,.65) !important; }
        .frame-rainbow { box-shadow: 0 0 0 3px #ec4899, 0 0 20px rgba(56,189,248,.55) !important; }
        .frame-diamond { box-shadow: 0 0 0 3px #e0f2fe, 0 0 18px rgba(186,230,253,.7) !important; }
        .frame-bronze { box-shadow: 0 0 0 3px #d97706, 0 0 14px rgba(217,119,6,.55) !important; }
        .frame-pink { box-shadow: 0 0 0 3px #f472b6, 0 0 18px rgba(244,114,182,.65) !important; }
        .frame-volt { box-shadow: 0 0 0 3px #eab308, 0 0 18px rgba(234,179,8,.65) !important; }
        .frame-eclipse { box-shadow: 0 0 0 3px #475569, 0 0 20px rgba(15,23,42,.9) !important; }
        .name-gold { background: linear-gradient(90deg,#fde68a,#f59e0b); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .name-cyan { background: linear-gradient(90deg,#7dd3fc,#0ea5e9); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .name-fire { background: linear-gradient(90deg,#fda4af,#f43f5e,#f97316); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .name-emerald { background: linear-gradient(90deg,#86efac,#10b981); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .name-purple { background: linear-gradient(90deg,#e9d5ff,#a855f7,#ec4899); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
      </style>
      <div class="card" style="margin-bottom:14px;" id="decoCard">
        <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:8px;">
          <strong style="font-size:14.5px;display:inline-flex;align-items:center;gap:6px;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>
            تزيين وزخرفة الحساب
          </strong>
          <div class="row" style="gap:6px;align-items:center;">
            <span class="badge badge-gold" id="pCustomTitle" style="display:none;"></span>
            <a href="/shop" class="btn btn-xs btn-primary" style="display:inline-flex;align-items:center;gap:4px;text-decoration:none;">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
              شراء من المتجر
            </a>
          </div>
        </div>
        <div style="font-size:12px;color:var(--muted);margin-bottom:4px;display:flex;align-items:center;gap:5px;">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="12" cy="12" r="4"/></svg>
          إطارات الصورة
        </div>
        <div class="deco-grid" id="frameGrid"><span style="font-size:12px;color:var(--muted);">جاري التحميل...</span></div>
        <div style="font-size:12px;color:var(--muted);margin:10px 0 4px;display:flex;align-items:center;gap:5px;">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>
          الألقاب والشارات
        </div>
        <div class="deco-grid" id="titleGrid"></div>
        <div style="font-size:12px;color:var(--muted);margin:10px 0 4px;display:flex;align-items:center;gap:5px;">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/></svg>
          ألوان وتأثيرات الاسم
        </div>
        <div class="deco-grid" id="nameStyleGrid"></div>
      </div>
      <script>
        (function(){
          var LOCK_SVG = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="vertical-align:-1px;margin-inline-end:3px;opacity:.85;"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
          var CHECK_SVG = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" style="vertical-align:-1px;margin-inline-end:3px;"><path d="M20 6 9 17l-5-5"/></svg>';
          var state = { items: [], owned: new Set(), equipped: { frame: '', title: '', name_style: '' } };

          function applyPreview() {
            var eq = state.equipped || {};
            var av = document.getElementById('pAvatar');
            if (av) {
              Array.from(av.classList).forEach(function(c){ if (c.indexOf('frame-') === 0) av.classList.remove(c); });
              if (eq.frame) av.classList.add(eq.frame);
            }
            var nm = document.getElementById('pName');
            if (nm) {
              Array.from(nm.classList).forEach(function(c){ if (c.indexOf('name-') === 0) nm.classList.remove(c); });
              if (eq.name_style) nm.classList.add(eq.name_style);
            }
            var tt = document.getElementById('pCustomTitle');
            if (tt) {
              if (eq.title) { tt.textContent = eq.title; tt.style.display = 'inline-flex'; }
              else { tt.style.display = 'none'; }
            }
          }

          function chipHtml(id, type, label, price, isOwned, isOn, extraCls) {
            var icon = isOn ? CHECK_SVG : (isOwned ? '' : LOCK_SVG);
            var priceTxt = isOwned ? '' : ' <span style="opacity:.75;font-size:10.5px;">(' + price + ')</span>';
            var lockedStyle = isOwned ? '' : 'opacity:.65;border-style:dashed;';
            return '<button type="button" class="deco-chip ' + (isOn ? 'on ' : '') + (extraCls || '') + '" style="display:inline-flex;align-items:center;gap:2px;' + lockedStyle + '" data-did="' + id + '" data-dtype="' + type + '" data-dlabel="' + label + '" data-downed="' + (isOwned ? '1' : '0') + '">' + icon + label + priceTxt + '</button>';
          }

          function render() {
            var eq = state.equipped || {};
            var frames = state.items.filter(function(i){ return i.type === 'frame'; });
            var nstyles = state.items.filter(function(i){ return i.type === 'name_style'; });
            var titles = state.items.filter(function(i){ return i.type === 'title'; });

            var fg = document.getElementById('frameGrid');
            if (fg) fg.innerHTML = chipHtml('', 'frame', 'افتراضي', 0, true, !eq.frame) +
              frames.map(function(i){ return chipHtml(i.id, 'frame', i.label, i.price, state.owned.has(i.id), eq.frame === i.id); }).join('');

            var tg = document.getElementById('titleGrid');
            if (tg) tg.innerHTML = chipHtml('', 'title', 'بدون لقب', 0, true, !eq.title) +
              titles.map(function(i){ return chipHtml(i.id, 'title', i.label, i.price, state.owned.has(i.id), eq.title === i.label); }).join('');

            var ng = document.getElementById('nameStyleGrid');
            if (ng) ng.innerHTML = chipHtml('', 'name_style', 'أبيض', 0, true, !eq.name_style) +
              nstyles.map(function(i){ return chipHtml(i.id, 'name_style', i.label, i.price, state.owned.has(i.id), eq.name_style === i.id, i.id); }).join('');

            applyPreview();
          }

          async function loadDecos() {
            try {
              var d = await window.ekgApi('/api/shop/decorations');
              state.items = (d.items || d.catalog || []).map(function(i){ return Object.assign({}, i, { price: i.price ?? i.cost ?? 0 }); });
              state.owned = new Set(d.owned || []);
              state.equipped = d.equipped || { frame: '', title: '', name_style: '' };
              render();
            } catch (e) {
              var fg = document.getElementById('frameGrid');
              if (fg) fg.innerHTML = '<span style="font-size:12px;color:var(--muted);">سجّل الدخول لعرض وتفعيل الزخارف</span>';
            }
          }

          var card = document.getElementById('decoCard');
          if (card) card.addEventListener('click', async function(e) {
            var b = e.target.closest('[data-did]');
            if (!b) return;
            var isOwned = b.dataset.downed === '1';
            if (!isOwned) {
              if (window.ekgToast) window.ekgToast('هذا العنصر مدفوع — اشترِه بالكوينز من المتجر');
              location.href = '/shop';
              return;
            }
            var type = b.dataset.dtype;
            var val = type === 'title' ? (b.dataset.did ? b.dataset.dlabel : '') : b.dataset.did;
            var payload = {};
            payload[type] = val;
            try {
              await window.ekgApi('/api/account/decorations', { method: 'POST', body: payload });
              state.equipped[type] = val;
              render();
              if (window.ekgToast) window.ekgToast('تم تحديث مظهرك في الدردشة ولوحة الصدارة');
            } catch (err) {
              if (window.ekgToast) window.ekgToast((err && err.message) || 'تعذّر الحفظ');
            }
          });

          setTimeout(loadDecos, 250);
        })();
      </script>

      <div class="kpi-grid">
        <div class="kpi"><div class="kpi-val" id="kLvl">1</div><div class="kpi-lbl">المستوى</div></div>
        <div class="kpi"><div class="kpi-val" id="kXp">0</div><div class="kpi-lbl">نقاط الخبرة (XP)</div></div>
        <div class="kpi"><div class="kpi-val" id="kStreak">0</div><div class="kpi-lbl">سلسلة اللعب (أيام)</div></div>
        <div class="kpi"><div class="kpi-val" id="kAch">0/12</div><div class="kpi-lbl">الإنجازات</div></div>
      </div>

      <div class="card" style="margin-bottom:14px;">
        <div class="row" style="justify-content:space-between;align-items:center;gap:10px;">
          <strong style="font-size:13.5px;">🎟️ لديك كود هدية / ترويجي؟</strong>
          <div class="row" style="flex:1;min-width:200px;gap:8px;">
            <input class="input" id="promoCodeInput" placeholder="مثال: ELKAFI50" dir="ltr" maxlength="32" style="flex:1;min-width:120px;text-transform:uppercase;" />
            <button class="btn btn-primary btn-sm" type="button" id="promoRedeemBtn">تفعيل</button>
          </div>
        </div>
      </div>

      <div class="card" style="margin-bottom:14px;">
        <div class="row" style="justify-content:space-between;align-items:center;gap:10px;">
          <div>
            <strong style="font-size:13.5px;display:block;">🎬 شاهد إعلان واربح كوينز</strong>
            <span style="font-size:12px;color:var(--muted);">+5 كوينز لكل إعلان (حتى 10 يومياً على الويب وتلجرام)</span>
          </div>
          <button class="btn btn-primary btn-sm" type="button" id="watchAdCoinBtn">شاهد واربح +5</button>
        </div>
      </div>

      <div class="card" style="margin-bottom:14px;">
        <div class="row" style="justify-content:space-between;align-items:center;gap:10px;">
          <div>
            <strong style="font-size:13.5px;display:block;">🎯 مهام وعروض AdGem</strong>
            <span style="font-size:12px;color:var(--muted);">أكمل المهام أو جرّب تطبيقات واربح كوينز إضافية تلقائياً</span>
          </div>
          <button class="btn btn-soft btn-sm" type="button" id="openAdgemBtn">فتح العروض</button>
        </div>
      </div>

      <div class="tabs" id="accTabs">
        <button class="tab-btn active" type="button" data-tab="overview">النشاط والإنجازات</button>
        <button class="tab-btn" type="button" data-tab="rewards">المكافآت</button>
        <button class="tab-btn" type="button" data-tab="social">الأصدقاء والبطولات</button>
        <button class="tab-btn" type="button" data-tab="notifs">الإشعارات</button>
        <button class="tab-btn" type="button" data-tab="challenges">التحديات</button>
        <button class="tab-btn" type="button" data-tab="saves">الحفظ السحابي</button>
        <button class="tab-btn" type="button" data-tab="settings">الإعدادات</button>
      </div>

      <section class="tab-panel" id="tab-rewards">
        <div class="card" style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <div>
            <strong style="display:block;font-size:14.5px;">🎡 عجلة الحظ اليومية</strong>
            <div style="font-size:12px;color:var(--muted);" id="spinStatusText">لفة مجانية واحدة يومياً لربح XP أو كوينز!</div>
          </div>
          <button class="btn btn-primary btn-sm" type="button" id="spinBtn">لف العجلة</button>
        </div>
        <div class="grid-2" style="margin-bottom:12px;">
          <div class="card">
            <div style="font-size:12px;color:var(--muted);">رصيد الكافي كوينز</div>
            <div style="font-size:30px;font-weight:900;color:var(--accent);" id="walletCoinsVal">0</div>
            <div style="font-size:11.5px;color:var(--muted);" id="walletMetaVal">اربح الكوينز من البطولات والإحالات الموثّقة</div>
            <div style="margin-top:10px;"><a class="btn btn-soft btn-xs" href="/sponsor">أعلن معنا / ارعَ بطولة</a></div>
          </div>
          <div class="card">
            <strong style="display:block;font-size:14.5px;margin-bottom:6px;">🎁 ادعُ أصدقاءك واربح كوينز</strong>
            <div style="font-size:12px;color:var(--muted);margin-bottom:8px;" id="refStatsText">تُحتسب المكافأة بعد أن يلعب صديقك في يومين مختلفين.</div>
            <div class="row" style="gap:6px;">
              <code id="refCodeEl" dir="ltr" style="padding:6px 10px;border-radius:9px;background:var(--surface-2);font-weight:900;color:var(--accent);">—</code>
              <button class="btn btn-soft btn-xs" type="button" id="refCopyBtn">نسخ الرابط</button>
              <a class="btn btn-ok btn-xs" id="refWaBtn" target="_blank" rel="noopener">واتساب</a>
            </div>
          </div>
        </div>
        <div class="card" style="margin-bottom:12px;">
          <h2 style="font-size:15px;font-weight:900;margin-bottom:10px;">متجر الجوائز والاستبدال</h2>
          <div id="rewardsStoreList" style="display:grid;grid-template-columns:1fr;gap:8px;"><div class="empty">جاري التحميل...</div></div>
        </div>
        <div class="grid-2">
          <div class="card">
            <strong style="display:block;font-size:14px;margin-bottom:8px;">طلبات الاستبدال</strong>
            <div id="redemptionsList" style="display:flex;flex-direction:column;gap:7px;font-size:12.5px;"></div>
          </div>
          <div class="card">
            <strong style="display:block;font-size:14px;margin-bottom:8px;">سجل الكوينز</strong>
            <div id="coinTxList" style="display:flex;flex-direction:column;gap:7px;font-size:12px;"></div>
          </div>
        </div>
      </section>

      <section class="tab-panel" id="tab-social">
        <div class="grid-2">
          <div class="card">
            <h2 style="font-size:15px;font-weight:900;margin-bottom:10px;">🏆 البطولات النشطة</h2>
            <div id="accTournamentsList" style="display:flex;flex-direction:column;gap:8px;"><div class="empty">لا توجد بطولات حالياً</div></div>
          </div>
          <div class="card">
            <div class="row" style="justify-content:space-between;margin-bottom:10px;">
              <h2 style="font-size:15px;font-weight:900;">الأصدقاء</h2>
              <span class="badge" id="socialCounts">0 متابع • 0 يتابع</span>
            </div>
            <div id="followingList" style="display:flex;flex-direction:column;gap:7px;margin-bottom:12px;"><div class="empty">لا تتابع أحداً بعد</div></div>
            <strong style="font-size:13px;display:block;margin-bottom:6px;">آخر أرقام الأصدقاء</strong>
            <div id="friendsFeedList" style="display:flex;flex-direction:column;gap:7px;"></div>
          </div>
        </div>
      </section>

      <section class="tab-panel" id="tab-notifs">
        <div class="card">
          <div class="row" style="justify-content:space-between;margin-bottom:10px;">
            <strong style="font-size:15px;">الإشعارات</strong>
            <button class="btn btn-soft btn-xs" type="button" id="accNotifReadBtn">تحديد الكل كمقروء</button>
          </div>
          <div id="accNotifsList" style="display:flex;flex-direction:column;gap:8px;"><div class="empty">لا توجد إشعارات بعد</div></div>
        </div>
      </section>

      <section class="tab-panel active" id="tab-overview">
        <div class="card" id="checkinCard" style="margin-bottom:12px;display:none;">
          <div class="row" style="justify-content:space-between;">
            <div>
              <strong style="font-size:14.5px;">🎁 مكافأة الدخول اليومي</strong>
              <div style="font-size:12px;color:var(--muted);" id="checkinSub">اليوم 1</div>
            </div>
            <button class="btn btn-primary btn-sm" type="button" id="checkinBtn">استلام +10 XP</button>
          </div>
        </div>
        <div class="card" style="margin-bottom:12px;">
          <div class="row" style="justify-content:space-between;">
            <strong style="font-size:14.5px;">نشاط آخر 14 يوماً</strong>
            <span style="font-size:12px;color:var(--muted);">إجمالي الجلسات: <strong id="kSessions">0</strong> • أطول سلسلة: <strong id="kLongStreak">0</strong> يوم</span>
          </div>
          <div class="heat-row" id="heatRow"></div>
        </div>
        <div class="card">
          <h2 style="font-size:15.5px;font-weight:900;margin-bottom:10px;">🏅 الإنجازات والشارات</h2>
          <div class="ach-grid" id="achGrid"><div class="empty">جاري التحميل...</div></div>
        </div>
      </section>

      <section class="tab-panel" id="tab-challenges">
        <div id="accChallenges" style="display:flex;flex-direction:column;gap:10px;"><div class="empty">جاري التحميل...</div></div>
      </section>

      <section class="tab-panel" id="tab-saves">
        <div class="card" style="margin-bottom:12px;">
          <div class="row" style="justify-content:space-between;">
            <div>
              <strong style="font-size:14px;">الذاكرة أوفلاين على هذا الجهاز (<span id="offlineCount">0</span> لعبة)</strong>
              <div style="font-size:12px;color:var(--muted);">قائمة اللعب لاحقاً: <span id="watchCount">0</span> لعبة</div>
            </div>
            <button class="btn btn-danger btn-sm" type="button" id="clearOfflineBtn">مسح ذاكرة الجهاز</button>
          </div>
        </div>
        <div class="card">
          <h2 style="font-size:15.5px;font-weight:900;margin-bottom:10px;">☁️ ملفات الحفظ السحابي (D1)</h2>
          <div id="cloudSavesList" style="display:flex;flex-direction:column;gap:8px;"><div class="empty">جاري التحميل...</div></div>
        </div>
      </section>

      <section class="tab-panel" id="tab-settings">
        <div class="grid-2">
          <div class="card">
            <h2 style="font-size:15.5px;font-weight:900;margin-bottom:10px;">تعديل البيانات الشخصية</h2>
            <form id="profileForm" style="margin-bottom:14px;">
              <div class="field"><label>الاسم المعروض</label><input class="input" id="editNameInput" maxlength="60" required /></div>
              <button class="btn btn-primary btn-sm" type="submit">حفظ الاسم</button>
            </form>
            <form id="passForm" style="padding-top:12px;border-top:1px solid var(--border);">
              <strong style="display:block;font-size:13.5px;margin-bottom:8px;">تغيير كلمة المرور</strong>
              <div class="field"><label>كلمة المرور الحالية</label><input class="input" id="curPass" type="password" required /></div>
              <div class="field"><label>كلمة المرور الجديدة (8 أحرف+)</label><input class="input" id="newPass" type="password" minlength="8" required /></div>
              <button class="btn btn-soft btn-sm" type="submit">تحديث كلمة المرور</button>
            </form>
            <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border);">
              <div class="row" style="justify-content:space-between;margin-bottom:8px;">
                <strong style="font-size:13.5px;">الأجهزة النشطة</strong>
                <button class="btn btn-danger btn-xs" type="button" id="revokeOthersBtn">إغلاق الأخرى</button>
              </div>
              <div id="sessionsList" style="display:flex;flex-direction:column;gap:6px;font-size:12px;margin-bottom:10px;"></div>
              <a class="btn btn-soft btn-xs" href="/api/account/export" target="_blank" rel="noopener">تصدير بياناتي (JSON)</a>
            </div>
            <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border);">
              <strong style="display:block;font-size:13.5px;margin-bottom:6px;">إشعارات تلجرام الشخصية</strong>
              <div id="tgLinkBox" style="font-size:12.5px;color:var(--muted);">جاري التحقق...</div>
            </div>
          </div>

          <div class="card">
            <h2 style="font-size:15.5px;font-weight:900;margin-bottom:10px;">تفضيلات التجربة</h2>
            <div class="field">
              <label>حجم الخط (الوصولية)</label>
              <select class="select" id="fontScaleSel">
                <option value="md">طبيعي</option>
                <option value="lg">كبير</option>
                <option value="xl">أكبر</option>
              </select>
            </div>
            <div class="row" style="justify-content:space-between;padding:10px 0;border-top:1px solid var(--border);">
              <div>
                <strong style="font-size:13px;">وضع توفير البيانات والحركة</strong>
                <div style="font-size:11.5px;color:var(--muted);">يوقف الحركات الخلفية لتسريع الهاتف</div>
              </div>
              <button class="btn btn-soft btn-sm" type="button" id="saverToggleBtn">تفعيل</button>
            </div>

            <div id="devReqCard" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border);">
              <h3 style="font-size:14.5px;font-weight:900;margin-bottom:6px;">طلب صلاحية مطور</h3>
              <div id="devReqStatusBox" style="display:none;margin-bottom:10px;padding:10px 12px;border-radius:12px;background:var(--surface-2);border:1px solid var(--border-strong);font-size:12.5px;"></div>
              <p style="font-size:12px;color:var(--muted);margin-bottom:10px;">ارفع ألعابك HTML5 واحصل على أرباحك عبر بنكيلي أو سداد أو مصرفي.</p>
              <form id="devReqForm">
                <div class="field"><label>اسم الاستوديو / المطور</label><input class="input" id="drStudio" required /></div>
                <div class="field"><label>رابط أعمالك (اختياري)</label><input class="input" id="drUrl" type="url" placeholder="https://" /></div>
                <div class="field"><label>لماذا تريد النشر؟</label><textarea class="textarea" id="drReason" required></textarea></div>
                <button class="btn btn-primary btn-sm" type="submit">إرسال الطلب للمراجعة</button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;

  const script = `
    (async function () {
      const $ = (id) => document.getElementById(id);
      let mode = 'login';
      function setMode(next) {
        mode = next;
        $('mLogin').classList.toggle('active', mode === 'login');
        $('mReg').classList.toggle('active', mode === 'register');
        $('nameWrap').style.display = mode === 'register' ? 'block' : 'none';
        $('authSubmit').textContent = mode === 'login' ? 'دخول' : 'إنشاء الحساب';
      }
      $('mLogin').addEventListener('click', () => setMode('login'));
      $('mReg').addEventListener('click', () => setMode('register'));

      $('authForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const body = { email: $('email').value, password: $('password').value };
          if (mode === 'register') {
            body.displayName = $('displayName').value || 'لاعب';
            const ref = localStorage.getItem('ekg_ref_code');
            if (ref) body.referralCode = ref;
          }
          await window.ekgApi(mode === 'login' ? '/api/auth/login' : '/api/auth/register', { method: 'POST', body });
          if (mode === 'register') localStorage.removeItem('ekg_ref_code');
          location.reload();
        } catch (err) { window.ekgToast(err.message); }
      });

      const u = await window.ekgAuthReady;
      if (!u) {
        try {
          const f = await (window.ekgFeaturesReady || Promise.resolve({}));
          const fb = $('googleFallbackBtn');
          if (f && f.googleClientId) {
            const gs = document.createElement('script');
            gs.src = 'https://accounts.google.com/gsi/client';
            gs.async = true; gs.defer = true;
            gs.onload = () => {
              if (!window.google || !window.google.accounts || !window.google.accounts.id) return;
              window.google.accounts.id.initialize({
                client_id: f.googleClientId,
                callback: async (resp) => {
                  try {
                    const refCode = localStorage.getItem('ekg_ref_code') || '';
                    await window.ekgApi('/api/auth/google', { method: 'POST', body: { credential: resp.credential, refCode } });
                    localStorage.removeItem('ekg_ref_code');
                    location.reload();
                  } catch (err) { window.ekgToast(err.message); }
                }
              });
              const wrap = $('googleBtnWrap');
              if (wrap) wrap.innerHTML = '';
              window.google.accounts.id.renderButton(wrap, { theme: 'filled_black', size: 'large', text: 'signin_with', shape: 'pill', locale: 'ar' });
            };
            document.head.appendChild(gs);
          } else if (fb) {
            fb.addEventListener('click', () => window.ekgToast('أضف Google Client ID في لوحة التحكم → الإعدادات لتفعيل الدخول عبر Google'));
          }
        } catch {}
        return;
      }

      $('authBox').style.display = 'none';
      $('profileBox').style.display = 'block';
      const displayName = u.displayName || u.display_name || 'لاعب';
      $('pName').textContent = displayName;
      $('pAvatar').textContent = displayName.trim().charAt(0).toUpperCase() || 'ل';
      $('editNameInput').value = displayName;
      $('pEmail').textContent = u.email;
      const roleMap = { admin: 'مدير', dev: 'مطور معتمد', player: 'لاعب' };
      $('pRole').textContent = roleMap[u.role] || 'لاعب';
      if (u.role === 'dev' || u.role === 'admin') $('devReqCard').style.display = 'none';

      const xp = Number(u.xp || 0);
      const lvl = Math.floor(xp / 100) + 1;
      const into = xp % 100;
      $('kXp').textContent = xp;
      $('kLvl').textContent = lvl;
      $('xpLvlTxt').textContent = 'المستوى ' + lvl;
      $('xpNextTxt').textContent = into + ' / 100 XP للمستوى التالي';
      $('xpBar').style.width = into + '%';

      $('accTabs').addEventListener('click', (e) => {
        const b = e.target.closest('[data-tab]');
        if (!b) return;
        document.querySelectorAll('#accTabs .tab-btn').forEach((x) => x.classList.toggle('active', x === b));
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === 'tab-' + b.dataset.tab));
      });

      // Stats + Activity Heatmap + Achievements + Dev Request Status
      window.ekgApi('/api/account/stats').then((st) => {
        $('kStreak').textContent = st.streak || 0;
        $('kLongStreak').textContent = st.longestStreak || 0;
        $('kSessions').textContent = st.totalSessions || 0;

        // 14-day heatmap
        const map = new Map((st.activityDays || []).map((d) => [d.day, Number(d.sessions || 0)]));
        const cells = [];
        for (let i = 13; i >= 0; i--) {
          const dt = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
          const c = map.get(dt) || 0;
          const cls = c >= 5 ? 'l3' : (c >= 2 ? 'l2' : (c >= 1 ? 'l1' : ''));
          cells.push('<div class="heat-cell ' + cls + '" title="' + dt + ': ' + c + ' جلسة"></div>');
        }
        $('heatRow').innerHTML = cells.join('');

        // Achievements
        const achs = st.achievements || [];
        const unlockedCount = achs.filter((a) => a.unlocked).length;
        $('kAch').textContent = unlockedCount + '/' + achs.length;
        $('achGrid').innerHTML = achs.map((a) =>
          '<div class="ach-card ' + (a.unlocked ? 'on' : '') + '">' +
          '<div class="row" style="justify-content:space-between;"><span class="ach-icon">' + a.icon + '</span>' +
          '<span class="badge ' + (a.unlocked ? 'badge-gold' : '') + '">+' + a.xp + ' XP</span></div>' +
          '<strong style="font-size:13px;display:block;">' + window.ekgEsc(a.title) + '</strong>' +
          '<div style="font-size:11.5px;color:var(--muted);">' + window.ekgEsc(a.desc) + '</div></div>'
        ).join('');

        // Developer Request status
        const dr = st.developerRequest;
        if (dr && $('devReqStatusBox')) {
          const stLbl = dr.status === 'approved' ? 'مقبول' : (dr.status === 'rejected' ? 'مرفوض' : 'قيد المراجعة');
          $('devReqStatusBox').style.display = 'block';
          $('devReqStatusBox').innerHTML = '<strong>حالة طلبك الأخير (' + window.ekgEsc(dr.studio_name) + '):</strong> <span class="badge badge-gold">' + stLbl + '</span>' +
            (dr.admin_note ? '<div style="margin-top:4px;color:var(--muted);">ملاحظة الإدارة: ' + window.ekgEsc(dr.admin_note) + '</div>' : '');
        }
      }).catch(() => {});

      // V7: Daily Check-In Reward
      async function loadCheckin() {
        try {
          const d = await window.ekgApi('/api/account/checkin');
          $('checkinCard').style.display = 'block';
          if (d.claimedToday) {
            $('checkinSub').textContent = 'عد غداً لمواصلة السلسلة (اليوم ' + d.streakDay + ')';
            $('checkinBtn').textContent = 'تم الاستلام ✓';
            $('checkinBtn').disabled = true;
            $('checkinBtn').className = 'btn btn-soft btn-sm';
          } else {
            $('checkinSub').textContent = 'اليوم ' + d.streakDay + ' من 7 في سلسلة الدخول';
            $('checkinBtn').textContent = 'استلام +' + d.nextXp + ' XP';
            $('checkinBtn').disabled = false;
            $('checkinBtn').className = 'btn btn-primary btn-sm';
          }
        } catch {}
      }
      $('checkinBtn').addEventListener('click', async () => {
        try {
          const r = await window.ekgApi('/api/account/checkin', { method: 'POST' });
          window.ekgToast('🎁 مبروك! +' + r.xpAwarded + ' XP');
          loadCheckin();
        } catch (err) { window.ekgToast(err.message); }
      });
      loadCheckin();

      // V8: Personal Telegram Account Linking
      async function loadTelegramLink() {
        const box = $('tgLinkBox');
        if (!box) return;
        try {
          const d = await window.ekgApi('/api/account/telegram-link');
          if (!d.configured) {
            box.textContent = 'بوت تلجرام غير مُفعّل حالياً من الإدارة.';
            return;
          }
          if (d.linked) {
            box.innerHTML = '<div class="row" style="justify-content:space-between;"><span>✅ مربوط' + (d.username ? ' (@' + window.ekgEsc(d.username) + ')' : '') + ' — تصلك الإشعارات هنا</span><button class="btn btn-danger btn-xs" type="button" id="tgUnlinkBtn">إلغاء الربط</button></div>';
            $('tgUnlinkBtn').addEventListener('click', async () => {
              await window.ekgApi('/api/account/telegram-link', { method: 'DELETE' }).catch(() => {});
              window.ekgToast('تم إلغاء ربط تلجرام'); loadTelegramLink();
            });
          } else {
            box.innerHTML = '<div style="margin-bottom:8px;">اربط حسابك لتصلك إشعارات البطولات والردود وتتابع ترتيبك عبر البوت.</div>' +
              '<button class="btn btn-primary btn-xs" type="button" id="tgGenCodeBtn">ربط حساب تلجرام</button>' +
              '<div id="tgCodeArea" style="margin-top:8px;"></div>';
            $('tgGenCodeBtn').addEventListener('click', async () => {
              try {
                const r = await window.ekgApi('/api/account/telegram-link', { method: 'POST' });
                const cmd = '/link ' + r.code;
                const botHtml = r.botUsername ? (' <a href="https://t.me/' + encodeURIComponent(r.botUsername) + '" target="_blank" rel="noopener" style="color:var(--accent);font-weight:800;">@' + window.ekgEsc(r.botUsername) + '</a>') : '';
                $('tgCodeArea').innerHTML =
                  '<div style="padding:10px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border-strong);">' +
                  '<div style="margin-bottom:6px;">أرسل هذا الأمر إلى البوت' + botHtml + ' (صالح 10 دقائق):</div>' +
                  '<div class="row" style="justify-content:space-between;"><code style="font-size:15px;font-weight:900;color:var(--accent);" dir="ltr">' + window.ekgEsc(cmd) + '</code>' +
                  '<button class="btn btn-soft btn-xs" type="button" id="tgCopyCmdBtn">نسخ</button></div></div>';
                $('tgCopyCmdBtn').addEventListener('click', async () => {
                  if (navigator.clipboard) await navigator.clipboard.writeText(cmd).catch(() => {});
                  window.ekgToast('تم نسخ أمر الربط');
                });
              } catch (err) { window.ekgToast(err.message); }
            });
          }
        } catch { box.textContent = 'تعذر التحقق من حالة تلجرام.'; }
      }
      loadTelegramLink();

      // V10: Coins Wallet, Referrals & Rewards Store
      async function loadWalletAndRewards() {
        try {
          const [w, rw] = await Promise.all([
            window.ekgApi('/api/account/wallet'),
            window.ekgApi('/api/rewards')
          ]);
          const bal = Number(w.coinsBalance || 0);
          $('walletCoinsVal').textContent = bal.toLocaleString();
          $('walletMetaVal').textContent = 'إجمالي ما ربحته: ' + Number(w.totalEarned || 0).toLocaleString() + ' كوينز • سعر الصرف: ' + (w.mruPerUsd || 40) + ' MRU / $';
          const ref = w.referral || {};
          $('refCodeEl').textContent = ref.code || '—';
          $('refStatsText').textContent = 'دعوات: ' + (ref.totalInvited || 0) + ' (موثّقة: ' + (ref.verifiedInvited || 0) + ') • مكافأة الدعوة: +' + (ref.inviterBonusCoins || 40) + ' لك و+' + (ref.inviteeBonusCoins || 20) + ' لصديقك بعد يومَي لعب.';
          const refUrl = ref.url || location.origin;
          $('refWaBtn').href = 'https://wa.me/?text=' + encodeURIComponent('العب ألعاب مجانية واربح جوائز على الكافي للألعاب! سجّل من رابطي: ' + refUrl);
          $('refCopyBtn').onclick = async () => {
            if (navigator.clipboard) await navigator.clipboard.writeText(refUrl).catch(() => {});
            window.ekgToast('تم نسخ رابط الدعوة');
          };
          const items = rw.items || [];
          const ownedSet = new Set((w.cosmetics || []).map((c) => c.item_id));
          $('rewardsStoreList').innerHTML = items.length ? items.map((it) => {
            const owned = ownedSet.has(it.id);
            const soldOut = Number(it.stock) === 0;
            const kindLbl = { cosmetic: 'عنصر رقمي', mobile_credit: 'رصيد إنترنت', cash_payout: 'سحب محلي', vip: 'عضوية VIP' }[it.kind] || '';
            return '<div class="row" style="justify-content:space-between;padding:11px;border-radius:12px;background:var(--surface-2);border:1px solid var(--border);gap:10px;">' +
              '<div><strong style="font-size:13.5px;">' + window.ekgEsc(it.title_ar) + '</strong> <span class="badge">' + kindLbl + '</span>' +
              '<div style="font-size:11.5px;color:var(--muted);">' + window.ekgEsc(it.description_ar || '') + (Number(it.stock) > 0 ? (' • المتبقي: ' + it.stock) : '') + '</div></div>' +
              (owned ? '<span class="badge badge-ok">مملوك ✓</span>'
                : (soldOut ? '<span class="badge">نفدت</span>'
                  : '<button class="btn btn-primary btn-xs" type="button" data-redeem-id="' + window.ekgEsc(it.id) + '" data-redeem-kind="' + window.ekgEsc(it.kind) + '" data-redeem-title="' + window.ekgEsc(it.title_ar) + '">' + it.coin_cost + ' كوينز</button>')) +
              '</div>';
          }).join('') : '<div class="empty">لا توجد جوائز حالياً</div>';

          const stMap = { pending: 'قيد المراجعة', approved: 'تم التنفيذ ✓', rejected: 'مرفوض (أُرجع)' };
          const reds = w.redemptions || [];
          $('redemptionsList').innerHTML = reds.length ? reds.map((r) =>
            '<div class="row" style="justify-content:space-between;padding:8px;border-radius:9px;background:var(--surface-2);">' +
            '<span>' + window.ekgEsc(r.item_title) + ' (' + r.coin_cost + ')</span>' +
            '<span class="badge ' + (r.status === 'approved' ? 'badge-ok' : (r.status === 'rejected' ? 'badge-danger' : 'badge-gold')) + '">' + (stMap[r.status] || r.status) + '</span></div>'
          ).join('') : '<div class="empty">لا توجد طلبات استبدال</div>';

          const txs = w.transactions || [];
          $('coinTxList').innerHTML = txs.length ? txs.map((t) =>
            '<div class="row" style="justify-content:space-between;padding:7px;border-radius:9px;background:var(--surface-2);">' +
            '<span>' + window.ekgEsc(t.note || t.kind) + '</span>' +
            '<strong style="color:' + (t.delta >= 0 ? 'var(--ok)' : 'var(--danger)') + ';">' + (t.delta >= 0 ? '+' : '') + t.delta + '</strong></div>'
          ).join('') : '<div class="empty">لا توجد معاملات بعد</div>';
        } catch {}
      }
      $('rewardsStoreList').addEventListener('click', async (e) => {
        const b = e.target.closest('[data-redeem-id]');
        if (!b) return;
        const kind = b.dataset.redeemKind;
        let deliveryMethod = 'digital', destination = '';
        if (kind !== 'cosmetic') {
          destination = prompt('أدخل رقم الهاتف / حساب ' + (kind === 'mobile_credit' ? 'الشحن (موريتل/ماتل/شنقيتل)' : 'بنكيلي / سداد / مصرفي') + ' لاستلام «' + b.dataset.redeemTitle + '»:', '') || '';
          if (!destination.trim()) return;
          deliveryMethod = kind === 'mobile_credit' ? 'mobile_credit' : (prompt('اختر الوسيلة (bankily / sedad / masrvi):', 'bankily') || 'bankily');
        } else if (!confirm('استبدال «' + b.dataset.redeemTitle + '»؟')) {
          return;
        }
        try {
          const r = await window.ekgApi('/api/rewards/' + encodeURIComponent(b.dataset.redeemId) + '/redeem', {
            method: 'POST',
            body: { deliveryMethod, destination }
          });
          window.ekgToast(r.status === 'approved' ? '🎉 تم فتح العنصر فوراً!' : '✅ تم إرسال طلب الاستبدال للمراجعة');
          loadWalletAndRewards();
        } catch (err) { window.ekgToast(err.message); }
      });
      async function loadSpin() {
        try {
          const s = await window.ekgApi('/api/account/spin');
          if (s.spunToday && s.prize) {
            $('spinStatusText').textContent = 'ربحت اليوم: ' + s.prize.label + ' — عد غداً للفة جديدة!';
            $('spinBtn').textContent = 'تمت اللفة ✓';
            $('spinBtn').disabled = true;
            $('spinBtn').className = 'btn btn-soft btn-sm';
          }
        } catch {}
      }
      $('spinBtn').addEventListener('click', async () => {
        $('spinBtn').disabled = true;
        try {
          const r = await window.ekgApi('/api/account/spin', { method: 'POST' });
          window.ekgToast('🎉 مبروك! ربحت ' + r.prize.label);
          loadSpin();
          loadWalletAndRewards();
        } catch (err) {
          window.ekgToast(err.message);
          loadSpin();
        }
      });
      loadSpin();
      loadWalletAndRewards();

      // V7: Active Tournaments & Social Follows
      async function loadAccTournaments() {
        try {
          const d = await window.ekgApi('/api/tournaments');
          const list = d.tournaments || [];
          $('accTournamentsList').innerHTML = list.length ? list.map((t) =>
            '<div style="padding:10px 12px;border-radius:12px;background:var(--surface-2);border:1px solid var(--border);">' +
            '<div class="row" style="justify-content:space-between;"><div><strong style="font-size:13.5px;">' + window.ekgEsc(t.title_ar) + '</strong>' +
            '<div style="font-size:11.5px;color:var(--muted);">' + window.ekgEsc(t.game_title || '') + ' • ' + (t.players_count || 0) + ' مشارك</div></div>' +
            (t.joined ? '<a class="btn btn-ok btn-xs" href="/play?game=' + encodeURIComponent(t.game_id) + '">العب الآن</a>'
              : '<button class="btn btn-primary btn-xs" type="button" data-join-trn="' + window.ekgEsc(t.id) + '">انضمام</button>') +
            '</div></div>'
          ).join('') : '<div class="empty">لا توجد بطولات نشطة حالياً</div>';
        } catch {}
      }
      $('accTournamentsList').addEventListener('click', async (e) => {
        const b = e.target.closest('[data-join-trn]');
        if (!b) return;
        try { await window.ekgApi('/api/tournaments/' + encodeURIComponent(b.dataset.joinTrn) + '/join', { method: 'POST' }); window.ekgToast('تم الانضمام للبطولة!'); loadAccTournaments(); }
        catch (err) { window.ekgToast(err.message); }
      });
      loadAccTournaments();

      async function loadSocial() {
        try {
          const d = await window.ekgApi('/api/account/social');
          $('socialCounts').textContent = (d.followersCount || 0) + ' متابع • ' + (d.followingCount || 0) + ' يتابع';
          const fol = d.following || [];
          $('followingList').innerHTML = fol.length ? fol.map((p) =>
            '<a href="/u/' + encodeURIComponent(p.id) + '" class="row" style="justify-content:space-between;padding:8px 10px;border-radius:10px;background:var(--surface-2);text-decoration:none;color:inherit;">' +
            '<strong>' + window.ekgEsc(p.display_name || 'لاعب') + '</strong><span class="badge">' + (p.xp || 0) + ' XP</span></a>'
          ).join('') : '<div class="empty">اضغط على اسم أي لاعب في الصدارة أو الدردشة لمتابعته</div>';
          const feed = d.friendsFeed || [];
          $('friendsFeedList').innerHTML = feed.length ? feed.map((f) =>
            '<a href="/play?game=' + encodeURIComponent(f.game_id) + '" class="row" style="justify-content:space-between;padding:7px 10px;border-radius:10px;background:var(--surface-2);text-decoration:none;color:inherit;font-size:12px;">' +
            '<span><strong>' + window.ekgEsc(f.display_name) + '</strong> في ' + window.ekgEsc(f.title_ar) + '</span>' +
            '<strong style="color:var(--accent);">' + Number(f.score).toLocaleString() + '</strong></a>'
          ).join('') : '<div class="empty" style="padding:10px;">لا يوجد نشاط حديث بعد</div>';
        } catch {}
      }
      loadSocial();

      // V7: Active Sessions Manager
      async function loadSessions() {
        try {
          const d = await window.ekgApi('/api/account/sessions');
          $('sessionsList').innerHTML = (d.sessions || []).map((s) =>
            '<div class="row" style="justify-content:space-between;padding:6px 9px;border-radius:9px;background:var(--surface-2);">' +
            '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:75%;">' + window.ekgEsc(s.device) + '</span>' +
            (s.isCurrent ? '<span class="badge badge-ok">هذا الجهاز</span>' : '<span style="color:var(--muted);">' + window.ekgTimeAgo(s.createdAt) + '</span>') + '</div>'
          ).join('');
        } catch {}
      }
      $('revokeOthersBtn').addEventListener('click', async () => {
        if (!confirm('تسجيل الخروج من جميع الأجهزة الأخرى؟')) return;
        await window.ekgApi('/api/account/sessions/revoke-others', { method: 'POST' });
        window.ekgToast('تم إغلاق كل الجلسات الأخرى'); loadSessions();
      });
      loadSessions();

      async function loadAccNotifs() {
        try {
          const d = await window.ekgApi('/api/notifications');
          const list = d.notifications || [];
          $('accNotifsList').innerHTML = list.length ? list.map((n) =>
            '<a href="' + window.ekgSafeHref(n.link || '/home') + '" style="display:block;text-decoration:none;color:inherit;padding:10px 12px;border-radius:12px;background:' + (n.is_read ? 'var(--surface-2)' : 'var(--accent-soft)') + ';border:1px solid ' + (n.is_read ? 'var(--border)' : 'var(--border-strong)') + ';">' +
            '<div class="row" style="justify-content:space-between;"><strong style="font-size:13px;">' + window.ekgEsc(n.title) + '</strong><span style="font-size:11px;color:var(--muted);">' + window.ekgTimeAgo(n.created_at) + '</span></div>' +
            (n.body ? '<div style="font-size:12px;color:var(--muted);margin-top:2px;">' + window.ekgEsc(n.body) + '</div>' : '') + '</a>'
          ).join('') : '<div class="empty">لا توجد إشعارات بعد</div>';
          if (d.unread === 0) document.querySelectorAll('[data-acc-link]').forEach((el) => el.classList.remove('has-unread'));
        } catch {}
      }
      $('accNotifReadBtn').addEventListener('click', async () => {
        await window.ekgApi('/api/notifications/read', { method: 'POST', body: {} }).catch(() => {});
        loadAccNotifs();
      });
      loadAccNotifs();

      async function loadAccChallenges() {
        try {
          const d = await window.ekgApi('/api/challenges');
          const list = d.challenges || [];
          $('accChallenges').innerHTML = list.length ? list.map((ch) => {
            const pct = Math.min(100, Math.round((ch.progress / Math.max(1, ch.target_value)) * 100));
            return '<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:6px;">' +
              '<strong>' + window.ekgEsc(ch.title_ar) + '</strong><span class="badge badge-gold">+' + ch.xp_reward + ' XP</span></div>' +
              '<div style="font-size:12.5px;color:var(--muted);margin-bottom:8px;">' + window.ekgEsc(ch.description_ar || '') + '</div>' +
              '<div class="prog-track" style="margin-bottom:8px;"><div class="prog-fill" style="width:' + pct + '%;"></div></div>' +
              '<div class="row" style="justify-content:space-between;font-size:12px;"><span>' + ch.progress + ' / ' + ch.target_value + '</span>' +
              (ch.claimed ? '<span class="badge badge-ok">تم الاستلام ✓</span>' :
                (ch.completed ? '<button class="btn btn-primary btn-sm" type="button" data-claim="' + window.ekgEsc(ch.id) + '">استلام المكافأة</button>' : '<span style="color:var(--accent);">' + pct + '%</span>')) +
              '</div></div>';
          }).join('') : '<div class="card empty">لا توجد تحديات نشطة حالياً</div>';
        } catch {}
      }
      $('accChallenges').addEventListener('click', async (e) => {
        const b = e.target.closest('[data-claim]');
        if (!b) return;
        try {
          const r = await window.ekgApi('/api/challenges/' + encodeURIComponent(b.dataset.claim) + '/claim', { method: 'POST' });
          window.ekgToast('تم استلام +' + r.xpReward + ' XP 🎉');
          loadAccChallenges();
        } catch (err) { window.ekgToast(err.message); }
      });
      loadAccChallenges();

      async function loadCloudSaves() {
        try {
          const d = await window.ekgApi('/api/account/saves');
          const list = d.saves || [];
          $('cloudSavesList').innerHTML = list.length ? list.map((s) =>
            '<div class="row" style="justify-content:space-between;padding:9px 11px;border-radius:12px;background:var(--surface-2);border:1px solid var(--border);">' +
            '<div><strong>' + window.ekgEsc(s.title_ar || s.game_id) + '</strong> <span class="badge">' + window.ekgEsc(s.slot) + '</span>' +
            '<div style="font-size:11.5px;color:var(--muted);">' + Math.max(1, Math.round((s.size_bytes || 0) / 1024)) + ' KB • ' + window.ekgTimeAgo(s.updated_at) + '</div></div>' +
            '<button class="btn btn-danger btn-xs" type="button" data-delsave="' + window.ekgEsc(s.game_id) + '" data-slot="' + window.ekgEsc(s.slot) + '">حذف</button></div>'
          ).join('') : '<div class="empty">لا توجد حفظات سحابية بعد. ستُحفظ ألعاب PlaySDK تلقائياً هنا!</div>';
        } catch {}
      }
      $('cloudSavesList').addEventListener('click', async (e) => {
        const b = e.target.closest('[data-delsave]');
        if (!b || !confirm('حذف ملف الحفظ السحابي؟')) return;
        try {
          await window.ekgApi('/api/games/' + encodeURIComponent(b.dataset.delsave) + '/save?slot=' + encodeURIComponent(b.dataset.slot), { method: 'DELETE' });
          window.ekgToast('تم حذف الحفظ');
          loadCloudSaves();
        } catch (err) { window.ekgToast(err.message); }
      });
      loadCloudSaves();

      // Profile & Password
      $('profileForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const r = await window.ekgApi('/api/account/profile', { method: 'PUT', body: { displayName: $('editNameInput').value } });
          $('pName').textContent = r.displayName;
          $('pAvatar').textContent = r.displayName.charAt(0).toUpperCase();
          window.ekgToast('تم تحديث الاسم بنجاح');
        } catch (err) { window.ekgToast(err.message); }
      });
      $('passForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await window.ekgApi('/api/account/password', { method: 'POST', body: { currentPassword: $('curPass').value, newPassword: $('newPass').value } });
          $('passForm').reset();
          window.ekgToast('تم تحديث كلمة المرور وتسجيل الخروج من الأجهزة الأخرى');
        } catch (err) { window.ekgToast(err.message); }
      });

      // Preferences
      const fs = $('fontScaleSel');
      fs.value = localStorage.getItem('ekg_font_scale') || 'md';
      fs.addEventListener('change', () => {
        localStorage.setItem('ekg_font_scale', fs.value);
        document.documentElement.dataset.font = fs.value;
        window.ekgToast('تم تحديث حجم الخط');
      });
      const svBtn = $('saverToggleBtn');
      function syncSaver() {
        const on = localStorage.getItem('ekg_saver') === '1';
        svBtn.textContent = on ? 'مُفعّل (إيقاف)' : 'تفعيل';
        svBtn.className = 'btn btn-sm ' + (on ? 'btn-ok' : 'btn-soft');
      }
      syncSaver();
      svBtn.addEventListener('click', () => {
        const next = localStorage.getItem('ekg_saver') === '1' ? '0' : '1';
        localStorage.setItem('ekg_saver', next);
        if (next === '1') document.documentElement.dataset.saver = '1';
        else delete document.documentElement.dataset.saver;
        syncSaver();
      });

      const off = JSON.parse(localStorage.getItem('ekg_offline_games') || '[]');
      const wl = JSON.parse(localStorage.getItem('ekg_watchlist') || '[]');
      $('offlineCount').textContent = off.length;
      $('watchCount').textContent = wl.length;
      $('clearOfflineBtn').addEventListener('click', async () => {
        if ('caches' in window) await caches.delete('ekg-offline-v2').catch(() => {});
        localStorage.removeItem('ekg_offline_games');
        $('offlineCount').textContent = '0';
        window.ekgToast('تم مسح ذاكرة الأوفلاين');
      });

      $('logoutBtn').addEventListener('click', async () => {
        await window.ekgApi('/api/auth/logout', { method: 'POST' }).catch(() => {});
        location.reload();
      });
      if ($('promoRedeemBtn')) $('promoRedeemBtn').addEventListener('click', async () => {
        const inp = $('promoCodeInput');
        const code = (inp && inp.value || '').trim().toUpperCase();
        if (!code) { window.ekgToast('أدخل الكود الترويجي أولاً'); return; }
        try {
          const res = await window.ekgApi('/api/promos/redeem', { method: 'POST', body: { code } });
          window.ekgToast(res.message || 'تم تفعيل الكود بنجاح!');
          if (inp) inp.value = '';
        } catch (err) { window.ekgToast(err.message); }
      });
      if ($('watchAdCoinBtn')) $('watchAdCoinBtn').addEventListener('click', async () => {
        const btn = $('watchAdCoinBtn');
        btn.disabled = true;
        try {
          if (typeof window.ekgShowTgRewardedAd === 'function' && typeof window.show_11175039 === 'function') {
            await window.ekgShowTgRewardedAd(async () => {
              const res = await window.ekgApi('/api/account/ad-reward', { method: 'POST' });
              window.ekgToast(res.message || '🎉 تم إضافة +5 كوينز!');
            });
            btn.disabled = false;
            return;
          }
          // Regular web fallback: sleek frosted-glass A-ADS 2467328 rewarded modal with 5s countdown
          const modal = document.createElement('div');
          modal.className = 'modal-bg open';
          modal.innerHTML =
            '<div class="modal-box" style="text-align:center;">' +
              '<span class="badge badge-gold" style="margin-bottom:10px;">إعلان بمكافأة (+5 كوينز)</span>' +
              '<div style="margin:10px auto;border-radius:12px;overflow:hidden;background:var(--surface-2);padding:8px;">' +
                '<iframe data-aa="2467328" src="https://acceptable.a-ads.com/2467328/?size=Adaptive" title="A-ADS" style="border:0;padding:0;width:100%;min-height:90px;height:auto;overflow:hidden;display:block;margin:auto;"></iframe>' +
              '</div>' +
              '<div id="ekgAdCnt" style="font-size:28px;font-weight:900;color:var(--accent);margin:8px 0;">15</div>' +
              '<button type="button" class="btn btn-primary btn-sm" id="ekgAdClaimBtn" disabled style="width:100%;">انتظر 15 ثانية للحصول على المكافأة</button>' +
            '</div>';
          document.body.appendChild(modal);
          let left = 15;
          const cntEl = modal.querySelector('#ekgAdCnt');
          const claimBtn = modal.querySelector('#ekgAdClaimBtn');
          const timer = setInterval(() => {
            left--;
            if (cntEl) cntEl.textContent = left > 0 ? String(left) : '✓';
            if (left <= 0) {
              clearInterval(timer);
              claimBtn.disabled = false;
              claimBtn.textContent = 'استلام +5 كوينز';
            } else {
              claimBtn.textContent = 'انتظر ' + left + ' ثوانٍ للحصول على المكافأة';
            }
          }, 1000);
          claimBtn.addEventListener('click', async () => {
            claimBtn.disabled = true;
            try {
              const res = await window.ekgApi('/api/account/ad-reward', { method: 'POST' });
              window.ekgToast(res.message || '🎉 تم إضافة +5 كوينز!');
            } catch (err) {
              window.ekgToast(err.message || 'تعذر إضافة المكافأة');
            } finally {
              modal.remove();
              btn.disabled = false;
            }
          });
        } catch (err) {
          window.ekgToast(err.message || 'تعذر تشغيل الإعلان حالياً');
          btn.disabled = false;
        }
      });
      if ($('openAdgemBtn')) $('openAdgemBtn').addEventListener('click', async () => {
        try {
          const f = await (window.ekgFeaturesReady || Promise.resolve({}));
          const appId = (f && f.adgemAppId) || '';
          if (!appId) { window.ekgToast('أضف AdGem App ID في لوحة التحكم → الإعدادات لتفعيل العروض'); return; }
          const pid = encodeURIComponent((u && u.id) || '');
          window.open('https://adunits.adgem.com/wall?appid=' + encodeURIComponent(appId) + '&playerid=' + pid, '_blank', 'noopener');
        } catch { window.ekgToast('تعذر فتح جدار العروض حالياً'); }
      });
      if ($('verifyEmailBtn')) $('verifyEmailBtn').addEventListener('click', async () => {
        try {
          const res = await window.ekgApi('/api/account/verify-request', { method: 'POST' });
          window.ekgToast(res.message || 'تم إرسال رابط التفعيل إلى بريدك الإلكتروني');
        } catch (err) { window.ekgToast(err.message); }
      });
      if ($('deleteAccBtn')) $('deleteAccBtn').addEventListener('click', async () => {
        if (!confirm('هل أنت متأكد من رغبتك في حذف حسابك نهائياً؟ سيتم إرسال رابط مشفّر مؤقت (صالح 5 دقائق) إلى بريدك الإلكتروني.')) return;
        try {
          const res = await window.ekgApi('/api/account/delete-request', { method: 'POST' });
          window.ekgToast(res.message || 'تم إنشاء رابط حذف الحساب المؤقت (5 دقائق)');
        } catch (err) { window.ekgToast(err.message); }
      });

      $('devReqForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await window.ekgApi('/api/account/developer-request', {
            method: 'POST',
            body: { studioName: $('drStudio').value, portfolioUrl: $('drUrl').value, reason: $('drReason').value }
          });
          $('devReqForm').reset();
          window.ekgToast('تم إرسال طلب المطور للمراجعة');
        } catch (err) { window.ekgToast(err.message); }
      });
    })();
  `;

  return renderLayout({ title: 'الحساب', active: 'account', bodyHtml: body, pageScript: script });
}
