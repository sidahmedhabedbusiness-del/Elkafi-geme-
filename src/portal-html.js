export function renderPortalHTML() {
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl" data-theme="dark">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<title>الكافي للألعاب — games.elkafi.app</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet" />
<style>
  :root {
    --bg: #0c0d10;
    --surface: #14161b;
    --surface-2: #1c1f26;
    --border: rgba(255,255,255,0.08);
    --text: #f3f4f6;
    --muted: #9ca3af;
    --accent: #d4a853;
    --accent-soft: rgba(212,168,83,0.14);
    --ok: #34d399;
    --warn: #f59e0b;
    --danger: #f87171;
  }
  [data-theme="light"] {
    --bg: #f5f5f4;
    --surface: #ffffff;
    --surface-2: #ecece9;
    --border: rgba(15,23,42,0.09);
    --text: #111827;
    --muted: #57534e;
    --accent: #9a6b19;
    --accent-soft: rgba(154,107,25,0.11);
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Cairo', system-ui, -apple-system, sans-serif;
    background: var(--bg);
    color: var(--text);
    min-height: 100vh;
    line-height: 1.6;
  }
  .topbar {
    position: sticky; top: 0; z-index: 40;
    display: flex; align-items: center; justify-content: space-between;
    padding: 12px 16px;
    background: color-mix(in srgb, var(--surface) 88%, transparent);
    backdrop-filter: blur(14px);
    border-bottom: 1px solid var(--border);
  }
  .brand { display: flex; align-items: center; gap: 10px; font-weight: 800; font-size: 16px; }
  .brand svg { width: 28px; height: 28px; }
  .nav-actions { display: flex; align-items: center; gap: 6px; }
  .btn {
    border: 1px solid var(--border); background: var(--surface-2); color: var(--text);
    padding: 8px 12px; border-radius: 10px; font-family: inherit; font-weight: 600;
    font-size: 13px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;
    transition: opacity .15s, border-color .15s;
  }
  .btn:hover { border-color: var(--accent); }
  .btn-primary { background: var(--accent); color: #111214; border-color: transparent; }
  .btn-danger { background: rgba(248,113,113,0.14); color: var(--danger); border-color: rgba(248,113,113,0.3); }
  .btn-ok { background: rgba(52,211,153,0.14); color: var(--ok); border-color: rgba(52,211,153,0.3); }
  .wrap { max-width: 1120px; margin: 0 auto; padding: 18px 16px 48px; }
  .tabs {
    display: flex; gap: 8px; overflow-x: auto; padding-bottom: 8px; margin-bottom: 18px;
    border-bottom: 1px solid var(--border);
  }
  .tab {
    border: 1px solid transparent; background: transparent; color: var(--muted);
    padding: 8px 14px; border-radius: 10px; font-family: inherit; font-weight: 700;
    font-size: 13px; cursor: pointer; white-space: nowrap;
  }
  .tab.active { color: var(--text); background: var(--surface); border-color: var(--border); }
  .hero {
    background: linear-gradient(135deg, var(--surface) 0%, var(--surface-2) 100%);
    border: 1px solid var(--border); border-radius: 18px; padding: 22px 20px;
    margin-bottom: 20px; display: flex; flex-wrap: wrap; gap: 16px;
    align-items: center; justify-content: space-between;
  }
  .hero h1 { font-size: 22px; font-weight: 800; margin-bottom: 4px; }
  .hero p { color: var(--muted); font-size: 14px; max-width: 560px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 14px; }
  .card {
    background: var(--surface); border: 1px solid var(--border); border-radius: 16px;
    overflow: hidden; display: flex; flex-direction: column;
  }
  .thumb {
    height: 128px; background: linear-gradient(135deg, #23262e, #121419);
    display: flex; align-items: center; justify-content: center; color: var(--accent);
  }
  .card-body { padding: 14px; display: flex; flex-direction: column; gap: 6px; flex: 1; }
  .card-title { font-weight: 800; font-size: 15px; }
  .card-meta { color: var(--muted); font-size: 12px; }
  .panel {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: 16px; padding: 18px; margin-bottom: 16px;
  }
  .panel h2 { font-size: 16px; font-weight: 800; margin-bottom: 12px; }
  .field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; }
  .field label { font-size: 12px; font-weight: 700; color: var(--muted); }
  .input, select, textarea {
    width: 100%; background: var(--surface-2); color: var(--text);
    border: 1px solid var(--border); border-radius: 10px; padding: 10px 12px;
    font-family: inherit; font-size: 14px;
  }
  .row { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
  .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 10px; margin-bottom: 16px; }
  .stat { background: var(--surface-2); border: 1px solid var(--border); border-radius: 12px; padding: 12px; }
  .stat .num { font-size: 22px; font-weight: 800; color: var(--accent); }
  .stat .lbl { font-size: 12px; color: var(--muted); }
  .badge {
    display: inline-block; padding: 3px 8px; border-radius: 8px; font-size: 11px; font-weight: 700;
    background: var(--accent-soft); color: var(--accent);
  }
  .badge.ok { background: rgba(52,211,153,0.14); color: var(--ok); }
  .badge.warn { background: rgba(245,158,11,0.14); color: var(--warn); }
  .badge.danger { background: rgba(248,113,113,0.14); color: var(--danger); }
  .hidden { display: none !important; }
  .toast {
    position: fixed; bottom: 18px; left: 50%; transform: translateX(-50%);
    background: var(--surface-2); border: 1px solid var(--border); color: var(--text);
    padding: 10px 16px; border-radius: 12px; font-size: 13px; font-weight: 600; z-index: 90;
  }
  .player-modal {
    position: fixed; inset: 0; background: #000; z-index: 80; display: flex; flex-direction: column;
  }
  .player-bar {
    display: flex; align-items: center; justify-content: space-between;
    padding: 10px 14px; background: #121318; border-bottom: 1px solid rgba(255,255,255,0.1);
  }
  .player-frame { flex: 1; border: 0; width: 100%; background: #090a0d; }
</style>
</head>
<body>
  <header class="topbar">
    <div class="brand">
      <svg viewBox="0 0 32 32" fill="none"><rect x="2" y="2" width="28" height="28" rx="8" fill="#1c1f26" stroke="#d4a853" stroke-width="1.5"/><path d="M10 21V11h10l-6 5 6 5" stroke="#d4a853" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <span>الكافي للألعاب</span>
    </div>
    <div class="nav-actions">
      <button class="btn" id="themeBtn" aria-label="تبديل المظهر">مظهر</button>
      <button class="btn btn-primary" id="authBtn">دخول</button>
    </div>
  </header>

  <main class="wrap">
    <nav class="tabs" id="mainTabs">
      <button class="tab active" data-view="portal">الواجهة الأمامية</button>
      <button class="tab" data-view="dev">لوحة المطور</button>
      <button class="tab" data-view="admin">لوحة الإدارة</button>
      <button class="tab" data-view="auth">الحساب</button>
    </nav>

    <!-- 1. PLAYER PORTAL -->
    <section id="view-portal">
      <div class="hero">
        <div>
          <h1>منصة ألعاب HTML5 — تشغيل فوري ومعزول</h1>
          <p>تعمل عبر نطاق معزول <strong>play.elkafi.app</strong> مع حفظ سحابي، لوحات صدارة موثقة، وجسر <strong>PlaySDK v1.0</strong>.</p>
        </div>
        <button class="btn btn-primary" onclick="switchView('dev')">ارفع لعبتك كمطور</button>
      </div>
      <div class="grid" id="gamesGrid"></div>
    </section>

    <!-- 2. DEVELOPER PORTAL -->
    <section id="view-dev" class="hidden">
      <div class="panel">
        <h2>إنشاء لعبة جديدة وإرسالها للمراجعة اليدوية</h2>
        <div class="row">
          <div class="field"><label>الاسم بالعربية</label><input class="input" id="devTitleAr" placeholder="مثال: سباق النجوم" /></div>
          <div class="field"><label>الاسم بالإنجليزية</label><input class="input" id="devTitleEn" placeholder="StarPulse Rush" /></div>
          <div class="field"><label>المعرّف (Slug)</label><input class="input" id="devSlug" placeholder="starpulse-rush" /></div>
          <div class="field"><label>الفئة</label><select id="devCat"><option value="arcade">أركيد</option><option value="puzzle">ألغاز</option><option value="action">أكشن</option><option value="racing">سباق</option></select></div>
        </div>
        <button class="btn btn-primary" id="createGameBtn">إنشاء كمسودة (Draft)</button>
      </div>
      <div class="panel">
        <h2>ألعابي وحالة المراجعة</h2>
        <div id="devGamesList" class="card-meta">سجّل الدخول بحساب مطور لعرض ألعابك.</div>
      </div>
    </section>

    <!-- 3. LOCKED ADMIN PANEL -->
    <section id="view-admin" class="hidden">
      <div class="panel" id="adminLockBox">
        <h2>لوحة الإدارة المغلقة</h2>
        <p class="card-meta">هذه اللوحة محمية على مستوى السيرفر ولا تفتح إلا بتسجيل الدخول عبر <strong>البريد الإلكتروني المعتمد للإدارة</strong> (المخزن في متغير <code>ADMIN_EMAIL</code> السري).</p>
        <div style="margin-top:12px"><button class="btn btn-primary" onclick="switchView('auth')">الانتقال لتسجيل الدخول</button></div>
      </div>
      <div id="adminContent" class="hidden">
        <div class="stats" id="adminStats"></div>
        <div class="panel">
          <h2>طابور المراجعة اليدوية</h2>
          <div id="adminReviewsList"></div>
        </div>
        <div class="panel">
          <h2>إعدادات المنصة السريعة</h2>
          <div class="row">
            <div class="field"><label>الفاصل بين الإعلانات الإجبارية (ثانية)</label><input class="input" id="setCooldown" type="number" /></div>
            <div class="field"><label>أقصى حجم لحزمة اللعبة (MB)</label><input class="input" id="setMaxMb" type="number" /></div>
          </div>
          <button class="btn btn-primary" id="saveSettingsBtn">حفظ الإعدادات</button>
        </div>
      </div>
    </section>

    <!-- 4. AUTH VIEW -->
    <section id="view-auth" class="hidden">
      <div class="panel" style="max-width:460px;margin:0 auto;">
        <h2 id="authHeading">تسجيل الدخول</h2>
        <div class="field"><label>البريد الإلكتروني</label><input class="input" id="authEmail" type="email" placeholder="name@example.com" /></div>
        <div class="field hidden" id="authNameWrap"><label>الاسم المعروض</label><input class="input" id="authName" placeholder="اسمك" /></div>
        <div class="field"><label>كلمة المرور</label><input class="input" id="authPass" type="password" placeholder="••••••••" /></div>
        <div class="field hidden" id="authRoleWrap"><label>نوع الحساب</label><select id="authRole"><option value="player">لاعب</option><option value="dev">مطور ألعاب</option></select></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;">
          <button class="btn btn-primary" id="authSubmitBtn">دخول</button>
          <button class="btn" id="authToggleBtn">إنشاء حساب جديد</button>
          <button class="btn btn-danger hidden" id="logoutBtn">تسجيل الخروج</button>
        </div>
      </div>
    </section>
  </main>

  <div class="player-modal hidden" id="playerModal">
    <div class="player-bar">
      <strong id="playerTitle">تشغيل اللعبة</strong>
      <button class="btn btn-danger" id="closePlayerBtn">إغلاق</button>
    </div>
    <iframe class="player-frame" id="playerFrame" allow="fullscreen; autoplay" sandbox="allow-scripts allow-same-origin allow-pointer-lock"></iframe>
  </div>

  <div class="toast hidden" id="toast"></div>

<script>
  let currentUser = null;
  let isRegister = false;

  const $ = (id) => document.getElementById(id);
  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    setTimeout(() => t.classList.add('hidden'), 2800);
  }

  async function api(path, opts = {}) {
    const res = await fetch(path, {
      headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
      credentials: 'include',
      ...opts
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error?.message || 'حدث خطأ');
    return data;
  }

  function switchView(view) {
    document.querySelectorAll('main section').forEach(s => s.classList.add('hidden'));
    $('view-' + view).classList.remove('hidden');
    document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.view === view));
    if (view === 'portal') loadGames();
    if (view === 'dev') loadDevGames();
    if (view === 'admin') loadAdmin();
  }

  document.querySelectorAll('.tab').forEach(b => b.onclick = () => switchView(b.dataset.view));
  $('themeBtn').onclick = () => {
    const html = document.documentElement;
    html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark';
  };
  $('authBtn').onclick = () => switchView('auth');

  $('authToggleBtn').onclick = () => {
    isRegister = !isRegister;
    $('authHeading').textContent = isRegister ? 'إنشاء حساب جديد' : 'تسجيل الدخول';
    $('authSubmitBtn').textContent = isRegister ? 'إنشاء الحساب' : 'دخول';
    $('authToggleBtn').textContent = isRegister ? 'لدي حساب بالفعل' : 'إنشاء حساب جديد';
    $('authNameWrap').classList.toggle('hidden', !isRegister);
    $('authRoleWrap').classList.toggle('hidden', !isRegister);
  };

  $('authSubmitBtn').onclick = async () => {
    try {
      const payload = { email: $('authEmail').value, password: $('authPass').value };
      if (isRegister) {
        payload.displayName = $('authName').value;
        payload.accountType = $('authRole').value;
      }
      const res = await api(isRegister ? '/api/auth/register' : '/api/auth/login', {
        method: 'POST', body: JSON.stringify(payload)
      });
      currentUser = res.user;
      updateAuthUI();
      toast('تم تسجيل الدخول بنجاح');
      switchView(currentUser.isAdmin ? 'admin' : (currentUser.role === 'dev' ? 'dev' : 'portal'));
    } catch (e) { toast(e.message); }
  };

  $('logoutBtn').onclick = async () => {
    await api('/api/auth/logout', { method: 'POST' });
    currentUser = null;
    updateAuthUI();
    toast('تم تسجيل الخروج');
    switchView('portal');
  };

  function updateAuthUI() {
    $('authBtn').textContent = currentUser ? currentUser.displayName : 'دخول';
    $('logoutBtn').classList.toggle('hidden', !currentUser);
  }

  async function loadGames() {
    const grid = $('gamesGrid');
    try {
      const { games } = await api('/api/games');
      if (!games.length) {
        grid.innerHTML = '<div class="panel">لا توجد ألعاب منشورة بعد. أضف أول لعبة من لوحة المطور واعتمدها من الإدارة.</div>';
        return;
      }
      grid.innerHTML = games.map(g => `
        <article class="card">
          <div class="thumb"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="6 4 20 12 6 20 6 4"/></svg></div>
          <div class="card-body">
            <div class="card-title">${g.title_ar}</div>
            <div class="card-meta">${g.category} • ${g.plays_count} جلسة</div>
            <button class="btn btn-primary" style="margin-top:auto" onclick="playGame('${g.id}','${g.title_ar}')">العب الآن</button>
          </div>
        </article>`).join('');
    } catch (e) { grid.innerHTML = '<div class="panel">تعذر تحميل الألعاب الآن.</div>'; }
  }

  window.playGame = async (id, title) => {
    try {
      const { iframeUrl } = await api(`/api/games/${id}/session`, { method: 'POST' });
      $('playerTitle').textContent = title;
      $('playerFrame').src = iframeUrl;
      $('playerModal').classList.remove('hidden');
    } catch (e) { toast(e.message); }
  };
  $('closePlayerBtn').onclick = () => {
    $('playerFrame').src = 'about:blank';
    $('playerModal').classList.add('hidden');
  };

  $('createGameBtn').onclick = async () => {
    try {
      await api('/api/dev/games', {
        method: 'POST',
        body: JSON.stringify({
          titleAr: $('devTitleAr').value,
          titleEn: $('devTitleEn').value,
          slug: $('devSlug').value,
          category: $('devCat').value
        })
      });
      toast('تم إنشاء اللعبة كمسودة');
      loadDevGames();
    } catch (e) { toast(e.message); }
  };

  async function loadDevGames() {
    const el = $('devGamesList');
    try {
      const { games } = await api('/api/dev/games');
      if (!games.length) { el.innerHTML = 'لا توجد لديك ألعاب بعد.'; return; }
      el.innerHTML = games.map(g => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border);">
          <div><strong>${g.title_ar}</strong> <span class="badge">${g.status}</span></div>
          <button class="btn" onclick="submitGame('${g.id}')">إرسال للمراجعة</button>
        </div>`).join('');
    } catch (e) { el.innerHTML = e.message; }
  }

  window.submitGame = async (id) => {
    try {
      await api(`/api/dev/games/${id}/submit`, { method: 'POST', body: JSON.stringify({ versionTag: '1.0.0' }) });
      toast('تم إرسال اللعبة لطابور المراجعة اليدوية');
      loadDevGames();
    } catch (e) { toast(e.message); }
  };

  async function loadAdmin() {
    const locked = !currentUser || !currentUser.isAdmin;
    $('adminLockBox').classList.toggle('hidden', !locked);
    $('adminContent').classList.toggle('hidden', locked);
    if (locked) return;
    try {
      const [{ stats }, { reviews }, { settings }] = await Promise.all([
        api('/api/admin/overview'),
        api('/api/admin/reviews'),
        api('/api/admin/settings')
      ]);
      $('adminStats').innerHTML = `
        <div class="stat"><div class="num">${stats.games}</div><div class="lbl">الألعاب</div></div>
        <div class="stat"><div class="num">${stats.pendingReviews}</div><div class="lbl">بانتظار المراجعة</div></div>
        <div class="stat"><div class="num">${stats.users}</div><div class="lbl">المستخدمون</div></div>
        <div class="stat"><div class="num">${stats.errors}</div><div class="lbl">أخطاء مرصودة</div></div>`;
      $('setCooldown').value = settings.midgame_cooldown_sec || 180;
      $('setMaxMb').value = settings.max_bundle_mb || 50;
      $('adminReviewsList').innerHTML = reviews.length ? reviews.map(r => `
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:12px 0;border-bottom:1px solid var(--border);">
          <div><strong>${r.title_ar}</strong> <span class="badge warn">v${r.version_tag}</span><div class="card-meta">${r.developer_email}</div></div>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-ok" onclick="decide('${r.version_id}','approved')">نشر</button>
            <button class="btn" onclick="decide('${r.version_id}','changes_requested')">طلب تعديل</button>
            <button class="btn btn-danger" onclick="decide('${r.version_id}','rejected')">رفض</button>
          </div>
        </div>`).join('') : '<div class="card-meta">لا توجد ألعاب بانتظار المراجعة حالياً.</div>';
    } catch (e) { toast(e.message); }
  }

  window.decide = async (versionId, decision) => {
    try {
      await api(`/api/admin/reviews/${versionId}/decision`, { method: 'POST', body: JSON.stringify({ decision }) });
      toast('تم حفظ قرار المراجعة');
      loadAdmin();
    } catch (e) { toast(e.message); }
  };

  $('saveSettingsBtn').onclick = async () => {
    try {
      await api('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          midgame_cooldown_sec: $('setCooldown').value,
          max_bundle_mb: $('setMaxMb').value
        })
      });
      toast('تم تحديث الإعدادات');
    } catch (e) { toast(e.message); }
  };

  (async () => {
    try {
      const { user } = await api('/api/auth/me');
      currentUser = user;
      updateAuthUI();
    } catch (_) {}
    if (location.pathname === '/dev') switchView('dev');
    else if (location.pathname === '/admin') switchView('admin');
    else if (location.pathname === '/login') switchView('auth');
    else loadGames();
  })();
</script>
</body>
</html>`;
}
