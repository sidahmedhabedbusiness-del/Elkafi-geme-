// src/pages/chat.js — El-Kafi Games v6 Community Chat (Multi-Room + Level Badges + Quick Emojis + Moderation)
import { renderLayout } from '../layout.js';

export function renderChatPage() {
  const body = `
    <style>
      .chat-wrap { display: flex; flex-direction: column; height: calc(100vh - 190px); min-height: 440px; gap: 10px; }
      .chat-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
      .chat-feed {
        flex: 1; overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 9px;
        background: var(--surface); border: 1px solid var(--border); border-radius: 20px;
      }
      .c-msg { max-width: 86%; background: var(--surface-2); border: 1px solid var(--border); border-radius: 15px; padding: 9px 13px; align-self: flex-start; }
      .c-msg.me { align-self: flex-end; background: var(--accent-soft); border-color: var(--border-strong); }
      .c-head { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 11.5px; margin-bottom: 3px; }
      .c-body { font-size: 13.5px; word-break: break-word; line-height: 1.55; }
      .emoji-bar { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; }
      .emoji-bar::-webkit-scrollbar { display: none; }
      .emoji-btn {
        background: var(--surface); border: 1px solid var(--border); border-radius: 10px;
        padding: 4px 10px; cursor: pointer; font-size: 15px; transition: transform .15s;
      }
      .emoji-btn:active { transform: scale(.9); }
      .chat-composer { display: flex; gap: 8px; align-items: center; }
    </style>

    <div class="chat-wrap">
      <div class="chat-head">
        <div>
          <h1 style="font-size:20px;font-weight:900;">مجتمع الكافي للألعاب</h1>
          <div style="font-size:12px;color:var(--muted);">شارك اللاعبين والمطورين، واطلب ألعابك المفضلة (+2 XP لكل رسالة).</div>
        </div>
        <button class="btn btn-soft btn-sm" type="button" id="chatRefreshBtn">تحديث</button>
      </div>

      <div class="tabs" id="chatRooms" style="margin-bottom:0;">
        <button class="tab-btn active" type="button" data-room="global">💬 الدردشة العامة</button>
        <button class="tab-btn" type="button" data-room="developers">🛠️ نقاش المطورين</button>
        <button class="tab-btn" type="button" data-room="feedback">💡 اقتراحات وألعاب</button>
        <button class="tab-btn" type="button" data-room="challenges">🏆 التحديات والأرقام</button>
      </div>

      <div class="chat-feed" id="chatFeed"><div class="empty">جاري تحميل الرسائل...</div></div>

      <div class="emoji-bar" id="emojiBar">
        <button class="emoji-btn" type="button">🔥</button>
        <button class="emoji-btn" type="button">🎮</button>
        <button class="emoji-btn" type="button">🏆</button>
        <button class="emoji-btn" type="button">👏</button>
        <button class="emoji-btn" type="button">😂</button>
        <button class="emoji-btn" type="button">❤️</button>
        <button class="emoji-btn" type="button">⚡</button>
        <button class="emoji-btn" type="button">🎯</button>
      </div>

      <form class="chat-composer" id="chatForm">
        <input class="input" id="chatInput" maxlength="400" placeholder="اكتب رسالتك للاعبين والمطورين..." autocomplete="off" />
        <button class="btn btn-primary" type="submit">إرسال</button>
      </form>
    </div>
  `;

  const script = `
    (async function () {
      const urlRoom = new URLSearchParams(location.search).get('room');
      let room = urlRoom || 'global';
      const $ = (id) => document.getElementById(id);
      const user = await window.ekgAuthReady;

      document.querySelectorAll('#chatRooms [data-room]').forEach((b) => {
        b.classList.toggle('active', b.dataset.room === room);
      });

      function roleBadge(r) {
        if (r === 'admin') return '<span class="badge badge-danger">إدارة</span>';
        if (r === 'dev') return '<span class="badge badge-cyan">مطور</span>';
        return '';
      }

      async function load() {
        try {
          const d = await window.ekgApi('/api/chat/messages?room=' + encodeURIComponent(room));
          const list = d.messages || [];
          if (!list.length) {
            $('chatFeed').innerHTML = '<div class="empty" style="margin:auto;">ابدأ أول محادثة في هذه الغرفة! 👋</div>';
            return;
          }
          $('chatFeed').innerHTML = list.map((m) => {
            const isMe = user && m.user_id === user.id;
            const lvl = Math.floor(Number(m.xp || 0) / 100) + 1;
            const del = user && user.isAdmin ? '<button class="btn btn-danger btn-xs" type="button" data-del="' + window.ekgEsc(m.id) + '">حذف</button>' : '';
            return '<div class="c-msg ' + (isMe ? 'me' : '') + '">' +
              '<div class="c-head"><strong style="color:var(--accent);">' + window.ekgEsc(m.display_name || 'لاعب') + '</strong>' +
              '<span class="badge" style="padding:1px 6px;font-size:10px;">Lvl ' + lvl + '</span>' +
              roleBadge(m.role) +
              '<span style="font-size:10.5px;color:var(--muted);">' + window.ekgTimeAgo(m.created_at) + '</span>' + del + '</div>' +
              '<div class="c-body">' + window.ekgEsc(m.message) + '</div></div>';
          }).join('');
          $('chatFeed').scrollTop = $('chatFeed').scrollHeight;
        } catch (e) {
          $('chatFeed').innerHTML = '<div class="empty">' + window.ekgEsc(e.message) + '</div>';
        }
      }

      $('chatFeed').addEventListener('click', async (e) => {
        const b = e.target.closest('[data-del]');
        if (!b || !confirm('حذف هذه الرسالة؟')) return;
        try {
          await window.ekgApi('/api/admin/chat/' + encodeURIComponent(b.dataset.del), { method: 'DELETE' });
          window.ekgToast('تم حذف الرسالة');
          load();
        } catch (err) { window.ekgToast(err.message); }
      });

      $('emojiBar').addEventListener('click', (e) => {
        const b = e.target.closest('.emoji-btn');
        if (!b) return;
        $('chatInput').value = ($('chatInput').value + ' ' + b.textContent).trimStart();
        $('chatInput').focus();
      });

      $('chatForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        if (!user) { window.ekgToast('سجّل الدخول للمشاركة في الدردشة'); location.href = '/account'; return; }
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
        b.classList.add('active');
        room = b.dataset.room;
        load();
      });

      $('chatRefreshBtn').addEventListener('click', load);
      load();
      setInterval(() => { if (!document.hidden) load(); }, 7000);
    })();
  `;

  return renderLayout({ title: 'الدردشة', active: 'chat', bodyHtml: body, pageScript: script, hideChatFab: true });
}
