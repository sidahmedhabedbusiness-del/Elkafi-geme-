// src/pages/home.js — El-Kafi Games v5 Portal (Spotlight + Multi-Filter + Size Badge + Watchlist + Surprise Me)
import { renderLayout } from '../layout.js';

export function renderHomePage() {
  const body = `
    <style>
      .spotlight {
        position: relative; border-radius: 24px; overflow: hidden; margin-bottom: 18px;
        min-height: 220px; display: flex; align-items: flex-end; border: 1px solid var(--border-strong);
        background: var(--surface);
      }
      .spotlight-bg {
        position: absolute; inset: 0; background-size: cover; background-position: center;
        opacity: .42; transition: transform .6s var(--spring);
      }
      .spotlight:hover .spotlight-bg { transform: scale(1.03); }
      .spotlight-grad {
        position: absolute; inset: 0;
        background: linear-gradient(90deg, rgba(7,9,14,.92) 0%, rgba(7,9,14,.72) 55%, rgba(7,9,14,.25) 100%);
      }
      [data-theme="light"] .spotlight-grad {
        background: linear-gradient(90deg, rgba(255,255,255,.94) 0%, rgba(255,255,255,.78) 58%, rgba(255,255,255,.28) 100%);
      }
      .spotlight-inner { position: relative; z-index: 2; padding: 24px 20px; max-width: 640px; width: 100%; }
      .spotlight h1 { font-size: clamp(22px, 4.5vw, 32px); font-weight: 900; line-height: 1.25; margin: 8px 0 6px; }
      .spotlight p { font-size: 13.5px; color: var(--muted); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 14px; }

      .filter-bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 12px; }
      .filter-bar .input { flex: 1; min-width: 180px; }
      .chips { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 4px; margin-bottom: 16px; scrollbar-width: none; }
      .chips::-webkit-scrollbar { display: none; }
      .chip {
        border: 1px solid var(--border); background: var(--surface); color: var(--muted);
        font-family: inherit; font-weight: 800; font-size: 12.5px; padding: 7px 14px; border-radius: 999px;
        cursor: pointer; white-space: nowrap; transition: all .2s var(--spring);
      }
      .chip.active { background: linear-gradient(135deg, var(--accent), var(--accent-2)); color: #161106; border-color: transparent; }

      .sec-head { display: flex; align-items: center; justify-content: space-between; margin: 18px 0 10px; }
      .sec-head h2 { font-size: 16px; font-weight: 900; }
      .games-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 14px; }
      .g-card {
        position: relative; background: var(--surface); border: 1px solid var(--border); border-radius: 18px;
        overflow: hidden; transition: transform .24s var(--spring), border-color .24s; display: flex; flex-direction: column;
      }
      .g-card:hover { transform: translateY(-3px); border-color: var(--border-strong); }
      .g-thumb-wrap { position: relative; aspect-ratio: 16 / 10; background: var(--surface-2); overflow: hidden; display: block; }
      .g-thumb { width: 100%; height: 100%; object-fit: cover; display: block; }
      .g-actions-top { position: absolute; top: 8px; left: 8px; display: flex; gap: 5px; z-index: 3; }
      .mini-ic {
        width: 30px; height: 30px; border-radius: 10px; border: 1px solid rgba(255,255,255,.22);
        background: rgba(7,9,14,.68); color: #fff; cursor: pointer; display: inline-flex;
        align-items: center; justify-content: center; font-size: 14px; backdrop-filter: blur(8px);
      }
      .mini-ic.on { color: #facc15; border-color: rgba(250,204,21,.5); }
      .g-size {
        position: absolute; bottom: 8px; right: 8px; font-size: 10.5px; font-weight: 800;
        background: rgba(7,9,14,.74); color: #e2e8f0; border: 1px solid rgba(255,255,255,.16);
        padding: 2px 7px; border-radius: 999px; backdrop-filter: blur(6px);
      }
      .g-body { padding: 12px 13px; text-decoration: none; color: inherit; display: block; }
      .g-title { font-weight: 800; font-size: 14.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .g-meta { display: flex; align-items: center; justify-content: space-between; font-size: 11.5px; color: var(--muted); margin-top: 4px; font-weight: 700; }
    </style>

    <section class="spotlight" id="spotlight" style="display:none;">
      <div class="spotlight-bg" id="spBg"></div>
      <div class="spotlight-grad"></div>
      <div class="spotlight-inner">
        <span class="badge badge-gold">اللعبة المميزة</span>
        <h1 id="spTitle"></h1>
        <p id="spDesc"></p>
        <div class="row">
          <a class="btn btn-primary" id="spPlayBtn" href="/play">العب الآن</a>
          <button class="btn btn-soft" type="button" id="surpriseBtn">فاجئني بلعبة</button>
        </div>
      </div>
    </section>

    <section id="recentSection" style="display:none;">
      <div class="sec-head"><h2>أكمل اللعب</h2></div>
      <div class="games-grid" id="recentGrid"></div>
    </section>

    <div class="filter-bar">
      <input class="input" id="searchInput" type="search" placeholder="ابحث عن لعبة..." />
      <select class="select" id="sizeFilter" style="width:auto;min-width:128px;">
        <option value="all">كل الأحجام</option>
        <option value="light">خفيفة (&lt; 500KB)</option>
        <option value="med">متوسطة (&lt; 2MB)</option>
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

    <div id="homeBannerSlot" style="display:none;margin:14px 0;"></div>
    <div class="sec-head">
      <h2 id="gridHeading">الألعاب المتاحة</h2>
      <span class="badge" id="countBadge">0</span>
    </div>
    <div class="games-grid" id="gamesGrid"><div class="empty">جاري التحميل...</div></div>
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

      function cardHtml(g) {
        const w = getWatch().includes(g.id);
        const star = g.avg_rating ? '★ ' + Number(g.avg_rating).toFixed(1) : 'جديد';
        const sizeLabel = fmtSize(g.bundle_size_kb);
        return '<article class="g-card" onpointerenter="window.__ekgPrefetch && window.__ekgPrefetch(\\'' + g.id + '\\')">' +
          '<div class="g-thumb-wrap">' +
          '<a href="/play?game=' + encodeURIComponent(g.id) + '" style="display:block;width:100%;height:100%;">' +
          (g.thumbnail_url ? '<img class="g-thumb" loading="lazy" decoding="async" src="' + window.ekgEsc(g.thumbnail_url) + '" alt="' + window.ekgEsc(g.title_ar) + '" />' : '') +
          '</a>' +
          '<div class="g-actions-top">' +
          '<button class="mini-ic ' + (g.is_fav ? 'on' : '') + '" type="button" data-fav="' + g.id + '" title="مفضلة">' + (g.is_fav ? '♥' : '♡') + '</button>' +
          '<button class="mini-ic ' + (w ? 'on' : '') + '" type="button" data-watch="' + g.id + '" title="لعب لاحقاً">' + (w ? '✓' : '+') + '</button>' +
          '</div>' +
          (sizeLabel ? '<span class="g-size">' + sizeLabel + '</span>' : '') +
          '</div>' +
          '<a class="g-body" href="/play?game=' + encodeURIComponent(g.id) + '">' +
          '<div class="g-title">' + window.ekgEsc(g.title_ar) + '</div>' +
          '<div class="g-meta"><span>' + (CAT_AR[g.category] || 'أركيد') + ' • ' + (g.plays_count || 0) + ' جلسة</span><span>' + star + '</span></div>' +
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
        const sort = document.getElementById('sortSelect').value;
        const wl = getWatch();
        let list = allGames.filter((g) => {
          if (currentCat !== 'all' && g.category !== currentCat) return false;
          if (q && !(g.title_ar || '').toLowerCase().includes(q) && !(g.description_ar || '').toLowerCase().includes(q)) return false;
          if (sz === 'light' && g.bundle_size_kb && g.bundle_size_kb > 500) return false;
          if (sz === 'med' && g.bundle_size_kb && g.bundle_size_kb > 2048) return false;
          if (sort === 'watchlist' && !wl.includes(g.id)) return false;
          if (sort === 'favorites' && !g.is_fav) return false;
          return true;
        });
        if (sort === 'rated') list.sort((a, b) => (b.avg_rating || 0) - (a.avg_rating || 0));
        else if (sort === 'newest') list = list.slice().reverse();
        document.getElementById('countBadge').textContent = list.length;
        const grid = document.getElementById('gamesGrid');
        if (!list.length) {
          grid.innerHTML = '<div class="empty">لا توجد ألعاب مطابقة لهذه التصفية</div>';
          return;
        }
        grid.innerHTML = list.map(cardHtml).join('');
      }

      async function load() {
        try {
          const d = await window.ekgApi('/api/games');
          allGames = d.games || [];
          const featId = d.featuredGameId || '';
          const spotlightGame = (featId && allGames.find((g) => g.id === featId)) || allGames[0];
          if (spotlightGame) {
            document.getElementById('spotlight').style.display = 'flex';
            if (spotlightGame.thumbnail_url) {
              document.getElementById('spBg').style.backgroundImage = 'url("' + spotlightGame.thumbnail_url.replace(/"/g, '%22') + '")';
            }
            document.getElementById('spTitle').textContent = spotlightGame.title_ar;
            document.getElementById('spDesc').textContent = spotlightGame.description_ar || 'العب الآن مباشرة على المتصفح بسرعة فائقة.';
            document.getElementById('spPlayBtn').href = '/play?game=' + encodeURIComponent(spotlightGame.id);
          }
          renderGrid();

          // Show "أكمل اللعب" only when catalog has 4+ games (prevents duplicate card bug)
          if (allGames.length >= 4) {
            const rec = await window.ekgApi('/api/games/recent').catch(() => ({ games: [] }));
            if (rec.games && rec.games.length) {
              document.getElementById('recentSection').style.display = 'block';
              document.getElementById('recentGrid').innerHTML = rec.games.slice(0, 4).map(cardHtml).join('');
            }
          }
        } catch (err) {
          document.getElementById('gamesGrid').innerHTML = '<div class="empty">' + window.ekgEsc(err.message) + '</div>';
        }
      }

      document.getElementById('surpriseBtn').addEventListener('click', () => {
        if (!allGames.length) return window.ekgToast('لا توجد ألعاب متاحة بعد');
        const pick = allGames[Math.floor(Math.random() * allGames.length)];
        location.href = '/play?game=' + encodeURIComponent(pick.id);
      });

      document.getElementById('searchInput').addEventListener('input', renderGrid);
      document.getElementById('sizeFilter').addEventListener('change', renderGrid);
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
        const favBtn = e.target.closest('[data-fav]');
        if (favBtn) {
          const gid = favBtn.dataset.fav;
          try {
            const r = await window.ekgApi('/api/games/' + gid + '/favorite', { method: 'POST' });
            const g = allGames.find((x) => x.id === gid);
            if (g) g.is_fav = r.favorited ? 1 : 0;
            renderGrid();
            window.ekgToast(r.favorited ? 'أُضيفت إلى المفضلة' : 'أُزيلت من المفضلة');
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

      load();

      function ensureAdSense(clientId) {
        if (!clientId || document.querySelector('script[data-ekg-adsense]')) return;
        const s = document.createElement('script');
        s.async = true;
        s.crossOrigin = 'anonymous';
        s.dataset.ekgAdsense = '1';
        s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(clientId);
        document.head.appendChild(s);
      }
      function injectAdHtml(el, html) {
        el.innerHTML = '';
        const tmp = document.createElement('div');
        tmp.innerHTML = html;
        Array.from(tmp.childNodes).forEach((node) => {
          if (node.tagName === 'SCRIPT') {
            const sc = document.createElement('script');
            Array.from(node.attributes).forEach((at) => sc.setAttribute(at.name, at.value));
            sc.textContent = node.textContent;
            el.appendChild(sc);
          } else {
            el.appendChild(node.cloneNode(true));
          }
        });
      }

      fetch('/api/ads/active?placement=banner_home', { cache: 'no-store' }).then((res) => res.json()).then((r) => {
        if (r && r.adsenseClientId) ensureAdSense(r.adsenseClientId);
        const ad = r && r.ad;
        if (!ad) return;
        fetch('/api/ads/' + ad.id + '/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'impression' }) }).catch(() => {});
        const slot = document.getElementById('homeBannerSlot');
        slot.style.display = 'block';
        if (ad.ad_type === 'adsense' && ad.html_code) {
          slot.innerHTML = '<div class="card" id="homeBannerCode" style="text-align:center;overflow:hidden;"></div>';
          injectAdHtml(document.getElementById('homeBannerCode'), ad.html_code);
        } else {
          slot.innerHTML = '<div class="card"><div class="row" style="justify-content:space-between;">' +
            '<div class="row" style="flex:1;min-width:200px;">' +
            (ad.image_url ? '<img src="' + window.ekgEsc(ad.image_url) + '" alt="" style="width:76px;height:54px;object-fit:cover;border-radius:10px;" />' : '') +
            '<div><span class="badge badge-gold" style="margin-bottom:3px;">إعلان مميز</span><div style="font-weight:800;font-size:14px;">' + window.ekgEsc(ad.title) + '</div>' +
            (ad.description ? '<div style="font-size:12px;color:var(--muted);">' + window.ekgEsc(ad.description) + '</div>' : '') + '</div></div>' +
            (ad.cta_url ? '<a class="btn btn-primary btn-sm" id="homeBannerCta" target="_blank" rel="noopener" href="' + window.ekgEsc(ad.cta_url) + '">' + window.ekgEsc(ad.cta_text || 'زيارة') + '</a>' : '') +
            '</div></div>';
          const c = document.getElementById('homeBannerCta');
          if (c) c.onclick = () => fetch('/api/ads/' + ad.id + '/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'click' }) }).catch(() => {});
        }
      }).catch(() => {});

    })();
  `;

  return renderLayout({
    title: 'الرئيسية',
    active: 'home',
    bodyHtml: body,
    pageScript: script,
    ogTitle: 'الكافي للألعاب — العب فوراً',
    ogDescription: 'منصة ألعاب HTML5 عربية سريعة وخفيفة تعمل على الهاتف والكمبيوتر.'
  });
}
