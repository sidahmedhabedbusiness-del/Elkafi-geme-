/* El-Kafi Games Platform Worker v4 — Hidden Admin + Gzip Compression + Chat + Dev Requests + Ratings + Favorites */
import { renderHomePage } from './pages/home.js';
import { renderChatPage } from './pages/chat.js';
import { renderAccountPage } from './pages/account.js';
import { renderPlayPage } from './pages/play.js';
import { renderDevPage } from './pages/dev.js';
import { renderAdminPage } from './pages/admin.js';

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
  status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Frame-Options': 'SAMEORIGIN', 'X-Content-Type-Options': 'nosniff' }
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
  if (obj.httpMetadata?.contentEncoding) headers['Content-Encoding'] = obj.httpMetadata.contentEncoding;
  return new Response(obj.body, { headers });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const playHost = new URL(env.PLAY_ORIGIN || 'https://play.elkafi.app').hostname;
    if (url.hostname === playHost) return handlePlayOrigin(url, env);

    const path = url.pathname;
    const method = req.method;

    // Serve uploaded covers
    const mediaMatch = path.match(/^\/media\/covers\/([^/]+)\/([^/]+)$/);
    if (mediaMatch && method === 'GET') {
      const obj = await env.GAMES_BUCKET.get(`covers/${mediaMatch[1]}/${mediaMatch[2]}`);
      if (!obj) return new Response('Not found', { status: 404 });
      const ext = (mediaMatch[2].split('.').pop() || '').toLowerCase();
      return new Response(obj.body, { headers: { 'Content-Type': MIME[ext] || 'image/png', 'Cache-Control': 'public, max-age=604800' } });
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
      await env.DB.batch([
        env.DB.prepare(`INSERT INTO chat_messages (id, room, user_id, message, created_at) VALUES (?, ?, ?, ?, ?)`).bind(uid(), String(b?.room || 'global').slice(0, 32), u.id, msg, nowSec()),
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
      let sql = `SELECT g.id, g.slug, g.title_ar, g.category, g.thumbnail_url, g.plays_count,
                 (SELECT AVG(stars) FROM game_ratings r WHERE r.game_id = g.id) AS avg_rating,
                 ${u ? `(SELECT COUNT(*) FROM game_favorites f WHERE f.game_id = g.id AND f.user_id = '${u.id}')` : '0'} AS is_fav
                 FROM games g WHERE g.status = 'live'`;
      const binds = [];
      if (cat && cat !== 'all') { sql += ' AND g.category = ?'; binds.push(cat); }
      if (q) { sql += ' AND (g.title_ar LIKE ? OR g.title_en LIKE ?)'; binds.push(`%${q}%`, `%${q}%`); }
      if (sort === 'favorites' && u) sql += ` AND EXISTS (SELECT 1 FROM game_favorites f WHERE f.game_id = g.id AND f.user_id = '${u.id}')`;
      sql += sort === 'newest' ? ' ORDER BY g.created_at DESC' : (sort === 'rated' ? ' ORDER BY avg_rating DESC, g.plays_count DESC' : ' ORDER BY g.plays_count DESC');
      sql += ' LIMIT 60';
      const { results } = await env.DB.prepare(sql).bind(...binds).all();
      return json({ games: results });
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
      const { results } = await env.DB.prepare(
        `SELECT r.stars, r.comment, u.display_name FROM game_ratings r JOIN users u ON u.id = r.user_id WHERE r.game_id = ? ORDER BY r.created_at DESC LIMIT 30`
      ).bind(rateM[1]).all();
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
      const playOrigin = env.PLAY_ORIGIN || 'https://play.elkafi.app';
      const portalOrigin = env.PORTAL_ORIGIN || 'https://games.elkafi.app';
      return json({ sessionId: sid, titleAr: g.title_ar, iframeUrl: `${playOrigin}/g/${g.id}/${g.active_version_id}/index.html?portal=${encodeURIComponent(portalOrigin)}&sid=${sid}&gid=${g.id}&vid=${g.active_version_id}` });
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
      if ((await getSetting(env, 'ads_enabled', 'true')) !== 'true') return json({ show: false });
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
        if (!b?.titleAr || !b?.titleEn || !b?.slug) return err('invalid_input', 'أكمل الاسم والرابط المختصر', 400);
        const gameId = uid(); const versionId = uid(); const ts = nowSec();
        const slug = String(b.slug).toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 48);
        await env.DB.batch([
          env.DB.prepare(`INSERT INTO games (id, slug, title_ar, title_en, description_ar, description_en, category, orientation, status, developer_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, ?)`).bind(gameId, slug, b.titleAr, b.titleEn, String(b.descriptionAr || ''), String(b.descriptionEn || ''), b.category || 'arcade', b.orientation || 'any', u.id, ts, ts),
          env.DB.prepare(`INSERT INTO game_versions (id, game_id, version_tag, r2_prefix, bundle_size_kb, status, created_at) VALUES (?, ?, ?, ?, 0, 'draft', ?)`).bind(versionId, gameId, String(b.versionTag || '1.0.0').slice(0, 20), `games/${gameId}/${versionId}/`, ts)
        ]);
        return json({ ok: true, gameId, versionId, slug }, 201);
      }

      if (path === '/api/dev/upload/cover' && method === 'POST') {
        const fd = await req.formData();
        const gameId = String(fd.get('gameId') || '');
        const file = fd.get('file');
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
        const versionId = String(fd.get('versionId') || '');
        const file = fd.get('file');
        if (!gameId || !versionId || !file || typeof file === 'string') return err('invalid_upload', 'بيانات الملف ناقصة', 400);
        const g = await env.DB.prepare('SELECT id, developer_id FROM games WHERE id = ?').bind(gameId).first();
        if (!g || (g.developer_id !== u.id && u.role !== 'admin')) return err('forbidden', 'غير مصرح', 403);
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
        for (const k of ['ads_enabled', 'midgame_cooldown_sec', 'max_bundle_mb', 'maintenance_mode', 'rev_share_percent', 'ecpm_midgame_usd', 'ecpm_rewarded_usd', 'min_payout_usd']) {
          if (b && k in b) stmts.push(env.DB.prepare('INSERT OR REPLACE INTO platform_settings (key, value, updated_at) VALUES (?, ?, ?)').bind(k, String(b[k]), ts));
        }
        if (stmts.length) await env.DB.batch(stmts);
        return json({ ok: true });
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
  }
};
