/* El-Kafi Games Platform Worker v5 — 45 Zero-Cost Features + PWA + SEO + Reports + Telemetry + Streaks + Redesigned Ops */
import { renderHomePage } from './pages/home.js';
import { renderChatPage } from './pages/chat.js';
import { renderAccountPage } from './pages/account.js';
import { renderPlayPage } from './pages/play.js';
import { renderDevPage } from './pages/dev.js';
import { renderAdminPage } from './pages/admin.js';
import { PLAY_SDK_JS } from './sdk-bundle.js';

const encoder = new TextEncoder();
const SESSION_COOKIE = 'ekg_session';
const SESSION_TTL_SEC = 60 * 60 * 24 * 14;
const COMPRESSIBLE_EXT = new Set(['html', 'js', 'mjs', 'css', 'json', 'svg', 'txt']);

const MIME = {
  html: 'text/html; charset=utf-8',
  js: 'application/javascript; charset=utf-8',
  mjs: 'application/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  json: 'application/json; charset=utf-8',
  wasm: 'application/wasm',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  mp3: 'audio/mpeg',
  ogg: 'audio/ogg',
  wav: 'audio/wav',
  zip: 'application/zip',
  txt: 'text/plain; charset=utf-8'
};

let v5SchemaReady = false;
async function ensureV5Schema(env) {
  if (v5SchemaReady) return;
  try {
    await env.DB.batch([
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS game_reports (id TEXT PRIMARY KEY, game_id TEXT NOT NULL, user_id TEXT, reason TEXT NOT NULL, details TEXT DEFAULT '', status TEXT NOT NULL DEFAULT 'open', admin_note TEXT DEFAULT '', created_at INTEGER NOT NULL, resolved_at INTEGER)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS game_errors (id TEXT PRIMARY KEY, game_id TEXT NOT NULL, message TEXT NOT NULL, source TEXT DEFAULT '', line INTEGER DEFAULT 0, user_agent TEXT DEFAULT '', created_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS user_streaks (user_id TEXT PRIMARY KEY, current_streak INTEGER NOT NULL DEFAULT 0, longest_streak INTEGER NOT NULL DEFAULT 0, last_play_day TEXT DEFAULT '', total_sessions INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS rating_helpful_votes (voter_id TEXT NOT NULL, game_id TEXT NOT NULL, rating_user_id TEXT NOT NULL, created_at INTEGER NOT NULL, PRIMARY KEY (voter_id, game_id, rating_user_id))`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS custom_ads (id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT DEFAULT '', image_url TEXT DEFAULT '', cta_text TEXT DEFAULT 'زيارة الرابط', cta_url TEXT DEFAULT '', ad_type TEXT NOT NULL DEFAULT 'image', placement TEXT NOT NULL DEFAULT 'interstitial', html_code TEXT DEFAULT '', is_active INTEGER NOT NULL DEFAULT 1, impressions INTEGER NOT NULL DEFAULT 0, clicks INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL)`)
    ]);
    v5SchemaReady = true;
  } catch (_) {}
}

const nowSec = () => Math.floor(Date.now() / 1000);
const uid = () => crypto.randomUUID();
const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const fromHex = (hex) => new Uint8Array(hex.match(/.{1,2}/g).map((x) => parseInt(x, 16)));
const sha256Hex = async (str) => toHex(await crypto.subtle.digest('SHA-256', encoder.encode(str)));

async function gzipBuffer(buf) {
  if (typeof CompressionStream === 'undefined') return { data: buf, encoding: 'none' };
  const cs = new CompressionStream('gzip');
  const writer = cs.writable.getWriter();
  writer.write(new Uint8Array(buf));
  writer.close();
  const gzBuf = await new Response(cs.readable).arrayBuffer();
  if (gzBuf.byteLength < buf.byteLength) return { data: gzBuf, encoding: 'gzip' };
  return { data: buf, encoding: 'none' };
}

async function hashPassword(password, saltHex, iterations = 100000) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  return toHex(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: fromHex(saltHex), iterations, hash: 'SHA-256' }, key, 256));
}

function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function parseCookies(req) {
  const out = {};
  (req.headers.get('Cookie') || '').split(';').forEach((p) => {
    const idx = p.indexOf('=');
    if (idx > 0) out[p.slice(0, idx).trim()] = decodeURIComponent(p.slice(idx + 1).trim());
  });
  return out;
}

const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra } });
const err = (code, message, status = 400) => json({ error: { code, message } }, status);
const html = (content, status = 200) => new Response(content, {
  status,
  headers: {
    'Content-Type': 'text/html; charset=utf-8',
    'X-Frame-Options': 'SAMEORIGIN',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
  }
});

async function readJson(req) { try { return await req.json(); } catch { return null; } }
const isAdminEmail = (email, env) => Boolean(email && env.ADMIN_EMAIL && email.trim().toLowerCase() === String(env.ADMIN_EMAIL).trim().toLowerCase());

async function getSessionUser(req, env) {
  const raw = parseCookies(req)[SESSION_COOKIE];
  if (!raw) return null;
  const hash = await sha256Hex(raw + (env.SESSION_PEPPER || ''));
  const row = await env.DB.prepare(
    `SELECT u.id, u.email, u.display_name, u.role, u.xp, u.is_suspended, s.expires_at
     FROM auth_sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? LIMIT 1`
  ).bind(hash).first();
  if (!row || row.expires_at < nowSec() || row.is_suspended) return null;
  return row;
}

async function createSessionCookie(userId, req, env) {
  const raw = toHex(crypto.getRandomValues(new Uint8Array(32)));
  const hash = await sha256Hex(raw + (env.SESSION_PEPPER || ''));
  await env.DB.prepare(
    `INSERT INTO auth_sessions (token_hash, user_id, expires_at, user_agent, ip_hint, created_at) VALUES (?, ?, ?, ?, ?, ?)`
  ).bind(hash, userId, nowSec() + SESSION_TTL_SEC, (req.headers.get('User-Agent') || '').slice(0, 180), (req.headers.get('CF-Connecting-IP') || '').slice(0, 64), nowSec()).run();
  return `${SESSION_COOKIE}=${encodeURIComponent(raw)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_TTL_SEC}`;
}

const CATALOG_CACHE_KEY = 'catalog:live:v1';
async function invalidateCatalogCache(env) {
  try { if (env.CACHE) await env.CACHE.delete(CATALOG_CACHE_KEY); } catch (_) {}
}
async function getCachedLiveCatalog(env) {
  if (env.CACHE) {
    try {
      const hit = await env.CACHE.get(CATALOG_CACHE_KEY, 'json');
      if (hit && Array.isArray(hit.games)) return hit;
    } catch (_) {}
  }
  const { results } = await env.DB.prepare(
    `SELECT g.id, g.slug, g.title_ar, g.description_ar, g.category, g.thumbnail_url, g.plays_count, g.created_at,
     COALESCE((SELECT v.bundle_size_kb FROM game_versions v WHERE v.id = g.active_version_id), 0) AS bundle_size_kb,
     (SELECT AVG(stars) FROM game_ratings r WHERE r.game_id = g.id) AS avg_rating
     FROM games g WHERE g.status = 'live' ORDER BY g.plays_count DESC LIMIT 100`
  ).all().catch(() => ({ results: [] }));
  const featuredGameId = await getSetting(env, 'featured_game_id', '');
  const payload = { games: results || [], featuredGameId, cachedAt: nowSec() };
  if (env.CACHE) {
    try { await env.CACHE.put(CATALOG_CACHE_KEY, JSON.stringify(payload), { expirationTtl: 300 }); } catch (_) {}
  }
  return payload;
}

async function runWorkersAI(env, systemPrompt, userPrompt, maxTokens = 220) {
  if (!env.AI) return { ok: false, error: 'فعّل ربط [ai] binding = "AI" داخل إعدادات Worker أو wrangler.toml أولاً' };
  try {
    const res = await env.AI.run('@cf/meta/llama-3.2-3b-instruct', {
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      max_tokens: maxTokens
    });
    const text = String(res?.response || '').trim();
    if (!text) return { ok: false, error: 'لم يرجع النموذج نصاً، حاول مجدداً' };
    return { ok: true, text };
  } catch (e) {
    return { ok: false, error: 'تعذر تشغيل Workers AI حالياً (تحقق من الحصة اليومية 10,000 Neurons)' };
  }
}

async function getSetting(env, key, fallback) {
  const row = await env.DB.prepare('SELECT value FROM platform_settings WHERE key = ?').bind(key).first();
  return row ? row.value : fallback;
}

async function logAudit(env, actorId, action, targetType, targetId, details = {}) {
  await env.DB.prepare(
    `INSERT INTO audit_logs (id, actor_id, action, target_type, target_id, details_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).bind(uid(), actorId, action, targetType, targetId, JSON.stringify(details), nowSec()).run();
}

async function handlePlayOrigin(url, env) {
  const portalOrigin = env.PORTAL_ORIGIN || 'https://games.elkafi.app';
  const match = url.pathname.match(/^\/g\/([^/]+)\/([^/]+)\/(.*)$/);
  if (!match) return new Response('Not found', { status: 404 });
  const [, gameId, versionId, rawFile] = match;
  const prefix = `games/${gameId}/${versionId}/`;
  let resolvedPath = rawFile && !rawFile.includes('..') ? rawFile : 'index.html';
  let obj = await env.GAMES_BUCKET.get(`${prefix}${resolvedPath}`);
  if (!obj && (resolvedPath === 'index.html' || !resolvedPath)) {
    const listed = await env.GAMES_BUCKET.list({ prefix, limit: 50 });
    const htmlObj = (listed.objects || []).find((o) => o.key.toLowerCase().endsWith('.html'));
    if (htmlObj) {
      resolvedPath = htmlObj.key.slice(prefix.length);
      obj = await env.GAMES_BUCKET.get(htmlObj.key);
    }
  }
  if (!obj) return new Response('Asset not found', { status: 404 });
  const ext = (resolvedPath.split('.').pop() || '').toLowerCase();
  const headers = {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Content-Security-Policy': `frame-ancestors ${portalOrigin};`,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': ext === 'html' ? 'no-cache' : 'public, max-age=86400'
  };
  // Safely handle gzip-stored R2 files without double-encoding/blank-iframe issues
  if (obj.httpMetadata?.contentEncoding === 'gzip' || COMPRESSIBLE_EXT.has(ext)) {
    const raw = new Uint8Array(await obj.arrayBuffer());
    const isGz = raw.length >= 2 && raw[0] === 0x1f && raw[1] === 0x8b;
    if (isGz && typeof DecompressionStream !== 'undefined') {
      try {
        const ds = new DecompressionStream('gzip');
        const w = ds.writable.getWriter();
        w.write(raw);
        w.close();
        const plain = await new Response(ds.readable).arrayBuffer();
        return new Response(plain, { headers });
      } catch (_) {}
    }
    if (isGz) {
      headers['Content-Encoding'] = 'gzip';
      return new Response(raw, { headers, encodeBody: 'manual' });
    }
    return new Response(raw, { headers });
  }
  return new Response(obj.body, { headers });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const playHost = new URL(env.PLAY_ORIGIN || 'https://play.elkafi.app').hostname;
    if (url.hostname === playHost) return handlePlayOrigin(url, env);

    const path = url.pathname;
    if (path.startsWith('/api/')) await ensureV5Schema(env);
    const method = req.method;

    // Serve uploaded ad images from R2
    const adMediaMatch = path.match(/^\/media\/ads\/([^/]+)$/);
    if (adMediaMatch && method === 'GET') {
      const obj = await env.GAMES_BUCKET.get(`ads/${adMediaMatch[1]}`);
      if (!obj) return new Response('Not found', { status: 404 });
      const ext = (adMediaMatch[1].split('.').pop() || 'webp').toLowerCase();
      return new Response(obj.body, { headers: { 'Content-Type': MIME[ext] || 'image/webp', 'Cache-Control': 'public, max-age=604800' } });
    }

        // Serve uploaded covers
    const mediaMatch = path.match(/^\/media\/covers\/([^/]+)\/([^/]+)$/);
    if (mediaMatch && method === 'GET') {
      const obj = await env.GAMES_BUCKET.get(`covers/${mediaMatch[1]}/${mediaMatch[2]}`);
      if (!obj) return new Response('Not found', { status: 404 });
      const ext = (mediaMatch[2].split('.').pop() || '').toLowerCase();
      return new Response(obj.body, { headers: { 'Content-Type': MIME[ext] || 'image/png', 'Cache-Control': 'public, max-age=604800' } });
    }

    // OFFICIAL PLAY SDK v2.0 (Served directly at /play-sdk.js on both portal & play origins)
    if (path === '/play-sdk.js' && method === 'GET') {
      return new Response(PLAY_SDK_JS, {
        headers: {
          'Content-Type': 'application/javascript; charset=utf-8',
          'Access-Control-Allow-Origin': '*',
          'Cache-Control': 'public, max-age=3600'
        }
      });
    }

        // V5 PWA MANIFEST
    if (path === '/manifest.webmanifest' && method === 'GET') {
      return new Response(JSON.stringify({
        name: 'الكافي للألعاب',
        short_name: 'الكافي',
        description: 'منصة ألعاب HTML5 سريعة وخفيفة تعمل على الهاتف والكمبيوتر',
        start_url: '/',
        display: 'standalone',
        background_color: '#07090e',
        theme_color: '#d4a853',
        dir: 'rtl',
        lang: 'ar',
        icons: [
          {
            src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 192 192'%3E%3Crect width='192' height='192' rx='40' fill='%2307090e'/%3E%3Crect x='14' y='14' width='164' height='164' rx='30' fill='none' stroke='%23d4a853' stroke-width='8'/%3E%3Ctext x='96' y='124' font-size='92' text-anchor='middle' fill='%23d4a853' font-family='sans-serif' font-weight='bold'%3EK%3C/text%3E%3C/svg%3E",
            sizes: '192x192',
            type: 'image/svg+xml'
          }
        ]
      }), { headers: { 'Content-Type': 'application/manifest+json; charset=utf-8', 'Cache-Control': 'public, max-age=86400' } });
    }

    // V5 SERVICE WORKER (Shell + per-game offline cache)
    if (path === '/sw.js' && method === 'GET') {
      const sw = `
const SHELL = 'ekg-shell-v5';
const OFFLINE = 'ekg-offline-v1';
self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== SHELL && k !== OFFLINE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.pathname.startsWith('/api/')) return;
  e.respondWith(
    fetch(req).then((res) => {
      if (res && res.ok && u.origin === self.location.origin) {
        const clone = res.clone();
        caches.open(SHELL).then((c) => c.put(req, clone)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(req).then((m) => m || caches.open(OFFLINE).then((c) => c.match(req))))
  );
});
`;
      return new Response(sw.trim(), { headers: { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-cache' } });
    }

    // V5 SEO: robots.txt & sitemap.xml
    if (path === '/robots.txt' && method === 'GET') {
      const origin = env.PORTAL_ORIGIN || 'https://games.elkafi.app';
      return new Response(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${origin}/sitemap.xml\n`, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=86400' }
      });
    }
    if (path === '/sitemap.xml' && method === 'GET') {
      const origin = env.PORTAL_ORIGIN || 'https://games.elkafi.app';
      const { results } = await env.DB.prepare(`SELECT id, updated_at FROM games WHERE status = 'live' ORDER BY updated_at DESC LIMIT 200`).all().catch(() => ({ results: [] }));
      const urls = [`<url><loc>${origin}/</loc></url>`, `<url><loc>${origin}/account</loc></url>`, `<url><loc>${origin}/dev</loc></url>`];
      for (const g of results || []) urls.push(`<url><loc>${origin}/play?game=${encodeURIComponent(g.id)}</loc></url>`);
      return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`, {
        headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' }
      });
    }

    // V5 PUBLIC FEATURE FLAGS & SITE META (Announcement + Featured Spotlight + Maintenance)
    if (path === '/api/features' && method === 'GET') {
      const keys = ['featured_game_id', 'announcement_text', 'maintenance_mode', 'feature_flags'];
      const map = {};
      for (const k of keys) map[k] = await getSetting(env, k, '');
      let flags = { offline: true, chat: true, challenges: true, virtual_dpad: true };
      try { if (map.feature_flags) flags = { ...flags, ...JSON.parse(map.feature_flags) }; } catch {}
      return json({
        featuredGameId: map.featured_game_id || '',
        announcement: map.announcement_text || '',
        maintenance: map.maintenance_mode === '1',
        flags
      });
    }

        // V5.5: Cloudflare Workers AI Smart Game Recommendation (uses free 10k Neurons/day)
    if (path === '/api/ai/recommend' && method === 'POST') {
      const b = await readJson(req);
      const mood = String(b?.mood || '').trim().slice(0, 160);
      if (!mood) return err('empty', 'اكتب نوع اللعبة التي تريدها', 400);
      const cat = await getCachedLiveCatalog(env);
      const summary = (cat.games || []).slice(0, 20).map((g) => `- ${g.title_ar} (${g.category})`).join('\n') || 'لا توجد ألعاب بعد';
      const out = await runWorkersAI(
        env,
        'أنت مساعد ألعاب عربي مختصر لمنصة الكافي للألعاب. رشّح لعبة أو لعبتين فقط من القائمة المتاحة بالعربية في جملتين واضحتين.',
        `طلب اللاعب: ${mood}\nالألعاب المتاحة:\n${summary}`,
        140
      );
      if (!out.ok) return err('ai_unavailable', out.error, 503);
      return json({ recommendation: out.text });
    }

        // V5.7: Public Custom & AdSense Ad Delivery + Event Tracking (no-store + 'all' placement)
    if (path === '/api/ads/active' && method === 'GET') {
      const placement = String(url.searchParams.get('placement') || 'banner_home');
      const adsEnabled = (await getSetting(env, 'ads_enabled', 'true')) !== 'false';
      if (!adsEnabled) return new Response(JSON.stringify({ ad: null, adsenseClientId: '' }), { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
      const adsenseClientId = await getSetting(env, 'adsense_client_id', '');
      const { results } = await env.DB.prepare(
        `SELECT id, title, description, image_url, cta_text, cta_url, ad_type, placement, html_code FROM custom_ads WHERE is_active = 1 AND (placement = ? OR placement = 'all') ORDER BY created_at DESC LIMIT 15`
      ).bind(placement).all().catch(() => ({ results: [] }));
      const list = results || [];
      const pick = list.length ? list[Math.floor(Math.random() * list.length)] : null;
      return new Response(JSON.stringify({ ad: pick, adsenseClientId }), {
        status: 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
      });
    }
    const adEvM = path.match(/^\/api\/ads\/([^/]+)\/event$/);
    if (adEvM && method === 'POST') {
      const b = await readJson(req);
      const col = b?.type === 'click' ? 'clicks' : 'impressions';
      await env.DB.prepare(`UPDATE custom_ads SET ${col} = ${col} + 1 WHERE id = ?`).bind(adEvM[1]).run().catch(() => {});
      return json({ ok: true });
    }

        if (path === '/api/health') {
      return json({ ok: true, service: 'elkafi-games-v4', d1: Boolean(env.DB), r2: Boolean(env.GAMES_BUCKET), kv: Boolean(env.CACHE) });
    }

    // AUTH (new users ALWAYS start as 'player' except ADMIN_EMAIL)
    if (path === '/api/auth/register' && method === 'POST') {
      const b = await readJson(req);
      if (!b?.email || !b?.password || !b?.displayName) return err('invalid_input', 'الاسم والبريد وكلمة المرور مطلوبة', 400);
      const email = String(b.email).trim().toLowerCase();
      if (!email.includes('@') || String(b.password).length < 8) return err('weak_credentials', 'بريد صالح وكلمة مرور 8 أحرف على الأقل', 400);
      if (await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first()) return err('email_exists', 'هذا البريد مسجل بالفعل', 409);
      const userId = uid();
      const role = isAdminEmail(email, env) ? 'admin' : 'player';
      const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
      const pwHash = await hashPassword(String(b.password), salt);
      const ts = nowSec();
      await env.DB.batch([
        env.DB.prepare('INSERT INTO users (id, email, display_name, role, created_at) VALUES (?, ?, ?, ?, ?)').bind(userId, email, String(b.displayName).trim().slice(0, 60), role, ts),
        env.DB.prepare('INSERT INTO auth_credentials (user_id, password_hash, salt, iterations, updated_at) VALUES (?, ?, ?, 100000, ?)').bind(userId, pwHash, salt, ts)
      ]);
      const cookie = await createSessionCookie(userId, req, env);
      return json({ user: { id: userId, email, displayName: String(b.displayName).trim(), role, isAdmin: role === 'admin' && isAdminEmail(email, env) } }, 201, { 'Set-Cookie': cookie });
    }

    if (path === '/api/auth/login' && method === 'POST') {
      const b = await readJson(req);
      if (!b?.email || !b?.password) return err('invalid_input', 'أدخل البريد وكلمة المرور', 400);
      const email = String(b.email).trim().toLowerCase();
      const u = await env.DB.prepare(
        `SELECT u.id, u.email, u.display_name, u.role, u.is_suspended, c.password_hash, c.salt, c.iterations
         FROM users u JOIN auth_credentials c ON c.user_id = u.id WHERE u.email = ? LIMIT 1`
      ).bind(email).first();
      if (!u || u.is_suspended) return err('invalid_login', 'بيانات الدخول غير صحيحة', 401);
      if (!constantTimeEqual(await hashPassword(String(b.password), u.salt, u.iterations), u.password_hash)) return err('invalid_login', 'بيانات الدخول غير صحيحة', 401);
      const cookie = await createSessionCookie(u.id, req, env);
      return json({ user: { id: u.id, email: u.email, displayName: u.display_name, role: u.role, isAdmin: u.role === 'admin' && isAdminEmail(u.email, env) } }, 200, { 'Set-Cookie': cookie });
    }

    if (path === '/api/auth/logout' && method === 'POST') {
      const raw = parseCookies(req)[SESSION_COOKIE];
      if (raw) await env.DB.prepare('DELETE FROM auth_sessions WHERE token_hash = ?').bind(await sha256Hex(raw + (env.SESSION_PEPPER || ''))).run();
      return json({ ok: true }, 200, { 'Set-Cookie': `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0` });
    }

    if (path === '/api/auth/me' && method === 'GET') {
      const u = await getSessionUser(req, env);
      if (!u) return json({ user: null });
      return json({ user: { id: u.id, email: u.email, displayName: u.display_name, role: u.role, xp: u.xp, isAdmin: u.role === 'admin' && isAdminEmail(u.email, env) } });
    }

    // DEVELOPER REQUEST (Players request access; Admin approves)
    if (path === '/api/account/developer-request' && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      const b = await readJson(req);
      if (!b?.studioName || !b?.reason) return err('invalid_input', 'أدخل اسم الاستوديو وسبب الطلب', 400);
      await env.DB.prepare(
        `INSERT INTO developer_requests (id, user_id, studio_name, portfolio_url, reason, status, created_at) VALUES (?, ?, ?, ?, ?, 'pending', ?)`
      ).bind(uid(), u.id, String(b.studioName).slice(0, 80), String(b.portfolioUrl || '').slice(0, 200), String(b.reason).slice(0, 500), nowSec()).run();
      return json({ ok: true });
    }

    // CHAT API
    if (path === '/api/chat/messages' && method === 'GET') {
      const room = url.searchParams.get('room') || 'global';
      const { results } = await env.DB.prepare(
        `SELECT m.id, m.user_id, m.message, m.created_at, u.display_name, u.role
         FROM chat_messages m JOIN users u ON u.id = m.user_id WHERE m.room = ? ORDER BY m.created_at DESC LIMIT 60`
      ).bind(room).all();
      return json({ messages: results.reverse() });
    }

    if (path === '/api/chat/messages' && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول للمشاركة في الدردشة', 401);
      const b = await readJson(req);
      const msg = String(b?.message || '').trim().slice(0, 400);
      if (!msg) return err('empty', 'الرسالة فارغة', 400);
      if (/(https?:\/\/[^\s]+){3,}|(.)\2{10,}/i.test(msg)) return err('spam', 'تم رفض الرسالة بسبب نمط مزعج', 400);
      const last = await env.DB.prepare('SELECT created_at FROM chat_messages WHERE user_id = ? ORDER BY created_at DESC LIMIT 1').bind(u.id).first();
      if (last && (nowSec() - last.created_at) < 3) return err('cooldown', 'انتظر 3 ثوانٍ قبل إرسال رسالة أخرى', 429);
      const room = String(b?.room || 'global').replace(/[^a-zA-Z0-9:_-]/g, '').slice(0, 48) || 'global';
      await env.DB.batch([
        env.DB.prepare(`INSERT INTO chat_messages (id, room, user_id, message, created_at) VALUES (?, ?, ?, ?, ?)`).bind(uid(), room, u.id, msg, nowSec()),
        env.DB.prepare('UPDATE users SET xp = xp + 2 WHERE id = ?').bind(u.id)
      ]);
      return json({ ok: true });
    }

    // GAMES API (Favorites, Recent, Sorting, Ratings)
    if (path === '/api/games/recent' && method === 'GET') {
      const u = await getSessionUser(req, env);
      if (!u) return json({ games: [] });
      const { results } = await env.DB.prepare(
        `SELECT DISTINCT g.id, g.title_ar, g.category, g.thumbnail_url, g.plays_count
         FROM play_sessions s JOIN games g ON g.id = s.game_id
         WHERE s.user_id = ? AND g.status = 'live' ORDER BY s.started_at DESC LIMIT 6`
      ).bind(u.id).all();
      return json({ games: results });
    }

    if (path === '/api/games' && method === 'GET') {
      const u = await getSessionUser(req, env);
      const cat = url.searchParams.get('category');
      const q = (url.searchParams.get('q') || '').trim();
      const sort = url.searchParams.get('sort') || 'popular';
      if (!u && (!cat || cat === 'all') && !q && sort === 'popular') {
        const cached = await getCachedLiveCatalog(env);
        return json(cached, 200, { 'X-Cache': 'KV-EDGE' });
      }
      const binds = [];
      let sql = `SELECT g.id, g.slug, g.title_ar, g.description_ar, g.category, g.thumbnail_url, g.plays_count,
                 COALESCE((SELECT v.bundle_size_kb FROM game_versions v WHERE v.id = g.active_version_id), 0) AS bundle_size_kb,
                 (SELECT AVG(stars) FROM game_ratings r WHERE r.game_id = g.id) AS avg_rating,
                 ${u ? `(SELECT COUNT(*) FROM game_favorites f WHERE f.game_id = g.id AND f.user_id = ?)` : '0'} AS is_fav
                 FROM games g WHERE g.status = 'live'`;
      if (u) binds.push(u.id);
      if (cat && cat !== 'all') { sql += ' AND g.category = ?'; binds.push(cat); }
      if (q) { sql += ' AND (g.title_ar LIKE ? OR g.title_en LIKE ? OR g.description_ar LIKE ?)'; binds.push(`%${q}%`, `%${q}%`, `%${q}%`); }
      if (sort === 'favorites' && u) { sql += ` AND EXISTS (SELECT 1 FROM game_favorites f WHERE f.game_id = g.id AND f.user_id = ?)`; binds.push(u.id); }
      sql += sort === 'newest' ? ' ORDER BY g.created_at DESC' : (sort === 'rated' ? ' ORDER BY avg_rating DESC, g.plays_count DESC' : ' ORDER BY g.plays_count DESC');
      sql += ' LIMIT 60';
      const { results } = await env.DB.prepare(sql).bind(...binds).all();
      const featuredGameId = await getSetting(env, 'featured_game_id', '');
      return json({ games: results, featuredGameId });
    }

    const favM = path.match(/^\/api\/games\/([^/]+)\/favorite$/);
    if (favM && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول لإضافة اللعبة للمفضلة', 401);
      const ex = await env.DB.prepare('SELECT 1 FROM game_favorites WHERE user_id = ? AND game_id = ?').bind(u.id, favM[1]).first();
      if (ex) {
        await env.DB.prepare('DELETE FROM game_favorites WHERE user_id = ? AND game_id = ?').bind(u.id, favM[1]).run();
        return json({ favorited: false });
      }
      await env.DB.prepare('INSERT INTO game_favorites (user_id, game_id, created_at) VALUES (?, ?, ?)').bind(u.id, favM[1], nowSec()).run();
      return json({ favorited: true });
    }

    const rateM = path.match(/^\/api\/games\/([^/]+)\/ratings$/);
    if (rateM && method === 'GET') {
      let results = [];
      try {
        const r = await env.DB.prepare(
          `SELECT r.user_id, r.stars, r.comment, r.created_at, u.display_name,
           (SELECT COUNT(*) FROM rating_helpful_votes hv WHERE hv.game_id = r.game_id AND hv.rating_user_id = r.user_id) AS helpful_count
           FROM game_ratings r JOIN users u ON u.id = r.user_id WHERE r.game_id = ? ORDER BY helpful_count DESC, r.created_at DESC LIMIT 30`
        ).bind(rateM[1]).all();
        results = r.results || [];
      } catch (_) {
        const r = await env.DB.prepare(
          `SELECT r.user_id, r.stars, r.comment, r.created_at, u.display_name, 0 AS helpful_count
           FROM game_ratings r JOIN users u ON u.id = r.user_id WHERE r.game_id = ? ORDER BY r.created_at DESC LIMIT 30`
        ).bind(rateM[1]).all().catch(() => ({ results: [] }));
        results = r.results || [];
      }
      return json({ ratings: results });
    }
    if (rateM && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول لتقييم اللعبة', 401);
      const b = await readJson(req);
      const stars = Math.min(5, Math.max(1, Number(b?.stars || 5)));
      await env.DB.batch([
        env.DB.prepare(`INSERT OR REPLACE INTO game_ratings (user_id, game_id, stars, comment, created_at) VALUES (?, ?, ?, ?, ?)`).bind(u.id, rateM[1], stars, String(b?.comment || '').slice(0, 300), nowSec()),
        env.DB.prepare('UPDATE users SET xp = xp + 5 WHERE id = ?').bind(u.id)
      ]);
      return json({ ok: true });
    }

    // V5: Helpful Vote on Rating
    if (path === '/api/ratings/helpful' && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول للتصويت', 401);
      const b = await readJson(req);
      if (!b?.gameId || !b?.ratingUserId) return err('invalid', 'بيانات غير مكتملة', 400);
      const ex = await env.DB.prepare('SELECT 1 FROM rating_helpful_votes WHERE voter_id = ? AND game_id = ? AND rating_user_id = ?').bind(u.id, String(b.gameId), String(b.ratingUserId)).first();
      if (ex) {
        await env.DB.prepare('DELETE FROM rating_helpful_votes WHERE voter_id = ? AND game_id = ? AND rating_user_id = ?').bind(u.id, String(b.gameId), String(b.ratingUserId)).run();
        return json({ voted: false });
      }
      await env.DB.prepare('INSERT INTO rating_helpful_votes (voter_id, game_id, rating_user_id, created_at) VALUES (?, ?, ?, ?)').bind(u.id, String(b.gameId), String(b.ratingUserId), nowSec()).run();
      return json({ voted: true });
    }

    // V5: Player Account Stats & Streak
    if (path === '/api/account/stats' && method === 'GET') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      const [streak, favs, ratings, sessions] = await Promise.all([
        env.DB.prepare('SELECT current_streak, longest_streak, total_sessions FROM user_streaks WHERE user_id = ?').bind(u.id).first().catch(() => null),
        env.DB.prepare('SELECT COUNT(*) AS c FROM game_favorites WHERE user_id = ?').bind(u.id).first().catch(() => ({ c: 0 })),
        env.DB.prepare('SELECT COUNT(*) AS c FROM game_ratings WHERE user_id = ?').bind(u.id).first().catch(() => ({ c: 0 })),
        env.DB.prepare('SELECT COUNT(*) AS c FROM play_sessions WHERE user_id = ?').bind(u.id).first().catch(() => ({ c: 0 }))
      ]);
      return json({
        streak: streak?.current_streak || 0,
        longestStreak: streak?.longest_streak || 0,
        totalSessions: streak?.total_sessions || sessions?.c || 0,
        favoritesCount: favs?.c || 0,
        ratingsCount: ratings?.c || 0
      });
    }

    // V5: In-Game Problem Report
    const repM = path.match(/^\/api\/games\/([^/]+)\/report$/);
    if (repM && method === 'POST') {
      const u = await getSessionUser(req, env);
      const b = await readJson(req);
      const reason = String(b?.reason || '').trim().slice(0, 60);
      if (!reason) return err('invalid', 'اختر سبب البلاغ', 400);
      await env.DB.prepare(`INSERT INTO game_reports (id, game_id, user_id, reason, details, status, created_at) VALUES (?, ?, ?, ?, ?, 'open', ?)`)
        .bind(uid(), repM[1], u ? u.id : null, reason, String(b?.details || '').slice(0, 500), nowSec()).run();
      return json({ ok: true });
    }

    // V5: Game JS Error Telemetry
    const errM = path.match(/^\/api\/games\/([^/]+)\/error$/);
    if (errM && method === 'POST') {
      const b = await readJson(req);
      const message = String(b?.message || '').trim().slice(0, 300);
      if (!message) return json({ ok: false });
      await env.DB.prepare(`INSERT INTO game_errors (id, game_id, message, source, line, user_agent, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`)
        .bind(uid(), errM[1], message, String(b?.source || '').slice(0, 180), Number(b?.line || 0), (req.headers.get('User-Agent') || '').slice(0, 180), nowSec()).run();
      return json({ ok: true });
    }

    const sm = path.match(/^\/api\/games\/([^/]+)\/session$/);
    if (sm && method === 'POST') {
      const g = await env.DB.prepare('SELECT id, title_ar, active_version_id, status FROM games WHERE id = ?').bind(sm[1]).first();
      if (!g || g.status !== 'live') return err('not_found', 'اللعبة غير متاحة حالياً', 404);
      const u = await getSessionUser(req, env);
      const sid = uid();
      const stmts = [
        env.DB.prepare('INSERT INTO play_sessions (id, game_id, version_id, user_id, session_secret, started_at, device_type) VALUES (?, ?, ?, ?, ?, ?, ?)')
          .bind(sid, g.id, g.active_version_id, u ? u.id : null, toHex(crypto.getRandomValues(new Uint8Array(16))), nowSec(), /mobile|android|iphone/i.test(req.headers.get('User-Agent') || '') ? 'mobile' : 'desktop'),
        env.DB.prepare('UPDATE games SET plays_count = plays_count + 1 WHERE id = ?').bind(g.id)
      ];
      if (u) stmts.push(env.DB.prepare('UPDATE users SET xp = xp + 3 WHERE id = ?').bind(u.id));
      await env.DB.batch(stmts);
      if (u) {
        try {
          const today = new Date().toISOString().slice(0, 10);
          const yday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
          const stRow = await env.DB.prepare('SELECT current_streak, longest_streak, last_play_day, total_sessions FROM user_streaks WHERE user_id = ?').bind(u.id).first();
          if (!stRow) {
            await env.DB.prepare('INSERT INTO user_streaks (user_id, current_streak, longest_streak, last_play_day, total_sessions, updated_at) VALUES (?, 1, 1, ?, 1, ?)').bind(u.id, today, nowSec()).run();
          } else {
            const cur = stRow.last_play_day === today ? stRow.current_streak : (stRow.last_play_day === yday ? stRow.current_streak + 1 : 1);
            const lng = Math.max(stRow.longest_streak || 1, cur);
            await env.DB.prepare('UPDATE user_streaks SET current_streak = ?, longest_streak = ?, last_play_day = ?, total_sessions = total_sessions + 1, updated_at = ? WHERE user_id = ?').bind(cur, lng, today, nowSec(), u.id).run();
          }
        } catch (_) {}
      }
      const playOrigin = env.PLAY_ORIGIN || 'https://play.elkafi.app';
      const portalOrigin = env.PORTAL_ORIGIN || 'https://games.elkafi.app';
      return json({ sessionId: sid, titleAr: g.title_ar, iframeUrl: `${playOrigin}/g/${g.id}/${g.active_version_id}/index.html?portal=${encodeURIComponent(portalOrigin)}&sid=${sid}&gid=${g.id}&vid=${g.active_version_id}` });
    }

    const scM = path.match(/^\/api\/games\/([^/]+)\/score$/);
    if (scM && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول لحفظ نتيجتك في لوحة الصدارة', 401);
      const b = await readJson(req);
      const score = Number(b?.score);
      if (!Number.isFinite(score) || score < 0) return err('invalid_score', 'نتيجة غير صالحة', 400);
      const ex = await env.DB.prepare('SELECT score FROM leaderboards WHERE game_id = ? AND user_id = ?').bind(scM[1], u.id).first().catch(() => null);
      if (!ex || score > Number(ex.score || 0)) {
        await env.DB.batch([
          env.DB.prepare('INSERT OR REPLACE INTO leaderboards (game_id, user_id, score, updated_at) VALUES (?, ?, ?, ?)').bind(scM[1], u.id, score, nowSec()),
          env.DB.prepare('UPDATE users SET xp = xp + 5 WHERE id = ?').bind(u.id)
        ]);
        return json({ ok: true, best: true, score });
      }
      return json({ ok: true, best: false, score: ex.score });
    }

        const lm = path.match(/^\/api\/games\/([^/]+)\/leaderboard$/);
    if (lm && method === 'GET') {
      const { results } = await env.DB.prepare(
        `SELECT l.score, u.display_name FROM leaderboards l JOIN users u ON u.id = l.user_id WHERE l.game_id = ? ORDER BY l.score DESC LIMIT 20`
      ).bind(lm[1]).all();
      return json({ scores: results });
    }

    if (path === '/api/ad/decision' && method === 'POST') {
      const b = await readJson(req);
      const type = b?.type === 'rewarded' ? 'rewarded' : 'midgame';
      if ((await getSetting(env, 'ads_enabled', 'true')) === 'false') return json({ show: false });
      const cooldown = Number(await getSetting(env, 'midgame_cooldown_sec', '180'));
      const s = b?.sessionId ? await env.DB.prepare('SELECT id, game_id, last_ad_at FROM play_sessions WHERE id = ?').bind(b.sessionId).first() : null;
      const ts = nowSec();
      if (type === 'midgame' && s?.last_ad_at && (ts - s.last_ad_at) < cooldown) return json({ show: false, reason: 'cooldown' });
      if (s) {
        const g = await env.DB.prepare('SELECT developer_id FROM games WHERE id = ?').bind(s.game_id).first();
        const ecpm = Number(await getSetting(env, type === 'rewarded' ? 'ecpm_rewarded_usd' : 'ecpm_midgame_usd', type === 'rewarded' ? '3.50' : '1.80'));
        const sharePct = Number(await getSetting(env, 'rev_share_percent', '70')) / 100;
        const gross = ecpm / 1000;
        const stmts = [env.DB.prepare('UPDATE play_sessions SET last_ad_at = ? WHERE id = ?').bind(ts, s.id)];
        if (g) stmts.push(env.DB.prepare(`INSERT INTO earnings_ledger (id, developer_id, game_id, session_id, source_type, gross_usd, dev_share_usd, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).bind(uid(), g.developer_id, s.game_id, s.id, type === 'rewarded' ? 'rewarded_ad' : 'midgame_ad', gross, gross * sharePct, ts));
        await env.DB.batch(stmts);
      }
      return json({ show: true, type });
    }

    // DEVELOPER API (with automatic lossless Gzip compression on upload!)
    if (path.startsWith('/api/dev/')) {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      if (u.role !== 'dev' && u.role !== 'admin') return err('forbidden', 'هذا القسم للمطورين المعتمدين فقط', 403);

      if (path === '/api/dev/games' && method === 'GET') {
        const { results } = await env.DB.prepare(
          `SELECT g.*, (SELECT gr.feedback_note FROM game_reviews gr WHERE gr.game_id = g.id ORDER BY gr.reviewed_at DESC LIMIT 1) AS last_feedback,
           (SELECT gv.id FROM game_versions gv WHERE gv.game_id = g.id ORDER BY gv.created_at DESC LIMIT 1) AS latest_version_id
           FROM games g WHERE g.developer_id = ? ORDER BY g.updated_at DESC`
        ).bind(u.id).all();
        return json({ games: results });
      }

      if (path === '/api/dev/games' && method === 'POST') {
        const b = await readJson(req);
        const titleAr = String(b?.titleAr || b?.titleEn || '').trim();
        if (!titleAr) return err('invalid_input', 'أدخل اسم اللعبة على الأقل', 400);
        const titleEn = String(b?.titleEn || titleAr).trim();
        const gameId = uid(); const versionId = uid(); const ts = nowSec();
        const rawSlug = String(b?.slug || titleEn || 'game').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 36);
        const slug = (rawSlug || 'game') + '-' + gameId.slice(0, 6);
        await env.DB.batch([
          env.DB.prepare(`INSERT INTO games (id, slug, title_ar, title_en, description_ar, description_en, category, orientation, status, developer_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, ?)`).bind(gameId, slug, titleAr, titleEn, String(b?.descriptionAr || ''), String(b?.descriptionEn || ''), b?.category || 'arcade', b?.orientation || 'any', u.id, ts, ts),
          env.DB.prepare(`INSERT INTO game_versions (id, game_id, version_tag, r2_prefix, bundle_size_kb, status, created_at) VALUES (?, ?, ?, ?, 0, 'draft', ?)`).bind(versionId, gameId, String(b?.versionTag || '1.0.0').slice(0, 20), `games/${gameId}/${versionId}/`, ts)
        ]);
        return json({ ok: true, gameId, versionId, slug }, 201);
      }

      if (path === '/api/dev/upload/cover' && method === 'POST') {
        const fd = await req.formData();
        const gameId = String(fd.get('gameId') || '');
        const file = fd.get('file') || fd.get('cover');
        if (!gameId || !file || typeof file === 'string') return err('invalid_upload', 'ملف الصورة مطلوب', 400);
        const g = await env.DB.prepare('SELECT id, developer_id FROM games WHERE id = ?').bind(gameId).first();
        if (!g || (g.developer_id !== u.id && u.role !== 'admin')) return err('forbidden', 'غير مصرح', 403);
        const ext = (file.name.split('.').pop() || 'webp').toLowerCase().replace(/[^a-z0-9]/g, '');
        if (!['png', 'jpg', 'jpeg', 'webp'].includes(ext)) return err('invalid_type', 'صيغة غير مدعومة', 400);
        const fn = `${uid()}.${ext}`;
        await env.GAMES_BUCKET.put(`covers/${gameId}/${fn}`, await file.arrayBuffer(), { httpMetadata: { contentType: MIME[ext] } });
        const urlPath = `/media/covers/${gameId}/${fn}`;
        await env.DB.prepare('UPDATE games SET thumbnail_url = ?, updated_at = ? WHERE id = ?').bind(urlPath, nowSec(), gameId).run();
        return json({ ok: true, url: urlPath });
      }

      if (path === '/api/dev/upload/game-file' && method === 'POST') {
        const fd = await req.formData();
        const gameId = String(fd.get('gameId') || '');
        let versionId = String(fd.get('versionId') || '');
        const versionTag = String(fd.get('versionTag') || '1.0.0').slice(0, 20);
        const file = fd.get('file');
        if (!gameId || !file || typeof file === 'string') return err('invalid_upload', 'بيانات الملف ناقصة', 400);
        const g = await env.DB.prepare('SELECT id, developer_id FROM games WHERE id = ?').bind(gameId).first();
        if (!g || (g.developer_id !== u.id && u.role !== 'admin')) return err('forbidden', 'غير مصرح', 403);
        if (!versionId) {
          const lv = await env.DB.prepare('SELECT id FROM game_versions WHERE game_id = ? ORDER BY created_at DESC LIMIT 1').bind(gameId).first();
          if (lv && lv.id) {
            versionId = lv.id;
          } else {
            versionId = uid();
            await env.DB.prepare(`INSERT INTO game_versions (id, game_id, version_tag, r2_prefix, bundle_size_kb, status, created_at) VALUES (?, ?, ?, ?, 0, 'draft', ?)`).bind(versionId, gameId, versionTag, `games/${gameId}/${versionId}/`, nowSec()).run();
          }
        }
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const ext = (safeName.split('.').pop() || '').toLowerCase();
        if (!MIME[ext]) return err('invalid_type', 'نوع الملف غير مسموح', 400);
        const rawBuf = await file.arrayBuffer();
        const { data: finalBuf, encoding } = COMPRESSIBLE_EXT.has(ext) ? await gzipBuffer(rawBuf) : { data: rawBuf, encoding: 'none' };
        const httpMetadata = { contentType: MIME[ext] };
        if (encoding === 'gzip') httpMetadata.contentEncoding = 'gzip';
        await env.GAMES_BUCKET.put(`games/${gameId}/${versionId}/${safeName}`, finalBuf, { httpMetadata });
        if (ext === 'html' && safeName.toLowerCase() !== 'index.html') {
          await env.GAMES_BUCKET.put(`games/${gameId}/${versionId}/index.html`, finalBuf, { httpMetadata });
        }
        const storedKb = Math.max(1, Math.round(finalBuf.byteLength / 1024));
        await env.DB.batch([
          env.DB.prepare('UPDATE game_versions SET bundle_size_kb = bundle_size_kb + ? WHERE id = ?').bind(storedKb, versionId),
          env.DB.prepare(`INSERT INTO file_compression_stats (id, game_id, version_id, file_name, raw_bytes, stored_bytes, encoding, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).bind(uid(), gameId, versionId, safeName, rawBuf.byteLength, finalBuf.byteLength, encoding, nowSec())
        ]);
        return json({ ok: true, fileName: safeName, rawBytes: rawBuf.byteLength, storedBytes: finalBuf.byteLength, encoding });
      }

      const devEdit = path.match(/^\/api\/dev\/games\/([^/]+)$/);
      if (devEdit && method === 'PUT') {
        const g = await env.DB.prepare('SELECT id, developer_id FROM games WHERE id = ?').bind(devEdit[1]).first();
        if (!g || (g.developer_id !== u.id && u.role !== 'admin')) return err('forbidden', 'غير مصرح', 403);
        const b = await readJson(req);
        await env.DB.prepare(`UPDATE games SET title_ar = ?, title_en = ?, description_ar = ?, description_en = ?, category = ?, orientation = ?, updated_at = ? WHERE id = ?`)
          .bind(String(b.titleAr || '').trim(), String(b.titleEn || '').trim(), String(b.descriptionAr || ''), String(b.descriptionEn || ''), b.category || 'arcade', b.orientation || 'any', nowSec(), g.id).run();
        return json({ ok: true });
      }
      if (devEdit && method === 'DELETE') {
        const g = await env.DB.prepare('SELECT id, developer_id, status FROM games WHERE id = ?').bind(devEdit[1]).first();
        if (!g || (g.developer_id !== u.id && u.role !== 'admin')) return err('forbidden', 'غير مصرح', 403);
        if (g.status === 'live' && u.role !== 'admin') return err('cannot_delete_live', 'لا يمكن حذف لعبة منشورة', 409);
        await env.DB.prepare('DELETE FROM games WHERE id = ?').bind(g.id).run();
        return json({ ok: true });
      }

      const devPrev = path.match(/^\/api\/dev\/games\/([^/]+)\/preview$/);
      if (devPrev && method === 'GET') {
        const g = await env.DB.prepare('SELECT id, title_ar, developer_id FROM games WHERE id = ?').bind(devPrev[1]).first();
        if (!g || (g.developer_id !== u.id && u.role !== 'admin')) return err('forbidden', 'غير مصرح', 403);
        const v = await env.DB.prepare('SELECT id, version_tag FROM game_versions WHERE game_id = ? ORDER BY created_at DESC LIMIT 1').bind(g.id).first();
        if (!v) return err('no_version', 'لا توجد نسخة مرفوعة بعد', 404);
        const playOrigin = env.PLAY_ORIGIN || 'https://play.elkafi.app';
        const portalOrigin = env.PORTAL_ORIGIN || 'https://games.elkafi.app';
        return json({ titleAr: g.title_ar, versionTag: v.version_tag, previewUrl: `${playOrigin}/g/${g.id}/${v.id}/index.html?portal=${encodeURIComponent(portalOrigin)}&mode=sandbox&gid=${g.id}&vid=${v.id}` });
      }

      const sub = path.match(/^\/api\/dev\/games\/([^/]+)\/submit$/);
      if (sub && method === 'POST') {
        const g = await env.DB.prepare('SELECT id, developer_id FROM games WHERE id = ?').bind(sub[1]).first();
        if (!g || (g.developer_id !== u.id && u.role !== 'admin')) return err('forbidden', 'غير مصرح', 403);
        const b = await readJson(req);
        const ts = nowSec();
        let vid = b?.versionId || (await env.DB.prepare('SELECT id FROM game_versions WHERE game_id = ? ORDER BY created_at DESC LIMIT 1').bind(g.id).first())?.id;
        if (!vid) {
          vid = uid();
          await env.DB.prepare(`INSERT INTO game_versions (id, game_id, version_tag, r2_prefix, bundle_size_kb, status, submitted_at, created_at) VALUES (?, ?, ?, ?, 0, 'pending_review', ?, ?)`).bind(vid, g.id, String(b?.versionTag || '1.0.0'), `games/${g.id}/${vid}/`, ts, ts).run();
        } else {
          await env.DB.prepare(`UPDATE game_versions SET status = 'pending_review', submitted_at = ? WHERE id = ?`).bind(ts, vid).run();
        }
        await env.DB.prepare(`UPDATE games SET status = 'pending_review', updated_at = ? WHERE id = ?`).bind(ts, g.id).run();
        return json({ ok: true, versionId: vid });
      }

      if (path === '/api/dev/earnings' && method === 'GET') {
        const total = await env.DB.prepare(`SELECT COALESCE(SUM(dev_share_usd), 0) AS totalUsd, COUNT(*) AS impressions FROM earnings_ledger WHERE developer_id = ?`).bind(u.id).first();
        const paidOut = await env.DB.prepare(`SELECT COALESCE(SUM(amount_usd), 0) AS s FROM payout_requests WHERE developer_id = ? AND status IN ('pending', 'paid')`).bind(u.id).first();
        const { results: byGame } = await env.DB.prepare(`SELECT g.title_ar, COUNT(e.id) AS impressions, COALESCE(SUM(e.dev_share_usd), 0) AS earned_usd FROM games g LEFT JOIN earnings_ledger e ON e.game_id = g.id WHERE g.developer_id = ? GROUP BY g.id`).bind(u.id).all();
        const { results: payouts } = await env.DB.prepare(`SELECT id, amount_usd, method, destination, status FROM payout_requests WHERE developer_id = ? ORDER BY created_at DESC LIMIT 20`).bind(u.id).all();
        return json({ summary: { totalUsd: total?.totalUsd || 0, availableUsd: Math.max(0, (total?.totalUsd || 0) - (paidOut?.s || 0)), impressions: total?.impressions || 0, revSharePercent: Number(await getSetting(env, 'rev_share_percent', '70')) }, byGame, payouts });
      }

      // V5.5: Workers AI Arabic Game Description & English Title Generator
      if (path === '/api/dev/ai/describe' && method === 'POST') {
        const b = await readJson(req);
        const title = String(b?.titleAr || '').trim().slice(0, 80);
        const category = String(b?.category || 'arcade');
        if (!title) return err('invalid', 'اكتب اسم اللعبة أولاً', 400);
        const out = await runWorkersAI(
          env,
          'أنت كاتب محتوى ألعاب عربي محترف. اكتب وصفاً جذاباً ومختصراً للعبة HTML5 بالعربية (3 جمل كحد أقصى) يتضمن فكرة اللعبة وطريقة اللعب بدون مقدمات.',
          `اسم اللعبة: ${title}\nالتصنيف: ${category}`,
          180
        );
        if (!out.ok) return err('ai_unavailable', out.error, 503);
        return json({ descriptionAr: out.text });
      }

            // V5: Dev Error Telemetry Viewer
      const devErrM = path.match(/^\/api\/dev\/games\/([^/]+)\/errors$/);
      if (devErrM && method === 'GET') {
        const own = await env.DB.prepare('SELECT id FROM games WHERE id = ? AND developer_id = ?').bind(devErrM[1], u.id).first();
        if (!own && u.role !== 'admin') return err('forbidden', 'غير مصرح', 403);
        const { results } = await env.DB.prepare('SELECT id, message, source, line, created_at FROM game_errors WHERE game_id = ? ORDER BY created_at DESC LIMIT 30').bind(devErrM[1]).all().catch(() => ({ results: [] }));
        return json({ errors: results || [] });
      }

      if (path === '/api/dev/payouts' && method === 'POST') {
        const b = await readJson(req);
        const amt = Number(b?.amountUsd);
        const minPay = Number(await getSetting(env, 'min_payout_usd', '10'));
        if (!Number.isFinite(amt) || amt < minPay || !b?.destination) return err('invalid_payout', `الحد الأدنى للسحب هو $${minPay}`, 400);
        const ts = nowSec();
        await env.DB.prepare(`INSERT INTO payout_requests (id, developer_id, amount_usd, method, destination, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'pending', ?, ?)`).bind(uid(), u.id, amt, String(b.method || 'bankily'), String(b.destination).slice(0, 120), ts, ts).run();
        return json({ ok: true });
      }
    }

    // HIDDEN LOCKED ADMIN API (Strictly ADMIN_EMAIL only)
    if (path.startsWith('/api/admin/')) {
      const u = await getSessionUser(req, env);
      if (!u || u.role !== 'admin' || !isAdminEmail(u.email, env)) return new Response('Not found', { status: 404 });

      if (path === '/api/admin/overview' && method === 'GET') {
        const [gc, pc, uc, rev] = await Promise.all([
          env.DB.prepare('SELECT COUNT(*) AS c FROM games').first(),
          env.DB.prepare(`SELECT COUNT(*) AS c FROM game_versions WHERE status = 'pending_review'`).first(),
          env.DB.prepare('SELECT COUNT(*) AS c FROM users').first(),
          env.DB.prepare('SELECT COALESCE(SUM(gross_usd), 0) AS c FROM earnings_ledger').first()
        ]);
        return json({ stats: { games: gc.c, pendingReviews: pc.c, users: uc.c, grossRevenueUsd: rev.c } });
      }

      if (path === '/api/admin/reviews' && method === 'GET') {
        const { results } = await env.DB.prepare(
          `SELECT v.id AS version_id, v.game_id, v.version_tag, v.bundle_size_kb, v.submitted_at, g.title_ar, g.description_ar, g.thumbnail_url, u.email AS developer_email
           FROM game_versions v JOIN games g ON g.id = v.game_id JOIN users u ON u.id = g.developer_id
           WHERE v.status = 'pending_review' ORDER BY v.submitted_at ASC`
        ).all();
        return json({ reviews: results });
      }

      const admPrev = path.match(/^\/api\/admin\/reviews\/([^/]+)\/preview$/);
      if (admPrev && method === 'GET') {
        const row = await env.DB.prepare(`SELECT v.id AS version_id, v.game_id, v.version_tag, g.title_ar FROM game_versions v JOIN games g ON g.id = v.game_id WHERE v.id = ? LIMIT 1`).bind(admPrev[1]).first();
        if (!row) return err('not_found', 'غير موجود', 404);
        const playOrigin = env.PLAY_ORIGIN || 'https://play.elkafi.app';
        const portalOrigin = env.PORTAL_ORIGIN || 'https://games.elkafi.app';
        return json({ titleAr: row.title_ar, versionTag: row.version_tag, previewUrl: `${playOrigin}/g/${row.game_id}/${row.version_id}/index.html?portal=${encodeURIComponent(portalOrigin)}&mode=sandbox&gid=${row.game_id}&vid=${row.version_id}` });
      }

      const dm = path.match(/^\/api\/admin\/reviews\/([^/]+)\/decision$/);
      if (dm && method === 'POST') {
        const b = await readJson(req);
        if (!['approved', 'changes_requested', 'rejected'].includes(b?.decision)) return err('invalid_decision', 'قرار غير صالح', 400);
        const ver = await env.DB.prepare('SELECT id, game_id FROM game_versions WHERE id = ?').bind(dm[1]).first();
        if (!ver) return err('not_found', 'النسخة غير موجودة', 404);
        const ts = nowSec();
        await env.DB.batch([
          env.DB.prepare('UPDATE game_versions SET status = ? WHERE id = ?').bind(b.decision, ver.id),
          env.DB.prepare(`INSERT INTO game_reviews (id, game_id, version_id, reviewer_id, decision, feedback_note, checklist_json, reviewed_at) VALUES (?, ?, ?, ?, ?, ?, '{}', ?)`).bind(uid(), ver.game_id, ver.id, u.id, b.decision, String(b.note || ''), ts),
          b.decision === 'approved'
            ? env.DB.prepare(`UPDATE games SET status = 'live', active_version_id = ?, updated_at = ? WHERE id = ?`).bind(ver.id, ts, ver.game_id)
            : env.DB.prepare(`UPDATE games SET status = ?, updated_at = ? WHERE id = ?`).bind(b.decision, ts, ver.game_id)
        ]);
        await invalidateCatalogCache(env);
        await logAudit(env, u.id, `review_${b.decision}`, 'game_version', ver.id, { gameId: ver.game_id });
        return json({ ok: true });
      }

      if (path === '/api/admin/developer-requests' && method === 'GET') {
        const { results } = await env.DB.prepare(
          `SELECT r.*, u.email, u.display_name FROM developer_requests r JOIN users u ON u.id = r.user_id ORDER BY r.created_at DESC LIMIT 50`
        ).all();
        return json({ requests: results });
      }

      const drm = path.match(/^\/api\/admin\/developer-requests\/([^/]+)$/);
      if (drm && method === 'PUT') {
        const b = await readJson(req);
        if (!['approved', 'rejected'].includes(b?.status)) return err('invalid', 'حالة غير صالحة', 400);
        const r = await env.DB.prepare('SELECT user_id FROM developer_requests WHERE id = ?').bind(drm[1]).first();
        if (!r) return err('not_found', 'غير موجود', 404);
        const stmts = [env.DB.prepare('UPDATE developer_requests SET status = ?, reviewed_at = ? WHERE id = ?').bind(b.status, nowSec(), drm[1])];
        if (b.status === 'approved') stmts.push(env.DB.prepare(`UPDATE users SET role = 'dev' WHERE id = ? AND role = 'player'`).bind(r.user_id));
        await env.DB.batch(stmts);
        await logAudit(env, u.id, `dev_request_${b.status}`, 'developer_request', drm[1], {});
        return json({ ok: true });
      }

      const cm = path.match(/^\/api\/admin\/chat\/([^/]+)$/);
      if (cm && method === 'DELETE') {
        await env.DB.prepare('DELETE FROM chat_messages WHERE id = ?').bind(cm[1]).run();
        return json({ ok: true });
      }

      if (path === '/api/admin/payouts' && method === 'GET') {
        const { results } = await env.DB.prepare(`SELECT p.*, u.display_name FROM payout_requests p JOIN users u ON u.id = p.developer_id ORDER BY p.created_at DESC LIMIT 50`).all();
        return json({ payouts: results });
      }
      const pm = path.match(/^\/api\/admin\/payouts\/([^/]+)$/);
      if (pm && method === 'PUT') {
        const b = await readJson(req);
        await env.DB.prepare('UPDATE payout_requests SET status = ?, updated_at = ? WHERE id = ?').bind(String(b?.status), nowSec(), pm[1]).run();
        return json({ ok: true });
      }

      if (path === '/api/admin/settings' && method === 'GET') {
        const { results } = await env.DB.prepare('SELECT key, value FROM platform_settings').all();
        return json({ settings: Object.fromEntries(results.map((r) => [r.key, r.value])) });
      }
      if (path === '/api/admin/settings' && method === 'PUT') {
        const b = await readJson(req); const ts = nowSec(); const stmts = [];
        for (const k of ['ads_enabled', 'midgame_cooldown_sec', 'max_bundle_mb', 'maintenance_mode', 'rev_share_percent', 'ecpm_midgame_usd', 'ecpm_rewarded_usd', 'min_payout_usd', 'featured_game_id', 'announcement_text', 'feature_flags', 'adsense_client_id']) {
          if (b && k in b) stmts.push(env.DB.prepare('INSERT OR REPLACE INTO platform_settings (key, value, updated_at) VALUES (?, ?, ?)').bind(k, String(b[k]), ts));
        }
        if (stmts.length) await env.DB.batch(stmts);
        await invalidateCatalogCache(env);
        return json({ ok: true });
      }
      // V5.5: Workers AI Review & Content Moderation Assistant
      if (path === '/api/admin/ai/moderate' && method === 'POST') {
        const b = await readJson(req);
        const text = String(b?.text || '').trim().slice(0, 600);
        if (!text) return err('empty', 'أدخل نصاً للفحص', 400);
        const out = await runWorkersAI(
          env,
          'أنت مراجع جودة وأمان لمنصة ألعاب عربية. قيّم النص التالي في سطرين فقط: هل هو مناسب للنشر؟ وهل فيه ملاحظات تحسين؟',
          text,
          140
        );
        if (!out.ok) return err('ai_unavailable', out.error, 503);
        return json({ verdict: out.text });
      }

            // V5.6: Admin Ad Manager (Custom Image/CTA Ads + Google AdSense/HTML Units)
      if (path === '/api/admin/ads' && method === 'GET') {
        const { results } = await env.DB.prepare('SELECT * FROM custom_ads ORDER BY created_at DESC LIMIT 50').all().catch(() => ({ results: [] }));
        return json({ ads: results || [] });
      }
      if (path === '/api/admin/upload/ad-image' && method === 'POST') {
        const fd = await req.formData();
        const file = fd.get('file') || fd.get('image');
        if (!file || typeof file === 'string') return err('invalid_upload', 'ملف صورة الإعلان مطلوب', 400);
        const ext = (file.name.split('.').pop() || 'webp').toLowerCase().replace(/[^a-z0-9]/g, '');
        if (!['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext)) return err('invalid_type', 'صيغة غير مدعومة', 400);
        const fn = `${uid()}.${ext}`;
        await env.GAMES_BUCKET.put(`ads/${fn}`, await file.arrayBuffer(), { httpMetadata: { contentType: MIME[ext] || 'image/webp' } });
        return json({ ok: true, url: `/media/ads/${fn}` });
      }
      if (path === '/api/admin/ads' && method === 'POST') {
        const b = await readJson(req);
        const title = String(b?.title || '').trim().slice(0, 100);
        if (!title) return err('invalid', 'أدخل عنوان الإعلان', 400);
        const adType = b?.adType === 'adsense' ? 'adsense' : 'image';
        const placement = ['all', 'interstitial', 'rewarded', 'banner_home', 'banner_play'].includes(b?.placement) ? b.placement : 'banner_home';
        const id = uid();
        await env.DB.prepare(`CREATE TABLE IF NOT EXISTS custom_ads (id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT DEFAULT '', image_url TEXT DEFAULT '', cta_text TEXT DEFAULT 'زيارة الرابط', cta_url TEXT DEFAULT '', ad_type TEXT NOT NULL DEFAULT 'image', placement TEXT NOT NULL DEFAULT 'banner_home', html_code TEXT DEFAULT '', is_active INTEGER NOT NULL DEFAULT 1, impressions INTEGER NOT NULL DEFAULT 0, clicks INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL)`).run().catch(() => {});
        await env.DB.prepare(
          `INSERT INTO custom_ads (id, title, description, image_url, cta_text, cta_url, ad_type, placement, html_code, is_active, impressions, clicks, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 0, ?)`
        ).bind(
          id, title, String(b?.description || '').slice(0, 260), String(b?.imageUrl || '').slice(0, 400),
          String(b?.ctaText || 'زيارة الرابط').slice(0, 40), String(b?.ctaUrl || '').slice(0, 400),
          adType, placement, String(b?.htmlCode || '').slice(0, 4000), nowSec()
        ).run();
        await logAudit(env, u.id, 'ad_create', 'custom_ad', id, { title, adType, placement });
        return json({ ok: true, id }, 201);
      }
      const adIdM = path.match(/^\/api\/admin\/ads\/([^/]+)$/);
      if (adIdM && method === 'PUT') {
        const b = await readJson(req);
        const active = b?.isActive ? 1 : 0;
        await env.DB.prepare('UPDATE custom_ads SET is_active = ? WHERE id = ?').bind(active, adIdM[1]).run();
        return json({ ok: true });
      }
      if (adIdM && method === 'DELETE') {
        await env.DB.prepare('DELETE FROM custom_ads WHERE id = ?').bind(adIdM[1]).run();
        return json({ ok: true });
      }

            // V5: Admin Game Reports Queue
      if (path === '/api/admin/reports' && method === 'GET') {
        const { results } = await env.DB.prepare(
          `SELECT r.*, g.title_ar FROM game_reports r LEFT JOIN games g ON g.id = r.game_id ORDER BY CASE r.status WHEN 'open' THEN 0 ELSE 1 END, r.created_at DESC LIMIT 50`
        ).all().catch(() => ({ results: [] }));
        return json({ reports: results || [] });
      }
      const admRepM = path.match(/^\/api\/admin\/reports\/([^/]+)$/);
      if (admRepM && method === 'PUT') {
        const b = await readJson(req);
        const st = ['open', 'resolved', 'dismissed'].includes(b?.status) ? b.status : 'resolved';
        await env.DB.prepare('UPDATE game_reports SET status = ?, admin_note = ?, resolved_at = ? WHERE id = ?').bind(st, String(b?.note || '').slice(0, 300), nowSec(), admRepM[1]).run();
        return json({ ok: true });
      }

      // V5: Admin One-Click Games List for Spotlight Manager
      if (path === '/api/admin/games' && method === 'GET') {
        const { results } = await env.DB.prepare(`SELECT id, title_ar, status, plays_count FROM games ORDER BY plays_count DESC LIMIT 100`).all().catch(() => ({ results: [] }));
        return json({ games: results || [] });
      }

      // V5: Admin One-Click JSON Backup Export
      if (path === '/api/admin/backup' && method === 'GET') {
        const [games, users, devReqs, payouts, settings, reports] = await Promise.all([
          env.DB.prepare('SELECT id, slug, title_ar, category, status, plays_count, developer_id, created_at FROM games').all().catch(() => ({ results: [] })),
          env.DB.prepare('SELECT id, email, display_name, role, xp, created_at FROM users').all().catch(() => ({ results: [] })),
          env.DB.prepare('SELECT * FROM developer_requests').all().catch(() => ({ results: [] })),
          env.DB.prepare('SELECT * FROM payout_requests').all().catch(() => ({ results: [] })),
          env.DB.prepare('SELECT * FROM platform_settings').all().catch(() => ({ results: [] })),
          env.DB.prepare('SELECT * FROM game_reports').all().catch(() => ({ results: [] }))
        ]);
        return new Response(JSON.stringify({
          exportedAt: new Date().toISOString(),
          games: games.results || [],
          users: users.results || [],
          developer_requests: devReqs.results || [],
          payout_requests: payouts.results || [],
          platform_settings: settings.results || [],
          game_reports: reports.results || []
        }, null, 2), {
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Content-Disposition': 'attachment; filename="elkafi-games-backup.json"',
            'Cache-Control': 'no-store'
          }
        });
      }

      if (path === '/api/admin/audit' && method === 'GET') {
        const { results } = await env.DB.prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 30').all();
        return json({ logs: results });
      }
    }

    // PAGE ROUTES (Admin returns silent 404 to everyone except ADMIN_EMAIL!)
    if (path === '/' || path === '/home') return html(renderHomePage());
    if (path === '/chat') return html(renderChatPage());
    if (path === '/account' || path === '/login') return html(renderAccountPage());
    if (path === '/play') return html(renderPlayPage());
    if (path === '/dev') return html(renderDevPage());
    if (path === '/admin') {
      const u = await getSessionUser(req, env);
      if (!u || u.role !== 'admin' || !isAdminEmail(u.email, env)) {
        return new Response('Not found', { status: 404 });
      }
      return html(renderAdminPage());
    }

    return new Response('Not found', { status: 404 });
  },

  // Cloudflare Cron Trigger: daily cleanup to keep D1 & KV inside Free Tier limits
  async scheduled(event, env, ctx) {
    ctx.waitUntil((async () => {
      const ts = nowSec();
      try {
        await env.DB.batch([
          env.DB.prepare('DELETE FROM auth_sessions WHERE expires_at < ?').bind(ts),
          env.DB.prepare('DELETE FROM game_errors WHERE created_at < ?').bind(ts - 14 * 86400),
          env.DB.prepare('DELETE FROM chat_messages WHERE created_at < ?').bind(ts - 30 * 86400)
        ]);
      } catch (_) {}
      await invalidateCatalogCache(env);
      await getCachedLiveCatalog(env).catch(() => {});
    })());
  }
};
