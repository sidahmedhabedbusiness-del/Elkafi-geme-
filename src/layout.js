// src/layout.js — El-Kafi Games v4 Studio Shell (Public Admin Hidden)
const ICONS = {
  logo: `<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="1.5" y="1.5" width="29" height="29" rx="9" fill="#14161d" stroke="#d4a853" stroke-width="1.5"/><path d="M10.5 21.5v-11h10l-5.8 5.5 5.8 5.5" stroke="#d4a853" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5"/></svg>`,
  chat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  code: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
  user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg>`,
  sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`
};

export function renderLayout({ title, active, bodyHtml, pageScript = '', ogTitle = '', ogImage = '' }) {
  // IMPORTANT: Admin route (/admin) is intentionally NOT listed in public navigation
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
<meta name="theme-color" content="#080a0f" />
<title>${title} — الكافي للألعاب</title>
${ogTitle ? `<meta property="og:title" content="${ogTitle}" />` : ''}
${ogImage ? `<meta property="og:image" content="${ogImage}" />` : ''}
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap" rel="stylesheet" />
<style>
  :root {
    --bg: #07090e;
    --surface: #111520;
    --surface-2: #192030;
    --glass: rgba(14, 18, 28, 0.78);
    --border: rgba(255, 255, 255, 0.08);
    --border-strong: rgba(212, 168, 83, 0.38);
    --text: #f4f6f9;
    --muted: #98a2b3;
    --accent: #d4a853;
    --accent-2: #f1cc7a;
    --accent-soft: rgba(212, 168, 83, 0.14);
    --ok: #34d399;
    --warn: #f59e0b;
    --danger: #f87171;
    --radius: 20px;
    --spring: cubic-bezier(0.22, 1, 0.36, 1);
  }
  [data-theme="light"] {
    --bg: #f5f6f9;
    --surface: #ffffff;
    --surface-2: #edf0f5;
    --glass: rgba(255, 255, 255, 0.84);
    --border: rgba(15, 23, 42, 0.08);
    --border-strong: rgba(166, 118, 27, 0.34);
    --text: #0f172a;
    --muted: #526071;
    --accent: #a6761b;
    --accent-2: #c9922c;
    --accent-soft: rgba(166, 118, 27, 0.12);
  }
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
  body {
    font-family: 'Cairo', system-ui, -apple-system, sans-serif;
    background: var(--bg); color: var(--text); min-height: 100vh;
    overflow-x: hidden; line-height: 1.65; padding-bottom: 92px;
  }
  .ambient { position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden; }
  .ambient::before, .ambient::after {
    content: ''; position: absolute; border-radius: 50%; filter: blur(95px); opacity: 0.2;
    animation: drift 16s ease-in-out infinite alternate;
  }
  .ambient::before { width: 420px; height: 420px; top: -130px; right: -90px; background: radial-gradient(circle, var(--accent) 0%, transparent 70%); }
  .ambient::after { width: 380px; height: 380px; bottom: -110px; left: -110px; background: radial-gradient(circle, #38bdf8 0%, transparent 72%); animation-duration: 21s; animation-direction: alternate-reverse; }
  @keyframes drift { from { transform: translate3d(0,0,0) scale(1); } to { transform: translate3d(-34px,30px,0) scale(1.12); } }

  .topbar {
    position: sticky; top: 0; z-index: 40;
    display: flex; align-items: center; justify-content: space-between; gap: 10px;
    padding: 11px 16px; background: var(--glass);
    backdrop-filter: blur(18px) saturate(140%); -webkit-backdrop-filter: blur(18px) saturate(140%);
    border-bottom: 1px solid var(--border);
  }
  .brand { display: flex; align-items: center; gap: 9px; text-decoration: none; color: var(--text); font-weight: 900; font-size: 16px; white-space: nowrap; }
  .brand svg { width: 31px; height: 31px; flex-shrink: 0; }
  .desktop-nav { display: none; align-items: center; gap: 6px; }
  .nav-pill {
    display: inline-flex; align-items: center; gap: 7px; text-decoration: none;
    color: var(--muted); font-weight: 700; font-size: 13px; padding: 8px 14px;
    border-radius: 12px; border: 1px solid transparent; transition: all .24s var(--spring);
  }
  .nav-pill svg { width: 16px; height: 16px; }
  .nav-pill:hover { color: var(--text); background: var(--surface-2); }
  .nav-pill.active { color: var(--accent); background: var(--accent-soft); border-color: var(--border-strong); }

  .top-actions { display: flex; align-items: center; gap: 8px; }
  .icon-btn {
    width: 38px; height: 38px; border-radius: 12px; border: 1px solid var(--border);
    background: var(--surface); color: var(--text); display: inline-flex;
    align-items: center; justify-content: center; cursor: pointer; transition: all .22s var(--spring);
  }
  .icon-btn:active { transform: scale(0.92); }
  .icon-btn svg { width: 18px; height: 18px; }

  .mobile-dock {
    position: fixed; bottom: 12px; left: 12px; right: 12px; z-index: 45;
    display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px;
    padding: 6px; border-radius: 22px; background: var(--glass);
    backdrop-filter: blur(22px) saturate(150%); -webkit-backdrop-filter: blur(22px) saturate(150%);
    border: 1px solid var(--border); box-shadow: 0 20px 44px rgba(0,0,0,0.38);
  }
  .dock-item {
    display: flex; flex-direction: column; align-items: center; gap: 2px;
    padding: 8px 4px; border-radius: 15px; text-decoration: none;
    color: var(--muted); font-size: 11px; font-weight: 700; transition: all .24s var(--spring);
  }
  .dock-item svg { width: 19px; height: 19px; }
  .dock-item.active { background: var(--accent-soft); color: var(--accent); }
  .dock-item:active { transform: scale(0.92); }

  @media (min-width: 820px) {
    body { padding-bottom: 42px; }
    .desktop-nav { display: flex; }
    .mobile-dock { display: none; }
  }

  .wrap { position: relative; z-index: 1; max-width: 1180px; margin: 0 auto; padding: 20px 16px 32px; }
  .reveal { opacity: 0; transform: translateY(16px); animation: revealUp .58s var(--spring) forwards; }
  .d1 { animation-delay: .04s; } .d2 { animation-delay: .11s; } .d3 { animation-delay: .18s; }
  @keyframes revealUp { to { opacity: 1; transform: translateY(0); } }

  .btn {
    border: 1px solid var(--border); background: var(--surface-2); color: var(--text);
    padding: 10px 16px; border-radius: 12px; font-family: inherit; font-weight: 700; font-size: 13px;
    cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 7px;
    text-decoration: none; white-space: nowrap; transition: all .22s var(--spring);
  }
  .btn:hover { border-color: var(--border-strong); transform: translateY(-2px); }
  .btn:active { transform: scale(0.96); }
  .btn-primary { background: linear-gradient(135deg, var(--accent) 0%, var(--accent-2) 100%); color: #0b0c0e; border-color: transparent; box-shadow: 0 10px 26px rgba(212,168,83,0.22); }
  .btn-ok { background: rgba(52,211,153,0.14); color: var(--ok); border-color: rgba(52,211,153,0.34); }
  .btn-danger { background: rgba(248,113,113,0.14); color: var(--danger); border-color: rgba(248,113,113,0.34); }
  .btn-sm { padding: 7px 12px; font-size: 12px; border-radius: 10px; }

  .card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 18px; transition: border-color .24s, transform .28s var(--spring); }
  .field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 13px; }
  .field label { font-size: 12px; font-weight: 700; color: var(--muted); }
  .input, select, textarea {
    width: 100%; background: var(--surface-2); color: var(--text);
    border: 1px solid var(--border); border-radius: 12px; padding: 11px 14px;
    font-family: inherit; font-size: 14px; outline: none; transition: border-color .2s, box-shadow .2s;
  }
  .input:focus, select:focus, textarea:focus { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }
  .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
  .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 12px; margin-bottom: 18px; }
  .kpi { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 15px; }
  .kpi .val { font-size: 24px; font-weight: 900; color: var(--accent); line-height: 1.2; }
  .kpi .lbl { font-size: 12px; color: var(--muted); font-weight: 600; margin-top: 2px; }
  .chip { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; background: var(--accent-soft); color: var(--accent); }
  .chip.ok { background: rgba(52,211,153,0.14); color: var(--ok); }
  .chip.warn { background: rgba(245,158,11,0.14); color: var(--warn); }
  .chip.danger { background: rgba(248,113,113,0.14); color: var(--danger); }
  .skeleton { border-radius: 18px; height: 220px; border: 1px solid var(--border); background: linear-gradient(90deg, var(--surface) 25%, var(--surface-2) 50%, var(--surface) 75%); background-size: 200% 100%; animation: shimmer 1.4s infinite linear; }
  @keyframes shimmer { to { background-position: -200% 0; } }
  .toast {
    position: fixed; bottom: 88px; left: 50%; transform: translateX(-50%) translateY(16px);
    background: var(--surface-2); border: 1px solid var(--border-strong); color: var(--text);
    padding: 10px 18px; border-radius: 14px; font-size: 13px; font-weight: 700;
    opacity: 0; pointer-events: none; z-index: 95; transition: all .26s var(--spring);
  }
  .toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
  .hidden { display: none !important; }
</style>
</head>
<body>
  <div class="ambient" aria-hidden="true"></div>
  <header class="topbar">
    <a class="brand" href="/home">${ICONS.logo}<span>الكافي للألعاب</span></a>
    <nav class="desktop-nav">${desktopLinks}</nav>
    <div class="top-actions">
      <button class="icon-btn" id="themeToggle" aria-label="تبديل المظهر">${ICONS.sun}</button>
      <a class="btn btn-primary btn-sm" id="headerAccountBtn" href="/account" style="max-width:132px;overflow:hidden;text-overflow:ellipsis;display:inline-block">حسابي</a>
    </div>
  </header>
  <main class="wrap">${bodyHtml}</main>
  <nav class="mobile-dock" aria-label="التنقل السريع">${mobileLinks}</nav>
  <div class="toast" id="toast" role="status"></div>
<script>
  (function () {
    const saved = localStorage.getItem('ekg_theme');
    if (saved) document.documentElement.dataset.theme = saved;
    const t = document.getElementById('themeToggle');
    if (t) t.onclick = () => {
      const n = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = n;
      localStorage.setItem('ekg_theme', n);
    };
    window.ekgToast = (msg) => {
      const el = document.getElementById('toast');
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(window.__ekgT);
      window.__ekgT = setTimeout(() => el.classList.remove('show'), 2800);
    };
    window.ekgApi = async (path, opts) => {
      opts = opts || {};
      const res = await fetch(path, {
        credentials: 'include',
        headers: Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {}),
        method: opts.method || 'GET',
        body: opts.body ? JSON.stringify(opts.body) : undefined
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data.error && data.error.message) || 'حدث خطأ');
      return data;
    };
    window.ekgEsc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    window.ekgUser = null;
    window.ekgAuthReady = window.ekgApi('/api/auth/me').then((d) => {
      window.ekgUser = d.user;
      const b = document.getElementById('headerAccountBtn');
      if (b && d.user) b.textContent = d.user.displayName;
      return d.user;
    }).catch(() => null);
  })();
</script>
${pageScript ? `<script>${pageScript}</script>` : ''}
</body>
</html>`;
}
