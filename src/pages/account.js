// src/pages/account.js — El-Kafi Games v5 Account (Streaks + Offline Storage Manager + Data Saver + Font Scale + Dev Request)
import { renderLayout } from '../layout.js';

export function renderAccountPage() {
  const body = `
    <div id="authBox" class="card" style="max-width:460px;margin:16px auto;">
      <h1 style="font-size:20px;font-weight:900;margin-bottom:4px;">حسابك في الكافي للألعاب</h1>
      <p style="font-size:13px;color:var(--muted);margin-bottom:14px;">سجّل الدخول لحفظ نقاطك، سلاسل اللعب اليومية، والمفضلة.</p>
      <div class="tabs" style="margin-bottom:12px;">
        <button class="tab-btn active" type="button" id="mLogin">تسجيل الدخول</button>
        <button class="tab-btn" type="button" id="mReg">حساب جديد</button>
      </div>
      <form id="authForm">
        <div class="field" id="nameWrap" style="display:none;"><label>الاسم المعروض</label><input class="input" id="displayName" maxlength="40" /></div>
        <div class="field"><label>البريد الإلكتروني</label><input class="input" id="email" type="email" required /></div>
        <div class="field"><label>كلمة المرور</label><input class="input" id="password" type="password" required minlength="6" /></div>
        <button class="btn btn-primary" type="submit" style="width:100%;" id="authSubmit">دخول</button>
      </form>
    </div>

    <div id="profileBox" style="display:none;">
      <div class="card" style="margin-bottom:14px;">
        <div class="row" style="justify-content:space-between;">
          <div>
            <h1 id="pName" style="font-size:21px;font-weight:900;"></h1>
            <div id="pEmail" style="font-size:13px;color:var(--muted);"></div>
          </div>
          <div class="row">
            <span class="badge badge-gold" id="pRole">لاعب</span>
            <button class="btn btn-danger btn-sm" type="button" id="logoutBtn">خروج</button>
          </div>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi"><div class="kpi-val" id="kLvl">1</div><div class="kpi-lbl">المستوى</div></div>
        <div class="kpi"><div class="kpi-val" id="kXp">0</div><div class="kpi-lbl">نقاط الخبرة (XP)</div></div>
        <div class="kpi"><div class="kpi-val" id="kStreak">0</div><div class="kpi-lbl">سلسلة اللعب (أيام)</div></div>
        <div class="kpi"><div class="kpi-val" id="kSessions">0</div><div class="kpi-lbl">إجمالي الجلسات</div></div>
      </div>

      <div class="grid-2">
        <section class="card" id="devReqCard">
          <h2 style="font-size:15.5px;font-weight:900;margin-bottom:8px;">طلب صلاحية مطور</h2>
          <p style="font-size:12.5px;color:var(--muted);margin-bottom:10px;">ارفع ألعابك HTML5 واحصل على أرباحك عبر بنكيلي أو سداد أو مصرفي.</p>
          <form id="devReqForm">
            <div class="field"><label>اسم الاستوديو / المطور</label><input class="input" id="drStudio" required /></div>
            <div class="field"><label>رابط أعمالك (اختياري)</label><input class="input" id="drUrl" type="url" placeholder="https://" /></div>
            <div class="field"><label>لماذا تريد النشر؟</label><textarea class="textarea" id="drReason" required></textarea></div>
            <button class="btn btn-primary btn-sm" type="submit">إرسال الطلب للمراجعة</button>
          </form>
        </section>

        <section class="card">
          <h2 style="font-size:15.5px;font-weight:900;margin-bottom:10px;">الشارات وإعدادات التجربة</h2>
          <div class="row" id="badgesWrap" style="margin-bottom:14px;"></div>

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
          <div class="row" style="justify-content:space-between;padding:10px 0;border-top:1px solid var(--border);">
            <div>
              <strong style="font-size:13px;">التخزين أوفلاين (<span id="offlineCount">0</span> لعبة)</strong>
              <div style="font-size:11.5px;color:var(--muted);">قائمة اللعب لاحقاً: <span id="watchCount">0</span> لعبة</div>
            </div>
            <button class="btn btn-danger btn-sm" type="button" id="clearOfflineBtn">مسح الذاكرة</button>
          </div>
        </section>
      </div>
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
          if (mode === 'register') body.displayName = $('displayName').value || 'لاعب';
          await window.ekgApi(mode === 'login' ? '/api/auth/login' : '/api/auth/register', { method: 'POST', body });
          location.reload();
        } catch (err) { window.ekgToast(err.message); }
      });

      const u = await window.ekgAuthReady;
      if (!u) return;

      $('authBox').style.display = 'none';
      $('profileBox').style.display = 'block';
      $('pName').textContent = u.display_name || 'لاعب';
      $('pEmail').textContent = u.email;
      const roleMap = { admin: 'مدير', dev: 'مطور معتمد', player: 'لاعب' };
      $('pRole').textContent = roleMap[u.role] || 'لاعب';
      if (u.role === 'dev' || u.role === 'admin') $('devReqCard').style.display = 'none';

      const xp = u.xp || 0;
      $('kXp').textContent = xp;
      $('kLvl').textContent = Math.floor(xp / 100) + 1;

      const badges = [];
      if (xp >= 10) badges.push('بداية قوية');
      if (xp >= 100) badges.push('لاعب نشط');
      if (u.role === 'dev' || u.role === 'admin') badges.push('صانع ألعاب');
      $('badgesWrap').innerHTML = (badges.length ? badges : ['لاعب جديد']).map((b) => '<span class="badge badge-gold">' + b + '</span>').join('');

      window.ekgApi('/api/account/stats').then((st) => {
        $('kStreak').textContent = st.streak || 0;
        $('kSessions').textContent = st.totalSessions || 0;
        if ((st.current_streak || st.streak || 0) >= 3) {
          $('badgesWrap').innerHTML += '<span class="badge badge-ok">مثابر ' + st.streak + ' أيام</span>';
        }
      }).catch(() => {});

      // Preferences: Font Scale, Data Saver, Offline Cache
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
        if ('caches' in window) await caches.delete('ekg-offline-v1').catch(() => {});
        localStorage.removeItem('ekg_offline_games');
        $('offlineCount').textContent = '0';
        window.ekgToast('تم مسح الذاكرة المؤقتة أوفلاين');
      });

      $('logoutBtn').addEventListener('click', async () => {
        await window.ekgApi('/api/auth/logout', { method: 'POST' }).catch(() => {});
        location.reload();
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
