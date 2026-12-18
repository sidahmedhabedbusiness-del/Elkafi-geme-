/* El-Kafi Games Platform Worker (games.elkafi.app + play.elkafi.app) */
import { renderPortalHTML } from './portal-html.js';

const encoder = new TextEncoder();
const SESSION_COOKIE = 'ekg_session';
const SESSION_TTL_SEC = 60 * 60 * 24 * 14; // 14 days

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
  txt: 'text/plain; charset=utf-8',
  data: 'application/octet-stream'
};

function nowSec() {
  return Math.floor(Date.now() / 1000);
}

function uid() {
  return crypto.randomUUID();
}

function toHex(buf) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
  return bytes;
}

async function sha256Hex(str) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(str));
  return toHex(digest);
}

async function hashPassword(password, saltHex, iterations = 100000) {
  const keyMaterial = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: fromHex(saltHex), iterations, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  return toHex(bits);
}

function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function parseCookies(req) {
  const out = {};
  const raw = req.headers.get('Cookie') || '';
  raw.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > 0) out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  });
  return out;
}

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extraHeaders }
  });
}

function err(code, message, status = 400) {
  return json({ error: { code, message } }, status);
}

async function readJson(req) {
  try { return await req.json(); } catch { return null; }
}

function isAdminEmail(email, env) {
  if (!email || !env.ADMIN_EMAIL) return false;
  return email.trim().toLowerCase() === String(env.ADMIN_EMAIL).trim().toLowerCase();
}

async function getSessionUser(req, env) {
  const cookies = parseCookies(req);
  const rawToken = cookies[SESSION_COOKIE];
  if (!rawToken) return null;
  const tokenHash = await sha256Hex(rawToken + (env.SESSION_PEPPER || ''));
  const row = await env.DB.prepare(
    `SELECT u.id, u.email, u.display_name, u.role, u.xp, u.is_suspended, s.expires_at
     FROM auth_sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? LIMIT 1`
  ).bind(tokenHash).first();
  if (!row || row.expires_at < nowSec() || row.is_suspended) return null;
  return row;
}

async function createSessionCookie(userId, req, env) {
  const tokenBytes = crypto.getRandomValues(new Uint8Array(32));
  const rawToken = toHex(tokenBytes);
  const tokenHash = await sha256Hex(rawToken + (env.SESSION_PEPPER || ''));
  const exp = nowSec() + SESSION_TTL_SEC;
  await env.DB.prepare(
    `INSERT INTO auth_sessions (token_hash, user_id, expires_at, user_agent, ip_hint, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).bind(
    tokenHash,
    userId,
    exp,
    (req.headers.get('User-Agent') || '').slice(0, 180),
    (req.headers.get('CF-Connecting-IP') || '').slice(0, 64),
    nowSec()
  ).run();
  return `${SESSION_COOKIE}=${encodeURIComponent(rawToken)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_TTL_SEC}`;
}

async function getSetting(env, key, fallback) {
  const row = await env.DB.prepare('SELECT value FROM platform_settings WHERE key = ?').bind(key).first();
  return row ? row.value : fallback;
}

async function logAudit(env, actorId, action, targetType, targetId, details = {}) {
  await env.DB.prepare(
    `INSERT INTO audit_logs (id, actor_id, action, target_type, target_id, details_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).bind(uid(), actorId, action, targetType, targetId, JSON.stringify(details), nowSec()).run();
}

async function handlePlayOrigin(req, url, env) {
  const portalOrigin = env.PORTAL_ORIGIN || 'https://games.elkafi.app';
  const path = url.pathname;

  if (path === '/sdk/play-sdk.js') {
    return new Response(PLAY_SDK_PLACEHOLDER, {
      headers: {
        'Content-Type': 'application/javascript; charset=utf-8',
        'Cache-Control': 'public, max-age=300',
        'X-Content-Type-Options': 'nosniff'
      }
    });
  }

  // Format: /g/{gameId}/{versionId}/{filePath...}
  const match = path.match(/^\/g\/([^/]+)\/([^/]+)\/(.*)$/);
  if (!match) return new Response('Not found', { status: 404 });

  const [, gameId, versionId, rawFile] = match;
  const filePath = rawFile && !rawFile.includes('..') ? rawFile : 'index.html';
  const key = `games/${gameId}/${versionId}/${filePath}`;
  const obj = await env.GAMES_BUCKET.get(key);
  if (!obj) return new Response('Asset not found', { status: 404 });

  const ext = (filePath.split('.').pop() || '').toLowerCase();
  const headers = new Headers();
  headers.set('Content-Type', MIME[ext] || 'application/octet-stream');
  headers.set('Content-Security-Policy', `frame-ancestors ${portalOrigin};`);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Cache-Control', ext === 'html' ? 'no-cache' : 'public, max-age=86400');

  return new Response(obj.body, { headers });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const playHost = new URL(env.PLAY_ORIGIN || 'https://play.elkafi.app').hostname;
    if (url.hostname === playHost) {
      return handlePlayOrigin(req, url, env);
    }

    const path = url.pathname;
    const method = req.method;

    // Health check
    if (path === '/api/health') {
      return json({
        ok: true,
        service: 'elkafi-games',
        d1: Boolean(env.DB),
        r2: Boolean(env.GAMES_BUCKET),
        kv: Boolean(env.CACHE),
        adminConfigured: Boolean(env.ADMIN_EMAIL)
      });
    }

    // AUTH ROUTES
    if (path === '/api/auth/register' && method === 'POST') {
      const body = await readJson(req);
      if (!body || !body.email || !body.password || !body.displayName) {
        return err('invalid_input', 'الاسم والبريد وكلمة المرور مطلوبة', 400);
      }
      const email = String(body.email).trim().toLowerCase();
      const password = String(body.password);
      const displayName = String(body.displayName).trim().slice(0, 60);
      const wantsDev = body.accountType === 'dev';
      if (!email.includes('@') || password.length < 8) {
        return err('weak_credentials', 'يرجى إدخال بريد صالح وكلمة مرور من 8 أحرف على الأقل', 400);
      }
      const existing = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first();
      if (existing) return err('email_exists', 'هذا البريد مسجل بالفعل', 409);

      const userId = uid();
      const role = isAdminEmail(email, env) ? 'admin' : (wantsDev ? 'dev' : 'player');
      const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
      const pwHash = await hashPassword(password, salt, 100000);
      const ts = nowSec();

      await env.DB.batch([
        env.DB.prepare('INSERT INTO users (id, email, display_name, role, created_at) VALUES (?, ?, ?, ?, ?)')
          .bind(userId, email, displayName, role, ts),
        env.DB.prepare('INSERT INTO auth_credentials (user_id, password_hash, salt, iterations, updated_at) VALUES (?, ?, ?, ?, ?)')
          .bind(userId, pwHash, salt, 100000, ts)
      ]);

      const cookie = await createSessionCookie(userId, req, env);
      return json({ user: { id: userId, email, displayName, role } }, 201, { 'Set-Cookie': cookie });
    }

    if (path === '/api/auth/login' && method === 'POST') {
      const body = await readJson(req);
      if (!body || !body.email || !body.password) return err('invalid_input', 'أدخل البريد وكلمة المرور', 400);
      const email = String(body.email).trim().toLowerCase();
      const user = await env.DB.prepare(
        `SELECT u.id, u.email, u.display_name, u.role, u.is_suspended, c.password_hash, c.salt, c.iterations
         FROM users u JOIN auth_credentials c ON c.user_id = u.id WHERE u.email = ? LIMIT 1`
      ).bind(email).first();
      if (!user || user.is_suspended) return err('invalid_login', 'بيانات الدخول غير صحيحة', 401);

      const candidate = await hashPassword(String(body.password), user.salt, user.iterations);
      if (!constantTimeEqual(candidate, user.password_hash)) return err('invalid_login', 'بيانات الدخول غير صحيحة', 401);

      const cookie = await createSessionCookie(user.id, req, env);
      return json({
        user: {
          id: user.id,
          email: user.email,
          displayName: user.display_name,
          role: user.role,
          isAdmin: user.role === 'admin' && isAdminEmail(user.email, env)
        }
      }, 200, { 'Set-Cookie': cookie });
    }

    if (path === '/api/auth/logout' && method === 'POST') {
      const cookies = parseCookies(req);
      if (cookies[SESSION_COOKIE]) {
        const tokenHash = await sha256Hex(cookies[SESSION_COOKIE] + (env.SESSION_PEPPER || ''));
        await env.DB.prepare('DELETE FROM auth_sessions WHERE token_hash = ?').bind(tokenHash).run();
      }
      return json({ ok: true }, 200, {
        'Set-Cookie': `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`
      });
    }

    if (path === '/api/auth/me' && method === 'GET') {
      const user = await getSessionUser(req, env);
      if (!user) return json({ user: null });
      return json({
        user: {
          id: user.id,
          email: user.email,
          displayName: user.display_name,
          role: user.role,
          xp: user.xp,
          isAdmin: user.role === 'admin' && isAdminEmail(user.email, env)
        }
      });
    }

    // PUBLIC PORTAL API
    if (path === '/api/games' && method === 'GET') {
      const category = url.searchParams.get('category');
      const q = (url.searchParams.get('q') || '').trim();
      let sql = `SELECT g.id, g.slug, g.title_ar, g.title_en, g.description_ar, g.category, g.orientation, g.thumbnail_url, g.plays_count, g.avg_session_sec, g.active_version_id, u.display_name AS developer_name
                 FROM games g JOIN users u ON u.id = g.developer_id WHERE g.status = 'live'`;
      const binds = [];
      if (category && category !== 'all') { sql += ' AND g.category = ?'; binds.push(category); }
      if (q) { sql += ' AND (g.title_ar LIKE ? OR g.title_en LIKE ?)'; binds.push(`%${q}%`, `%${q}%`); }
      sql += ' ORDER BY g.plays_count DESC, g.created_at DESC LIMIT 60';
      const { results } = await env.DB.prepare(sql).bind(...binds).all();
      return json({ games: results });
    }

    const sessionMatch = path.match(/^\/api\/games\/([^/]+)\/session$/);
    if (sessionMatch && method === 'POST') {
      const gameId = sessionMatch[1];
      const game = await env.DB.prepare('SELECT id, active_version_id, status FROM games WHERE id = ?').bind(gameId).first();
      if (!game || game.status !== 'live') return err('not_found', 'اللعبة غير متاحة حالياً', 404);
      const user = await getSessionUser(req, env);
      const sessionId = uid();
      const secret = toHex(crypto.getRandomValues(new Uint8Array(16)));
      const ua = req.headers.get('User-Agent') || '';
      const deviceType = /mobile|android|iphone/i.test(ua) ? 'mobile' : 'desktop';
      await env.DB.batch([
        env.DB.prepare('INSERT INTO play_sessions (id, game_id, version_id, user_id, session_secret, started_at, device_type) VALUES (?, ?, ?, ?, ?, ?, ?)')
          .bind(sessionId, game.id, game.active_version_id, user ? user.id : null, secret, nowSec(), deviceType),
        env.DB.prepare('UPDATE games SET plays_count = plays_count + 1 WHERE id = ?').bind(game.id)
      ]);
      const playOrigin = env.PLAY_ORIGIN || 'https://play.elkafi.app';
      const portalOrigin = env.PORTAL_ORIGIN || 'https://games.elkafi.app';
      const iframeUrl = `${playOrigin}/g/${game.id}/${game.active_version_id}/index.html?portal=${encodeURIComponent(portalOrigin)}&sid=${sessionId}&gid=${game.id}&vid=${game.active_version_id}`;
      return json({ sessionId, iframeUrl });
    }

    if (path === '/api/ad/decision' && method === 'POST') {
      const body = await readJson(req);
      const type = body?.type === 'rewarded' ? 'rewarded' : 'midgame';
      const adsEnabled = (await getSetting(env, 'ads_enabled', 'true')) === 'true';
      if (!adsEnabled) return json({ show: false, reason: 'ads_disabled' });
      const cooldown = Number(await getSetting(env, 'midgame_cooldown_sec', '180'));
      const session = body?.sessionId
        ? await env.DB.prepare('SELECT id, last_ad_at FROM play_sessions WHERE id = ?').bind(body.sessionId).first()
        : null;
      const ts = nowSec();
      if (type === 'midgame' && session && session.last_ad_at && (ts - session.last_ad_at) < cooldown) {
        return json({ show: false, reason: 'cooldown', retryInSec: cooldown - (ts - session.last_ad_at) });
      }
      if (session) {
        // Watching either midgame or rewarded resets midgame timer (Poki rule)
        await env.DB.prepare('UPDATE play_sessions SET last_ad_at = ? WHERE id = ?').bind(ts, session.id).run();
      }
      return json({ show: true, type });
    }

    if (path === '/api/scores' && method === 'POST') {
      const user = await getSessionUser(req, env);
      if (!user) return err('auth_required', 'سجّل الدخول لحفظ نتيجتك في لوحة الصدارة', 401);
      const body = await readJson(req);
      const score = Number(body?.score);
      if (!body?.sessionId || !Number.isFinite(score) || score < 0) return err('invalid_score', 'نتيجة غير صالحة', 400);

      const session = await env.DB.prepare(
        `SELECT s.id, s.game_id, s.started_at, g.max_score_per_sec
         FROM play_sessions s JOIN games g ON g.id = s.game_id WHERE s.id = ? LIMIT 1`
      ).bind(body.sessionId).first();
      if (!session) return err('invalid_session', 'جلسة اللعب غير صالحة', 404);

      const elapsed = Math.max(1, nowSec() - session.started_at);
      const maxAllowed = Math.ceil(elapsed * session.max_score_per_sec);
      if (score > maxAllowed) {
        return err('score_rejected', 'النتيجة تجاوزت الحد المنطقي لمدة اللعب', 422);
      }

      const id = uid();
      await env.DB.prepare(
        'INSERT INTO leaderboards (id, game_id, user_id, score, session_id, verified, created_at) VALUES (?, ?, ?, ?, ?, 1, ?)'
      ).bind(id, session.game_id, user.id, Math.floor(score), session.id, nowSec()).run();
      return json({ ok: true, id, score: Math.floor(score) });
    }

    if (path === '/api/telemetry/error' && method === 'POST') {
      const body = await readJson(req);
      if (!body?.gameId || !body?.versionId || !body?.message) return json({ ok: true });
      const msg = String(body.message).slice(0, 400);
      const existing = await env.DB.prepare(
        'SELECT id FROM game_errors WHERE game_id = ? AND version_id = ? AND error_message = ? LIMIT 1'
      ).bind(body.gameId, body.versionId, msg).first();
      if (existing) {
        await env.DB.prepare('UPDATE game_errors SET occurrences = occurrences + 1, last_seen_at = ? WHERE id = ?')
          .bind(nowSec(), existing.id).run();
      } else {
        await env.DB.prepare(
          'INSERT INTO game_errors (id, game_id, version_id, error_message, stack_trace, user_agent, occurrences, last_seen_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)'
        ).bind(uid(), body.gameId, body.versionId, msg, String(body.stack || '').slice(0, 1200), (req.headers.get('User-Agent') || '').slice(0, 180), nowSec()).run();
      }
      return json({ ok: true });
    }

    // DEVELOPER API (role: dev | admin)
    if (path.startsWith('/api/dev/')) {
      const user = await getSessionUser(req, env);
      if (!user) return err('auth_required', 'يجب تسجيل الدخول أولاً', 401);
      if (user.role !== 'dev' && user.role !== 'admin') {
        return err('forbidden', 'هذا القسم مخصص للمطورين فقط', 403);
      }

      if (path === '/api/dev/games' && method === 'GET') {
        const { results } = await env.DB.prepare(
          'SELECT * FROM games WHERE developer_id = ? ORDER BY updated_at DESC'
        ).bind(user.id).all();
        return json({ games: results });
      }

      if (path === '/api/dev/games' && method === 'POST') {
        const body = await readJson(req);
        if (!body?.titleAr || !body?.titleEn || !body?.slug) {
          return err('invalid_input', 'أدخل اسم اللعبة بالعربية والإنجليزية والرابط المختصر', 400);
        }
        const gameId = uid();
        const slug = String(body.slug).toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 48);
        const ts = nowSec();
        await env.DB.prepare(
          `INSERT INTO games (id, slug, title_ar, title_en, description_ar, category, orientation, status, developer_id, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, ?)`
        ).bind(gameId, slug, body.titleAr, body.titleEn, body.descriptionAr || '', body.category || 'arcade', body.orientation || 'any', user.id, ts, ts).run();
        return json({ ok: true, gameId, slug }, 201);
      }

      const submitMatch = path.match(/^\/api\/dev\/games\/([^/]+)\/submit$/);
      if (submitMatch && method === 'POST') {
        const gameId = submitMatch[1];
        const game = await env.DB.prepare('SELECT id, developer_id FROM games WHERE id = ?').bind(gameId).first();
        if (!game || (game.developer_id !== user.id && user.role !== 'admin')) {
          return err('forbidden', 'غير مصرح لك بتعديل هذه اللعبة', 403);
        }
        const body = await readJson(req);
        const versionId = uid();
        const ts = nowSec();
        const versionTag = String(body?.versionTag || '1.0.0').slice(0, 20);
        await env.DB.batch([
          env.DB.prepare(
            `INSERT INTO game_versions (id, game_id, version_tag, r2_prefix, bundle_size_kb, status, submitted_at, created_at)
             VALUES (?, ?, ?, ?, ?, 'pending_review', ?, ?)`
          ).bind(versionId, gameId, versionTag, `games/${gameId}/${versionId}/`, Number(body?.bundleSizeKb || 0), ts, ts),
          env.DB.prepare(`UPDATE games SET status = 'pending_review', updated_at = ? WHERE id = ?`).bind(ts, gameId)
        ]);
        return json({ ok: true, versionId, status: 'pending_review' });
      }
    }

    // LOCKED ADMIN API (Strict: role === 'admin' AND email === env.ADMIN_EMAIL)
    if (path.startsWith('/api/admin/')) {
      const user = await getSessionUser(req, env);
      if (!user || user.role !== 'admin' || !isAdminEmail(user.email, env)) {
        return err('forbidden', 'الوصول مرفوض', 403);
      }

      if (path === '/api/admin/overview' && method === 'GET') {
        const [gamesCount, pendingCount, usersCount, errorsCount] = await Promise.all([
          env.DB.prepare('SELECT COUNT(*) AS c FROM games').first(),
          env.DB.prepare(`SELECT COUNT(*) AS c FROM game_versions WHERE status = 'pending_review'`).first(),
          env.DB.prepare('SELECT COUNT(*) AS c FROM users').first(),
          env.DB.prepare('SELECT COALESCE(SUM(occurrences), 0) AS c FROM game_errors').first()
        ]);
        return json({
          stats: {
            games: gamesCount.c,
            pendingReviews: pendingCount.c,
            users: usersCount.c,
            errors: errorsCount.c
          }
        });
      }

      if (path === '/api/admin/reviews' && method === 'GET') {
        const { results } = await env.DB.prepare(
          `SELECT v.id AS version_id, v.version_tag, v.bundle_size_kb, v.status AS version_status, v.submitted_at,
                  g.id AS game_id, g.title_ar, g.title_en, g.category, u.email AS developer_email, u.display_name AS developer_name
           FROM game_versions v
           JOIN games g ON g.id = v.game_id
           JOIN users u ON u.id = g.developer_id
           WHERE v.status = 'pending_review'
           ORDER BY v.submitted_at ASC`
        ).all();
        return json({ reviews: results });
      }

      const decisionMatch = path.match(/^\/api\/admin\/reviews\/([^/]+)\/decision$/);
      if (decisionMatch && method === 'POST') {
        const versionId = decisionMatch[1];
        const body = await readJson(req);
        const decision = body?.decision;
        if (!['approved', 'changes_requested', 'rejected'].includes(decision)) {
          return err('invalid_decision', 'قرار مراجعة غير صالح', 400);
        }
        const ver = await env.DB.prepare('SELECT id, game_id FROM game_versions WHERE id = ?').bind(versionId).first();
        if (!ver) return err('not_found', 'النسخة غير موجودة', 404);

        const ts = nowSec();
        const gameStatus = decision === 'approved' ? 'live' : decision;
        const stmts = [
          env.DB.prepare('UPDATE game_versions SET status = ? WHERE id = ?').bind(decision, versionId),
          env.DB.prepare(
            `INSERT INTO game_reviews (id, game_id, version_id, reviewer_id, decision, feedback_note, checklist_json, reviewed_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
          ).bind(uid(), ver.game_id, versionId, user.id, decision, String(body?.note || ''), JSON.stringify(body?.checklist || {}), ts)
        ];
        if (decision === 'approved') {
          stmts.push(env.DB.prepare(`UPDATE games SET status = 'live', active_version_id = ?, updated_at = ? WHERE id = ?`).bind(versionId, ts, ver.game_id));
        } else {
          stmts.push(env.DB.prepare('UPDATE games SET status = ?, updated_at = ? WHERE id = ?').bind(gameStatus, ts, ver.game_id));
        }
        await env.DB.batch(stmts);
        await logAudit(env, user.id, `review_${decision}`, 'game_version', versionId, { gameId: ver.game_id, note: body?.note || '' });
        return json({ ok: true, gameStatus });
      }

      if (path === '/api/admin/settings' && method === 'GET') {
        const { results } = await env.DB.prepare('SELECT key, value FROM platform_settings').all();
        return json({ settings: Object.fromEntries(results.map((r) => [r.key, r.value])) });
      }

      if (path === '/api/admin/settings' && method === 'PUT') {
        const body = await readJson(req);
        if (!body || typeof body !== 'object') return err('invalid_input', 'بيانات غير صالحة', 400);
        const allowed = ['ads_enabled', 'midgame_cooldown_sec', 'max_bundle_mb', 'maintenance_mode'];
        const ts = nowSec();
        const stmts = [];
        for (const k of allowed) {
          if (k in body) {
            stmts.push(env.DB.prepare('INSERT OR REPLACE INTO platform_settings (key, value, updated_at) VALUES (?, ?, ?)').bind(k, String(body[k]), ts));
          }
        }
        if (stmts.length) await env.DB.batch(stmts);
        await logAudit(env, user.id, 'update_settings', 'platform', 'global', body);
        return json({ ok: true });
      }

      if (path === '/api/admin/audit' && method === 'GET') {
        const { results } = await env.DB.prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 50').all();
        return json({ logs: results });
      }
    }

    // FRONTEND PORTAL (/, /dev, /admin, /login)
    if (path === '/' || path === '/dev' || path === '/admin' || path === '/login') {
      return new Response(renderPortalHTML(), {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'X-Frame-Options': 'SAMEORIGIN',
          'X-Content-Type-Options': 'nosniff'
        }
      });
    }

    return new Response('Not found', { status: 404 });
  }
};

// ملاحظة: عند النشر ارفع محتوى public/play-sdk.js إلى R2 أو ادمجه مباشرة هنا
const PLAY_SDK_PLACEHOLDER = `/* Upload public/play-sdk.js or inline it here before deploying */`;
