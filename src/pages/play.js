// src/pages/play.js — El-Kafi Games v6 Player (Safe Origin + Real Cloud Saves + Live Leaderboard + Virtual Gamepad A/B + Dynamic OG)
import { renderLayout } from '../layout.js';

export function renderPlayPage(ogMeta = {}, playOrigin = 'https://play.elkafi.app') {
  const safePlayOrigin = (() => {
    try { return new URL(playOrigin).origin; } catch { return 'https://play.elkafi.app'; }
  })();

  const body = `
    <style>
      .play-bar { display: flex; flex-direction: column; gap: 8px; margin-bottom: 10px; }
      .play-bar-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .play-tools { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 2px; scrollbar-width: none; -webkit-overflow-scrolling: touch; }
      .play-tools::-webkit-scrollbar { display: none; }
      .play-tools .btn { flex-shrink: 0; }
      .play-frame-wrap {
        position: relative; width: 100%; height: 62vh; min-height: 360px; max-height: 760px;
        background: #0a0e17; border: 1px solid var(--border); border-radius: 22px; overflow: hidden;
      }
      .play-frame-wrap.portrait-mode { max-width: 460px; margin: 0 auto; height: 70vh; }
      .play-loader {
        position: absolute; inset: 0; z-index: 8; display: flex; flex-direction: column;
        align-items: center; justify-content: center; gap: 12px; padding: 20px; text-align: center;
        background: #0a0e17; color: #f4f6f9;
      }
      .play-loader.hide { display: none; }
      .play-spin { width: 36px; height: 36px; border-radius: 50%; border: 3px solid rgba(212,168,83,.22); border-top-color: #d4a853; animation: ekspin .8s linear infinite; }
      @keyframes ekspin { to { transform: rotate(360deg); } }
      @media (max-width: 819px) { .chat-fab { display: none !important; } }
      .play-frame-wrap.theater { position: fixed; inset: 0; z-index: 80; height: 100vh; max-height: none; max-width: none; border-radius: 0; border: 0; }
      .play-frame { width: 100%; height: 100%; border: 0; display: block; background: #000; }
      .theater-exit { display: none; position: fixed; top: 12px; left: 12px; z-index: 85; }
      .play-frame-wrap.theater + .theater-exit { display: inline-flex; }

      .challenge-bar {
        display: none; margin-bottom: 12px; padding: 11px 15px; border-radius: 16px;
        background: var(--accent-soft); border: 1px solid var(--border-strong);
        align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
      }
      .challenge-bar.show { display: flex; }

      /* Enhanced Multi-Touch Virtual Gamepad (D-Pad + A/B Actions) */
      .gamepad-layer { display: none; position: absolute; inset: auto 0 14px 0; z-index: 14; pointer-events: none; padding: 0 14px; justify-content: space-between; align-items: flex-end; }
      .gamepad-layer.show { display: flex; }
      .dpad { position: relative; width: 132px; height: 132px; pointer-events: auto; opacity: .82; user-select: none; touch-action: none; }
      .dpad button {
        position: absolute; width: 42px; height: 42px; border-radius: 12px;
        background: rgba(16,20,31,.86); border: 1px solid rgba(212,168,83,.48);
        color: #fff; font-weight: 900; font-size: 16px; cursor: pointer;
      }
      .dpad button:active { background: rgba(212,168,83,.9); color: #161106; }
      .dp-up { top: 0; left: 45px; }
      .dp-down { bottom: 0; left: 45px; }
      .dp-left { top: 45px; left: 0; }
      .dp-right { top: 45px; right: 0; }
      .action-pad { display: flex; flex-direction: column; gap: 10px; pointer-events: auto; opacity: .85; user-select: none; touch-action: none; }
      .act-btn {
        width: 54px; height: 54px; border-radius: 50%; border: 2px solid rgba(212,168,83,.65);
        background: rgba(16,20,31,.86); color: #f4d382; font-weight: 900; font-size: 16px; cursor: pointer;
      }
      .act-btn.sec { width: 46px; height: 46px; border-color: rgba(56,189,248,.65); color: #38bdf8; font-size: 14px; align-self: flex-end; }
      .act-btn:active { background: #d4a853; color: #161106; transform: scale(.94); }

      .lb-row { display: flex; align-items: center; justify-content: space-between; padding: 9px 12px; border-radius: 12px; background: var(--surface-2); border: 1px solid var(--border); gap: 8px; }
      .lb-row.me { border-color: var(--border-strong); background: var(--accent-soft); }
      .sim-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(165px, 1fr)); gap: 10px; }
      .sim-card { background: var(--surface-2); border: 1px solid var(--border); border-radius: 14px; overflow: hidden; text-decoration: none; color: inherit; transition: border-color .2s; }
      .sim-card:hover { border-color: var(--border-strong); }
      .sim-card img, .sim-ph { width: 100%; aspect-ratio: 16/10; object-fit: cover; display: flex; align-items: center; justify-content: center; background: var(--surface-3); font-size: 26px; }
      .sim-card .sim-t { padding: 8px 10px; font-weight: 800; font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    </style>

    <div class="challenge-bar" id="challengeBar">
      <strong id="challengeText" style="font-size:13.5px;color:var(--accent);"></strong>
      <button class="btn btn-soft btn-xs" type="button" id="hideChallengeBtn">إخفاء</button>
    </div>

    <div class="play-bar">
      <div class="play-bar-top">
        <div class="row" style="min-width:0;flex:1;flex-wrap:nowrap;">
          <a class="btn btn-soft btn-sm" href="/home">رجوع</a>
          <h1 id="gameTitle" style="font-size:16.5px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${ogMeta.title ? ogMeta.title.replace(/[&<>"']/g, '') : 'جاري التحميل...'}</h1>
        </div>
        <div class="row" style="gap:6px;flex-wrap:nowrap;">
          <span class="badge badge-ok" id="cloudBadge" style="display:none;">☁️ مزامنة</span>
          <button class="btn btn-primary btn-sm" type="button" id="fsBtn" title="F">ملء الشاشة</button>
        </div>
      </div>
      <div class="play-tools">
        <button class="btn btn-soft btn-sm" type="button" id="muteBtn" title="M">كتم الصوت</button>
        <button class="btn btn-soft btn-sm" type="button" id="dpadBtn">أزرار لمس</button>
        <button class="btn btn-soft btn-sm" type="button" id="padModeBtn" style="display:none;">وضع: أسهم</button>
        <button class="btn btn-soft btn-sm" type="button" id="orientBtn">تدوير</button>
        <button class="btn btn-soft btn-sm" type="button" id="offlineBtn">حفظ أوفلاين</button>
        <button class="btn btn-soft btn-sm" type="button" id="reloadBtn" title="R">إعادة</button>
        <button class="btn btn-soft btn-sm" type="button" id="theaterBtn" title="T">سينما</button>
      </div>
    </div>

    <div class="play-frame-wrap" id="frameWrap">
      <div class="play-loader" id="playLoader">
        <div class="play-spin" id="playSpin"></div>
        <div id="playLoadText" style="font-size:13.5px;font-weight:800;">جاري تجهيز اللعبة...</div>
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

      <div id="adOverlay" style="display:none;position:absolute;inset:0;z-index:20;background:rgba(6,8,13,.95);color:#f4f6f9;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;padding:20px;">
        <span class="badge badge-gold" id="adKindBadge">فاصل إعلاني</span>
        <img id="adOvImg" alt="" style="display:none;max-width:320px;max-height:170px;border-radius:14px;object-fit:cover;border:1px solid rgba(255,255,255,.15);" />
        <strong id="adTitleText" style="font-size:18px;">إعلان الكافي للألعاب</strong>
        <p id="adSubText" style="font-size:13px;color:#98a2b3;max-width:360px;">سيعود اللعب بعد انتهاء العد التنازلي...</p>
        <div id="adOvHtml" style="display:none;max-width:340px;"></div>
        <a class="btn btn-soft btn-sm" id="adCtaBtn" target="_blank" rel="noopener" style="display:none;"></a>
        <div id="adTimerNum" style="font-size:44px;font-weight:900;color:#d4a853;">3</div>
        <button class="btn btn-primary btn-sm" type="button" id="adSkipBtn" disabled>متابعة اللعب</button>
      </div>
    </div>
    <button class="btn btn-primary btn-sm theater-exit" type="button" id="theaterExitBtn">خروج من السينما (Esc)</button>

    <!-- Game Details & Actions Card -->
    <div class="card" style="margin-top:14px;">
      <div class="row" style="justify-content:space-between;align-items:flex-start;margin-bottom:10px;">
        <div style="flex:1;min-width:220px;">
          <div class="row" id="gameMetaBadges" style="gap:6px;margin-bottom:6px;"></div>
          <p id="gameDescText" style="font-size:13px;color:var(--muted);line-height:1.7;"></p>
        </div>
      </div>
      <div class="row" style="justify-content:space-between;">
        <div class="row">
          <button class="btn btn-primary btn-sm" type="button" id="challengeOpenBtn">🏆 تحدَّ صديقاً</button>
          <button class="btn btn-soft btn-sm" type="button" id="shareBtn">مشاركة</button>
          <button class="btn btn-soft btn-sm" type="button" id="favPlayBtn">♡ المفضلة</button>
        </div>
        <button class="btn btn-danger btn-sm" type="button" id="reportOpenBtn">إبلاغ</button>
      </div>
      <div style="font-size:11.5px;color:var(--muted);margin-top:10px;">
        اختصارات: <code>F</code> ملء الشاشة • <code>T</code> سينما • <code>M</code> كتم الصوت • <code>R</code> إعادة
      </div>
    </div>

    <div id="playBannerSlot" style="display:none;margin-top:14px;"></div>

    <!-- Leaderboard + Ratings + Similar -->
    <div class="tabs" id="playTabs" style="margin-top:16px;">
      <button class="tab-btn active" type="button" data-tab="lb">🏆 لوحة الصدارة</button>
      <button class="tab-btn" type="button" data-tab="rate">⭐ التقييمات (<span id="rateCountLbl">0</span>)</button>
      <button class="tab-btn" type="button" data-tab="sim">🎮 ألعاب مشابهة</button>
    </div>

    <section class="tab-panel active" id="tab-lb">
      <div class="card">
        <div class="row" style="justify-content:space-between;margin-bottom:10px;">
          <strong style="font-size:15px;">أفضل اللاعبين في هذه اللعبة</strong>
          <button class="btn btn-soft btn-xs" type="button" id="lbRefreshBtn">تحديث</button>
        </div>
        <div id="myRankBanner" style="display:none;margin-bottom:10px;padding:9px 12px;border-radius:12px;background:var(--accent-soft);border:1px solid var(--border-strong);font-size:13px;font-weight:800;"></div>
        <div id="lbList" style="display:flex;flex-direction:column;gap:7px;"><div class="empty">جاري تحميل الترتيب...</div></div>
      </div>
    </section>

    <section class="tab-panel" id="tab-rate">
      <div class="card">
        <form id="rateForm" style="margin-bottom:12px;">
          <div class="row" style="margin-bottom:8px;">
            <select class="select" id="rateStars" style="width:auto;">
              <option value="5">★★★★★ (5)</option>
              <option value="4">★★★★ (4)</option>
              <option value="3">★★★ (3)</option>
              <option value="2">★★ (2)</option>
              <option value="1">★ (1)</option>
            </select>
            <input class="input" id="rateComment" maxlength="300" placeholder="اكتب رأيك لمساعدة اللاعبين..." style="flex:1;min-width:140px;" />
            <button class="btn btn-primary btn-sm" type="submit">إرسال</button>
          </div>
        </form>
        <div id="ratingsList" style="display:flex;flex-direction:column;gap:8px;"><div class="empty">لا توجد تقييمات بعد</div></div>
      </div>
    </section>

    <section class="tab-panel" id="tab-sim">
      <div class="card">
        <div class="sim-grid" id="similarGrid"><div class="empty">جاري التحميل...</div></div>
      </div>
    </section>

    <!-- Challenge Modal -->
    <div class="modal-bg" id="challengeModal">
      <div class="modal-box">
        <div class="row" style="justify-content:space-between;margin-bottom:10px;">
          <strong>تحدَّ صديقاً واصنع بطاقة نتيجتك</strong>
          <button class="btn btn-soft btn-xs" type="button" id="challengeCloseBtn">إغلاق</button>
        </div>
        <div class="field"><label>أعلى نتيجة حققتها</label><input class="input" id="chScore" type="number" min="1" value="1000" /></div>
        <canvas id="scoreCanvas" width="1080" height="1080" style="width:100%;max-width:250px;border-radius:16px;display:block;margin:10px auto;border:1px solid var(--border);"></canvas>
        <div class="row" style="justify-content:center;margin-top:10px;">
          <button class="btn btn-primary btn-sm" type="button" id="chCopyLinkBtn">نسخ رابط التحدي</button>
          <button class="btn btn-soft btn-sm" type="button" id="chDownloadPngBtn">تحميل PNG</button>
          <a class="btn btn-soft btn-sm" id="chWaBtn" target="_blank" rel="noopener">واتساب</a>
        </div>
      </div>
    </div>

    <!-- Report Modal -->
    <div class="modal-bg" id="reportModal">
      <div class="modal-box">
        <div class="row" style="justify-content:space-between;margin-bottom:10px;">
          <strong>الإبلاغ عن مشكلة في اللعبة</strong>
          <button class="btn btn-soft btn-xs" type="button" id="reportCloseBtn">إغلاق</button>
        </div>
        <form id="reportForm">
          <div class="field">
            <label>نوع المشكلة</label>
            <select class="select" id="repReason">
              <option value="black_screen">شاشة سوداء / لا تعمل</option>
              <option value="broken_controls">التحكم لا يعمل على الهاتف</option>
              <option value="freeze">تجمّد أو بطء شديد</option>
              <option value="inappropriate">محتوى غير مناسب</option>
              <option value="other">مشكلة أخرى</option>
            </select>
          </div>
          <div class="field"><label>تفاصيل إضافية (اختياري)</label><textarea class="textarea" id="repDetails" placeholder="صف ما حدث باختصار..."></textarea></div>
          <button class="btn btn-danger" type="submit" style="width:100%;">إرسال البلاغ للإدارة</button>
        </form>
      </div>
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

      let gid = rawGid;
      let gameInfo = null;
      let iframeUrl = '';
      let sessionId = '';
      let gameTitle = 'اللعبة';
      let muted = false;
      let useWasd = false;

      // Tabs
      $('playTabs').addEventListener('click', (e) => {
        const b = e.target.closest('[data-tab]');
        if (!b) return;
        document.querySelectorAll('#playTabs .tab-btn').forEach((x) => x.classList.toggle('active', x === b));
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === 'tab-' + b.dataset.tab));
      });

      // Score Challenge deep link
      const chVal = params.get('challenge');
      const chFrom = params.get('from');
      if (chVal) {
        $('challengeText').textContent = (chFrom ? chFrom + ' يتحدّاك' : 'تحدٍّ جديد') + ' لتحطيم نتيجة ' + chVal + ' نقطة!';
        $('challengeBar').classList.add('show');
      }
      $('hideChallengeBtn').addEventListener('click', () => $('challengeBar').classList.remove('show'));

      const frameEl = $('gameFrame');
      frameEl.addEventListener('load', () => {
        if (iframeUrl && frameEl.src && frameEl.src !== 'about:blank') $('playLoader').classList.add('hide');
      });

      function renderGameMeta(g) {
        if (!g) return;
        const badges = [];
        badges.push('<span class="badge badge-gold">' + (CAT_AR[g.category] || 'أركيد') + '</span>');
        badges.push('<span class="badge">' + (g.plays_count || 0) + ' جلسة</span>');
        if (g.avg_rating) badges.push('<span class="badge badge-gold">★ ' + Number(g.avg_rating).toFixed(1) + '</span>');
        if (g.bundle_size_kb) badges.push('<span class="badge">' + (g.bundle_size_kb >= 1024 ? (g.bundle_size_kb / 1024).toFixed(1) + ' MB' : g.bundle_size_kb + ' KB') + '</span>');
        if (g.version_tag) badges.push('<span class="badge badge-cyan">v' + window.ekgEsc(g.version_tag) + '</span>');
        if (g.developer_name) badges.push('<span class="badge">المطور: ' + window.ekgEsc(g.developer_name) + '</span>');
        $('gameMetaBadges').innerHTML = badges.join('');
        $('gameDescText').textContent = g.description_ar || 'العب مباشرة على المتصفح بسرعة فائقة واستمتع بتجربة اللعب!';
        $('favPlayBtn').textContent = g.is_fav ? '♥ في المفضلة' : '♡ المفضلة';
        if (g.orientation === 'portrait') $('frameWrap').classList.add('portrait-mode');
      }

      async function startGameSession() {
        $('playLoader').classList.remove('hide');
        $('playSpin').style.display = 'block';
        $('playRetryBtn').style.display = 'none';
        $('playLoadText').textContent = 'جاري تجهيز اللعبة...';
        try {
          const s = await window.ekgApi('/api/games/' + encodeURIComponent(rawGid) + '/session', { method: 'POST' });
          gid = s.gameId || rawGid;
          gameInfo = s.game || null;
          iframeUrl = s.iframeUrl;
          sessionId = s.sessionId || '';
          gameTitle = s.titleAr || 'اللعبة';
          $('gameTitle').textContent = gameTitle;
          document.title = gameTitle + ' — الكافي للألعاب';
          renderGameMeta(gameInfo);
          if (s.unlocked && s.unlocked.length) window.ekgToast('🏅 فتحت إنجازاً جديداً! تحقق من حسابك.');
          $('playLoadText').textContent = 'جاري تحميل ملفات اللعبة...';
          frameEl.src = iframeUrl;
          setTimeout(() => $('playLoader').classList.add('hide'), 9000);
          loadLeaderboard();
          loadRatings();
          loadSimilar();
        } catch (err) {
          $('gameTitle').textContent = err.message;
          $('playSpin').style.display = 'none';
          $('playLoadText').textContent = err.message || 'تعذر تشغيل اللعبة.';
          $('playRetryBtn').style.display = 'inline-flex';
        }
      }
      $('playRetryBtn').addEventListener('click', startGameSession);

      // Safe SDK Host Bridge (verifies message origin!)
      function replySdk(source, targetOrigin, sdkVer, reqId, result, error) {
        try { source.postMessage({ sdk: sdkVer, reqId, result, error }, targetOrigin || PLAY_ORIGIN); } catch {}
      }

      function showAdBreak(kind) {
        return new Promise((resolve) => {
          const ov = $('adOverlay');
          let secs = kind === 'rewarded' ? 5 : 3;
          $('adKindBadge').textContent = kind === 'rewarded' ? 'إعلان بمكافأة' : 'فاصل إعلاني';
          $('adSubText').textContent = kind === 'rewarded' ? 'أكمل المشاهدة للحصول على مكافأتك' : 'سيعود اللعب خلال ثوانٍ قليلة';
          $('adOvImg').style.display = 'none';
          $('adCtaBtn').style.display = 'none';
          $('adOvHtml').style.display = 'none';
          window.ekgApi('/api/ads/active?placement=' + (kind === 'rewarded' ? 'rewarded' : 'interstitial')).then((r) => {
            const ad = r && r.ad;
            if (!ad) return;
            fetch('/api/ads/' + encodeURIComponent(ad.id) + '/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'impression' }) }).catch(() => {});
            $('adTitleText').textContent = ad.title || 'إعلان';
            if (ad.description) $('adSubText').textContent = ad.description;
            if (ad.ad_type === 'adsense' && ad.html_code) {
              $('adOvHtml').style.display = 'block';
              $('adOvHtml').innerHTML = ad.html_code;
              if (r.adsenseClientId) ensureAdSense(r.adsenseClientId);
              try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch {}
            } else {
              if (ad.image_url) { $('adOvImg').src = ad.image_url; $('adOvImg').style.display = 'block'; }
              const href = window.ekgSafeHref(ad.cta_url);
              if (href !== '#') {
                const c = $('adCtaBtn');
                c.textContent = ad.cta_text || 'زيارة الرابط';
                c.href = href;
                c.style.display = 'inline-flex';
                c.onclick = () => fetch('/api/ads/' + encodeURIComponent(ad.id) + '/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'click' }) }).catch(() => {});
              }
            }
          }).catch(() => {});
          $('adSkipBtn').disabled = true;
          $('adTimerNum').textContent = String(secs);
          ov.style.display = 'flex';
          const iv = setInterval(() => {
            secs--;
            if (secs <= 0) { clearInterval(iv); $('adTimerNum').textContent = '✓'; $('adSkipBtn').disabled = false; }
            else $('adTimerNum').textContent = String(secs);
          }, 1000);
          $('adSkipBtn').onclick = () => {
            clearInterval(iv);
            ov.style.display = 'none';
            resolve({ shown: true, rewarded: kind === 'rewarded' });
          };
        });
      }

      window.addEventListener('message', async (e) => {
        if (e.origin !== PLAY_ORIGIN && e.origin !== location.origin) return;
        const msg = e.data;
        if (!msg || typeof msg !== 'object') return;
        if (msg.type === 'elkafi:error' && msg.message) {
          fetch('/api/games/' + encodeURIComponent(gid) + '/error', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: msg.message, source: msg.source || '', line: msg.line || 0 })
          }).catch(() => {});
          return;
        }
        if (!['PlaySDK/3.0', 'PlaySDK/2.0', 'PlaySDK/1.0'].includes(msg.sdk)) return;
        const { reqId, module, action, payload } = msg;
        const srcWin = e.source;
        const replyOrigin = e.origin || PLAY_ORIGIN;
        try {
          if (module === 'game' && action === 'init') {
            return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { ok: true, muteAudio: muted, environment: 'production', gameId: gid, sessionId });
          }
          if (module === 'game') {
            return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { ok: true });
          }
          if (module === 'ad' && action === 'requestBreak') {
            const adType = payload && payload.type === 'rewarded' ? 'rewarded' : 'midgame';
            const dec = await window.ekgApi('/api/ad/decision', { method: 'POST', body: { sessionId, type: adType } }).catch(() => ({ show: false }));
            if (!dec.show) return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { shown: false, rewarded: false, reason: dec.reason || 'disabled' });
            const res = await showAdBreak(adType);
            return replySdk(srcWin, replyOrigin, msg.sdk, reqId, res);
          }
          if (module === 'telemetry' && action === 'error') {
            await fetch('/api/games/' + encodeURIComponent(gid) + '/error', {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ message: payload.message || 'Error', source: payload.source || '', line: payload.line || 0, col: payload.col || 0, stack: payload.stack || '', versionId: msg.versionId || '' })
            }).catch(() => {});
            return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { ok: true });
          }
          if (module === 'score' && action === 'submit') {
            const d = await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/score', {
              method: 'POST', body: { score: Number(payload.score), sessionId: payload.sessionId || sessionId }
            });
            if (d.best) {
              window.ekgToast('🏆 رقم قياسي جديد: ' + d.score + (d.rank ? ' (المركز #' + d.rank + ')' : ''));
              $('chScore').value = d.score;
              loadLeaderboard();
            }
            return replySdk(srcWin, replyOrigin, msg.sdk, reqId, d);
          }
          if (module === 'score' && action === 'leaderboard') {
            const d = await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/leaderboard');
            return replySdk(srcWin, replyOrigin, msg.sdk, reqId, d);
          }
          if (module === 'achievements' && action === 'list') {
            const st = await window.ekgApi('/api/account/stats').catch(() => ({ achievements: [] }));
            return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { achievements: st.achievements || [] });
          }
          if (module === 'challenge' && action === 'open') {
            if (payload && payload.score) $('chScore').value = Number(payload.score);
            $('challengeOpenBtn').click();
            return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { ok: true });
          }
          // REAL D1 CLOUD SAVE BRIDGE (with guest/offline localStorage fallback)
          if (module === 'cloud') {
            const slot = String((payload && payload.slot) || 'default').slice(0, 32);
            const lsKey = 'ekg_cloud_' + ((window.ekgUser && window.ekgUser.id) || 'guest') + '_' + gid + '_' + slot;
            if (window.ekgUser) {
              if (action === 'get') {
                const r = await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/save?slot=' + encodeURIComponent(slot)).catch(() => null);
                if (r && r.data !== null && r.data !== undefined) {
                  $('cloudBadge').style.display = 'inline-flex';
                  return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { data: r.data, source: 'cloud' });
                }
              } else if (action === 'set') {
                const r = await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/save', { method: 'PUT', body: { slot, data: payload.data } }).catch(() => null);
                if (r && r.ok) {
                  localStorage.setItem(lsKey, JSON.stringify(payload.data));
                  $('cloudBadge').style.display = 'inline-flex';
                  return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { ok: true, source: 'cloud' });
                }
              } else if (action === 'remove') {
                await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/save?slot=' + encodeURIComponent(slot), { method: 'DELETE' }).catch(() => {});
                localStorage.removeItem(lsKey);
                return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { ok: true });
              }
            }
            if (action === 'get') {
              const raw = localStorage.getItem(lsKey);
              return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { data: raw ? JSON.parse(raw) : null, source: 'local' });
            }
            if (action === 'set') {
              localStorage.setItem(lsKey, JSON.stringify(payload.data));
              return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { ok: true, source: 'local' });
            }
            if (action === 'remove') {
              localStorage.removeItem(lsKey);
              return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { ok: true });
            }
          }
          if (module === 'user' && action === 'getInfo') {
            const u = window.ekgUser;
            return replySdk(srcWin, replyOrigin, msg.sdk, reqId, u ? { id: u.id, displayName: u.displayName || u.display_name, xp: u.xp } : null);
          }
          if (module === 'ui' && action === 'toast') { window.ekgToast(payload.message || ''); return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { ok: true }); }
          if (module === 'ui' && action === 'fullscreen') { toggleFs(); return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { ok: true }); }
          return replySdk(srcWin, replyOrigin, msg.sdk, reqId, { ok: true });
        } catch (err) {
          return replySdk(srcWin, replyOrigin, msg.sdk, reqId, null, { code: 'host_error', message: err.message });
        }
      });

      // Controls
      function toggleMute() {
        muted = !muted;
        $('muteBtn').textContent = muted ? 'تشغيل الصوت' : 'كتم الصوت';
        try { frameEl.contentWindow.postMessage({ type: 'elkafi:mute', muted }, PLAY_ORIGIN); } catch {}
        window.ekgToast(muted ? 'تم كتم الصوت' : 'تم تشغيل الصوت');
      }
      function toggleTheater() { $('frameWrap').classList.toggle('theater'); }
      function toggleFs() {
        const w = $('frameWrap');
        if (!document.fullscreenElement && w.requestFullscreen) w.requestFullscreen().catch(() => {});
        else if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
      }
      $('muteBtn').addEventListener('click', toggleMute);
      $('theaterBtn').addEventListener('click', toggleTheater);
      $('theaterExitBtn').addEventListener('click', () => $('frameWrap').classList.remove('theater'));
      $('fsBtn').addEventListener('click', toggleFs);
      $('reloadBtn').addEventListener('click', () => { if (iframeUrl) frameEl.src = iframeUrl; });

      // Multi-touch Virtual Gamepad (Arrows <-> WASD + A/B)
      const PAD_KEYS = {
        arrows: { up: ['ArrowUp', 'ArrowUp'], down: ['ArrowDown', 'ArrowDown'], left: ['ArrowLeft', 'ArrowLeft'], right: ['ArrowRight', 'ArrowRight'] },
        wasd: { up: ['w', 'KeyW'], down: ['s', 'KeyS'], left: ['a', 'KeyA'], right: ['d', 'KeyD'] }
      };
      function sendPadKey(eventType, key, code) {
        if (eventType === 'keydown') { try { if (navigator.vibrate) navigator.vibrate(14); } catch {} }
        try { frameEl.contentWindow.postMessage({ type: 'elkafi:key', event: eventType, key, code }, PLAY_ORIGIN); } catch {}
      }
      $('dpadBtn').addEventListener('click', () => {
        const shown = $('gamepadLayer').classList.toggle('show');
        $('padModeBtn').style.display = shown ? 'inline-flex' : 'none';
      });
      $('padModeBtn').addEventListener('click', () => {
        useWasd = !useWasd;
        $('padModeBtn').textContent = useWasd ? 'وضع: WASD' : 'وضع: أسهم';
      });
      $('gamepadLayer').querySelectorAll('[data-pad]').forEach((btn) => {
        const fire = (type) => {
          const pair = (useWasd ? PAD_KEYS.wasd : PAD_KEYS.arrows)[btn.dataset.pad];
          if (pair) sendPadKey(type, pair[0], pair[1]);
        };
        btn.addEventListener('pointerdown', (e) => { e.preventDefault(); fire('keydown'); });
        btn.addEventListener('pointerup', (e) => { e.preventDefault(); fire('keyup'); });
        btn.addEventListener('pointercancel', () => fire('keyup'));
        btn.addEventListener('pointerleave', () => fire('keyup'));
      });
      $('gamepadLayer').querySelectorAll('[data-key]').forEach((btn) => {
        btn.addEventListener('pointerdown', (e) => { e.preventDefault(); sendPadKey('keydown', btn.dataset.key, btn.dataset.code); });
        btn.addEventListener('pointerup', (e) => { e.preventDefault(); sendPadKey('keyup', btn.dataset.key, btn.dataset.code); });
        btn.addEventListener('pointercancel', () => sendPadKey('keyup', btn.dataset.key, btn.dataset.code));
        btn.addEventListener('pointerleave', () => sendPadKey('keyup', btn.dataset.key, btn.dataset.code));
      });

      let lockedLand = false;
      $('orientBtn').addEventListener('click', async () => {
        try {
          if (!lockedLand && screen.orientation && screen.orientation.lock) { await screen.orientation.lock('landscape'); lockedLand = true; window.ekgToast('تم قفل الشاشة أفقياً'); }
          else if (screen.orientation && screen.orientation.unlock) { screen.orientation.unlock(); lockedLand = false; window.ekgToast('تم إلغاء قفل الاتجاه'); }
        } catch { window.ekgToast('المتصفح لا يسمح بقفل الاتجاه حالياً'); }
      });

      $('offlineBtn').addEventListener('click', async () => {
        if (!('caches' in window)) return window.ekgToast('المتصفح لا يدعم الحفظ أوفلاين');
        try {
          const cache = await caches.open('ekg-offline-v2');
          await cache.add(location.pathname + location.search);
          const meta = JSON.parse(localStorage.getItem('ekg_offline_games') || '[]');
          if (!meta.some((x) => x.id === gid)) { meta.push({ id: gid, title: gameTitle }); localStorage.setItem('ekg_offline_games', JSON.stringify(meta)); }
          window.ekgToast('تم حفظ صفحة اللعبة للوصول السريع أوفلاين');
        } catch { window.ekgToast('تعذر حفظ اللعبة محلياً'); }
      });

      document.addEventListener('keydown', (e) => {
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target && e.target.tagName) || '')) return;
        const k = e.key.toLowerCase();
        if (k === 'f') toggleFs();
        else if (k === 't') toggleTheater();
        else if (k === 'm') toggleMute();
        else if (k === 'r' && iframeUrl) frameEl.src = iframeUrl;
        else if (k === 'escape') $('frameWrap').classList.remove('theater');
      });

      $('favPlayBtn').addEventListener('click', async () => {
        try {
          const r = await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/favorite', { method: 'POST' });
          $('favPlayBtn').textContent = r.favorited ? '♥ في المفضلة' : '♡ المفضلة';
          window.ekgToast(r.favorited ? 'أُضيفت للمفضلة ❤️' : 'أُزيلت من المفضلة');
        } catch (err) { window.ekgToast(err.message); }
      });

      $('shareBtn').addEventListener('click', async () => {
        const url = location.origin + '/play?game=' + encodeURIComponent(gid);
        if (navigator.share) navigator.share({ title: gameTitle, url }).catch(() => {});
        else if (navigator.clipboard) { await navigator.clipboard.writeText(url).catch(() => {}); window.ekgToast('تم نسخ رابط اللعبة'); }
      });

      // Live Leaderboard
      async function loadLeaderboard() {
        try {
          const d = await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/leaderboard');
          const list = d.scores || [];
          const me = window.ekgUser;
          if (d.myEntry) {
            $('myRankBanner').style.display = 'block';
            $('myRankBanner').textContent = 'ترتيبك الحالي: #' + d.myEntry.rank + ' • أعلى نتيجة: ' + Number(d.myEntry.score).toLocaleString();
          }
          if (!list.length) { $('lbList').innerHTML = '<div class="empty">كن أول من يسجل رقماً قياسياً في هذه اللعبة! 🏆</div>'; return; }
          const medals = ['🥇', '🥈', '🥉'];
          $('lbList').innerHTML = list.map((r, i) =>
            '<div class="lb-row ' + (me && r.user_id === me.id ? 'me' : '') + '">' +
            '<div class="row" style="gap:9px;"><strong style="width:26px;text-align:center;">' + (medals[i] || (i + 1)) + '</strong>' +
            '<strong>' + window.ekgEsc(r.display_name || 'لاعب') + '</strong></div>' +
            '<strong style="color:var(--accent);">' + Number(r.score || 0).toLocaleString() + '</strong></div>'
          ).join('');
        } catch {
          $('lbList').innerHTML = '<div class="empty">تعذر تحميل لوحة الصدارة</div>';
        }
      }
      $('lbRefreshBtn').addEventListener('click', loadLeaderboard);

      // Ratings + Helpful
      async function loadRatings() {
        try {
          const d = await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/ratings');
          const list = d.ratings || [];
          $('rateCountLbl').textContent = list.length;
          if (!list.length) { $('ratingsList').innerHTML = '<div class="empty">لا توجد تقييمات بعد</div>'; return; }
          $('ratingsList').innerHTML = list.map((r) =>
            '<div style="background:var(--surface-2);border:1px solid var(--border);border-radius:12px;padding:10px 12px;">' +
            '<div class="row" style="justify-content:space-between;"><strong style="font-size:13px;">' + window.ekgEsc(r.display_name || 'لاعب') + '</strong>' +
            '<span style="color:var(--accent);font-size:12px;">' + '★'.repeat(r.stars || 5) + '</span></div>' +
            (r.comment ? '<div style="font-size:12.5px;color:var(--muted);margin:4px 0;">' + window.ekgEsc(r.comment) + '</div>' : '') +
            '<button class="btn btn-soft btn-xs" type="button" data-helpful="' + window.ekgEsc(r.user_id || '') + '" style="margin-top:4px;">مفيد (' + (r.helpful_count || 0) + ')</button></div>'
          ).join('');
        } catch {}
      }
      $('ratingsList').addEventListener('click', async (e) => {
        const b = e.target.closest('[data-helpful]');
        if (!b || !b.dataset.helpful) return;
        try {
          await window.ekgApi('/api/ratings/helpful', { method: 'POST', body: { gameId: gid, ratingUserId: b.dataset.helpful } });
          loadRatings();
        } catch (err) { window.ekgToast(err.message); }
      });
      $('rateForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/ratings', {
            method: 'POST', body: { stars: Number($('rateStars').value), comment: $('rateComment').value }
          });
          $('rateComment').value = '';
          window.ekgToast('تم حفظ تقييمك (+5 XP)');
          loadRatings();
        } catch (err) { window.ekgToast(err.message); }
      });

      // Smart Similar Games (same category first!)
      async function loadSimilar() {
        try {
          const d = await window.ekgApi('/api/games');
          const curCat = (gameInfo && gameInfo.category) || '';
          const others = (d.games || []).filter((g) => g.id !== gid);
          others.sort((a, b) => (b.category === curCat ? 1 : 0) - (a.category === curCat ? 1 : 0));
          const list = others.slice(0, 6);
          if (!list.length) { $('similarGrid').innerHTML = '<div class="empty">ستظهر الألعاب المشابهة هنا قريباً</div>'; return; }
          $('similarGrid').innerHTML = list.map((g) =>
            '<a class="sim-card" href="/play?game=' + encodeURIComponent(g.id) + '">' +
            (g.thumbnail_url ? '<img loading="lazy" src="' + window.ekgEsc(g.thumbnail_url) + '" alt="" />' : '<div class="sim-ph">🎮</div>') +
            '<div class="sim-t">' + window.ekgEsc(g.title_ar) + '</div></a>'
          ).join('');
        } catch {}
      }

      // Challenge Score Card Generator
      function drawScoreCard() {
        const cv = $('scoreCanvas');
        const ctx = cv.getContext('2d');
        const score = $('chScore').value || '0';
        const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
        grad.addColorStop(0, '#06080d'); grad.addColorStop(1, '#182034');
        ctx.fillStyle = grad; ctx.fillRect(0, 0, 1080, 1080);
        ctx.strokeStyle = '#d4a853'; ctx.lineWidth = 14; ctx.strokeRect(48, 48, 984, 984);
        ctx.fillStyle = '#d4a853'; ctx.font = 'bold 46px Cairo, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('الكافي للألعاب', 540, 190);
        ctx.fillStyle = '#f4f6f9'; ctx.font = '900 66px Cairo, sans-serif';
        ctx.fillText(gameTitle.slice(0, 22), 540, 340);
        ctx.fillStyle = '#98a2b3'; ctx.font = '700 40px Cairo, sans-serif';
        ctx.fillText('تحدّاني وحاول تحطيم رقمي القياسي', 540, 470);
        ctx.fillStyle = '#f4d382'; ctx.font = '900 170px Cairo, sans-serif';
        ctx.fillText(String(score), 540, 690);
        ctx.fillStyle = '#98a2b3'; ctx.font = '700 34px Cairo, sans-serif';
        ctx.fillText('games.elkafi.app', 540, 930);
      }
      function challengeUrl() {
        const me = (window.ekgUser && (window.ekgUser.displayName || window.ekgUser.display_name)) || 'لاعب';
        return location.origin + '/play?game=' + encodeURIComponent(gid) + '&challenge=' + encodeURIComponent($('chScore').value || '0') + '&from=' + encodeURIComponent(me);
      }
      function syncWa() { $('chWaBtn').href = 'https://wa.me/?text=' + encodeURIComponent('تحدّاك في لعبة ' + gameTitle + '! ' + challengeUrl()); }
      $('challengeOpenBtn').addEventListener('click', () => { $('challengeModal').classList.add('open'); drawScoreCard(); syncWa(); });
      $('challengeCloseBtn').addEventListener('click', () => $('challengeModal').classList.remove('open'));
      $('chScore').addEventListener('input', () => { drawScoreCard(); syncWa(); });
      $('chCopyLinkBtn').addEventListener('click', async () => { if (navigator.clipboard) await navigator.clipboard.writeText(challengeUrl()).catch(() => {}); window.ekgToast('تم نسخ رابط التحدي'); });
      $('chDownloadPngBtn').addEventListener('click', () => { drawScoreCard(); const a = document.createElement('a'); a.download = 'elkafi-score-' + gid + '.png'; a.href = $('scoreCanvas').toDataURL('image/png'); a.click(); });

      // Report Modal
      $('reportOpenBtn').addEventListener('click', () => $('reportModal').classList.add('open'));
      $('reportCloseBtn').addEventListener('click', () => $('reportModal').classList.remove('open'));
      $('reportForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/report', { method: 'POST', body: { reason: $('repReason').value, details: $('repDetails').value } });
          $('reportModal').classList.remove('open');
          $('repDetails').value = '';
          window.ekgToast('تم إرسال البلاغ للإدارة. شكراً لك!');
        } catch (err) { window.ekgToast(err.message); }
      });

      function ensureAdSense(clientId) {
        if (!clientId || document.querySelector('script[data-ekg-adsense]')) return;
        const s = document.createElement('script');
        s.async = true; s.crossOrigin = 'anonymous'; s.dataset.ekgAdsense = '1';
        s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(clientId);
        document.head.appendChild(s);
      }
      fetch('/api/ads/active?placement=banner_play', { cache: 'no-store' }).then((res) => res.json()).then((r) => {
        if (r && r.adsenseClientId) ensureAdSense(r.adsenseClientId);
        const ad = r && r.ad;
        if (!ad) return;
        fetch('/api/ads/' + encodeURIComponent(ad.id) + '/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'impression' }) }).catch(() => {});
        const slot = $('playBannerSlot');
        slot.style.display = 'block';
        if (ad.ad_type === 'adsense' && ad.html_code) {
          slot.innerHTML = '<div class="card" style="text-align:center;overflow:hidden;">' + ad.html_code + '</div>';
          try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch {}
        } else {
          const href = window.ekgSafeHref(ad.cta_url);
          slot.innerHTML = '<div class="card"><div class="row" style="justify-content:space-between;">' +
            '<div class="row" style="flex:1;min-width:200px;">' +
            (ad.image_url ? '<img src="' + window.ekgEsc(ad.image_url) + '" alt="" style="width:72px;height:52px;object-fit:cover;border-radius:10px;" />' : '') +
            '<div><span class="badge badge-gold" style="margin-bottom:3px;">إعلان</span><div style="font-weight:800;font-size:14px;">' + window.ekgEsc(ad.title) + '</div>' +
            (ad.description ? '<div style="font-size:12px;color:var(--muted);">' + window.ekgEsc(ad.description) + '</div>' : '') + '</div></div>' +
            (href !== '#' ? '<a class="btn btn-primary btn-sm" id="playBannerCta" target="_blank" rel="noopener" href="' + window.ekgEsc(href) + '">' + window.ekgEsc(ad.cta_text || 'زيارة') + '</a>' : '') +
            '</div></div>';
          const c = $('playBannerCta');
          if (c) c.onclick = () => fetch('/api/ads/' + encodeURIComponent(ad.id) + '/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'click' }) }).catch(() => {});
        }
      }).catch(() => {});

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
