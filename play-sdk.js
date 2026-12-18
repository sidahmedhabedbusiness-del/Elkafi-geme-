/* El-Kafi PlaySDK v1.0 - Unified postMessage Bridge (CrazyGames v3 + Poki Hybrid) */
(function () {
  const SDK_VERSION = 'PlaySDK/1.0';
  const params = new URLSearchParams(window.location.search);
  const PARENT_ORIGIN = params.get('portal') || 'https://games.elkafi.app';
  const SESSION_ID = params.get('sid') || '';
  const GAME_ID = params.get('gid') || '';
  const VERSION_ID = params.get('vid') || '';
  const pending = new Map();

  let audioMuted = false;
  let muteListeners = [];

  function genId() {
    return (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now());
  }

  function send(module, action, payload = {}, timeoutMs = 15000) {
    return new Promise((resolve, reject) => {
      const reqId = genId();
      const timer = setTimeout(() => {
        pending.delete(reqId);
        reject({ code: 'timeout', message: 'Platform bridge response timed out' });
      }, timeoutMs);
      pending.set(reqId, { resolve, reject, timer });
      window.parent.postMessage(
        { sdk: SDK_VERSION, reqId, module, action, payload, sessionId: SESSION_ID, gameId: GAME_ID, versionId: VERSION_ID },
        PARENT_ORIGIN
      );
    });
  }

  window.addEventListener('message', (event) => {
    if (event.origin !== PARENT_ORIGIN) return;
    const msg = event.data;
    if (!msg || msg.sdk !== SDK_VERSION) return;

    if (msg.type === 'event' && msg.name === 'muteAudio') {
      audioMuted = Boolean(msg.payload && msg.payload.muted);
      muteListeners.forEach((fn) => { try { fn(audioMuted); } catch (_) {} });
      return;
    }

    if (msg.reqId && pending.has(msg.reqId)) {
      const { resolve, reject, timer } = pending.get(msg.reqId);
      clearTimeout(timer);
      pending.delete(msg.reqId);
      if (msg.error) reject(msg.error);
      else resolve(msg.result);
    }
  });

  // Prevent arrow keys / spacebar / wheel from scrolling parent portal
  window.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
      e.preventDefault();
    }
  });

  // Poki-style automated error forwarder
  function reportError(message, stack) {
    if (!GAME_ID) return;
    send('telemetry', 'error', { message: String(message).slice(0, 400), stack: String(stack || '').slice(0, 1200) }, 5000).catch(() => {});
  }
  window.addEventListener('error', (e) => reportError(e.message, e.error && e.error.stack));
  window.addEventListener('unhandledrejection', (e) => reportError(e.reason && e.reason.message || e.reason, e.reason && e.reason.stack));

  const PlaySDK = {
    version: SDK_VERSION,
    async init() {
      try {
        const res = await send('game', 'init', { ua: navigator.userAgent });
        if (res && typeof res.muteAudio === 'boolean') audioMuted = res.muteAudio;
        return res || { ok: true, environment: 'production' };
      } catch (err) {
        return { ok: false, environment: 'standalone', error: err };
      }
    },
    game: {
      loadingStart: () => send('game', 'loadingStart').catch(() => {}),
      loadingStop: () => send('game', 'loadingStop').catch(() => {}),
      gameplayStart: () => send('game', 'gameplayStart').catch(() => {}),
      gameplayStop: () => send('game', 'gameplayStop').catch(() => {}),
      isMuted: () => audioMuted,
      onMuteChange: (fn) => { if (typeof fn === 'function') muteListeners.push(fn); }
    },
    ad: {
      async requestBreak(type = 'midgame', hooks = {}) {
        try {
          if (hooks.onStart) hooks.onStart();
          const res = await send('ad', 'requestBreak', { type }, 25000);
          if (hooks.onFinish) hooks.onFinish(res);
          return res;
        } catch (err) {
          if (hooks.onFinish) hooks.onFinish({ shown: false, rewarded: false, error: err });
          return { shown: false, rewarded: false, error: err };
        }
      }
    },
    cloud: {
      get: () => send('cloud', 'get'),
      set: (data) => {
        const raw = JSON.stringify(data || {});
        if (raw.length > 65536) return Promise.reject({ code: 'quota_exceeded', message: 'Max save size is 64KB' });
        return send('cloud', 'set', { data });
      }
    },
    score: {
      submit: (score) => send('score', 'submit', { score: Number(score) })
    }
  };

  window.ElKafiPlaySDK = PlaySDK;
})();
