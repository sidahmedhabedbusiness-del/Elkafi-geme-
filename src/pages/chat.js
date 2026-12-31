// src/pages/chat.js — El-Kafi Games Clean Community Chat
import { renderLayout } from '../layout.js';

export function renderChatPage() {
  const body = `
    <style>
      .chat-wrap { display: flex; flex-direction: column; height: calc(100vh - 178px); min-height: 420px; gap: 10px; }
      .chat-feed {
        flex: 1; overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 8px;
        background: var(--surface); border: 1px solid var(--border); border-radius: 18px;
      }
      .c-msg { max-width: 84%; background: var(--surface-2); border-radius: 14px; padding: 9px 12px; align-self: flex-start; }
      .c-msg.me { align-self: flex-end; background: var(--accent-soft); border: 1px solid var(--border-strong); }
      .c-head { display: flex; align-items: center; gap: 6px; font-size: 11px; margin-bottom: 2px; }
      .c-body { font-size: 13.5px; word-break: break-word; line-height: 1.5; }
      .chat-composer { display: flex; gap: 8px; align-items: center; }
    </style>

    <div class="chat-wrap">
      <div class="tabs" id="chatRooms" style="margin-bottom:0;">
        <button class="tab-btn active" type="button" data-room="global">العامة</button>
        <button class="tab-btn" type="button" data-room="developers">المطورين</button>
        <button class="tab-btn" type="button" data-room="feedback">اقتراحات</button>
      </div>

      <div class="chat-feed" id="chatFeed"><div class="empty">جاري التحميل...</div></div>

      <form class="chat-composer" id="chatForm">
        <input class="input" id="chatInput" maxlength="400" placeholder="اكتب رسالة..." autocomplete="off" />
        <button class="btn btn-primary" type="submit">إرسال</button>
      </form>
    </div>
  `;

  const script = `
    (async function () {
      let room = new URLSearchParams(location.search).get('room') || 'global';
      const $ = (id) => document.getElementById(id);
      const user = await window.ekgAuthReady;

      document.querySelectorAll('#chatRooms [data-room]').forEach((b) => b.classList.toggle('active', b.dataset.room === room));

      async function load() {
        try {
          const d = await window.ekgApi('/api/chat/messages?room=' + encodeURIComponent(room));
          const list = d.messages || [];
          if (!list.length) { $('chatFeed').innerHTML = '<div class="empty" style="margin:auto;">لا توجد رسائل بعد</div>'; return; }
          $('chatFeed').innerHTML = list.map((m) => {
            const isMe = user && m.user_id === user.id;
            const role = m.role === 'admin' ? '<span class="badge badge-danger">إدارة</span>' : (m.role === 'dev' ? '<span class="badge badge-cyan">مطور</span>' : '');
            const decoTitle = m.deco_title ? '<span class="badge badge-gold" style="font-size:10px;">' + window.ekgEsc(m.deco_title) + '</span>' : '';
            const frameCls = m.frame ? ' ' + window.ekgEsc(m.frame) : '';
            const nameCls = m.name_style ? ' ' + window.ekgEsc(m.name_style) : '';
            const del = user && user.isAdmin ? '<button class="btn btn-danger btn-xs" type="button" data-del="' + window.ekgEsc(m.id) + '">حذف</button>' : '';
            return '<div class="c-msg ' + (isMe ? 'me' : '') + frameCls + '">' +
              '<div class="c-head"><a href="/u/' + encodeURIComponent(m.user_id) + '" class="' + nameCls.trim() + '" style="color:var(--accent);text-decoration:none;font-weight:800;">' + window.ekgEsc(m.display_name || 'لاعب') + '</a>' + decoTitle + role +
              '<span style="color:var(--muted);">' + window.ekgTimeAgo(m.created_at) + '</span>' + del + '</div>' +
              '<div class="c-body">' + window.ekgEsc(m.message) + '</div></div>';
          }).join('');
          $('chatFeed').scrollTop = $('chatFeed').scrollHeight;
        } catch (e) { $('chatFeed').innerHTML = '<div class="empty">' + window.ekgEsc(e.message) + '</div>'; }
      }

      $('chatFeed').addEventListener('click', async (e) => {
        const b = e.target.closest('[data-del]');
        if (!b || !confirm('حذف الرسالة؟')) return;
        await window.ekgApi('/api/admin/chat/' + encodeURIComponent(b.dataset.del), { method: 'DELETE' }).catch(() => {});
        load();
      });

      $('chatForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        if (!user) { window.ekgToast('سجّل الدخول للمشاركة'); location.href = '/account'; return; }
        const text = $('chatInput').value.trim();
        if (!text) return;
        try {
          await window.ekgApi('/api/chat/messages', { method: 'POST', body: { room, message: text } });
          $('chatInput').value = '';
          load();
        } catch (e) { window.ekgToast(e.message); }
      });

      $('chatRooms').addEventListener('click', (e) => {
        const b = e.target.closest('[data-room]');
        if (!b) return;
        document.querySelectorAll('#chatRooms [data-room]').forEach((x) => x.classList.remove('active'));
        b.classList.add('active'); room = b.dataset.room; load();
      });

      load();
      setInterval(() => { if (!document.hidden) load(); }, 8000);
    })();
  `;

  return renderLayout({ title: 'الدردشة', active: 'chat', bodyHtml: body, pageScript: script });
}
