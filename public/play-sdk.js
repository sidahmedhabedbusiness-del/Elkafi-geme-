/* El-Kafi PlaySDK v3.0 — Official HTML5 Game SDK for games.elkafi.app / play.elkafi.app
 * Usage inside your game <head>:
 *   <script src="https://games.elkafi.app/play-sdk.js"></script>
 * Features (backward-compatible with v1.0 & v2.0):
 *   Lifecycle, Midgame/Rewarded Ads, Automatic Crash Telemetry, Real D1 Multi-Slot Cloud Saves,
 *   Anti-Cheat Leaderboards, Score Challenges, Achievements, Audio Mute Bridge,
 *   Multi-Touch Virtual Gamepad (D-Pad + A/B/Space), Haptics, Sitelock, Safe Origin Messaging.
 */
(function () {
  'use strict';
  if (window.ElKafiPlaySDK && window.ElKafiPlaySDK.isV3) return;

  const SDK_VERSION = 'PlaySDK/3.0';
  const LEGACY_V2 = 'PlaySDK/2.0';
  const LEGACY_V1 = 'PlaySDK/1.0';
  const params = new URLSearchParams(window.location.search);
  const PARENT_ORIGIN = params.get('portal') || 'https://games.elkafi.app';
  const SESSION_ID = params.get('sid') || '';
  const GAME_ID = params.get('gid') || '';
  const VERSION_ID = params.get('vid') || '';
  const IS_SANDBOX = params.get('mode') === 'sandbox';
  const ALLOWED_HOSTS = ['elkafi.app', 'localhost', '127.0.0.1'];

  const safeTargetOrigin = (function () {
    try {
      var u = new URL(PARENT_ORIGIN);
      if (u.protocol === 'https:' || u.protocol === 'http:') return u.origin;
    } catch (_) {}
    return '*';
  })();

  const pending = new Map();
  const seenErrors = new Set();
  const muteListeners = [];
  const pauseListeners = [];
  const resumeListeners = [];
  const resizeListeners = [];
  const keyListeners = [];

  let audioMuted = false;
  let paused = false;
  let debugMode = IS_SANDBOX || params.get('debug') === '1';
  let errorCount = 0;
  let lastErrorAt = 0;
  const sessionStartMs = Date.now();

  function log() {
    if (!debugMode || !window.console) return;
    var args = Array.prototype.slice.call(arguments);
    args.unshift('[ElKafi PlaySDK v3]');
    console.log.apply(console, args);
  }

  function genId() {
    return (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2) + Date.now().toString(36);
  }

  function hasParent() {
    try { return window.parent && window.parent !== window; } catch (_) { return false; }
  }

  function send(module, action, payload, timeoutMs) {
    payload = payload || {};
    timeoutMs = timeoutMs || 15000;
    if (!hasParent()) {
      log('Standalone call:', module + '.' + action, payload);
      return Promise.resolve({ ok: true, standalone: true, shown: false, rewarded: false });
    }
    return new Promise(function (resolve, reject) {
      var reqId = genId();
      var timer = setTimeout(function () {
        pending.delete(reqId);
        reject({ code: 'timeout', message: 'El-Kafi platform bridge timed out' });
      }, timeoutMs);
      pending.set(reqId, { resolve: resolve, reject: reject, timer: timer });
      try {
        window.parent.postMessage({
          sdk: SDK_VERSION,
          reqId: reqId,
          module: module,
          action: action,
          payload: payload,
          sessionId: SESSION_ID,
          gameId: GAME_ID,
          versionId: VERSION_ID
        }, safeTargetOrigin);
      } catch (err) {
        clearTimeout(timer);
        pending.delete(reqId);
        reject({ code: 'post_failed', message: String(err && err.message || err) });
      }
    });
  }

  function dispatchKey(eventType, key, code) {
    if (!key) return;
    var evCode = code || (key === ' ' ? 'Space' : key);
    var target = document.activeElement && document.activeElement !== document.body ? document.activeElement : window;
    try {
      var ev = new KeyboardEvent(eventType, { key: key, code: evCode, bubbles: true, cancelable: true });
      target.dispatchEvent(ev);
      if (target !== window) window.dispatchEvent(ev);
      if (document !== target) document.dispatchEvent(ev);
    } catch (_) {}
    keyListeners.forEach(function (fn) { try { fn(eventType, key, evCode); } catch (_) {} });
  }

  function setMute(next) {
    audioMuted = Boolean(next);
    log('Mute changed:', audioMuted);
    muteListeners.forEach(function (fn) { try { fn(audioMuted); } catch (_) {} });
  }

  function setPaused(next) {
    paused = Boolean(next);
    var list = paused ? pauseListeners : resumeListeners;
    list.forEach(function (fn) { try { fn(); } catch (_) {} });
  }

  function isTrustedEventOrigin(origin) {
    if (!origin || origin === 'null') return false;
    if (safeTargetOrigin !== '*' && origin === safeTargetOrigin) return true;
    try {
      var h = new URL(origin).hostname.toLowerCase();
      return ALLOWED_HOSTS.some(function (a) { return h === a || h.endsWith('.' + a); });
    } catch (_) {
      return false;
    }
  }

  window.addEventListener('message', function (event) {
    if (hasParent() && !isTrustedEventOrigin(event.origin)) return;
    var msg = event.data;
    if (!msg || typeof msg !== 'object') return;

    // Virtual Gamepad & quick mute bridge from El-Kafi player toolbar
    if (msg.type === 'elkafi:mute') { setMute(msg.muted); return; }
    if (msg.type === 'elkafi:key') { dispatchKey(msg.event || 'keydown', msg.key, msg.code); return; }

    if (msg.sdk !== SDK_VERSION && msg.sdk !== LEGACY_V3 && msg.sdk !== LEGACY_V2 && msg.sdk !== LEGACY_V1) return;

    if (msg.type === 'event') {
      if (msg.name === 'muteAudio') setMute(msg.payload && msg.payload.muted);
      else if (msg.name === 'pause') setPaused(true);
      else if (msg.name === 'resume') setPaused(false);
      else if (msg.name === 'key') dispatchKey(msg.payload && msg.payload.event, msg.payload && msg.payload.key, msg.payload && msg.payload.code);
      return;
    }

    if (msg.reqId && pending.has(msg.reqId)) {
      var entry = pending.get(msg.reqId);
      clearTimeout(entry.timer);
      pending.delete(msg.reqId);
      if (msg.error) entry.reject(msg.error);
      else entry.resolve(msg.result);
    }
  });

  window.addEventListener('resize', function () {
    resizeListeners.forEach(function (fn) {
      try { fn({ width: window.innerWidth, height: window.innerHeight }); } catch (_) {}
    });
  });

  window.addEventListener('wheel', function (e) { if (hasParent()) e.preventDefault(); }, { passive: false });
  window.addEventListener('keydown', function (e) {
    if (hasParent() && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].indexOf(e.key) !== -1) {
      e.preventDefault();
    }
  });

  // Deduplicated & rate-limited crash reporter
  function reportError(message, source, line, col, stack) {
    var text = String(message || 'Unknown error').slice(0, 300);
    var key = text + '|' + (source || '') + '|' + (line || 0);
    var now = Date.now();
    if (seenErrors.has(key)) return Promise.resolve({ skipped: 'duplicate' });
    if (errorCount >= 12 || (now - lastErrorAt) < 1000) return Promise.resolve({ skipped: 'rate_limit' });
    seenErrors.add(key);
    errorCount++;
    lastErrorAt = now;
    log('Reporting error:', text, source, line);
    return send('telemetry', 'error', {
      message: text,
      source: String(source || '').slice(0, 180),
      line: Number(line || 0),
      col: Number(col || 0),
      stack: String(stack || '').slice(0, 1000)
    }, 5000).catch(function () { return { ok: false }; });
  }

  window.addEventListener('error', function (e) {
    reportError(e.message, e.filename, e.lineno, e.colno, e.error && e.error.stack);
  });
  window.addEventListener('unhandledrejection', function (e) {
    var r = e.reason;
    reportError((r && r.message) || r, 'Promise', 0, 0, r && r.stack);
  });

  function isAllowedOrigin() {
    if (!hasParent()) return true;
    try {
      var ref = document.referrer || PARENT_ORIGIN;
      var host = new URL(ref).hostname.toLowerCase();
      return ALLOWED_HOSTS.some(function (h) { return host === h || host.endsWith('.' + h); });
    } catch (_) {
      return true;
    }
  }

  var localPrefix = 'ekg_save_' + (GAME_ID || 'local') + '_';

  var PlaySDK = {
    version: SDK_VERSION,
    isV2: true,
    isV3: true,
    isV31: true,

    async init(opts) {
      opts = opts || {};
      if (typeof opts.debug === 'boolean') debugMode = opts.debug;
      log('Initializing...', { gameId: GAME_ID, sandbox: IS_SANDBOX, allowed: isAllowedOrigin() });
      try {
        var res = await send('game', 'init', {
          ua: navigator.userAgent,
          width: window.innerWidth,
          height: window.innerHeight,
          sitelockOk: isAllowedOrigin()
        }, 8000);
        if (res && typeof res.muteAudio === 'boolean') setMute(res.muteAudio);
        return Object.assign({
          ok: true,
          environment: IS_SANDBOX ? 'sandbox' : (hasParent() ? 'production' : 'standalone'),
          gameId: GAME_ID,
          sessionId: SESSION_ID,
          isMobile: /mobile|android|iphone|ipad/i.test(navigator.userAgent || ''),
          sitelockOk: isAllowedOrigin()
        }, res || {});
      } catch (err) {
        return { ok: false, environment: 'standalone', error: err };
      }
    },

    game: {
      loadingStart: function () { return send('game', 'loadingStart').catch(function () {}); },
      loadingStop: function () { return send('game', 'loadingStop').catch(function () {}); },
      loadingFinished: function () { return send('game', 'loadingStop').catch(function () {}); },
      gameplayStart: function () { return send('game', 'gameplayStart').catch(function () {}); },
      gameplayStop: function () { return send('game', 'gameplayStop').catch(function () {}); },
      happyTime: function (intensity) { return send('game', 'happyTime', { intensity: Number(intensity || 1) }).catch(function () {}); },
      getSessionDuration: function () { return Math.floor((Date.now() - sessionStartMs) / 1000); },
      isMuted: function () { return audioMuted; },
      isPaused: function () { return paused; },
      onMuteChange: function (fn) { if (typeof fn === 'function') muteListeners.push(fn); },
      onPause: function (fn) { if (typeof fn === 'function') pauseListeners.push(fn); },
      onResume: function (fn) { if (typeof fn === 'function') resumeListeners.push(fn); },
      onResize: function (fn) { if (typeof fn === 'function') resizeListeners.push(fn); }
    },

    input: {
      onKey: function (fn) { if (typeof fn === 'function') keyListeners.push(fn); }
    },

    ad: {
      async requestBreak(type, hooks) {
        type = type === 'rewarded' ? 'rewarded' : 'midgame';
        hooks = hooks || {};
        setPaused(true);
        if (hooks.onStart) try { hooks.onStart(); } catch (_) {}
        try {
          var res = await send('ad', 'requestBreak', { type: type }, 35000);
          var out = res || { shown: false, rewarded: false };
          setPaused(false);
          if (hooks.onFinish) try { hooks.onFinish(out); } catch (_) {}
          return out;
        } catch (err) {
          setPaused(false);
          var fail = { shown: false, rewarded: false, error: err };
          if (hooks.onFinish) try { hooks.onFinish(fail); } catch (_) {}
          return fail;
        }
      },
      commercialBreak: function (hooks) { return PlaySDK.ad.requestBreak('midgame', hooks); },
      rewardedBreak: function (hooks) { return PlaySDK.ad.requestBreak('rewarded', hooks); }
    },

    telemetry: {
      reportError: reportError,
      event: function (name, data) {
        return send('telemetry', 'event', { name: String(name || '').slice(0, 60), data: data || {} }, 5000).catch(function () {});
      }
    },

    cloud: {
      async get(slot) {
        slot = String(slot || 'default').slice(0, 32);
        try {
          var res = await send('cloud', 'get', { slot: slot }, 7000);
          if (res && res.data !== undefined && res.data !== null) {
            try { localStorage.setItem(localPrefix + slot, JSON.stringify(res.data)); } catch (_) {}
            return res.data;
          }
        } catch (_) {}
        try {
          var raw = localStorage.getItem(localPrefix + slot);
          return raw ? JSON.parse(raw) : null;
        } catch (_) { return null; }
      },
      async set(data, slot) {
        slot = String(slot || 'default').slice(0, 32);
        var raw = JSON.stringify(data === undefined ? null : data);
        if (raw.length > 65536) return Promise.reject({ code: 'quota_exceeded', message: 'Max save size is 64KB' });
        try { localStorage.setItem(localPrefix + slot, raw); } catch (_) {}
        return send('cloud', 'set', { slot: slot, data: data }, 7000).catch(function () { return { ok: true, localOnly: true }; });
      },
      async remove(slot) {
        slot = String(slot || 'default').slice(0, 32);
        try { localStorage.removeItem(localPrefix + slot); } catch (_) {}
        return send('cloud', 'remove', { slot: slot }, 7000).catch(function () { return { ok: true }; });
      }
    },

    score: {
      submit: function (score) {
        var n = Math.max(0, Number(score) || 0);
        try {
          var prev = Number(localStorage.getItem(localPrefix + 'best_score') || 0);
          if (n > prev) localStorage.setItem(localPrefix + 'best_score', String(n));
        } catch (_) {}
        return send('score', 'submit', { score: n, sessionId: SESSION_ID }).catch(function (err) {
          if (err && (err.code === 'auth_required' || /401|دخول/.test(String(err.message || '')))) {
            PlaySDK.ui.toast('سجّل الدخول لحفظ نتيجتك في لوحة الصدارة!');
          }
          return { ok: true, localOnly: true, score: n };
        });
      },
      getLocalBest: function () {
        try { return Number(localStorage.getItem(localPrefix + 'best_score') || 0); } catch (_) { return 0; }
      },
      getLeaderboard: function () { return send('score', 'leaderboard', {}); },
      openChallenge: function (score) { return send('challenge', 'open', { score: Number(score || 0) }); }
    },

    achievements: {
      list: function () { return send('achievements', 'list', {}, 6000).catch(function () { return { achievements: [] }; }); },
      listGame: function () { return send('achievements', 'listGame', {}, 6000).catch(function () { return { achievements: [] }; }); },
      unlock: function (code) { return send('achievements', 'unlock', { code: String(code || '').slice(0, 48) }, 6000); }
    },

    user: {
      getInfo: function () { return send('user', 'getInfo', {}, 5000).catch(function () { return null; }); }
    },

    ui: {
      toast: function (message) { return send('ui', 'toast', { message: String(message || '').slice(0, 140) }, 3000).catch(function () {}); },
      requestFullscreen: function () { return send('ui', 'fullscreen', {}, 3000).catch(function () {}); },
      vibrate: function (ms) {
        try { if (navigator.vibrate) navigator.vibrate(Math.min(200, Math.max(10, Number(ms || 30)))); } catch (_) {}
      }
    },

    env: {
      isAllowedOrigin: isAllowedOrigin,
      isSandbox: IS_SANDBOX,
      gameId: GAME_ID,
      versionId: VERSION_ID,
      sessionId: SESSION_ID
    }
  };

  window.ElKafiPlaySDK = PlaySDK;
  if (hasParent() && !window.__EKG_MANUAL_INIT) {
    PlaySDK.init();
  }
})();
