// src/pages/play.js — Cinema Game Player (/play?id=...)
import { renderLayout } from '../layout.js';

export function renderPlayPage() {
  const body = `
    <style>
      .stage-shell {
        background: #050608; border: 1px solid var(--border); border-radius: 22px;
        overflow: hidden; margin-bottom: 18px;
      }
      .stage-bar {
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        padding: 12px 16px; background: var(--surface); border-bottom: 1px solid var(--border);
      }
      .stage-frame-wrap { position: relative; aspect-ratio: 16 / 9; min-height: 360px; background: #000; }
      @media (max-width: 700px) { .stage-frame-wrap { aspect-ratio: 9 / 14; min-height: 460px; } }
      .stage-frame { width: 100%; height: 100%; border: 0; display: block; }
      .loader-overlay {
        position: absolute; inset: 0; display: flex; flex-direction: column;
        align-items: center; justify-content: center; gap: 12px; background: #07090e;
        transition: opacity .35s;
      }
      .ring {
        width: 42px; height: 42px; border-radius: 50%;
        border: 3px solid rgba(212,168,83,0.18); border-top-color: var(--accent);
        animation: spin .85s linear infinite;
      }
      @keyframes spin { to { transform: rotate(360deg); } }
    </style>

    <div class="stage-shell reveal d1">
      <div class="stage-bar">
        <div>
          <strong id="gameTitle">جاري التحميل...</strong>
          <div id="gameSub" style="font-size:12px;color:var(--muted)">معزل play.elkafi.app</div>
        </div>
        <div style="display:flex;gap:8px">
          <button class="btn btn-sm" id="fsBtn">ملء الشاشة</button>
          <a class="btn btn-sm" href="/home">رجوع</a>
        </div>
      </div>
      <div class="stage-frame-wrap" id="stageWrap">
        <div class="loader-overlay" id="loader">
          <div class="ring"></div>
          <span style="font-size:13px;color:var(--muted)">جاري تشغيل الجلسة الآمنة...</span>
        </div>
        <iframe class="stage-frame" id="frame" allow="fullscreen; autoplay" sandbox="allow-scripts allow-same-origin allow-pointer-lock"></iframe>
      </div>
    </div>

    <div class="card reveal d2">
      <h2 style="font-size:16px;font-weight:800;margin-bottom:10px">لوحة الصدارة الموثقة</h2>
      <div id="board" style="color:var(--muted);font-size:13px">جاري جلب الترتيب...</div>
    </div>
  `;

  const script = `
    (async function () {
      const id = new URLSearchParams(location.search).get('id');
      const $ = (s) => document.getElementById(s);
      if (!id) { location.href = '/home'; return; }

      $('fsBtn').onclick = () => {
        const el = $('stageWrap');
        if (el.requestFullscreen) el.requestFullscreen();
      };

      try {
        const session = await window.ekgApi('/api/games/' + encodeURIComponent(id) + '/session', { method: 'POST' });
        $('gameTitle').textContent = session.titleAr || 'لعبة الكافي';
        $('frame').onload = () => { $('loader').style.opacity = '0'; setTimeout(() => $('loader').classList.add('hidden'), 360); };
        $('frame').src = session.iframeUrl;
      } catch (e) {
        $('loader').innerHTML = '<p style="color:var(--danger)">' + e.message + '</p>';
      }

      try {
        const lb = await window.ekgApi('/api/games/' + encodeURIComponent(id) + '/leaderboard');
        const rows = lb.scores || [];
        $('board').innerHTML = rows.length
          ? rows.map((r, i) => '<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border)"><span>#' + (i+1) + ' ' + r.display_name + '</span><strong style="color:var(--accent)">' + r.score + '</strong></div>').join('')
          : 'لا توجد نتائج مسجلة بعد. كن الأول!';
      } catch (_) {}
    })();
  `;

  return renderLayout({ title: 'تشغيل اللعبة', active: 'home', bodyHtml: body, pageScript: script });
}
