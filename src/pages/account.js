// src/pages/account.js — Dedicated Account & Auth (/account & /login)
import { renderLayout } from '../layout.js';

export function renderAccountPage() {
  const body = `
    <style>
      .auth-shell { max-width: 480px; margin: 12px auto 0; }
      .seg {
        display: grid; grid-template-columns: 1fr 1fr; gap: 6px;
        background: var(--surface-2); padding: 5px; border-radius: 14px; margin-bottom: 18px;
      }
      .seg button {
        border: 0; background: transparent; color: var(--muted); padding: 9px;
        border-radius: 10px; font-family: inherit; font-weight: 800; font-size: 13px; cursor: pointer;
        transition: all .25s var(--spring);
      }
      .seg button.active { background: var(--surface); color: var(--text); box-shadow: 0 4px 14px rgba(0,0,0,0.2); }
      .avatar {
        width: 62px; height: 62px; border-radius: 18px;
        background: var(--accent-soft); border: 1px solid var(--border-strong);
        color: var(--accent); font-size: 24px; font-weight: 900;
        display: flex; align-items: center; justify-content: center;
      }
    </style>

    <div class="auth-shell reveal d1">
      <div class="card" id="authCard">
        <div class="seg">
          <button id="tabLogin" class="active">تسجيل الدخول</button>
          <button id="tabRegister">إنشاء حساب</button>
        </div>
        <div class="field"><label>البريد الإلكتروني</label><input class="input" id="email" type="email" autocomplete="email" placeholder="name@example.com" /></div>
        <div class="field hidden" id="nameWrap"><label>الاسم المعروض</label><input class="input" id="displayName" placeholder="اسمك الكامل أو لقَبك" /></div>
        <div class="field"><label>كلمة المرور</label><input class="input" id="password" type="password" autocomplete="current-password" placeholder="8 أحرف على الأقل" /></div>
        <div class="field hidden" id="roleWrap">
          <label>نوع الحساب</label>
          <select id="accountType">
            <option value="player">لاعب</option>
            <option value="dev">مطور ألعاب (رفع ومراجعة الألعاب)</option>
          </select>
        </div>
        <button class="btn btn-primary" style="width:100%;margin-top:6px" id="submitAuth">دخول</button>
      </div>

      <div class="card hidden" id="profileCard">
        <div style="display:flex;align-items:center;gap:14px;margin-bottom:18px">
          <div class="avatar" id="profAvatar">K</div>
          <div>
            <h2 id="profName" style="font-size:19px;font-weight:900"></h2>
            <div id="profEmail" style="font-size:13px;color:var(--muted)"></div>
            <div style="margin-top:6px"><span class="chip" id="profRole"></span></div>
          </div>
        </div>
        <div class="kpi-grid">
          <div class="kpi"><div class="val" id="profXp">0</div><div class="lbl">نقاط الخبرة (XP)</div></div>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px">
          <a class="btn hidden" id="goDev" href="/dev">الدخول إلى لوحة المطور</a>
          <a class="btn btn-primary hidden" id="goAdmin" href="/admin">الدخول إلى لوحة الإدارة</a>
          <button class="btn" id="upgradeDevBtn">ترقية حسابي إلى مطور ألعاب</button>
          <button class="btn btn-danger" id="logoutBtn">تسجيل الخروج</button>
        </div>
      </div>
    </div>
  `;

  const script = `
    (async function () {
      let mode = 'login';
      const $ = (id) => document.getElementById(id);

      function renderUser(u) {
        if (!u) {
          $('authCard').classList.remove('hidden');
          $('profileCard').classList.add('hidden');
          return;
        }
        $('authCard').classList.add('hidden');
        $('profileCard').classList.remove('hidden');
        $('profName').textContent = u.displayName;
        $('profEmail').textContent = u.email;
        $('profAvatar').textContent = (u.displayName || 'K').trim().slice(0, 1).toUpperCase();
        $('profRole').textContent = u.isAdmin ? 'مدير المنصة' : (u.role === 'dev' ? 'مطور ألعاب' : 'لاعب');
        $('profXp').textContent = u.xp || 0;
        $('goDev').classList.toggle('hidden', u.role !== 'dev' && !u.isAdmin);
        $('goAdmin').classList.toggle('hidden', !u.isAdmin);
        $('upgradeDevBtn').classList.toggle('hidden', u.role === 'dev' || u.isAdmin);
      }

      function setMode(next) {
        mode = next;
        $('tabLogin').classList.toggle('active', mode === 'login');
        $('tabRegister').classList.toggle('active', mode === 'register');
        $('nameWrap').classList.toggle('hidden', mode === 'login');
        $('roleWrap').classList.toggle('hidden', mode === 'login');
        $('submitAuth').textContent = mode === 'login' ? 'دخول' : 'إنشاء الحساب';
      }

      $('tabLogin').onclick = () => setMode('login');
      $('tabRegister').onclick = () => setMode('register');

      $('submitAuth').onclick = async () => {
        try {
          const body = { email: $('email').value, password: $('password').value };
          if (mode === 'register') {
            body.displayName = $('displayName').value;
            body.accountType = $('accountType').value;
          }
          const d = await window.ekgApi(mode === 'login' ? '/api/auth/login' : '/api/auth/register', { method: 'POST', body });
          window.ekgToast('مرحباً بك في الكافي للألعاب');
          const dest = d.user.isAdmin ? '/admin' : (d.user.role === 'dev' ? '/dev' : '/home');
          setTimeout(() => location.href = dest, 450);
        } catch (e) { window.ekgToast(e.message); }
      };

      $('upgradeDevBtn').onclick = async () => {
        try {
          await window.ekgApi('/api/auth/upgrade-dev', { method: 'POST' });
          window.ekgToast('تمت ترقية حسابك إلى مطور');
          setTimeout(() => location.href = '/dev', 500);
        } catch (e) { window.ekgToast(e.message); }
      };

      $('logoutBtn').onclick = async () => {
        await window.ekgApi('/api/auth/logout', { method: 'POST' });
        window.ekgToast('تم تسجيل الخروج');
        setTimeout(() => location.href = '/home', 350);
      };

      renderUser(await window.ekgAuthReady);
    })();
  `;

  return renderLayout({ title: 'الحساب', active: 'account', bodyHtml: body, pageScript: script });
}
