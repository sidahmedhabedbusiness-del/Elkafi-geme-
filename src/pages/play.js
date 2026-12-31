// src/pages/play.js — El-Kafi Games Clean Player (Distraction-Free Frame + Compact Controls + Tabbed Info/Leaderboard/Ratings)
import { renderLayout } from '../layout.js';

export function renderPlayPage(ogMeta = {}, playOrigin = 'https://play.elkafi.app') {
  const safePlayOrigin = (() => {
    try { return new URL(playOrigin).origin; } catch { return 'https://play.elkafi.app'; }
  })();

  const body = `
    <style>
      .play-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; }
      .play-frame-wrap {
        position: relative; width: 100%; height: 64vh; min-height: 360px; max-height: 760px;
        background: #0a0d14; border: 1px solid var(--border); border-radius: 18px; overflow: hidden;
      }
      .play-frame-wrap.portrait-mode { max-width: 440px; margin: 0 auto; height: 70vh; }
      .play-loader { position: absolute; inset: 0; z-index: 8; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; background: #0a0d14; color: #f4f6f9; }
      .play-loader.hide { display: none; }
      .play-spin { width: 32px; height: 32px; border-radius: 50%; border: 3px solid rgba(212,168,83,.2); border-top-color: #d4a853; animation: ekspin .8s linear infinite; }
      @keyframes ekspin { to { transform: rotate(360deg); } }
      .play-frame-wrap.theater { position: fixed; inset: 0; z-index: 80; height: 100vh; max-height: none; max-width: none; border-radius: 0; border: 0; }
      .play-frame { width: 100%; height: 100%; border: 0; display: block; background: #000; }
      .theater-exit { display: none; position: fixed; top: 12px; left: 12px; z-index: 85; }
      .play-frame-wrap.theater + .theater-exit { display: inline-flex; }

      .play-actions { display: flex; gap: 6px; overflow-x: auto; padding: 10px 0 4px; scrollbar-width: none; }
      .play-actions::-webkit-scrollbar { display: none; }
      .play-actions .btn { flex-shrink: 0; }

      .challenge-bar {
        display: none; margin-bottom: 10px; padding: 10px 14px; border-radius: 14px;
        background: var(--accent-soft); border: 1px solid var(--border-strong);
        align-items: center; justify-content: space-between; gap: 8px;
      }
      .challenge-bar.show { display: flex; }

      /* Virtual Gamepad (only shown when user taps أزرار لمس) */
      .gamepad-layer { display: none; position: absolute; inset: auto 0 14px 0; z-index: 14; pointer-events: none; padding: 0 14px; justify-content: space-between; align-items: flex-end; }
      .gamepad-layer.show { display: flex; }
      .dpad { position: relative; width: 128px; height: 128px; pointer-events: auto; opacity: .82; user-select: none; touch-action: none; }
      .dpad button { position: absolute; width: 40px; height: 40px; border-radius: 12px; background: rgba(16,20,31,.86); border: 1px solid rgba(212,168,83,.45); color: #fff; font-weight: 900; font-size: 15px; cursor: pointer; }
      .dp-up { top: 0; left: 44px; } .dp-down { bottom: 0; left: 44px; } .dp-left { top: 44px; left: 0; } .dp-right { top: 44px; right: 0; }
      .action-pad { display: flex; flex-direction: column; gap: 8px; pointer-events: auto; opacity: .85; user-select: none; touch-action: none; }
      .act-btn { width: 52px; height: 52px; border-radius: 50%; border: 2px solid rgba(212,168,83,.65); background: rgba(16,20,31,.86); color: #f0cf82; font-weight: 900; font-size: 15px; cursor: pointer; }
      .act-btn.sec { width: 44px; height: 44px; border-color: rgba(56,189,248,.6); color: #38bdf8; font-size: 13px; align-self: flex-end; }
      body.controls-only .topbar, body.controls-only .mobile-dock, body.controls-only footer,
      body.controls-only .play-head, body.controls-only .play-actions, body.controls-only #playTabs,
      body.controls-only .tab-panel, body.controls-only .challenge-bar { display: none !important; }
      body.controls-only { padding-bottom: 0 !important; overflow: hidden !important; }
      body.controls-only .page-shell { max-width: 100%; padding: 0; }
      body.controls-only .play-frame-wrap { position: fixed; inset: 0; height: 100dvh; border-radius: 0; z-index: 60; }
      body.controls-only #theaterExitBtn { display: inline-flex !important; position: fixed; top: 10px; right: 10px; z-index: 75; }

      .lb-row { display: flex; align-items: center; justify-content: space-between; padding: 9px 12px; border-radius: 11px; background: var(--surface-2); }
      .lb-row.me { background: var(--accent-soft); border: 1px solid var(--border-strong); }
      .sim-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
      @media (min-width: 720px) { .sim-grid { grid-template-columns: repeat(3, 1fr); } }
      .sim-card { background: var(--surface-2); border-radius: 12px; overflow: hidden; text-decoration: none; color: inherit; }
      .sim-card img, .sim-ph { width: 100%; aspect-ratio: 16/10; object-fit: cover; display: flex; align-items: center; justify-content: center; background: var(--surface-3); font-size: 24px; }
      .sim-t { padding: 7px 9px; font-weight: 800; font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    </style>

    <div class="challenge-bar" id="challengeBar">
      <strong id="challengeText" style="font-size:13px;color:var(--accent);"></strong>
      <button class="btn btn-soft btn-xs" type="button" id="hideChallengeBtn">×</button>
    </div>

    <div class="play-head">
      <div class="row" style="min-width:0;flex:1;flex-wrap:nowrap;">
        <a class="btn btn-soft btn-sm" href="/home">رجوع</a>
        <h1 id="gameTitle" style="font-size:16.5px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${ogMeta.title ? ogMeta.title.replace(/[&<>"']/g, '') : '...'}</h1>
      </div>
      <button class="btn btn-primary btn-sm" type="button" id="fsBtn">ملء الشاشة</button>
    </div>

    <div class="play-frame-wrap" id="frameWrap">
      <div class="play-loader" id="playLoader">
        <div class="play-spin" id="playSpin"></div>
        <div id="playLoadText" style="font-size:13px;font-weight:700;">جاري التحميل...</div>
        <button class="btn btn-primary btn-sm" type="button" id="playRetryBtn" style="display:none;">إعادة المحاولة</button>
      </div>
      <iframe class="play-frame" id="gameFrame" allow="fullscreen; gamepad; autoplay" sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-popups"></iframe>

      <div class="gamepad-layer" id="gamepadLayer" aria-label="أزرار التحكم باللمس">
        <div class="dpad" id="virtualDpad">
          <button class="dp-up" type="button" data-pad="up">▲</button>
          <button class="dp-down" type="button" data-pad="down">▼</button>
          <button class="dp-left" type="button" data-pad="left">◀</button>
          <button class="dp-right" type="button" data-pad="right">▶</button>
        </div>
        <div class="action-pad">
          <button class="act-btn sec" type="button" data-key="Shift" data-code="ShiftLeft">B</button>
          <button class="act-btn" type="button" data-key=" " data-code="Space">A</button>
        </div>
      </div>

      <div id="adOverlay" style="display:none;position:absolute;inset:0;z-index:20;background:rgba(9,11,16,.95);color:#f4f6f9;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;padding:20px;">
        <span class="badge badge-gold" id="adKindBadge">إعلان</span>
        <img id="adOvImg" alt="" style="display:none;max-width:300px;max-height:160px;border-radius:12px;object-fit:cover;" />
        <strong id="adTitleText" style="font-size:17px;">إعلان الكافي</strong>
        <p id="adSubText" style="font-size:12.5px;color:#98a2b3;max-width:320px;"></p>
        <div id="adOvHtml" style="display:none;max-width:320px;"></div>
        <a class="btn btn-soft btn-sm" id="adCtaBtn" target="_blank" rel="noopener" style="display:none;"></a>
        <div id="adTimerNum" style="font-size:40px;font-weight:900;color:#d4a853;">3</div>
        <button class="btn btn-primary btn-sm" type="button" id="adSkipBtn" disabled>متابعة اللعب</button>
      </div>
    </div>
    <button class="btn btn-primary btn-sm theater-exit" type="button" id="theaterExitBtn">خروج</button>

    <div class="play-actions">
      <button class="btn btn-soft btn-sm" type="button" id="favPlayBtn">♡ مفضلة</button>
      <button class="btn btn-soft btn-sm" type="button" id="shareBtn">مشاركة</button>
      <button class="btn btn-soft btn-sm" type="button" id="dpadBtn">أزرار لمس</button>
      <button class="btn btn-soft btn-sm" type="button" id="padModeBtn" style="display:none;">أسهم</button>
      <button class="btn btn-primary btn-sm" type="button" id="focusPadBtn" style="display:none;">أزرار فقط</button>
      <button class="btn btn-soft btn-sm" type="button" id="muteBtn">كتم</button>
      <button class="btn btn-soft btn-sm" type="button" id="reloadBtn">إعادة</button>
      <button class="btn btn-soft btn-sm" type="button" id="theaterBtn">سينما</button>
      <button class="btn btn-soft btn-sm" type="button" id="challengeOpenBtn">تحدي</button>
    </div>

    <div style="margin:12px 0;padding:8px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);text-align:center;">
      <div style="font-size:10px;color:var(--muted);opacity:.7;margin-bottom:4px;">إعلان</div>
      <iframe data-aa="2467328" src="https://acceptable.a-ads.com/2467328/?size=Adaptive" title="A-ADS" loading="lazy" style="border:0;padding:0;width:100%;max-width:728px;min-height:90px;height:auto;overflow:hidden;display:block;margin:auto;border-radius:8px;"></iframe>
    </div>

    <div class="tabs" id="playTabs" style="margin-top:8px;">
      <button class="tab-btn active" type="button" data-tab="about">عن اللعبة</button>
      <button class="tab-btn" type="button" data-tab="lb">الصدارة</button>
      <button class="tab-btn" type="button" data-tab="rate">التقييمات</button>
    </div>

    <section class="tab-panel active" id="tab-about">
      <div class="card">
        <div class="row" id="gameMetaBadges" style="gap:6px;margin-bottom:8px;"></div>
        <p id="gameDescText" style="font-size:13.5px;color:var(--muted);line-height:1.75;white-space:pre-line;"></p>
        <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div class="row" style="gap:6px;">
            <button class="btn btn-soft btn-xs" type="button" id="offlineBtn">حفظ أوفلاين</button>
            <button class="btn btn-soft btn-xs" type="button" id="embedCopyBtn">كود تضمين</button>
            <button class="btn btn-primary btn-xs" type="button" id="tipDevBtn">💝 دعم المطور</button>
          </div>
          <button class="btn btn-danger btn-xs" type="button" id="reportOpenBtn">إبلاغ عن مشكلة</button>
        </div>
      </div>
      <div id="gameTrnWrap" style="display:none;margin-top:12px;"></div>
      <div id="gameAchWrap" style="display:none;margin-top:12px;"></div>
      <div id="simWrap" style="display:none;margin-top:16px;">
        <h2 style="font-size:15px;font-weight:900;margin-bottom:10px;">ألعاب أخرى</h2>
        <div class="sim-grid" id="similarGrid"></div>
      </div>
    </section>

    <section class="tab-panel" id="tab-lb">
      <div class="card">
        <div class="row" style="justify-content:space-between;margin-bottom:10px;">
          <strong style="font-size:13.5px;">لوحة الصدارة</strong>
          <div class="row" style="gap:5px;">
            <button class="btn btn-primary btn-xs" type="button" id="lbPeriodAll">الكل</button>
            <button class="btn btn-soft btn-xs" type="button" id="lbPeriodWeek">هذا الأسبوع</button>
          </div>
        </div>
        <div id="myRankBanner" style="display:none;margin-bottom:10px;padding:8px 12px;border-radius:11px;background:var(--accent-soft);font-size:13px;font-weight:800;"></div>
        <div id="lbList" style="display:flex;flex-direction:column;gap:7px;"><div class="empty">لا توجد نتائج مسجلة بعد</div></div>
      </div>
    </section>

    <section class="tab-panel" id="tab-rate">
      <div class="card">
        <form id="rateForm" style="margin-bottom:12px;">
          <div class="row">
            <select class="select" id="rateStars" style="width:auto;">
              <option value="5">★★★★★</option>
              <option value="4">★★★★</option>
              <option value="3">★★★</option>
              <option value="2">★★</option>
              <option value="1">★</option>
            </select>
            <input class="input" id="rateComment" maxlength="300" placeholder="رأيك باختصار..." style="flex:1;min-width:130px;" />
            <button class="btn btn-primary btn-sm" type="submit">إرسال</button>
          </div>
        </form>
        <div id="ratingsList" style="display:flex;flex-direction:column;gap:8px;"><div class="empty">لا توجد تقييمات بعد</div></div>
      </div>
    </section>

    <!-- Challenge Modal -->
    <div class="modal-bg" id="challengeModal">
      <div class="modal-box">
        <div class="row" style="justify-content:space-between;margin-bottom:10px;">
          <strong>تحدَّ صديقاً</strong>
          <button class="btn btn-soft btn-xs" type="button" id="challengeCloseBtn">إغلاق</button>
        </div>
        <div class="field"><label>نتيجتك</label><input class="input" id="chScore" type="number" min="1" value="1000" /></div>
        <canvas id="scoreCanvas" width="1080" height="1080" style="width:100%;max-width:220px;border-radius:14px;display:block;margin:10px auto;border:1px solid var(--border);"></canvas>
        <div class="row" style="justify-content:center;">
          <button class="btn btn-primary btn-sm" type="button" id="chCopyLinkBtn">نسخ الرابط</button>
          <button class="btn btn-soft btn-sm" type="button" id="chDownloadPngBtn">تحميل</button>
          <a class="btn btn-soft btn-sm" id="chWaBtn" target="_blank" rel="noopener">واتساب</a>
        </div>
      </div>
    </div>

    <!-- Report Modal -->
    <div class="modal-bg" id="reportModal">
      <div class="modal-box">
        <div class="row" style="justify-content:space-between;margin-bottom:10px;">
          <strong>الإبلاغ عن مشكلة</strong>
          <button class="btn btn-soft btn-xs" type="button" id="reportCloseBtn">إغلاق</button>
        </div>
        <form id="reportForm">
          <div class="field">
            <select class="select" id="repReason">
              <option value="black_screen">شاشة سوداء / لا تعمل</option>
              <option value="broken_controls">التحكم لا يعمل على الهاتف</option>
              <option value="freeze">تجمّد أو بطء شديد</option>
              <option value="other">مشكلة أخرى</option>
            </select>
          </div>
          <div class="field"><textarea class="textarea" id="repDetails" placeholder="تفاصيل (اختياري)"></textarea></div>
          <button class="btn btn-danger" type="submit" style="width:100%;">إرسال</button>
        </form>
      </div>
    <style>
      .desktop-bottom-ad { display: none; }
      @media (min-width: 900px) {
        .desktop-bottom-ad {
          display: flex; align-items: center; justify-content: center;
          position: fixed; bottom: 0; left: 0; right: 0; z-index: 40;
          background: rgba(9, 11, 16, 0.92);
          border-top: 1px solid rgba(255, 255, 255, 0.12);
          padding: 6px 12px; min-height: 98px;
          backdrop-filter: blur(8px);
        }
        .desktop-bottom-ad iframe { border: 0; width: 728px; max-width: 100%; height: 90px; overflow: hidden; display: block; }
      }
    </style>
    <div class="desktop-bottom-ad" id="desktopBottomAd">
      <iframe data-aa="2467328" src="https://acceptable.a-ads.com/2467328/?size=Adaptive" title="Ad"></iframe>
    </div>
  `;

  const script = `
    (async function () {
      const PLAY_ORIGIN = ${JSON.stringify(safePlayOrigin)};
      const CAT_AR = { arcade: 'أركيد', action: 'أكشن', puzzle: 'ألغاز', racing: 'سباق', strategy: 'استراتيجية' };
      const params = new URLSearchParams(location.search);
      const rawGid = params.get('game');
      const $ = (id) => document.getElementById(id);
      if (!rawGid) { $('gameTitle').textContent = 'لم يتم تحديد لعبة'; return; }

      let gid = rawGid, gameInfo = null, iframeUrl = '', sessionId = '', gameTitle = 'اللعبة', muted = false, useWasd = false;

      $('playTabs').addEventListener('click', (e) => {
        const b = e.target.closest('[data-tab]');
        if (!b) return;
        document.querySelectorAll('#playTabs .tab-btn').forEach((x) => x.classList.toggle('active', x === b));
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === 'tab-' + b.dataset.tab));
      });

      const chVal = params.get('challenge'), chFrom = params.get('from');
      if (chVal) {
        $('challengeText').textContent = (chFrom ? chFrom + ' يتحدّاك' : 'تحدٍّ') + ' لتحطيم ' + chVal + ' نقطة!';
        $('challengeBar').classList.add('show');
      }
      $('hideChallengeBtn').addEventListener('click', () => $('challengeBar').classList.remove('show'));

      const frameEl = $('gameFrame');
      frameEl.addEventListener('load', () => {
        if (iframeUrl && frameEl.src && frameEl.src !== 'about:blank') $('playLoader').classList.add('hide');
      });

      function renderGameMeta(g) {
        if (!g) return;
        const badges = ['<span class="badge badge-gold">' + (CAT_AR[g.category] || 'أركيد') + '</span>', '<span class="badge">' + (g.plays_count || 0) + ' جلسة</span>'];
        if (g.avg_rating) badges.push('<span class="badge">★ ' + Number(g.avg_rating).toFixed(1) + '</span>');
        $('gameMetaBadges').innerHTML = badges.join('');
        $('gameDescText').textContent = g.description_ar || 'العب مباشرة على المتصفح.';
        $('favPlayBtn').textContent = g.is_fav ? '♥ في المفضلة' : '♡ مفضلة';
        if (g.orientation === 'portrait') $('frameWrap').classList.add('portrait-mode');
      }

      async function startGameSession() {
        $('playLoader').classList.remove('hide'); $('playSpin').style.display = 'block'; $('playRetryBtn').style.display = 'none';
        try {
          const s = await window.ekgApi('/api/games/' + encodeURIComponent(rawGid) + '/session', { method: 'POST' });
          gid = s.gameId || rawGid; gameInfo = s.game || null; iframeUrl = s.iframeUrl; sessionId = s.sessionId || ''; gameTitle = s.titleAr || 'اللعبة';
          sessionStartedAt = Date.now();
          $('gameTitle').textContent = gameTitle; document.title = gameTitle + ' — الكافي للألعاب';
          renderGameMeta(gameInfo);
          frameEl.src = iframeUrl;
          setTimeout(() => $('playLoader').classList.add('hide'), 9000);
          loadLeaderboard(); loadRatings(); loadSimilar(); loadTournaments(); loadGameAchievements();
        } catch (err) {
          $('playSpin').style.display = 'none'; $('playLoadText').textContent = err.message; $('playRetryBtn').style.display = 'inline-flex';
        }
      }
      $('playRetryBtn').addEventListener('click', startGameSession);

      function replySdk(source, targetOrigin, sdkVer, reqId, result, error) {
        try { source.postMessage({ sdk: sdkVer, reqId, result, error }, targetOrigin || PLAY_ORIGIN); } catch {}
      }

      function showAdBreak(kind) {
        return new Promise((resolve) => {
          const ov = $('adOverlay');
          let secs = kind === 'rewarded' ? 5 : 3;
          $('adKindBadge').textContent = kind === 'rewarded' ? 'إعلان بمكافأة' : 'إعلان';
          $('adSubText').textContent = ''; $('adOvImg').style.display = 'none'; $('adCtaBtn').style.display = 'none'; $('adOvHtml').style.display = 'none';
          const DIRECT_LINK_URL = 'https://hai8g.com/4/12599444';
          let iv = null;
          const startCountdown = () => {
            if (iv) return;
            $('adTimerNum').textContent = String(secs);
            iv = setInterval(() => {
              secs--;
              if (secs <= 0) {
                clearInterval(iv);
                $('adTimerNum').textContent = '✓';
                $('adSkipBtn').disabled = false;
              } else {
                $('adTimerNum').textContent = String(secs);
              }
            }, 1000);
          };
          const renderDirectLinkFallback = () => {
            $('adTitleText').textContent = kind === 'rewarded' ? 'شاهد الإعلان للحصول على فرصة إضافية' : 'إعلان قصير';
            $('adSubText').textContent = 'اضغط على «فتح الإعلان الآن» أولاً لتفعيل زر المكافأة';
            $('adOvHtml').style.display = 'block';
            $('adOvHtml').innerHTML = '<a id="adDirectLinkBtn" href="' + DIRECT_LINK_URL + '" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:12px 22px;border-radius:12px;text-decoration:none;font-weight:800;width:100%;margin:6px 0;">▶ فتح الإعلان الآن</a>';
            const c = $('adCtaBtn');
            c.textContent = 'فتح الإعلان في نافذة جديدة';
            c.href = DIRECT_LINK_URL;
            c.target = '_blank';
            c.rel = 'noopener noreferrer';
            c.style.display = 'inline-flex';
            $('adTimerNum').textContent = 'افتح الإعلان';
            const dlBtn = $('adDirectLinkBtn');
            if (dlBtn) dlBtn.addEventListener('click', startCountdown, { once: true });
            c.addEventListener('click', startCountdown, { once: true });
          };
          window.ekgApi('/api/ads/active?placement=' + (kind === 'rewarded' ? 'rewarded' : 'interstitial')).then((r) => {
            const ad = r && r.ad;
            if (!ad) { renderDirectLinkFallback(); return; }
            fetch('/api/ads/' + encodeURIComponent(ad.id) + '/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'impression' }) }).catch(() => {});
            $('adTitleText').textContent = ad.title || 'إعلان';
            if (ad.description) $('adSubText').textContent = ad.description;
            if (ad.ad_type === 'adsense' && ad.html_code) { $('adOvHtml').style.display = 'block'; $('adOvHtml').innerHTML = ad.html_code; }
            else {
              if (ad.image_url) { $('adOvImg').src = ad.image_url; $('adOvImg').style.display = 'block'; }
              const href = window.ekgSafeHref(ad.cta_url);
              if (href !== '#') { const c = $('adCtaBtn'); c.textContent = ad.cta_text || 'زيارة'; c.href = href; c.style.display = 'inline-flex'; }
            }
            startCountdown();
          }).catch(renderDirectLinkFallback);
          $('adSkipBtn').disabled = true; $('adTimerNum').textContent = '...'; ov.style.display = 'flex';
          $('adSkipBtn').onclick = () => { if (iv) clearInterval(iv); ov.style.display = 'none'; resolve({ shown: true, rewarded: kind === 'rewarded' }); };
        });
      }

      window.addEventListener('message', async (e) => {
        if (e.origin !== PLAY_ORIGIN && e.origin !== location.origin) return;
        const msg = e.data; if (!msg || typeof msg !== 'object') return;
        if (!['PlaySDK/3.1', 'PlaySDK/3.0', 'PlaySDK/2.0', 'PlaySDK/1.0'].includes(msg.sdk)) return;
        const { reqId, module, action, payload } = msg;
        const srcWin = e.source, replyOrigin = e.origin || PLAY_ORIGIN;
        try {
          if (module === 'game' && action === 'init') return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { ok: true, muteAudio: muted, environment: 'production', gameId: gid, sessionId });
          if (module === 'game') return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { ok: true });
          if (module === 'ad' && action === 'requestBreak') {
            const adType = payload && payload.type === 'rewarded' ? 'rewarded' : 'midgame';
            if (adType !== 'rewarded') {
              const dec = await window.ekgApi('/api/ad/decision', { method: 'POST', body: { sessionId, type: adType } }).catch(() => ({ show: false }));
              if (!dec.show) return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { shown: false, rewarded: false });
            }
            return replySdk(srcWin, replyOrigin, msg.sdk, reqId, await showAdBreak(adType));
          }
          if (module === 'telemetry' && action === 'error') {
            await fetch('/api/games/' + encodeURIComponent(gid) + '/error', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: payload.message || 'Error', source: payload.source || '', line: payload.line || 0 }) }).catch(() => {});
            return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { ok: true });
          }
          if (module === 'score' && action === 'submit') {
            const d = await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/score', { method: 'POST', body: { score: Number(payload.score), sessionId: payload.sessionId || sessionId } });
            if (d.best) { window.ekgToast('رقم قياسي جديد: ' + d.score); $('chScore').value = d.score; loadLeaderboard(); }
            return replySdk(srcWin, replyOrigin, msg.sdk, reqId, d);
          }
          if (module === 'score' && action === 'leaderboard') return replySdk(srcWin, replyOrigin, msg.sdk, reqId, await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/leaderboard'));
          if (module === 'achievements' && action === 'list') return replySdk(srcWin, replyOrigin, msg.sdk, reqId, await window.ekgApi('/api/account/stats').catch(() => ({ achievements: [] })));
          if (module === 'achievements' && action === 'listGame') return replySdk(srcWin, replyOrigin, msg.sdk, reqId, await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/achievements').catch(() => ({ achievements: [] })));
          if (module === 'achievements' && action === 'unlock') {
            const d = await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/achievements/unlock', { method: 'POST', body: { code: payload && payload.code } });
            if (d && d.unlocked && d.achievement) { window.ekgToast('🏅 إنجاز: ' + d.achievement.title_ar); loadGameAchievements(); }
            return replySdk(srcWin, replyOrigin, msg.sdk, reqId, d);
          }
          if (module === 'challenge' && action === 'open') { if (payload && payload.score) $('chScore').value = Number(payload.score); $('challengeOpenBtn').click(); return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { ok: true }); }
          if (module === 'cloud') {
            const slot = String((payload && payload.slot) || 'default').slice(0, 32);
            const lsKey = 'ekg_cloud_' + ((window.ekgUser && window.ekgUser.id) || 'guest') + '_' + gid + '_' + slot;
            if (window.ekgUser) {
              if (action === 'get') { const r = await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/save?slot=' + encodeURIComponent(slot)).catch(() => null); if (r && r.data !== null && r.data !== undefined) return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { data: r.data }); }
              if (action === 'set') { await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/save', { method: 'PUT', body: { slot, data: payload.data } }).catch(() => {}); localStorage.setItem(lsKey, JSON.stringify(payload.data)); return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { ok: true }); }
              if (action === 'remove') { await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/save?slot=' + encodeURIComponent(slot), { method: 'DELETE' }).catch(() => {}); localStorage.removeItem(lsKey); return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { ok: true }); }
            }
            if (action === 'get') { const raw = localStorage.getItem(lsKey); return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { data: raw ? JSON.parse(raw) : null }); }
            if (action === 'set') { localStorage.setItem(lsKey, JSON.stringify(payload.data)); return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { ok: true }); }
            if (action === 'remove') { localStorage.removeItem(lsKey); return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { ok: true }); }
          }
          if (module === 'user' && action === 'getInfo') { const u = window.ekgUser; return replySdk(srcWin, replyOrigin, msg.sdk, reqId, u ? { id: u.id, displayName: u.displayName || u.display_name, xp: u.xp } : null); }
          if (module === 'user' && action === 'getStats') { const st = await window.ekgApi('/api/account/stats').catch(() => null); return replySdk(srcWin, replyOrigin, msg.sdk, reqId, st); }
          if (module === 'rewards' && action === 'balance') { const w = await window.ekgApi('/api/wallet').catch(() => ({ coinsBalance: 0 })); return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { coins: Number(w.coinsBalance || 0) }); }
          if (module === 'rewards' && action === 'openStore') { window.open('/account', '_blank', 'noopener'); return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { ok: true }); }
          if (module === 'rewards' && action === 'redeemPromo') { const r = await window.ekgApi('/api/promos/redeem', { method: 'POST', body: { code: payload.code } }); return replySdk(srcWin, replyOrigin, msg.sdk, reqId, r); }
          if (module === 'rewards' && action === 'watchAd') {
            if (typeof window.ekgShowTgRewardedAd === 'function' && typeof window.show_11175039 === 'function') {
              let out = { ok: false };
              await window.ekgShowTgRewardedAd(async () => { out = await window.ekgApi('/api/account/ad-reward', { method: 'POST' }).catch(() => ({ ok: false })); });
              return replySdk(srcWin, replyOrigin, msg.sdk, reqId, out);
            }
            const adRes = await showAdBreak('rewarded');
            if (adRes && adRes.rewarded) {
              const r = await window.ekgApi('/api/account/ad-reward', { method: 'POST' }).catch(() => ({ ok: false }));
              return replySdk(srcWin, replyOrigin, msg.sdk, reqId, Object.assign(adRes, r));
            }
            return replySdk(srcWin, replyOrigin, msg.sdk, reqId, adRes || { ok: false });
          }
          if (module === 'ui' && action === 'toast') { window.ekgToast(payload.message || ''); return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { ok: true }); }
          if (module === 'ui' && action === 'fullscreen') { toggleFs(); return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { ok: true }); }
          return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { ok: true });
        } catch (err) { return replySdk(srcWin, replyOrigin, msg.sdk, reqId, null, { code: 'host_error', message: err.message }); }
      });

      let lastGameOverAdAt = 0;
      window.ekgOfferGameOverAd = function (lastScore) {
        const now = Date.now();
        if (now - lastGameOverAdAt < 90000) return; // 90s cooldown so players are never spammed
        if (document.getElementById('ekgGoAdModal')) return;
        lastGameOverAdAt = now;
        const m = document.createElement('div');
        m.id = 'ekgGoAdModal';
        m.className = 'modal-bg open';
        m.innerHTML =
          '<div class="modal-box" style="text-align:center;">' +
            '<span class="badge badge-gold" style="margin-bottom:8px;">انتهت الجولة</span>' +
            '<h3 style="font-size:18px;font-weight:900;margin-bottom:4px;">حصلت على ' + Number(lastScore || 0) + ' نقطة!</h3>' +
            '<p style="font-size:13px;color:var(--muted);margin-bottom:14px;">شاهد إعلاناً قصيراً اختيارياً واربح <strong>+5 كوينز</strong> في محفظتك.</p>' +
            '<div id="ekgGoAdSlot" style="display:none;margin:10px auto;border-radius:12px;overflow:hidden;background:var(--surface-2);padding:8px;"></div>' +
            '<div id="ekgGoAdCnt" style="display:none;font-size:26px;font-weight:900;color:var(--accent);margin:6px 0;">15</div>' +
            '<div class="row" style="justify-content:center;gap:8px;">' +
              '<button type="button" class="btn btn-primary btn-sm" id="ekgGoWatchBtn" style="flex:1;">شاهد واربح +5</button>' +
              '<button type="button" class="btn btn-soft btn-sm" id="ekgGoSkipBtn">تخطي</button>' +
            '</div>' +
          '</div>';
        document.body.appendChild(m);
        const watchBtn = m.querySelector('#ekgGoWatchBtn');
        const skipBtn = m.querySelector('#ekgGoSkipBtn');
        skipBtn.addEventListener('click', () => m.remove());
        watchBtn.addEventListener('click', async () => {
          watchBtn.disabled = true;
          if (typeof window.ekgShowTgRewardedAd === 'function' && typeof window.show_11175039 === 'function') {
            await window.ekgShowTgRewardedAd(async () => {
              try {
                const r = await window.ekgApi('/api/account/ad-reward', { method: 'POST' });
                window.ekgToast(r.message || '🎉 تم إضافة +5 كوينز!');
              } catch (e) { window.ekgToast(e.message || 'سجّل الدخول لحفظ الكوينز'); }
            });
            m.remove();
            return;
          }
          const slot = m.querySelector('#ekgGoAdSlot');
          const cnt = m.querySelector('#ekgGoAdCnt');
          slot.style.display = 'block';
          slot.innerHTML = '<iframe data-aa="2467328" src="https://acceptable.a-ads.com/2467328/?size=Adaptive" title="A-ADS" style="border:0;padding:0;width:100%;min-height:90px;height:auto;overflow:hidden;display:block;margin:auto;"></iframe>';
          cnt.style.display = 'block';
          let left = 15;
          watchBtn.textContent = 'انتظر (' + left + ')';
          const timer = setInterval(() => {
            left--;
            cnt.textContent = left > 0 ? String(left) : '✓';
            if (left <= 0) {
              clearInterval(timer);
              watchBtn.disabled = false;
              watchBtn.textContent = 'استلام +5 كوينز';
              watchBtn.onclick = async () => {
                watchBtn.disabled = true;
                try {
                  const r = await window.ekgApi('/api/account/ad-reward', { method: 'POST' });
                  window.ekgToast(r.message || '🎉 تم إضافة +5 كوينز!');
                } catch (e) { window.ekgToast(e.message || 'سجّل الدخول لحفظ الكوينز'); }
                m.remove();
              };
            } else {
              watchBtn.textContent = 'انتظر (' + left + ')';
            }
          }, 1000);
        });
      };

      function toggleMute() { muted = !muted; $('muteBtn').textContent = muted ? 'صوت' : 'كتم'; try { frameEl.contentWindow.postMessage({ type: 'elkafi:mute', muted }, PLAY_ORIGIN); } catch {} }
      function toggleTheater() { $('frameWrap').classList.toggle('theater'); }
      function toggleFs() { const w = $('frameWrap'); if (!document.fullscreenElement && w.requestFullscreen) w.requestFullscreen().catch(() => {}); else if (document.exitFullscreen) document.exitFullscreen().catch(() => {}); }
      $('muteBtn').addEventListener('click', toggleMute);
      $('theaterBtn').addEventListener('click', toggleTheater);
      $('theaterExitBtn').addEventListener('click', () => $('frameWrap').classList.remove('theater'));
      $('fsBtn').addEventListener('click', toggleFs);
      $('reloadBtn').addEventListener('click', () => { if (iframeUrl) frameEl.src = iframeUrl; });

      const PAD_KEYS = { arrows: { up: ['ArrowUp','ArrowUp'], down: ['ArrowDown','ArrowDown'], left: ['ArrowLeft','ArrowLeft'], right: ['ArrowRight','ArrowRight'] }, wasd: { up: ['w','KeyW'], down: ['s','KeyS'], left: ['a','KeyA'], right: ['d','KeyD'] } };
      function sendPadKey(ev, key, code) { try { if (ev === 'keydown' && navigator.vibrate) navigator.vibrate(12); frameEl.contentWindow.postMessage({ type: 'elkafi:key', event: ev, key, code }, PLAY_ORIGIN); } catch {} }
      $('dpadBtn').addEventListener('click', () => {
        const on = $('gamepadLayer').classList.toggle('show');
        $('padModeBtn').style.display = on ? 'inline-flex' : 'none';
        $('focusPadBtn').style.display = on ? 'inline-flex' : 'none';
        if (!on) document.body.classList.remove('controls-only');
        try { frameEl.contentWindow.postMessage({ type: 'elkafi:hideNativeControls', hidden: on }, PLAY_ORIGIN); } catch {}
      });
      $('focusPadBtn').addEventListener('click', () => {
        $('gamepadLayer').classList.add('show');
        document.body.classList.toggle('controls-only');
      });
      $('theaterExitBtn').addEventListener('click', () => { document.body.classList.remove('controls-only'); });
      $('padModeBtn').addEventListener('click', () => { useWasd = !useWasd; $('padModeBtn').textContent = useWasd ? 'WASD' : 'أسهم'; });
      $('gamepadLayer').querySelectorAll('[data-pad]').forEach((b) => {
        const fire = (t) => { const p = (useWasd ? PAD_KEYS.wasd : PAD_KEYS.arrows)[b.dataset.pad]; if (p) sendPadKey(t, p[0], p[1]); };
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); fire('keydown'); });
        b.addEventListener('pointerup', (e) => { e.preventDefault(); fire('keyup'); });
        b.addEventListener('pointercancel', () => fire('keyup')); b.addEventListener('pointerleave', () => fire('keyup'));
      });
      $('gamepadLayer').querySelectorAll('[data-key]').forEach((b) => {
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); sendPadKey('keydown', b.dataset.key, b.dataset.code); });
        b.addEventListener('pointerup', (e) => { e.preventDefault(); sendPadKey('keyup', b.dataset.key, b.dataset.code); });
        b.addEventListener('pointercancel', () => sendPadKey('keyup', b.dataset.key, b.dataset.code)); b.addEventListener('pointerleave', () => sendPadKey('keyup', b.dataset.key, b.dataset.code));
      });

      $('offlineBtn').addEventListener('click', async () => {
        if (!('caches' in window)) return;
        try { const c = await caches.open('ekg-offline-v2'); await c.add(location.pathname + location.search); window.ekgToast('تم الحفظ أوفلاين'); } catch { window.ekgToast('تعذر الحفظ'); }
      });

      $('favPlayBtn').addEventListener('click', async () => {
        try { const r = await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/favorite', { method: 'POST' }); $('favPlayBtn').textContent = r.favorited ? '♥ في المفضلة' : '♡ مفضلة'; }
        catch (err) { window.ekgToast(err.message); }
      });
      $('shareBtn').addEventListener('click', async () => {
        const url = location.origin + '/play?game=' + encodeURIComponent(gid);
        if (navigator.share) navigator.share({ title: gameTitle, url }).catch(() => {});
        else if (navigator.clipboard) { await navigator.clipboard.writeText(url).catch(() => {}); window.ekgToast('تم نسخ الرابط'); }
      });

      $('embedCopyBtn').addEventListener('click', async () => {
        const slug = (gameInfo && gameInfo.slug) || gid;
        const code = '<iframe src="' + location.origin + '/embed/' + encodeURIComponent(slug) + '" width="100%" height="540" style="border:0;border-radius:14px;" allow="fullscreen; gamepad; autoplay"></iframe>';
        if (navigator.clipboard) await navigator.clipboard.writeText(code).catch(() => {});
        window.ekgToast('تم نسخ كود التضمين للمواقع');
      });

      async function loadTournaments() {
        try {
          const d = await window.ekgApi('/api/tournaments?gameId=' + encodeURIComponent(gid));
          const list = d.tournaments || [];
          const w = $('gameTrnWrap');
          if (!list.length) { w.style.display = 'none'; return; }
          const t = list[0];
          w.style.display = 'block';
          w.innerHTML = '<div class="card" style="border-color:var(--border-strong);background:var(--accent-soft);">' +
            '<div class="row" style="justify-content:space-between;">' +
            '<div><strong style="font-size:14px;">🏆 ' + window.ekgEsc(t.title_ar) + '</strong>' +
            '<div style="font-size:12px;color:var(--muted);">' + (t.players_count || 0) + ' مشارك • جائزة: ' + (t.prize_text ? window.ekgEsc(t.prize_text) : ('+' + t.xp_reward + ' XP')) + '</div></div>' +
            (t.joined ? '<span class="badge badge-ok">مشارك ✓</span>' : '<button class="btn btn-primary btn-xs" type="button" id="trnJoinBtn">انضمام للبطولة</button>') +
            '</div></div>';
          const jb = document.getElementById('trnJoinBtn');
          if (jb) jb.onclick = async () => {
            try { await window.ekgApi('/api/tournaments/' + encodeURIComponent(t.id) + '/join', { method: 'POST' }); window.ekgToast('تم انضمامك للبطولة!'); loadTournaments(); }
            catch (err) { window.ekgToast(err.message); }
          };
        } catch {}
      }

      async function loadGameAchievements() {
        try {
          const d = await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/achievements');
          const list = d.achievements || [];
          const w = $('gameAchWrap');
          if (!list.length) { w.style.display = 'none'; return; }
          w.style.display = 'block';
          w.innerHTML = '<div class="card"><strong style="font-size:14px;display:block;margin-bottom:8px;">🏅 إنجازات هذه اللعبة</strong>' +
            '<div style="display:flex;flex-wrap:wrap;gap:7px;">' + list.map((a) =>
              '<span class="badge ' + (a.unlocked ? 'badge-gold' : '') + '" style="opacity:' + (a.unlocked ? '1' : '.6') + ';" title="' + window.ekgEsc(a.description_ar || '') + '">' + a.icon + ' ' + window.ekgEsc(a.title_ar) + '</span>'
            ).join('') + '</div></div>';
        } catch {}
      }

      let lbPeriod = 'all', sessionStartedAt = 0;
      function sendSessionBeat() {
        if (!sessionId || !gid || !sessionStartedAt) return;
        const dur = Math.max(1, Math.round((Date.now() - sessionStartedAt) / 1000));
        const url = '/api/games/' + encodeURIComponent(gid) + '/session/' + encodeURIComponent(sessionId) + '/heartbeat';
        const body = JSON.stringify({ durationSec: dur });
        try {
          if (navigator.sendBeacon) navigator.sendBeacon(url, new Blob([body], { type: 'application/json' }));
          else fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
        } catch {}
      }
      window.addEventListener('pagehide', sendSessionBeat);
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') sendSessionBeat(); });
      setInterval(() => { if (document.visibilityState === 'visible') sendSessionBeat(); }, 45000);

      async function loadLeaderboard() {
        try {
          const d = await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/leaderboard?period=' + lbPeriod);
          const list = d.scores || [], me = window.ekgUser;
          if (d.myEntry) { $('myRankBanner').style.display = 'block'; $('myRankBanner').textContent = (lbPeriod === 'week' ? 'ترتيبك هذا الأسبوع: #' : 'ترتيبك: #') + d.myEntry.rank + ' • ' + Number(d.myEntry.score).toLocaleString(); }
          else { $('myRankBanner').style.display = 'none'; }
          if (!list.length) { $('lbList').innerHTML = '<div class="empty">' + (lbPeriod === 'week' ? 'لا توجد نتائج هذا الأسبوع بعد' : 'كن أول من يسجل نتيجة!') + '</div>'; return; }
          const m = ['🥇', '🥈', '🥉'];
          $('lbList').innerHTML = list.map((r, i) => {
            const frameCls = r.frame ? ' ' + window.ekgEsc(r.frame) : '';
            const nameCls = r.name_style ? ' ' + window.ekgEsc(r.name_style) : '';
            const decoTitle = r.deco_title ? ' <span class="badge badge-gold" style="font-size:10px;">' + window.ekgEsc(r.deco_title) + '</span>' : '';
            return '<div class="lb-row ' + (me && r.user_id === me.id ? 'me' : '') + frameCls + '"><div class="row"><strong>' + (m[i] || (i + 1)) + '</strong><a href="/u/' + encodeURIComponent(r.user_id) + '" class="' + nameCls.trim() + '" style="color:inherit;text-decoration:none;font-weight:800;">' + window.ekgEsc(r.display_name || 'لاعب') + '</a>' + decoTitle + '</div><strong style="color:var(--accent);">' + Number(r.score || 0).toLocaleString() + '</strong></div>';
          }).join('');
        } catch {}
      }
      $('lbPeriodAll').addEventListener('click', () => {
        lbPeriod = 'all';
        $('lbPeriodAll').className = 'btn btn-primary btn-xs';
        $('lbPeriodWeek').className = 'btn btn-soft btn-xs';
        loadLeaderboard();
      });
      $('lbPeriodWeek').addEventListener('click', () => {
        lbPeriod = 'week';
        $('lbPeriodWeek').className = 'btn btn-primary btn-xs';
        $('lbPeriodAll').className = 'btn btn-soft btn-xs';
        loadLeaderboard();
      });

      async function loadRatings() {
        try {
          const d = await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/ratings');
          const list = d.ratings || [], me = window.ekgUser;
          const canReply = me && (me.isAdmin || (gameInfo && me.role === 'dev'));
          if (!list.length) { $('ratingsList').innerHTML = '<div class="empty">لا توجد تقييمات بعد</div>'; return; }
          $('ratingsList').innerHTML = list.map((r) => {
            const canDel = me && (me.id === r.user_id || me.isAdmin);
            return '<div style="background:var(--surface-2);border-radius:11px;padding:10px 12px;">' +
              '<div class="row" style="justify-content:space-between;"><a href="/u/' + encodeURIComponent(r.user_id) + '" style="color:inherit;text-decoration:none;font-weight:800;font-size:13px;">' + window.ekgEsc(r.display_name || 'لاعب') + '</a><span style="color:var(--accent);font-size:12px;">' + '★'.repeat(r.stars || 5) + '</span></div>' +
              (r.comment ? '<div style="font-size:12.5px;color:var(--muted);margin-top:3px;">' + window.ekgEsc(r.comment) + '</div>' : '') +
              (r.reply_text ? '<div style="margin-top:7px;padding:7px 10px;border-radius:9px;background:var(--accent-soft);border-right:3px solid var(--accent);font-size:12px;"><strong style="color:var(--accent);">رد المطور:</strong> ' + window.ekgEsc(r.reply_text) + '</div>' : '') +
              ((canReply || canDel) ? '<div class="row" style="gap:6px;margin-top:6px;">' +
                (canReply ? '<button class="btn btn-soft btn-xs" type="button" data-reply-user="' + window.ekgEsc(r.user_id) + '">رد رسمي</button>' : '') +
                (canDel ? '<button class="btn btn-danger btn-xs" type="button" data-del-rate="' + window.ekgEsc(r.user_id) + '">حذف</button>' : '') +
                '</div>' : '') +
              '</div>';
          }).join('');
        } catch {}
      }
      $('ratingsList').addEventListener('click', async (e) => {
        const delBtn = e.target.closest('[data-del-rate]');
        if (delBtn) {
          if (!confirm('حذف هذا التقييم؟')) return;
          try {
            const target = delBtn.dataset.delRate;
            const me = window.ekgUser;
            const qs = (me && me.isAdmin && target !== me.id) ? ('?userId=' + encodeURIComponent(target)) : '';
            await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/ratings' + qs, { method: 'DELETE' });
            window.ekgToast('تم حذف التقييم'); loadRatings();
          } catch (err) { window.ekgToast(err.message); }
          return;
        }
        const b = e.target.closest('[data-reply-user]');
        if (!b) return;
        const txt = prompt('اكتب رد المطور الرسمي على هذا التقييم:', '');
        if (!txt) return;
        try {
          await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/ratings/' + encodeURIComponent(b.dataset.replyUser) + '/reply', { method: 'POST', body: { replyText: txt } });
          window.ekgToast('تم نشر الرد وإشعار اللاعب'); loadRatings();
        } catch (err) { window.ekgToast(err.message); }
      });
      $('rateForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try { await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/ratings', { method: 'POST', body: { stars: Number($('rateStars').value), comment: $('rateComment').value } }); $('rateComment').value = ''; window.ekgToast('تم إرسال تقييمك'); loadRatings(); }
        catch (err) { window.ekgToast(err.message); }
      });

      async function loadSimilar() {
        try {
          const d = await window.ekgApi('/api/games');
          const list = (d.games || []).filter((g) => g.id !== gid).slice(0, 6);
          if (!list.length) return;
          $('simWrap').style.display = 'block';
          $('similarGrid').innerHTML = list.map((g) => '<a class="sim-card" href="/play?game=' + encodeURIComponent(g.id) + '">' + (g.thumbnail_url ? '<img loading="lazy" src="' + window.ekgEsc(g.thumbnail_url) + '" alt="" />' : '<div class="sim-ph">🎮</div>') + '<div class="sim-t">' + window.ekgEsc(g.title_ar) + '</div></a>').join('');
        } catch {}
      }

      function drawScoreCard() {
        const cv = $('scoreCanvas'), ctx = cv.getContext('2d'), score = $('chScore').value || '0';
        const grad = ctx.createLinearGradient(0, 0, 1080, 1080); grad.addColorStop(0, '#090b10'); grad.addColorStop(1, '#182034');
        ctx.fillStyle = grad; ctx.fillRect(0, 0, 1080, 1080);
        ctx.strokeStyle = '#d4a853'; ctx.lineWidth = 14; ctx.strokeRect(48, 48, 984, 984);
        ctx.fillStyle = '#d4a853'; ctx.font = 'bold 46px Cairo, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('الكافي للألعاب', 540, 190);
        ctx.fillStyle = '#f4f6f9'; ctx.font = '900 66px Cairo, sans-serif'; ctx.fillText(gameTitle.slice(0, 22), 540, 340);
        ctx.fillStyle = '#f0cf82'; ctx.font = '900 170px Cairo, sans-serif'; ctx.fillText(String(score), 540, 650);
        ctx.fillStyle = '#8f9bb0'; ctx.font = '700 34px Cairo, sans-serif'; ctx.fillText('games.elkafi.app', 540, 920);
      }
      function challengeUrl() { const me = (window.ekgUser && (window.ekgUser.displayName || window.ekgUser.display_name)) || 'لاعب'; return location.origin + '/play?game=' + encodeURIComponent(gid) + '&challenge=' + encodeURIComponent($('chScore').value || '0') + '&from=' + encodeURIComponent(me); }
      function syncWa() { $('chWaBtn').href = 'https://wa.me/?text=' + encodeURIComponent('تحدّاك في ' + gameTitle + '! ' + challengeUrl()); }
      $('challengeOpenBtn').addEventListener('click', () => { $('challengeModal').classList.add('open'); drawScoreCard(); syncWa(); });
      $('challengeCloseBtn').addEventListener('click', () => $('challengeModal').classList.remove('open'));
      $('chScore').addEventListener('input', () => { drawScoreCard(); syncWa(); });
      $('chCopyLinkBtn').addEventListener('click', async () => { if (navigator.clipboard) await navigator.clipboard.writeText(challengeUrl()).catch(() => {}); window.ekgToast('تم النسخ'); });
      $('chDownloadPngBtn').addEventListener('click', () => { drawScoreCard(); const a = document.createElement('a'); a.download = 'elkafi-' + gid + '.png'; a.href = $('scoreCanvas').toDataURL('image/png'); a.click(); });

      $('reportOpenBtn').addEventListener('click', () => $('reportModal').classList.add('open'));
      $('tipDevBtn').addEventListener('click', async () => {
        const raw = prompt('كم كوينز تريد إرسالها لدعم مطور «' + gameTitle + '»؟ (5 - 5000)', '10');
        if (!raw) return;
        const coins = Math.floor(Number(raw));
        if (!coins || coins < 5) { window.ekgToast('أدخل 5 كوينز على الأقل'); return; }
        try {
          const r = await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/tip', { method: 'POST', body: { coins } });
          window.ekgToast('💝 تم دعم المطور! وصلته +' + r.devCoins + ' كوينز (رصيدك: ' + r.coinsBalance + ')');
        } catch (err) { window.ekgToast(err.message); }
      });
      $('reportCloseBtn').addEventListener('click', () => $('reportModal').classList.remove('open'));
      $('reportForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try { await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/report', { method: 'POST', body: { reason: $('repReason').value, details: $('repDetails').value } }); $('reportModal').classList.remove('open'); window.ekgToast('تم الإرسال'); }
        catch (err) { window.ekgToast(err.message); }
      });

      document.addEventListener('keydown', (e) => {
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target && e.target.tagName) || '')) return;
        const k = e.key.toLowerCase();
        if (k === 'f') toggleFs(); else if (k === 't') toggleTheater(); else if (k === 'm') toggleMute(); else if (k === 'r' && iframeUrl) frameEl.src = iframeUrl; else if (k === 'escape') $('frameWrap').classList.remove('theater');
      });

      await startGameSession();
    })();
  `;

  return renderLayout({
    title: ogMeta.title || 'تشغيل اللعبة',
    active: 'home',
    bodyHtml: body,
    pageScript: script,
    ogTitle: ogMeta.ogTitle || '',
    ogDescription: ogMeta.ogDescription || '',
    ogImage: ogMeta.ogImage || '',
    jsonLd: ogMeta.jsonLd || ''
  });
}
