// src/pages/play.js — El-Kafi Games v5 Player (Theater + Mute + Offline + D-Pad + Challenges + Canvas Card + Reports)
import { renderLayout } from '../layout.js';

export function renderPlayPage() {
  const body = `
    <style>
      .play-bar {
        display: flex; flex-direction: column; gap: 8px; margin-bottom: 10px;
      }
      .play-bar-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .play-tools {
        display: flex; gap: 6px; overflow-x: auto; padding-bottom: 2px; scrollbar-width: none;
        -webkit-overflow-scrolling: touch;
      }
      .play-tools::-webkit-scrollbar { display: none; }
      .play-tools .btn { flex-shrink: 0; }
      .play-frame-wrap {
        position: relative; width: 100%; height: 62vh; min-height: 360px; max-height: 740px;
        background: #0d111a; border: 1px solid var(--border); border-radius: 20px; overflow: hidden;
      }
      .play-loader {
        position: absolute; inset: 0; z-index: 8; display: flex; flex-direction: column;
        align-items: center; justify-content: center; gap: 12px; padding: 20px; text-align: center;
        background: #0d111a; color: #f4f6f9;
      }
      .play-loader.hide { display: none; }
      .play-spin {
        width: 34px; height: 34px; border-radius: 50%;
        border: 3px solid rgba(212,168,83,.22); border-top-color: #d4a853;
        animation: ekspin .8s linear infinite;
      }
      @keyframes ekspin { to { transform: rotate(360deg); } }
      @media (max-width: 819px) { .chat-fab { display: none !important; } }
      .play-frame-wrap.theater {
        position: fixed; inset: 0; z-index: 70; height: 100vh; max-height: none; border-radius: 0; border: 0;
      }
      .play-frame { width: 100%; height: 100%; border: 0; display: block; background: #000; }
      .theater-exit {
        display: none; position: fixed; top: 12px; left: 12px; z-index: 75;
      }
      .play-frame-wrap.theater + .theater-exit { display: inline-flex; }

      .challenge-bar {
        display: none; margin-bottom: 12px; padding: 12px 16px; border-radius: 16px;
        background: var(--accent-soft); border: 1px solid var(--border-strong);
        align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
      }
      .challenge-bar.show { display: flex; }

      .dpad {
        display: none; position: absolute; bottom: 16px; right: 16px; z-index: 12;
        width: 132px; height: 132px; opacity: .78; user-select: none; touch-action: none;
      }
      .dpad.show { display: block; }
      .dpad button {
        position: absolute; width: 42px; height: 42px; border-radius: 12px;
        background: rgba(17,21,32,.86); border: 1px solid rgba(212,168,83,.45);
        color: #fff; font-weight: 900; font-size: 16px; cursor: pointer;
      }
      .dp-up { top: 0; left: 45px; }
      .dp-down { bottom: 0; left: 45px; }
      .dp-left { top: 45px; left: 0; }
      .dp-right { top: 45px; right: 0; }

      .sim-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 10px; }
      .sim-card { background: var(--surface-2); border: 1px solid var(--border); border-radius: 14px; overflow: hidden; text-decoration: none; color: inherit; }
      .sim-card img { width: 100%; aspect-ratio: 16/10; object-fit: cover; display: block; }
      .sim-card div { padding: 8px 10px; font-weight: 800; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    </style>

    <div class="challenge-bar" id="challengeBar">
      <strong id="challengeText" style="font-size:13.5px;color:var(--accent);"></strong>
      <button class="btn btn-soft btn-sm" type="button" id="hideChallengeBtn">إخفاء</button>
    </div>

    <div class="play-bar">
      <div class="play-bar-top">
        <div class="row" style="min-width:0;flex:1;flex-wrap:nowrap;">
          <a class="btn btn-soft btn-sm" href="/home">رجوع</a>
          <h1 id="gameTitle" style="font-size:16.5px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">جاري التحميل...</h1>
        </div>
        <button class="btn btn-primary btn-sm" type="button" id="fsBtn" title="F">ملء الشاشة</button>
      </div>
      <div class="play-tools">
        <button class="btn btn-soft btn-sm" type="button" id="muteBtn" title="M">كتم الصوت</button>
        <button class="btn btn-soft btn-sm" type="button" id="dpadBtn">أزرار لمس</button>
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
      <div class="dpad" id="virtualDpad" aria-label="أزرار التحكم باللمس">
        <button class="dp-up" type="button" data-key="ArrowUp">▲</button>
        <button class="dp-down" type="button" data-key="ArrowDown">▼</button>
        <button class="dp-left" type="button" data-key="ArrowLeft">◀</button>
        <button class="dp-right" type="button" data-key="ArrowRight">▶</button>
      </div>
      <div id="adOverlay" style="display:none;position:absolute;inset:0;z-index:20;background:rgba(7,9,14,.94);color:#f4f6f9;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;padding:20px;">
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

    <div class="card" style="margin-top:14px;">
      <div class="row" style="justify-content:space-between;">
        <div class="row">
          <button class="btn btn-primary btn-sm" type="button" id="challengeOpenBtn">تحدَّ صديقاً برقمك</button>
          <button class="btn btn-soft btn-sm" type="button" id="shareBtn">مشاركة</button>
          <button class="btn btn-soft btn-sm" type="button" id="favPlayBtn">المفضلة</button>
        </div>
        <button class="btn btn-danger btn-sm" type="button" id="reportOpenBtn">إبلاغ عن مشكلة</button>
      </div>
      <div style="font-size:12px;color:var(--muted);margin-top:10px;">
        اختصارات الكيبورد: <code>F</code> ملء الشاشة • <code>T</code> وضع السينما • <code>M</code> كتم الصوت • <code>R</code> إعادة تشغيل
      </div>
    </div>

    <div id="playBannerSlot" style="display:none;margin-top:14px;"></div>
    <div class="grid-2" style="margin-top:14px;">
      <section class="card">
        <h2 style="font-size:15.5px;font-weight:900;margin-bottom:10px;">تقييمات اللاعبين</h2>
        <form id="rateForm" style="margin-bottom:12px;">
          <div class="row" style="margin-bottom:8px;">
            <select class="select" id="rateStars" style="width:auto;">
              <option value="5">★★★★★ (5)</option>
              <option value="4">★★★★ (4)</option>
              <option value="3">★★★ (3)</option>
              <option value="2">★★ (2)</option>
              <option value="1">★ (1)</option>
            </select>
            <input class="input" id="rateComment" maxlength="300" placeholder="اكتب رأيك المختصر..." style="flex:1;min-width:140px;" />
            <button class="btn btn-primary btn-sm" type="submit">إرسال</button>
          </div>
        </form>
        <div id="ratingsList" style="display:flex;flex-direction:column;gap:8px;"><div class="empty">لا توجد تقييمات بعد</div></div>
      </section>

      <section class="card">
        <h2 style="font-size:15.5px;font-weight:900;margin-bottom:10px;">ألعاب مشابهة</h2>
        <div class="sim-grid" id="similarGrid"><div class="empty">جاري التحميل...</div></div>
      </section>
    </div>

    <!-- Challenge & Canvas Score Card Modal -->
    <div class="modal-bg" id="challengeModal">
      <div class="modal-box">
        <div class="row" style="justify-content:space-between;margin-bottom:10px;">
          <strong>تحدَّ صديقاً واصنع بطاقة نتيجتك</strong>
          <button class="btn btn-soft btn-sm" type="button" id="challengeCloseBtn">إغلاق</button>
        </div>
        <div class="field">
          <label>أعلى نتيجة حققتها</label>
          <input class="input" id="chScore" type="number" min="1" value="1000" />
        </div>
        <canvas id="scoreCanvas" width="1080" height="1080" style="width:100%;max-width:260px;border-radius:16px;display:block;margin:10px auto;border:1px solid var(--border);"></canvas>
        <div class="row" style="justify-content:center;margin-top:10px;">
          <button class="btn btn-primary btn-sm" type="button" id="chCopyLinkBtn">نسخ رابط التحدي</button>
          <button class="btn btn-soft btn-sm" type="button" id="chDownloadPngBtn">تحميل البطاقة PNG</button>
          <a class="btn btn-soft btn-sm" id="chWaBtn" target="_blank" rel="noopener">واتساب</a>
        </div>
      </div>
    </div>

    <!-- Problem Report Modal -->
    <div class="modal-bg" id="reportModal">
      <div class="modal-box">
        <div class="row" style="justify-content:space-between;margin-bottom:10px;">
          <strong>الإبلاغ عن مشكلة في اللعبة</strong>
          <button class="btn btn-soft btn-sm" type="button" id="reportCloseBtn">إغلاق</button>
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
          <div class="field">
            <label>تفاصيل إضافية (اختياري)</label>
            <textarea class="textarea" id="repDetails" placeholder="صف ما حدث باختصار..."></textarea>
          </div>
          <button class="btn btn-danger" type="submit" style="width:100%;">إرسال البلاغ للإدارة</button>
        </form>
      </div>
    </div>
  `;

  const script = `
    (async function () {
      const params = new URLSearchParams(location.search);
      const gid = params.get('game');
      const $ = (id) => document.getElementById(id);
      if (!gid) { $('gameTitle').textContent = 'لم يتم تحديد لعبة'; return; }

      // Incoming Score Challenge Deep-Link
      const chVal = params.get('challenge');
      const chFrom = params.get('from');
      if (chVal) {
        $('challengeText').textContent = (chFrom ? chFrom + ' يتحدّاك' : 'تحدٍّ جديد') + ' لتحطيم نتيجة ' + chVal + ' نقطة!';
        $('challengeBar').classList.add('show');
      }
      $('hideChallengeBtn').addEventListener('click', () => $('challengeBar').classList.remove('show'));

      let iframeUrl = '';
      let sessionId = '';
      let gameTitle = 'اللعبة';
      let muted = false;

      // Start session & load sandbox iframe with clean spinner + retry
      const frameEl = $('gameFrame');
      frameEl.addEventListener('load', () => {
        if (iframeUrl && frameEl.src && frameEl.src !== 'about:blank') {
          $('playLoader').classList.add('hide');
        }
      });
      async function startGameSession() {
        $('playLoader').classList.remove('hide');
        $('playSpin').style.display = 'block';
        $('playRetryBtn').style.display = 'none';
        $('playLoadText').textContent = 'جاري تجهيز اللعبة...';
        try {
          const s = await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/session', { method: 'POST' });
          iframeUrl = s.iframeUrl;
          sessionId = s.sessionId || '';
          gameTitle = s.titleAr || 'اللعبة';
          $('gameTitle').textContent = gameTitle;
          document.title = gameTitle + ' — الكافي للألعاب';
          $('playLoadText').textContent = 'جاري تحميل ملفات اللعبة...';
          frameEl.src = iframeUrl;
          setTimeout(() => $('playLoader').classList.add('hide'), 9000);
        } catch (err) {
          $('gameTitle').textContent = err.message;
          $('playSpin').style.display = 'none';
          $('playLoadText').textContent = err.message || 'تعذر تشغيل اللعبة. تحقق من الإنترنت وحاول مجدداً.';
          $('playRetryBtn').style.display = 'inline-flex';
        }
      }
      $('playRetryBtn').addEventListener('click', startGameSession);
      await startGameSession();

      // Full El-Kafi PlaySDK v2.0 Host Bridge (Ads, Crash Telemetry, Cloud Save, Scores, Challenges, UI)
      function replySdk(source, sdkVer, reqId, result, error) {
        try { source.postMessage({ sdk: sdkVer, reqId, result, error }, '*'); } catch {}
      }

      function showAdBreak(kind) {
        return new Promise((resolve) => {
          const ov = $('adOverlay');
          const badge = $('adKindBadge');
          const sub = $('adSubText');
          const num = $('adTimerNum');
          const skip = $('adSkipBtn');
          let secs = kind === 'rewarded' ? 5 : 3;
          badge.textContent = kind === 'rewarded' ? 'إعلان بمكافأة' : 'فاصل إعلاني';
          sub.textContent = kind === 'rewarded' ? 'أكمل المشاهدة للحصول على مكافأتك داخل اللعبة' : 'سيعود اللعب خلال ثوانٍ قليلة';
          $('adOvImg').style.display = 'none';
          $('adCtaBtn').style.display = 'none';
          $('adOvHtml').style.display = 'none';
          window.ekgApi('/api/ads/active?placement=' + (kind === 'rewarded' ? 'rewarded' : 'interstitial')).then((r) => {
            const ad = r && r.ad;
            if (!ad) return;
            fetch('/api/ads/' + ad.id + '/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'impression' }) }).catch(() => {});
            $('adTitleText').textContent = ad.title || 'إعلان';
            if (ad.description) sub.textContent = ad.description;
            if (ad.ad_type === 'adsense' && ad.html_code) {
              $('adOvHtml').style.display = 'block';
              if (r.adsenseClientId) ensureAdSense(r.adsenseClientId);
              injectAdHtml($('adOvHtml'), ad.html_code);
            } else {
              if (ad.image_url) { $('adOvImg').src = ad.image_url; $('adOvImg').style.display = 'block'; }
              if (ad.cta_url) {
                const c = $('adCtaBtn');
                c.textContent = ad.cta_text || 'زيارة الرابط';
                c.href = ad.cta_url;
                c.style.display = 'inline-flex';
                c.onclick = () => fetch('/api/ads/' + ad.id + '/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'click' }) }).catch(() => {});
              }
            }
          }).catch(() => {});
          skip.disabled = true;
          num.textContent = String(secs);
          ov.style.display = 'flex';
          const iv = setInterval(() => {
            secs--;
            if (secs <= 0) {
              clearInterval(iv);
              num.textContent = '✓';
              skip.disabled = false;
            } else {
              num.textContent = String(secs);
            }
          }, 1000);
          skip.onclick = () => {
            clearInterval(iv);
            ov.style.display = 'none';
            resolve({ shown: true, rewarded: kind === 'rewarded' });
          };
        });
      }

      window.addEventListener('message', async (e) => {
        const msg = e.data;
        if (!msg || typeof msg !== 'object') return;
        // Legacy error event fallback
        if (msg.type === 'elkafi:error' && msg.message) {
          fetch('/api/games/' + encodeURIComponent(gid) + '/error', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: msg.message, source: msg.source || '', line: msg.line || 0 })
          }).catch(() => {});
          return;
        }
        if (msg.sdk !== 'PlaySDK/2.0' && msg.sdk !== 'PlaySDK/1.0') return;
        const { reqId, module, action, payload } = msg;
        const srcWin = e.source;
        try {
          if (module === 'game' && action === 'init') {
            return replySdk(srcWin, msg.sdk, reqId, { ok: true, muteAudio: muted, environment: 'production', gameId: gid, sessionId });
          }
          if (module === 'game' && (action === 'loadingStart' || action === 'loadingStop' || action === 'gameplayStart' || action === 'gameplayStop' || action === 'happyTime')) {
            return replySdk(srcWin, msg.sdk, reqId, { ok: true });
          }
          if (module === 'ad' && action === 'requestBreak') {
            const adType = payload && payload.type === 'rewarded' ? 'rewarded' : 'midgame';
            const dec = await window.ekgApi('/api/ad/decision', { method: 'POST', body: { sessionId, type: adType } }).catch(() => ({ show: false }));
            if (!dec.show) return replySdk(srcWin, msg.sdk, reqId, { shown: false, rewarded: false, reason: dec.reason || 'disabled' });
            const res = await showAdBreak(adType);
            return replySdk(srcWin, msg.sdk, reqId, res);
          }
          if (module === 'telemetry' && action === 'error') {
            await fetch('/api/games/' + encodeURIComponent(gid) + '/error', {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ message: payload.message || 'Error', source: payload.source || '', line: payload.line || 0 })
            }).catch(() => {});
            return replySdk(srcWin, msg.sdk, reqId, { ok: true });
          }
          if (module === 'telemetry' && action === 'event') {
            return replySdk(srcWin, msg.sdk, reqId, { ok: true });
          }
          if (module === 'score' && action === 'submit') {
            const d = await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/score', { method: 'POST', body: { score: Number(payload.score) } });
            if (d.best) window.ekgToast('رقم قياسي جديد: ' + d.score + ' (+5 XP)');
            return replySdk(srcWin, msg.sdk, reqId, d);
          }
          if (module === 'score' && action === 'leaderboard') {
            const d = await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/leaderboard');
            return replySdk(srcWin, msg.sdk, reqId, d);
          }
          if (module === 'challenge' && action === 'open') {
            if (payload && payload.score) $('chScore').value = Number(payload.score);
            $('challengeOpenBtn').click();
            return replySdk(srcWin, msg.sdk, reqId, { ok: true });
          }
          if (module === 'cloud') {
            const key = 'ekg_cloud_' + ((window.ekgUser && window.ekgUser.id) || 'guest') + '_' + gid + '_' + (payload.slot || 'default');
            if (action === 'get') {
              const raw = localStorage.getItem(key);
              return replySdk(srcWin, msg.sdk, reqId, { data: raw ? JSON.parse(raw) : null });
            }
            if (action === 'set') {
              localStorage.setItem(key, JSON.stringify(payload.data));
              return replySdk(srcWin, msg.sdk, reqId, { ok: true });
            }
            if (action === 'remove') {
              localStorage.removeItem(key);
              return replySdk(srcWin, msg.sdk, reqId, { ok: true });
            }
          }
          if (module === 'user' && action === 'getInfo') {
            const u = window.ekgUser;
            return replySdk(srcWin, msg.sdk, reqId, u ? { id: u.id, displayName: u.display_name, xp: u.xp } : null);
          }
          if (module === 'ui' && action === 'toast') {
            window.ekgToast(payload.message || '');
            return replySdk(srcWin, msg.sdk, reqId, { ok: true });
          }
          if (module === 'ui' && action === 'fullscreen') {
            toggleFs();
            return replySdk(srcWin, msg.sdk, reqId, { ok: true });
          }
          return replySdk(srcWin, msg.sdk, reqId, { ok: true });
        } catch (err) {
          return replySdk(srcWin, msg.sdk, reqId, null, { code: 'host_error', message: err.message });
        }
      });

      // Controls: Mute, D-Pad, Orientation, Offline Save, Reload, Theater, Fullscreen
      function toggleMute() {
        muted = !muted;
        $('muteBtn').textContent = muted ? 'تشغيل الصوت' : 'كتم الصوت';
        try { $('gameFrame').contentWindow.postMessage({ type: 'elkafi:mute', muted }, '*'); } catch {}
        window.ekgToast(muted ? 'تم إرسال أمر كتم الصوت' : 'تم تشغيل الصوت');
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
      $('reloadBtn').addEventListener('click', () => { if (iframeUrl) $('gameFrame').src = iframeUrl; });

      $('dpadBtn').addEventListener('click', () => $('virtualDpad').classList.toggle('show'));
      $('virtualDpad').querySelectorAll('[data-key]').forEach((btn) => {
        const send = (type) => {
          try { $('gameFrame').contentWindow.postMessage({ type: 'elkafi:key', event: type, key: btn.dataset.key }, '*'); } catch {}
        };
        btn.addEventListener('pointerdown', (e) => { e.preventDefault(); send('keydown'); });
        btn.addEventListener('pointerup', (e) => { e.preventDefault(); send('keyup'); });
        btn.addEventListener('pointerleave', () => send('keyup'));
      });

      let lockedLand = false;
      $('orientBtn').addEventListener('click', async () => {
        try {
          if (!lockedLand && screen.orientation && screen.orientation.lock) {
            await screen.orientation.lock('landscape');
            lockedLand = true;
            window.ekgToast('تم قفل الشاشة أفقياً');
          } else if (screen.orientation && screen.orientation.unlock) {
            screen.orientation.unlock();
            lockedLand = false;
            window.ekgToast('تم إلغاء قفل الاتجاه');
          }
        } catch { window.ekgToast('المتصفح لا يسمح بقفل الاتجاه حالياً'); }
      });

      // Save Game Offline via Cache Storage
      $('offlineBtn').addEventListener('click', async () => {
        if (!('caches' in window) || !iframeUrl) return window.ekgToast('المتصفح لا يدعم الحفظ أوفلاين');
        try {
          const cache = await caches.open('ekg-offline-v1');
          await cache.add(location.pathname + location.search);
          const meta = JSON.parse(localStorage.getItem('ekg_offline_games') || '[]');
          if (!meta.some((x) => x.id === gid)) { meta.push({ id: gid, title: gameTitle }); localStorage.setItem('ekg_offline_games', JSON.stringify(meta)); }
          window.ekgToast('تم حفظ صفحة اللعبة للتشغيل السريع أوفلاين');
        } catch { window.ekgToast('تعذر حفظ اللعبة محلياً'); }
      });

      // Keyboard Shortcuts
      document.addEventListener('keydown', (e) => {
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target && e.target.tagName) || '')) return;
        const k = e.key.toLowerCase();
        if (k === 'f') toggleFs();
        else if (k === 't') toggleTheater();
        else if (k === 'm') toggleMute();
        else if (k === 'r' && iframeUrl) $('gameFrame').src = iframeUrl;
        else if (k === 'escape') $('frameWrap').classList.remove('theater');
      });

      // Favorite & Share
      $('favPlayBtn').addEventListener('click', async () => {
        try {
          const r = await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/favorite', { method: 'POST' });
          window.ekgToast(r.favorited ? 'أُضيفت للمفضلة' : 'أُزيلت من المفضلة');
        } catch (err) { window.ekgToast(err.message); }
      });
      $('shareBtn').addEventListener('click', async () => {
        const url = location.origin + '/play?game=' + encodeURIComponent(gid);
        if (navigator.share) { navigator.share({ title: gameTitle, url }).catch(() => {}); }
        else if (navigator.clipboard) { await navigator.clipboard.writeText(url).catch(() => {}); window.ekgToast('تم نسخ رابط اللعبة'); }
      });

      // Challenge Modal & Client-Side Canvas Score Card PNG Generator
      function drawScoreCard() {
        const cv = $('scoreCanvas');
        const ctx = cv.getContext('2d');
        const score = $('chScore').value || '0';
        const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
        grad.addColorStop(0, '#07090e');
        grad.addColorStop(1, '#192030');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1080, 1080);
        ctx.strokeStyle = '#d4a853';
        ctx.lineWidth = 14;
        ctx.strokeRect(48, 48, 984, 984);
        ctx.fillStyle = '#d4a853';
        ctx.font = 'bold 46px Cairo, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('الكافي للألعاب', 540, 190);
        ctx.fillStyle = '#f4f6f9';
        ctx.font = '900 66px Cairo, sans-serif';
        ctx.fillText(gameTitle.slice(0, 22), 540, 340);
        ctx.fillStyle = '#98a2b3';
        ctx.font = '700 40px Cairo, sans-serif';
        ctx.fillText('تحدّاني وحاول تحطيم رقمي القياسي', 540, 470);
        ctx.fillStyle = '#f1cc7a';
        ctx.font = '900 170px Cairo, sans-serif';
        ctx.fillText(String(score), 540, 690);
        ctx.fillStyle = '#98a2b3';
        ctx.font = '700 34px Cairo, sans-serif';
        ctx.fillText('games.elkafi.app', 540, 930);
      }
      function challengeUrl() {
        const me = (window.ekgUser && window.ekgUser.display_name) || 'لاعب';
        const score = $('chScore').value || '0';
        return location.origin + '/play?game=' + encodeURIComponent(gid) + '&challenge=' + encodeURIComponent(score) + '&from=' + encodeURIComponent(me);
      }
      function syncWa() {
        $('chWaBtn').href = 'https://wa.me/?text=' + encodeURIComponent('تحدّاك في لعبة ' + gameTitle + '! ' + challengeUrl());
      }
      $('challengeOpenBtn').addEventListener('click', () => { $('challengeModal').classList.add('open'); drawScoreCard(); syncWa(); });
      $('challengeCloseBtn').addEventListener('click', () => $('challengeModal').classList.remove('open'));
      $('chScore').addEventListener('input', () => { drawScoreCard(); syncWa(); });
      $('chCopyLinkBtn').addEventListener('click', async () => {
        if (navigator.clipboard) await navigator.clipboard.writeText(challengeUrl()).catch(() => {});
        window.ekgToast('تم نسخ رابط التحدي');
      });
      $('chDownloadPngBtn').addEventListener('click', () => {
        drawScoreCard();
        const a = document.createElement('a');
        a.download = 'elkafi-score-' + gid + '.png';
        a.href = $('scoreCanvas').toDataURL('image/png');
        a.click();
      });

      // Problem Report Modal
      $('reportOpenBtn').addEventListener('click', () => $('reportModal').classList.add('open'));
      $('reportCloseBtn').addEventListener('click', () => $('reportModal').classList.remove('open'));
      $('reportForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/report', {
            method: 'POST', body: { reason: $('repReason').value, details: $('repDetails').value }
          });
          $('reportModal').classList.remove('open');
          $('repDetails').value = '';
          window.ekgToast('تم إرسال البلاغ للإدارة. شكراً لك!');
        } catch (err) { window.ekgToast(err.message); }
      });

      // Ratings + Helpful Votes
      async function loadRatings() {
        try {
          const d = await window.ekgApi('/api/games/' + encodeURIComponent(gid) + '/ratings');
          const list = d.ratings || [];
          if (!list.length) { $('ratingsList').innerHTML = '<div class="empty">لا توجد تقييمات بعد</div>'; return; }
          $('ratingsList').innerHTML = list.map((r) =>
            '<div style="background:var(--surface-2);border:1px solid var(--border);border-radius:12px;padding:10px 12px;">' +
            '<div class="row" style="justify-content:space-between;">' +
            '<strong style="font-size:13px;">' + window.ekgEsc(r.display_name || 'لاعب') + '</strong>' +
            '<span style="color:var(--accent);font-size:12px;">' + '★'.repeat(r.stars || 5) + '</span></div>' +
            (r.comment ? '<div style="font-size:12.5px;color:var(--muted);margin:4px 0;">' + window.ekgEsc(r.comment) + '</div>' : '') +
            '<button class="btn btn-soft btn-sm" type="button" data-helpful="' + window.ekgEsc(r.user_id || '') + '" style="margin-top:4px;padding:4px 9px;font-size:11px;">مفيد (' + (r.helpful_count || 0) + ')</button>' +
            '</div>'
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
      loadRatings();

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

      // Load optional sponsor/AdSense banner below player on page load
      fetch('/api/ads/active?placement=banner_play', { cache: 'no-store' }).then((res) => res.json()).then((r) => {
        if (r && r.adsenseClientId) ensureAdSense(r.adsenseClientId);
        const ad = r && r.ad;
        if (!ad) return;
        fetch('/api/ads/' + ad.id + '/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'impression' }) }).catch(() => {});
        const slot = $('playBannerSlot');
        slot.style.display = 'block';
        if (ad.ad_type === 'adsense' && ad.html_code) {
          slot.innerHTML = '<div class="card" id="playBannerCode" style="text-align:center;overflow:hidden;"></div>';
          injectAdHtml($('playBannerCode'), ad.html_code);
        } else {
          slot.innerHTML = '<div class="card"><div class="row" style="justify-content:space-between;">' +
            '<div class="row" style="flex:1;min-width:200px;">' +
            (ad.image_url ? '<img src="' + window.ekgEsc(ad.image_url) + '" alt="" style="width:72px;height:52px;object-fit:cover;border-radius:10px;" />' : '') +
            '<div><span class="badge badge-gold" style="margin-bottom:3px;">إعلان</span><div style="font-weight:800;font-size:14px;">' + window.ekgEsc(ad.title) + '</div>' +
            (ad.description ? '<div style="font-size:12px;color:var(--muted);">' + window.ekgEsc(ad.description) + '</div>' : '') + '</div></div>' +
            (ad.cta_url ? '<a class="btn btn-primary btn-sm" id="playBannerCta" target="_blank" rel="noopener" href="' + window.ekgEsc(ad.cta_url) + '">' + window.ekgEsc(ad.cta_text || 'زيارة') + '</a>' : '') +
            '</div></div>';
          const c = $('playBannerCta');
          if (c) c.onclick = () => fetch('/api/ads/' + ad.id + '/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'click' }) }).catch(() => {});
        }
      }).catch(() => {});

      // Similar Games
      window.ekgApi('/api/games').then((d) => {
        const list = (d.games || []).filter((g) => g.id !== gid).slice(0, 4);
        if (!list.length) { $('similarGrid').innerHTML = '<div class="empty">ستظهر الألعاب المشابهة هنا قريباً</div>'; return; }
        $('similarGrid').innerHTML = list.map((g) =>
          '<a class="sim-card" href="/play?game=' + encodeURIComponent(g.id) + '">' +
          (g.thumbnail_url ? '<img loading="lazy" src="' + window.ekgEsc(g.thumbnail_url) + '" alt="" />' : '') +
          '<div>' + window.ekgEsc(g.title_ar) + '</div></a>'
        ).join('');
      }).catch(() => {});
    })();
  `;

  return renderLayout({
    title: 'تشغيل اللعبة',
    active: 'home',
    bodyHtml: body,
    pageScript: script
  });
}
