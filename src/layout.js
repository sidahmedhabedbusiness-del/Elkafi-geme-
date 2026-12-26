// src/layout.js — El-Kafi Games v6 Studio Shell (Notifications + PWA Install + Search Palette + Smart Chat + Safe Helpers)
const ICONS = {
  logo: `<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="1.5" y="1.5" width="29" height="29" rx="9" fill="#14161d" stroke="#d4a853" stroke-width="1.6"/><path d="M10.5 21.5v-11h10l-5.8 5.5 5.8 5.5" stroke="#d4a853" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5"/></svg>`,
  chat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
  code: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
  user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg>`,
  bell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
  sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`
};

const escAttr = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

export function renderLayout({ title, active, bodyHtml, pageScript = '', ogTitle = '', ogImage = '', ogDescription = '', jsonLd = '', hideChatFab = false }) {
  const navItems = [
    { id: 'home', href: '/home', label: 'الرئيسية', icon: ICONS.home },
    { id: 'chat', href: '/chat', label: 'الدردشة', icon: ICONS.chat },
    { id: 'dev', href: '/dev', label: 'المطور', icon: ICONS.code },
    { id: 'account', href: '/account', label: 'الحساب', icon: ICONS.user }
  ];

  const desktopLinks = navItems.map((n) =>
    `<a class="nav-pill ${active === n.id ? 'active' : ''}" href="${n.href}">${n.icon}<span>${n.label}</span></a>`
  ).join('');
  const mobileLinks = navItems.map((n) =>
    `<a class="dock-item ${active === n.id ? 'active' : ''}" href="${n.href}">${n.icon}<span>${n.label}</span></a>`
  ).join('');

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl" data-theme="dark">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<meta name="theme-color" content="#07090e" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="mobile-web-app-capable" content="yes" />
<link rel="manifest" href="/manifest.webmanifest" />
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
    --bg: #06080d;
    --surface: #10141f;
    --surface-2: #181f2f;
    --surface-3: #20293d;
    --glass: rgba(12, 16, 26, 0.84);
    --border: rgba(255, 255, 255, 0.08);
    --border-strong: rgba(212, 168, 83, 0.42);
    --text: #f4f6f9;
    --muted: #98a2b3;
    --accent: #d4a853;
    --accent-2: #f4d382;
    --accent-soft: rgba(212, 168, 83, 0.14);
    --cyan: #38bdf8;
    --cyan-soft: rgba(56, 189, 248, 0.13);
    --ok: #34d399;
    --warn: #f59e0b;
    --danger: #f87171;
    --radius: 20px;
    --spring: cubic-bezier(0.22, 1, 0.36, 1);
  }
  [data-theme="light"] {
    --bg: #f4f6fa;
    --surface: #ffffff;
    --surface-2: #edf0f6;
    --surface-3: #e2e7f0;
    --glass: rgba(255, 255, 255, 0.9);
    --border: rgba(15, 23, 42, 0.09);
    --border-strong: rgba(166, 118, 27, 0.38);
    --text: #0f172a;
    --muted: #526071;
    --accent: #a6761b;
    --accent-2: #c9922c;
    --accent-soft: rgba(166, 118, 27, 0.12);
    --cyan: #0284c7;
    --cyan-soft: rgba(2, 132, 199, 0.1);
  }
  html[data-font="lg"] { font-size: 17.5px; }
  html[data-font="xl"] { font-size: 19px; }
  html[data-saver="1"] .ambient, html[data-saver="1"] * { animation: none !important; transition-duration: 0.01ms !important; }
  @media (prefers-reduced-motion: reduce) { .ambient, * { animation: none !important; transition-duration: 0.01ms !important; } }

  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
  html { width: 100%; max-width: 100%; overflow-x: clip; }
  body {
    font-family: 'Cairo', system-ui, -apple-system, sans-serif;
    background: var(--bg); color: var(--text); min-height: 100vh; width: 100%; max-width: 100%;
    overflow-x: clip; line-height: 1.6; padding-bottom: calc(110px + env(safe-area-inset-bottom, 0px));
  }
  :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .ambient { position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden; }
  .ambient::before, .ambient::after {
    content: ''; position: absolute; border-radius: 50%; filter: blur(100px); opacity: 0.14;
    animation: drift 20s ease-in-out infinite alternate;
  }
  .ambient::before { width: 440px; height: 440px; top: -150px; right: -100px; background: radial-gradient(circle, var(--accent) 0%, transparent 70%); }
  .ambient::after { width: 400px; height: 400px; bottom: -120px; left: -120px; background: radial-gradient(circle, var(--cyan) 0%, transparent 72%); animation-duration: 24s; animation-direction: alternate-reverse; }
  @keyframes drift { from { transform: translate3d(0,0,0) scale(1); } to { transform: translate3d(-34px,30px,0) scale(1.1); } }

  .site-banner {
    display: none; position: relative; z-index: 45; align-items: center; justify-content: center; gap: 10px;
    padding: 8px 14px; font-size: 12.5px; font-weight: 800; color: #161106;
    background: linear-gradient(90deg, var(--accent), var(--accent-2));
  }
  .site-banner.show { display: flex; }
  .site-banner button { background: rgba(0,0,0,.14); border: 0; color: #161106; border-radius: 8px; padding: 2px 9px; cursor: pointer; font-weight: 800; font-family: inherit; }

  .install-bar {
    display: none; position: relative; z-index: 44; align-items: center; justify-content: space-between; gap: 10px;
    padding: 9px 14px; background: var(--surface-2); border-bottom: 1px solid var(--border-strong); font-size: 12.5px; font-weight: 700;
  }
  .install-bar.show { display: flex; }

  .topbar {
    position: sticky; top: 0; z-index: 40; width: 100%; max-width: 100%;
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
    padding: 10px 14px; background: var(--glass);
    backdrop-filter: blur(18px) saturate(150%); -webkit-backdrop-filter: blur(18px) saturate(150%);
    border-bottom: 1px solid var(--border);
  }
  .brand { display: flex; align-items: center; gap: 8px; text-decoration: none; color: var(--text); font-weight: 900; font-size: 15.5px; white-space: nowrap; min-width: 0; }
  .brand span { overflow: hidden; text-overflow: ellipsis; }
  .brand svg { width: 31px; height: 31px; flex-shrink: 0; }
  .desktop-nav { display: none; align-items: center; gap: 6px; }
  .nav-pill {
    display: inline-flex; align-items: center; gap: 7px; text-decoration: none;
    color: var(--muted); font-weight: 700; font-size: 13px; padding: 8px 14px;
    border-radius: 12px; border: 1px solid transparent; transition: all .22s var(--spring); white-space: nowrap;
  }
  .nav-pill svg { width: 16px; height: 16px; }
  .nav-pill:hover { color: var(--text); background: var(--surface-2); }
  .nav-pill.active { color: var(--accent); background: var(--accent-soft); border-color: var(--border-strong); }

  .top-actions { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
  .icon-btn {
    position: relative; width: 37px; height: 37px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center;
    background: var(--surface); border: 1px solid var(--border); color: var(--text); cursor: pointer;
    transition: transform .18s var(--spring), border-color .2s;
  }
  .icon-btn:hover { border-color: var(--border-strong); }
  .icon-btn:active { transform: scale(0.92); }
  .icon-btn svg { width: 17px; height: 17px; }
  .notif-dot {
    display: none; position: absolute; top: 5px; left: 5px; min-width: 16px; height: 16px; padding: 0 4px;
    border-radius: 999px; background: var(--danger); color: #fff; font-size: 9.5px; font-weight: 900;
    align-items: center; justify-content: center; border: 2px solid var(--surface);
  }
  .notif-dot.show { display: inline-flex; }
  .net-badge { display: none; font-size: 10.5px; font-weight: 800; color: var(--warn); background: rgba(245,158,11,.14); border: 1px solid rgba(245,158,11,.35); padding: 3px 8px; border-radius: 999px; white-space: nowrap; }
  .net-badge.show { display: inline-flex; }

  .btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 7px;
    border: 1px solid transparent; border-radius: 13px; padding: 10px 16px;
    font-family: inherit; font-weight: 800; font-size: 13px; cursor: pointer;
    text-decoration: none; transition: transform .18s var(--spring), opacity .2s, border-color .2s; white-space: nowrap;
  }
  .btn:active { transform: scale(0.96); }
  .btn:disabled { opacity: .55; cursor: not-allowed; }
  .btn-primary { background: linear-gradient(135deg, var(--accent), var(--accent-2)); color: #161106; }
  .btn-cyan { background: var(--cyan-soft); color: var(--cyan); border-color: rgba(56,189,248,.35); }
  .btn-soft { background: var(--surface-2); color: var(--text); border-color: var(--border); }
  .btn-soft:hover { border-color: var(--border-strong); }
  .btn-danger { background: rgba(248, 113, 113, 0.14); color: var(--danger); border-color: rgba(248, 113, 113, 0.35); }
  .btn-ok { background: rgba(52, 211, 153, 0.14); color: var(--ok); border-color: rgba(52, 211, 153, 0.35); }
  .btn-sm { padding: 7px 12px; font-size: 12px; border-radius: 10px; }
  .btn-xs { padding: 4px 9px; font-size: 11px; border-radius: 8px; }

  .page-shell { position: relative; z-index: 1; max-width: 1200px; margin: 0 auto; padding: 16px 14px 36px; animation: pageIn .36s var(--spring) both; }
  @keyframes pageIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }

  .card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 17px; transition: border-color .22s, transform .22s var(--spring); }
  .card-glass { background: var(--glass); backdrop-filter: blur(18px); border: 1px solid var(--border); border-radius: var(--radius); padding: 17px; }
  .kpi-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 14px; }
  @media (min-width: 720px) { .kpi-grid { grid-template-columns: repeat(4, 1fr); } }
  .kpi { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 14px 15px; transition: transform .24s var(--spring), border-color .2s; }
  .kpi:hover { transform: translateY(-2px); border-color: var(--border-strong); }
  .kpi-val { font-size: 23px; font-weight: 900; color: var(--accent); line-height: 1.2; }
  .kpi-lbl { font-size: 11.5px; color: var(--muted); font-weight: 700; margin-top: 2px; }

  .prog-track { width: 100%; height: 8px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .prog-fill { height: 100%; background: linear-gradient(90deg, var(--accent), var(--accent-2)); border-radius: 999px; transition: width .35s var(--spring); }

  .field { margin-bottom: 12px; }
  .field label { display: block; font-size: 12.5px; font-weight: 700; color: var(--muted); margin-bottom: 5px; }
  .input, .textarea, .select {
    width: 100%; background: var(--surface-2); border: 1px solid var(--border); color: var(--text);
    border-radius: 13px; padding: 10px 13px; font-family: inherit; font-size: 14px; outline: none; transition: border-color .2s;
  }
  .input:focus, .textarea:focus, .select:focus { border-color: var(--accent); }
  .textarea { min-height: 86px; resize: vertical; }
  .row { display: flex; flex-wrap: wrap; gap: 9px; align-items: center; }
  .grid-2 { display: grid; grid-template-columns: 1fr; gap: 12px; }
  @media (min-width: 760px) { .grid-2 { grid-template-columns: 1fr 1fr; } }
  .grid-3 { display: grid; grid-template-columns: 1fr; gap: 12px; }
  @media (min-width: 720px) { .grid-3 { grid-template-columns: repeat(3, 1fr); } }

  .badge { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 800; padding: 3px 9px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface-2); color: var(--muted); white-space: nowrap; }
  .badge-gold { color: var(--accent); background: var(--accent-soft); border-color: var(--border-strong); }
  .badge-cyan { color: var(--cyan); background: var(--cyan-soft); border-color: rgba(56,189,248,.35); }
  .badge-ok { color: var(--ok); background: rgba(52,211,153,.14); border-color: rgba(52,211,153,.35); }
  .badge-warn { color: var(--warn); background: rgba(245,158,11,.14); border-color: rgba(245,158,11,.35); }
  .badge-danger { color: var(--danger); background: rgba(248,113,113,.14); border-color: rgba(248,113,113,.35); }

  .tabs { display: flex; gap: 7px; overflow-x: auto; padding-bottom: 4px; margin-bottom: 14px; scrollbar-width: none; }
  .tabs::-webkit-scrollbar { display: none; }
  .tab-btn {
    border: 1px solid var(--border); background: var(--surface); color: var(--muted);
    font-family: inherit; font-weight: 800; font-size: 12.5px; padding: 9px 14px; border-radius: 13px;
    cursor: pointer; white-space: nowrap; transition: all .2s var(--spring);
  }
  .tab-btn.active { background: var(--accent-soft); color: var(--accent); border-color: var(--border-strong); }
  .tab-panel { display: none; }
  .tab-panel.active { display: block; animation: pageIn .26s var(--spring) both; }

  .empty { text-align: center; padding: 24px 12px; color: var(--muted); font-weight: 700; font-size: 13px; }
  .skel { background: linear-gradient(90deg, var(--surface-2) 25%, var(--surface-3) 50%, var(--surface-2) 75%); background-size: 200% 100%; animation: sh 1.3s infinite linear; border-radius: 14px; }
  @keyframes sh { from { background-position: 200% 0; } to { background-position: -200% 0; } }

  .toast {
    position: fixed; left: 50%; bottom: 96px; transform: translateX(-50%) translateY(16px); z-index: 120;
    background: var(--surface-2); color: var(--text); border: 1px solid var(--border-strong);
    padding: 10px 18px; border-radius: 14px; font-size: 13px; font-weight: 800;
    opacity: 0; pointer-events: none; transition: all .24s var(--spring); max-width: 92vw; text-align: center;
    box-shadow: 0 14px 34px rgba(0,0,0,.45);
  }
  .toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }

  /* Modals */
  .modal-bg { position: fixed; inset: 0; z-index: 95; background: rgba(4,6,11,.74); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); display: none; align-items: center; justify-content: center; padding: 14px; }
  .modal-bg.open { display: flex; }
  .modal-box { width: 100%; max-width: 540px; background: var(--surface); border: 1px solid var(--border-strong); border-radius: 22px; padding: 18px; max-height: 88vh; overflow-y: auto; box-shadow: 0 24px 60px rgba(0,0,0,.5); animation: modalPop .24s var(--spring) both; }
  @keyframes modalPop { from { opacity: 0; transform: translateY(12px) scale(.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
  .search-hit { display: flex; align-items: center; gap: 11px; padding: 9px 10px; border-radius: 12px; text-decoration: none; color: var(--text); transition: background .15s; }
  .search-hit:hover { background: var(--surface-2); }
  .search-hit img, .search-hit .sh-ph { width: 56px; height: 36px; border-radius: 8px; object-fit: cover; background: var(--surface-2); flex-shrink: 0; display: flex; align-items: center; justify-content: center; }

  .notif-item { padding: 10px 12px; border-radius: 13px; background: var(--surface-2); border: 1px solid var(--border); display: block; text-decoration: none; color: inherit; }
  .notif-item.unread { border-color: var(--border-strong); background: var(--accent-soft); }

  /* Floating Chat Widget */
  .chat-fab {
    position: fixed; left: 14px; bottom: calc(88px + env(safe-area-inset-bottom, 0px)); z-index: 48;
    width: 46px; height: 46px; border-radius: 16px;
    background: var(--surface); border: 1px solid var(--border-strong); color: var(--accent);
    display: inline-flex; align-items: center; justify-content: center; cursor: pointer;
    box-shadow: 0 10px 26px rgba(0,0,0,.38); transition: transform .2s var(--spring);
  }
  .chat-fab:active { transform: scale(.92); }
  .chat-fab svg { width: 20px; height: 20px; }
  .chat-drawer {
    position: fixed; left: 14px; right: 14px; bottom: 144px; max-width: 380px; height: 420px; z-index: 60;
    background: var(--surface); border: 1px solid var(--border-strong); border-radius: 22px;
    box-shadow: 0 22px 54px rgba(0,0,0,.55); display: none; flex-direction: column; overflow: hidden;
  }
  .chat-drawer.open { display: flex; animation: pageIn .22s var(--spring) both; }
  .chat-d-head { display: flex; align-items: center; justify-content: space-between; padding: 11px 14px; border-bottom: 1px solid var(--border); font-weight: 800; font-size: 13.5px; }
  .chat-d-feed { flex: 1; overflow-y: auto; padding: 11px; display: flex; flex-direction: column; gap: 7px; }
  .chat-d-msg { background: var(--surface-2); border: 1px solid var(--border); border-radius: 12px; padding: 7px 10px; font-size: 12.5px; word-break: break-word; }
  .chat-d-msg.mine { border-color: var(--border-strong); background: var(--accent-soft); }
  .chat-d-form { display: flex; gap: 7px; padding: 9px; border-top: 1px solid var(--border); }

  /* Mobile Floating Dock */
  .mobile-dock {
    position: fixed; left: 0; right: 0; bottom: calc(10px + env(safe-area-inset-bottom, 0px));
    width: calc(100% - 20px); max-width: 440px; margin: 0 auto; z-index: 45;
    display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px;
    padding: 6px; border-radius: 22px; background: var(--glass);
    backdrop-filter: blur(22px) saturate(160%); -webkit-backdrop-filter: blur(22px) saturate(160%);
    border: 1px solid var(--border); box-shadow: 0 14px 36px rgba(0,0,0,.38);
  }
  .dock-item {
    display: flex; flex-direction: column; align-items: center; gap: 2px;
    padding: 7px 2px; border-radius: 15px; text-decoration: none;
    color: var(--muted); font-size: 10.5px; font-weight: 800; transition: all .2s var(--spring);
  }
  .dock-item svg { width: 19px; height: 19px; }
  .dock-item.active { color: var(--accent); background: var(--accent-soft); }

  @media (max-width: 440px) {
    .topbar { padding: 8px 10px; gap: 5px; }
    .brand { font-size: 13.5px; gap: 6px; }
    .brand svg { width: 27px; height: 27px; }
    .icon-btn { width: 33px; height: 33px; border-radius: 10px; }
    .top-actions .btn-sm { padding: 6px 9px; font-size: 11px; max-width: 88px; overflow: hidden; text-overflow: ellipsis; }
    .net-badge.show { padding: 0; width: 9px; height: 9px; font-size: 0; border-radius: 50%; background: var(--warn); border: 0; }
  }
  @media (min-width: 820px) {
    body { padding-bottom: 36px; }
    .desktop-nav { display: flex; }
    .mobile-dock { display: none; }
    .chat-fab { bottom: 24px; left: 24px; }
    .chat-drawer { bottom: 82px; left: 24px; right: auto; width: 360px; }
    .toast { bottom: 28px; }
  }
</style>
</head>
<body>
<div class="ambient" aria-hidden="true"></div>
<div class="site-banner" id="siteBanner"><span id="siteBannerText"></span><button type="button" id="siteBannerClose">إخفاء</button></div>
<div class="install-bar" id="installBar">
  <span>📲 ثبّت <strong>الكافي للألعاب</strong> على هاتفك كتطبيق سريع!</span>
  <div class="row" style="gap:6px;">
    <button class="btn btn-primary btn-xs" type="button" id="installAppBtn">تثبيت</button>
    <button class="btn btn-soft btn-xs" type="button" id="installDismissBtn">لاحقاً</button>
  </div>
</div>

<header class="topbar">
  <a class="brand" href="/home">${ICONS.logo}<span>الكافي للألعاب</span></a>
  <nav class="desktop-nav" aria-label="التنقل الرئيسي">${desktopLinks}</nav>
  <div class="top-actions">
    <span class="net-badge" id="netBadge">شبكة ضعيفة</span>
    <button class="icon-btn" id="searchOpenBtn" type="button" aria-label="بحث سريع" title="بحث سريع (Ctrl+K)">${ICONS.search}</button>
    <button class="icon-btn" id="notifOpenBtn" type="button" aria-label="الإشعارات" title="الإشعارات" style="display:none;">
      ${ICONS.bell}<span class="notif-dot" id="notifDot"></span>
    </button>
    <button class="icon-btn" id="themeToggle" type="button" aria-label="تبديل المظهر">${ICONS.sun}</button>
    <a class="btn btn-primary btn-sm" id="headerAccountBtn" href="/account">دخول</a>
  </div>
</header>

<main class="page-shell">${bodyHtml}</main>

<!-- Search Palette -->
<div class="modal-bg" id="searchModal" role="dialog" aria-modal="true" aria-label="بحث سريع">
  <div class="modal-box">
    <div class="row" style="margin-bottom:10px;justify-content:space-between;">
      <strong style="font-size:14.5px;">بحث سريع في الألعاب</strong>
      <button class="btn btn-soft btn-sm" type="button" id="searchCloseBtn">إغلاق</button>
    </div>
    <input class="input" id="globalSearchInput" type="search" placeholder="اكتب اسم اللعبة أو التصنيف..." autocomplete="off" />
    <div id="globalSearchResults" style="margin-top:10px;display:flex;flex-direction:column;gap:4px;"></div>
  </div>
</div>

<!-- Notifications Modal -->
<div class="modal-bg" id="notifModal" role="dialog" aria-modal="true" aria-label="الإشعارات">
  <div class="modal-box">
    <div class="row" style="margin-bottom:10px;justify-content:space-between;">
      <strong style="font-size:14.5px;">الإشعارات</strong>
      <div class="row" style="gap:6px;">
        <button class="btn btn-soft btn-xs" type="button" id="notifReadAllBtn">تحديد الكل كمقروء</button>
        <button class="btn btn-soft btn-xs" type="button" id="notifCloseBtn">إغلاق</button>
      </div>
    </div>
    <div id="notifList" style="display:flex;flex-direction:column;gap:8px;"><div class="empty">لا توجد إشعارات بعد</div></div>
  </div>
</div>

${hideChatFab ? '' : `
<button class="chat-fab" id="chatFab" type="button" aria-label="الدردشة" title="دردشة سريعة">${ICONS.chat}</button>
<aside class="chat-drawer" id="chatDrawer" aria-label="الدردشة">
  <div class="chat-d-head">
    <span id="chatDrawerTitle">دردشة اللاعبين</span>
    <div class="row" style="gap:5px;">
      <a class="btn btn-soft btn-xs" href="/chat">فتح كامل</a>
      <button class="btn btn-soft btn-xs" id="chatCloseBtn" type="button">إغلاق</button>
    </div>
  </div>
  <div class="chat-d-feed" id="chatDrawerFeed"><div class="empty">اضغط للتحميل...</div></div>
  <form class="chat-d-form" id="chatDrawerForm">
    <input class="input" id="chatDrawerInput" maxlength="400" placeholder="اكتب رسالة..." style="padding:8px 11px;font-size:13px;" />
    <button class="btn btn-primary btn-sm" type="submit">إرسال</button>
  </form>
</aside>
`}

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

    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (conn && (conn.saveData || /2g|slow-2g/.test(conn.effectiveType || ''))) {
      document.getElementById('netBadge').classList.add('show');
    }

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    // PWA Install Prompt
    let deferredPrompt = null;
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      if (localStorage.getItem('ekg_install_hide') === '1') return;
      deferredPrompt = e;
      document.getElementById('installBar').classList.add('show');
    });
    document.getElementById('installAppBtn').addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      await deferredPrompt.userChoice.catch(() => {});
      deferredPrompt = null;
      document.getElementById('installBar').classList.remove('show');
    });
    document.getElementById('installDismissBtn').addEventListener('click', () => {
      localStorage.setItem('ekg_install_hide', '1');
      document.getElementById('installBar').classList.remove('show');
    });

    window.ekgToast = function (msg) {
      const el = document.getElementById('toast');
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(window.__ekgToastT);
      window.__ekgToastT = setTimeout(() => el.classList.remove('show'), 3200);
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
      } catch (e) {
        const err = new Error('تعذر الاتصال بالشبكة. تحقق من الإنترنت وحاول مجدداً.');
        err.code = 'network';
        throw err;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = (data && data.error && data.error.message) || ('حدث خطأ مؤقت (' + res.status + ')');
        const err = new Error(msg);
        err.status = res.status;
        throw err;
      }
      return data;
    };

    // Auth preload (supports both displayName & display_name)
    window.ekgAuthReady = window.ekgApi('/api/auth/me').then((d) => {
      window.ekgUser = d.user || null;
      const b = document.getElementById('headerAccountBtn');
      if (b && window.ekgUser) {
        b.textContent = window.ekgUser.displayName || window.ekgUser.display_name || 'حسابي';
        const nBtn = document.getElementById('notifOpenBtn');
        if (nBtn) nBtn.style.display = 'inline-flex';
        const dot = document.getElementById('notifDot');
        const unread = Number(window.ekgUser.unreadNotifications || 0);
        if (dot && unread > 0) {
          dot.textContent = unread > 9 ? '9+' : String(unread);
          dot.classList.add('show');
        }
      }
      return window.ekgUser;
    }).catch(() => { window.ekgUser = null; return null; });

    // Site banner & feature flags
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

    // Notifications Drawer
    const nModal = document.getElementById('notifModal');
    const nList = document.getElementById('notifList');
    const nDot = document.getElementById('notifDot');
    async function loadNotifs() {
      nList.innerHTML = '<div class="empty">جاري التحميل...</div>';
      try {
        const d = await window.ekgApi('/api/notifications');
        const list = d.notifications || [];
        if (nDot) {
          if (d.unread > 0) { nDot.textContent = d.unread > 9 ? '9+' : String(d.unread); nDot.classList.add('show'); }
          else nDot.classList.remove('show');
        }
        if (!list.length) { nList.innerHTML = '<div class="empty">لا توجد إشعارات حالياً</div>'; return; }
        nList.innerHTML = list.map((n) =>
          '<a class="notif-item ' + (n.is_read ? '' : 'unread') + '" href="' + window.ekgSafeHref(n.link || '/home') + '">' +
          '<div class="row" style="justify-content:space-between;gap:6px;"><strong style="font-size:13px;">' + window.ekgEsc(n.title) + '</strong>' +
          '<span style="font-size:10.5px;color:var(--muted);">' + window.ekgTimeAgo(n.created_at) + '</span></div>' +
          (n.body ? '<div style="font-size:12px;color:var(--muted);margin-top:3px;">' + window.ekgEsc(n.body) + '</div>' : '') + '</a>'
        ).join('');
      } catch {
        nList.innerHTML = '<div class="empty">تعذر تحميل الإشعارات</div>';
      }
    }
    document.getElementById('notifOpenBtn').addEventListener('click', () => { nModal.classList.add('open'); loadNotifs(); });
    document.getElementById('notifCloseBtn').addEventListener('click', () => nModal.classList.remove('open'));
    nModal.addEventListener('click', (e) => { if (e.target === nModal) nModal.classList.remove('open'); });
    document.getElementById('notifReadAllBtn').addEventListener('click', async () => {
      await window.ekgApi('/api/notifications/read', { method: 'POST', body: {} }).catch(() => {});
      loadNotifs();
    });

    // Global Search Palette (Ctrl+K)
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
      const hits = (searchCache || []).filter((g) => !q || (g.title_ar || '').toLowerCase().includes(q) || (g.title_en || '').toLowerCase().includes(q) || (g.category || '').toLowerCase().includes(q)).slice(0, 12);
      if (!hits.length) { sRes.innerHTML = '<div class="empty">لا توجد نتائج مطابقة</div>'; return; }
      sRes.innerHTML = hits.map((g) =>
        '<a class="search-hit" href="/play?game=' + encodeURIComponent(g.id) + '">' +
        (g.thumbnail_url ? '<img src="' + window.ekgEsc(g.thumbnail_url) + '" alt="" loading="lazy" />' : '<span class="sh-ph">🎮</span>') +
        '<div style="min-width:0;flex:1;"><div style="font-weight:800;font-size:13.5px;">' + window.ekgEsc(g.title_ar) + '</div>' +
        '<div style="font-size:11.5px;color:var(--muted);">' + window.ekgEsc(g.category || 'arcade') + ' • ' + (g.plays_count || 0) + ' جلسة' + (g.bundle_size_kb ? ' • ' + g.bundle_size_kb + ' KB' : '') + '</div></div></a>'
      ).join('');
    }
    document.getElementById('searchOpenBtn').addEventListener('click', openSearch);
    document.getElementById('searchCloseBtn').addEventListener('click', () => sModal.classList.remove('open'));
    sModal.addEventListener('click', (e) => { if (e.target === sModal) sModal.classList.remove('open'); });
    sInput.addEventListener('input', () => renderSearchHits(sInput.value));
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
      if (e.key === 'Escape') { sModal.classList.remove('open'); nModal.classList.remove('open'); }
    });

    // Smart Floating Chat Drawer
    const fab = document.getElementById('chatFab');
    if (fab) {
      const playGameId = location.pathname === '/play' ? new URLSearchParams(location.search).get('game') : '';
      const chatRoom = playGameId ? ('game:' + playGameId) : 'global';
      document.getElementById('chatDrawerTitle').textContent = playGameId ? 'دردشة هذه اللعبة' : 'دردشة اللاعبين';
      const drawer = document.getElementById('chatDrawer');
      const dFeed = document.getElementById('chatDrawerFeed');
      const dForm = document.getElementById('chatDrawerForm');
      const dInput = document.getElementById('chatDrawerInput');
      async function loadDrawerChat() {
        try {
          const d = await window.ekgApi('/api/chat/messages?room=' + encodeURIComponent(chatRoom));
          const list = d.messages || [];
          const me = window.ekgUser;
          if (!list.length) { dFeed.innerHTML = '<div class="empty">لا توجد رسائل بعد. ابدأ الحديث!</div>'; return; }
          dFeed.innerHTML = list.map((m) =>
            '<div class="chat-d-msg ' + (me && m.user_id === me.id ? 'mine' : '') + '">' +
            '<div style="display:flex;justify-content:space-between;font-size:11px;color:var(--accent);font-weight:800;"><span>' + window.ekgEsc(m.display_name || 'لاعب') + '</span><span style="color:var(--muted);font-weight:600;">' + window.ekgTimeAgo(m.created_at) + '</span></div>' +
            '<div>' + window.ekgEsc(m.message) + '</div></div>'
          ).join('');
          dFeed.scrollTop = dFeed.scrollHeight;
        } catch {
          dFeed.innerHTML = '<div class="empty">تعذر تحميل الدردشة</div>';
        }
      }
      fab.addEventListener('click', () => { if (drawer.classList.toggle('open')) loadDrawerChat(); });
      document.getElementById('chatCloseBtn').addEventListener('click', () => drawer.classList.remove('open'));
      dForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const text = dInput.value.trim();
        if (!text) return;
        try {
          await window.ekgApi('/api/chat/messages', { method: 'POST', body: { room: chatRoom, message: text } });
          dInput.value = '';
          await loadDrawerChat();
        } catch (err) { window.ekgToast(err.message); }
      });
    }
  })();
</script>
${pageScript ? `<script>${pageScript}</script>` : ''}
</body>
</html>`;
}
