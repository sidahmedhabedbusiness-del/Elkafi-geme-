// src/pages/home.js — Dedicated Storefront (/ & /home)
import { renderLayout } from '../layout.js';

export function renderHomePage() {
  const body = `
    <style>
      .hero-stage {
        position: relative; overflow: hidden; border-radius: 24px;
        padding: 28px 22px; margin-bottom: 22px;
        background: linear-gradient(135deg, #161b28 0%, #0d1017 55%, #1d1912 100%);
        border: 1px solid var(--border-strong);
      }
      [data-theme="light"] .hero-stage {
        background: linear-gradient(135deg, #ffffff 0%, #f5f2ea 100%);
      }
      .hero-orb {
        position: absolute; width: 220px; height: 220px; left: -60px; top: -60px;
        border-radius: 50%; border: 1px solid rgba(212,168,83,0.22);
        animation: spinSlow 24s linear infinite; pointer-events: none;
      }
      .hero-orb::after {
        content: ''; position: absolute; width: 14px; height: 14px; border-radius: 50%;
        background: var(--accent); top: 20px; right: 20px; box-shadow: 0 0 22px var(--accent);
      }
      @keyframes spinSlow { to { transform: rotate(360deg); } }
      .hero-stage h1 { font-size: clamp(22px, 5vw, 34px); font-weight: 900; line-height: 1.28; margin: 10px 0 8px; }
      .hero-stage p { color: var(--muted); max-width: 560px; font-size: 14px; }
      .hero-cta { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px; }

      .search-bar {
        display: flex; align-items: center; gap: 10px;
        background: var(--surface); border: 1px solid var(--border);
        border-radius: 16px; padding: 6px 14px; margin-bottom: 14px;
        transition: border-color .2s, box-shadow .2s;
      }
      .search-bar:focus-within { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }
      .search-bar svg { width: 18px; height: 18px; color: var(--muted); flex-shrink: 0; }
      .search-bar input {
        flex: 1; border: 0; background: transparent; color: var(--text);
        font-family: inherit; font-size: 14px; padding: 8px 0; outline: none;
      }

      .cat-rail { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 6px; margin-bottom: 18px; scrollbar-width: none; }
      .cat-rail::-webkit-scrollbar { display: none; }
      .cat-btn {
        border: 1px solid var(--border); background: var(--surface); color: var(--muted);
        padding: 8px 16px; border-radius: 999px; font-family: inherit; font-weight: 700;
        font-size: 13px; cursor: pointer; white-space: nowrap;
        transition: all .22s var(--spring);
      }
      .cat-btn:hover { color: var(--text); border-color: var(--border-strong); }
      .cat-btn.active { background: var(--accent); color: #0b0c0e; border-color: transparent; }

      .games-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 14px; }
      .game-card {
        background: var(--surface); border: 1px solid var(--border); border-radius: 20px;
        overflow: hidden; display: flex; flex-direction: column; text-decoration: none; color: inherit;
        transition: transform .3s var(--spring), border-color .25s, box-shadow .3s;
      }
      .game-card:hover {
        transform: translateY(-5px); border-color: var(--border-strong);
        box-shadow: 0 22px 44px rgba(0,0,0,0.34);
      }
      .game-art {
        height: 140px; position: relative; display: flex; align-items: center; justify-content: center;
        background: linear-gradient(135deg, #1b2234 0%, #10131c 100%);
        color: var(--accent); overflow: hidden;
      }
      .game-art::before {
        content: ''; position: absolute; inset: 0;
        background: radial-gradient(circle at 25% 25%, rgba(212,168,83,0.18), transparent 55%);
      }
      .game-art svg { width: 44px; height: 44px; position: relative; transition: transform .35s var(--spring); }
      .game-card:hover .game-art svg { transform: scale(1.16); }
      .game-body { padding: 14px; display: flex; flex-direction: column; gap: 6px; flex: 1; }
      .game-title { font-weight: 800; font-size: 15px; }
      .game-meta { font-size: 12px; color: var(--muted); }
      .empty-studio {
        grid-column: 1 / -1; text-align: center; padding: 38px 20px;
        background: var(--surface); border: 1px dashed var(--border-strong); border-radius: 22px;
      }
      .empty-studio svg { width: 46px; height: 46px; color: var(--accent); margin-bottom: 10px; }
    </style>

    <section class="hero-stage reveal d1">
      <div class="hero-orb" aria-hidden="true"></div>
      <span class="chip">El-Kafi Arcade Engine</span>
      <h1>ألعاب HTML5 فورية، معزولة، وبسرعة السحاب</h1>
      <p>تشغيل مباشر داخل معزل آمن على <strong>play.elkafi.app</strong> مع حفظ سحابي، لوحات صدارة موثقة ضد الغش، ونظام مراجعة يدوي للمطورين.</p>
      <div class="hero-cta">
        <a class="btn btn-primary" href="/dev">ارفع لعبتك كمطور</a>
        <a class="btn" href="/account">الدخول لحفظ تقدمك</a>
      </div>
    </section>

    <div class="search-bar reveal d2">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="searchInput" type="search" placeholder="ابحث عن لعبة أو فئة..." />
    </div>

    <div class="cat-rail reveal d2" id="catRail">
      <button class="cat-btn active" data-cat="all">الكل</button>
      <button class="cat-btn" data-cat="arcade">أركيد</button>
      <button class="cat-btn" data-cat="action">أكشن</button>
      <button class="cat-btn" data-cat="puzzle">ألغاز</button>
      <button class="cat-btn" data-cat="racing">سباق</button>
      <button class="cat-btn" data-cat="strategy">استراتيجية</button>
    </div>

    <section class="games-grid reveal d3" id="gamesGrid">
      <div class="skeleton"></div>
      <div class="skeleton"></div>
      <div class="skeleton"></div>
    </section>
  `;

  const script = `
    (function () {
      let currentCat = 'all';
      let timer = null;
      const grid = document.getElementById('gamesGrid');
      const search = document.getElementById('searchInput');

      function esc(s) {
        return String(s || '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
      }

      async function loadGames() {
        grid.innerHTML = '<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>';
        try {
          const params = new URLSearchParams();
          if (currentCat !== 'all') params.set('category', currentCat);
          if (search.value.trim()) params.set('q', search.value.trim());
          const data = await window.ekgApi('/api/games?' + params.toString());
          const list = data.games || [];
          if (!list.length) {
            grid.innerHTML = '<div class="empty-studio">'
              + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2.5" y="6.5" width="19" height="11" rx="5.5"/><path d="M8 10.5v3M6.5 12h3M15.5 11h.01M17.5 13h.01"/></svg>'
              + '<h3>المتجر جاهز لأول لعبة</h3>'
              + '<p class="game-meta" style="margin:6px 0 16px">ارفع لعبة من لوحة المطور ثم اعتمدها من لوحة الإدارة المغلقة لتظهر هنا مباشرة.</p>'
              + '<a class="btn btn-primary btn-sm" href="/dev">فتح لوحة المطور</a>'
              + '</div>';
            return;
          }
          grid.innerHTML = list.map((g, i) => {
            const art = g.thumbnail_url
              ? '<img src="' + esc(g.thumbnail_url) + '" alt="" style="width:100%;height:100%;object-fit:cover">'
              : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
            return '<a class="game-card reveal" style="animation-delay:' + (i * 0.05) + 's" href="/play?id=' + encodeURIComponent(g.id) + '">'
              + '<div class="game-art">' + art + '</div>'
              + '<div class="game-body">'
              + '<div class="game-title">' + esc(g.title_ar) + '</div>'
              + '<div class="game-meta">' + esc(g.category) + ' • ' + (g.plays_count || 0) + ' جلسة</div>'
              + '<div style="margin-top:auto;padding-top:6px"><span class="chip">العب الآن</span></div>'
              + '</div></a>';
          }).join('');
        } catch (e) {
          grid.innerHTML = '<div class="empty-studio"><p>' + esc(e.message) + '</p></div>';
        }
      }

      document.querySelectorAll('.cat-btn').forEach((btn) => {
        btn.onclick = function () {
          document.querySelectorAll('.cat-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          currentCat = btn.dataset.cat;
          loadGames();
        };
      });

      search.oninput = function () {
        clearTimeout(timer);
        timer = setTimeout(loadGames, 280);
      };

      loadGames();
    })();
  `;

  return renderLayout({ title: 'الرئيسية', active: 'home', bodyHtml: body, pageScript: script });
}
