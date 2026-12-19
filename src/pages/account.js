// src/pages/account.js — Account, XP Level, Achievements, Developer Application Request
import { renderLayout } from '../layout.js';

export function renderAccountPage() {
  const body = `
    <style>
      .auth-shell { max-width: 500px; margin: 8px auto 0; }
      .seg { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; background: var(--surface-2); padding: 5px; border-radius: 14px; margin-bottom: 16px; }
      .seg button { border: 0; background: transparent; color: var(--muted); padding: 9px; border-radius: 10px; font-family: inherit; font-weight: 800; font-size: 13px; cursor: pointer; }
      .seg button.active { background: var(--surface); color: var(--text); }
      .avatar { width: 60px; height: 60px; border-radius: 18px; background: var(--accent-soft); border: 1px solid var(--border-strong); color: var(--accent); font-size: 24px; font-weight: 900; display: flex; align-items: center; justify-content: center; }
      .xp-track { height: 8px; border-radius: 999px; background: var(--surface-2); overflow: hidden; margin-top: 8px; }
      .xp-fill { height: 100%; background: linear-gradient(90deg, var(--accent), var(--accent-2)); transition: width .4s var(--spring); }
    </style>

    <div class="auth-shell reveal d1">
      <div class="card" id="authCard">
        <div class="seg">
          <button id="tabLogin" class="active">تسجيل الدخول</button>
          <button id="tabRegister">إنشاء حساب</button>
        </div>
        <div class="field"><label>البريد الإلكتروني</label><input class="input" id="email" type="email" placeholder="name@example.com" /></div>
        <div class="field hidden" id="nameWrap"><label>الاسم المعروض</label><input class="input" id="displayName" placeholder="اسمك" /></div>
        <div class="field"><label>كلمة المرور</label><input class="input" id="password" type="password" placeholder="8 أحرف على الأقل" /></div>
        <button class="btn btn-primary" style="width:100%" id="submitAuth">دخول</button>
      </div>

      <div class="card hidden" id="profileCard">
        <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px">
          <div class="avatar" id="profAvatar">K</div>
          <div>
            <h2 id="profName" style="font-size:18px;font-weight:900"></h2>
            <div id="profEmail" style="font-size:12.5px;color:var(--muted)"></div>
            <span class="chip" id="profRole" style="margin-top:4px"></span>
          </div>
        </div>
        <div style="margin-bottom:16px">
          <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted)"><span id="lvlLbl">المستوى 1</span><span id="xpLbl">0 XP</span></div>
          <div class="xp-track"><div class="xp-fill" id="xpFill" style="width:0%"></div></div>
        </div>
        <div id="badgesWrap" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:16px"></div>

        <div id="devReqBox" class="hidden" style="border-top:1px solid var(--border);padding-top:14px;margin-top:10px">
          <h3 style="font-size:15px;font-weight:800;margin-bottom:8px">طلب الانضمام كمطور ألعاب</h3>
          <div class="field"><label>اسم الاستوديو / المطور</label><input class="input" id="reqStudio" placeholder="مثال: Studio El-Kafi" /></div>
          <div class="field"><label>رابط أعمالك (اختياري)</label><input class="input" id="reqPort" placeholder="https://github.com/..." /></div>
          <div class="field"><label>نبذة عن الألعاب التي ستنشرها</label><textarea id="reqReason" rows="2" placeholder="ألعاب HTML5 خفيفة..."></textarea></div>
          <button class="btn btn-primary" style="width:100%" id="sendDevReq">إرسال طلب المطور للإدارة</button>
          <div id="devReqStatus" style="font-size:12px;color:var(--muted);margin-top:8px"></div>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;margin-top:16px">
          <a class="btn hidden" id="goDev" href="/dev">فتح لوحة المطور</a>
          <button class="btn btn-danger" id="logoutBtn">تسجيل الخروج</button>
        </div>
      </div>
    </div>
  `;

  const script = `
    (async function () {
      let mode = 'login';
      const $ = (id) => document.getElementById(id);

      function setMode(next) {
        mode = next;
        $('tabLogin').classList.toggle('active', mode === 'login');
        $('tabRegister').classList.toggle('active', mode === 'register');
        $('nameWrap').classList.toggle('hidden', mode === 'login');
        $('submitAuth').textContent = mode === 'login' ? 'دخول' : 'إنشاء الحساب';
      }
      $('tabLogin').onclick = () => setMode('login');
      $('tabRegister').onclick = () => setMode('register');

      $('submitAuth').onclick = async () => {
        try {
          const body = { email: $('email').value, password: $('password').value };
          if (mode === 'register') body.displayName = $('displayName').value;
          const d = await window.ekgApi(mode === 'login' ? '/api/auth/login' : '/api/auth/register', { method: 'POST', body });
          window.ekgToast('تم تسجيل الدخول بنجاح');
          location.href = d.user.role === 'dev' ? '/dev' : '/home';
        } catch (e) { window.ekgToast(e.message); }
      };

      $('sendDevReq').onclick = async () => {
        try {
          await window.ekgApi('/api/account/developer-request', {
            method: 'POST',
            body: { studioName: $('reqStudio').value, portfolioUrl: $('reqPort').value, reason: $('reqReason').value }
          });
          window.ekgToast('تم إرسال طلب المطور للمراجعة');
          $('devReqStatus').textContent = 'حالة طلبك: قيد المراجعة من الإدارة.';
        } catch (e) { window.ekgToast(e.message); }
      };

      $('logoutBtn').onclick = async () => {
        await window.ekgApi('/api/auth/logout', { method: 'POST' });
        location.href = '/home';
      };

      const u = await window.ekgAuthReady;
      if (!u) return;
      $('authCard').classList.add('hidden');
      $('profileCard').classList.remove('hidden');
      $('profName').textContent = u.displayName;
      $('profEmail').textContent = u.email;
      $('profAvatar').textContent = (u.displayName || 'K').trim().slice(0, 1).toUpperCase();
      $('profRole').textContent = u.isAdmin ? 'الإدارة' : (u.role === 'dev' ? 'مطور معتمد' : 'لاعب');
      const xp = u.xp || 0;
      const lvl = Math.floor(xp / 100) + 1;
      $('lvlLbl').textContent = 'المستوى ' + lvl;
      $('xpLbl').textContent = xp + ' XP';
      $('xpFill').style.width = (xp % 100) + '%';
      $('goDev').classList.toggle('hidden', u.role !== 'dev' && !u.isAdmin);
      $('devReqBox').classList.toggle('hidden', u.role !== 'player');

      const badges = [];
      if (xp >= 10) badges.push('لاعب نشط');
      if (u.role === 'dev' || u.isAdmin) badges.push('مطور معتمد');
      if (u.isAdmin) badges.push('مدير المنصة');
      $('badgesWrap').innerHTML = badges.map(b => '<span class="chip ok">' + b + '</span>').join('');
    })();
  `;

  return renderLayout({ title: 'الحساب', active: 'account', bodyHtml: body, pageScript: script });
}
