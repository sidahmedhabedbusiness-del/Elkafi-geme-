// src/pages/home.js — Studio Storefront (Favorites, Sorting, Continue Playing, Categories)
import { renderLayout } from '../layout.js';

export function renderHomePage() {
  const body = `
    <style>
      .hero-stage {
        position: relative; overflow: hidden; border-radius: 24px;
        padding: 26px 20px; margin-bottom: 18px;
        background: linear-gradient(135deg, #161c2a 0%, #0d1017 55%, #1d1810 100%);
        border: 1px solid var(--border-strong);
      }
      [data-theme="light"] .hero-stage { background: linear-gradient(135deg, #ffffff 0%, #f5f0e4 100%); }
      .hero-orb {
        position: absolute; width: 210px; height: 210px; left: -65px; top: -65px;
        border-radius: 50%; border: 1px solid rgba(212,168,83,0.22);
        animation: spinSlow 24s linear infinite; pointer-events: none;
      }
      .hero-orb::after { content:''; position:absolute; width:12px; height:12px; border-radius:50%; background:var(--accent); top:22px; right:22px; box-shadow:0 0 20px var(--accent); }
      @keyframes spinSlow { to { transform: rotate(360deg); } }
      .hero-stage h1 { font-size: clamp(22px, 5vw, 32px); font-weight: 900; line-height: 1.25; margin: 10px 0 6px; }
      .hero-stage p { color: var(--muted); max-width: 560px; font-size: 13.5px; }
      .toolbar { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 12px; }
      .search-bar {
        flex: 1; min-width: 200px; display: flex; align-items: center; gap: 8px;
        background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 4px 12px;
      }
      .search-bar input { flex: 1; border: 0; background: transparent; color: var(--text); font-family: inherit; font-size: 14px; padding: 8px 0; outline: none; }
      .cat-rail { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 6px; margin-bottom: 16px; scrollbar-width: none; }
      .cat-rail::-webkit-scrollbar { display: none; }
      .cat-btn {
        border: 1px solid var(--border); background: var(--surface); color: var(--muted);
        padding: 7px 14px; border-radius: 999px; font-family: inherit; font-weight: 700; font-size: 12.5px;
        cursor: pointer; white-space: nowrap; transition: all .2s var(--spring);
      }
      .cat-btn.active { background: var(--accent); color: #0b0c0e; border-color: transparent; }
      .games-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 12px; }
      @media (min-width: 680px) { .games-grid { grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 14px; } }
      .game-card {
        position: relative; background: var(--surface); border: 1px solid var(--border); border-radius: 18px;
        overflow: hidden; display: flex; flex-direction: column; transition: transform .28s var(--spring), border-color .22s, box-shadow .28s;
      }
      .game-card:hover { transform: translateY(-4px); border-color: var(--border-strong); box-shadow: 0 20px 40px rgba(0,0,0,0.3); }
      .game-art { height: 132px; background: linear-gradient(135deg, #1b2234, #10131c); position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center; color: var(--accent); }
      .game-art img { width: 100%; height: 100%; object-fit: cover; transition: transform .4s var(--spring); }
      .game-card:hover .game-art img { transform: scale(1.06); }
      .fav-btn {
        position: absolute; top: 8px; left: 8px; z-index: 3;
        width: 32px; height: 32px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.16);
        background: rgba(10,12,18,0.68); color: #fff; cursor: pointer; display: flex; align-items: center; justify-content: center;
        backdrop-filter: blur(8px);
      }
      .fav-btn.on { color: #f87171; border-color: rgba(248,113,113,0.5); }
      .game-body { padding: 12px; display: flex; flex-direction: column; gap: 4px; flex: 1; }
      .game-title { font-weight: 800; font-size: 14.5px; color: var(--text); text-decoration: none; }
      .game-meta { font-size: 11.5px; color: var(--muted); }
      .sec-title { font-size: 15px; font-weight: 900; margin: 18px 0 10px; display: flex; align-items: center; gap: 8px; }
    </style>

    <section class="hero-stage reveal d1">
      <div class="hero-orb" aria-hidden="true"></div>
      <span class="chip">El-Kafi Arcade Engine v4</span>
      <h1>ألعاب HTML5 فورية مع مجتمع حي وضغط ذكي</h1>
      <p>تشغيل معزول وسريع على <strong>play.elkafi.app</strong>، حفظ سحابي، تقييمات حقيقية، دردشة للاعبين، وبوابة مطورين باعتماد يدوي.</p>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px">
        <a class="btn btn-primary btn-sm" href="/chat">انضم لدردشة اللاعبين</a>
        <a class="btn btn-sm" href="/account">اطلب صلاحية مطور</a>
      </div>
    </section>

    <div id="recentWrap" class="hidden reveal d2">
      <div class="sec-title">أكمل اللعب</div>
      <div class="games-grid" id="recentGrid" style="margin-bottom:14px"></div>
    </div>

    <div class="toolbar reveal d2">
      <div class="search-bar">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input id="searchInput" type="search" placeholder="ابحث عن لعبة..." />
      </div>
      <select id="sortSel" style="width:auto;min-width:140px">
        <option value="popular">الأكثر لعباً</option>
        <option value="rated">الأعلى تقييماً</option>
        <option value="newest">الأحدث</option>
        <option value="favorites">المفضلة</option>
      </select>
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
      <div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>
    </section>
  `;

  const script = `
    (function () {
      let currentCat = 'all';
      let timer = null;
      const $ = (id) => document.getElementById(id);
      const heartSvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7-4.5-9.5-8.5C.6 9.4 2.4 5 6.8 5c2.2 0 3.8 1.2 5.2 2.8C13.4 6.2 15 5 17.2 5 21.6 5 23.4 9.4 21.5 12.5 19 16.5 12 21 12 21z"/></svg>';

      function cardHtml(g, i) {
        const art = g.thumbnail_url
          ? '<img src="' + window.ekgEsc(g.thumbnail_url) + '" alt="">'
          : '<svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
        const rating = g.avg_rating ? ' • ★ ' + Number(g.avg_rating).toFixed(1) : '';
        return '<article class="game-card reveal" style="animation-delay:' + (i * 0.04) + 's">'
          + '<button class="fav-btn ' + (g.is_fav ? 'on' : '') + '" onclick="toggleFav(\\'' + g.id + '\\', this)" aria-label="المفضلة">' + heartSvg + '</button>'
          + '<a class="game-art" href="/play?id=' + encodeURIComponent(g.id) + '">' + art + '</a>'
          + '<div class="game-body">'
          + '<a class="game-title" href="/play?id=' + encodeURIComponent(g.id) + '">' + window.ekgEsc(g.title_ar) + '</a>'
          + '<div class="game-meta">' + window.ekgEsc(g.category) + ' • ' + (g.plays_count || 0) + ' جلسة' + rating + '</div>'
          + '</div></article>';
      }

      window.toggleFav = async (id, btn) => {
        try {
          const r = await window.ekgApi('/api/games/' + id + '/favorite', { method: 'POST' });
          btn.classList.toggle('on', Boolean(r.favorited));
          window.ekgToast(r.favorited ? 'أُضيفت للمفضلة' : 'أُزيلت من المفضلة');
        } catch (e) { window.ekgToast(e.message); }
      };

      async function loadGames() {
        $('gamesGrid').innerHTML = '<div class="skeleton"></div><div class="skeleton"></div>';
        try {
          const params = new URLSearchParams();
          if (currentCat !== 'all') params.set('category', currentCat);
          if ($('searchInput').value.trim()) params.set('q', $('searchInput').value.trim());
          params.set('sort', $('sortSel').value);
          const d = await window.ekgApi('/api/games?' + params.toString());
          const list = d.games || [];
          $('gamesGrid').innerHTML = list.length ? list.map(cardHtml).join('') : '<div class="card" style="grid-column:1/-1;text-align:center;color:var(--muted)">لا توجد ألعاب مطابقة حالياً.</div>';
        } catch (e) {
          $('gamesGrid').innerHTML = '<div class="card" style="grid-column:1/-1">' + window.ekgEsc(e.message) + '</div>';
        }
      }

      async function loadRecent() {
        const u = await window.ekgAuthReady;
        if (!u) return;
        try {
          const d = await window.ekgApi('/api/games/recent');
          if ((d.games || []).length) {
            $('recentWrap').classList.remove('hidden');
            $('recentGrid').innerHTML = d.games.slice(0, 4).map(cardHtml).join('');
          }
        } catch (_) {}
      }

      document.querySelectorAll('.cat-btn').forEach((b) => {
        b.onclick = () => {
          document.querySelectorAll('.cat-btn').forEach((x) => x.classList.remove('active'));
          b.classList.add('active');
          currentCat = b.dataset.cat;
          loadGames();
        };
      });
      $('sortSel').onchange = loadGames;
      $('searchInput').oninput = () => { clearTimeout(timer); timer = setTimeout(loadGames, 260); };

      loadGames();
      loadRecent();
    })();
  `;

  return renderLayout({ title: 'الرئيسية', active: 'home', bodyHtml: body, pageScript: script });
}
