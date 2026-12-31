// src/pages/home.js — El-Kafi Games Clean Minimalist Home (Hero -> Categories -> Games Grid)
import { renderLayout } from '../layout.js';

export function renderHomePage() {
  const body = `
    <style>
      .hero {
        position: relative; border-radius: 22px; overflow: hidden; margin-bottom: 18px;
        min-height: 210px; display: flex; align-items: flex-end;
        background: linear-gradient(135deg, #141926 0%, #0d1018 100%);
        border: 1px solid var(--border);
      }
      .hero-bg { position: absolute; inset: 0; background-size: cover; background-position: center; opacity: .52; }
      .hero-grad { position: absolute; inset: 0; background: linear-gradient(0deg, rgba(9,11,16,.94) 8%, rgba(9,11,16,.38) 100%); }
      [data-theme="light"] .hero-grad { background: linear-gradient(0deg, rgba(255,255,255,.94) 10%, rgba(255,255,255,.35) 100%); }
      .hero-body { position: relative; z-index: 2; padding: 22px 18px; width: 100%; }
      .hero h1 { font-size: clamp(22px, 5vw, 30px); font-weight: 900; line-height: 1.25; margin-bottom: 4px; }
      .hero p { font-size: 13.5px; color: var(--muted); display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 14px; }

      .chips { display: flex; gap: 7px; overflow-x: auto; padding-bottom: 4px; margin-bottom: 16px; scrollbar-width: none; }
      .chips::-webkit-scrollbar { display: none; }
      .chip {
        border: 1px solid var(--border); background: var(--surface); color: var(--muted);
        font-family: inherit; font-weight: 800; font-size: 12.5px; padding: 7px 15px; border-radius: 999px;
        cursor: pointer; white-space: nowrap; transition: background .15s, color .15s;
      }
      .chip.active { background: var(--accent); color: #161106; border-color: transparent; }

      .sec-head { display: flex; align-items: center; justify-content: space-between; margin: 4px 0 12px; }
      .sec-head h2 { font-size: 16px; font-weight: 900; }

      /* Clean 2-col mobile grid, auto-fill on desktop */
      .games-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
      @media (min-width: 680px) { .games-grid { grid-template-columns: repeat(3, 1fr); gap: 15px; } }
      @media (min-width: 960px) { .games-grid { grid-template-columns: repeat(4, 1fr); gap: 16px; } }

      .g-card {
        display: block; text-decoration: none; color: inherit;
        background: var(--surface); border: 1px solid var(--border); border-radius: 16px;
        overflow: hidden; transition: transform .18s, border-color .18s;
      }
      .g-card:hover { transform: translateY(-2px); border-color: var(--border-strong); }
      .g-thumb-wrap { position: relative; aspect-ratio: 16 / 10; background: var(--surface-2); overflow: hidden; }
      .g-thumb { width: 100%; height: 100%; object-fit: cover; display: block; }
      .g-ph { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: 32px; opacity: .6; }
      .g-body { padding: 10px 11px 11px; }
      .g-title { font-weight: 800; font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .g-sub { font-size: 11.5px; color: var(--muted); font-weight: 600; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

      .ad-clean { margin-top: 20px; padding: 12px 14px; border-radius: 16px; background: var(--surface); border: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    </style>

    <section class="hero" id="spotlight" style="display:none;">
      <div class="hero-bg" id="spBg"></div>
      <div class="hero-grad"></div>
      <div class="hero-body">
        <h1 id="spTitle"></h1>
        <p id="spDesc"></p>
        <a class="btn btn-primary" id="spPlayBtn" href="/play">▶ العب الآن</a>
      </div>
    </section>

    <div class="chips" id="catChips">
      <button class="chip active" type="button" data-cat="all">الكل</button>
      <button class="chip" type="button" data-cat="arcade">أركيد</button>
      <button class="chip" type="button" data-cat="action">أكشن</button>
      <button class="chip" type="button" data-cat="puzzle">ألغاز</button>
      <button class="chip" type="button" data-cat="racing">سباق</button>
      <button class="chip" type="button" data-cat="strategy">استراتيجية</button>
      <button class="chip" type="button" data-cat="fav" id="favChip" style="display:none;">المفضلة</button>
    </div>

    <div class="ad-clean" style="margin:10px 0 12px;padding:8px;justify-content:center;flex-direction:column;gap:4px;">
      <span style="font-size:10px;color:var(--muted);opacity:.7;">إعلان</span>
      <!-- BEGIN AADS AD UNIT 2467741 -->
      <iframe data-aa="2467741" src="https://ad.a-ads.com/2467741/?size=300x250" title="A-ADS" loading="lazy" style="border:0;padding:0;width:300px;height:250px;overflow:hidden;display:block;margin:auto;border-radius:8px;"></iframe>
      <!-- END AADS AD UNIT 2467741 -->
    </div>

    <div class="sec-head" id="gamesHead" style="display:none;">
      <h2>الألعاب</h2>
      <select class="select" id="sortSelect" style="width:auto;padding:5px 10px;font-size:12px;border-radius:10px;">
        <option value="popular">الأكثر لعباً</option>
        <option value="newest">الأحدث</option>
        <option value="rated">الأعلى تقييماً</option>
      </select>
    </div>

    <div class="games-grid" id="gamesGrid">
      <div class="g-card"><div class="skel" style="aspect-ratio:16/10;"></div><div class="g-body"><div class="skel" style="height:14px;width:70%;"></div></div></div>
      <div class="g-card"><div class="skel" style="aspect-ratio:16/10;"></div><div class="g-body"><div class="skel" style="height:14px;width:65%;"></div></div></div>
    </div>

    <div id="aadsHomeUnit" class="ad-clean" style="margin-top:16px;padding:10px;justify-content:center;flex-direction:column;gap:4px;">
      <span style="font-size:10px;color:var(--muted);opacity:.7;">إعلان</span>
      <!-- BEGIN AADS AD UNIT 2467328 -->
      <div id="frame" style="width:100%;margin:auto;position:relative;z-index:1;">
        <iframe data-aa="2467328" src="https://acceptable.a-ads.com/2467328/?size=Adaptive" title="A-ADS" loading="lazy" style="border:0;padding:0;width:100%;max-width:728px;min-height:90px;height:auto;overflow:hidden;display:block;margin:auto;border-radius:8px;"></iframe>
      </div>
      <!-- END AADS AD UNIT 2467328 -->
    </div>

    <div id="homeBannerSlot" style="display:none;"></div>
  `;

  const script = `
    (function () {
      let currentCat = 'all';
      let allGames = [];
      const CAT_AR = { arcade: 'أركيد', action: 'أكشن', puzzle: 'ألغاز', racing: 'سباق', strategy: 'استراتيجية' };

      function cardHtml(g) {
        const parts = [CAT_AR[g.category] || 'أركيد'];
        if (g.avg_rating) parts.push('★ ' + Number(g.avg_rating).toFixed(1));
        else if (g.plays_count) parts.push(g.plays_count + ' لعب');
        const href = '/play?game=' + encodeURIComponent(g.id);
        return '<a class="g-card" href="' + href + '">' +
          '<div class="g-thumb-wrap">' +
          (g.thumbnail_url ? '<img class="g-thumb" loading="lazy" decoding="async" src="' + window.ekgEsc(g.thumbnail_url) + '" alt="' + window.ekgEsc(g.title_ar) + '" />' : '<div class="g-ph">🎮</div>') +
          '</div>' +
          '<div class="g-body">' +
          '<div class="g-title">' + window.ekgEsc(g.title_ar) + '</div>' +
          '<div class="g-sub">' + parts.join(' • ') + '</div>' +
          '</div></a>';
      }

      function renderGrid() {
        const sort = document.getElementById('sortSelect').value;
        let list = allGames.filter((g) => {
          if (currentCat === 'fav') return Boolean(g.is_fav);
          if (currentCat !== 'all' && g.category !== currentCat) return false;
          return true;
        });
        if (sort === 'rated') list.sort((a, b) => Number(b.avg_rating || 0) - Number(a.avg_rating || 0));
        else if (sort === 'newest') list.sort((a, b) => Number(b.created_at || 0) - Number(a.created_at || 0));
        else list.sort((a, b) => Number(b.plays_count || 0) - Number(a.plays_count || 0));

        const grid = document.getElementById('gamesGrid');
        if (!list.length) {
          grid.innerHTML = '<div class="empty" style="grid-column:1/-1;">لا توجد ألعاب في هذا التصنيف حالياً</div>';
          return;
        }
        grid.innerHTML = list.map(cardHtml).join('');
      }

      async function load() {
        try {
          const d = await window.ekgApi('/api/games');
          allGames = d.games || [];
          const featId = d.featuredGameId || '';
          const sp = (featId && allGames.find((g) => g.id === featId)) || allGames[0];
          if (sp) {
            document.getElementById('spotlight').style.display = 'flex';
            if (sp.thumbnail_url) {
              document.getElementById('spBg').style.backgroundImage = 'url("' + sp.thumbnail_url.replace(/"/g, '%22') + '")';
            }
            document.getElementById('spTitle').textContent = sp.title_ar;
            document.getElementById('spDesc').textContent = (sp.description_ar || '').split('\\n')[0] || 'العب الآن مباشرة على هاتفك';
            document.getElementById('spPlayBtn').href = '/play?game=' + encodeURIComponent(sp.id);
          }
          if (allGames.length >= 4) document.getElementById('gamesHead').style.display = 'flex';
          if (allGames.some((g) => g.is_fav)) document.getElementById('favChip').style.display = 'inline-block';
          renderGrid();
        } catch (err) {
          document.getElementById('gamesGrid').innerHTML = '<div class="empty" style="grid-column:1/-1;">' + window.ekgEsc(err.message) + '</div>';
        }
      }

      document.getElementById('sortSelect').addEventListener('change', renderGrid);
      document.getElementById('catChips').addEventListener('click', (e) => {
        const b = e.target.closest('[data-cat]');
        if (!b) return;
        document.querySelectorAll('#catChips .chip').forEach((c) => c.classList.remove('active'));
        b.classList.add('active');
        currentCat = b.dataset.cat;
        renderGrid();
      });

      // Quiet, single sponsor banner below games (never interrupts browsing)
      function ensureAdSense(clientId) {
        if (!clientId || document.querySelector('script[data-ekg-adsense]')) return;
        const s = document.createElement('script');
        s.async = true; s.crossOrigin = 'anonymous'; s.dataset.ekgAdsense = '1';
        s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(clientId);
        document.head.appendChild(s);
      }
      fetch('/api/ads/active?placement=banner_home', { cache: 'no-store' }).then((res) => res.json()).then((r) => {
        if (r && r.adsEnabled === false) {
          const au = document.getElementById('aadsHomeUnit');
          if (au) au.style.display = 'none';
          return;
        }
        if (r && r.adsenseClientId) ensureAdSense(r.adsenseClientId);
        const ad = r && r.ad;
        if (!ad) return;
        fetch('/api/ads/' + encodeURIComponent(ad.id) + '/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'impression' }) }).catch(() => {});
        const slot = document.getElementById('homeBannerSlot');
        slot.style.display = 'block';
        if (ad.ad_type === 'adsense' && ad.html_code) {
          slot.innerHTML = '<div class="ad-clean" style="justify-content:center;">' + ad.html_code + '</div>';
          try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch {}
        } else {
          const href = window.ekgSafeHref(ad.cta_url);
          if (ad.image_url) {
            slot.innerHTML = '<div style="display:flex;justify-content:center;padding:6px 0;">' +
              '<a id="homeBannerCta" target="_blank" rel="noopener" href="' + window.ekgEsc(href) + '" style="display:block;width:100%;max-width:480px;border-radius:12px;overflow:hidden;border:1px solid var(--border);background:rgba(0,0,0,0.18);cursor:pointer;">' +
                '<img src="' + window.ekgEsc(ad.image_url) + '" alt="' + window.ekgEsc(ad.title || 'إعلان') + '" style="width:100%;height:auto;max-height:300px;object-fit:contain;display:block;margin:0 auto;" />' +
              '</a></div>';
          } else {
            slot.innerHTML = '<a id="homeBannerCta" target="_blank" rel="noopener" href="' + window.ekgEsc(href) + '" class="ad-clean" style="text-decoration:none;color:inherit;justify-content:center;cursor:pointer;">' +
              '<div style="font-weight:800;font-size:13.5px;">' + window.ekgEsc(ad.title) + '</div></a>';
          }
          const c = document.getElementById('homeBannerCta');
          if (c) c.onclick = () => fetch('/api/ads/' + encodeURIComponent(ad.id) + '/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'click' }) }).catch(() => {});
        }
      }).catch(() => {});

      load();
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
