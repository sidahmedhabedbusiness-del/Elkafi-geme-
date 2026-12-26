// src/pages/profile.js — Clean Public Player Profile (/u/:id)
import { renderLayout } from '../layout.js';

export function renderProfilePage(profileId) {
  const safeId = String(profileId || '').replace(/[^a-zA-Z0-9_-]/g, '');
  const body = `
    <style>
      .u-head { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; }
      .u-avatar {
        width: 62px; height: 62px; border-radius: 18px;
        background: linear-gradient(135deg, var(--accent), var(--accent-2));
        color: #161106; font-weight: 900; font-size: 26px;
        display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      }
      .u-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 14px; }
      .u-stat { background: var(--surface-2); border-radius: 12px; padding: 10px; text-align: center; }
      .u-stat strong { display: block; color: var(--accent); font-size: 18px; font-weight: 900; }
      .u-stat span { font-size: 11px; color: var(--muted); font-weight: 700; }
      .u-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(175px, 1fr)); gap: 9px; }
      .u-ach { background: var(--surface-2); border: 1px solid var(--border-strong); border-radius: 12px; padding: 10px; display: flex; align-items: center; gap: 9px; }
      .u-row { display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; border-radius: 12px; background: var(--surface-2); text-decoration: none; color: inherit; }
    </style>

    <div id="uRoot"><div class="card empty">جاري تحميل ملف اللاعب...</div></div>
  `;

  const script = `
    (async function () {
      const uid = ${JSON.stringify(safeId)};
      const root = document.getElementById('uRoot');
      const roleMap = { admin: 'إدارة', dev: 'مطور', player: 'لاعب' };
      try {
        const d = await window.ekgApi('/api/users/' + encodeURIComponent(uid) + '/public');
        const p = d.profile;
        const name = p.display_name || 'لاعب';
        const lvl = Math.floor(Number(p.xp || 0) / 100) + 1;
        const into = Number(p.xp || 0) % 100;
        const me = await window.ekgAuthReady;
        const canFollow = !me || me.id !== p.id;
        const followBtn = canFollow
          ? '<button class="btn ' + (d.isFollowing ? 'btn-soft' : 'btn-primary') + ' btn-sm" id="followBtn">' + (d.isFollowing ? 'إلغاء المتابعة' : '+ متابعة') + '</button>'
          : '<a class="btn btn-soft btn-sm" href="/account">تعديل حسابي</a>';

        root.innerHTML =
          '<div class="card" style="margin-bottom:14px;">' +
            '<div class="u-head">' +
              '<div class="row" style="gap:12px;">' +
                '<div class="u-avatar">' + window.ekgEsc(name.charAt(0).toUpperCase()) + '</div>' +
                '<div>' +
                  '<div class="row" style="gap:7px;"><h1 style="font-size:20px;font-weight:900;">' + window.ekgEsc(name) + '</h1><span class="badge badge-gold">' + (roleMap[p.role] || 'لاعب') + '</span></div>' +
                  '<div style="font-size:12px;color:var(--muted);">المستوى ' + lvl + ' • ' + (p.xp || 0) + ' XP</div>' +
                  '<div class="prog-track" style="width:160px;margin-top:6px;"><div class="prog-fill" style="width:' + into + '%;"></div></div>' +
                '</div>' +
              '</div>' + followBtn +
            '</div>' +
            '<div class="u-stats">' +
              '<div class="u-stat"><strong id="uFollowers">' + (d.followersCount || 0) + '</strong><span>متابع</span></div>' +
              '<div class="u-stat"><strong>' + (d.followingCount || 0) + '</strong><span>يتابع</span></div>' +
              '<div class="u-stat"><strong>' + (d.streak || 0) + '</strong><span>أيام متتالية</span></div>' +
            '</div>' +
          '</div>' +
          '<div class="card" style="margin-bottom:14px;">' +
            '<h2 style="font-size:15px;font-weight:900;margin-bottom:10px;">أعلى الأرقام القياسية</h2>' +
            (d.topScores && d.topScores.length
              ? '<div style="display:flex;flex-direction:column;gap:8px;">' + d.topScores.map((s) =>
                  '<a class="u-row" href="/play?game=' + encodeURIComponent(s.game_id) + '">' +
                  '<strong>' + window.ekgEsc(s.title_ar || s.game_id) + '</strong>' +
                  '<strong style="color:var(--accent);">' + Number(s.score).toLocaleString() + '</strong></a>'
                ).join('') + '</div>'
              : '<div class="empty">لا توجد أرقام مسجلة بعد</div>') +
          '</div>' +
          '<div class="card">' +
            '<h2 style="font-size:15px;font-weight:900;margin-bottom:10px;">الإنجازات المفتوحة (' + (d.achievements ? d.achievements.length : 0) + ')</h2>' +
            (d.achievements && d.achievements.length
              ? '<div class="u-grid">' + d.achievements.map((a) =>
                  '<div class="u-ach"><span style="font-size:22px;">' + a.icon + '</span><div><strong style="font-size:12.5px;display:block;">' + window.ekgEsc(a.title) + '</strong></div></div>'
                ).join('') + '</div>'
              : '<div class="empty">لم يفتح إنجازات بعد</div>') +
          '</div>';

        const fb = document.getElementById('followBtn');
        if (fb) {
          fb.addEventListener('click', async () => {
            try {
              const r = await window.ekgApi('/api/users/' + encodeURIComponent(uid) + '/follow', { method: 'POST' });
              fb.textContent = r.following ? 'إلغاء المتابعة' : '+ متابعة';
              fb.className = 'btn ' + (r.following ? 'btn-soft' : 'btn-primary') + ' btn-sm';
              const cnt = document.getElementById('uFollowers');
              cnt.textContent = String(Math.max(0, Number(cnt.textContent || 0) + (r.following ? 1 : -1)));
            } catch (err) { window.ekgToast(err.message); }
          });
        }
      } catch (err) {
        root.innerHTML = '<div class="card empty">' + window.ekgEsc(err.message) + '</div>';
      }
    })();
  `;

  return renderLayout({ title: 'ملف اللاعب', active: 'account', bodyHtml: body, pageScript: script });
}
