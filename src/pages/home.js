// src/pages/home.js — El-Kafi Games v6 Portal (Spotlight + Challenges + Top Players + AI Recommender + Multi-Filter)
import { renderLayout } from '../layout.js';

export function renderHomePage() {
  const body = `
    <style>
      .spotlight {
        position: relative; border-radius: 26px; overflow: hidden; margin-bottom: 16px;
        min-height: 238px; display: flex; align-items: flex-end; border: 1px solid var(--border-strong);
        background: linear-gradient(135deg, #101624 0%, #090c14 100%);
      }
      .spotlight-bg {
        position: absolute; inset: 0; background-size: cover; background-position: center;
        opacity: .48; transition: transform .6s var(--spring);
      }
      .spotlight:hover .spotlight-bg { transform: scale(1.03); }
      .spotlight-grad {
        position: absolute; inset: 0;
        background: linear-gradient(90deg, rgba(6,8,13,.94) 0%, rgba(6,8,13,.76) 56%, rgba(6,8,13,.22) 100%);
      }
      [data-theme="light"] .spotlight-grad {
        background: linear-gradient(90deg, rgba(255,255,255,.95) 0%, rgba(255,255,255,.82) 56%, rgba(255,255,255,.28) 100%);
      }
      .spotlight-inner { position: relative; z-index: 2; padding: 24px 20px; max-width: 680px; width: 100%; }
      .spotlight h1 { font-size: clamp(22px, 4.6vw, 34px); font-weight: 900; line-height: 1.25; margin: 8px 0 6px; }
      .spotlight p { font-size: 13.5px; color: var(--muted); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 14px; }

      .stats-strip {
        display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 16px;
      }
      .stat-pill {
        background: var(--surface); border: 1px solid var(--border); border-radius: 16px;
        padding: 10px 12px; display: flex; align-items: center; justify-content: center; gap: 8px; flex-wrap: wrap; text-align: center;
      }
      .stat-pill strong { color: var(--accent); font-size: 16px; font-weight: 900; }
      .stat-pill span { color: var(--muted); font-size: 11.5px; font-weight: 700; }

      .filter-bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 10px; }
      .filter-bar .input { flex: 1; min-width: 170px; }
      .chips { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 4px; margin-bottom: 14px; scrollbar-width: none; }
      .chips::-webkit-scrollbar { display: none; }
      .chip {
        border: 1px solid var(--border); background: var(--surface); color: var(--muted);
        font-family: inherit; font-weight: 800; font-size: 12.5px; padding: 7px 14px; border-radius: 999px;
        cursor: pointer; white-space: nowrap; transition: all .2s var(--spring);
      }
      .chip.active { background: linear-gradient(135deg, var(--accent), var(--accent-2)); color: #161106; border-color: transparent; }

      .sec-head { display: flex; align-items: center; justify-content: space-between; margin: 18px 0 10px; gap: 8px; }
      .sec-head h2 { font-size: 16.5px; font-weight: 900; }

      .games-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(215px, 1fr)); gap: 13px; }
      .g-card {
        position: relative; background: var(--surface); border: 1px solid var(--border); border-radius: 18px;
        overflow: hidden; transition: transform .22s var(--spring), border-color .22s; display: flex; flex-direction: column;
      }
      .g-card:hover { transform: translateY(-3px); border-color: var(--border-strong); }
      .g-thumb-wrap { position: relative; aspect-ratio: 16 / 10; background: linear-gradient(135deg, var(--surface-2), var(--surface-3)); overflow: hidden; display: block; }
      .g-thumb { width: 100%; height: 100%; object-fit: cover; display: block; }
      .g-ph { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: 34px; opacity: .7; }
      .g-actions-top { position: absolute; top: 8px; left: 8px; display: flex; gap: 5px; z-index: 3; }
      .g-badges-top { position: absolute; top: 8px; right: 8px; display: flex; gap: 4px; z-index: 3; }
      .mini-tag {
        font-size: 10px; font-weight: 900; padding: 2px 7px; border-radius: 999px;
        background: rgba(6,8,13,.76); color: #f8fafc; border: 1px solid rgba(255,255,255,.16); backdrop-filter: blur(6px);
      }
      .mini-tag.hot { background: rgba(212,168,83,.92); color: #161106; border: 0; }
      .mini-tag.new { background: rgba(56,189,248,.92); color: #062235; border: 0; }
      .mini-ic {
        width: 30px; height: 30px; border-radius: 10px; border: 1px solid rgba(255,255,255,.22);
        background: rgba(6,8,13,.68); color: #fff; cursor: pointer; display: inline-flex;
        align-items: center; justify-content: center; font-size: 14px; backdrop-filter: blur(8px);
      }
      .mini-ic.on { color: #facc15; border-color: rgba(250,204,21,.5); }
      .g-size {
        position: absolute; bottom: 7px; right: 8px; font-size: 10px; font-weight: 800;
        background: rgba(6,8,13,.76); color: #e2e8f0; border: 1px solid rgba(255,255,255,.14);
        padding: 2px 7px; border-radius: 999px; backdrop-filter: blur(6px);
      }
      .g-body { padding: 11px 12px; text-decoration: none; color: inherit; display: block; }
      .g-title { font-weight: 800; font-size: 14.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .g-meta { display: flex; align-items: center; justify-content: space-between; font-size: 11.5px; color: var(--muted); margin-top: 4px; font-weight: 700; gap: 6px; }

      .h-scroll { display: flex; gap: 10px; overflow-x: auto; padding-bottom: 4px; scrollbar-width: none; }
      .h-scroll::-webkit-scrollbar { display: none; }
      .ch-card { min-width: 245px; flex: 1; background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 13px; display: flex; flex-direction: column; gap: 7px; }
      .top-player { min-width: 155px; background: var(--surface); border: 1px solid var(--border); border-radius: 15px; padding: 11px 12px; display: flex; align-items: center; gap: 9px; }
      .tp-rank { width: 28px; height: 28px; border-radius: 9px; background: var(--accent-soft); color: var(--accent); display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 13px; flex-shrink: 0; }
    </style>

    <section class="spotlight" id="spotlight">
      <div class="spotlight-bg" id="spBg"></div>
      <div class="spotlight-grad"></div>
      <div class="spotlight-inner">
        <div class="row" style="gap:6px;">
          <span class="badge badge-gold" id="spTag">منصة الكافي للألعاب</span>
          <span class="badge" id="spMeta" style="display:none;"></span>
        </div>
        <h1 id="spTitle">العب فوراً بدون تحميل</h1>
        <p id="spDesc">ألعاب HTML5 عربية سريعة وخفيفة تعمل مباشرة على هاتفك مع حفظ سحابي ولوحات صدارة وتحديات أسبوعية.</p>
        <div class="row">
          <a class="btn btn-primary" id="spPlayBtn" href="#gamesGrid">استكشف الألعاب</a>
          <button class="btn btn-soft" type="button" id="surpriseBtn">🎲 فاجئني بلعبة</button>
          <button class="btn btn-cyan" type="button" id="aiOpenBtn">✨ اقتراح AI</button>
        </div>
      </div>
    </section>

    <div class="stats-strip" id="statsStrip" style="display:none;">
      <div class="stat-pill"><strong id="stGames">0</strong><span>لعبة متاحة</span></div>
      <div class="stat-pill"><strong id="stPlays">0</strong><span>جلسة لعب</span></div>
      <div class="stat-pill"><strong id="stPlayers">0</strong><span>لاعب مسجّل</span></div>
    </div>

    <section id="challengesSection" style="display:none;">
      <div class="sec-head">
        <h2>🎯 التحديات الأسبوعية</h2>
        <a class="btn btn-soft btn-xs" href="/account">كل الإنجازات</a>
      </div>
      <div class="h-scroll" id="challengesRow"></div>
    </section>

    <section id="recentSection" style="display:none;">
      <div class="sec-head"><h2>⏱️ أكمل اللعب</h2></div>
      <div class="games-grid" id="recentGrid"></div>
    </section>

    <div class="filter-bar" style="margin-top:16px;">
      <input class="input" id="searchInput" type="search" placeholder="ابحث عن لعبة بالاسم أو الوصف..." />
      <select class="select" id="sizeFilter" style="width:auto;min-width:124px;">
        <option value="all">كل الأحجام</option>
        <option value="light">خفيفة (&lt;500KB)</option>
        <option value="med">متوسطة (&lt;2MB)</option>
      </select>
      <select class="select" id="orientFilter" style="width:auto;min-width:118px;">
        <option value="all">كل الاتجاهات</option>
        <option value="portrait">عمودي للهاتف</option>
        <option value="landscape">أفقي</option>
      </select>
      <select class="select" id="sortSelect" style="width:auto;min-width:130px;">
        <option value="popular">الأكثر لعباً</option>
        <option value="rated">الأعلى تقييماً</option>
        <option value="newest">الأحدث</option>
        <option value="favorites">المفضلة</option>
        <option value="watchlist">لعب لاحقاً</option>
      </select>
    </div>

    <div class="chips" id="catChips">
      <button class="chip active" type="button" data-cat="all">الكل</button>
      <button class="chip" type="button" data-cat="arcade">أركيد</button>
      <button class="chip" type="button" data-cat="action">أكشن</button>
      <button class="chip" type="button" data-cat="puzzle">ألغاز</button>
      <button class="chip" type="button" data-cat="racing">سباق</button>
      <button class="chip" type="button" data-cat="strategy">استراتيجية</button>
    </div>

    <div id="homeBannerSlot" style="display:none;margin:12px 0;"></div>

    <div class="sec-head">
      <h2 id="gridHeading">الألعاب المتاحة</h2>
      <span class="badge badge-gold" id="countBadge">0</span>
    </div>
    <div class="games-grid" id="gamesGrid">
      <div class="g-card"><div class="skel" style="aspect-ratio:16/10;"></div><div style="padding:12px;"><div class="skel" style="height:16px;width:70%;margin-bottom:8px;"></div><div class="skel" style="height:12px;width:50%;"></div></div></div>
      <div class="g-card"><div class="skel" style="aspect-ratio:16/10;"></div><div style="padding:12px;"><div class="skel" style="height:16px;width:65%;margin-bottom:8px;"></div><div class="skel" style="height:12px;width:45%;"></div></div></div>
      <div class="g-card"><div class="skel" style="aspect-ratio:16/10;"></div><div style="padding:12px;"><div class="skel" style="height:16px;width:75%;margin-bottom:8px;"></div><div class="skel" style="height:12px;width:55%;"></div></div></div>
    </div>

    <section id="topPlayersSection" style="display:none;margin-top:22px;">
      <div class="sec-head"><h2>👑 أبرز اللاعبين</h2></div>
      <div class="h-scroll" id="topPlayersRow"></div>
    </section>

    <!-- AI Recommender Modal -->
    <div class="modal-bg" id="aiModal" role="dialog" aria-modal="true" aria-label="مساعد اقتراح الألعاب">
      <div class="modal-box">
        <div class="row" style="justify-content:space-between;margin-bottom:10px;">
          <strong>✨ مساعد الكافي الذكي لاختيار اللعبة</strong>
          <button class="btn btn-soft btn-xs" type="button" id="aiCloseBtn">إغلاق</button>
        </div>
        <form id="aiForm">
          <div class="field">
            <label>ما مزاجك أو نوع اللعبة التي تبحث عنها الآن؟</label>
            <input class="input" id="aiMood" maxlength="160" placeholder="مثال: لعبة سريعة وخفيفة للتحدي في 5 دقائق..." required />
          </div>
          <button class="btn btn-primary" type="submit" id="aiSubmitBtn" style="width:100%;">اقترح لي لعبة</button>
        </form>
        <div id="aiResult" style="display:none;margin-top:12px;padding:12px 14px;border-radius:14px;background:var(--surface-2);border:1px solid var(--border-strong);font-size:13.5px;line-height:1.7;"></div>
      </div>
    </div>
  `;

  const script = `
    (function () {
      let currentCat = 'all';
      let allGames = [];
      const CAT_AR = { arcade: 'أركيد', action: 'أكشن', puzzle: 'ألغاز', racing: 'سباق', strategy: 'استراتيجية' };
      const getWatch = () => { try { return JSON.parse(localStorage.getItem('ekg_watchlist') || '[]'); } catch { return []; } };
      const setWatch = (arr) => localStorage.setItem('ekg_watchlist', JSON.stringify(arr));
      const fmtSize = (kb) => {
        if (!kb) return '';
        return kb >= 1024 ? (kb / 1024).toFixed(1) + ' MB' : Math.round(kb) + ' KB';
      };
      const isNew = (sec) => sec && (Math.floor(Date.now() / 1000) - Number(sec)) < 7 * 86400;

      function cardHtml(g) {
        const w = getWatch().includes(g.id);
        const star = g.avg_rating ? '★ ' + Number(g.avg_rating).toFixed(1) : 'جديد';
        const sizeLabel = fmtSize(g.bundle_size_kb);
        const badges = [];
        if (Number(g.plays_count || 0) >= 25) badges.push('<span class="mini-tag hot">رائج</span>');
        else if (isNew(g.created_at)) badges.push('<span class="mini-tag new">جديد</span>');
        if (g.orientation === 'portrait') badges.push('<span class="mini-tag">عمودي</span>');
        else if (g.orientation === 'landscape') badges.push('<span class="mini-tag">أفقي</span>');

        return '<article class="g-card" onpointerenter="window.__ekgPrefetch && window.__ekgPrefetch(\\'' + window.ekgEsc(g.id) + '\\')">' +
          '<div class="g-thumb-wrap">' +
          '<a href="/play?game=' + encodeURIComponent(g.id) + '" style="display:block;width:100%;height:100%;">' +
          (g.thumbnail_url ? '<img class="g-thumb" loading="lazy" decoding="async" src="' + window.ekgEsc(g.thumbnail_url) + '" alt="' + window.ekgEsc(g.title_ar) + '" />' : '<div class="g-ph">🎮</div>') +
          '</a>' +
          '<div class="g-badges-top">' + badges.join('') + '</div>' +
          '<div class="g-actions-top">' +
          '<button class="mini-ic ' + (g.is_fav ? 'on' : '') + '" type="button" data-fav="' + window.ekgEsc(g.id) + '" title="مفضلة">' + (g.is_fav ? '♥' : '♡') + '</button>' +
          '<button class="mini-ic ' + (w ? 'on' : '') + '" type="button" data-watch="' + window.ekgEsc(g.id) + '" title="لعب لاحقاً">' + (w ? '✓' : '+') + '</button>' +
          '</div>' +
          (sizeLabel ? '<span class="g-size">' + sizeLabel + '</span>' : '') +
          '</div>' +
          '<a class="g-body" href="/play?game=' + encodeURIComponent(g.id) + '">' +
          '<div class="g-title">' + window.ekgEsc(g.title_ar) + '</div>' +
          '<div class="g-meta"><span>' + (CAT_AR[g.category] || 'أركيد') + ' • ' + (g.plays_count || 0) + ' جلسة</span><span style="color:var(--accent);">' + star + '</span></div>' +
          '</a></article>';
      }

      const prefetched = new Set();
      window.__ekgPrefetch = function (gid) {
        if (prefetched.has(gid)) return;
        prefetched.add(gid);
        const l = document.createElement('link');
        l.rel = 'prefetch';
        l.href = '/play?game=' + encodeURIComponent(gid);
        document.head.appendChild(l);
      };

      function renderGrid() {
        const q = (document.getElementById('searchInput').value || '').trim().toLowerCase();
        const sz = document.getElementById('sizeFilter').value;
        const orient = document.getElementById('orientFilter').value;
        const sort = document.getElementById('sortSelect').value;
        const wl = getWatch();
        let list = allGames.filter((g) => {
          if (currentCat !== 'all' && g.category !== currentCat) return false;
          if (q && !(g.title_ar || '').toLowerCase().includes(q) && !(g.title_en || '').toLowerCase().includes(q) && !(g.description_ar || '').toLowerCase().includes(q)) return false;
          if (sz === 'light' && g.bundle_size_kb && g.bundle_size_kb > 500) return false;
          if (sz === 'med' && g.bundle_size_kb && g.bundle_size_kb > 2048) return false;
          if (orient !== 'all' && g.orientation !== orient) return false;
          if (sort === 'watchlist' && !wl.includes(g.id)) return false;
          if (sort === 'favorites' && !g.is_fav) return false;
          return true;
        });
        if (sort === 'rated') list.sort((a, b) => (Number(b.avg_rating || 0) - Number(a.avg_rating || 0)) || (Number(b.plays_count || 0) - Number(a.plays_count || 0)));
        else if (sort === 'newest') list.sort((a, b) => Number(b.created_at || 0) - Number(a.created_at || 0));
        else list.sort((a, b) => Number(b.plays_count || 0) - Number(a.plays_count || 0));

        document.getElementById('countBadge').textContent = list.length;
        const grid = document.getElementById('gamesGrid');
        if (!list.length) {
          grid.innerHTML = '<div class="card empty" style="grid-column:1/-1;">لا توجد ألعاب مطابقة لهذه التصفية حالياً</div>';
          return;
        }
        grid.innerHTML = list.map(cardHtml).join('');
      }

      async function loadChallenges() {
        try {
          const d = await window.ekgApi('/api/challenges');
          const list = d.challenges || [];
          if (!list.length) return;
          document.getElementById('challengesSection').style.display = 'block';
          document.getElementById('challengesRow').innerHTML = list.map((ch) => {
            const pct = Math.min(100, Math.round((Number(ch.progress || 0) / Math.max(1, Number(ch.target_value || 1))) * 100));
            return '<div class="ch-card">' +
              '<div class="row" style="justify-content:space-between;gap:6px;"><strong style="font-size:13.5px;">' + window.ekgEsc(ch.title_ar) + '</strong>' +
              '<span class="badge badge-gold">+' + ch.xp_reward + ' XP</span></div>' +
              '<div style="font-size:11.5px;color:var(--muted);">' + window.ekgEsc(ch.description_ar || '') + '</div>' +
              '<div class="prog-track"><div class="prog-fill" style="width:' + pct + '%;"></div></div>' +
              '<div class="row" style="justify-content:space-between;font-size:11.5px;font-weight:800;">' +
              '<span style="color:var(--muted);">' + ch.progress + ' / ' + ch.target_value + '</span>' +
              (ch.claimed ? '<span class="badge badge-ok">تم الاستلام ✓</span>' :
                (ch.completed ? '<button class="btn btn-primary btn-xs" type="button" data-claim="' + window.ekgEsc(ch.id) + '">استلام XP</button>' :
                  '<span style="color:var(--accent);">' + pct + '%</span>')) +
              '</div></div>';
          }).join('');
        } catch {}
      }

      async function loadTopPlayers() {
        try {
          const d = await window.ekgApi('/api/leaderboard/global');
          const list = d.players || [];
          if (!list.length) return;
          document.getElementById('topPlayersSection').style.display = 'block';
          const medals = ['🥇', '🥈', '🥉'];
          document.getElementById('topPlayersRow').innerHTML = list.slice(0, 8).map((p, i) =>
            '<div class="top-player"><div class="tp-rank">' + (medals[i] || (i + 1)) + '</div>' +
            '<div style="min-width:0;"><div style="font-weight:800;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + window.ekgEsc(p.display_name || 'لاعب') + '</div>' +
            '<div style="font-size:11px;color:var(--muted);">' + (p.xp || 0) + ' XP' + (p.streak ? ' • 🔥 ' + p.streak : '') + '</div></div></div>'
          ).join('');
        } catch {}
      }

      async function load() {
        try {
          const d = await window.ekgApi('/api/games');
          allGames = d.games || [];
          if (d.stats) {
            document.getElementById('statsStrip').style.display = 'grid';
            document.getElementById('stGames').textContent = d.stats.games || allGames.length;
            document.getElementById('stPlays').textContent = d.stats.plays || 0;
            document.getElementById('stPlayers').textContent = d.stats.players || 0;
          }
          const featId = d.featuredGameId || '';
          const spotlightGame = (featId && allGames.find((g) => g.id === featId)) || allGames[0];
          if (spotlightGame) {
            document.getElementById('spTag').textContent = featId && spotlightGame.id === featId ? '⭐ اختيار الإدارة' : '🔥 الأكثر شعبية';
            if (spotlightGame.thumbnail_url) {
              document.getElementById('spBg').style.backgroundImage = 'url("' + spotlightGame.thumbnail_url.replace(/"/g, '%22') + '")';
            }
            document.getElementById('spTitle').textContent = spotlightGame.title_ar;
            document.getElementById('spDesc').textContent = spotlightGame.description_ar || 'العب الآن مباشرة على المتصفح بسرعة فائقة.';
            document.getElementById('spPlayBtn').textContent = '▶ العب الآن';
            document.getElementById('spPlayBtn').href = '/play?game=' + encodeURIComponent(spotlightGame.id);
            const metaParts = [CAT_AR[spotlightGame.category] || 'أركيد', (spotlightGame.plays_count || 0) + ' جلسة'];
            if (spotlightGame.avg_rating) metaParts.push('★ ' + Number(spotlightGame.avg_rating).toFixed(1));
            if (spotlightGame.bundle_size_kb) metaParts.push(fmtSize(spotlightGame.bundle_size_kb));
            const sm = document.getElementById('spMeta');
            sm.textContent = metaParts.join(' • ');
            sm.style.display = 'inline-flex';
          }
          renderGrid();

          const rec = await window.ekgApi('/api/games/recent').catch(() => ({ games: [] }));
          if (rec.games && rec.games.length) {
            document.getElementById('recentSection').style.display = 'block';
            document.getElementById('recentGrid').innerHTML = rec.games.slice(0, 4).map(cardHtml).join('');
          }
        } catch (err) {
          document.getElementById('gamesGrid').innerHTML = '<div class="card empty" style="grid-column:1/-1;">' + window.ekgEsc(err.message) + '</div>';
        }
      }

      document.getElementById('surpriseBtn').addEventListener('click', () => {
        if (!allGames.length) return window.ekgToast('لا توجد ألعاب متاحة بعد');
        const pick = allGames[Math.floor(Math.random() * allGames.length)];
        location.href = '/play?game=' + encodeURIComponent(pick.id);
      });

      document.getElementById('searchInput').addEventListener('input', renderGrid);
      document.getElementById('sizeFilter').addEventListener('change', renderGrid);
      document.getElementById('orientFilter').addEventListener('change', renderGrid);
      document.getElementById('sortSelect').addEventListener('change', renderGrid);
      document.getElementById('catChips').addEventListener('click', (e) => {
        const b = e.target.closest('[data-cat]');
        if (!b) return;
        document.querySelectorAll('#catChips .chip').forEach((c) => c.classList.remove('active'));
        b.classList.add('active');
        currentCat = b.dataset.cat;
        renderGrid();
      });

      document.addEventListener('click', async (e) => {
        const claimBtn = e.target.closest('[data-claim]');
        if (claimBtn) {
          try {
            const r = await window.ekgApi('/api/challenges/' + encodeURIComponent(claimBtn.dataset.claim) + '/claim', { method: 'POST' });
            window.ekgToast('مبروك! حصلت على +' + r.xpReward + ' XP 🎉');
            loadChallenges();
            loadTopPlayers();
          } catch (err) { window.ekgToast(err.message); }
          return;
        }
        const favBtn = e.target.closest('[data-fav]');
        if (favBtn) {
          const gid = favBtn.dataset.fav;
          try {
            const r = await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/favorite', { method: 'POST' });
            const g = allGames.find((x) => x.id === gid);
            if (g) g.is_fav = r.favorited ? 1 : 0;
            renderGrid();
            window.ekgToast(r.favorited ? 'أُضيفت إلى المفضلة ❤️' : 'أُزيلت من المفضلة');
          } catch (err) { window.ekgToast(err.message); }
          return;
        }
        const wBtn = e.target.closest('[data-watch]');
        if (wBtn) {
          const gid = wBtn.dataset.watch;
          let wl = getWatch();
          if (wl.includes(gid)) { wl = wl.filter((x) => x !== gid); window.ekgToast('أُزيلت من قائمة اللعب لاحقاً'); }
          else { wl.push(gid); window.ekgToast('حُفظت للعب لاحقاً'); }
          setWatch(wl);
          renderGrid();
        }
      });

      // AI Recommender Modal
      const aiModal = document.getElementById('aiModal');
      document.getElementById('aiOpenBtn').addEventListener('click', () => aiModal.classList.add('open'));
      document.getElementById('aiCloseBtn').addEventListener('click', () => aiModal.classList.remove('open'));
      aiModal.addEventListener('click', (e) => { if (e.target === aiModal) aiModal.classList.remove('open'); });
      document.getElementById('aiForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('aiSubmitBtn');
        const out = document.getElementById('aiResult');
        btn.disabled = true; btn.textContent = 'جاري التفكير...';
        out.style.display = 'none';
        try {
          const r = await window.ekgApi('/api/ai/recommend', { method: 'POST', body: { mood: document.getElementById('aiMood').value } });
          out.textContent = r.recommendation || 'جرّب اللعبة المميزة في الأعلى!';
          out.style.display = 'block';
        } catch (err) {
          out.textContent = err.message;
          out.style.display = 'block';
        } finally {
          btn.disabled = false; btn.textContent = 'اقترح لي لعبة';
        }
      });

      // Home Sponsor / AdSense Banner
      function ensureAdSense(clientId) {
        if (!clientId || document.querySelector('script[data-ekg-adsense]')) return;
        const s = document.createElement('script');
        s.async = true; s.crossOrigin = 'anonymous'; s.dataset.ekgAdsense = '1';
        s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(clientId);
        document.head.appendChild(s);
      }
      fetch('/api/ads/active?placement=banner_home', { cache: 'no-store' }).then((res) => res.json()).then((r) => {
        if (r && r.adsenseClientId) ensureAdSense(r.adsenseClientId);
        const ad = r && r.ad;
        if (!ad) return;
        fetch('/api/ads/' + encodeURIComponent(ad.id) + '/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'impression' }) }).catch(() => {});
        const slot = document.getElementById('homeBannerSlot');
        slot.style.display = 'block';
        if (ad.ad_type === 'adsense' && ad.html_code) {
          slot.innerHTML = '<div class="card" style="text-align:center;overflow:hidden;">' + ad.html_code + '</div>';
          try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch {}
        } else {
          const href = window.ekgSafeHref(ad.cta_url);
          slot.innerHTML = '<div class="card"><div class="row" style="justify-content:space-between;">' +
            '<div class="row" style="flex:1;min-width:200px;">' +
            (ad.image_url ? '<img src="' + window.ekgEsc(ad.image_url) + '" alt="" style="width:78px;height:56px;object-fit:cover;border-radius:11px;" />' : '') +
            '<div><span class="badge badge-gold" style="margin-bottom:3px;">إعلان مميز</span><div style="font-weight:800;font-size:14px;">' + window.ekgEsc(ad.title) + '</div>' +
            (ad.description ? '<div style="font-size:12px;color:var(--muted);">' + window.ekgEsc(ad.description) + '</div>' : '') + '</div></div>' +
            (href !== '#' ? '<a class="btn btn-primary btn-sm" id="homeBannerCta" target="_blank" rel="noopener" href="' + window.ekgEsc(href) + '">' + window.ekgEsc(ad.cta_text || 'زيارة') + '</a>' : '') +
            '</div></div>';
          const c = document.getElementById('homeBannerCta');
          if (c) c.onclick = () => fetch('/api/ads/' + encodeURIComponent(ad.id) + '/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'click' }) }).catch(() => {});
        }
      }).catch(() => {});

      load();
      loadChallenges();
      loadTopPlayers();
    })();
  `;

  return renderLayout({
    title: 'الرئيسية',
    active: 'home',
    bodyHtml: body,
    pageScript: script,
    ogTitle: 'الكافي للألعاب — العب فوراً',
    ogDescription: 'منصة ألعاب HTML5 عربية سريعة وخفيفة تعمل على الهاتف والكمبيوتر مع حفظ سحابي ولوحات صدارة وتحديات.'
  });
}
