// src/pages/chat.js — Community Live Chat (/chat)
import { renderLayout } from '../layout.js';

export function renderChatPage() {
  const body = `
    <style>
      .chat-shell { display: flex; flex-direction: column; height: calc(100vh - 195px); min-height: 430px; }
      .chat-rooms { display: flex; gap: 6px; margin-bottom: 10px; overflow-x: auto; }
      .chat-feed { flex: 1; overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 10px; background: var(--surface); border: 1px solid var(--border); border-radius: 18px; }
      .msg { max-width: 86%; background: var(--surface-2); border: 1px solid var(--border); border-radius: 14px; padding: 10px 13px; align-self: flex-start; }
      .msg.me { align-self: flex-end; background: var(--accent-soft); border-color: var(--border-strong); }
      .msg-head { display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: var(--muted); margin-bottom: 3px; }
      .msg-body { font-size: 13.5px; word-break: break-word; }
      .chat-composer { display: flex; gap: 8px; margin-top: 10px; }
    </style>

    <div class="chat-shell reveal d1">
      <div class="chat-rooms">
        <button class="cat-btn active" data-room="global">الدردشة العامة</button>
        <button class="cat-btn" data-room="developers">نقاش المطورين</button>
        <button class="cat-btn" data-room="feedback">اقتراحات وألعاب</button>
      </div>
      <div class="chat-feed" id="chatFeed"><div style="color:var(--muted);font-size:13px">جاري تحميل الرسائل...</div></div>
      <form class="chat-composer" id="chatForm">
        <input class="input" id="chatInput" maxlength="400" placeholder="اكتب رسالتك للاعبين والمطورين..." />
        <button class="btn btn-primary" type="submit">إرسال</button>
      </form>
    </div>
  `;

  const script = `
    (async function () {
      let room = 'global';
      const $ = (id) => document.getElementById(id);
      const user = await window.ekgAuthReady;

      function roleBadge(r) {
        if (r === 'admin') return '<span class="chip ok">إدارة</span>';
        if (r === 'dev') return '<span class="chip">مطور</span>';
        return '';
      }

      async function load() {
        try {
          const d = await window.ekgApi('/api/chat/messages?room=' + encodeURIComponent(room));
          const list = d.messages || [];
          $('chatFeed').innerHTML = list.length ? list.map(m => {
            const isMe = user && m.user_id === user.id;
            const del = user && user.isAdmin ? ' <button class="btn btn-danger btn-sm" style="padding:2px 6px;font-size:10px" onclick="delMsg(\\'' + m.id + '\\')">حذف</button>' : '';
            return '<div class="msg ' + (isMe ? 'me' : '') + '">'
              + '<div class="msg-head"><strong>' + window.ekgEsc(m.display_name) + '</strong> ' + roleBadge(m.role) + del + '</div>'
              + '<div class="msg-body">' + window.ekgEsc(m.message) + '</div></div>';
          }).join('') : '<div style="color:var(--muted);font-size:13px;text-align:center;margin:auto">ابدأ أول محادثة في هذه الغرفة!</div>';
          $('chatFeed').scrollTop = $('chatFeed').scrollHeight;
        } catch (e) { $('chatFeed').textContent = e.message; }
      }

      window.delMsg = async (id) => {
        try { await window.ekgApi('/api/admin/chat/' + id, { method: 'DELETE' }); load(); } catch (e) { window.ekgToast(e.message); }
      };

      $('chatForm').onsubmit = async (ev) => {
        ev.preventDefault();
        if (!user) { window.ekgToast('سجّل الدخول للمشاركة في الدردشة'); location.href = '/account'; return; }
        const text = $('chatInput').value.trim();
        if (!text) return;
        try {
          await window.ekgApi('/api/chat/messages', { method: 'POST', body: { room, message: text } });
          $('chatInput').value = '';
          load();
        } catch (e) { window.ekgToast(e.message); }
      };

      document.querySelectorAll('[data-room]').forEach(b => {
        b.onclick = () => {
          document.querySelectorAll('[data-room]').forEach(x => x.classList.remove('active'));
          b.classList.add('active');
          room = b.dataset.room;
          load();
        };
      });

      load();
      setInterval(load, 8000);
    })();
  `;

  return renderLayout({ title: 'الدردشة', active: 'chat', bodyHtml: body, pageScript: script });
}
