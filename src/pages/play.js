// src/pages/play.js — Enhanced Cinema Player (Ratings, Share, Related, Leaderboard)
import { renderLayout } from '../layout.js';

export function renderPlayPage() {
  const body = `
    <style>
      .stage-shell { background: #050608; border: 1px solid var(--border); border-radius: 22px; overflow: hidden; margin-bottom: 16px; }
      .stage-bar { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 11px 14px; background: var(--surface); border-bottom: 1px solid var(--border); }
      .stage-frame-wrap { position: relative; aspect-ratio: 16/9; min-height: 360px; background: #000; }
      @media (max-width: 700px) { .stage-frame-wrap { aspect-ratio: 9/14; min-height: 460px; } }
      .stage-frame { width: 100%; height: 100%; border: 0; display: block; }
      .loader-overlay { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; background: #07090e; transition: opacity .3s; }
      .ring { width: 40px; height: 40px; border-radius: 50%; border: 3px solid rgba(212,168,83,0.18); border-top-color: var(--accent); animation: spin .85s linear infinite; }
      @keyframes spin { to { transform: rotate(360deg); } }
      .star-pick button { border: 0; background: transparent; color: var(--muted); font-size: 22px; cursor: pointer; }
      .star-pick button.on { color: var(--accent); }
    </style>

    <div class="stage-shell reveal d1">
      <div class="stage-bar">
        <strong id="gameTitle">جاري التحميل...</strong>
        <div style="display:flex;gap:6px">
          <button class="btn btn-sm" id="shareBtn">مشاركة</button>
          <button class="btn btn-sm" id="fsBtn">ملء الشاشة</button>
          <a class="btn btn-sm" href="/home">رجوع</a>
        </div>
      </div>
      <div class="stage-frame-wrap" id="stageWrap">
        <div class="loader-overlay" id="loader"><div class="ring"></div><span style="font-size:13px;color:var(--muted)">جاري تشغيل الجلسة المعزولة...</span></div>
        <iframe class="stage-frame" id="frame" allow="fullscreen; autoplay" sandbox="allow-scripts allow-same-origin allow-pointer-lock"></iframe>
      </div>
    </div>

    <div class="grid-2 reveal d2">
      <section class="card">
        <h2 style="font-size:15.5px;font-weight:900;margin-bottom:8px">قيّم اللعبة</h2>
        <div class="star-pick" id="starPick">
          <button data-s="1">★</button><button data-s="2">★</button><button data-s="3">★</button><button data-s="4">★</button><button data-s="5">★</button>
        </div>
        <div class="field" style="margin-top:8px"><input class="input" id="rateComment" placeholder="تعليق قصير (اختياري)" /></div>
        <button class="btn btn-primary btn-sm" id="sendRateBtn">إرسال التقييم</button>
        <div id="ratingsList" style="margin-top:12px;font-size:12.5px;color:var(--muted)"></div>
      </section>

      <section class="card">
        <h2 style="font-size:15.5px;font-weight:900;margin-bottom:8px">لوحة الصدارة الموثقة</h2>
        <div id="board" style="font-size:13px;color:var(--muted)">جاري التحميل...</div>
      </section>
    </div>
  `;

  const script = `
    (async function () {
      const id = new URLSearchParams(location.search).get('id');
      const $ = (s) => document.getElementById(s);
      if (!id) { location.href = '/home'; return; }
      let stars = 5;

      function paintStars() {
        document.querySelectorAll('#starPick button').forEach(b => b.classList.toggle('on', Number(b.dataset.s) <= stars));
      }
      document.querySelectorAll('#starPick button').forEach(b => b.onclick = () => { stars = Number(b.dataset.s); paintStars(); });
      paintStars();

      $('fsBtn').onclick = () => { if ($('stageWrap').requestFullscreen) $('stageWrap').requestFullscreen(); };
      $('shareBtn').onclick = async () => {
        const url = location.href;
        if (navigator.share) { try { await navigator.share({ title: $('gameTitle').textContent, url }); return; } catch (_) {} }
        navigator.clipboard?.writeText(url);
        window.ekgToast('تم نسخ رابط اللعبة');
      };

      try {
        const s = await window.ekgApi('/api/games/' + encodeURIComponent(id) + '/session', { method: 'POST' });
        $('gameTitle').textContent = s.titleAr || 'لعبة الكافي';
        $('frame').onload = () => { $('loader').style.opacity = '0'; setTimeout(() => $('loader').classList.add('hidden'), 320); };
        $('frame').src = s.iframeUrl;
      } catch (e) { $('loader').innerHTML = '<p style="color:var(--danger)">' + window.ekgEsc(e.message) + '</p>'; }

      async function loadRatings() {
        const r = await window.ekgApi('/api/games/' + encodeURIComponent(id) + '/ratings');
        $('ratingsList').innerHTML = (r.ratings || []).length
          ? r.ratings.map(x => '<div style="padding:6px 0;border-bottom:1px solid var(--border)"><strong>' + window.ekgEsc(x.display_name) + '</strong> • ' + '★'.repeat(x.stars) + (x.comment ? '<div>' + window.ekgEsc(x.comment) + '</div>' : '') + '</div>').join('')
          : 'كن أول من يقيّم هذه اللعبة!';
      }

      $('sendRateBtn').onclick = async () => {
        try {
          await window.ekgApi('/api/games/' + encodeURIComponent(id) + '/ratings', { method: 'POST', body: { stars, comment: $('rateComment').value } });
          window.ekgToast('شكراً لتقييمك!');
          $('rateComment').value = '';
          loadRatings();
        } catch (e) { window.ekgToast(e.message); }
      };

      try {
        const lb = await window.ekgApi('/api/games/' + encodeURIComponent(id) + '/leaderboard');
        $('board').innerHTML = (lb.scores || []).length
          ? lb.scores.map((r, i) => '<div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid var(--border)"><span>#' + (i+1) + ' ' + window.ekgEsc(r.display_name) + '</span><strong style="color:var(--accent)">' + r.score + '</strong></div>').join('')
          : 'لا توجد نتائج مسجلة بعد.';
      } catch (_) {}
      loadRatings();
    })();
  `;

  return renderLayout({ title: 'تشغيل اللعبة', active: 'home', bodyHtml: body, pageScript: script });
}
