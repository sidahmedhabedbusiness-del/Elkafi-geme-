// src/layout.js — El-Kafi Games Clean Minimalist Shell (Zero Clutter, Mobile-First)
const ICONS = {
  logo: `<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="1.5" y="1.5" width="29" height="29" rx="9" fill="#141824" stroke="#d4a853" stroke-width="1.6"/><path d="M10.5 21.5v-11h10l-5.8 5.5 5.8 5.5" stroke="#d4a853" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5"/></svg>`,
  chat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
  code: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
  user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg>`,
  sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`
};

const escAttr = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

export function renderLayout({ title, active, bodyHtml, pageScript = '', ogTitle = '', ogImage = '', ogDescription = '', jsonLd = '' }) {
  const navItems = [
    { id: 'home', href: '/home', label: 'الرئيسية', icon: ICONS.home },
    { id: 'chat', href: '/chat', label: 'الدردشة', icon: ICONS.chat },
    { id: 'dev', href: '/dev', label: 'المطور', icon: ICONS.code },
    { id: 'account', href: '/account', label: 'حسابي', icon: ICONS.user }
  ];

  const desktopLinks = navItems.map((n) =>
    `<a class="nav-pill ${active === n.id ? 'active' : ''}" href="${n.href}" ${n.id === 'account' ? 'data-acc-link="1"' : ''}>${n.icon}<span>${n.label}</span></a>`
  ).join('');
  const mobileLinks = navItems.map((n) =>
    `<a class="dock-item ${active === n.id ? 'active' : ''}" href="${n.href}" ${n.id === 'account' ? 'data-acc-link="1"' : ''}>${n.icon}<span>${n.label}</span><i class="acc-dot"></i></a>`
  ).join('');

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl" data-theme="dark">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<meta name="theme-color" content="#090b10" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="mobile-web-app-capable" content="yes" />
<link rel="manifest" href="/manifest.webmanifest" />
<script src="https://telegram.org/js/telegram-web-app.js" defer></script>
<title>${escAttr(title)} — الكافي للألعاب</title>
${ogTitle ? `<meta property="og:title" content="${escAttr(ogTitle)}" /><meta name="twitter:title" content="${escAttr(ogTitle)}" />` : ''}
${ogDescription ? `<meta property="og:description" content="${escAttr(ogDescription)}" /><meta name="description" content="${escAttr(ogDescription)}" /><meta name="twitter:description" content="${escAttr(ogDescription)}" />` : ''}
${ogImage ? `<meta property="og:image" content="${escAttr(ogImage)}" /><meta name="twitter:image" content="${escAttr(ogImage)}" /><meta name="twitter:card" content="summary_large_image" />` : '<meta name="twitter:card" content="summary" />'}
<meta property="og:type" content="website" />
<meta property="og:site_name" content="الكافي للألعاب" />
${jsonLd ? `<script type="application/ld+json">${jsonLd}</script>` : ''}
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap" rel="stylesheet" />
<style>
  :root {
    --bg: #090b10;
    --surface: #12161f;
    --surface-2: #1a202e;
    --surface-3: #232b3d;
    --glass: rgba(11, 14, 21, 0.88);
    --border: rgba(255, 255, 255, 0.07);
    --border-strong: rgba(212, 168, 83, 0.42);
    --text: #f3f5f8;
    --muted: #8f9bb0;
    --accent: #d4a853;
    --accent-2: #f0cf82;
    --accent-soft: rgba(212, 168, 83, 0.13);
    --cyan: #38bdf8;
    --cyan-soft: rgba(56, 189, 248, 0.12);
    --ok: #34d399;
    --warn: #f59e0b;
    --danger: #f87171;
    --radius: 18px;
    --spring: cubic-bezier(0.22, 1, 0.36, 1);
  }
  [data-theme="light"] {
    --bg: #f6f7f9;
    --surface: #ffffff;
    --surface-2: #f0f2f5;
    --surface-3: #e5e8ef;
    --glass: rgba(255, 255, 255, 0.92);
    --border: rgba(15, 23, 42, 0.08);
    --border-strong: rgba(166, 118, 27, 0.36);
    --text: #0f172a;
    --muted: #5a6778;
    --accent: #a6761b;
    --accent-2: #c9922c;
    --accent-soft: rgba(166, 118, 27, 0.11);
    --cyan: #0284c7;
    --cyan-soft: rgba(2, 132, 199, 0.1);
  }
  html[data-font="lg"] { font-size: 17px; }
  html[data-font="xl"] { font-size: 18.5px; }
  html[data-saver="1"] * { animation: none !important; transition-duration: 0.01ms !important; }
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition-duration: 0.01ms !important; } }

  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
  html { width: 100%; overflow-x: clip; }
  body {
    font-family: 'Cairo', system-ui, -apple-system, sans-serif;
    background: var(--bg); color: var(--text); min-height: 100vh; width: 100%;
    overflow-x: clip; line-height: 1.55; padding-bottom: calc(92px + env(safe-area-inset-bottom, 0px));
  }
  :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

  .site-banner {
    display: none; align-items: center; justify-content: center; gap: 10px;
    padding: 7px 14px; font-size: 12.5px; font-weight: 800; color: #161106;
    background: linear-gradient(90deg, var(--accent), var(--accent-2));
  }
  .site-banner.show { display: flex; }
  .site-banner button { background: rgba(0,0,0,.14); border: 0; color: #161106; border-radius: 7px; padding: 2px 8px; cursor: pointer; font-weight: 800; font-family: inherit; }

  /* Ultra-clean minimalist header */
  .topbar {
    position: sticky; top: 0; z-index: 40;
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    padding: 12px 16px; background: var(--glass);
    backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
    border-bottom: 1px solid var(--border);
  }
  .brand { display: flex; align-items: center; gap: 9px; text-decoration: none; color: var(--text); font-weight: 900; font-size: 16px; white-space: nowrap; }
  .brand svg { width: 30px; height: 30px; flex-shrink: 0; }
  .desktop-nav { display: none; align-items: center; gap: 4px; }
  .nav-pill {
    display: inline-flex; align-items: center; gap: 7px; text-decoration: none;
    color: var(--muted); font-weight: 700; font-size: 13.5px; padding: 8px 14px;
    border-radius: 11px; transition: color .18s, background .18s; white-space: nowrap;
  }
  .nav-pill svg { width: 16px; height: 16px; }
  .nav-pill:hover { color: var(--text); background: var(--surface); }
  .nav-pill.active { color: var(--accent); background: var(--accent-soft); }

  .top-actions { display: flex; align-items: center; gap: 8px; }
  .icon-btn {
    width: 38px; height: 38px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center;
    background: var(--surface); border: 1px solid var(--border); color: var(--text); cursor: pointer;
    transition: border-color .18s, transform .15s;
  }
  .icon-btn:hover { border-color: var(--border-strong); }
  .icon-btn:active { transform: scale(.94); }
  .icon-btn svg { width: 18px; height: 18px; }

  .btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 7px;
    border: 1px solid transparent; border-radius: 12px; padding: 10px 18px;
    font-family: inherit; font-weight: 800; font-size: 13.5px; cursor: pointer;
    text-decoration: none; transition: transform .15s, opacity .15s, border-color .15s; white-space: nowrap;
  }
  .btn:active { transform: scale(.96); }
  .btn:disabled { opacity: .5; cursor: not-allowed; }
  .btn-primary { background: linear-gradient(135deg, var(--accent), var(--accent-2)); color: #161106; }
  .btn-cyan { background: var(--cyan-soft); color: var(--cyan); border-color: rgba(56,189,248,.32); }
  .btn-soft { background: var(--surface-2); color: var(--text); border-color: var(--border); }
  .btn-soft:hover { border-color: var(--border-strong); }
  .btn-danger { background: rgba(248,113,113,.13); color: var(--danger); border-color: rgba(248,113,113,.3); }
  .btn-ok { background: rgba(52,211,153,.13); color: var(--ok); border-color: rgba(52,211,153,.3); }
  .btn-sm { padding: 7px 13px; font-size: 12.5px; border-radius: 10px; }
  .btn-xs { padding: 5px 10px; font-size: 11.5px; border-radius: 8px; }

  .page-shell { max-width: 1120px; margin: 0 auto; padding: 18px 16px 32px; }
  .card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 16px; }
  .kpi-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 14px; }
  @media (min-width: 720px) { .kpi-grid { grid-template-columns: repeat(4, 1fr); } }
  .kpi { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 13px 14px; }
  .kpi-val { font-size: 22px; font-weight: 900; color: var(--accent); line-height: 1.2; }
  .kpi-lbl { font-size: 11.5px; color: var(--muted); font-weight: 700; margin-top: 2px; }

  .prog-track { width: 100%; height: 7px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .prog-fill { height: 100%; background: linear-gradient(90deg, var(--accent), var(--accent-2)); border-radius: 999px; }

  .field { margin-bottom: 12px; }
  .field label { display: block; font-size: 12.5px; font-weight: 700; color: var(--muted); margin-bottom: 5px; }
  .input, .textarea, .select {
    width: 100%; background: var(--surface-2); border: 1px solid var(--border); color: var(--text);
    border-radius: 12px; padding: 10px 13px; font-family: inherit; font-size: 14px; outline: none;
  }
  .input:focus, .textarea:focus, .select:focus { border-color: var(--accent); }
  .textarea { min-height: 84px; resize: vertical; }
  .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .grid-2 { display: grid; grid-template-columns: 1fr; gap: 12px; }
  @media (min-width: 760px) { .grid-2 { grid-template-columns: 1fr 1fr; } }
  .grid-3 { display: grid; grid-template-columns: 1fr; gap: 12px; }
  @media (min-width: 720px) { .grid-3 { grid-template-columns: repeat(3, 1fr); } }

  .badge { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 800; padding: 3px 9px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface-2); color: var(--muted); white-space: nowrap; }
  .badge-gold { color: var(--accent); background: var(--accent-soft); border-color: var(--border-strong); }
  .badge-cyan { color: var(--cyan); background: var(--cyan-soft); border-color: rgba(56,189,248,.32); }
  .badge-ok { color: var(--ok); background: rgba(52,211,153,.13); border-color: rgba(52,211,153,.3); }
  .badge-warn { color: var(--warn); background: rgba(245,158,11,.13); border-color: rgba(245,158,11,.3); }
  .badge-danger { color: var(--danger); background: rgba(248,113,113,.13); border-color: rgba(248,113,113,.3); }

  .tabs { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 4px; margin-bottom: 14px; scrollbar-width: none; }
  .tabs::-webkit-scrollbar { display: none; }
  .tab-btn {
    border: 1px solid var(--border); background: transparent; color: var(--muted);
    font-family: inherit; font-weight: 800; font-size: 12.5px; padding: 8px 14px; border-radius: 11px;
    cursor: pointer; white-space: nowrap;
  }
  .tab-btn.active { background: var(--accent-soft); color: var(--accent); border-color: var(--border-strong); }
  .tab-panel { display: none; }
  .tab-panel.active { display: block; }

  .empty { text-align: center; padding: 26px 12px; color: var(--muted); font-weight: 700; font-size: 13.5px; }
  .skel { background: var(--surface-2); border-radius: 14px; opacity: .7; }

  .toast {
    position: fixed; left: 50%; bottom: 88px; transform: translateX(-50%) translateY(14px); z-index: 120;
    background: var(--surface-2); color: var(--text); border: 1px solid var(--border-strong);
    padding: 9px 18px; border-radius: 12px; font-size: 13px; font-weight: 800;
    opacity: 0; pointer-events: none; transition: opacity .2s, transform .2s; max-width: 92vw; text-align: center;
  }
  .toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }

  .modal-bg { position: fixed; inset: 0; z-index: 95; background: rgba(5,7,12,.76); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); display: none; align-items: center; justify-content: center; padding: 14px; }
  .modal-bg.open { display: flex; }
  .modal-box { width: 100%; max-width: 500px; background: var(--surface); border: 1px solid var(--border); border-radius: 20px; padding: 18px; max-height: 86vh; overflow-y: auto; }
  .search-hit { display: flex; align-items: center; gap: 11px; padding: 9px; border-radius: 12px; text-decoration: none; color: var(--text); }
  .search-hit:hover { background: var(--surface-2); }
  .search-hit img, .search-hit .sh-ph { width: 54px; height: 36px; border-radius: 8px; object-fit: cover; background: var(--surface-2); flex-shrink: 0; display: flex; align-items: center; justify-content: center; }

  /* Clean Bottom Navigation Bar (Full-width native app feel) */
  .mobile-dock {
    position: fixed; left: 0; right: 0; bottom: 0; z-index: 45;
    display: grid; grid-template-columns: repeat(4, 1fr);
    padding: 6px 8px calc(8px + env(safe-area-inset-bottom, 0px));
    background: var(--glass); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
    border-top: 1px solid var(--border);
  }
  .dock-item {
    position: relative; display: flex; flex-direction: column; align-items: center; gap: 2px;
    padding: 6px 4px; border-radius: 12px; text-decoration: none;
    color: var(--muted); font-size: 11px; font-weight: 700;
  }
  .dock-item svg { width: 20px; height: 20px; }
  .dock-item.active { color: var(--accent); }
  .acc-dot { display: none; position: absolute; top: 5px; left: calc(50% - 14px); width: 7px; height: 7px; border-radius: 50%; background: var(--danger); }
  .has-unread .acc-dot { display: block; }

  @media (min-width: 820px) {
    body { padding-bottom: 36px; }
    .desktop-nav { display: flex; }
    .mobile-dock { display: none; }
    .toast { bottom: 28px; }
  }
</style>
</head>
<body>
<div class="site-banner" id="siteBanner"><span id="siteBannerText"></span><button type="button" id="siteBannerClose">×</button></div>

<header class="topbar">
  <a class="brand" href="/home">${ICONS.logo}<span>الكافي للألعاب</span></a>
  <nav class="desktop-nav" aria-label="التنقل">${desktopLinks}</nav>
  <div class="top-actions">
    <button class="icon-btn" id="searchOpenBtn" type="button" aria-label="بحث">${ICONS.search}</button>
    <button class="icon-btn" id="themeToggle" type="button" aria-label="تبديل المظهر">${ICONS.sun}</button>
  </div>
</header>

<main class="page-shell">${bodyHtml}</main>

<div class="modal-bg" id="searchModal" role="dialog" aria-modal="true" aria-label="بحث">
  <div class="modal-box">
    <div class="row" style="margin-bottom:10px;justify-content:space-between;">
      <strong style="font-size:15px;">ابحث عن لعبة</strong>
      <button class="btn btn-soft btn-xs" type="button" id="searchCloseBtn">إغلاق</button>
    </div>
    <input class="input" id="globalSearchInput" type="search" placeholder="اسم اللعبة..." autocomplete="off" />
    <div id="globalSearchResults" style="margin-top:10px;display:flex;flex-direction:column;gap:4px;"></div>
  </div>
</div>

<nav class="mobile-dock" aria-label="التنقل السفلي">${mobileLinks}</nav>
<div class="toast" id="toast" role="status" aria-live="polite"></div>

<script>
  (function () {
    const savedTheme = localStorage.getItem('ekg_theme');
    if (savedTheme === 'light' || savedTheme === 'dark') document.documentElement.dataset.theme = savedTheme;
    if (localStorage.getItem('ekg_saver') === '1') document.documentElement.dataset.saver = '1';
    const fontScale = localStorage.getItem('ekg_font_scale');
    if (fontScale) document.documentElement.dataset.font = fontScale;

    document.getElementById('themeToggle').addEventListener('click', function () {
      const n = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = n;
      localStorage.setItem('ekg_theme', n);
    });

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    window.ekgToast = function (msg) {
      const el = document.getElementById('toast');
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(window.__ekgToastT);
      window.__ekgToastT = setTimeout(() => el.classList.remove('show'), 2800);
    };

    window.ekgEsc = function (s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    };

    window.ekgTimeAgo = function (sec) {
      if (!sec) return '';
      const diff = Math.max(0, Math.floor(Date.now() / 1000) - Number(sec));
      if (diff < 60) return 'الآن';
      if (diff < 3600) return 'منذ ' + Math.floor(diff / 60) + ' د';
      if (diff < 86400) return 'منذ ' + Math.floor(diff / 3600) + ' س';
      return 'منذ ' + Math.floor(diff / 86400) + ' ي';
    };

    window.ekgSafeHref = function (raw) {
      const s = String(raw || '').trim();
      if (!s) return '#';
      if (s.startsWith('/') && !s.startsWith('//')) return s;
      try { const u = new URL(s); return (u.protocol === 'https:' || u.protocol === 'http:') ? u.toString() : '#'; } catch { return '#'; }
    };

    window.ekgApi = async function (path, opts) {
      opts = opts || {};
      let res;
      try {
        res = await fetch(path, {
          method: opts.method || 'GET',
          credentials: 'same-origin',
          headers: opts.isForm ? {} : { 'Content-Type': 'application/json' },
          body: opts.isForm ? opts.body : (opts.body ? JSON.stringify(opts.body) : undefined)
        });
      } catch {
        const err = new Error('تحقق من الاتصال بالإنترنت وحاول مجدداً.');
        err.code = 'network';
        throw err;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const err = new Error((data && data.error && data.error.message) || ('حدث خطأ (' + res.status + ')'));
        err.status = res.status;
        throw err;
      }
      return data;
    };

    window.ekgAuthReady = window.ekgApi('/api/auth/me').then((d) => {
      window.ekgUser = d.user || null;
      if (window.ekgUser && Number(window.ekgUser.unreadNotifications || 0) > 0) {
        document.querySelectorAll('[data-acc-link]').forEach((el) => el.classList.add('has-unread'));
      }
      return window.ekgUser;
    }).catch(() => { window.ekgUser = null; return null; });

    // Telegram Mini App auto-init & seamless login
    (function initTgMiniApp() {
      function run() {
        const tg = window.Telegram && window.Telegram.WebApp;
        if (!tg || !tg.initData) return;
        try { tg.ready(); tg.expand(); } catch {}
        window.ekgAuthReady.then(async (u) => {
          if (u) return;
          if (sessionStorage.getItem('ekg_tg_tried') === '1') return;
          sessionStorage.setItem('ekg_tg_tried', '1');
          try {
            const res = await window.ekgApi('/api/auth/telegram-webapp', { method: 'POST', body: { initData: tg.initData } });
            if (res && res.user) location.reload();
          } catch {}
        });
      }
      if (window.Telegram && window.Telegram.WebApp) run();
      else window.addEventListener('load', run, { once: true });
    })();

    try {
      const rq = new URLSearchParams(location.search).get('ref');
      if (rq && /^[A-Za-z0-9]{4,16}$/.test(rq)) localStorage.setItem('ekg_ref_code', rq.toUpperCase());
    } catch {}

    window.ekgFeaturesReady = window.ekgApi('/api/features').then((f) => {
      window.ekgFeatures = f;
      if (f && f.announcement && localStorage.getItem('ekg_banner_hide') !== f.announcement) {
        document.getElementById('siteBannerText').textContent = f.announcement;
        document.getElementById('siteBanner').classList.add('show');
      }
      return f;
    }).catch(() => ({}));
    document.getElementById('siteBannerClose').addEventListener('click', () => {
      const txt = document.getElementById('siteBannerText').textContent;
      if (txt) localStorage.setItem('ekg_banner_hide', txt);
      document.getElementById('siteBanner').classList.remove('show');
    });

    // Search Modal
    const sModal = document.getElementById('searchModal');
    const sInput = document.getElementById('globalSearchInput');
    const sRes = document.getElementById('globalSearchResults');
    let searchCache = null;
    async function openSearch() {
      sModal.classList.add('open');
      setTimeout(() => sInput.focus(), 40);
      if (!searchCache) {
        const d = await window.ekgApi('/api/games').catch(() => ({ games: [] }));
        searchCache = d.games || [];
      }
      renderSearchHits('');
    }
    function renderSearchHits(q) {
      q = (q || '').trim().toLowerCase();
      const hits = (searchCache || []).filter((g) => !q || (g.title_ar || '').toLowerCase().includes(q) || (g.title_en || '').toLowerCase().includes(q)).slice(0, 12);
      if (!hits.length) { sRes.innerHTML = '<div class="empty">لا توجد نتائج</div>'; return; }
      sRes.innerHTML = hits.map((g) =>
        '<a class="search-hit" href="/play?game=' + encodeURIComponent(g.id) + '">' +
        (g.thumbnail_url ? '<img src="' + window.ekgEsc(g.thumbnail_url) + '" alt="" loading="lazy" />' : '<span class="sh-ph">🎮</span>') +
        '<div style="min-width:0;flex:1;"><div style="font-weight:800;font-size:14px;">' + window.ekgEsc(g.title_ar) + '</div>' +
        '<div style="font-size:11.5px;color:var(--muted);">' + (g.plays_count || 0) + ' جلسة</div></div></a>'
      ).join('');
    }
    document.getElementById('searchOpenBtn').addEventListener('click', openSearch);
    document.getElementById('searchCloseBtn').addEventListener('click', () => sModal.classList.remove('open'));
    sModal.addEventListener('click', (e) => { if (e.target === sModal) sModal.classList.remove('open'); });
    sInput.addEventListener('input', () => renderSearchHits(sInput.value));
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
      if (e.key === 'Escape') sModal.classList.remove('open');
    });
  })();
</script>
${pageScript ? `<script>${pageScript}</script>` : ''}
</body>
</html>`;
}
