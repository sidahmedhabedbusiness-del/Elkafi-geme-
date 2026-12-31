/* El-Kafi Games Platform Worker v6 — Hardened Security, Real Cloud Saves, Anti-Cheat Leaderboards,
 * Achievements, Weekly Challenges, Notifications, Multi-Version Rollback, Analytics & Dynamic SEO/OG.
 */
import { renderHomePage } from './pages/home.js';
import { renderChatPage } from './pages/chat.js';
import { renderAccountPage } from './pages/account.js';
import { renderPlayPage } from './pages/play.js';
import { renderDevPage } from './pages/dev.js';
import { renderAdminPage } from './pages/admin.js';
import { renderProfilePage } from './pages/profile.js';
import { renderSponsorPage } from './pages/sponsor.js';
import { renderLegalPage } from './pages/legal.js';
import { renderShopPage } from './pages/shop.js';
import { PLAY_SDK_JS } from './sdk-bundle.js';
import { BUILTIN_GAMES, getBuiltinGame, getBuiltinGameHtml, getBuiltinCoverSvg } from './builtin-games.js';
import { APP_ADS_TXT } from './app-ads.js';
import { getExternalCatalogGames, getExternalGameById } from './external-games.js';

const encoder = new TextEncoder();
const SESSION_COOKIE = 'ekg_session';
const SESSION_TTL_SEC = 60 * 60 * 24 * 14;
const COMPRESSIBLE_EXT = new Set(['html', 'htm', 'js', 'mjs', 'css', 'json', 'svg', 'txt', 'xml', 'csv']);
const ALLOWED_AD_PLACEMENTS = new Set(['all', 'interstitial', 'rewarded', 'banner_home', 'banner_play']);

const MIME = {
  html: 'text/html; charset=utf-8',
  htm: 'text/html; charset=utf-8',
  js: 'application/javascript; charset=utf-8',
  mjs: 'application/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  json: 'application/json; charset=utf-8',
  wasm: 'application/wasm',
  pck: 'application/octet-stream',
  data: 'application/octet-stream',
  bin: 'application/octet-stream',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  ico: 'image/x-icon',
  mp3: 'audio/mpeg',
  ogg: 'audio/ogg',
  wav: 'audio/wav',
  m4a: 'audio/mp4',
  mp4: 'video/mp4',
  webm: 'video/webm',
  woff: 'font/woff',
  woff2: 'font/woff2',
  ttf: 'font/ttf',
  otf: 'font/otf',
  atlas: 'text/plain; charset=utf-8',
  xml: 'application/xml; charset=utf-8',
  txt: 'text/plain; charset=utf-8',
  zip: 'application/zip',
  csv: 'text/csv; charset=utf-8',
  map: 'application/json; charset=utf-8',
  glsl: 'text/plain; charset=utf-8',
  obj: 'text/plain; charset=utf-8',
  gltf: 'model/gltf+json',
  glb: 'model/gltf-binary'
};

export const ACHIEVEMENTS_CATALOG = [
  { code: 'first_play', title: 'أول خطوة', desc: 'العب أول جلسة على المنصة', icon: '🎮', xp: 15 },
  { code: 'explorer_5', title: 'مستكشف الألعاب', desc: 'جرّب 5 ألعاب مختلفة', icon: '🧭', xp: 40 },
  { code: 'collector_3', title: 'ذوّاق الألعاب', desc: 'أضف 3 ألعاب إلى المفضلة', icon: '❤️', xp: 25 },
  { code: 'critic_1', title: 'ناقد الألعاب', desc: 'قيّم لعبة واحدة على الأقل', icon: '⭐', xp: 20 },
  { code: 'social_5', title: 'صديق المجتمع', desc: 'أرسل 5 رسائل في الدردشة', icon: '💬', xp: 25 },
  { code: 'record_breaker', title: 'محطم الأرقام', desc: 'سجّل نتيجة في لوحة الصدارة', icon: '🏆', xp: 35 },
  { code: 'top_3', title: 'من النخبة', desc: 'احتل أحد المراكز الـ 3 الأولى', icon: '👑', xp: 60 },
  { code: 'streak_3', title: 'مثابر', desc: 'العب 3 أيام متتالية', icon: '🔥', xp: 35 },
  { code: 'streak_7', title: 'أسطورة الأسبوع', desc: 'العب 7 أيام متتالية', icon: '⚡', xp: 90 },
  { code: 'xp_250', title: 'لاعب محترف', desc: 'اجمع 250 نقطة خبرة (XP)', icon: '💎', xp: 50 },
  { code: 'cloud_gamer', title: 'حفظ سحابي', desc: 'احفظ تقدمك سحابياً لأول مرة', icon: '☁️', xp: 20 },
  { code: 'creator', title: 'صانع ألعاب', desc: 'كن مطوراً معتمداً على المنصة', icon: '🛠️', xp: 75 }
];

const nowSec = () => Math.floor(Date.now() / 1000);
const todayStr = () => new Date().toISOString().slice(0, 10);
const uid = () => crypto.randomUUID();
const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const fromHex = (hex) => new Uint8Array(hex.match(/.{1,2}/g).map((x) => parseInt(x, 16)));
const sha256Hex = async (str) => toHex(await crypto.subtle.digest('SHA-256', encoder.encode(str)));

const escHtml = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

const safeUrl = (raw) => {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (s.startsWith('/') && !s.startsWith('//')) return s;
  try {
    const u = new URL(s);
    return (u.protocol === 'https:' || u.protocol === 'http:') ? u.toString() : '';
  } catch {
    return '';
  }
};

function sanitizeRelativePath(rawName) {
  const normalized = String(rawName || '').replace(/\\/g, '/').replace(/^\/+/, '');
  const parts = normalized.split('/').filter((seg) => seg && seg !== '.' && seg !== '..');
  if (!parts.length) return '';
  const cleaned = parts.map((seg) => seg.replace(/[^a-zA-Z0-9._-]/g, '_')).filter(Boolean);
  return cleaned.join('/').slice(0, 180);
}

let v6SchemaReady = false;
async function ensureV6Schema(env) {
  if (v6SchemaReady) return;
  try {
    await env.DB.batch([
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS game_reports (id TEXT PRIMARY KEY, game_id TEXT NOT NULL, user_id TEXT, reason TEXT NOT NULL, details TEXT DEFAULT '', status TEXT NOT NULL DEFAULT 'open', admin_note TEXT DEFAULT '', created_at INTEGER NOT NULL, resolved_at INTEGER)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS user_streaks (user_id TEXT PRIMARY KEY, current_streak INTEGER NOT NULL DEFAULT 0, longest_streak INTEGER NOT NULL DEFAULT 0, last_play_day TEXT DEFAULT '', total_sessions INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS rating_helpful_votes (voter_id TEXT NOT NULL, game_id TEXT NOT NULL, rating_user_id TEXT NOT NULL, created_at INTEGER NOT NULL, PRIMARY KEY (voter_id, game_id, rating_user_id))`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS custom_ads (id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT DEFAULT '', image_url TEXT DEFAULT '', cta_text TEXT DEFAULT 'زيارة الرابط', cta_url TEXT DEFAULT '', ad_type TEXT NOT NULL DEFAULT 'image', placement TEXT NOT NULL DEFAULT 'banner_home', html_code TEXT DEFAULT '', is_active INTEGER NOT NULL DEFAULT 1, impressions INTEGER NOT NULL DEFAULT 0, clicks INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS cloud_save_slots (user_id TEXT NOT NULL, game_id TEXT NOT NULL, slot TEXT NOT NULL DEFAULT 'default', save_json TEXT NOT NULL, size_bytes INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL, PRIMARY KEY (user_id, game_id, slot))`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS game_error_logs (id TEXT PRIMARY KEY, game_id TEXT NOT NULL, version_id TEXT DEFAULT '', message TEXT NOT NULL, source TEXT DEFAULT '', line INTEGER DEFAULT 0, col INTEGER DEFAULT 0, stack_trace TEXT DEFAULT '', user_agent TEXT DEFAULT '', occurrences INTEGER NOT NULL DEFAULT 1, resolved INTEGER NOT NULL DEFAULT 0, first_seen_at INTEGER NOT NULL, last_seen_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS user_achievements (user_id TEXT NOT NULL, code TEXT NOT NULL, unlocked_at INTEGER NOT NULL, PRIMARY KEY (user_id, code))`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS weekly_challenges (id TEXT PRIMARY KEY, game_id TEXT, title_ar TEXT NOT NULL, description_ar TEXT DEFAULT '', challenge_type TEXT NOT NULL DEFAULT 'play_sessions', target_value INTEGER NOT NULL DEFAULT 3, xp_reward INTEGER NOT NULL DEFAULT 50, starts_at INTEGER NOT NULL, ends_at INTEGER NOT NULL, is_active INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS user_challenge_claims (user_id TEXT NOT NULL, challenge_id TEXT NOT NULL, claimed_at INTEGER NOT NULL, PRIMARY KEY (user_id, challenge_id))`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS user_notifications (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'info', title TEXT NOT NULL, body TEXT DEFAULT '', link TEXT DEFAULT '', is_read INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS daily_stats (day TEXT NOT NULL, game_id TEXT NOT NULL DEFAULT '__all__', plays INTEGER NOT NULL DEFAULT 0, unique_players INTEGER NOT NULL DEFAULT 0, scores_submitted INTEGER NOT NULL DEFAULT 0, ad_impressions INTEGER NOT NULL DEFAULT 0, revenue_usd REAL NOT NULL DEFAULT 0, PRIMARY KEY (day, game_id))`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS user_play_days (user_id TEXT NOT NULL, day TEXT NOT NULL, sessions INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (user_id, day))`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS game_best_scores (game_id TEXT NOT NULL, user_id TEXT NOT NULL, score INTEGER NOT NULL, session_id TEXT DEFAULT '', verified INTEGER NOT NULL DEFAULT 1, plays_at_record INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL, PRIMARY KEY (game_id, user_id))`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS rate_limits (bucket TEXT PRIMARY KEY, count INTEGER NOT NULL DEFAULT 0, reset_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS file_compression_stats (id TEXT PRIMARY KEY, game_id TEXT NOT NULL, version_id TEXT NOT NULL, file_name TEXT NOT NULL, raw_bytes INTEGER NOT NULL, stored_bytes INTEGER NOT NULL, encoding TEXT NOT NULL DEFAULT 'none', created_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS tournaments (id TEXT PRIMARY KEY, game_id TEXT NOT NULL, title_ar TEXT NOT NULL, description_ar TEXT DEFAULT '', prize_text TEXT DEFAULT '', xp_reward INTEGER NOT NULL DEFAULT 150, starts_at INTEGER NOT NULL, ends_at INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'active', created_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS tournament_entries (tournament_id TEXT NOT NULL, user_id TEXT NOT NULL, best_score INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL, joined_at INTEGER NOT NULL, PRIMARY KEY (tournament_id, user_id))`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS user_follows (follower_id TEXT NOT NULL, target_id TEXT NOT NULL, created_at INTEGER NOT NULL, PRIMARY KEY (follower_id, target_id))`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS rating_replies (game_id TEXT NOT NULL, rating_user_id TEXT NOT NULL, replier_id TEXT NOT NULL, reply_text TEXT NOT NULL, updated_at INTEGER NOT NULL, PRIMARY KEY (game_id, rating_user_id))`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS daily_checkins (user_id TEXT NOT NULL, day TEXT NOT NULL, streak_day INTEGER NOT NULL DEFAULT 1, xp_awarded INTEGER NOT NULL DEFAULT 10, created_at INTEGER NOT NULL, PRIMARY KEY (user_id, day))`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS game_achievements (id TEXT PRIMARY KEY, game_id TEXT NOT NULL, code TEXT NOT NULL, title_ar TEXT NOT NULL, description_ar TEXT DEFAULT '', icon TEXT NOT NULL DEFAULT '🏅', xp_reward INTEGER NOT NULL DEFAULT 20, created_at INTEGER NOT NULL, UNIQUE(game_id, code))`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS user_game_achievements (user_id TEXT NOT NULL, game_id TEXT NOT NULL, code TEXT NOT NULL, unlocked_at INTEGER NOT NULL, PRIMARY KEY (user_id, game_id, code))`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS telegram_links (user_id TEXT PRIMARY KEY, chat_id TEXT UNIQUE NOT NULL, username TEXT NOT NULL DEFAULT '', linked_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS telegram_link_codes (code TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS chess_rooms (code TEXT PRIMARY KEY, board_json TEXT NOT NULL, turn TEXT NOT NULL DEFAULT 'w', moves_count INTEGER NOT NULL DEFAULT 0, white_id TEXT NOT NULL, black_id TEXT, white_name TEXT NOT NULL DEFAULT 'الأبيض', black_name TEXT NOT NULL DEFAULT 'الأسود', winner TEXT, updated_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS pvp_rooms (code TEXT PRIMARY KEY, game_id TEXT NOT NULL, state_json TEXT NOT NULL DEFAULT '{}', turn TEXT NOT NULL DEFAULT 'h', host_id TEXT NOT NULL, guest_id TEXT, host_score INTEGER NOT NULL DEFAULT 0, guest_score INTEGER NOT NULL DEFAULT 0, winner TEXT, updated_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS coin_wallets (user_id TEXT PRIMARY KEY, coins_balance INTEGER NOT NULL DEFAULT 0, total_earned INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS coin_transactions (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, delta INTEGER NOT NULL, kind TEXT NOT NULL DEFAULT 'bonus', ref_id TEXT DEFAULT '', note TEXT DEFAULT '', created_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS user_decorations (user_id TEXT PRIMARY KEY, frame TEXT NOT NULL DEFAULT '', title TEXT NOT NULL DEFAULT '', name_style TEXT NOT NULL DEFAULT '', owned_json TEXT NOT NULL DEFAULT '[]', updated_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS crypto_requests (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, kind TEXT NOT NULL, currency TEXT NOT NULL, network TEXT NOT NULL, coins INTEGER NOT NULL, usd_amount REAL NOT NULL DEFAULT 0, wallet_address TEXT NOT NULL DEFAULT '', tx_hash TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'pending', admin_note TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS referral_codes (user_id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, created_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS referrals (invitee_id TEXT PRIMARY KEY, inviter_id TEXT NOT NULL, code TEXT NOT NULL, ip_hint TEXT DEFAULT '', verified INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL, verified_at INTEGER)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS reward_items (id TEXT PRIMARY KEY, title_ar TEXT NOT NULL, description_ar TEXT DEFAULT '', kind TEXT NOT NULL DEFAULT 'cosmetic', coin_cost INTEGER NOT NULL DEFAULT 100, mru_value INTEGER NOT NULL DEFAULT 0, stock INTEGER NOT NULL DEFAULT -1, is_active INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS reward_redemptions (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, item_id TEXT NOT NULL, item_title TEXT NOT NULL, coin_cost INTEGER NOT NULL, delivery_method TEXT NOT NULL DEFAULT 'digital', destination TEXT DEFAULT '', status TEXT NOT NULL DEFAULT 'pending', admin_note TEXT DEFAULT '', created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS sponsor_orders (id TEXT PRIMARY KEY, advertiser_name TEXT NOT NULL, contact_phone TEXT NOT NULL, package_type TEXT NOT NULL DEFAULT 'banner_home', title TEXT NOT NULL, description TEXT DEFAULT '', target_url TEXT DEFAULT '', image_url TEXT DEFAULT '', amount_mru INTEGER NOT NULL DEFAULT 0, payment_method TEXT NOT NULL DEFAULT 'bankily', tx_ref TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', admin_note TEXT DEFAULT '', created_at INTEGER NOT NULL, reviewed_at INTEGER)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS revenue_settlements (id TEXT PRIMARY KEY, period_month TEXT NOT NULL, real_revenue_usd REAL NOT NULL DEFAULT 0, dev_pool_usd REAL NOT NULL DEFAULT 0, platform_usd REAL NOT NULL DEFAULT 0, distributed_devs INTEGER NOT NULL DEFAULT 0, notes TEXT DEFAULT '', created_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS developer_confirmed_earnings (id TEXT PRIMARY KEY, developer_id TEXT NOT NULL, settlement_id TEXT NOT NULL, amount_usd REAL NOT NULL DEFAULT 0, source_type TEXT NOT NULL DEFAULT 'settlement', note TEXT DEFAULT '', created_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS game_tips (id TEXT PRIMARY KEY, game_id TEXT NOT NULL, developer_id TEXT NOT NULL, user_id TEXT NOT NULL, coins_amount INTEGER NOT NULL, dev_coins INTEGER NOT NULL, fee_coins INTEGER NOT NULL, created_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS user_cosmetics (user_id TEXT NOT NULL, item_id TEXT NOT NULL, title_ar TEXT NOT NULL, equipped INTEGER NOT NULL DEFAULT 1, unlocked_at INTEGER NOT NULL, PRIMARY KEY (user_id, item_id))`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS daily_spins (user_id TEXT NOT NULL, day TEXT NOT NULL, prize_type TEXT NOT NULL, prize_value INTEGER NOT NULL, prize_label TEXT NOT NULL, created_at INTEGER NOT NULL, PRIMARY KEY (user_id, day))`),
      env.DB.prepare(`INSERT OR IGNORE INTO reward_items (id, title_ar, description_ar, kind, coin_cost, mru_value, stock, is_active, created_at) VALUES ('rw_frame_gold', 'إطار البطل الذهبي', 'إطار ذهبي أنيق يظهر في ملفك الشخصي', 'cosmetic', 80, 0, -1, 1, 1766094647)`),
      env.DB.prepare(`INSERT OR IGNORE INTO reward_items (id, title_ar, description_ar, kind, coin_cost, mru_value, stock, is_active, created_at) VALUES ('rw_title_legend', 'لقب: أسطورة الكافي', 'لقب حصري للمنافسين الأوائل', 'cosmetic', 150, 0, -1, 1, 1766094647)`),
      env.DB.prepare(`INSERT OR IGNORE INTO reward_items (id, title_ar, description_ar, kind, coin_cost, mru_value, stock, is_active, created_at) VALUES ('rw_credit_50', 'رصيد إنترنت 50 MRU', 'موريتل أو ماتل أو شنقيتل (مراجعة خلال 24 ساعة)', 'mobile_credit', 250, 50, 20, 1, 1766094647)`),
      env.DB.prepare(`INSERT OR IGNORE INTO reward_items (id, title_ar, description_ar, kind, coin_cost, mru_value, stock, is_active, created_at) VALUES ('rw_payout_100', 'سحب محلي 100 MRU', 'عبر بنكيلي أو سداد أو مصرفي (مراجعة يدوية)', 'cash_payout', 500, 100, 10, 1, 1766094647)`),
      env.DB.prepare(`INSERT OR IGNORE INTO custom_ads (id, title, description, image_url, cta_text, cta_url, ad_type, placement, html_code, is_active, impressions, clicks, created_at) VALUES ('aads_2467328', 'A-ADS 2467328', '', '', '', '', 'adsense', 'interstitial', '<div id="frame" style="width:100%;margin:auto;position:relative;z-index:1;"><iframe data-aa="2467328" src="https://acceptable.a-ads.com/2467328/?size=Adaptive" title="A-ADS" style="border:0;padding:0;width:100%;max-width:728px;min-height:90px;height:auto;overflow:hidden;display:block;margin:auto;border-radius:8px;"></iframe></div>', 1, 0, 0, 1766094647)`),
      // V13: Advanced Admin Dashboard tables
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS admin_notes (id TEXT PRIMARY KEY, target_type TEXT NOT NULL, target_id TEXT NOT NULL, author_id TEXT NOT NULL, note TEXT NOT NULL, created_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS announcements (id TEXT PRIMARY KEY, title TEXT NOT NULL, body TEXT DEFAULT '', kind TEXT NOT NULL DEFAULT 'info', link TEXT DEFAULT '', is_active INTEGER NOT NULL DEFAULT 1, starts_at INTEGER NOT NULL, ends_at INTEGER, created_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS promo_codes (id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, reward_type TEXT NOT NULL DEFAULT 'coins', reward_value INTEGER NOT NULL DEFAULT 50, max_uses INTEGER NOT NULL DEFAULT 100, used_count INTEGER NOT NULL DEFAULT 0, is_active INTEGER NOT NULL DEFAULT 1, expires_at INTEGER, note TEXT DEFAULT '', created_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS promo_redemptions (id TEXT PRIMARY KEY, promo_id TEXT NOT NULL, user_id TEXT NOT NULL, created_at INTEGER NOT NULL, UNIQUE(promo_id, user_id))`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS banned_words (id TEXT PRIMARY KEY, word TEXT UNIQUE NOT NULL, action TEXT NOT NULL DEFAULT 'block', created_at INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_admin_notes_target ON admin_notes(target_type, target_id, created_at DESC)`),
      env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_announcements_active ON announcements(is_active, starts_at, ends_at)`),
      env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_promo_codes_code ON promo_codes(code)`),
      env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_promo_redemptions_promo ON promo_redemptions(promo_id, user_id)`),
      env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_banned_words_word ON banned_words(word)`)
    ]);
    v6SchemaReady = true;
  } catch (_) {}
}

async function sendAdminWebhook(env, title, body) {
  try {
    const [discordUrl, tgToken, tgChat] = await Promise.all([
      getSetting(env, 'discord_webhook_url', ''),
      getSetting(env, 'telegram_bot_token', ''),
      getSetting(env, 'telegram_chat_id', '')
    ]);
    const text = `🎮 الكافي للألعاب — ${title}\n${body || ''}`.trim().slice(0, 1500);
    const jobs = [];
    if (discordUrl && /^https:\/\/(discord\.com|discordapp\.com)\/api\/webhooks\//.test(discordUrl.trim())) {
      jobs.push(fetch(discordUrl.trim(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: text })
      }).catch(() => {}));
    }
    if (tgToken && tgChat && /^\d+:[A-Za-z0-9_-]{20,}$/.test(tgToken.trim())) {
      jobs.push(fetch(`https://api.telegram.org/bot${tgToken.trim()}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: tgChat.trim(), text })
      }).catch(() => {}));
    }
    if (jobs.length) await Promise.allSettled(jobs);
    return { sent: jobs.length };
  } catch {
    return { sent: 0 };
  }
}

const isValidTgToken = (t) => Boolean(t && /^\d+:[A-Za-z0-9_-]{20,}$/.test(String(t).trim()));

function formatTgError(desc) {
  const s = String(desc || '');
  if (/not a member of the channel/i.test(s)) return 'البوت غير مضاف كمشرف في القناة — افتح القناة ← المشرفون ← إضافة مشرف وأضف البوت مع صلاحية «نشر الرسائل»';
  if (/chat not found/i.test(s)) return 'لم يُعثر على القناة أو Chat ID غير صحيح — استخدم @اسم_القناة للقنوات العامة أو الرقم -100... للخاصة';
  if (/not enough rights|need administrator rights/i.test(s)) return 'البوت لا يملك صلاحية نشر الرسائل في القناة — فعّل «نشر الرسائل» في إعدادات المشرف';
  if (/bot was kicked|forbidden: bot was blocked/i.test(s)) return 'تمت إزالة البوت أو حظره من القناة — أعد إضافته كمشرف';
  if (/unauthorized/i.test(s)) return 'Telegram Bot Token غير صحيح — تحقق من الرمز من @BotFather';
  return s;
}

async function tgApi(token, method, payload) {
  if (!isValidTgToken(token)) return { ok: false, description: 'صيغة Telegram Bot Token غير صحيحة' };
  try {
    const res = await fetch(`https://api.telegram.org/bot${String(token).trim()}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload || {})
    });
    const out = await res.json().catch(() => ({ ok: false }));
    if (out && !out.ok && out.description) out.description = formatTgError(out.description);
    return out;
  } catch {
    return { ok: false, description: 'تعذر الاتصال بخادم تلجرام' };
  }
}

async function sendTournamentTelegram(env, mode, trn, extra = {}) {
  try {
    const [token, trnChat, fallbackChat] = await Promise.all([
      getSetting(env, 'telegram_bot_token', ''),
      getSetting(env, 'telegram_tournaments_chat_id', ''),
      getSetting(env, 'telegram_chat_id', '')
    ]);
    const chatId = String(trnChat || fallbackChat || '').trim();
    if (!isValidTgToken(token) || !chatId) return { ok: false, reason: 'not_configured' };

    const portalOrigin = env.PORTAL_ORIGIN || 'https://games.elkafi.app';
    const playUrl = `${portalOrigin}/play?game=${encodeURIComponent(trn.game_id)}`;
    const safeTitle = escHtml(trn.title_ar || 'بطولة');
    const safeGame = escHtml(extra.gameTitle || trn.game_title || 'اللعبة');
    const endDate = trn.ends_at ? new Date(Number(trn.ends_at) * 1000).toISOString().slice(0, 10) : '';
    let htmlText = '';
    let btnLabel = '🎮 العب وشارك الآن';

    if (mode === 'created') {
      htmlText = `🏆 <b>بطولة جديدة على الكافي للألعاب!</b>\n\n`
        + `🎯 <b>${safeTitle}</b>\n`
        + `🎮 اللعبة: <b>${safeGame}</b>\n`
        + (trn.prize_text ? `🎁 الجائزة: <b>${escHtml(trn.prize_text)}</b>\n` : '')
        + `✨ مكافأة المركز الأول: <b>+${Number(trn.xp_reward || 150)} XP</b>\n`
        + (endDate ? `⏳ تنتهي بتاريخ: <code>${endDate}</code>\n\n` : '\n')
        + `اضغط الزر بالأسفل للانضمام وتحطيم الرقم القياسي!`;
      btnLabel = '🏆 شارك في البطولة الآن';
    } else if (mode === 'ended') {
      const medals = ['🥇', '🥈', '🥉'];
      const winners = extra.winners || [];
      const lines = winners.length
        ? winners.map((w, i) => `${medals[i] || (i + 1) + '.'} <b>${escHtml(w.display_name || 'لاعب')}</b> — <code>${Number(w.best_score || 0).toLocaleString()}</code> نقطة (+${w.xp || 0} XP)`).join('\n')
        : 'لم تُسجّل نتائج في هذه البطولة.';
      htmlText = `🎉 <b>انتهت بطولة: ${safeTitle}</b>\n`
        + `🎮 اللعبة: <b>${safeGame}</b>\n\n`
        + `<b>👑 قائمة الفائزين:</b>\n${lines}\n\n`
        + `شكراً لكل من شارك! تابعونا للبطولة القادمة 🔥`;
      btnLabel = '🎮 العب الآن';
    } else {
      const top = extra.top || [];
      const lines = top.length
        ? top.map((w, i) => `${i + 1}. <b>${escHtml(w.display_name || 'لاعب')}</b> — <code>${Number(w.best_score || 0).toLocaleString()}</code> نقطة`).join('\n')
        : 'لا توجد نتائج بعد — كن أول المتصدرين! 🔥';
      htmlText = `📣 <b>تذكير بطولة نشطة!</b>\n\n`
        + `🏆 <b>${safeTitle}</b> (${safeGame})\n`
        + `👥 المشاركون: <b>${Number(extra.playersCount || 0)}</b>\n`
        + (trn.prize_text ? `🎁 الجائزة: <b>${escHtml(trn.prize_text)}</b>\n` : '')
        + (endDate ? `⏳ تنتهي: <code>${endDate}</code>\n` : '')
        + `\n<b>📊 الترتيب الحالي:</b>\n${lines}`;
      btnLabel = '🚀 تحطيم الرقم القياسي';
    }

    const botUser = String(await getSetting(env, 'telegram_bot_username', '')).trim().replace(/^@/, '');
    const tgMiniUrl = botUser ? `https://t.me/${botUser}?startapp=home` : `${portalOrigin}/home`;
    return await tgApi(token, 'sendMessage', {
      chat_id: chatId,
      text: htmlText,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
      reply_markup: {
        inline_keyboard: [
          [{ text: btnLabel, url: playUrl }],
          [{ text: '🎮 العب الآن عبر تلجرام', url: tgMiniUrl }]
        ]
      }
    });
  } catch {
    return { ok: false, reason: 'error' };
  }
}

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
    if (idx > 0) {
      try {
        out[p.slice(0, idx).trim()] = decodeURIComponent(p.slice(idx + 1).trim());
      } catch {
        out[p.slice(0, idx).trim()] = p.slice(idx + 1).trim();
      }
    }
  });
  return out;
}

const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra }
  });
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

function checkCsrf(req, url, env) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return true;
  const origin = req.headers.get('Origin');
  if (!origin) return true; // Same-origin fetch or non-browser client without Origin
  const allowed = new Set([url.origin]);
  if (env.PORTAL_ORIGIN) { try { allowed.add(new URL(env.PORTAL_ORIGIN).origin); } catch {} }
  if (env.PLAY_ORIGIN) { try { allowed.add(new URL(env.PLAY_ORIGIN).origin); } catch {} }
  try {
    return allowed.has(new URL(origin).origin);
  } catch {
    return false;
  }
}

async function rateLimit(env, key, maxRequests, windowSec) {
  const ts = nowSec();
  try {
    const row = await env.DB.prepare('SELECT count, reset_at FROM rate_limits WHERE bucket = ?').bind(key).first();
    if (!row || row.reset_at <= ts) {
      await env.DB.prepare('INSERT OR REPLACE INTO rate_limits (bucket, count, reset_at) VALUES (?, 1, ?)').bind(key, ts + windowSec).run();
      return { ok: true, remaining: maxRequests - 1 };
    }
    if (row.count >= maxRequests) return { ok: false, retryAfter: Math.max(1, row.reset_at - ts) };
    await env.DB.prepare('UPDATE rate_limits SET count = count + 1 WHERE bucket = ?').bind(key).run();
    return { ok: true, remaining: Math.max(0, maxRequests - row.count - 1) };
  } catch {
    return { ok: true, remaining: maxRequests };
  }
}

function getClientIp(req) {
  return (req.headers.get('CF-Connecting-IP') || req.headers.get('X-Forwarded-For') || 'anon').split(',')[0].trim().slice(0, 64);
}

function formatUser(u, env) {
  if (!u) return null;
  const xp = Number(u.xp || 0);
  const name = u.display_name || u.displayName || 'لاعب';
  return {
    id: u.id,
    email: u.email,
    displayName: name,
    display_name: name,
    role: u.role,
    xp,
    level: Math.floor(xp / 100) + 1,
    isAdmin: u.role === 'admin' && isAdminEmail(u.email, env)
  };
}

async function getSessionUser(req, env) {
  const authHdr = req.headers.get('Authorization') || '';
  const bearer = authHdr.startsWith('Bearer ') ? authHdr.slice(7).trim() : '';
  const raw = bearer || parseCookies(req)[SESSION_COOKIE];
  if (!raw) return null;
  const hash = await sha256Hex(raw + (env.SESSION_PEPPER || ''));
  const row = await env.DB.prepare(
    `SELECT u.id, u.email, u.display_name, u.role, u.xp, u.is_suspended, s.expires_at, s.token_hash
     FROM auth_sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? LIMIT 1`
  ).bind(hash).first();
  if (!row || row.expires_at < nowSec() || row.is_suspended) return null;
  return row;
}

async function createSessionToken(userId, req, env) {
  const raw = toHex(crypto.getRandomValues(new Uint8Array(32)));
  const hash = await sha256Hex(raw + (env.SESSION_PEPPER || ''));
  await env.DB.prepare(
    `INSERT INTO auth_sessions (token_hash, user_id, expires_at, user_agent, ip_hint, created_at) VALUES (?, ?, ?, ?, ?, ?)`
  ).bind(
    hash,
    userId,
    nowSec() + SESSION_TTL_SEC,
    (req.headers.get('User-Agent') || '').slice(0, 180),
    getClientIp(req),
    nowSec()
  ).run();
  return {
    token: raw,
    cookie: `${SESSION_COOKIE}=${encodeURIComponent(raw)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_TTL_SEC}`
  };
}

async function createSessionCookie(userId, req, env) {
  return (await createSessionToken(userId, req, env)).cookie;
}

async function getSetting(env, key, fallback = '') {
  const row = await env.DB.prepare('SELECT value FROM platform_settings WHERE key = ?').bind(key).first().catch(() => null);
  return row ? row.value : fallback;
}

async function isMaintenanceOn(env) {
  const val = String(await getSetting(env, 'maintenance_mode', 'false')).toLowerCase();
  return val === '1' || val === 'true';
}

async function logAudit(env, actorId, action, targetType, targetId, details = {}) {
  await env.DB.prepare(
    `INSERT INTO audit_logs (id, actor_id, action, target_type, target_id, details_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).bind(uid(), actorId, action, targetType, targetId, JSON.stringify(details), nowSec()).run().catch(() => {});
}

async function notifyUser(env, userId, kind, title, body = '', link = '') {
  if (!userId || !title) return;
  const cleanTitle = String(title).slice(0, 120);
  const cleanBody = String(body || '').slice(0, 360);
  const cleanLink = safeUrl(link);
  await env.DB.prepare(
    `INSERT INTO user_notifications (id, user_id, kind, title, body, link, is_read, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?)`
  ).bind(uid(), userId, kind, cleanTitle, cleanBody, cleanLink, nowSec()).run().catch(() => {});
  try {
    const linkRow = await env.DB.prepare('SELECT chat_id FROM telegram_links WHERE user_id = ?').bind(userId).first().catch(() => null);
    if (!linkRow || !linkRow.chat_id) return;
    const token = await getSetting(env, 'telegram_bot_token', '');
    if (!isValidTgToken(token)) return;
    const portalOrigin = env.PORTAL_ORIGIN || 'https://games.elkafi.app';
    const text = `🔔 <b>${escHtml(cleanTitle)}</b>` + (cleanBody ? `\n${escHtml(cleanBody)}` : '');
    const fullUrl = cleanLink ? (cleanLink.startsWith('/') ? `${portalOrigin}${cleanLink}` : cleanLink) : '';
    const payload = { chat_id: linkRow.chat_id, text, parse_mode: 'HTML' };
    const rows = [];
    if (fullUrl && /^https:\/\//i.test(fullUrl)) {
      rows.push([{ text: 'فتح في الكافي للألعاب', url: fullUrl }]);
    }
    rows.push([{ text: '🎮 العب الآن عبر تلجرام', web_app: { url: `${portalOrigin}/home` } }]);
    payload.reply_markup = { inline_keyboard: rows };
    await tgApi(token, 'sendMessage', payload);
  } catch {}
}

async function bumpDailyStat(env, gameId, fields = {}) {
  const day = todayStr();
  const plays = Number(fields.plays || 0);
  const scores = Number(fields.scores || 0);
  const ads = Number(fields.ads || 0);
  const rev = Number(fields.revenue || 0);
  const targets = ['__all__'];
  if (gameId && gameId !== '__all__') targets.push(gameId);
  try {
    await env.DB.batch(targets.map((gid) =>
      env.DB.prepare(
        `INSERT INTO daily_stats (day, game_id, plays, unique_players, scores_submitted, ad_impressions, revenue_usd)
         VALUES (?, ?, ?, 0, ?, ?, ?)
         ON CONFLICT(day, game_id) DO UPDATE SET
           plays = plays + excluded.plays,
           scores_submitted = scores_submitted + excluded.scores_submitted,
           ad_impressions = ad_impressions + excluded.ad_impressions,
           revenue_usd = revenue_usd + excluded.revenue_usd`
      ).bind(day, gid, plays, scores, ads, rev)
    ));
  } catch (_) {}
}

async function unlockAchievement(env, userId, code) {
  const meta = ACHIEVEMENTS_CATALOG.find((a) => a.code === code);
  if (!userId || !meta) return false;
  try {
    const exists = await env.DB.prepare('SELECT 1 FROM user_achievements WHERE user_id = ? AND code = ?').bind(userId, code).first();
    if (exists) return false;
    await env.DB.batch([
      env.DB.prepare('INSERT INTO user_achievements (user_id, code, unlocked_at) VALUES (?, ?, ?)').bind(userId, code, nowSec()),
      env.DB.prepare('UPDATE users SET xp = xp + ? WHERE id = ?').bind(meta.xp, userId)
    ]);
    await notifyUser(env, userId, 'achievement', `إنجاز جديد: ${meta.icon} ${meta.title}`, `${meta.desc} (+${meta.xp} XP)`, '/account');
    return true;
  } catch {
    return false;
  }
}

async function evaluateUserAchievements(env, userId, hints = {}) {
  if (!userId) return [];
  const unlocked = [];
  const tryUnlock = async (code) => { if (await unlockAchievement(env, userId, code)) unlocked.push(code); };
  try {
    const [uRow, streakRow, distRow, favRow, rateRow, chatRow, scoreRow, saveRow] = await Promise.all([
      env.DB.prepare('SELECT role, xp FROM users WHERE id = ?').bind(userId).first().catch(() => null),
      env.DB.prepare('SELECT current_streak, longest_streak, total_sessions FROM user_streaks WHERE user_id = ?').bind(userId).first().catch(() => null),
      env.DB.prepare('SELECT COUNT(DISTINCT game_id) AS c FROM play_sessions WHERE user_id = ?').bind(userId).first().catch(() => ({ c: 0 })),
      env.DB.prepare('SELECT COUNT(*) AS c FROM game_favorites WHERE user_id = ?').bind(userId).first().catch(() => ({ c: 0 })),
      env.DB.prepare('SELECT COUNT(*) AS c FROM game_ratings WHERE user_id = ?').bind(userId).first().catch(() => ({ c: 0 })),
      env.DB.prepare('SELECT COUNT(*) AS c FROM chat_messages WHERE user_id = ?').bind(userId).first().catch(() => ({ c: 0 })),
      env.DB.prepare('SELECT COUNT(*) AS c FROM game_best_scores WHERE user_id = ?').bind(userId).first().catch(() => ({ c: 0 })),
      env.DB.prepare('SELECT COUNT(*) AS c FROM cloud_save_slots WHERE user_id = ?').bind(userId).first().catch(() => ({ c: 0 }))
    ]);
    if (hints.played || (streakRow?.total_sessions || 0) >= 1) await tryUnlock('first_play');
    if ((distRow?.c || 0) >= 5) await tryUnlock('explorer_5');
    if ((favRow?.c || 0) >= 3) await tryUnlock('collector_3');
    if ((rateRow?.c || 0) >= 1) await tryUnlock('critic_1');
    if ((chatRow?.c || 0) >= 5) await tryUnlock('social_5');
    if (hints.scored || (scoreRow?.c || 0) >= 1) await tryUnlock('record_breaker');
    if (hints.rank && hints.rank <= 3) await tryUnlock('top_3');
    if (Math.max(streakRow?.current_streak || 0, streakRow?.longest_streak || 0) >= 3) await tryUnlock('streak_3');
    if (Math.max(streakRow?.current_streak || 0, streakRow?.longest_streak || 0) >= 7) await tryUnlock('streak_7');
    if ((uRow?.xp || 0) >= 250) await tryUnlock('xp_250');
    if (hints.cloudSaved || (saveRow?.c || 0) >= 1) await tryUnlock('cloud_gamer');
    if (uRow && (uRow.role === 'dev' || uRow.role === 'admin')) await tryUnlock('creator');
  } catch (_) {}
  return unlocked;
}

const CATALOG_CACHE_KEY = 'catalog:live:v9';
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
    `SELECT g.id, g.slug, g.title_ar, g.title_en, g.description_ar, g.category, g.orientation, g.thumbnail_url, g.plays_count, g.created_at, g.updated_at, g.active_version_id,
     u.display_name AS developer_name,
     COALESCE((SELECT v.bundle_size_kb FROM game_versions v WHERE v.id = g.active_version_id), 0) AS bundle_size_kb,
     (SELECT AVG(stars) FROM game_ratings r WHERE r.game_id = g.id) AS avg_rating,
     (SELECT COUNT(*) FROM game_ratings r WHERE r.game_id = g.id) AS ratings_count
     FROM games g LEFT JOIN users u ON u.id = g.developer_id WHERE g.status = 'live' ORDER BY g.plays_count DESC LIMIT 120`
  ).all().catch(() => ({ results: [] }));
  const featuredGameId = await getSetting(env, 'featured_game_id', '');
  const totalRow = await env.DB.prepare(`SELECT COUNT(*) AS users FROM users`).first().catch(() => ({ users: 0 }));
  const games = results || [];
  const totalPlays = games.reduce((s, g) => s + Number(g.plays_count || 0), 0);
  const payload = {
    games,
    featuredGameId,
    stats: { games: games.length, plays: totalPlays, players: totalRow?.users || 0 },
    cachedAt: nowSec()
  };
  if (env.CACHE) {
    try { await env.CACHE.put(CATALOG_CACHE_KEY, JSON.stringify(payload), { expirationTtl: 180 }); } catch (_) {}
  }
  return payload;
}

async function getUserFavoriteSet(env, userId) {
  if (!userId) return new Set();
  const { results } = await env.DB.prepare('SELECT game_id FROM game_favorites WHERE user_id = ?').bind(userId).all().catch(() => ({ results: [] }));
  return new Set((results || []).map((r) => r.game_id));
}

async function runWorkersAI(env, systemPrompt, userPrompt, maxTokens = 220) {
  if (!env.AI) return { ok: false, error: 'فعّل ربط [ai] binding = "AI" داخل إعدادات Cloudflare أو wrangler.toml أولاً' };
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
  } catch {
    return { ok: false, error: 'تعذر تشغيل Workers AI حالياً (تحقق من الحصة اليومية)' };
  }
}

function renderMaintenancePage() {
  return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>صيانة مؤقتة — الكافي للألعاب</title>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@600;800;900&display=swap" rel="stylesheet"/>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#07090e;color:#f4f6f9;font-family:'Cairo',sans-serif;text-align:center;}
.box{max-width:440px;background:#111520;border:1px solid rgba(212,168,83,.38);border-radius:24px;padding:32px 24px;}
.icon{font-size:46px;margin-bottom:8px;}h1{color:#d4a853;font-size:24px;margin:0 0 8px;}p{color:#98a2b3;font-size:14px;line-height:1.7;margin:0 0 18px;}
a{display:inline-block;padding:10px 18px;border-radius:12px;background:#d4a853;color:#161106;text-decoration:none;font-weight:800;font-size:13px;}</style></head>
<body><div class="box"><div class="icon">🛠️</div><h1>نقوم بتحديث المنصة الآن</h1><p>منصة الكافي للألعاب في وضع صيانة قصير لتحسين السرعة وإضافة مزايا جديدة. سنعود خلال دقائق!</p><a href="/home">تحديث الصفحة</a></div></body></html>`;
}

async function handlePlayOrigin(url, env) {
  const portalOrigin = env.PORTAL_ORIGIN || 'https://games.elkafi.app';
  const match = url.pathname.match(/^\/g\/([^/]+)\/([^/]+)\/(.*)$/);
  if (!match) return new Response('Not found', { status: 404 });
  const [, gameId, versionId, rawFile] = match;
  let decoded = '';
  try { decoded = decodeURIComponent(rawFile || ''); } catch { return new Response('Bad path', { status: 400 }); }
  const prefix = `games/${gameId}/${versionId}/`;
  let resolvedPath = decoded ? sanitizeRelativePath(decoded) : 'index.html';
  if (!resolvedPath) resolvedPath = 'index.html';

  let obj = await env.GAMES_BUCKET.get(`${prefix}${resolvedPath}`);
  if (!obj && resolvedPath === 'index.html') {
    const listed = await env.GAMES_BUCKET.list({ prefix, limit: 100 });
    let htmlObj = (listed.objects || []).find((o) => o.key.toLowerCase().endsWith('/index.html'))
      || (listed.objects || []).find((o) => o.key.toLowerCase().endsWith('.html'));
    if (!htmlObj) {
      const anyVer = await env.GAMES_BUCKET.list({ prefix: `games/${gameId}/`, limit: 100 });
      htmlObj = (anyVer.objects || []).find((o) => o.key.toLowerCase().endsWith('/index.html'))
        || (anyVer.objects || []).find((o) => o.key.toLowerCase().endsWith('.html'));
    }
    if (htmlObj) {
      resolvedPath = htmlObj.key.slice(htmlObj.key.lastIndexOf('/') + 1);
      obj = await env.GAMES_BUCKET.get(htmlObj.key);
    }
  }
  if (!obj) return new Response('Asset not found', { status: 404 });

  const ext = (resolvedPath.split('.').pop() || '').toLowerCase();
  const headers = {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Content-Security-Policy': `frame-ancestors ${portalOrigin};`,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': ext === 'html' || ext === 'htm' ? 'no-cache' : 'public, max-age=86400'
  };

  // Safe gzip decompression avoids double-encoding / blank iframe bugs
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

async function getChallengeProgress(env, userId, ch) {
  if (!userId) return 0;
  try {
    switch (ch.challenge_type) {
      case 'play_sessions': {
        const q = ch.game_id
          ? env.DB.prepare('SELECT COUNT(*) AS c FROM play_sessions WHERE user_id = ? AND game_id = ? AND started_at >= ?').bind(userId, ch.game_id, ch.starts_at)
          : env.DB.prepare('SELECT COUNT(*) AS c FROM play_sessions WHERE user_id = ? AND started_at >= ?').bind(userId, ch.starts_at);
        return (await q.first())?.c || 0;
      }
      case 'rate_games':
        return (await env.DB.prepare('SELECT COUNT(*) AS c FROM game_ratings WHERE user_id = ? AND created_at >= ?').bind(userId, ch.starts_at).first())?.c || 0;
      case 'submit_scores': {
        const q = ch.game_id
          ? env.DB.prepare('SELECT COUNT(*) AS c FROM game_best_scores WHERE user_id = ? AND game_id = ? AND updated_at >= ?').bind(userId, ch.game_id, ch.starts_at)
          : env.DB.prepare('SELECT COUNT(*) AS c FROM game_best_scores WHERE user_id = ? AND updated_at >= ?').bind(userId, ch.starts_at);
        return (await q.first())?.c || 0;
      }
      case 'favorites':
        return (await env.DB.prepare('SELECT COUNT(*) AS c FROM game_favorites WHERE user_id = ? AND created_at >= ?').bind(userId, ch.starts_at).first())?.c || 0;
      case 'chat_messages':
        return (await env.DB.prepare('SELECT COUNT(*) AS c FROM chat_messages WHERE user_id = ? AND created_at >= ?').bind(userId, ch.starts_at).first())?.c || 0;
      default:
        return 0;
    }
  } catch {
    return 0;
  }
}

async function computeAvailableEarnings(env, devId) {
  const [est, conf, reserved, tips] = await Promise.all([
    env.DB.prepare(`SELECT COALESCE(SUM(dev_share_usd), 0) AS totalUsd, COUNT(*) AS impressions FROM earnings_ledger WHERE developer_id = ?`).bind(devId).first().catch(() => ({ totalUsd: 0, impressions: 0 })),
    env.DB.prepare(`SELECT COALESCE(SUM(amount_usd), 0) AS s FROM developer_confirmed_earnings WHERE developer_id = ?`).bind(devId).first().catch(() => ({ s: 0 })),
    env.DB.prepare(`SELECT COALESCE(SUM(amount_usd), 0) AS s FROM payout_requests WHERE developer_id = ? AND status IN ('pending', 'paid')`).bind(devId).first().catch(() => ({ s: 0 })),
    env.DB.prepare(`SELECT COALESCE(SUM(dev_coins), 0) AS c FROM game_tips WHERE developer_id = ?`).bind(devId).first().catch(() => ({ c: 0 }))
  ]);
  const estimatedUsd = Number(est?.totalUsd || 0);
  const confirmedUsd = Number(conf?.s || 0);
  const reservedUsd = Number(reserved?.s || 0);
  const availableUsd = Math.max(0, confirmedUsd - reservedUsd);
  return {
    totalUsd: confirmedUsd,
    estimatedUsd,
    confirmedUsd,
    reservedUsd,
    availableUsd,
    tipCoins: Number(tips?.c || 0),
    impressions: Number(est?.impressions || 0)
  };
}

async function getWalletBalance(env, userId) {
  if (!userId) return 0;
  const r = await env.DB.prepare('SELECT coins_balance FROM coin_wallets WHERE user_id = ?').bind(userId).first().catch(() => null);
  return Number(r?.coins_balance || 0);
}

async function creditCoins(env, userId, amount, kind = 'bonus', refId = '', note = '') {
  const amt = Math.floor(Number(amount || 0));
  if (!userId || !Number.isFinite(amt) || amt <= 0) return false;
  const ts = nowSec();
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO coin_wallets (user_id, coins_balance, total_earned, updated_at) VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         coins_balance = coins_balance + excluded.coins_balance,
         total_earned = total_earned + excluded.total_earned,
         updated_at = excluded.updated_at`
    ).bind(userId, amt, amt, ts),
    env.DB.prepare(
      `INSERT INTO coin_transactions (id, user_id, delta, kind, ref_id, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).bind(uid(), userId, amt, kind, String(refId || ''), String(note || '').slice(0, 160), ts)
  ]);
  return true;
}

async function spendCoins(env, userId, amount, kind = 'redeem', refId = '', note = '') {
  const amt = Math.floor(Number(amount || 0));
  if (!userId || !Number.isFinite(amt) || amt <= 0) return false;
  const ts = nowSec();
  const res = await env.DB.prepare(
    `UPDATE coin_wallets SET coins_balance = coins_balance - ?, updated_at = ? WHERE user_id = ? AND coins_balance >= ?`
  ).bind(amt, ts, userId, amt).run();
  if (!res?.meta || Number(res.meta.changes || 0) < 1) return false;
  await env.DB.prepare(
    `INSERT INTO coin_transactions (id, user_id, delta, kind, ref_id, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).bind(uid(), userId, -amt, kind, String(refId || ''), String(note || '').slice(0, 160), ts).run().catch(() => {});
  return true;
}

async function getOrCreateReferralCode(env, userId) {
  const ex = await env.DB.prepare('SELECT code FROM referral_codes WHERE user_id = ?').bind(userId).first().catch(() => null);
  if (ex?.code) return ex.code;
  const code = 'EK' + toHex(crypto.getRandomValues(new Uint8Array(3))).toUpperCase();
  await env.DB.prepare('INSERT OR IGNORE INTO referral_codes (user_id, code, created_at) VALUES (?, ?, ?)').bind(userId, code, nowSec()).run().catch(() => {});
  const row = await env.DB.prepare('SELECT code FROM referral_codes WHERE user_id = ?').bind(userId).first().catch(() => null);
  return row?.code || code;
}

async function maybeQualifyReferral(env, inviteeId) {
  if (!inviteeId) return;
  try {
    const ref = await env.DB.prepare('SELECT inviter_id, verified FROM referrals WHERE invitee_id = ?').bind(inviteeId).first();
    if (!ref || ref.verified) return;
    const days = await env.DB.prepare('SELECT COUNT(DISTINCT day) AS c FROM user_play_days WHERE user_id = ?').bind(inviteeId).first();
    if (Number(days?.c || 0) < 2) return;
    const claim = await env.DB.prepare('UPDATE referrals SET verified = 1, verified_at = ? WHERE invitee_id = ? AND verified = 0').bind(nowSec(), inviteeId).run();
    if (!claim?.meta || Number(claim.meta.changes || 0) < 1) return;
    const invBonus = Math.max(1, Number(await getSetting(env, 'referral_bonus_coins', '40')));
    const frBonus = Math.max(0, Number(await getSetting(env, 'referral_invitee_coins', '20')));
    await creditCoins(env, ref.inviter_id, invBonus, 'referral', inviteeId, 'مكافأة دعوة صديق نشط');
    await notifyUser(env, ref.inviter_id, 'reward', `🎉 +${invBonus} كوينز من الإحالة!`, 'صديقك الذي دعوته أصبح لاعباً نشطاً وأُضيفت المكافأة لمحفظتك.', '/account');
    if (frBonus > 0) {
      await creditCoins(env, inviteeId, frBonus, 'referral_welcome', ref.inviter_id, 'مكافأة ترحيب عبر رابط الدعوة');
      await notifyUser(env, inviteeId, 'reward', `🎁 +${frBonus} كوينز مكافأة الترحيب!`, 'استمر في اللعب واستبدل الكوينز من متجر الجوائز.', '/account');
    }
  } catch {}
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const playHost = new URL(env.PLAY_ORIGIN || 'https://play.elkafi.app').hostname;
    if (url.hostname === playHost) return handlePlayOrigin(url, env);

    const path = url.pathname;
    const method = req.method;
    const portalOrigin = env.PORTAL_ORIGIN || url.origin || 'https://games.elkafi.app';

    if (path.startsWith('/api/')) {
      await ensureV6Schema(env);
      // External Telegram Bot Webhook (verified via constant-time secret path, skips browser CSRF)
      const tgHookM = path.match(/^\/api\/telegram\/webhook\/([A-Za-z0-9_-]{16,80})$/);
      if (tgHookM && method === 'POST') {
        const storedSecret = await getSetting(env, 'telegram_webhook_secret', '');
        if (!storedSecret || !constantTimeEqual(tgHookM[1], storedSecret)) {
          return new Response('Forbidden', { status: 403 });
        }
        const upd = await readJson(req);
        const token = await getSetting(env, 'telegram_bot_token', '');
        if (!isValidTgToken(token)) return json({ ok: true });

        // Telegram Stars (XTR): answer pre-checkout query
        if (upd?.pre_checkout_query?.id) {
          await tgApi(token, 'answerPreCheckoutQuery', {
            pre_checkout_query_id: upd.pre_checkout_query.id,
            ok: true
          });
          return json({ ok: true });
        }
        // Telegram Stars (XTR): credit coins on successful payment
        const sp = upd?.message?.successful_payment;
        if (sp && sp.currency === 'XTR' && sp.invoice_payload) {
          try {
            const p = JSON.parse(sp.invoice_payload);
            const coins = Math.floor(Number(p?.coins || 0));
            const targetUserId = String(p?.userId || '').trim();
            const chargeId = String(sp.telegram_payment_charge_id || uid()).slice(0, 120);
            if (p?.kind === 'stars_coins' && targetUserId && coins > 0) {
              const dup = await env.DB.prepare('SELECT id FROM coin_transactions WHERE ref_id = ? LIMIT 1').bind(chargeId).first().catch(() => null);
              if (!dup) {
                const tsNow = nowSec();
                await env.DB.batch([
                  env.DB.prepare(
                    `INSERT INTO coin_wallets (user_id, coins_balance, total_earned, updated_at)
                     VALUES (?, ?, ?, ?)
                     ON CONFLICT(user_id) DO UPDATE SET
                       coins_balance = coins_balance + excluded.coins_balance,
                       total_earned = total_earned + excluded.total_earned,
                       updated_at = excluded.updated_at`
                  ).bind(targetUserId, coins, coins, tsNow),
                  env.DB.prepare(
                    `INSERT INTO coin_transactions (id, user_id, delta, kind, ref_id, note, created_at)
                     VALUES (?, ?, ?, 'stars_purchase', ?, ?, ?)`
                  ).bind(uid(), targetUserId, coins, chargeId, `شراء ${coins} كوينز عبر نجوم تلجرام (${sp.total_amount} ⭐)`, tsNow)
                ]);
                await tgApi(token, 'sendMessage', {
                  chat_id: upd.message.chat.id,
                  text: `✅ <b>تم الدفع بنجاح!</b>\nتمت إضافة <b>+${coins} كوينز</b> إلى محفظتك في الكافي للألعاب. استمتع باللعب! 🎮`,
                  parse_mode: 'HTML'
                });
              }
            }
          } catch {}
          return json({ ok: true });
        }

        const msg = upd?.message || upd?.edited_message;
        const chatId = msg?.chat?.id;
        const rawText = String(msg?.text || '').trim();
        if (!chatId || !rawText) return json({ ok: true });
        const cmd = rawText.split(/\s+/)[0].split('@')[0].toLowerCase();
        const ts = nowSec();

        if (cmd === '/start' || cmd === '/help' || cmd === '/مساعدة') {
          await tgApi(token, 'sendMessage', {
            chat_id: chatId,
            text: `👋 <b>أهلاً بك في بوت الكافي للألعاب!</b>\n\nالأوامر المتاحة:\n• /tournaments — عرض البطولات النشطة\n• /top — أفضل اللاعبين في المنصة\n• /games — أشهر الألعاب المتاحة\n• /link <code>رمز</code> — ربط حسابك لاستلام إشعاراتك الشخصية\n• /me — إحصائياتك وترتيبك في المنصة\n• /unlink — إلغاء ربط حسابك\n• /chatid — معرفة معرّف هذه المحادثة`,
            parse_mode: 'HTML',
            reply_markup: { inline_keyboard: [[{ text: '🎮 افتح الكافي للألعاب', web_app: { url: `${portalOrigin}/home` } }]] }
          });
        } else if (cmd === '/chatid') {
          await tgApi(token, 'sendMessage', {
            chat_id: chatId,
            text: `معرّف هذه المحادثة (Chat ID):\n<code>${escHtml(String(chatId))}</code>`,
            parse_mode: 'HTML'
          });
        } else if (cmd === '/tournaments' || cmd === '/البطولات') {
          const { results } = await env.DB.prepare(
            `SELECT t.*, g.title_ar AS game_title, (SELECT COUNT(*) FROM tournament_entries e WHERE e.tournament_id = t.id) AS players_count
             FROM tournaments t JOIN games g ON g.id = t.game_id WHERE t.status = 'active' AND t.ends_at >= ? ORDER BY t.ends_at ASC LIMIT 5`
          ).bind(ts).all().catch(() => ({ results: [] }));
          if (!results || !results.length) {
            await tgApi(token, 'sendMessage', { chat_id: chatId, text: 'لا توجد بطولات نشطة حالياً. ترقّب البطولة القادمة! 🔥' });
          } else {
            const lines = results.map((t, i) => `${i + 1}. <b>${escHtml(t.title_ar)}</b> (${escHtml(t.game_title)})\n   👥 ${t.players_count || 0} مشارك • ✨ +${t.xp_reward} XP` + (t.prize_text ? ` • 🎁 ${escHtml(t.prize_text)}` : '')).join('\n\n');
            const buttons = results.slice(0, 3).map((t) => [{ text: `🏆 شارك في: ${t.title_ar.slice(0, 28)}`, url: `${portalOrigin}/play?game=${encodeURIComponent(t.game_id)}` }]);
            await tgApi(token, 'sendMessage', {
              chat_id: chatId,
              text: `🏆 <b>البطولات النشطة الآن:</b>\n\n${lines}`,
              parse_mode: 'HTML',
              reply_markup: { inline_keyboard: buttons }
            });
          }
        } else if (cmd === '/top' || cmd === '/الصدارة') {
          const { results } = await env.DB.prepare(
            `SELECT u.display_name, u.xp, COALESCE(s.current_streak, 0) AS streak
             FROM users u LEFT JOIN user_streaks s ON s.user_id = u.id WHERE u.is_suspended = 0 ORDER BY u.xp DESC LIMIT 5`
          ).all().catch(() => ({ results: [] }));
          const medals = ['🥇', '🥈', '🥉', '4.', '5.'];
          const lines = (results || []).map((p, i) => `${medals[i]} <b>${escHtml(p.display_name || 'لاعب')}</b> — <code>${p.xp || 0}</code> XP${p.streak ? ` • 🔥${p.streak}` : ''}`).join('\n') || 'لا توجد بيانات بعد.';
          await tgApi(token, 'sendMessage', {
            chat_id: chatId,
            text: `👑 <b>أبرز لاعبي الكافي للألعاب:</b>\n\n${lines}`,
            parse_mode: 'HTML',
            reply_markup: { inline_keyboard: [[{ text: '🎮 تنافس الآن', url: `${portalOrigin}/home` }]] }
          });
        } else if (cmd === '/games' || cmd === '/الالعاب') {
          const { results } = await env.DB.prepare(
            `SELECT id, title_ar, plays_count FROM games WHERE status = 'live' ORDER BY plays_count DESC LIMIT 5`
          ).all().catch(() => ({ results: [] }));
          const buttons = (results || []).map((g) => [{ text: `🎮 ${g.title_ar} (${g.plays_count || 0} جلسة)`, url: `${portalOrigin}/play?game=${encodeURIComponent(g.id)}` }]);
          await tgApi(token, 'sendMessage', {
            chat_id: chatId,
            text: buttons.length ? '🎮 <b>اختر لعبة لتبدأ اللعب فوراً:</b>' : 'لا توجد ألعاب منشورة حالياً.',
            parse_mode: 'HTML',
            reply_markup: buttons.length ? { inline_keyboard: buttons } : undefined
          });
        } else if (cmd === '/link' || cmd === '/ربط') {
          const code = String(rawText.split(/\s+/)[1] || '').replace(/\D+/g, '');
          if (!/^\d{6}$/.test(code)) {
            await tgApi(token, 'sendMessage', {
              chat_id: chatId,
              text: 'أرسل رمز الربط المكوّن من 6 أرقام من صفحة حسابي → الإعدادات:\n<code>/link 123456</code>',
              parse_mode: 'HTML'
            });
          } else {
            const row = await env.DB.prepare('SELECT user_id, expires_at FROM telegram_link_codes WHERE code = ?').bind(code).first().catch(() => null);
            if (!row || Number(row.expires_at) < ts) {
              await tgApi(token, 'sendMessage', { chat_id: chatId, text: '❌ رمز الربط غير صحيح أو انتهت صلاحيته. ولّد رمزاً جديداً من حسابك.' });
            } else {
              const tgUser = String(msg?.from?.username || msg?.chat?.username || '').slice(0, 64);
              const targetUser = await env.DB.prepare('SELECT display_name FROM users WHERE id = ?').bind(row.user_id).first().catch(() => null);
              await env.DB.batch([
                env.DB.prepare('DELETE FROM telegram_links WHERE user_id = ? OR chat_id = ?').bind(row.user_id, String(chatId)),
                env.DB.prepare('INSERT INTO telegram_links (user_id, chat_id, username, linked_at) VALUES (?, ?, ?, ?)').bind(row.user_id, String(chatId), tgUser, ts),
                env.DB.prepare('DELETE FROM telegram_link_codes WHERE user_id = ? OR code = ?').bind(row.user_id, code)
              ]);
              await tgApi(token, 'sendMessage', {
                chat_id: chatId,
                text: `✅ تم ربط حساب <b>${escHtml(targetUser?.display_name || 'لاعب')}</b> بنجاح!\nستصلك إشعارات المنصة والردود والبطولات هنا مباشرة. استخدم /me لعرض إحصائياتك.`,
                parse_mode: 'HTML'
              });
            }
          }
        } else if (cmd === '/me' || cmd === '/حسابي') {
          const linkRow = await env.DB.prepare('SELECT user_id FROM telegram_links WHERE chat_id = ?').bind(String(chatId)).first().catch(() => null);
          if (!linkRow) {
            await tgApi(token, 'sendMessage', {
              chat_id: chatId,
              text: 'حسابك غير مربوط بعد. افتح المنصة → حسابي → الإعدادات → ربط حساب تلجرام، ثم أرسل <code>/link الرمز</code>.',
              parse_mode: 'HTML'
            });
          } else {
            const p = await env.DB.prepare(
              `SELECT u.id, u.display_name, u.xp, COALESCE(s.current_streak, 0) AS streak,
               (SELECT COUNT(*) FROM user_achievements ua WHERE ua.user_id = u.id) AS achs
               FROM users u LEFT JOIN user_streaks s ON s.user_id = u.id WHERE u.id = ?`
            ).bind(linkRow.user_id).first().catch(() => null);
            if (!p) {
              await tgApi(token, 'sendMessage', { chat_id: chatId, text: 'لم يُعثر على الحساب المرتبط.' });
            } else {
              const higher = await env.DB.prepare('SELECT COUNT(*) AS c FROM users WHERE is_suspended = 0 AND xp > ?').bind(Number(p.xp || 0)).first().catch(() => ({ c: 0 }));
              const lvl = Math.floor(Math.sqrt(Number(p.xp || 0) / 25)) + 1;
              const rank = (higher?.c || 0) + 1;
              await tgApi(token, 'sendMessage', {
                chat_id: chatId,
                text: `👤 <b>${escHtml(p.display_name || 'لاعب')}</b>\n\n• الترتيب العام: <b>#${rank}</b>\n• المستوى: <b>${lvl}</b> (<code>${p.xp || 0}</code> XP)\n• السلسلة الحالية: <b>🔥 ${p.streak || 0}</b> يوم\n• الإنجازات: <b>🏅 ${p.achs || 0}</b>`,
                parse_mode: 'HTML',
                reply_markup: { inline_keyboard: [[{ text: '📄 عرض ملفي الشخصي', url: `${portalOrigin}/u/${encodeURIComponent(p.id)}` }]] }
              });
            }
          }
        } else if (cmd === '/rewards' || cmd === '/الجوائز') {
          const { results } = await env.DB.prepare(
            `SELECT title_ar, coin_cost, mru_value, stock FROM reward_items WHERE is_active = 1 ORDER BY coin_cost ASC LIMIT 8`
          ).all().catch(() => ({ results: [] }));
          if (!results || !results.length) {
            await tgApi(token, 'sendMessage', { chat_id: chatId, text: 'لا توجد جوائز متاحة حالياً.' });
          } else {
            const lines = results.map((r) => `• <b>${escHtml(r.title_ar)}</b> — <code>${r.coin_cost}</code> كوينز${r.mru_value ? ` (${r.mru_value} MRU)` : ''}`).join('\n');
            await tgApi(token, 'sendMessage', {
              chat_id: chatId,
              text: `🎁 <b>متجر الجوائز والاستبدال:</b>\n\n${lines}\n\nاربح الكوينز من البطولات ودعوة الأصدقاء!`,
              parse_mode: 'HTML',
              reply_markup: { inline_keyboard: [[{ text: '🛒 فتح متجر الجوائز', url: `${portalOrigin}/account` }]] }
            });
          }
        } else if (cmd === '/wallet' || cmd === '/محفظتي') {
          const linkRow = await env.DB.prepare('SELECT user_id FROM telegram_links WHERE chat_id = ?').bind(String(chatId)).first().catch(() => null);
          if (!linkRow) {
            await tgApi(token, 'sendMessage', { chat_id: chatId, text: 'اربط حسابك أولاً عبر حسابي → الإعدادات ثم أرسل <code>/link الرمز</code>.', parse_mode: 'HTML' });
          } else {
            const [bal, refCode, refs] = await Promise.all([
              getWalletBalance(env, linkRow.user_id),
              getOrCreateReferralCode(env, linkRow.user_id),
              env.DB.prepare('SELECT COUNT(*) AS total, SUM(CASE WHEN verified = 1 THEN 1 ELSE 0 END) AS verified FROM referrals WHERE inviter_id = ?').bind(linkRow.user_id).first().catch(() => ({ total: 0, verified: 0 }))
            ]);
            const refUrl = `${portalOrigin}/home?ref=${refCode}`;
            await tgApi(token, 'sendMessage', {
              chat_id: chatId,
              text: `🪙 <b>محفظة الكافي كوينز:</b>\n\n• الرصيد الحالي: <b>${bal}</b> كوينز\n• الدعوات الموثّقة: <b>${Number(refs?.verified || 0)}</b> من ${Number(refs?.total || 0)}\n• رابط دعوتك:\n<code>${escHtml(refUrl)}</code>`,
              parse_mode: 'HTML',
              reply_markup: { inline_keyboard: [[{ text: '🎁 استبدال الجوائز', url: `${portalOrigin}/account` }]] }
            });
          }
        } else if (cmd === '/unlink' || cmd === '/الغاء') {
          await env.DB.prepare('DELETE FROM telegram_links WHERE chat_id = ?').bind(String(chatId)).run().catch(() => {});
          await tgApi(token, 'sendMessage', { chat_id: chatId, text: 'تم إلغاء ربط حسابك بنجاح. يمكنك إعادة الربط في أي وقت من الإعدادات.' });
        }
        return json({ ok: true });
      }
      if (!checkCsrf(req, url, env)) return err('csrf_blocked', 'تم رفض الطلب لأسباب أمنية', 403);
    }

    // MEDIA SERVERS (immutable UUID paths for mobile data savings)
    const adMediaMatch = path.match(/^\/media\/ads\/([^/]+)$/);
    if (adMediaMatch && method === 'GET') {
      const obj = await env.GAMES_BUCKET.get(`ads/${sanitizeRelativePath(adMediaMatch[1])}`);
      if (!obj) return new Response('Not found', { status: 404 });
      const ext = (adMediaMatch[1].split('.').pop() || 'webp').toLowerCase();
      return new Response(obj.body, { headers: { 'Content-Type': MIME[ext] || 'image/webp', 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } });
    }

    const mediaMatch = path.match(/^\/media\/covers\/([^/]+)\/([^/]+)$/);
    if (mediaMatch && method === 'GET') {
      const obj = await env.GAMES_BUCKET.get(`covers/${sanitizeRelativePath(mediaMatch[1])}/${sanitizeRelativePath(mediaMatch[2])}`);
      if (!obj) return new Response('Not found', { status: 404 });
      const ext = (mediaMatch[2].split('.').pop() || 'webp').toLowerCase();
      return new Response(obj.body, { headers: { 'Content-Type': MIME[ext] || 'image/png', 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } });
    }

    // OFFICIAL PLAY SDK v3.0
    if (path === '/play-sdk.js' && method === 'GET') {
      return new Response(PLAY_SDK_JS, {
        headers: {
          'Content-Type': 'application/javascript; charset=utf-8',
          'Access-Control-Allow-Origin': '*',
          'Cache-Control': 'public, max-age=1800'
        }
      });
    }

    // PWA MANIFEST
    if (path === '/manifest.webmanifest' && method === 'GET') {
      return new Response(JSON.stringify({
        name: 'الكافي للألعاب',
        short_name: 'الكافي',
        description: 'منصة ألعاب HTML5 عربية سريعة وخفيفة تعمل على الهاتف والكمبيوتر',
        start_url: '/home',
        display: 'standalone',
        orientation: 'any',
        background_color: '#07090e',
        theme_color: '#d4a853',
        dir: 'rtl',
        lang: 'ar',
        categories: ['games', 'entertainment'],
        icons: [
          {
            src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 192 192'%3E%3Crect width='192' height='192' rx='44' fill='%2307090e'/%3E%3Crect x='14' y='14' width='164' height='164' rx='32' fill='none' stroke='%23d4a853' stroke-width='8'/%3E%3Cpath d='M62 132V60h66l-36 36 36 36' fill='none' stroke='%23d4a853' stroke-width='14' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E",
            sizes: '192x192',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          },
          {
            src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'%3E%3Crect width='512' height='512' rx='112' fill='%2307090e'/%3E%3Crect x='36' y='36' width='440' height='440' rx='84' fill='none' stroke='%23d4a853' stroke-width='18'/%3E%3Cpath d='M166 350V162h176l-96 94 96 94' fill='none' stroke='%23d4a853' stroke-width='34' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E",
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any'
          }
        ]
      }), { headers: { 'Content-Type': 'application/manifest+json; charset=utf-8', 'Cache-Control': 'public, max-age=86400' } });
    }

    // SERVICE WORKER v8 (SWR for /media/ + Arabic offline fallback)
    if (path === '/sw.js' && method === 'GET') {
      const sw = `
const SHELL = 'ekg-shell-v8';
const MEDIA = 'ekg-media-v1';
const OFFLINE = 'ekg-offline-v2';
const OFFLINE_HTML = '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>بدون اتصال — الكافي للألعاب</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#07090e;color:#f4f6f9;font-family:system-ui,-apple-system,sans-serif;text-align:center;padding:24px}.box{max-width:340px;background:#111520;border:1px solid rgba(212,168,83,.25);border-radius:18px;padding:26px}h1{font-size:20px;margin:10px 0 8px;color:#d4a853}p{font-size:14px;color:#9aa6ba;line-height:1.6;margin:0 0 18px}button{background:#d4a853;color:#07090e;border:0;border-radius:12px;padding:11px 22px;font-weight:800;font-size:14px;cursor:pointer}</style></head><body><div class="box"><div style="font-size:40px">📡</div><h1>لا يوجد اتصال بالإنترنت</h1><p>تحقق من الشبكة وحاول مرة أخرى. الألعاب التي سبق فتحها قد تعمل من الذاكرة.</p><button onclick="location.reload()">إعادة المحاولة</button></div></body></html>';
self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== SHELL && k !== MEDIA && k !== OFFLINE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.pathname.startsWith('/api/') || u.pathname.startsWith('/admin')) return;
  if (u.origin === self.location.origin && u.pathname.startsWith('/media/')) {
    e.respondWith(
      caches.open(MEDIA).then((c) => c.match(req).then((cached) => {
        const net = fetch(req).then((res) => { if (res && res.ok) c.put(req, res.clone()); return res; }).catch(() => cached);
        return cached || net;
      }))
    );
    return;
  }
  e.respondWith(
    fetch(req).then((res) => {
      if (res && res.ok && u.origin === self.location.origin) {
        const clone = res.clone();
        caches.open(SHELL).then((c) => c.put(req, clone)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(req).then((m) => {
      if (m) return m;
      return caches.open(OFFLINE).then((c) => c.match(req)).then((o) => {
        if (o) return o;
        if (req.mode === 'navigate') return new Response(OFFLINE_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
        return new Response('', { status: 503 });
      });
    }))
  );
});`;
      return new Response(sw.trim(), { headers: { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-cache' } });
    }

    // SEO
    if (path === '/robots.txt' && method === 'GET') {
      return new Response(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${portalOrigin}/sitemap.xml\n`, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=86400' }
      });
    }
    if (path === '/sitemap.xml' && method === 'GET') {
      const { results } = await env.DB.prepare(`SELECT id, slug, updated_at FROM games WHERE status = 'live' ORDER BY updated_at DESC LIMIT 200`).all().catch(() => ({ results: [] }));
      const urls = [
        `<url><loc>${escHtml(portalOrigin)}/</loc></url>`,
        `<url><loc>${escHtml(portalOrigin)}/chat</loc></url>`,
        `<url><loc>${escHtml(portalOrigin)}/account</loc></url>`,
        `<url><loc>${escHtml(portalOrigin)}/dev</loc></url>`
      ];
      for (const g of results || []) urls.push(`<url><loc>${escHtml(portalOrigin)}/play?game=${encodeURIComponent(g.id)}</loc></url>`);
      return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`, {
        headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' }
      });
    }

    // HEALTH
    if (path === '/api/health') {
      return json({ ok: true, service: 'elkafi-games-v12', d1: Boolean(env.DB), r2: Boolean(env.GAMES_BUCKET), kv: Boolean(env.CACHE), ai: Boolean(env.AI) });
    }

    // V12: ANDROID IN-APP UPDATE CHECKER
    if (path === '/api/app/latest' && method === 'GET') {
      return json({
        versionCode: 2,
        versionName: '1.2.0',
        downloadUrl: 'https://github.com/sidahmedhabedbusiness-del/Elkafi-geme-/releases/download/android-latest/ElkafiGames-android.apk',
        releaseNotesAr: 'عجلة الحظ اليومية، وضع توفير البيانات، فحص التحديثات التلقائي، وإشعارات البطولات في الخلفية.'
      });
    }

    // PUBLIC FEATURES & FLAGS
    if (path === '/api/features' && method === 'GET') {
      const [featuredGameId, announcement, maint, rawFlags, maxMb, allowReg, googleClientId, adgemAppId] = await Promise.all([
        getSetting(env, 'featured_game_id', ''),
        getSetting(env, 'announcement_text', ''),
        isMaintenanceOn(env),
        getSetting(env, 'feature_flags', ''),
        getSetting(env, 'max_bundle_mb', '25'),
        getSetting(env, 'allow_public_registration', 'true'),
        getSetting(env, 'google_client_id', ''),
        getSetting(env, 'adgem_app_id', '')
      ]);
      let flags = { offline: true, chat: true, challenges: true, virtual_dpad: true, ai_recommend: true, leaderboard: true, cloud_save: true };
      try { if (rawFlags) flags = { ...flags, ...JSON.parse(rawFlags) }; } catch {}
      return json({ featuredGameId, announcement, maintenance: maint, flags, maxBundleMb: Number(maxMb || 25), allowRegistration: allowReg !== 'false', googleClientId: String(googleClientId || '').trim(), adgemAppId: String(adgemAppId || '').trim() });
    }

    // ADGEM OFFERWALL S2S POSTBACK (GET /api/postback/adgem?user_id=...&amount=...&transaction_id=...&secret=...)
    if (path === '/api/postback/adgem' && method === 'GET') {
      const storedSecret = String(await getSetting(env, 'adgem_postback_secret', '')).trim();
      const providedSecret = String(url.searchParams.get('secret') || '').trim();
      if (!storedSecret || !providedSecret || !constantTimeEqual(providedSecret, storedSecret)) {
        return new Response('Forbidden', { status: 403 });
      }
      const userId = String(url.searchParams.get('user_id') || url.searchParams.get('player_id') || '').trim();
      const txId = String(url.searchParams.get('transaction_id') || url.searchParams.get('tx_id') || '').trim();
      const amount = Math.floor(Number(url.searchParams.get('amount') || 0));
      if (!userId || !txId || amount <= 0 || amount > 50000) {
        return new Response('Invalid params', { status: 400 });
      }
      const existing = await env.DB.prepare(
        "SELECT id FROM coin_transactions WHERE kind = 'offerwall' AND ref_id = ? LIMIT 1"
      ).bind(txId).first().catch(() => null);
      if (existing) return new Response('OK', { status: 200 });

      const userRow = await env.DB.prepare('SELECT id FROM users WHERE id = ? LIMIT 1').bind(userId).first().catch(() => null);
      if (!userRow) return new Response('User not found', { status: 404 });

      const ts = nowSec();
      const offerName = String(url.searchParams.get('offer_name') || 'مهمة AdGem').slice(0, 80);
      await env.DB.batch([
        env.DB.prepare(
          `INSERT INTO coin_wallets (user_id, coins_balance, total_earned, updated_at) VALUES (?, ?, ?, ?)
           ON CONFLICT(user_id) DO UPDATE SET
             coins_balance = coins_balance + excluded.coins_balance,
             total_earned = total_earned + excluded.total_earned,
             updated_at = excluded.updated_at`
        ).bind(userId, amount, amount, ts),
        env.DB.prepare(
          `INSERT INTO coin_transactions (id, user_id, delta, kind, ref_id, note, created_at) VALUES (?, ?, ?, 'offerwall', ?, ?, ?)`
        ).bind(uid(), userId, amount, txId, `AdGem: ${offerName}`, ts)
      ]);
      await notifyUser(env, userId, 'reward', `مبروك! ربحت +${amount} كوينز من AdGem 🎯`, `تم التحقق من إكمال: ${offerName}`, '/account').catch(() => {});
      return new Response('OK', { status: 200 });
    }

    // WORKERS AI GAME RECOMMENDER
    if (path === '/api/ai/recommend' && method === 'POST') {
      const rl = await rateLimit(env, `ai_rec:${getClientIp(req)}`, 8, 60);
      if (!rl.ok) return err('rate_limited', 'حاول مجدداً بعد لحظات', 429);
      const b = await readJson(req);
      const mood = String(b?.mood || '').trim().slice(0, 160);
      if (!mood) return err('empty', 'اكتب نوع اللعبة أو مزاجك الآن', 400);
      const cat = await getCachedLiveCatalog(env);
      const summary = (cat.games || []).slice(0, 24).map((g) => `- ${g.title_ar} (${g.category}) [ID:${g.id}]`).join('\n') || 'لا توجد ألعاب بعد';
      const out = await runWorkersAI(
        env,
        'أنت مساعد ألعاب عربي ذكي لمنصة الكافي للألعاب. رشّح لعبة أو لعبتين فقط من القائمة المتاحة بالعربية في جملتين واضحتين وودودتين.',
        `طلب اللاعب: ${mood}\nالألعاب المتاحة:\n${summary}`,
        140
      );
      if (!out.ok) return err('ai_unavailable', out.error, 503);
      return json({ recommendation: out.text });
    }

    // PUBLIC ADS DELIVERY
    if (path === '/api/ads/active' && method === 'GET') {
      const placement = ALLOWED_AD_PLACEMENTS.has(url.searchParams.get('placement')) ? url.searchParams.get('placement') : 'banner_home';
      const adsEnabled = (await getSetting(env, 'ads_enabled', 'true')) !== 'false';
      if (!adsEnabled) return json({ ad: null, adsenseClientId: '', adsEnabled: false });
      const adsenseClientId = await getSetting(env, 'adsense_client_id', '');
      const { results } = await env.DB.prepare(
        `SELECT id, title, description, image_url, cta_text, cta_url, ad_type, placement, html_code
         FROM custom_ads WHERE is_active = 1 AND (placement = ? OR placement = 'all') ORDER BY created_at DESC LIMIT 15`
      ).bind(placement).all().catch(() => ({ results: [] }));
      const list = results || [];
      const pick = list.length ? list[Math.floor(Math.random() * list.length)] : null;
      return json({ ad: pick, adsenseClientId, adsEnabled: true });
    }
    const adEvM = path.match(/^\/api\/ads\/([^/]+)\/event$/);
    if (adEvM && method === 'POST') {
      const rl = await rateLimit(env, `adev:${getClientIp(req)}:${adEvM[1]}`, 20, 60);
      if (!rl.ok) return json({ ok: true, limited: true });
      const b = await readJson(req);
      const col = b?.type === 'click' ? 'clicks' : 'impressions';
      await env.DB.prepare(`UPDATE custom_ads SET ${col} = ${col} + 1 WHERE id = ?`).bind(adEvM[1]).run().catch(() => {});
      return json({ ok: true });
    }

    // AUTH ROUTES
    if (path === '/api/auth/register' && method === 'POST') {
      const rl = await rateLimit(env, `reg:${getClientIp(req)}`, 6, 300);
      if (!rl.ok) return err('rate_limited', 'محاولات كثيرة، انتظر قليلاً ثم أعد المحاولة', 429);
      const allowReg = (await getSetting(env, 'allow_public_registration', 'true')) !== 'false';
      if (!allowReg) return err('reg_closed', 'التسجيل مغلق مؤقتاً', 403);
      const b = await readJson(req);
      if (!b?.email || !b?.password || !b?.displayName) return err('invalid_input', 'الاسم والبريد وكلمة المرور مطلوبة', 400);
      const email = String(b.email).trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || String(b.password).length < 8) {
        return err('weak_credentials', 'أدخل بريداً صالحاً وكلمة مرور من 8 أحرف على الأقل', 400);
      }
      if (await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first()) {
        return err('email_exists', 'هذا البريد مسجل بالفعل', 409);
      }
      const userId = uid();
      const displayName = String(b.displayName).trim().slice(0, 60);
      const role = isAdminEmail(email, env) ? 'admin' : 'player';
      const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
      const pwHash = await hashPassword(String(b.password), salt);
      const ts = nowSec();
      await env.DB.batch([
        env.DB.prepare('INSERT INTO users (id, email, display_name, role, created_at) VALUES (?, ?, ?, ?, ?)').bind(userId, email, displayName, role, ts),
        env.DB.prepare('INSERT INTO auth_credentials (user_id, password_hash, salt, iterations, updated_at) VALUES (?, ?, ?, 100000, ?)').bind(userId, pwHash, salt, ts)
      ]);
      const refCode = String(b?.referralCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
      if (refCode) {
        try {
          const inv = await env.DB.prepare('SELECT user_id FROM referral_codes WHERE code = ?').bind(refCode).first();
          if (inv && inv.user_id !== userId) {
            await env.DB.prepare(
              `INSERT OR IGNORE INTO referrals (invitee_id, inviter_id, code, ip_hint, verified, created_at) VALUES (?, ?, ?, ?, 0, ?)`
            ).bind(userId, inv.user_id, refCode, getClientIp(req), ts).run();
          }
        } catch {}
      }
      await notifyUser(env, userId, 'welcome', 'أهلاً بك في الكافي للألعاب! 🎉', 'ابدأ اللعب لجمع نقاط XP والكوينز وفتح الإنجازات والتحديات الأسبوعية.', '/home');
      // Auto-send activation email for email/password signups only (Google accounts are already verified)
      try {
        const resendKey = env.RESEND_API_KEY || await getSetting(env, 'resend_api_key', '');
        if (resendKey && email) {
          const fromEmail = env.FROM_EMAIL || await getSetting(env, 'from_email', 'noreply@elkafi.app');
          const rawTok = toHex(crypto.getRandomValues(new Uint8Array(24)));
          const tokHash = await sha256Hex(rawTok + (env.SESSION_PEPPER || ''));
          await env.DB.prepare(
            `CREATE TABLE IF NOT EXISTS email_verification_tokens (
              token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, email TEXT NOT NULL,
              expires_at INTEGER NOT NULL, used_at INTEGER, created_at INTEGER NOT NULL
            )`
          ).run();
          await env.DB.prepare(
            'INSERT INTO email_verification_tokens (token_hash, user_id, email, expires_at, created_at) VALUES (?, ?, ?, ?, ?)'
          ).bind(tokHash, userId, email, ts + 900, ts).run();
          const verifyUrl = `${portalOrigin}/api/account/verify-confirm?token=${encodeURIComponent(rawTok)}`;
          await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              from: fromEmail,
              to: [email],
              subject: 'تفعيل حسابك — الكافي للألعاب',
              html: `<div dir="rtl" style="font-family:Cairo,Arial,sans-serif;background:#070709;color:#fafafa;padding:28px;border-radius:16px;line-height:1.75;"><h2 style="margin-top:0;color:#fff;">مرحباً بك في الكافي للألعاب 🎮</h2><p>شكراً لتسجيلك يا ${escHtml(displayName)}.</p><p>اضغط الزر التالي لتفعيل بريدك الإلكتروني (صالح لمدة <strong>15 دقيقة</strong>):</p><p style="margin:20px 0;"><a href="${escHtml(verifyUrl)}" style="display:inline-block;padding:12px 24px;background:linear-gradient(135deg,#e11d48,#ff4d00);color:#fff;border-radius:12px;text-decoration:none;font-weight:bold;">تفعيل الحساب الآن</a></p><p style="font-size:12px;color:#a1a1aa;">إذا لم تقم بإنشاء هذا الحساب، تجاهل هذه الرسالة.</p></div>`
            })
          }).catch(() => {});
        }
      } catch {}
      const { token, cookie } = await createSessionToken(userId, req, env);
      return json({ user: formatUser({ id: userId, email, display_name: displayName, role, xp: 0 }, env), token }, 201, { 'Set-Cookie': cookie });
    }

    if (path === '/api/auth/login' && method === 'POST') {
      const rl = await rateLimit(env, `login:${getClientIp(req)}`, 12, 300);
      if (!rl.ok) return err('rate_limited', 'محاولات دخول كثيرة، انتظر 5 دقائق', 429);
      const b = await readJson(req);
      if (!b?.email || !b?.password) return err('invalid_input', 'أدخل البريد وكلمة المرور', 400);
      const email = String(b.email).trim().toLowerCase();
      const u = await env.DB.prepare(
        `SELECT u.id, u.email, u.display_name, u.role, u.xp, u.is_suspended, c.password_hash, c.salt, c.iterations
         FROM users u JOIN auth_credentials c ON c.user_id = u.id WHERE u.email = ? LIMIT 1`
      ).bind(email).first();
      if (!u || u.is_suspended) return err('invalid_login', 'بيانات الدخول غير صحيحة', 401);
      if (!constantTimeEqual(await hashPassword(String(b.password), u.salt, u.iterations), u.password_hash)) {
        return err('invalid_login', 'بيانات الدخول غير صحيحة', 401);
      }
      const { token, cookie } = await createSessionToken(u.id, req, env);
      return json({ user: formatUser(u, env), token }, 200, { 'Set-Cookie': cookie });
    }

    // TELEGRAM STARS (XTR) SHOP PACKS & INVOICE
    const STARS_PACKS = [
      { id: 'pack_50',  coins: 50,  stars: 25,  title: '50 كوينز',  badge: 'مبتدئ' },
      { id: 'pack_150', coins: 150, stars: 70,  title: '150 كوينز', badge: 'الأكثر طلباً' },
      { id: 'pack_500', coins: 500, stars: 200, title: '500 كوينز', badge: 'أفضل قيمة' }
    ];
    if (path === '/api/shop/stars-packs' && method === 'GET') {
      return json({ ok: true, packs: STARS_PACKS });
    }
    if (path === '/api/shop/stars-invoice' && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً لشراء الكوينز', 401);
      const b = await readJson(req);
      let pack = STARS_PACKS.find((p) => p.id === String(b?.packId || ''));
      if (!pack && b?.customCoins !== undefined) {
        const cc = Math.floor(Number(b.customCoins));
        if (!Number.isFinite(cc) || cc < 10 || cc > 5000) {
          return err('invalid_amount', 'اختر عدداً بين 10 و 5000 كوينز', 400);
        }
        pack = { id: `custom_${cc}`, coins: cc, stars: Math.max(5, Math.ceil(cc * 0.45)), title: `${cc} كوينز` };
      }
      if (!pack) return err('invalid_pack', 'الباقة غير صالحة', 400);
      const token = String(await getSetting(env, 'telegram_bot_token', '')).trim();
      if (!isValidTgToken(token)) return err('telegram_not_configured', 'بوت تلجرام غير مهيأ في لوحة الإدارة بعد', 503);
      const payload = JSON.stringify({ kind: 'stars_coins', userId: u.id, packId: pack.id, coins: pack.coins });
      const invRes = await tgApi(token, 'createInvoiceLink', {
        title: `${pack.title} — الكافي للألعاب`,
        description: `شحن ${pack.coins} كوينز فوراً لمحفظتك في منصة الكافي للألعاب`,
        payload,
        provider_token: '',
        currency: 'XTR',
        prices: [{ label: pack.title, amount: pack.stars }]
      });
      if (!invRes || !invRes.ok || !invRes.result) {
        return err('invoice_failed', 'تعذّر إنشاء فاتورة نجوم تلجرام', 502);
      }
      return json({ ok: true, invoiceUrl: invRes.result, pack });
    }

    // PROFILE DECORATIONS SHOP (COINS)
    const DECO_CATALOG = [
      { id: 'frame-bronze', type: 'frame', label: '🥉 برونزي', cost: 25 },
      { id: 'frame-cyan', type: 'frame', label: '💎 نيون سماوي', cost: 40 },
      { id: 'frame-emerald', type: 'frame', label: '💚 زمردي', cost: 40 },
      { id: 'frame-fire', type: 'frame', label: '🔥 ناري', cost: 60 },
      { id: 'frame-purple', type: 'frame', label: '🌌 مجري', cost: 60 },
      { id: 'frame-pink', type: 'frame', label: '🌸 سايبر', cost: 60 },
      { id: 'frame-volt', type: 'frame', label: '⚡ كهربائي', cost: 75 },
      { id: 'frame-eclipse', type: 'frame', label: '🌑 كسوف', cost: 80 },
      { id: 'frame-gold', type: 'frame', label: '👑 ذهبي ملكي', cost: 100 },
      { id: 'frame-diamond', type: 'frame', label: '❄️ ألماسي', cost: 120 },
      { id: 'frame-rainbow', type: 'frame', label: '🌈 قوس قزح', cost: 150 },
      { id: 'name-cyan', type: 'name_style', label: 'اسم سماوي', cost: 30 },
      { id: 'name-emerald', type: 'name_style', label: 'اسم زمردي', cost: 30 },
      { id: 'name-fire', type: 'name_style', label: 'اسم ناري', cost: 45 },
      { id: 'name-purple', type: 'name_style', label: 'اسم بنفسجي', cost: 45 },
      { id: 'name-gold', type: 'name_style', label: 'اسم ذهبي', cost: 80 },
      { id: 'title_king', type: 'title', label: '👑 ملك الساحة', cost: 90 },
      { id: 'title_sniper', type: 'title', label: '🎯 القناص', cost: 50 },
      { id: 'title_chess', type: 'title', label: '♟️ أستاذ الشطرنج', cost: 50 },
      { id: 'title_vip', type: 'title', label: '💎 VIP', cost: 150 }
    ];
    const DECO_BUNDLES = [
      { id: 'bundle_neon', label: 'باقة النيون', desc: 'إطار نيون سماوي + اسم سماوي + لقب القناص', items: ['frame-cyan', 'name-cyan', 'title_sniper'], originalCost: 120, cost: 85, badge: 'خصم 29%' },
      { id: 'bundle_fire', label: 'باقة الشعلة', desc: 'إطار ناري + اسم ناري + لقب أستاذ الشطرنج', items: ['frame-fire', 'name-fire', 'title_chess'], originalCost: 155, cost: 110, badge: 'خصم 29%' },
      { id: 'bundle_royal', label: 'الباقة الملكية VIP', desc: 'إطار ذهبي ملكي + اسم ذهبي + ملك الساحة + VIP', items: ['frame-gold', 'name-gold', 'title_king', 'title_vip'], originalCost: 420, cost: 299, badge: 'أفضل عرض -29%' }
    ];
    if (path === '/api/shop/decorations' && method === 'GET') {
      const u = await getSessionUser(req, env);
      let row = null, balance = 0;
      if (u) {
        row = await env.DB.prepare('SELECT frame, title, name_style, owned_json FROM user_decorations WHERE user_id = ?').bind(u.id).first().catch(() => null);
        const w = await env.DB.prepare('SELECT coins_balance FROM coin_wallets WHERE user_id = ?').bind(u.id).first().catch(() => null);
        balance = Number(w?.coins_balance || 0);
      }
      const owned = row ? JSON.parse(row.owned_json || '[]') : [];
      const items = DECO_CATALOG.map((x) => ({ ...x, price: x.cost }));
      return json({
        ok: true,
        items,
        catalog: items,
        bundles: DECO_BUNDLES.map((b) => ({ ...b, price: b.cost })),
        owned,
        equipped: { frame: row?.frame || '', title: row?.title || '', name_style: row?.name_style || '' },
        balance,
        coins_balance: balance
      });
    }
    if (path === '/api/shop/decorations/buy-bundle' && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً للشراء', 401);
      const b = await readJson(req);
      const bundle = DECO_BUNDLES.find((x) => x.id === String(b?.bundleId || ''));
      if (!bundle) return err('not_found', 'العرض غير موجود', 404);
      const row = await env.DB.prepare('SELECT frame, title, name_style, owned_json FROM user_decorations WHERE user_id = ?').bind(u.id).first().catch(() => null);
      const owned = row ? JSON.parse(row.owned_json || '[]') : [];
      const missing = bundle.items.filter((id) => !owned.includes(id));
      if (!missing.length) return json({ ok: true, alreadyOwned: true, bundle, owned });
      const w = await env.DB.prepare('SELECT coins_balance FROM coin_wallets WHERE user_id = ?').bind(u.id).first().catch(() => null);
      const bal = Number(w?.coins_balance || 0);
      if (bal < bundle.cost) return err('insufficient_coins', `رصيدك غير كافٍ (${bal} كوينز). تحتاج ${bundle.cost} كوينز.`, 400);
      for (const id of missing) owned.push(id);
      const firstFrame = bundle.items.find((id) => id.startsWith('frame-')) || row?.frame || '';
      const firstStyle = bundle.items.find((id) => id.startsWith('name-')) || row?.name_style || '';
      const firstTitleObj = DECO_CATALOG.find((x) => x.type === 'title' && bundle.items.includes(x.id));
      const nextTitle = firstTitleObj ? firstTitleObj.label : (row?.title || '');
      const ts = nowSec();
      await env.DB.batch([
        env.DB.prepare('UPDATE coin_wallets SET coins_balance = coins_balance - ?, updated_at = ? WHERE user_id = ?').bind(bundle.cost, ts, u.id),
        env.DB.prepare(`INSERT INTO coin_transactions (id, user_id, delta, kind, ref_id, note, created_at) VALUES (?, ?, ?, 'deco_bundle', ?, ?, ?)`).bind(uid(), u.id, -bundle.cost, bundle.id, `شراء ${bundle.label}`, ts),
        env.DB.prepare(`INSERT INTO user_decorations (user_id, frame, title, name_style, owned_json, updated_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET frame=excluded.frame, title=excluded.title, name_style=excluded.name_style, owned_json=excluded.owned_json, updated_at=excluded.updated_at`).bind(u.id, firstFrame, nextTitle, firstStyle, JSON.stringify(owned), ts)
      ]);
      return json({ ok: true, bundle, owned, balance: bal - bundle.cost, coins_balance: bal - bundle.cost, equipped: { frame: firstFrame, title: nextTitle, name_style: firstStyle } });
    }
    if (path === '/api/shop/decorations/buy' && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً للشراء', 401);
      const b = await readJson(req);
      const item = DECO_CATALOG.find((x) => x.id === String(b?.itemId || ''));
      if (!item) return err('not_found', 'العنصر غير موجود', 404);
      const row = await env.DB.prepare('SELECT frame, title, name_style, owned_json FROM user_decorations WHERE user_id = ?').bind(u.id).first().catch(() => null);
      const owned = row ? JSON.parse(row.owned_json || '[]') : [];
      if (owned.includes(item.id)) return json({ ok: true, alreadyOwned: true, item, owned });
      const w = await env.DB.prepare('SELECT coins_balance FROM coin_wallets WHERE user_id = ?').bind(u.id).first().catch(() => null);
      const bal = Number(w?.coins_balance || 0);
      if (bal < item.cost) return err('insufficient_coins', `رصيدك غير كافٍ (${bal} كوينز). تحتاج ${item.cost} كوينز.`, 400);
      owned.push(item.id);
      const ts = nowSec();
      const nextFrame = item.type === 'frame' ? item.id : (row?.frame || '');
      const nextTitle = item.type === 'title' ? item.label : (row?.title || '');
      const nextStyle = item.type === 'name_style' ? item.id : (row?.name_style || '');
      await env.DB.batch([
        env.DB.prepare('UPDATE coin_wallets SET coins_balance = coins_balance - ?, updated_at = ? WHERE user_id = ?').bind(item.cost, ts, u.id),
        env.DB.prepare(`INSERT INTO coin_transactions (id, user_id, delta, kind, ref_id, note, created_at) VALUES (?, ?, ?, 'deco_purchase', ?, ?, ?)`).bind(uid(), u.id, -item.cost, item.id, `شراء ${item.label}`, ts),
        env.DB.prepare(`INSERT INTO user_decorations (user_id, frame, title, name_style, owned_json, updated_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET frame=excluded.frame, title=excluded.title, name_style=excluded.name_style, owned_json=excluded.owned_json, updated_at=excluded.updated_at`).bind(u.id, nextFrame, nextTitle, nextStyle, JSON.stringify(owned), ts)
      ]);
      return json({ ok: true, item, owned, balance: bal - item.cost, coins_balance: bal - item.cost, equipped: { frame: nextFrame, title: nextTitle, name_style: nextStyle } });
    }
    if (path === '/api/account/decorations' && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      const b = await readJson(req);
      const row = await env.DB.prepare('SELECT owned_json FROM user_decorations WHERE user_id = ?').bind(u.id).first().catch(() => null);
      const owned = row ? JSON.parse(row.owned_json || '[]') : [];
      const frame = b?.frame && owned.includes(b.frame) ? String(b.frame) : '';
      const nameStyle = b?.name_style && owned.includes(b.name_style) ? String(b.name_style) : '';
      const titleItem = DECO_CATALOG.find((x) => x.type === 'title' && x.label === b?.title && owned.includes(x.id));
      const title = titleItem ? titleItem.label : '';
      await env.DB.prepare(`INSERT INTO user_decorations (user_id, frame, title, name_style, owned_json, updated_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET frame=excluded.frame, title=excluded.title, name_style=excluded.name_style, updated_at=excluded.updated_at`).bind(u.id, frame, title, nameStyle, JSON.stringify(owned), nowSec()).run();
      return json({ ok: true, equipped: { frame, title, name_style: nameStyle } });
    }

    // CRYPTO PAYMENTS (DEPOSIT & WITHDRAW)
    if (path === '/api/crypto/config' && method === 'GET') {
      const DEFAULT_BEP20 = '0x4396099dE67341b80A6577490D1a422971812b56';
      const DEFAULT_TRC20 = 'TBDXZdJFBSDTQSUJ9uPGnt6gW29wHpqtja';
      const DEFAULT_TON = 'UQB3Xh3TooGrFXfFjpq7mjiMp-Ldf4Y-wypgcIPWo2_jsua3';
      const wallets = {
        usdt_bep20: String(await getSetting(env, 'crypto_wallet_usdt_bep20', DEFAULT_BEP20) || DEFAULT_BEP20).trim(),
        bnb_bep20: String(await getSetting(env, 'crypto_wallet_bnb_bep20', DEFAULT_BEP20) || DEFAULT_BEP20).trim(),
        usdt_trc20: String(await getSetting(env, 'crypto_wallet_usdt_trc20', DEFAULT_TRC20) || DEFAULT_TRC20).trim(),
        ton: String(await getSetting(env, 'crypto_wallet_ton', DEFAULT_TON) || DEFAULT_TON).trim()
      };
      return json({
        ok: true,
        rateCoinsPerUsd: 100,
        minDepositUsd: 1,
        minWithdrawCoins: 500,
        currencies: [
          { id: 'usdt_bep20', symbol: 'USDT', network: 'BNB Chain (BEP-20)', address: wallets.usdt_bep20 },
          { id: 'bnb_bep20', symbol: 'BNB', network: 'BNB Chain (BEP-20)', address: wallets.bnb_bep20 },
          { id: 'usdt_trc20', symbol: 'USDT', network: 'TRON (TRC-20)', address: wallets.usdt_trc20 },
          { id: 'ton', symbol: 'TON', network: 'TON Network', address: wallets.ton }
        ]
      });
    }
    if (path === '/api/crypto/requests' && method === 'GET') {
      const u = await getSessionUser(req, env);
      if (!u) return json({ ok: true, requests: [] });
      const { results } = await env.DB.prepare(
        `SELECT id, kind, currency, network, coins, usd_amount, wallet_address, tx_hash, status, admin_note, created_at
         FROM crypto_requests WHERE user_id = ? ORDER BY created_at DESC LIMIT 20`
      ).bind(u.id).all().catch(() => ({ results: [] }));
      return json({ ok: true, requests: results || [] });
    }
    if (path === '/api/crypto/deposit' && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً لإرسال طلب الإيداع', 401);
      const b = await readJson(req);
      const currency = String(b?.currency || 'USDT').toUpperCase().slice(0, 16);
      const network = String(b?.network || 'BNB Chain (BEP-20)').slice(0, 40);
      const coins = Math.floor(Number(b?.coins || 0));
      const txHash = String(b?.txHash || '').trim().slice(0, 140);
      if (coins < 100 || coins > 100000) return err('invalid_amount', 'الحد الأدنى للإيداع هو 100 كوينز (1$)', 400);
      if (txHash.length < 8) return err('invalid_tx', 'أدخل رمز العملية (TxHash / TxID) للتحقق من التحويل', 400);

      // Prevent duplicate TxHash reuse
      const dup = await env.DB.prepare('SELECT id, status FROM crypto_requests WHERE LOWER(tx_hash) = LOWER(?) LIMIT 1').bind(txHash).first().catch(() => null);
      if (dup) return err('duplicate_tx', 'تم استخدام رمز العملية (TxHash) هذا مسبقاً', 409);

      // On-chain automatic verification (BEP-20 via BSC RPC, TRC-20 via TronGrid)
      let autoVerified = false;
      let verifyNote = '';
      try {
        const netUp = network.toUpperCase();
        if (netUp.includes('BEP-20') && /^0x[a-fA-F0-9]{64}$/.test(txHash)) {
          const targetKey = currency === 'BNB' ? 'crypto_wallet_bnb_bep20' : 'crypto_wallet_usdt_bep20';
          const DEFAULT_BEP20 = '0x4396099dE67341b80A6577490D1a422971812b56';
          const targetAddr = String(await getSetting(env, targetKey, DEFAULT_BEP20) || DEFAULT_BEP20).trim().toLowerCase();
          if (targetAddr) {
            const bscRpcs = [
              'https://bsc-dataseed.binance.org/',
              'https://bsc-rpc.publicnode.com',
              'https://1rpc.io/bnb'
            ];
            const rpc = async (m, params) => {
              for (const endpoint of bscRpcs) {
                try {
                  const r = await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'content-type': 'application/json' },
                    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: m, params })
                  });
                  if (!r.ok) continue;
                  const d = await r.json().catch(() => null);
                  if (d && d.result) return d.result;
                } catch {}
              }
              return null;
            };
            const [rcpt, tx] = await Promise.all([rpc('eth_getTransactionReceipt', [txHash]), rpc('eth_getTransactionByHash', [txHash])]);
            if (!rcpt || !tx) {
              verifyNote = 'لم يتم العثور على العملية على BNB Smart Chain بعد';
            } else if (rcpt.status !== '0x1') {
              verifyNote = 'العملية غير مؤكدة أو فاشلة على الشبكة';
            } else {
              const directMatch = String(tx.to || '').toLowerCase() === targetAddr;
              const topicAddr = '0x000000000000000000000000' + targetAddr.replace(/^0x/, '');
              const transferLogMatch = Array.isArray(rcpt.logs) && rcpt.logs.some((lg) =>
                Array.isArray(lg.topics) && lg.topics.length >= 3 &&
                String(lg.topics[0] || '').toLowerCase() === '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef' &&
                String(lg.topics[2] || '').toLowerCase() === topicAddr
              );
              if (directMatch || transferLogMatch) {
                autoVerified = true;
                verifyNote = 'تحقق تلقائي عبر BNB Chain (BEP-20)';
              } else {
                verifyNote = 'عنوان المستلم في العملية لا يطابق محفظة المنصة';
              }
            }
          }
        } else if (netUp.includes('TRC-20') && /^[a-fA-F0-9]{64}$/.test(txHash)) {
          const tr = await fetch('https://api.trongrid.io/v1/transactions/' + encodeURIComponent(txHash));
          const td = await tr.json().catch(() => null);
          const txObj = td && Array.isArray(td.data) ? td.data[0] : null;
          if (txObj && Array.isArray(txObj.ret) && txObj.ret[0] && txObj.ret[0].contractRet === 'SUCCESS') {
            autoVerified = true;
            verifyNote = 'تحقق تلقائي عبر TRON (TRC-20)';
          } else {
            verifyNote = 'لم يتم تأكيد العملية على TRON بعد';
          }
        } else if (netUp.includes('BEP-20')) {
          verifyNote = 'صيغة TxHash غير صحيحة لشبكة BEP-20 (يجب أن تبدأ بـ 0x وطولها 66 حرفاً)';
        }
      } catch (errV) {
        verifyNote = 'تعذّر الاتصال بشبكة التحقق مؤقتاً';
      }

      const usdAmount = Math.round((coins / 100) * 100) / 100;
      const ts = nowSec();
      const id = uid();
      const status = autoVerified ? 'approved' : 'pending';
      const stmts = [
        env.DB.prepare(
          `INSERT INTO crypto_requests (id, user_id, kind, currency, network, coins, usd_amount, wallet_address, tx_hash, status, admin_note, created_at, updated_at)
           VALUES (?, ?, 'deposit', ?, ?, ?, ?, '', ?, ?, ?, ?, ?)`
        ).bind(id, u.id, currency, network, coins, usdAmount, txHash, status, verifyNote, ts, ts)
      ];
      let newBalance = null;
      if (autoVerified) {
        stmts.push(env.DB.prepare(`INSERT INTO coin_wallets (user_id, coins_balance, total_earned, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET coins_balance = coins_balance + excluded.coins_balance, total_earned = total_earned + excluded.total_earned, updated_at = excluded.updated_at`).bind(u.id, coins, coins, ts));
        stmts.push(env.DB.prepare(`INSERT INTO coin_transactions (id, user_id, delta, kind, ref_id, note, created_at) VALUES (?, ?, ?, 'crypto_deposit', ?, ?, ?)`).bind(uid(), u.id, coins, id, verifyNote || `إيداع تلقائي ${currency}`, ts));
      }
      await env.DB.batch(stmts);
      if (autoVerified) {
        const w = await env.DB.prepare('SELECT coins_balance FROM coin_wallets WHERE user_id = ?').bind(u.id).first().catch(() => null);
        newBalance = Number(w?.coins_balance || 0);
        await notifyUser(env, u.id, 'crypto', 'تم تأكيد إيداعك تلقائياً!', `تمت إضافة ${coins} كوينز إلى رصيدك (${currency})`, '/shop');
      }
      return json({ ok: true, id, status, autoVerified, verifyNote, coins, usdAmount, balance: newBalance, coins_balance: newBalance });
    }
    if (path === '/api/crypto/withdraw' && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً لطلب السحب', 401);
      const b = await readJson(req);
      const currency = String(b?.currency || 'USDT').toUpperCase().slice(0, 16);
      const network = String(b?.network || 'BNB Chain (BEP-20)').slice(0, 40);
      const coins = Math.floor(Number(b?.coins || 0));
      const walletAddress = String(b?.walletAddress || '').trim().slice(0, 140);
      if (coins < 500) return err('min_withdraw', 'الحد الأدنى للسحب هو 500 كوينز (5$)', 400);
      if (walletAddress.length < 16) return err('invalid_wallet', 'أدخل عنوان محفظة صحيحاً', 400);
      const w = await env.DB.prepare('SELECT coins_balance FROM coin_wallets WHERE user_id = ?').bind(u.id).first().catch(() => null);
      const bal = Number(w?.coins_balance || 0);
      if (bal < coins) return err('insufficient_coins', `رصيدك غير كافٍ (${bal} كوينز)`, 400);
      const usdAmount = Math.round((coins / 100) * 100) / 100;
      const ts = nowSec();
      const id = uid();
      await env.DB.batch([
        env.DB.prepare('UPDATE coin_wallets SET coins_balance = coins_balance - ?, updated_at = ? WHERE user_id = ?').bind(coins, ts, u.id),
        env.DB.prepare(`INSERT INTO coin_transactions (id, user_id, delta, kind, ref_id, note, created_at) VALUES (?, ?, ?, 'crypto_withdraw', ?, ?, ?)`).bind(uid(), u.id, -coins, id, `طلب سحب ${currency} (${network})`, ts),
        env.DB.prepare(
          `INSERT INTO crypto_requests (id, user_id, kind, currency, network, coins, usd_amount, wallet_address, tx_hash, status, admin_note, created_at, updated_at)
           VALUES (?, ?, 'withdraw', ?, ?, ?, ?, ?, '', 'pending', '', ?, ?)`
        ).bind(id, u.id, currency, network, coins, usdAmount, walletAddress, ts, ts)
      ]);
      return json({ ok: true, id, status: 'pending', balance: bal - coins, coins_balance: bal - coins, usdAmount });
    }

    // TELEGRAM OPENID CONNECT (OIDC) LOGIN
    if (path === '/api/auth/telegram/start' && method === 'GET') {
      const clientId = String(await getSetting(env, 'telegram_oidc_client_id', '9255490152')).trim();
      const redirectUri = `${portalOrigin}/api/auth/telegram/callback`;
      const state = uid().slice(0, 16);
      const authUrl = `https://oauth.telegram.org/auth?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent('openid profile')}&state=${encodeURIComponent(state)}`;
      return Response.redirect(authUrl, 302);
    }
    if (path === '/api/auth/telegram/callback' && method === 'GET') {
      const code = url.searchParams.get('code') || '';
      if (!code) return Response.redirect(`${portalOrigin}/account?tg_err=no_code`, 302);
      const clientId = String(await getSetting(env, 'telegram_oidc_client_id', '9255490152')).trim();
      const clientSecret = String(await getSetting(env, 'telegram_oidc_secret', '') || env.TELEGRAM_OIDC_SECRET || '').trim();
      if (!clientSecret) return Response.redirect(`${portalOrigin}/account?tg_err=not_configured`, 302);
      const redirectUri = `${portalOrigin}/api/auth/telegram/callback`;
      try {
        const tokenRes = await fetch('https://oauth.telegram.org/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            grant_type: 'authorization_code',
            code,
            redirect_uri: redirectUri,
            client_id: clientId,
            client_secret: clientSecret
          })
        });
        const tok = await tokenRes.json().catch(() => null);
        if (!tokenRes.ok || !tok?.id_token) {
          return Response.redirect(`${portalOrigin}/account?tg_err=token_failed`, 302);
        }
        const payloadB64 = String(tok.id_token).split('.')[1] || '';
        const jsonStr = atob(payloadB64.replace(/-/g, '+').replace(/_/g, '/'));
        const claims = JSON.parse(jsonStr);
        const tgId = String(claims?.sub || claims?.id || '').trim();
        if (!tgId) return Response.redirect(`${portalOrigin}/account?tg_err=no_sub`, 302);
        const tgUser = String(claims?.preferred_username || '').slice(0, 60);
        const fullName = String(claims?.name || (tgUser ? `@${tgUser}` : `لاعب ${tgId.slice(-4)}`)).slice(0, 40);
        const ts = nowSec();
        const link = await env.DB.prepare('SELECT user_id FROM telegram_links WHERE chat_id = ?').bind(tgId).first().catch(() => null);
        let u = link ? await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(link.user_id).first().catch(() => null) : null;
        if (!u) {
          const email = `tg_${tgId}@elkafi.app`;
          u = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first().catch(() => null);
          if (!u) {
            const userId = uid();
            await env.DB.batch([
              env.DB.prepare('INSERT INTO users (id, email, display_name, role, xp, is_suspended, created_at) VALUES (?, ?, ?, ?, 0, 0, ?)').bind(userId, email, fullName, 'player', ts),
              env.DB.prepare('INSERT OR IGNORE INTO coin_wallets (user_id, coins_balance, total_earned, updated_at) VALUES (?, 10, 10, ?)').bind(userId, ts),
              env.DB.prepare('DELETE FROM telegram_links WHERE chat_id = ?').bind(tgId),
              env.DB.prepare('INSERT INTO telegram_links (user_id, chat_id, username, linked_at) VALUES (?, ?, ?, ?)').bind(userId, tgId, tgUser, ts)
            ]);
            u = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first();
          }
        }
        if (!u || u.is_suspended) return Response.redirect(`${portalOrigin}/account?tg_err=suspended`, 302);
        const { cookie } = await createSessionToken(u.id, req, env);
        return new Response(null, { status: 302, headers: { Location: `${portalOrigin}/account`, 'Set-Cookie': cookie } });
      } catch (e) {
        return Response.redirect(`${portalOrigin}/account?tg_err=callback_error`, 302);
      }
    }

    // TELEGRAM LOGIN WIDGET SIGN-IN
    if (path === '/api/auth/telegram' && method === 'POST') {
      const b = await readJson(req);
      const tgId = String(b?.id || '').trim();
      const hash = String(b?.hash || '').trim().toLowerCase();
      const authDate = Number(b?.auth_date || 0);
      if (!tgId || !hash || !authDate) return err('invalid_telegram', 'بيانات تيليجرام غير مكتملة', 400);
      if (Math.abs(nowSec() - authDate) > 86400) return err('expired_telegram', 'انتهت صلاحية تسجيل تيليجرام، أعد المحاولة', 401);
      const tgToken = String(await getSetting(env, 'telegram_login_bot_token', '') || await getSetting(env, 'telegram_bot_token', '') || env.TELEGRAM_BOT_TOKEN || '').trim();
      if (!tgToken) return err('telegram_not_configured', 'بوت تيليجرام غير مهيأ في لوحة الإدارة بعد', 503);

      const entries = Object.entries(b)
        .filter(([k, v]) => k !== 'hash' && v !== undefined && v !== null)
        .sort(([a], [b2]) => a.localeCompare(b2))
        .map(([k, v]) => `${k}=${v}`);
      const secretBuf = await crypto.subtle.digest('SHA-256', encoder.encode(tgToken));
      const key = await crypto.subtle.importKey('raw', secretBuf, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
      const sigBuf = await crypto.subtle.sign('HMAC', key, encoder.encode(entries.join('\n')));
      const expectedHex = [...new Uint8Array(sigBuf)].map((x) => x.toString(16).padStart(2, '0')).join('');
      if (expectedHex !== hash) return err('invalid_signature', 'توقيع تيليجرام غير صالح', 401);

      const tgUser = String(b?.username || '').slice(0, 60);
      const fullName = [b?.first_name, b?.last_name].filter(Boolean).join(' ').trim() || (tgUser ? `@${tgUser}` : `لاعب ${tgId.slice(-4)}`);
      const ts = nowSec();
      const link = await env.DB.prepare('SELECT user_id FROM telegram_links WHERE chat_id = ?').bind(tgId).first().catch(() => null);
      let u = link ? await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(link.user_id).first().catch(() => null) : null;
      if (!u) {
        const email = `tg_${tgId}@elkafi.app`;
        u = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first().catch(() => null);
        if (!u) {
          const userId = uid();
          await env.DB.batch([
            env.DB.prepare('INSERT INTO users (id, email, display_name, role, xp, is_suspended, created_at) VALUES (?, ?, ?, ?, 0, 0, ?)').bind(userId, email, fullName.slice(0, 40), 'player', ts),
            env.DB.prepare('INSERT OR IGNORE INTO coin_wallets (user_id, coins_balance, total_earned, updated_at) VALUES (?, 10, 10, ?)').bind(userId, ts),
            env.DB.prepare('DELETE FROM telegram_links WHERE chat_id = ?').bind(tgId),
            env.DB.prepare('INSERT INTO telegram_links (user_id, chat_id, username, linked_at) VALUES (?, ?, ?, ?)').bind(userId, tgId, tgUser, ts)
          ]);
          u = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first();
        }
      }
      if (!u || u.is_suspended) return err('suspended', 'الحساب غير متاح', 403);
      const { token, cookie } = await createSessionToken(u.id, req, env);
      return json({ user: formatUser(u, env), token }, 200, { 'Set-Cookie': cookie });
    }

    // GOOGLE SIGN-IN (Google Identity Services ID Token verification)
    if (path === '/api/auth/google' && method === 'POST') {
      const rl = await rateLimit(env, `gauth:${getClientIp(req)}`, 15, 300);
      if (!rl.ok) return err('rate_limited', 'محاولات كثيرة، انتظر قليلاً', 429);
      const clientId = String(await getSetting(env, 'google_client_id', '')).trim();
      if (!clientId) return err('google_not_configured', 'تسجيل الدخول بـ Google غير مفعّل بعد من لوحة التحكم', 503);
      const b = await readJson(req);
      const credential = String(b?.credential || '').trim();
      if (!credential || credential.length < 40) return err('invalid_input', 'رمز Google غير صالح', 400);

      let info;
      try {
        const res = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
        if (!res.ok) return err('invalid_token', 'تعذر التحقق من حساب Google', 401);
        info = await res.json();
      } catch {
        return err('google_error', 'تعذر الاتصال بخدمة Google حالياً', 502);
      }
      if (!info || info.aud !== clientId || (info.email_verified !== 'true' && info.email_verified !== true) || !info.email) {
        return err('invalid_token', 'رمز Google غير مطابق أو البريد غير مؤكد', 401);
      }
      const email = String(info.email).trim().toLowerCase();
      let u = await env.DB.prepare('SELECT id, email, display_name, role, xp, is_suspended FROM users WHERE email = ? LIMIT 1').bind(email).first();
      if (u && u.is_suspended) return err('suspended', 'هذا الحساب موقوف حالياً', 403);
      if (!u) {
        const allowReg = await getSetting(env, 'allow_public_registration', 'true');
        if (allowReg === 'false') return err('reg_closed', 'التسجيل مغلق مؤقتاً', 403);
        const userId = 'u_' + toHex(crypto.getRandomValues(new Uint8Array(8)));
        const displayName = String(info.name || info.given_name || email.split('@')[0]).trim().slice(0, 60) || 'لاعب';
        const ts = nowSec();
        await env.DB.prepare('INSERT INTO users (id, email, display_name, role, xp, is_suspended, created_at) VALUES (?, ?, ?, ?, 0, 0, ?)').bind(userId, email, displayName, 'player', ts).run();
        const refCode = String(b?.refCode || '').trim().toUpperCase();
        if (refCode && /^[A-Z0-9]{4,16}$/.test(refCode)) {
          try {
            const inv = await env.DB.prepare('SELECT user_id FROM user_referrals WHERE code = ? LIMIT 1').bind(refCode).first();
            if (inv?.user_id && inv.user_id !== userId) {
              await env.DB.prepare('INSERT OR IGNORE INTO referral_claims (invitee_id, inviter_id, code, ip_hash, status, created_at) VALUES (?, ?, ?, ?, \'pending\', ?)').bind(userId, inv.user_id, refCode, getClientIp(req), ts).run();
            }
          } catch {}
        }
        await notifyUser(env, userId, 'welcome', 'أهلاً بك في الكافي للألعاب! 🎉', 'تم إنشاء حسابك بنجاح عبر Google. ابدأ اللعب واجمع الكوينز!', '/home');
        u = { id: userId, email, display_name: displayName, role: 'player', xp: 0 };
      }
      const { token, cookie } = await createSessionToken(u.id, req, env);
      return json({ user: formatUser(u, env), token }, 200, { 'Set-Cookie': cookie });
    }

    // TELEGRAM MINI APP AUTH (Strict HMAC-SHA256 initData verification)
    if (path === '/api/auth/telegram-webapp' && method === 'POST') {
      const rl = await rateLimit(env, `tgwa:${getClientIp(req)}`, 20, 300);
      if (!rl.ok) return err('rate_limited', 'محاولات كثيرة، انتظر قليلاً', 429);
      const botToken = String(await getSetting(env, 'telegram_bot_token', '')).trim();
      if (!isValidTgToken(botToken)) return err('tg_not_configured', 'بوت تلجرام غير مهيأ بعد', 503);
      const b = await readJson(req);
      const initData = String(b?.initData || '').trim();
      if (!initData) return err('invalid_input', 'بيانات تلجرام مفقودة', 400);

      const params = new URLSearchParams(initData);
      const hash = params.get('hash');
      if (!hash || !/^[a-f0-9]{64}$/i.test(hash)) return err('invalid_hash', 'توقيع تلجرام غير صالح', 403);
      params.delete('hash');
      const authDate = Number(params.get('auth_date') || 0);
      const ts = nowSec();
      if (!authDate || Math.abs(ts - authDate) > 86400) return err('expired', 'انتهت صلاحية جلسة تلجرام، أعد فتح التطبيق', 403);

      const dataCheckString = Array.from(params.entries())
        .sort(([a], [c]) => a.localeCompare(c))
        .map(([k, v]) => `${k}=${v}`)
        .join('\n');

      const enc = new TextEncoder();
      const webAppKey = await crypto.subtle.importKey('raw', enc.encode('WebAppData'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
      const secretBuf = await crypto.subtle.sign('HMAC', webAppKey, enc.encode(botToken));
      const hmacKey = await crypto.subtle.importKey('raw', secretBuf, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
      const sigBuf = await crypto.subtle.sign('HMAC', hmacKey, enc.encode(dataCheckString));
      const expectedHex = toHex(new Uint8Array(sigBuf));
      if (!constantTimeEqual(expectedHex, hash.toLowerCase())) {
        return err('invalid_signature', 'فشل التحقق من توقيع تلجرام', 403);
      }

      let tgUser = null;
      try { tgUser = JSON.parse(params.get('user') || 'null'); } catch {}
      if (!tgUser || !tgUser.id) return err('invalid_user', 'بيانات مستخدم تلجرام غير مكتملة', 400);

      const tgChatId = String(tgUser.id);
      let u = null;
      const link = await env.DB.prepare('SELECT user_id FROM telegram_links WHERE tg_chat_id = ? LIMIT 1').bind(tgChatId).first().catch(() => null);
      if (link?.user_id) {
        u = await env.DB.prepare('SELECT id, email, display_name, role, xp, is_suspended FROM users WHERE id = ? LIMIT 1').bind(link.user_id).first();
      }
      if (u && u.is_suspended) return err('suspended', 'هذا الحساب موقوف حالياً', 403);
      if (!u) {
        const email = `tg_${tgChatId}@telegram.elkafi.app`;
        u = await env.DB.prepare('SELECT id, email, display_name, role, xp, is_suspended FROM users WHERE email = ? LIMIT 1').bind(email).first();
        if (!u) {
          const userId = 'u_' + toHex(crypto.getRandomValues(new Uint8Array(8)));
          const fullName = [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ').trim();
          const displayName = (fullName || tgUser.username || `لاعب ${tgChatId.slice(-4)}`).slice(0, 60);
          await env.DB.prepare('INSERT INTO users (id, email, display_name, role, xp, is_suspended, created_at) VALUES (?, ?, ?, ?, 0, 0, ?)').bind(userId, email, displayName, 'player', ts).run();
          await env.DB.prepare('INSERT OR REPLACE INTO telegram_links (user_id, tg_chat_id, tg_username, linked_at) VALUES (?, ?, ?, ?)').bind(userId, tgChatId, String(tgUser.username || ''), ts).run().catch(() => {});
          u = { id: userId, email, display_name: displayName, role: 'player', xp: 0 };
        }
      }
      const { token, cookie } = await createSessionToken(u.id, req, env);
      return json({ user: formatUser(u, env), token }, 200, { 'Set-Cookie': cookie });
    }

    if (path === '/api/auth/logout' && method === 'POST') {
      const authHdr = req.headers.get('Authorization') || '';
      const raw = (authHdr.startsWith('Bearer ') ? authHdr.slice(7).trim() : '') || parseCookies(req)[SESSION_COOKIE];
      if (raw) await env.DB.prepare('DELETE FROM auth_sessions WHERE token_hash = ?').bind(await sha256Hex(raw + (env.SESSION_PEPPER || ''))).run();
      return json({ ok: true }, 200, { 'Set-Cookie': `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0` });
    }

    if (path === '/api/auth/me' && method === 'GET') {
      const u = await getSessionUser(req, env);
      if (!u) return json({ user: null });
      const unread = await env.DB.prepare('SELECT COUNT(*) AS c FROM user_notifications WHERE user_id = ? AND is_read = 0').bind(u.id).first().catch(() => ({ c: 0 }));
      return json({ user: { ...formatUser(u, env), unreadNotifications: unread?.c || 0 } });
    }

    // ACCOUNT, PROFILE, PASSWORD, ACHIEVEMENTS, SAVES, NOTIFICATIONS, DEV REQUEST
    if (path === '/api/account/profile' && method === 'PUT') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      const b = await readJson(req);
      const name = String(b?.displayName || '').trim().slice(0, 60);
      if (name.length < 2) return err('invalid_input', 'الاسم يجب أن يكون حرفين على الأقل', 400);
      await env.DB.prepare('UPDATE users SET display_name = ? WHERE id = ?').bind(name, u.id).run();
      return json({ ok: true, displayName: name, display_name: name });
    }

    // ACCOUNT DELETION (5-second temporary signed/hashed token via email)
    if (path === '/api/account/delete-request' && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      const rl = await rateLimit(env, `delreq:${u.id}`, 5, 60);
      if (!rl.ok) return err('rate_limited', 'حاول مجدداً بعد دقيقة', 429);
      const ts = nowSec();
      const expiresAt = ts + 300; // 5-minute expiry
      const rawToken = toHex(crypto.getRandomValues(new Uint8Array(24)));
      const tokenHash = await sha256Hex(rawToken + (env.SESSION_PEPPER || ''));
      await env.DB.prepare(
        `CREATE TABLE IF NOT EXISTS account_deletion_tokens (
          token_hash TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          expires_at INTEGER NOT NULL,
          used_at INTEGER,
          created_at INTEGER NOT NULL
        )`
      ).run();
      await env.DB.prepare('DELETE FROM account_deletion_tokens WHERE user_id = ?').bind(u.id).run();
      await env.DB.prepare(
        'INSERT INTO account_deletion_tokens (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)'
      ).bind(tokenHash, u.id, expiresAt, ts).run();

      const confirmUrl = `${portalOrigin}/api/account/delete-confirm?token=${encodeURIComponent(rawToken)}`;
      let emailed = false;
      let resendError = '';
      const resendKey = env.RESEND_API_KEY || await getSetting(env, 'resend_api_key', '');
      const fromEmail = env.FROM_EMAIL || await getSetting(env, 'from_email', 'noreply@elkafi.app');
      if (resendKey && u.email && !String(u.email).endsWith('@telegram.elkafi.app')) {
        try {
          const mailRes = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              from: fromEmail,
              to: [u.email],
              subject: 'تأكيد حذف حسابك — الكافي للألعاب',
              html: `<div dir="rtl" style="font-family:Cairo,Arial,sans-serif;line-height:1.7;"><h2>تأكيد حذف الحساب</h2><p>تم طلب حذف حسابك في <strong>الكافي للألعاب</strong>.</p><p>هذا الرابط مشفّر ومؤقت وصالح لمدة <strong>5 دقائق</strong> فقط:</p><p><a href="${escHtml(confirmUrl)}" style="display:inline-block;padding:10px 18px;background:#e11d48;color:#fff;border-radius:10px;text-decoration:none;font-weight:bold;">تأكيد حذف الحساب نهائياً</a></p><p>إذا لم تطلب ذلك، تجاهل هذه الرسالة.</p></div>`
            })
          });
          if (mailRes.ok) {
            emailed = true;
          } else {
            const errBody = await mailRes.json().catch(() => ({}));
            resendError = errBody?.message || `HTTP ${mailRes.status}`;
          }
        } catch (e) {
          resendError = String(e?.message || 'network_error');
        }
      }
      return json({
        ok: true,
        emailed,
        expiresInSec: 300,
        message: emailed
          ? 'تم إرسال رابط حذف الحساب المؤقت (صالح 5 دقائق) إلى بريدك الإلكتروني.'
          : (!resendKey
            ? 'أضف Resend API Key في لوحة التحكم → الإعدادات.'
            : `تعذر إرسال الإيميل من Resend: ${resendError}`)
      });
    }

    if (path === '/api/account/delete-confirm' && (method === 'GET' || method === 'POST')) {
      const urlObj = new URL(req.url);
      let rawToken = urlObj.searchParams.get('token') || '';
      if (!rawToken && method === 'POST') {
        const b = await readJson(req);
        rawToken = String(b?.token || '');
      }
      if (!rawToken || rawToken.length < 24) {
        return method === 'GET'
          ? html('<!DOCTYPE html><html lang="ar" dir="rtl"><body style="font-family:Cairo,sans-serif;background:#070709;color:#fff;text-align:center;padding:48px;"><h2>رابط غير صالح</h2><a href="/account" style="color:#ff4d00;">العودة للحساب</a></body></html>', 400)
          : err('invalid_token', 'رابط الحذف غير صالح', 400);
      }
      const tokenHash = await sha256Hex(rawToken + (env.SESSION_PEPPER || ''));
      const ts = nowSec();
      const row = await env.DB.prepare(
        'SELECT token_hash, user_id, expires_at, used_at FROM account_deletion_tokens WHERE token_hash = ? LIMIT 1'
      ).bind(tokenHash).first().catch(() => null);
      if (!row || row.used_at || row.expires_at < ts) {
        return method === 'GET'
          ? html('<!DOCTYPE html><html lang="ar" dir="rtl"><body style="font-family:Cairo,sans-serif;background:#070709;color:#fff;text-align:center;padding:48px;"><h2>انتهت صلاحية رابط الحذف (5 ثوانٍ) أو تم استخدامه مسبقاً</h2><a href="/account" style="color:#ff4d00;">العودة للحساب</a></body></html>', 410)
          : err('expired', 'انتهت صلاحية رابط الحذف (5 ثوانٍ) أو تم استخدامه', 410);
      }
      await env.DB.batch([
        env.DB.prepare('UPDATE account_deletion_tokens SET used_at = ? WHERE token_hash = ?').bind(ts, tokenHash),
        env.DB.prepare('DELETE FROM auth_sessions WHERE user_id = ?').bind(row.user_id),
        env.DB.prepare('DELETE FROM auth_credentials WHERE user_id = ?').bind(row.user_id),
        env.DB.prepare('DELETE FROM telegram_links WHERE user_id = ?').bind(row.user_id),
        env.DB.prepare('DELETE FROM users WHERE id = ?').bind(row.user_id)
      ]);
      const clearCookie = `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
      if (method === 'GET') {
        return html('<!DOCTYPE html><html lang="ar" dir="rtl"><body style="font-family:Cairo,sans-serif;background:#070709;color:#fff;text-align:center;padding:48px;"><h2>✅ تم حذف حسابك بنجاح</h2><p>تمت إزالة بياناتك وجلساتك بالكامل.</p><a href="/home" style="color:#ff4d00;">العودة للرئيسية</a></body></html>', 200, { 'Set-Cookie': clearCookie });
      }
      return json({ ok: true, deleted: true }, 200, { 'Set-Cookie': clearCookie });
    }

    // EMAIL VERIFICATION (15-minute hashed token sent via Resend)
    if (path === '/api/account/verify-request' && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      if (!u.email || String(u.email).endsWith('@telegram.elkafi.app')) {
        return err('no_email', 'هذا الحساب لا يملك بريداً إلكترونياً للتحقق منه', 400);
      }
      const rl = await rateLimit(env, `verreq:${u.id}`, 5, 300);
      if (!rl.ok) return err('rate_limited', 'تم إرسال عدة روابط، انتظر قليلاً', 429);
      const ts = nowSec();
      const rawToken = toHex(crypto.getRandomValues(new Uint8Array(24)));
      const tokenHash = await sha256Hex(rawToken + (env.SESSION_PEPPER || ''));
      await env.DB.prepare(
        `CREATE TABLE IF NOT EXISTS email_verification_tokens (
          token_hash TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          email TEXT NOT NULL,
          expires_at INTEGER NOT NULL,
          used_at INTEGER,
          created_at INTEGER NOT NULL
        )`
      ).run();
      await env.DB.prepare('DELETE FROM email_verification_tokens WHERE user_id = ?').bind(u.id).run();
      await env.DB.prepare(
        'INSERT INTO email_verification_tokens (token_hash, user_id, email, expires_at, created_at) VALUES (?, ?, ?, ?, ?)'
      ).bind(tokenHash, u.id, u.email, ts + 900, ts).run();

      const verifyUrl = `${portalOrigin}/api/account/verify-confirm?token=${encodeURIComponent(rawToken)}`;
      const resendKey = env.RESEND_API_KEY || await getSetting(env, 'resend_api_key', '');
      const fromEmail = env.FROM_EMAIL || await getSetting(env, 'from_email', 'noreply@elkafi.app');
      let emailed = false;
      let resendError = '';
      if (resendKey) {
        try {
          const mailRes = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              from: fromEmail,
              to: [u.email],
              subject: 'تفعيل بريدك الإلكتروني — الكافي للألعاب',
              html: `<div dir="rtl" style="font-family:Cairo,Arial,sans-serif;background:#070709;color:#fafafa;padding:28px;border-radius:16px;line-height:1.75;"><h2 style="margin-top:0;color:#fff;">تفعيل حسابك في الكافي للألعاب 🎮</h2><p>مرحباً ${escHtml(u.display_name || 'لاعب')}،</p><p>اضغط الزر التالي لتأكيد بريدك الإلكتروني (صالح لمدة <strong>15 دقيقة</strong>):</p><p style="margin:20px 0;"><a href="${escHtml(verifyUrl)}" style="display:inline-block;padding:12px 24px;background:linear-gradient(135deg,#e11d48,#ff4d00);color:#fff;border-radius:12px;text-decoration:none;font-weight:bold;">تفعيل البريد الإلكتروني</a></p><p style="font-size:12px;color:#a1a1aa;">إذا لم تطلب ذلك، يمكنك تجاهل هذه الرسالة.</p></div>`
            })
          });
          if (mailRes.ok) {
            emailed = true;
          } else {
            const errBody = await mailRes.json().catch(() => ({}));
            resendError = errBody?.message || `HTTP ${mailRes.status}`;
          }
        } catch (e) {
          resendError = String(e?.message || 'network_error');
        }
      }
      return json({
        ok: true,
        emailed,
        message: emailed
          ? 'تم إرسال رابط التفعيل إلى بريدك الإلكتروني (صالح 15 دقيقة).'
          : (!resendKey
            ? 'أضف Resend API Key في لوحة التحكم → الإعدادات.'
            : `تعذر إرسال الإيميل من Resend: ${resendError}`)
      });
    }

    if (path === '/api/account/verify-confirm' && method === 'GET') {
      const urlObj = new URL(req.url);
      const rawToken = urlObj.searchParams.get('token') || '';
      if (!rawToken || rawToken.length < 24) {
        return html('<!DOCTYPE html><html lang="ar" dir="rtl"><body style="font-family:Cairo,sans-serif;background:#070709;color:#fff;text-align:center;padding:48px;"><h2>رابط التفعيل غير صالح</h2><a href="/account" style="color:#ff4d00;">العودة لحسابي</a></body></html>', 400);
      }
      const tokenHash = await sha256Hex(rawToken + (env.SESSION_PEPPER || ''));
      const ts = nowSec();
      const row = await env.DB.prepare(
        'SELECT token_hash, user_id, email, expires_at, used_at FROM email_verification_tokens WHERE token_hash = ? LIMIT 1'
      ).bind(tokenHash).first().catch(() => null);
      if (!row || row.used_at || row.expires_at < ts) {
        return html('<!DOCTYPE html><html lang="ar" dir="rtl"><body style="font-family:Cairo,sans-serif;background:#070709;color:#fff;text-align:center;padding:48px;"><h2>انتهت صلاحية رابط التفعيل أو تم استخدامه مسبقاً</h2><a href="/account" style="color:#ff4d00;">العودة لحسابي</a></body></html>', 410);
      }
      await env.DB.prepare(
        'CREATE TABLE IF NOT EXISTS email_verifications (user_id TEXT PRIMARY KEY, email TEXT NOT NULL, verified_at INTEGER NOT NULL)'
      ).run();
      await env.DB.batch([
        env.DB.prepare('UPDATE email_verification_tokens SET used_at = ? WHERE token_hash = ?').bind(ts, tokenHash),
        env.DB.prepare('INSERT OR REPLACE INTO email_verifications (user_id, email, verified_at) VALUES (?, ?, ?)').bind(row.user_id, row.email, ts)
      ]);
      return html('<!DOCTYPE html><html lang="ar" dir="rtl"><body style="font-family:Cairo,sans-serif;background:#070709;color:#fff;text-align:center;padding:48px;"><h2>✅ تم تفعيل بريدك الإلكتروني بنجاح</h2><p>شكراً لتوثيق حسابك في الكافي للألعاب.</p><a href="/account" style="display:inline-block;margin-top:16px;padding:10px 20px;background:linear-gradient(135deg,#e11d48,#ff4d00);color:#fff;border-radius:10px;text-decoration:none;font-weight:bold;">العودة لحسابي</a></body></html>', 200);
    }

    if (path === '/api/account/password' && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      const b = await readJson(req);
      if (!b?.currentPassword || !b?.newPassword || String(b.newPassword).length < 8) {
        return err('invalid_input', 'أدخل كلمة المرور الحالية وكلمة جديدة (8 أحرف على الأقل)', 400);
      }
      const cred = await env.DB.prepare('SELECT password_hash, salt, iterations FROM auth_credentials WHERE user_id = ?').bind(u.id).first();
      if (!cred || !constantTimeEqual(await hashPassword(String(b.currentPassword), cred.salt, cred.iterations), cred.password_hash)) {
        return err('wrong_password', 'كلمة المرور الحالية غير صحيحة', 401);
      }
      const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
      const nextHash = await hashPassword(String(b.newPassword), salt);
      await env.DB.batch([
        env.DB.prepare('UPDATE auth_credentials SET password_hash = ?, salt = ?, iterations = 100000, updated_at = ? WHERE user_id = ?').bind(nextHash, salt, nowSec(), u.id),
        env.DB.prepare('DELETE FROM auth_sessions WHERE user_id = ? AND token_hash != ?').bind(u.id, u.token_hash)
      ]);
      return json({ ok: true });
    }

    if (path === '/api/account/stats' && method === 'GET') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      const [streak, favs, ratings, sessions, unlockedRows, devReq, saves, daysRows] = await Promise.all([
        env.DB.prepare('SELECT current_streak, longest_streak, total_sessions, last_play_day FROM user_streaks WHERE user_id = ?').bind(u.id).first().catch(() => null),
        env.DB.prepare('SELECT COUNT(*) AS c FROM game_favorites WHERE user_id = ?').bind(u.id).first().catch(() => ({ c: 0 })),
        env.DB.prepare('SELECT COUNT(*) AS c FROM game_ratings WHERE user_id = ?').bind(u.id).first().catch(() => ({ c: 0 })),
        env.DB.prepare('SELECT COUNT(*) AS c FROM play_sessions WHERE user_id = ?').bind(u.id).first().catch(() => ({ c: 0 })),
        env.DB.prepare('SELECT code, unlocked_at FROM user_achievements WHERE user_id = ?').bind(u.id).all().catch(() => ({ results: [] })),
        env.DB.prepare('SELECT studio_name, status, admin_note, created_at, reviewed_at FROM developer_requests WHERE user_id = ? ORDER BY created_at DESC LIMIT 1').bind(u.id).first().catch(() => null),
        env.DB.prepare('SELECT COUNT(*) AS c FROM cloud_save_slots WHERE user_id = ?').bind(u.id).first().catch(() => ({ c: 0 })),
        env.DB.prepare('SELECT day, sessions FROM user_play_days WHERE user_id = ? ORDER BY day DESC LIMIT 14').bind(u.id).all().catch(() => ({ results: [] }))
      ]);
      const unlockedMap = new Map((unlockedRows.results || []).map((r) => [r.code, r.unlocked_at]));
      return json({
        streak: streak?.current_streak || 0,
        current_streak: streak?.current_streak || 0,
        longestStreak: streak?.longest_streak || 0,
        totalSessions: streak?.total_sessions || sessions?.c || 0,
        favoritesCount: favs?.c || 0,
        ratingsCount: ratings?.c || 0,
        cloudSavesCount: saves?.c || 0,
        activityDays: (daysRows.results || []).reverse(),
        developerRequest: devReq || null,
        achievements: ACHIEVEMENTS_CATALOG.map((a) => ({
          ...a,
          unlocked: unlockedMap.has(a.code),
          unlockedAt: unlockedMap.get(a.code) || null
        }))
      });
    }

    if (path === '/api/account/saves' && method === 'GET') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      const { results } = await env.DB.prepare(
        `SELECT s.game_id, s.slot, s.size_bytes, s.updated_at, g.title_ar
         FROM cloud_save_slots s LEFT JOIN games g ON g.id = s.game_id
         WHERE s.user_id = ? ORDER BY s.updated_at DESC LIMIT 50`
      ).bind(u.id).all().catch(() => ({ results: [] }));
      return json({ saves: results || [] });
    }

    if (path === '/api/account/developer-request' && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      const b = await readJson(req);
      if (!b?.studioName || !b?.reason) return err('invalid_input', 'أدخل اسم الاستوديو وسبب الطلب', 400);
      const pending = await env.DB.prepare(`SELECT id FROM developer_requests WHERE user_id = ? AND status = 'pending'`).bind(u.id).first().catch(() => null);
      if (pending) return err('already_pending', 'لديك طلب قيد المراجعة بالفعل', 409);
      await env.DB.prepare(
        `INSERT INTO developer_requests (id, user_id, studio_name, portfolio_url, reason, status, created_at) VALUES (?, ?, ?, ?, ?, 'pending', ?)`
      ).bind(uid(), u.id, String(b.studioName).slice(0, 80), safeUrl(b.portfolioUrl), String(b.reason).slice(0, 500), nowSec()).run();
      await sendAdminWebhook(env, 'طلب مطور جديد', `الاستوديو: ${String(b.studioName).slice(0, 80)}\nالمستخدم: ${u.display_name || u.email}`);
      return json({ ok: true });
    }

    // V7: Daily Check-In Escalating Bonus (+10 to +50 XP)
    if (path === '/api/account/checkin' && method === 'GET') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      const today = todayStr();
      const todayRow = await env.DB.prepare('SELECT streak_day, xp_awarded FROM daily_checkins WHERE user_id = ? AND day = ?').bind(u.id, today).first().catch(() => null);
      const lastRow = await env.DB.prepare('SELECT day, streak_day FROM daily_checkins WHERE user_id = ? ORDER BY day DESC LIMIT 1').bind(u.id).first().catch(() => null);
      const yday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      const nextDay = todayRow ? todayRow.streak_day : (lastRow && lastRow.day === yday ? (lastRow.streak_day % 7) + 1 : 1);
      const rewards = [10, 15, 20, 25, 30, 40, 50];
      return json({ claimedToday: Boolean(todayRow), streakDay: nextDay, nextXp: rewards[nextDay - 1] || 10 });
    }
    if (path === '/api/account/checkin' && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      const today = todayStr();
      const ex = await env.DB.prepare('SELECT 1 FROM daily_checkins WHERE user_id = ? AND day = ?').bind(u.id, today).first().catch(() => null);
      if (ex) return err('already_claimed', 'تم استلام مكافأة اليوم بالفعل', 409);
      const lastRow = await env.DB.prepare('SELECT day, streak_day FROM daily_checkins WHERE user_id = ? ORDER BY day DESC LIMIT 1').bind(u.id).first().catch(() => null);
      const yday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      const streakDay = lastRow && lastRow.day === yday ? (Number(lastRow.streak_day) % 7) + 1 : 1;
      const rewards = [10, 15, 20, 25, 30, 40, 50];
      const xp = rewards[streakDay - 1] || 10;
      await env.DB.batch([
        env.DB.prepare('INSERT INTO daily_checkins (user_id, day, streak_day, xp_awarded, created_at) VALUES (?, ?, ?, ?, ?)').bind(u.id, today, streakDay, xp, nowSec()),
        env.DB.prepare('UPDATE users SET xp = xp + ? WHERE id = ?').bind(xp, u.id)
      ]);
      await evaluateUserAchievements(env, u.id);
      return json({ ok: true, streakDay, xpAwarded: xp });
    }

    // V7: Active Sessions Manager & GDPR Data Export
    if (path === '/api/account/sessions' && method === 'GET') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      const { results } = await env.DB.prepare(
        `SELECT token_hash, user_agent, ip_hint, created_at, expires_at FROM auth_sessions WHERE user_id = ? AND expires_at > ? ORDER BY created_at DESC LIMIT 20`
      ).bind(u.id, nowSec()).all().catch(() => ({ results: [] }));
      return json({
        sessions: (results || []).map((s) => ({
          device: (s.user_agent || 'متصفح').slice(0, 90),
          ip: s.ip_hint || '',
          createdAt: s.created_at,
          isCurrent: s.token_hash === u.token_hash
        }))
      });
    }
    if (path === '/api/account/sessions/revoke-others' && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      await env.DB.prepare('DELETE FROM auth_sessions WHERE user_id = ? AND token_hash != ?').bind(u.id, u.token_hash).run();
      return json({ ok: true });
    }
    if (path === '/api/account/export' && method === 'GET') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      const [scores, favs, ratings, achs, saves] = await Promise.all([
        env.DB.prepare('SELECT game_id, score, updated_at FROM game_best_scores WHERE user_id = ?').bind(u.id).all().catch(() => ({ results: [] })),
        env.DB.prepare('SELECT game_id, created_at FROM game_favorites WHERE user_id = ?').bind(u.id).all().catch(() => ({ results: [] })),
        env.DB.prepare('SELECT game_id, stars, comment, created_at FROM game_ratings WHERE user_id = ?').bind(u.id).all().catch(() => ({ results: [] })),
        env.DB.prepare('SELECT code, unlocked_at FROM user_achievements WHERE user_id = ?').bind(u.id).all().catch(() => ({ results: [] })),
        env.DB.prepare('SELECT game_id, slot, size_bytes, updated_at FROM cloud_save_slots WHERE user_id = ?').bind(u.id).all().catch(() => ({ results: [] }))
      ]);
      return new Response(JSON.stringify({
        exportedAt: new Date().toISOString(),
        profile: { id: u.id, displayName: u.display_name, email: u.email, role: u.role, xp: u.xp },
        bestScores: scores.results || [],
        favorites: favs.results || [],
        ratings: ratings.results || [],
        achievements: achs.results || [],
        cloudSaves: saves.results || []
      }, null, 2), {
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Disposition': 'attachment; filename="my-elkafi-data.json"',
          'Cache-Control': 'no-store'
        }
      });
    }

    // V8: Personal Telegram Account Linking
    if (path === '/api/account/telegram-link' && method === 'GET') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      const [row, botUsername, token] = await Promise.all([
        env.DB.prepare('SELECT username, linked_at FROM telegram_links WHERE user_id = ?').bind(u.id).first().catch(() => null),
        getSetting(env, 'telegram_bot_username', ''),
        getSetting(env, 'telegram_bot_token', '')
      ]);
      return json({
        configured: isValidTgToken(token),
        linked: Boolean(row),
        username: row?.username || '',
        linkedAt: row?.linked_at || null,
        botUsername: botUsername || ''
      });
    }
    if (path === '/api/account/telegram-link' && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      const rl = await rateLimit(env, `tglink:${u.id}`, 10, 600);
      if (!rl.ok) return err('rate_limited', 'حاول مجدداً بعد قليل', 429);
      const token = await getSetting(env, 'telegram_bot_token', '');
      if (!isValidTgToken(token)) return err('not_configured', 'بوت تلجرام غير مُفعّل حالياً من الإدارة', 400);
      let botUsername = await getSetting(env, 'telegram_bot_username', '');
      if (!botUsername) {
        const me = await tgApi(token, 'getMe', {});
        if (me?.ok && me.result?.username) {
          botUsername = me.result.username;
          await env.DB.prepare('INSERT OR REPLACE INTO platform_settings (key, value, updated_at) VALUES (?, ?, ?)').bind('telegram_bot_username', botUsername, nowSec()).run().catch(() => {});
        }
      }
      const arr = new Uint32Array(1);
      crypto.getRandomValues(arr);
      const code = String(100000 + (arr[0] % 900000));
      const ts = nowSec();
      await env.DB.batch([
        env.DB.prepare('DELETE FROM telegram_link_codes WHERE user_id = ? OR expires_at < ?').bind(u.id, ts),
        env.DB.prepare('INSERT OR REPLACE INTO telegram_link_codes (code, user_id, expires_at) VALUES (?, ?, ?)').bind(code, u.id, ts + 600)
      ]);
      return json({ ok: true, code, expiresInSec: 600, botUsername: botUsername || '' });
    }
    if (path === '/api/account/telegram-link' && method === 'DELETE') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      await env.DB.prepare('DELETE FROM telegram_links WHERE user_id = ?').bind(u.id).run().catch(() => {});
      return json({ ok: true });
    }

    // V12: DAILY LUCKY SPIN (once per UTC day, server-authoritative RNG)
    // PLAYER PROMO CODE REDEMPTION
    if (path === '/api/promos/redeem' && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      const rl = await rateLimit(env, `promo:${u.id}`, 10, 300);
      if (!rl.ok) return err('rate_limited', 'محاولات كثيرة، انتظر قليلاً', 429);
      const b = await readJson(req);
      const code = String(b?.code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      if (code.length < 3 || code.length > 32) return err('invalid_code', 'أدخل كود ترويجي صحيح', 400);
      const ts = nowSec();
      const promo = await env.DB.prepare(
        'SELECT * FROM promo_codes WHERE UPPER(code) = ? LIMIT 1'
      ).bind(code).first().catch(() => null);
      if (!promo || !promo.is_active) return err('not_found', 'هذا الكود غير موجود أو غير مفعّل', 404);
      if (promo.expires_at && promo.expires_at < ts) return err('expired', 'انتهت صلاحية هذا الكود', 410);
      if (promo.used_count >= promo.max_uses) return err('exhausted', 'تم استهلاك هذا الكود بالكامل', 410);

      const used = await env.DB.prepare(
        'SELECT 1 FROM promo_redemptions WHERE promo_id = ? AND user_id = ? LIMIT 1'
      ).bind(promo.id, u.id).first().catch(() => null);
      if (used) return err('already_used', 'لقد استخدمت هذا الكود من قبل', 409);

      const rewardVal = Math.max(1, Number(promo.reward_value || 0));
      const rewardType = promo.reward_type === 'xp' ? 'xp' : 'coins';
      const stmts = [
        env.DB.prepare('UPDATE promo_codes SET used_count = used_count + 1 WHERE id = ? AND used_count < max_uses').bind(promo.id),
        env.DB.prepare('INSERT INTO promo_redemptions (id, promo_id, user_id, created_at) VALUES (?, ?, ?, ?)').bind(uid(), promo.id, u.id, ts)
      ];
      if (rewardType === 'xp') {
        stmts.push(env.DB.prepare('UPDATE users SET xp = COALESCE(xp, 0) + ? WHERE id = ?').bind(rewardVal, u.id));
      } else {
        stmts.push(
          env.DB.prepare(
            `INSERT INTO coin_wallets (user_id, coins_balance, total_earned, updated_at) VALUES (?, ?, ?, ?)
             ON CONFLICT(user_id) DO UPDATE SET
               coins_balance = coins_balance + excluded.coins_balance,
               total_earned = total_earned + excluded.total_earned,
               updated_at = excluded.updated_at`
          ).bind(u.id, rewardVal, rewardVal, ts),
          env.DB.prepare(
            `INSERT INTO coin_transactions (id, user_id, delta, kind, ref_id, note, created_at) VALUES (?, ?, ?, 'promo', ?, ?, ?)`
          ).bind(uid(), u.id, rewardVal, promo.id, `كود ترويجي: ${code}`, ts)
        );
      }
      try {
        await env.DB.batch(stmts);
      } catch (e) {
        return err('redeem_failed', 'تعذر تفعيل الكود: ' + String(e?.message || e).slice(0, 120), 400);
      }
      const label = rewardType === 'xp' ? `${rewardVal} XP` : `${rewardVal} كوينز`;
      await notifyUser(env, u.id, 'reward', `مبروك! حصلت على ${label} 🎁`, `تم تفعيل الكود الترويجي ${code} بنجاح.`, '/account').catch(() => {});
      return json({ ok: true, code, rewardType, rewardValue: rewardVal, message: `🎉 مبروك! تم إضافة ${label} إلى حسابك.` });
    }

    // REWARDED AD CLAIM (Telegram Mini App Monetag / Rewarded Ads)
    if (path === '/api/account/ad-reward' && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      const rl = await rateLimit(env, `adrew:${u.id}`, 10, 86400);
      if (!rl.ok) return err('daily_cap', 'وصلت للحد اليومي (10 إعلانات)، عد غداً!', 429);
      const ts = nowSec();
      const coins = 5;
      await env.DB.batch([
        env.DB.prepare(
          `INSERT INTO coin_wallets (user_id, coins_balance, total_earned, updated_at) VALUES (?, ?, ?, ?)
           ON CONFLICT(user_id) DO UPDATE SET
             coins_balance = coins_balance + excluded.coins_balance,
             total_earned = total_earned + excluded.total_earned,
             updated_at = excluded.updated_at`
        ).bind(u.id, coins, coins, ts),
        env.DB.prepare(
          `INSERT INTO coin_transactions (id, user_id, delta, kind, ref_id, note, created_at) VALUES (?, ?, ?, 'ad_reward', ?, 'مكافأة مشاهدة إعلان', ?)`
        ).bind(uid(), u.id, coins, 'monetag_11175039', ts)
      ]);
      return json({ ok: true, coinsAdded: coins, message: `🎉 تم إضافة +${coins} كوينز إلى محفظتك!` });
    }

    if (path === '/api/account/spin' && method === 'GET') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      const day = todayStr();
      const row = await env.DB.prepare('SELECT prize_type, prize_value, prize_label FROM daily_spins WHERE user_id = ? AND day = ?').bind(u.id, day).first().catch(() => null);
      return json({
        spunToday: Boolean(row),
        prize: row ? { type: row.prize_type, value: row.prize_value, label: row.prize_label } : null
      });
    }
    if (path === '/api/account/spin' && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      const day = todayStr();
      const ex = await env.DB.prepare('SELECT 1 FROM daily_spins WHERE user_id = ? AND day = ?').bind(u.id, day).first().catch(() => null);
      if (ex) return err('already_spun', 'استخدمت لفتك اليومية بالفعل — عد غداً!', 400);
      const pool = [
        { type: 'xp', value: 15, label: '+15 XP' },
        { type: 'xp', value: 25, label: '+25 XP' },
        { type: 'coins', value: 5, label: '+5 كوينز' },
        { type: 'coins', value: 10, label: '+10 كوينز' },
        { type: 'xp', value: 40, label: '+40 XP' },
        { type: 'coins', value: 15, label: '+15 كوينز' }
      ];
      const arr = new Uint32Array(1);
      crypto.getRandomValues(arr);
      const pick = pool[arr[0] % pool.length];
      await env.DB.prepare(
        `INSERT INTO daily_spins (user_id, day, prize_type, prize_value, prize_label, created_at) VALUES (?, ?, ?, ?, ?, ?)`
      ).bind(u.id, day, pick.type, pick.value, pick.label, nowSec()).run();
      if (pick.type === 'coins') {
        await creditCoins(env, u.id, pick.value, 'daily_spin', day, `عجلة الحظ اليومية: ${pick.label}`);
      } else {
        await env.DB.prepare('UPDATE users SET xp = xp + ? WHERE id = ?').bind(pick.value, u.id).run().catch(() => {});
      }
      return json({ ok: true, prize: pick, coinsBalance: await getWalletBalance(env, u.id) });
    }

    // V10: COINS WALLET, REFERRALS & REWARDS STORE
    if (path === '/api/account/wallet' && method === 'GET') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      const [wallet, refCode, txRows, refStats, redRows, cosRows, mruRate, invBonus, frBonus] = await Promise.all([
        env.DB.prepare('SELECT coins_balance, total_earned FROM coin_wallets WHERE user_id = ?').bind(u.id).first().catch(() => null),
        getOrCreateReferralCode(env, u.id),
        env.DB.prepare('SELECT id, delta, kind, note, created_at FROM coin_transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT 25').bind(u.id).all().catch(() => ({ results: [] })),
        env.DB.prepare(`SELECT COUNT(*) AS total, SUM(CASE WHEN verified = 1 THEN 1 ELSE 0 END) AS verified FROM referrals WHERE inviter_id = ?`).bind(u.id).first().catch(() => ({ total: 0, verified: 0 })),
        env.DB.prepare('SELECT id, item_title, coin_cost, delivery_method, destination, status, admin_note, created_at FROM reward_redemptions WHERE user_id = ? ORDER BY created_at DESC LIMIT 20').bind(u.id).all().catch(() => ({ results: [] })),
        env.DB.prepare('SELECT item_id, title_ar, equipped, unlocked_at FROM user_cosmetics WHERE user_id = ? ORDER BY unlocked_at DESC').bind(u.id).all().catch(() => ({ results: [] })),
        getSetting(env, 'mru_per_usd', '40'),
        getSetting(env, 'referral_bonus_coins', '40'),
        getSetting(env, 'referral_invitee_coins', '20')
      ]);
      return json({
        coinsBalance: Number(wallet?.coins_balance || 0),
        totalEarned: Number(wallet?.total_earned || 0),
        mruPerUsd: Number(mruRate || 40),
        referral: {
          code: refCode,
          url: `${portalOrigin}/home?ref=${refCode}`,
          totalInvited: Number(refStats?.total || 0),
          verifiedInvited: Number(refStats?.verified || 0),
          inviterBonusCoins: Number(invBonus || 40),
          inviteeBonusCoins: Number(frBonus || 20)
        },
        transactions: txRows.results || [],
        redemptions: redRows.results || [],
        cosmetics: cosRows.results || []
      });
    }

    if (path === '/api/rewards' && method === 'GET') {
      const u = await getSessionUser(req, env);
      const [{ results }, balance, mruRate] = await Promise.all([
        env.DB.prepare('SELECT id, title_ar, description_ar, kind, coin_cost, mru_value, stock FROM reward_items WHERE is_active = 1 ORDER BY coin_cost ASC').all().catch(() => ({ results: [] })),
        u ? getWalletBalance(env, u.id) : Promise.resolve(0),
        getSetting(env, 'mru_per_usd', '40')
      ]);
      return json({ items: results || [], coinsBalance: balance, mruPerUsd: Number(mruRate || 40) });
    }

    const redeemM = path.match(/^\/api\/rewards\/([^/]+)\/redeem$/);
    if (redeemM && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول لاستبدال الجوائز', 401);
      const rl = await rateLimit(env, `redeem:${u.id}`, 8, 300);
      if (!rl.ok) return err('rate_limited', 'طلبات كثيرة — انتظر قليلاً', 429);
      const item = await env.DB.prepare('SELECT * FROM reward_items WHERE id = ? AND is_active = 1').bind(redeemM[1]).first().catch(() => null);
      if (!item) return err('not_found', 'الجائزة غير متاحة حالياً', 404);
      const b = await readJson(req);
      const isDigital = item.kind === 'cosmetic';
      const destination = String(b?.destination || '').trim().slice(0, 120);
      const deliveryMethod = isDigital ? 'digital' : String(b?.deliveryMethod || (item.kind === 'mobile_credit' ? 'mauritel' : 'bankily')).slice(0, 30);
      if (!isDigital && destination.length < 6) {
        return err('invalid_destination', 'أدخل رقم الهاتف أو حساب بنكيلي/سداد/مصرفي لاستلام الجائزة', 400);
      }
      if (isDigital) {
        const owned = await env.DB.prepare('SELECT 1 FROM user_cosmetics WHERE user_id = ? AND item_id = ?').bind(u.id, item.id).first();
        if (owned) return err('already_owned', 'تملك هذا العنصر بالفعل!', 400);
      }
      if (Number(item.stock) === 0) return err('out_of_stock', 'نفدت الكمية حالياً — تابعنا للتجديد', 400);
      const cost = Math.max(1, Number(item.coin_cost || 1));
      const paid = await spendCoins(env, u.id, cost, 'redeem', item.id, `استبدال: ${item.title_ar}`);
      if (!paid) return err('insufficient_coins', `رصيدك من الكوينز لا يكفي (المطلوب ${cost} كوينز)`, 400);
      if (Number(item.stock) > 0) {
        const st = await env.DB.prepare('UPDATE reward_items SET stock = stock - 1 WHERE id = ? AND stock > 0').bind(item.id).run();
        if (!st?.meta || Number(st.meta.changes || 0) < 1) {
          await creditCoins(env, u.id, cost, 'refund', item.id, 'استرجاع لنفاد الكمية');
          return err('out_of_stock', 'نفدت الكمية للتو — تم إرجاع الكوينز لمحفظتك', 400);
        }
      }
      const ts = nowSec();
      const rid = 'rdm_' + uid().slice(0, 8);
      if (isDigital) {
        await env.DB.batch([
          env.DB.prepare('INSERT OR IGNORE INTO user_cosmetics (user_id, item_id, title_ar, equipped, unlocked_at) VALUES (?, ?, ?, 1, ?)').bind(u.id, item.id, item.title_ar, ts),
          env.DB.prepare(`INSERT INTO reward_redemptions (id, user_id, item_id, item_title, coin_cost, delivery_method, destination, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'digital', '', 'approved', ?, ?)`).bind(rid, u.id, item.id, item.title_ar, cost, ts, ts)
        ]);
        return json({ ok: true, status: 'approved', redemptionId: rid, coinsBalance: await getWalletBalance(env, u.id) });
      }
      await env.DB.prepare(`INSERT INTO reward_redemptions (id, user_id, item_id, item_title, coin_cost, delivery_method, destination, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`)
        .bind(rid, u.id, item.id, item.title_ar, cost, deliveryMethod, destination, ts, ts).run();
      await sendAdminWebhook(env, 'طلب استبدال جائزة جديد 🎁', `اللاعب: ${u.display_name}\nالجائزة: ${item.title_ar}\nالوسيلة: ${deliveryMethod} (${destination})`);
      return json({ ok: true, status: 'pending', redemptionId: rid, coinsBalance: await getWalletBalance(env, u.id) });
    }

    const tipM = path.match(/^\/api\/games\/([^/]+)\/tip$/);
    if (tipM && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول لدعم المطور', 401);
      const b = await readJson(req);
      const amount = Math.floor(Number(b?.coins || 0));
      if (!Number.isFinite(amount) || amount < 5 || amount > 5000) return err('invalid_amount', 'أدخل مبلغاً بين 5 و5000 كوينز', 400);
      const g = await env.DB.prepare('SELECT id, developer_id, title_ar FROM games WHERE id = ? AND status = \'live\'').bind(tipM[1]).first();
      if (!g) return err('not_found', 'اللعبة غير موجودة', 404);
      if (g.developer_id === u.id) return err('self_tip', 'لا يمكنك دعم لعبتك بنفسك', 400);
      const paid = await spendCoins(env, u.id, amount, 'tip_sent', g.id, `دعم مطور: ${g.title_ar}`);
      if (!paid) return err('insufficient_coins', 'رصيدك من الكوينز لا يكفي', 400);
      const feePct = Math.min(50, Math.max(0, Number(await getSetting(env, 'tip_platform_fee_pct', '10')))) / 100;
      const fee = Math.floor(amount * feePct);
      const devCoins = Math.max(1, amount - fee);
      await env.DB.prepare(`INSERT INTO game_tips (id, game_id, developer_id, user_id, coins_amount, dev_coins, fee_coins, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
        .bind(uid(), g.id, g.developer_id, u.id, amount, devCoins, fee, nowSec()).run();
      await creditCoins(env, g.developer_id, devCoins, 'tip_received', g.id, `دعم من ${u.display_name} في ${g.title_ar}`);
      await notifyUser(env, g.developer_id, 'tip', `💝 تلقيت دعماً +${devCoins} كوينز!`, `قام ${u.display_name} بدعم لعبتك «${g.title_ar}».`, '/dev');
      return json({ ok: true, devCoins, feeCoins: fee, coinsBalance: await getWalletBalance(env, u.id) });
    }

    // V10: LOCAL MAURITANIA SPONSOR & ADVERTISING PORTAL (Bankily / Sedad / Masrvi)
    if (path === '/api/sponsors/packages' && method === 'GET') {
      const [bankily, sedad, masrvi, mruRate] = await Promise.all([
        getSetting(env, 'pay_bankily_number', ''),
        getSetting(env, 'pay_sedad_number', ''),
        getSetting(env, 'pay_masrvi_number', ''),
        getSetting(env, 'mru_per_usd', '40')
      ]);
      return json({
        mruPerUsd: Number(mruRate || 40),
        paymentAccounts: { bankily, sedad, masrvi },
        packages: [
          { id: 'banner_home', title: 'إعلان بنر في الرئيسية (7 أيام)', priceMru: 500, desc: 'ظهور هادئ ومميز لمتجرك أو مشروعك أسفل قائمة الألعاب.' },
          { id: 'interstitial', title: 'إعلان بين الجولات (7 أيام)', priceMru: 900, desc: 'ظهور عالي الانتباه للاعبين النشطين على الويب والتطبيق.' },
          { id: 'tournament_sponsor', title: 'رعاية بطولة أسبوعية + إعلان تلجرام', priceMru: 2000, desc: 'اسمك ورابطك في البطولة + نشر رسمي على قناة تلجرام + جوائز للفائزين.' }
        ]
      });
    }
    if (path === '/api/sponsors/order' && method === 'POST') {
      const rl = await rateLimit(env, `sponsor:${getClientIp(req)}`, 6, 600);
      if (!rl.ok) return err('rate_limited', 'تم إرسال عدة طلبات — انتظر قليلاً', 429);
      const b = await readJson(req);
      const advertiserName = String(b?.advertiserName || '').trim().slice(0, 80);
      const contactPhone = String(b?.contactPhone || '').trim().slice(0, 40);
      const title = String(b?.title || '').trim().slice(0, 90);
      const txRef = String(b?.txRef || '').trim().slice(0, 80);
      const pkg = ['banner_home', 'interstitial', 'tournament_sponsor'].includes(b?.packageType) ? b.packageType : 'banner_home';
      const prices = { banner_home: 500, interstitial: 900, tournament_sponsor: 2000 };
      const payMethod = ['bankily', 'sedad', 'masrvi'].includes(b?.paymentMethod) ? b.paymentMethod : 'bankily';
      if (!advertiserName || !contactPhone || !title || !txRef) {
        return err('invalid_input', 'أكمل اسم المعلن، رقم الهاتف، عنوان الإعلان، ورقم عملية التحويل', 400);
      }
      const id = 'spn_' + uid().slice(0, 8);
      await env.DB.prepare(
        `INSERT INTO sponsor_orders (id, advertiser_name, contact_phone, package_type, title, description, target_url, image_url, amount_mru, payment_method, tx_ref, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`
      ).bind(
        id, advertiserName, contactPhone, pkg, title,
        String(b?.description || '').trim().slice(0, 260),
        safeUrl(b?.targetUrl || ''),
        safeUrl(b?.imageUrl || ''),
        prices[pkg], payMethod, txRef, nowSec()
      ).run();
      await sendAdminWebhook(env, '📢 طلب إعلان/رعاية جديد!', `المعلن: ${advertiserName} (${contactPhone})\nالباقة: ${pkg} — ${prices[pkg]} MRU\nالوسيلة: ${payMethod} | رقم العملية: ${txRef}`);
      return json({ ok: true, id, amountMru: prices[pkg] }, 201);
    }

    // V7: Social Follows & Friends Feed
    if (path === '/api/account/social' && method === 'GET') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      const [following, feed, counts] = await Promise.all([
        env.DB.prepare(
          `SELECT u.id, u.display_name, u.role, u.xp FROM user_follows f JOIN users u ON u.id = f.target_id WHERE f.follower_id = ? ORDER BY f.created_at DESC LIMIT 40`
        ).bind(u.id).all().catch(() => ({ results: [] })),
        env.DB.prepare(
          `SELECT b.game_id, b.score, b.updated_at, u.id AS user_id, u.display_name, g.title_ar
           FROM user_follows f
           JOIN game_best_scores b ON b.user_id = f.target_id
           JOIN users u ON u.id = b.user_id
           JOIN games g ON g.id = b.game_id
           WHERE f.follower_id = ? ORDER BY b.updated_at DESC LIMIT 15`
        ).bind(u.id).all().catch(() => ({ results: [] })),
        env.DB.prepare(
          `SELECT (SELECT COUNT(*) FROM user_follows WHERE target_id = ?) AS followers,
                  (SELECT COUNT(*) FROM user_follows WHERE follower_id = ?) AS following`
        ).bind(u.id, u.id).first().catch(() => ({ followers: 0, following: 0 }))
      ]);
      return json({
        followersCount: counts?.followers || 0,
        followingCount: counts?.following || 0,
        following: following.results || [],
        friendsFeed: feed.results || []
      });
    }

    // V7: Public Player Profile & Follow Toggle
    const pubUserM = path.match(/^\/api\/users\/([^/]+)\/public$/);
    if (pubUserM && method === 'GET') {
      const targetId = pubUserM[1];
      const me = await getSessionUser(req, env);
      const p = await env.DB.prepare('SELECT id, display_name, role, xp, created_at FROM users WHERE id = ? AND is_suspended = 0 LIMIT 1').bind(targetId).first();
      if (!p) return err('not_found', 'اللاعب غير موجود', 404);
      const [counts, streak, scores, achRows, isFol] = await Promise.all([
        env.DB.prepare(
          `SELECT (SELECT COUNT(*) FROM user_follows WHERE target_id = ?) AS followers,
                  (SELECT COUNT(*) FROM user_follows WHERE follower_id = ?) AS following`
        ).bind(targetId, targetId).first().catch(() => ({ followers: 0, following: 0 })),
        env.DB.prepare('SELECT current_streak FROM user_streaks WHERE user_id = ?').bind(targetId).first().catch(() => null),
        env.DB.prepare(
          `SELECT b.game_id, b.score, g.title_ar FROM game_best_scores b JOIN games g ON g.id = b.game_id WHERE b.user_id = ? ORDER BY b.score DESC LIMIT 10`
        ).bind(targetId).all().catch(() => ({ results: [] })),
        env.DB.prepare('SELECT code, unlocked_at FROM user_achievements WHERE user_id = ?').bind(targetId).all().catch(() => ({ results: [] })),
        me ? env.DB.prepare('SELECT 1 FROM user_follows WHERE follower_id = ? AND target_id = ?').bind(me.id, targetId).first().catch(() => null) : null
      ]);
      const unlockedCodes = new Set((achRows.results || []).map((r) => r.code));
      return json({
        profile: p,
        followersCount: counts?.followers || 0,
        followingCount: counts?.following || 0,
        streak: streak?.current_streak || 0,
        isFollowing: Boolean(isFol),
        topScores: scores.results || [],
        achievements: ACHIEVEMENTS_CATALOG.filter((a) => unlockedCodes.has(a.code))
      });
    }
    const followM = path.match(/^\/api\/users\/([^/]+)\/follow$/);
    if (followM && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول لمتابعة اللاعبين', 401);
      const targetId = followM[1];
      if (targetId === u.id) return err('invalid', 'لا يمكنك متابعة نفسك', 400);
      const ex = await env.DB.prepare('SELECT 1 FROM user_follows WHERE follower_id = ? AND target_id = ?').bind(u.id, targetId).first();
      if (ex) {
        await env.DB.prepare('DELETE FROM user_follows WHERE follower_id = ? AND target_id = ?').bind(u.id, targetId).run();
        return json({ following: false });
      }
      await env.DB.prepare('INSERT INTO user_follows (follower_id, target_id, created_at) VALUES (?, ?, ?)').bind(u.id, targetId, nowSec()).run();
      await notifyUser(env, targetId, 'follow', `متابع جديد: ${u.display_name}`, 'اضغط لعرض ملفه الشخصي', `/u/${u.id}`);
      return json({ following: true });
    }

    // V7: Tournaments Public API
    if (path === '/api/tournaments' && method === 'GET') {
      const u = await getSessionUser(req, env);
      const gameId = url.searchParams.get('gameId') || '';
      const ts = nowSec();
      const stmt = gameId
        ? env.DB.prepare(
            `SELECT t.*, g.title_ar AS game_title, (SELECT COUNT(*) FROM tournament_entries e WHERE e.tournament_id = t.id) AS players_count
             FROM tournaments t JOIN games g ON g.id = t.game_id WHERE t.game_id = ? AND t.status = 'active' AND t.ends_at >= ? ORDER BY t.ends_at ASC LIMIT 10`
          ).bind(gameId, ts)
        : env.DB.prepare(
            `SELECT t.*, g.title_ar AS game_title, (SELECT COUNT(*) FROM tournament_entries e WHERE e.tournament_id = t.id) AS players_count
             FROM tournaments t JOIN games g ON g.id = t.game_id WHERE t.status = 'active' AND t.ends_at >= ? ORDER BY t.ends_at ASC LIMIT 20`
          ).bind(ts);
      const { results } = await stmt.all().catch(() => ({ results: [] }));
      let joinedSet = new Set();
      if (u) {
        const jr = await env.DB.prepare('SELECT tournament_id FROM tournament_entries WHERE user_id = ?').bind(u.id).all().catch(() => ({ results: [] }));
        joinedSet = new Set((jr.results || []).map((r) => r.tournament_id));
      }
      return json({ tournaments: (results || []).map((t) => ({ ...t, joined: joinedSet.has(t.id) })) });
    }
    const trnDetailM = path.match(/^\/api\/tournaments\/([^/]+)$/);
    if (trnDetailM && method === 'GET') {
      const u = await getSessionUser(req, env);
      const t = await env.DB.prepare('SELECT t.*, g.title_ar AS game_title FROM tournaments t JOIN games g ON g.id = t.game_id WHERE t.id = ?').bind(trnDetailM[1]).first();
      if (!t) return err('not_found', 'البطولة غير موجودة', 404);
      const { results: entries } = await env.DB.prepare(
        `SELECT e.user_id, e.best_score, u.display_name FROM tournament_entries e JOIN users u ON u.id = e.user_id WHERE e.tournament_id = ? ORDER BY e.best_score DESC, e.updated_at ASC LIMIT 20`
      ).bind(t.id).all().catch(() => ({ results: [] }));
      const joined = u ? (entries || []).some((e) => e.user_id === u.id) : false;
      return json({ tournament: t, entries: entries || [], joined });
    }
    const trnJoinM = path.match(/^\/api\/tournaments\/([^/]+)\/join$/);
    if (trnJoinM && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول للمشاركة في البطولة', 401);
      const t = await env.DB.prepare(`SELECT id, game_id, status, ends_at FROM tournaments WHERE id = ?`).bind(trnJoinM[1]).first();
      if (!t || t.status !== 'active' || t.ends_at < nowSec()) return err('closed', 'البطولة منتهية أو غير متاحة', 400);
      const best = await env.DB.prepare('SELECT score FROM game_best_scores WHERE game_id = ? AND user_id = ?').bind(t.game_id, u.id).first().catch(() => null);
      const ts = nowSec();
      await env.DB.prepare(
        `INSERT OR IGNORE INTO tournament_entries (tournament_id, user_id, best_score, updated_at, joined_at) VALUES (?, ?, ?, ?, ?)`
      ).bind(t.id, u.id, best ? Number(best.score || 0) : 0, ts, ts).run();
      return json({ ok: true, joined: true });
    }

    if (path === '/api/notifications' && method === 'GET') {
      const u = await getSessionUser(req, env);
      if (!u) return json({ notifications: [], unread: 0 });
      const { results } = await env.DB.prepare(
        `SELECT id, kind, title, body, link, is_read, created_at FROM user_notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30`
      ).bind(u.id).all().catch(() => ({ results: [] }));
      const list = results || [];
      return json({ notifications: list, unread: list.filter((n) => !n.is_read).length });
    }
    if (path === '/api/notifications/read' && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      const b = await readJson(req);
      if (b?.id) await env.DB.prepare('UPDATE user_notifications SET is_read = 1 WHERE id = ? AND user_id = ?').bind(String(b.id), u.id).run();
      else await env.DB.prepare('UPDATE user_notifications SET is_read = 1 WHERE user_id = ?').bind(u.id).run();
      return json({ ok: true });
    }

    // WEEKLY CHALLENGES
    if (path === '/api/challenges' && method === 'GET') {
      const u = await getSessionUser(req, env);
      const ts = nowSec();
      const { results } = await env.DB.prepare(
        `SELECT c.*, g.title_ar AS game_title FROM weekly_challenges c LEFT JOIN games g ON g.id = c.game_id
         WHERE c.is_active = 1 AND c.ends_at >= ? ORDER BY c.created_at DESC LIMIT 20`
      ).bind(ts).all().catch(() => ({ results: [] }));
      let claimedSet = new Set();
      if (u) {
        const cl = await env.DB.prepare('SELECT challenge_id FROM user_challenge_claims WHERE user_id = ?').bind(u.id).all().catch(() => ({ results: [] }));
        claimedSet = new Set((cl.results || []).map((r) => r.challenge_id));
      }
      const list = await Promise.all((results || []).map(async (ch) => {
        const progress = u ? await getChallengeProgress(env, u.id, ch) : 0;
        const target = Math.max(1, Number(ch.target_value || 1));
        return {
          ...ch,
          progress: Math.min(target, progress),
          completed: progress >= target,
          claimed: claimedSet.has(ch.id)
        };
      }));
      return json({ challenges: list });
    }
    const chClaimM = path.match(/^\/api\/challenges\/([^/]+)\/claim$/);
    if (chClaimM && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول لاستلام المكافأة', 401);
      const ch = await env.DB.prepare('SELECT * FROM weekly_challenges WHERE id = ? AND is_active = 1').bind(chClaimM[1]).first();
      if (!ch) return err('not_found', 'التحدي غير متاح', 404);
      const already = await env.DB.prepare('SELECT 1 FROM user_challenge_claims WHERE user_id = ? AND challenge_id = ?').bind(u.id, ch.id).first();
      if (already) return err('already_claimed', 'تم استلام المكافأة مسبقاً', 409);
      const progress = await getChallengeProgress(env, u.id, ch);
      if (progress < Number(ch.target_value || 1)) return err('not_completed', 'أكمل التحدي أولاً لاستلام المكافأة', 400);
      await env.DB.batch([
        env.DB.prepare('INSERT INTO user_challenge_claims (user_id, challenge_id, claimed_at) VALUES (?, ?, ?)').bind(u.id, ch.id, nowSec()),
        env.DB.prepare('UPDATE users SET xp = xp + ? WHERE id = ?').bind(Number(ch.xp_reward || 30), u.id)
      ]);
      await evaluateUserAchievements(env, u.id);
      return json({ ok: true, xpReward: Number(ch.xp_reward || 30) });
    }

    // GLOBAL LEADERBOARD
    if (path === '/api/leaderboard/global' && method === 'GET') {
      const { results } = await env.DB.prepare(
        `SELECT u.id, u.display_name, u.xp, u.role, COALESCE(s.current_streak, 0) AS streak,
         (SELECT COUNT(*) FROM user_achievements a WHERE a.user_id = u.id) AS badges_count,
         COALESCE(d.frame, '') AS frame, COALESCE(d.title, '') AS deco_title, COALESCE(d.name_style, '') AS name_style
         FROM users u LEFT JOIN user_streaks s ON s.user_id = u.id
         LEFT JOIN user_decorations d ON d.user_id = u.id
         WHERE u.is_suspended = 0 ORDER BY u.xp DESC LIMIT 20`
      ).all().catch(() => ({ results: [] }));
      return json({ players: results || [] });
    }

    // CHAT API
    if (path === '/api/chat/messages' && method === 'GET') {
      const room = String(url.searchParams.get('room') || 'global').replace(/[^a-zA-Z0-9:_-]/g, '').slice(0, 48) || 'global';
      const { results } = await env.DB.prepare(
        `SELECT m.id, m.user_id, m.message, m.created_at, u.display_name, u.role, u.xp,
         COALESCE(d.frame, '') AS frame, COALESCE(d.title, '') AS deco_title, COALESCE(d.name_style, '') AS name_style
         FROM chat_messages m JOIN users u ON u.id = m.user_id
         LEFT JOIN user_decorations d ON d.user_id = m.user_id
         WHERE m.room = ? ORDER BY m.created_at DESC LIMIT 60`
      ).bind(room).all().catch(() => ({ results: [] }));
      return json({ messages: (results || []).reverse() });
    }
    if (path === '/api/chat/messages' && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول للمشاركة في الدردشة', 401);
      const b = await readJson(req);
      const msg = String(b?.message || '').trim().slice(0, 400);
      if (!msg) return err('empty', 'الرسالة فارغة', 400);
      if (/(https?:\/\/[^\s]+){3,}|(.)\2{12,}/i.test(msg)) return err('spam', 'تم رفض الرسالة بسبب نمط مزعج', 400);
      const last = await env.DB.prepare('SELECT created_at FROM chat_messages WHERE user_id = ? ORDER BY created_at DESC LIMIT 1').bind(u.id).first();
      if (last && (nowSec() - last.created_at) < 3) return err('cooldown', 'انتظر 3 ثوانٍ قبل إرسال رسالة أخرى', 429);
      const room = String(b?.room || 'global').replace(/[^a-zA-Z0-9:_-]/g, '').slice(0, 48) || 'global';
      await env.DB.batch([
        env.DB.prepare(`INSERT INTO chat_messages (id, room, user_id, message, created_at) VALUES (?, ?, ?, ?, ?)`).bind(uid(), room, u.id, msg, nowSec()),
        env.DB.prepare('UPDATE users SET xp = xp + 2 WHERE id = ?').bind(u.id)
      ]);
      await evaluateUserAchievements(env, u.id);
      return json({ ok: true });
    }

    // GAMES CATALOG & DETAIL
    if (path === '/api/games/recent' && method === 'GET') {
      const u = await getSessionUser(req, env);
      if (!u) return json({ games: [] });
      const { results } = await env.DB.prepare(
        `SELECT g.id, g.slug, g.title_ar, g.category, g.thumbnail_url, g.plays_count,
         COALESCE((SELECT v.bundle_size_kb FROM game_versions v WHERE v.id = g.active_version_id), 0) AS bundle_size_kb,
         (SELECT AVG(stars) FROM game_ratings r WHERE r.game_id = g.id) AS avg_rating,
         MAX(s.started_at) AS last_played
         FROM play_sessions s JOIN games g ON g.id = s.game_id
         WHERE s.user_id = ? AND g.status = 'live'
         GROUP BY g.id ORDER BY last_played DESC LIMIT 6`
      ).bind(u.id).all().catch(() => ({ results: [] }));
      const favSet = await getUserFavoriteSet(env, u.id);
      return json({ games: (results || []).map((g) => ({ ...g, is_fav: favSet.has(g.id) ? 1 : 0 })) });
    }

    if (path === '/api/games' && method === 'GET') {
      const u = await getSessionUser(req, env);
      const cat = url.searchParams.get('category');
      const q = (url.searchParams.get('q') || '').trim();
      const sort = url.searchParams.get('sort') || 'popular';
      if ((!cat || cat === 'all') && !q && sort === 'popular') {
        const cached = await getCachedLiveCatalog(env);
        const extGames = await getExternalCatalogGames(env, getSetting);
        const existingIds = new Set((cached.games || []).map((g) => g.slug || g.id));
        const merged = [...(cached.games || []), ...BUILTIN_GAMES.filter((g) => !existingIds.has(g.id)), ...extGames];
        if (u) {
          const favSet = await getUserFavoriteSet(env, u.id);
          return json({
            ...cached,
            games: merged.map((g) => ({ ...g, is_fav: favSet.has(g.id) ? 1 : 0 }))
          }, 200, { 'X-Cache': 'KV-EDGE+FAV' });
        }
        return json({ ...cached, games: merged }, 200, { 'X-Cache': 'KV-EDGE' });
      }
      const binds = [];
      let sql = `SELECT g.id, g.slug, g.title_ar, g.title_en, g.description_ar, g.category, g.orientation, g.thumbnail_url, g.plays_count, g.created_at, g.active_version_id,
                 u.display_name AS developer_name,
                 COALESCE((SELECT v.bundle_size_kb FROM game_versions v WHERE v.id = g.active_version_id), 0) AS bundle_size_kb,
                 (SELECT AVG(stars) FROM game_ratings r WHERE r.game_id = g.id) AS avg_rating,
                 (SELECT COUNT(*) FROM game_ratings r WHERE r.game_id = g.id) AS ratings_count,
                 ${u ? `(SELECT COUNT(*) FROM game_favorites f WHERE f.game_id = g.id AND f.user_id = ?)` : '0'} AS is_fav
                 FROM games g LEFT JOIN users u ON u.id = g.developer_id WHERE g.status = 'live'`;
      if (u) binds.push(u.id);
      if (cat && cat !== 'all') { sql += ' AND g.category = ?'; binds.push(cat); }
      if (q) { sql += ' AND (g.title_ar LIKE ? OR g.title_en LIKE ? OR g.description_ar LIKE ?)'; binds.push(`%${q}%`, `%${q}%`, `%${q}%`); }
      if (sort === 'favorites' && u) { sql += ` AND EXISTS (SELECT 1 FROM game_favorites f WHERE f.game_id = g.id AND f.user_id = ?)`; binds.push(u.id); }
      sql += sort === 'newest'
        ? ' ORDER BY g.created_at DESC'
        : (sort === 'rated' ? ' ORDER BY avg_rating DESC, g.plays_count DESC' : ' ORDER BY g.plays_count DESC');
      sql += ' LIMIT 80';
      const { results } = await env.DB.prepare(sql).bind(...binds).all().catch(() => ({ results: [] }));
      const featuredGameId = await getSetting(env, 'featured_game_id', '');
      const existingIds = new Set((results || []).map((g) => g.slug || g.id));
      const ql = q.toLowerCase();
      const extra = (sort === 'favorites') ? [] : BUILTIN_GAMES.filter((g) => {
        if (existingIds.has(g.id)) return false;
        if (cat && cat !== 'all' && g.category !== cat) return false;
        if (ql && !`${g.title_ar} ${g.title_en} ${g.description_ar}`.toLowerCase().includes(ql)) return false;
        return true;
      });
      return json({ games: [...(results || []), ...extra], featuredGameId });
    }

    const gameDetailM = path.match(/^\/api\/games\/([^/]+)$/);
    if (gameDetailM && method === 'GET') {
      const u = await getSessionUser(req, env);
      const idOrSlug = gameDetailM[1];
      const g = await env.DB.prepare(
        `SELECT g.id, g.slug, g.title_ar, g.title_en, g.description_ar, g.description_en, g.category, g.orientation,
         g.thumbnail_url, g.plays_count, g.created_at, g.updated_at, g.active_version_id, g.status,
         u.display_name AS developer_name,
         COALESCE((SELECT v.version_tag FROM game_versions v WHERE v.id = g.active_version_id), '1.0.0') AS version_tag,
         COALESCE((SELECT v.bundle_size_kb FROM game_versions v WHERE v.id = g.active_version_id), 0) AS bundle_size_kb,
         (SELECT AVG(stars) FROM game_ratings r WHERE r.game_id = g.id) AS avg_rating,
         (SELECT COUNT(*) FROM game_ratings r WHERE r.game_id = g.id) AS ratings_count
         FROM games g LEFT JOIN users u ON u.id = g.developer_id
         WHERE (g.id = ? OR g.slug = ?) AND g.status = 'live' LIMIT 1`
      ).bind(idOrSlug, idOrSlug).first();
      if (!g) {
        const bg = getBuiltinGame(idOrSlug) || await getExternalGameById(env, getSetting, idOrSlug);
        if (bg) return json({ game: { ...bg, is_fav: 0 } });
        return err('not_found', 'اللعبة غير موجودة أو غير منشورة', 404);
      }
      const fav = u ? await env.DB.prepare('SELECT 1 FROM game_favorites WHERE user_id = ? AND game_id = ?').bind(u.id, g.id).first() : null;
      return json({ game: { ...g, is_fav: fav ? 1 : 0 } });
    }

    // V9: OFFLINE BUNDLE MANIFEST (for native Android game downloads)
    const bundleM = path.match(/^\/api\/games\/([^/]+)\/bundle$/);
    if (bundleM && method === 'GET') {
      const idOrSlug = bundleM[1];
      const g = await env.DB.prepare(
        `SELECT g.id, g.slug, g.title_ar, g.orientation, g.active_version_id, g.thumbnail_url,
         COALESCE((SELECT v.version_tag FROM game_versions v WHERE v.id = g.active_version_id), '1.0.0') AS version_tag,
         COALESCE((SELECT v.entry_file FROM game_versions v WHERE v.id = g.active_version_id), 'index.html') AS entry_file
         FROM games g WHERE (g.id = ? OR g.slug = ?) AND g.status = 'live' LIMIT 1`
      ).bind(idOrSlug, idOrSlug).first();
      if (!g || !g.active_version_id) return err('not_found', 'حزمة اللعبة غير متاحة', 404);
      const prefix = `games/${g.id}/${g.active_version_id}/`;
      const playOrigin = env.PLAY_ORIGIN || 'https://play.elkafi.app';
      const files = [];
      let totalBytes = 0;
      let cursor = undefined;
      for (let page = 0; page < 4; page++) {
        const listed = await env.GAMES_BUCKET.list({ prefix, limit: 500, ...(cursor ? { cursor } : {}) });
        for (const o of listed.objects || []) {
          const rel = o.key.slice(prefix.length);
          if (!rel || rel.endsWith('/')) continue;
          const safeRel = sanitizeRelativePath(rel);
          if (!safeRel) continue;
          const size = Number(o.size || 0);
          totalBytes += size;
          const encodedRel = safeRel.split('/').map(encodeURIComponent).join('/');
          files.push({
            path: safeRel,
            size,
            url: `${playOrigin}/g/${encodeURIComponent(g.id)}/${encodeURIComponent(g.active_version_id)}/${encodedRel}`
          });
        }
        if (!listed.truncated || !listed.cursor) break;
        cursor = listed.cursor;
      }
      const entry = files.find((f) => f.path.toLowerCase() === String(g.entry_file || 'index.html').toLowerCase())?.path
        || files.find((f) => f.path.toLowerCase().endsWith('/index.html'))?.path
        || files.find((f) => f.path.toLowerCase().endsWith('.html'))?.path
        || 'index.html';
      return json({
        gameId: g.id,
        slug: g.slug,
        titleAr: g.title_ar,
        orientation: g.orientation || 'any',
        versionId: g.active_version_id,
        versionTag: g.version_tag,
        entryFile: entry,
        fileCount: files.length,
        totalBytes,
        files
      });
    }

    // FAVORITES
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
      await evaluateUserAchievements(env, u.id);
      return json({ favorited: true });
    }

    // RATINGS + HELPFUL + OFFICIAL DEVELOPER REPLIES
    const rateM = path.match(/^\/api\/games\/([^/]+)\/ratings$/);
    if (rateM && method === 'GET') {
      const { results } = await env.DB.prepare(
        `SELECT r.user_id, r.stars, r.comment, r.created_at, u.display_name,
         (SELECT COUNT(*) FROM rating_helpful_votes hv WHERE hv.game_id = r.game_id AND hv.rating_user_id = r.user_id) AS helpful_count,
         rr.reply_text, rr.updated_at AS reply_updated_at, ru.display_name AS replier_name
         FROM game_ratings r
         JOIN users u ON u.id = r.user_id
         LEFT JOIN rating_replies rr ON rr.game_id = r.game_id AND rr.rating_user_id = r.user_id
         LEFT JOIN users ru ON ru.id = rr.replier_id
         WHERE r.game_id = ? ORDER BY helpful_count DESC, r.created_at DESC LIMIT 40`
      ).bind(rateM[1]).all().catch(() => ({ results: [] }));
      return json({ ratings: results || [] });
    }
    const rateReplyM = path.match(/^\/api\/games\/([^/]+)\/ratings\/([^/]+)\/reply$/);
    if (rateReplyM && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      const g = await env.DB.prepare('SELECT id, developer_id, title_ar FROM games WHERE id = ?').bind(rateReplyM[1]).first();
      if (!g || (g.developer_id !== u.id && u.role !== 'admin')) return err('forbidden', 'فقط مطور اللعبة أو الإدارة يمكنه الرد', 403);
      const b = await readJson(req);
      const text = String(b?.replyText || '').trim().slice(0, 320);
      if (!text) return err('empty', 'اكتب نص الرد', 400);
      await env.DB.prepare(
        `INSERT OR REPLACE INTO rating_replies (game_id, rating_user_id, replier_id, reply_text, updated_at) VALUES (?, ?, ?, ?, ?)`
      ).bind(g.id, rateReplyM[2], u.id, text, nowSec()).run();
      await notifyUser(env, rateReplyM[2], 'reply', `رد المطور على تقييمك في ${g.title_ar}`, text, `/play?game=${g.id}`);
      return json({ ok: true });
    }
    if (rateM && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول لتقييم اللعبة', 401);
      const b = await readJson(req);
      const stars = Math.min(5, Math.max(1, Math.round(Number(b?.stars || 5))));
      const comment = String(b?.comment || '').trim().slice(0, 300);
      const ts = nowSec();
      try {
        await env.DB.batch([
          env.DB.prepare(`INSERT OR REPLACE INTO game_ratings (user_id, game_id, stars, comment, created_at) VALUES (?, ?, ?, ?, ?)`).bind(u.id, rateM[1], stars, comment, ts),
          env.DB.prepare('UPDATE users SET xp = COALESCE(xp, 0) + 5 WHERE id = ?').bind(u.id)
        ]);
      } catch (e) {
        try {
          await env.DB.prepare(`INSERT OR REPLACE INTO game_ratings (user_id, game_id, stars, comment, updated_at) VALUES (?, ?, ?, ?, ?)`).bind(u.id, rateM[1], stars, comment, ts).run();
        } catch (e2) {
          return err('rating_failed', 'تعذر حفظ التقييم: ' + String(e?.message || e2?.message || '').slice(0, 120), 400);
        }
      }
      await invalidateCatalogCache(env).catch(() => {});
      await evaluateUserAchievements(env, u.id).catch(() => {});
      return json({ ok: true });
    }
    if (rateM && method === 'DELETE') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      const reqTarget = url.searchParams.get('userId') || '';
      const targetUserId = (reqTarget && u.role === 'admin') ? reqTarget : u.id;
      await env.DB.batch([
        env.DB.prepare('DELETE FROM game_ratings WHERE game_id = ? AND user_id = ?').bind(rateM[1], targetUserId),
        env.DB.prepare('DELETE FROM rating_replies WHERE game_id = ? AND rating_user_id = ?').bind(rateM[1], targetUserId),
        env.DB.prepare('DELETE FROM rating_helpful_votes WHERE game_id = ? AND rating_user_id = ?').bind(rateM[1], targetUserId)
      ]);
      await invalidateCatalogCache(env);
      return json({ ok: true });
    }

    // V7: Per-Game Custom Achievements (PlaySDK v3.1)
    const gAchM = path.match(/^\/api\/games\/([^/]+)\/achievements$/);
    if (gAchM && method === 'GET') {
      const u = await getSessionUser(req, env);
      const { results } = await env.DB.prepare('SELECT id, code, title_ar, description_ar, icon, xp_reward FROM game_achievements WHERE game_id = ? ORDER BY created_at ASC LIMIT 40').bind(gAchM[1]).all().catch(() => ({ results: [] }));
      let unlockedSet = new Set();
      if (u) {
        const ur = await env.DB.prepare('SELECT code FROM user_game_achievements WHERE user_id = ? AND game_id = ?').bind(u.id, gAchM[1]).all().catch(() => ({ results: [] }));
        unlockedSet = new Set((ur.results || []).map((r) => r.code));
      }
      return json({ achievements: (results || []).map((a) => ({ ...a, unlocked: unlockedSet.has(a.code) })) });
    }
    const gAchUnlockM = path.match(/^\/api\/games\/([^/]+)\/achievements\/unlock$/);
    if (gAchUnlockM && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول لحفظ إنجازات اللعبة', 401);
      const b = await readJson(req);
      const code = String(b?.code || '').trim().toLowerCase().slice(0, 48);
      const ach = await env.DB.prepare('SELECT * FROM game_achievements WHERE game_id = ? AND code = ?').bind(gAchUnlockM[1], code).first();
      if (!ach) return err('not_found', 'إنجاز غير مسجل لهذه اللعبة', 404);
      const ex = await env.DB.prepare('SELECT 1 FROM user_game_achievements WHERE user_id = ? AND game_id = ? AND code = ?').bind(u.id, gAchUnlockM[1], code).first();
      if (ex) return json({ ok: true, alreadyUnlocked: true, achievement: ach });
      await env.DB.batch([
        env.DB.prepare('INSERT INTO user_game_achievements (user_id, game_id, code, unlocked_at) VALUES (?, ?, ?, ?)').bind(u.id, gAchUnlockM[1], code, nowSec()),
        env.DB.prepare('UPDATE users SET xp = xp + ? WHERE id = ?').bind(Number(ach.xp_reward || 20), u.id)
      ]);
      await notifyUser(env, u.id, 'achievement', `إنجاز لعبة: ${ach.icon} ${ach.title_ar}`, `${ach.description_ar || ''} (+${ach.xp_reward} XP)`, `/play?game=${gAchUnlockM[1]}`);
      return json({ ok: true, unlocked: true, achievement: ach });
    }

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

    // REAL CLOUD SAVES (multi-slot in D1)
    const saveM = path.match(/^\/api\/games\/([^/]+)\/save$/);
    if (saveM && method === 'GET') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول للمزامنة السحابية', 401);
      const slot = String(url.searchParams.get('slot') || 'default').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'default';
      const row = await env.DB.prepare('SELECT save_json, updated_at FROM cloud_save_slots WHERE user_id = ? AND game_id = ? AND slot = ?').bind(u.id, saveM[1], slot).first().catch(() => null);
      if (!row) return json({ data: null, updatedAt: null });
      let data = null;
      try { data = JSON.parse(row.save_json); } catch {}
      return json({ data, updatedAt: row.updated_at });
    }
    if (saveM && method === 'PUT') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول للحفظ السحابي', 401);
      const rl = await rateLimit(env, `save:${u.id}`, 30, 60);
      if (!rl.ok) return err('rate_limited', 'طلبات حفظ كثيرة، انتظر لحظة', 429);
      const b = await readJson(req);
      const slot = String(b?.slot || 'default').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'default';
      const raw = JSON.stringify(b?.data === undefined ? null : b.data);
      if (raw.length > 65536) return err('quota_exceeded', 'الحد الأقصى للحفظ 64KB', 413);
      const countRow = await env.DB.prepare('SELECT COUNT(*) AS c FROM cloud_save_slots WHERE user_id = ? AND game_id = ?').bind(u.id, saveM[1]).first().catch(() => ({ c: 0 }));
      const exists = await env.DB.prepare('SELECT 1 FROM cloud_save_slots WHERE user_id = ? AND game_id = ? AND slot = ?').bind(u.id, saveM[1], slot).first();
      if (!exists && (countRow?.c || 0) >= 10) return err('slot_limit', 'الحد الأقصى 10 فتحات حفظ لكل لعبة', 400);
      const ts = nowSec();
      await env.DB.prepare(
        `INSERT OR REPLACE INTO cloud_save_slots (user_id, game_id, slot, save_json, size_bytes, updated_at) VALUES (?, ?, ?, ?, ?, ?)`
      ).bind(u.id, saveM[1], slot, raw, raw.length, ts).run();
      await evaluateUserAchievements(env, u.id, { cloudSaved: true });
      return json({ ok: true, slot, sizeBytes: raw.length, updatedAt: ts });
    }
    if (saveM && method === 'DELETE') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      const slot = String(url.searchParams.get('slot') || 'default').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'default';
      await env.DB.prepare('DELETE FROM cloud_save_slots WHERE user_id = ? AND game_id = ? AND slot = ?').bind(u.id, saveM[1], slot).run();
      return json({ ok: true });
    }

    // REPORTS & UNIFIED ERROR TELEMETRY
    const repM = path.match(/^\/api\/games\/([^/]+)\/report$/);
    if (repM && method === 'POST') {
      const rl = await rateLimit(env, `rep:${getClientIp(req)}`, 8, 300);
      if (!rl.ok) return err('rate_limited', 'تم إرسال بلاغات كثيرة مؤخراً', 429);
      const u = await getSessionUser(req, env);
      const b = await readJson(req);
      const reason = String(b?.reason || '').trim().slice(0, 60);
      if (!reason) return err('invalid', 'اختر سبب البلاغ', 400);
      await env.DB.prepare(`INSERT INTO game_reports (id, game_id, user_id, reason, details, status, created_at) VALUES (?, ?, ?, ?, ?, 'open', ?)`)
        .bind(uid(), repM[1], u ? u.id : null, reason, String(b?.details || '').slice(0, 500), nowSec()).run();
      await sendAdminWebhook(env, 'بلاغ مشكلة جديد', `اللعبة: ${repM[1]}\nالسبب: ${reason}\n${String(b?.details || '').slice(0, 200)}`);
      return json({ ok: true });
    }

    const errM = path.match(/^\/api\/games\/([^/]+)\/error$/);
    if (errM && method === 'POST') {
      const rl = await rateLimit(env, `errlog:${getClientIp(req)}:${errM[1]}`, 15, 60);
      if (!rl.ok) return json({ ok: false, limited: true });
      const b = await readJson(req);
      const message = String(b?.message || '').trim().slice(0, 300);
      if (!message) return json({ ok: false });
      const source = String(b?.source || '').slice(0, 180);
      const line = Number(b?.line || 0);
      const ts = nowSec();
      const existing = await env.DB.prepare(
        `SELECT id FROM game_error_logs WHERE game_id = ? AND message = ? AND source = ? AND line = ? AND resolved = 0 LIMIT 1`
      ).bind(errM[1], message, source, line).first().catch(() => null);
      if (existing) {
        await env.DB.prepare(`UPDATE game_error_logs SET occurrences = occurrences + 1, last_seen_at = ? WHERE id = ?`).bind(ts, existing.id).run();
      } else {
        await env.DB.prepare(
          `INSERT INTO game_error_logs (id, game_id, version_id, message, source, line, col, stack_trace, user_agent, occurrences, resolved, first_seen_at, last_seen_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, ?, ?)`
        ).bind(uid(), errM[1], String(b?.versionId || '').slice(0, 64), message, source, line, Number(b?.col || 0), String(b?.stack || '').slice(0, 1000), (req.headers.get('User-Agent') || '').slice(0, 180), ts, ts).run();
      }
      return json({ ok: true });
    }

    // PLAY SESSION START
    const sm = path.match(/^\/api\/games\/([^/]+)\/session$/);
    if (sm && method === 'POST') {
      const g = await env.DB.prepare(
        `SELECT g.id, g.slug, g.title_ar, g.description_ar, g.category, g.orientation, g.thumbnail_url, g.active_version_id, g.status, g.plays_count,
         u.display_name AS developer_name,
         COALESCE((SELECT v.version_tag FROM game_versions v WHERE v.id = g.active_version_id), '1.0.0') AS version_tag,
         COALESCE((SELECT v.bundle_size_kb FROM game_versions v WHERE v.id = g.active_version_id), 0) AS bundle_size_kb,
         (SELECT AVG(stars) FROM game_ratings r WHERE r.game_id = g.id) AS avg_rating,
         (SELECT COUNT(*) FROM game_ratings r WHERE r.game_id = g.id) AS ratings_count
         FROM games g LEFT JOIN users u ON u.id = g.developer_id WHERE g.id = ? OR g.slug = ? LIMIT 1`
      ).bind(sm[1], sm[1]).first();
      if (!g || g.status !== 'live') {
        const bg = getBuiltinGame(sm[1]);
        if (bg) {
          const bsid = `builtin-${uid()}`;
          return json({
            sessionId: bsid,
            gameId: bg.id,
            titleAr: bg.title_ar,
            game: bg,
            unlocked: [],
            iframeUrl: `${portalOrigin}/builtin/${encodeURIComponent(bg.slug)}?portal=${encodeURIComponent(portalOrigin)}&sid=${bsid}&gid=${encodeURIComponent(bg.id)}`
          });
        }
        const eg = await getExternalGameById(env, getSetting, sm[1]);
        if (eg) {
          return json({
            sessionId: `ext-${uid()}`,
            gameId: eg.id,
            titleAr: eg.title_ar,
            game: eg,
            unlocked: [],
            iframeUrl: eg.iframe_url
          });
        }
        return err('not_found', 'اللعبة غير متاحة حالياً', 404);
      }
      const u = await getSessionUser(req, env);
      const sid = uid();
      const ts = nowSec();
      const day = todayStr();
      const stmts = [
        env.DB.prepare('INSERT INTO play_sessions (id, game_id, version_id, user_id, session_secret, started_at, device_type) VALUES (?, ?, ?, ?, ?, ?, ?)')
          .bind(sid, g.id, g.active_version_id, u ? u.id : null, toHex(crypto.getRandomValues(new Uint8Array(16))), ts, /mobile|android|iphone|ipad/i.test(req.headers.get('User-Agent') || '') ? 'mobile' : 'desktop'),
        env.DB.prepare('UPDATE games SET plays_count = plays_count + 1 WHERE id = ?').bind(g.id)
      ];
      if (u) stmts.push(env.DB.prepare('UPDATE users SET xp = xp + 3 WHERE id = ?').bind(u.id));
      await env.DB.batch(stmts);
      await bumpDailyStat(env, g.id, { plays: 1 });

      let unlocked = [];
      if (u) {
        try {
          const yday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
          const stRow = await env.DB.prepare('SELECT current_streak, longest_streak, last_play_day, total_sessions FROM user_streaks WHERE user_id = ?').bind(u.id).first();
          if (!stRow) {
            await env.DB.prepare('INSERT INTO user_streaks (user_id, current_streak, longest_streak, last_play_day, total_sessions, updated_at) VALUES (?, 1, 1, ?, 1, ?)').bind(u.id, day, ts).run();
          } else {
            const cur = stRow.last_play_day === day ? stRow.current_streak : (stRow.last_play_day === yday ? stRow.current_streak + 1 : 1);
            const lng = Math.max(stRow.longest_streak || 1, cur);
            await env.DB.prepare('UPDATE user_streaks SET current_streak = ?, longest_streak = ?, last_play_day = ?, total_sessions = total_sessions + 1, updated_at = ? WHERE user_id = ?').bind(cur, lng, day, ts, u.id).run();
          }
          await env.DB.prepare(
            `INSERT INTO user_play_days (user_id, day, sessions) VALUES (?, ?, 1)
             ON CONFLICT(user_id, day) DO UPDATE SET sessions = sessions + 1`
          ).bind(u.id, day).run();
          unlocked = await evaluateUserAchievements(env, u.id, { played: true });
          await maybeQualifyReferral(env, u.id);
        } catch (_) {}
      }
      const playOrigin = env.PLAY_ORIGIN || 'https://play.elkafi.app';
      const fav = u ? await env.DB.prepare('SELECT 1 FROM game_favorites WHERE user_id = ? AND game_id = ?').bind(u.id, g.id).first() : null;
      return json({
        sessionId: sid,
        gameId: g.id,
        titleAr: g.title_ar,
        game: { ...g, is_fav: fav ? 1 : 0 },
        unlocked,
        iframeUrl: `${playOrigin}/g/${g.id}/${g.active_version_id}/index.html?portal=${encodeURIComponent(portalOrigin)}&sid=${sid}&gid=${g.id}&vid=${g.active_version_id}`
      });
    }

    // SCORE SUBMISSION (FIXED SCHEMA + ANTI-CHEAT)
    const scM = path.match(/^\/api\/games\/([^/]+)\/score$/);
    if (scM && method === 'POST') {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول لحفظ نتيجتك في لوحة الصدارة', 401);
      const rl = await rateLimit(env, `score:${u.id}:${scM[1]}`, 20, 60);
      if (!rl.ok) return err('rate_limited', 'طلبات تسجيل نتائج سريعة جداً', 429);
      const b = await readJson(req);
      const score = Number(b?.score);
      if (!Number.isFinite(score) || score < 0 || score > 1e12) return err('invalid_score', 'نتيجة غير صالحة', 400);
      const roundedScore = Math.floor(score);
      let g = await env.DB.prepare('SELECT id, max_score_per_sec, status FROM games WHERE id = ?').bind(scM[1]).first();
      const builtinGame = (!g || g.status !== 'live') ? getBuiltinGame(scM[1]) : null;
      if (builtinGame) {
        g = { id: builtinGame.id, max_score_per_sec: 100, status: 'live', is_builtin: true };
      }
      if (!g || g.status !== 'live') return err('not_found', 'اللعبة غير متاحة', 404);

      const sessionId = String(b?.sessionId || '');
      let verified = 1;
      if (sessionId && !sessionId.startsWith('builtin-')) {
        const ps = await env.DB.prepare('SELECT id, started_at, user_id FROM play_sessions WHERE id = ? AND game_id = ?').bind(sessionId, g.id).first();
        if (!ps || (ps.user_id && ps.user_id !== u.id)) return err('invalid_session', 'جلسة لعب غير صالحة', 403);
        const elapsed = Math.max(2, nowSec() - Number(ps.started_at || nowSec()));
        const maxPerSec = Math.max(50, Number(g.max_score_per_sec || 50));
        // Anti-cheat guard with generous allowance for burst arcade games
        if (roundedScore > elapsed * maxPerSec * 10 && roundedScore > 50000) {
          verified = 0;
        }
      }
      if (!verified) return err('score_rejected', 'النتيجة غير منطقية مقارنة بمدة اللعب', 400);

      const ex = await env.DB.prepare('SELECT score FROM game_best_scores WHERE game_id = ? AND user_id = ?').bind(g.id, u.id).first().catch(() => null);
      const isNewBest = !ex || roundedScore > Number(ex.score || 0);
      let rank = null;
      if (isNewBest) {
        await env.DB.batch([
          env.DB.prepare(
            `INSERT OR REPLACE INTO game_best_scores (game_id, user_id, score, session_id, verified, plays_at_record, updated_at)
             VALUES (?, ?, ?, ?, 1, 0, ?)`
          ).bind(g.id, u.id, roundedScore, sessionId, nowSec()),
          env.DB.prepare('UPDATE users SET xp = xp + 5 WHERE id = ?').bind(u.id)
        ]);
        await bumpDailyStat(env, g.id, { scores: 1 });
        const higher = await env.DB.prepare('SELECT COUNT(*) AS c FROM game_best_scores WHERE game_id = ? AND score > ?').bind(g.id, roundedScore).first().catch(() => ({ c: 0 }));
        rank = (higher?.c || 0) + 1;
        await evaluateUserAchievements(env, u.id, { scored: true, rank });
        // Auto-sync into any active tournament for this game that the user joined
        try {
          const ts = nowSec();
          await env.DB.prepare(
            `UPDATE tournament_entries SET best_score = MAX(best_score, ?), updated_at = ?
             WHERE user_id = ? AND tournament_id IN (
               SELECT id FROM tournaments WHERE game_id = ? AND status = 'active' AND ends_at >= ?
             )`
          ).bind(roundedScore, ts, u.id, g.id, ts).run();
        } catch {}
        return json({ ok: true, best: true, score: roundedScore, rank });
      }
      return json({ ok: true, best: false, score: ex.score });
    }

    // V8: REAL SESSION DURATION HEARTBEAT (updates avg_session_sec)
    const hbM = path.match(/^\/api\/games\/([^/]+)\/session\/([^/]+)\/heartbeat$/);
    if (hbM && method === 'POST') {
      let b = {};
      try { b = await req.json(); } catch { try { b = JSON.parse(await req.text()); } catch {} }
      const rawDur = Math.floor(Number(b?.durationSec || 0));
      if (!Number.isFinite(rawDur) || rawDur < 1) return json({ ok: true, ignored: true });
      const ps = await env.DB.prepare('SELECT id, game_id, started_at, ended_at FROM play_sessions WHERE id = ? AND game_id = ?').bind(hbM[2], hbM[1]).first().catch(() => null);
      if (!ps) return err('not_found', 'الجلسة غير موجودة', 404);
      const ts = nowSec();
      const started = Number(ps.started_at || ts);
      const safeDur = Math.min(7200, Math.max(1, Math.min(rawDur, Math.max(1, (ts - started) + 15))));
      const nextEnded = Math.max(Number(ps.ended_at || 0), started + safeDur);
      await env.DB.prepare('UPDATE play_sessions SET ended_at = ? WHERE id = ?').bind(nextEnded, ps.id).run();
      const avgRow = await env.DB.prepare(
        `SELECT AVG(ended_at - started_at) AS avg_sec FROM (
           SELECT started_at, ended_at FROM play_sessions WHERE game_id = ? AND ended_at IS NOT NULL AND ended_at > started_at ORDER BY started_at DESC LIMIT 200
         )`
      ).bind(ps.game_id).first().catch(() => ({ avg_sec: 0 }));
      const avgSec = Math.max(0, Math.round(Number(avgRow?.avg_sec || 0)));
      await env.DB.prepare('UPDATE games SET avg_session_sec = ? WHERE id = ?').bind(avgSec, ps.game_id).run().catch(() => {});
      return json({ ok: true, durationSec: safeDur, avgSessionSec: avgSec });
    }

    // GAME LEADERBOARD (reads game_best_scores + user's rank + week/all filter)
    const lm = path.match(/^\/api\/games\/([^/]+)\/leaderboard$/);
    if (lm && method === 'GET') {
      const u = await getSessionUser(req, env);
      const period = url.searchParams.get('period') === 'week' ? 'week' : 'all';
      const cutoff = period === 'week' ? nowSec() - 7 * 86400 : 0;
      const { results } = cutoff
        ? await env.DB.prepare(
            `SELECT l.user_id, l.score, l.updated_at, u.display_name, u.xp,
             COALESCE(d.frame, '') AS frame, COALESCE(d.title, '') AS deco_title, COALESCE(d.name_style, '') AS name_style
             FROM game_best_scores l JOIN users u ON u.id = l.user_id
             LEFT JOIN user_decorations d ON d.user_id = l.user_id
             WHERE l.game_id = ? AND l.updated_at >= ? ORDER BY l.score DESC, l.updated_at ASC LIMIT 20`
          ).bind(lm[1], cutoff).all().catch(() => ({ results: [] }))
        : await env.DB.prepare(
            `SELECT l.user_id, l.score, l.updated_at, u.display_name, u.xp,
             COALESCE(d.frame, '') AS frame, COALESCE(d.title, '') AS deco_title, COALESCE(d.name_style, '') AS name_style
             FROM game_best_scores l JOIN users u ON u.id = l.user_id
             LEFT JOIN user_decorations d ON d.user_id = l.user_id
             WHERE l.game_id = ? ORDER BY l.score DESC, l.updated_at ASC LIMIT 20`
          ).bind(lm[1]).all().catch(() => ({ results: [] }));
      let scores = results || [];
      let myEntry = null;
      if (u) {
        const myRow = cutoff
          ? await env.DB.prepare('SELECT score, updated_at FROM game_best_scores WHERE game_id = ? AND user_id = ? AND updated_at >= ?').bind(lm[1], u.id, cutoff).first().catch(() => null)
          : await env.DB.prepare('SELECT score, updated_at FROM game_best_scores WHERE game_id = ? AND user_id = ?').bind(lm[1], u.id).first().catch(() => null);
        if (myRow) {
          const higher = cutoff
            ? await env.DB.prepare('SELECT COUNT(*) AS c FROM game_best_scores WHERE game_id = ? AND updated_at >= ? AND score > ?').bind(lm[1], cutoff, myRow.score).first().catch(() => ({ c: 0 }))
            : await env.DB.prepare('SELECT COUNT(*) AS c FROM game_best_scores WHERE game_id = ? AND score > ?').bind(lm[1], myRow.score).first().catch(() => ({ c: 0 }));
          myEntry = { rank: (higher?.c || 0) + 1, score: myRow.score };
        }
      }
      return json({ scores, myEntry, period });
    }

    // HARDENED AD DECISION (prevents revenue farming!)
    if (path === '/api/ad/decision' && method === 'POST') {
      const b = await readJson(req);
      const type = b?.type === 'rewarded' ? 'rewarded' : 'midgame';
      if ((await getSetting(env, 'ads_enabled', 'true')) === 'false') return json({ show: false, reason: 'disabled' });
      const sessionId = String(b?.sessionId || '');
      if (!sessionId) return json({ show: false, reason: 'no_session' });
      const s = await env.DB.prepare('SELECT id, game_id, started_at, last_ad_at FROM play_sessions WHERE id = ?').bind(sessionId).first();
      if (!s) return json({ show: false, reason: 'invalid_session' });
      const ts = nowSec();
      if ((ts - Number(s.started_at || 0)) > 6 * 3600) return json({ show: false, reason: 'session_expired' });
      const cooldown = type === 'midgame' ? Number(await getSetting(env, 'midgame_cooldown_sec', '180')) : 15;
      if (s.last_ad_at && (ts - Number(s.last_ad_at)) < cooldown) return json({ show: false, reason: 'cooldown' });
      const cap = Math.max(1, Number(await getSetting(env, 'ad_daily_cap_per_session', '8')));
      const shownCount = await env.DB.prepare('SELECT COUNT(*) AS c FROM earnings_ledger WHERE session_id = ?').bind(s.id).first().catch(() => ({ c: 0 }));
      if ((shownCount?.c || 0) >= cap) return json({ show: false, reason: 'cap_reached' });
      const g = await env.DB.prepare('SELECT developer_id FROM games WHERE id = ?').bind(s.game_id).first();
      const ecpm = Number(await getSetting(env, type === 'rewarded' ? 'ecpm_rewarded_usd' : 'ecpm_midgame_usd', type === 'rewarded' ? '3.50' : '1.80'));
      const sharePct = Math.min(100, Math.max(0, Number(await getSetting(env, 'rev_share_percent', '70')))) / 100;
      const gross = ecpm / 1000;
      const stmts = [env.DB.prepare('UPDATE play_sessions SET last_ad_at = ? WHERE id = ?').bind(ts, s.id)];
      if (g) {
        stmts.push(
          env.DB.prepare(`INSERT INTO earnings_ledger (id, developer_id, game_id, session_id, source_type, gross_usd, dev_share_usd, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
            .bind(uid(), g.developer_id, s.game_id, s.id, type === 'rewarded' ? 'rewarded_ad' : 'midgame_ad', gross, gross * sharePct, ts)
        );
      }
      await env.DB.batch(stmts);
      await bumpDailyStat(env, s.game_id, { ads: 1, revenue: gross });
      return json({ show: true, type });
    }

    // DEVELOPER STUDIO APIs
    if (path.startsWith('/api/dev/')) {
      const u = await getSessionUser(req, env);
      if (!u) return err('auth_required', 'سجّل الدخول أولاً', 401);
      if (u.role !== 'dev' && u.role !== 'admin') return err('forbidden', 'هذا القسم للمطورين المعتمدين فقط', 403);

      if (path === '/api/dev/games' && method === 'GET') {
        const { results } = await env.DB.prepare(
          `SELECT g.*,
           (SELECT gr.feedback_note FROM game_reviews gr WHERE gr.game_id = g.id ORDER BY gr.reviewed_at DESC LIMIT 1) AS last_feedback,
           (SELECT gr.feedback_note FROM game_reviews gr WHERE gr.game_id = g.id ORDER BY gr.reviewed_at DESC LIMIT 1) AS feedback_note,
           (SELECT gv.id FROM game_versions gv WHERE gv.game_id = g.id ORDER BY gv.created_at DESC LIMIT 1) AS latest_version_id,
           (SELECT gv.version_tag FROM game_versions gv WHERE gv.game_id = g.id ORDER BY gv.created_at DESC LIMIT 1) AS latest_version_tag,
           (SELECT COALESCE(SUM(bundle_size_kb), 0) FROM game_versions gv WHERE gv.id = g.active_version_id) AS active_size_kb,
           (SELECT COUNT(*) FROM game_error_logs el WHERE el.game_id = g.id AND el.resolved = 0) AS open_errors,
           (SELECT AVG(stars) FROM game_ratings r WHERE r.game_id = g.id) AS avg_rating
           FROM games g WHERE g.developer_id = ? ORDER BY g.updated_at DESC`
        ).bind(u.id).all();
        return json({ games: results || [] });
      }

      if (path === '/api/dev/games' && method === 'POST') {
        const b = await readJson(req);
        const titleAr = String(b?.titleAr || b?.titleEn || '').trim().slice(0, 80);
        if (!titleAr) return err('invalid_input', 'أدخل اسم اللعبة على الأقل', 400);
        const titleEn = String(b?.titleEn || titleAr).trim().slice(0, 80);
        const gameId = uid(); const versionId = uid(); const ts = nowSec();
        const rawSlug = String(b?.slug || titleEn || 'game').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 36);
        const slug = (rawSlug || 'game') + '-' + gameId.slice(0, 6);
        const orientation = ['portrait', 'landscape', 'any'].includes(b?.orientation) ? b.orientation : 'any';
        await env.DB.batch([
          env.DB.prepare(`INSERT INTO games (id, slug, title_ar, title_en, description_ar, description_en, category, orientation, status, developer_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, ?)`)
            .bind(gameId, slug, titleAr, titleEn, String(b?.descriptionAr || '').slice(0, 2000), String(b?.descriptionEn || '').slice(0, 2000), b?.category || 'arcade', orientation, u.id, ts, ts),
          env.DB.prepare(`INSERT INTO game_versions (id, game_id, version_tag, r2_prefix, bundle_size_kb, status, created_at) VALUES (?, ?, ?, ?, 0, 'draft', ?)`)
            .bind(versionId, gameId, String(b?.versionTag || '1.0.0').slice(0, 20), `games/${gameId}/${versionId}/`, ts)
        ]);
        return json({ ok: true, gameId, versionId, slug }, 201);
      }

      // Game Versions list & create new version & rollback
      const devVerM = path.match(/^\/api\/dev\/games\/([^/]+)\/versions$/);
      if (devVerM && method === 'GET') {
        const g = await env.DB.prepare('SELECT id, developer_id, active_version_id FROM games WHERE id = ?').bind(devVerM[1]).first();
        if (!g || (g.developer_id !== u.id && u.role !== 'admin')) return err('forbidden', 'غير مصرح', 403);
        const { results } = await env.DB.prepare(
          `SELECT v.*, (SELECT gr.feedback_note FROM game_reviews gr WHERE gr.version_id = v.id ORDER BY gr.reviewed_at DESC LIMIT 1) AS review_note
           FROM game_versions v WHERE v.game_id = ? ORDER BY v.created_at DESC LIMIT 20`
        ).bind(g.id).all();
        return json({ versions: results || [], activeVersionId: g.active_version_id });
      }
      if (devVerM && method === 'POST') {
        const g = await env.DB.prepare('SELECT id, developer_id FROM games WHERE id = ?').bind(devVerM[1]).first();
        if (!g || (g.developer_id !== u.id && u.role !== 'admin')) return err('forbidden', 'غير مصرح', 403);
        const b = await readJson(req);
        const vid = uid();
        const tag = String(b?.versionTag || '1.1.0').slice(0, 20);
        await env.DB.prepare(
          `INSERT INTO game_versions (id, game_id, version_tag, r2_prefix, bundle_size_kb, status, created_at) VALUES (?, ?, ?, ?, 0, 'draft', ?)`
        ).bind(vid, g.id, tag, `games/${g.id}/${vid}/`, nowSec()).run();
        return json({ ok: true, versionId: vid, versionTag: tag }, 201);
      }

      const devRollbackM = path.match(/^\/api\/dev\/games\/([^/]+)\/rollback$/);
      if (devRollbackM && method === 'POST') {
        const g = await env.DB.prepare('SELECT id, developer_id FROM games WHERE id = ?').bind(devRollbackM[1]).first();
        if (!g || (g.developer_id !== u.id && u.role !== 'admin')) return err('forbidden', 'غير مصرح', 403);
        const b = await readJson(req);
        const v = await env.DB.prepare(`SELECT id, status FROM game_versions WHERE id = ? AND game_id = ?`).bind(String(b?.versionId || ''), g.id).first();
        if (!v || v.status !== 'approved') return err('invalid_version', 'يمكن التراجع فقط إلى إصدار معتمد سابقاً', 400);
        await env.DB.prepare(`UPDATE games SET active_version_id = ?, updated_at = ? WHERE id = ?`).bind(v.id, nowSec(), g.id).run();
        await invalidateCatalogCache(env);
        await logAudit(env, u.id, 'game_rollback', 'game', g.id, { versionId: v.id });
        return json({ ok: true, activeVersionId: v.id });
      }

      const devAnaM = path.match(/^\/api\/dev\/games\/([^/]+)\/analytics$/);
      if (devAnaM && method === 'GET') {
        const g = await env.DB.prepare('SELECT id, developer_id, plays_count, title_ar, avg_session_sec FROM games WHERE id = ?').bind(devAnaM[1]).first();
        if (!g || (g.developer_id !== u.id && u.role !== 'admin')) return err('forbidden', 'غير مصرح', 403);
        const [daily, devices, errCount, scoresCount, ratingRow] = await Promise.all([
          env.DB.prepare('SELECT day, plays, scores_submitted, ad_impressions, revenue_usd FROM daily_stats WHERE game_id = ? ORDER BY day DESC LIMIT 14').bind(g.id).all().catch(() => ({ results: [] })),
          env.DB.prepare('SELECT device_type, COUNT(*) AS c FROM play_sessions WHERE game_id = ? GROUP BY device_type').bind(g.id).all().catch(() => ({ results: [] })),
          env.DB.prepare('SELECT COUNT(*) AS c FROM game_error_logs WHERE game_id = ? AND resolved = 0').bind(g.id).first().catch(() => ({ c: 0 })),
          env.DB.prepare('SELECT COUNT(*) AS c FROM game_best_scores WHERE game_id = ?').bind(g.id).first().catch(() => ({ c: 0 })),
          env.DB.prepare('SELECT AVG(stars) AS avg, COUNT(*) AS c FROM game_ratings WHERE game_id = ?').bind(g.id).first().catch(() => ({ avg: 0, c: 0 }))
        ]);
        return json({
          game: g,
          daily: (daily.results || []).reverse(),
          devices: devices.results || [],
          openErrors: errCount?.c || 0,
          rankedPlayers: scoresCount?.c || 0,
          avgSessionSec: Number(g.avg_session_sec || 0),
          avgRating: Number(ratingRow?.avg || 0),
          ratingsCount: ratingRow?.c || 0
        });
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
        const buf = await file.arrayBuffer();
        if (buf.byteLength > 5 * 1024 * 1024) return err('too_large', 'أقصى حجم لصورة الغلاف 5MB', 413);
        const fn = `${uid()}.${ext}`;
        await env.GAMES_BUCKET.put(`covers/${gameId}/${fn}`, buf, { httpMetadata: { contentType: MIME[ext] } });
        const urlPath = `/media/covers/${gameId}/${fn}`;
        await env.DB.prepare('UPDATE games SET thumbnail_url = ?, updated_at = ? WHERE id = ?').bind(urlPath, nowSec(), gameId).run();
        await invalidateCatalogCache(env);
        return json({ ok: true, url: urlPath });
      }

      if (path === '/api/dev/upload/game-file' && method === 'POST') {
        const fd = await req.formData();
        const gameId = String(fd.get('gameId') || '');
        let versionId = String(fd.get('versionId') || '');
        const versionTag = String(fd.get('versionTag') || '1.0.0').slice(0, 20);
        const relPathRaw = String(fd.get('relPath') || '');
        const file = fd.get('file');
        if (!gameId || !file || typeof file === 'string') return err('invalid_upload', 'بيانات الملف ناقصة', 400);
        const g = await env.DB.prepare('SELECT id, developer_id FROM games WHERE id = ?').bind(gameId).first();
        if (!g || (g.developer_id !== u.id && u.role !== 'admin')) return err('forbidden', 'غير مصرح', 403);
        if (!versionId) {
          const lv = await env.DB.prepare('SELECT id FROM game_versions WHERE game_id = ? ORDER BY created_at DESC LIMIT 1').bind(gameId).first();
          if (lv?.id) versionId = lv.id;
          else {
            versionId = uid();
            await env.DB.prepare(`INSERT INTO game_versions (id, game_id, version_tag, r2_prefix, bundle_size_kb, status, created_at) VALUES (?, ?, ?, ?, 0, 'draft', ?)`)
              .bind(versionId, gameId, versionTag, `games/${gameId}/${versionId}/`, nowSec()).run();
          }
        }
        const safeRel = sanitizeRelativePath(relPathRaw || file.name);
        const ext = (safeRel.split('.').pop() || '').toLowerCase();
        if (!safeRel || !MIME[ext]) return err('invalid_type', `نوع الملف غير مسموح: ${ext || 'unknown'}`, 400);
        let rawBuf = await file.arrayBuffer();
        let sdkInjected = false;
        if (ext === 'html' || ext === 'htm') {
          let htmlTxt = new TextDecoder('utf-8').decode(rawBuf);
          if (!/play-sdk\.js|ElKafiPlaySDK/i.test(htmlTxt)) {
            const sdkTag = `<script src="${portalOrigin}/play-sdk.js"></script>`;
            if (/<head[^>]*>/i.test(htmlTxt)) {
              htmlTxt = htmlTxt.replace(/<head[^>]*>/i, (m) => `${m}\n${sdkTag}`);
            } else {
              htmlTxt = `${sdkTag}\n${htmlTxt}`;
            }
            rawBuf = new TextEncoder().encode(htmlTxt).buffer;
            sdkInjected = true;
          }
        }
        const maxMb = Math.max(5, Number(await getSetting(env, 'max_bundle_mb', '25')));
        const verRow = await env.DB.prepare('SELECT bundle_size_kb FROM game_versions WHERE id = ?').bind(versionId).first();
        const storedEstimateKb = Math.round(rawBuf.byteLength / 1024);
        if (((verRow?.bundle_size_kb || 0) + storedEstimateKb) > maxMb * 1024) {
          return err('bundle_too_large', `تم تجاوز الحد الأقصى لحجم اللعبة (${maxMb} MB)`, 413);
        }
        const { data: finalBuf, encoding } = COMPRESSIBLE_EXT.has(ext) ? await gzipBuffer(rawBuf) : { data: rawBuf, encoding: 'none' };
        const httpMetadata = { contentType: MIME[ext] };
        if (encoding === 'gzip') httpMetadata.contentEncoding = 'gzip';
        await env.GAMES_BUCKET.put(`games/${gameId}/${versionId}/${safeRel}`, finalBuf, { httpMetadata });
        if ((ext === 'html' || ext === 'htm') && safeRel.toLowerCase() !== 'index.html' && !safeRel.includes('/')) {
          await env.GAMES_BUCKET.put(`games/${gameId}/${versionId}/index.html`, finalBuf, { httpMetadata });
        }
        const storedKb = Math.max(1, Math.round(finalBuf.byteLength / 1024));
        await env.DB.batch([
          env.DB.prepare('UPDATE game_versions SET bundle_size_kb = bundle_size_kb + ? WHERE id = ?').bind(storedKb, versionId),
          env.DB.prepare(`INSERT INTO file_compression_stats (id, game_id, version_id, file_name, raw_bytes, stored_bytes, encoding, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
            .bind(uid(), gameId, versionId, safeRel, rawBuf.byteLength, finalBuf.byteLength, encoding, nowSec())
        ]);
        return json({ ok: true, versionId, fileName: safeRel, rawBytes: rawBuf.byteLength, storedBytes: finalBuf.byteLength, encoding, sdkInjected });
      }

      const devEdit = path.match(/^\/api\/dev\/games\/([^/]+)$/);
      if (devEdit && method === 'PUT') {
        const g = await env.DB.prepare('SELECT id, developer_id FROM games WHERE id = ?').bind(devEdit[1]).first();
        if (!g || (g.developer_id !== u.id && u.role !== 'admin')) return err('forbidden', 'غير مصرح', 403);
        const b = await readJson(req);
        const orientation = ['portrait', 'landscape', 'any'].includes(b?.orientation) ? b.orientation : 'any';
        await env.DB.prepare(`UPDATE games SET title_ar = ?, title_en = ?, description_ar = ?, description_en = ?, category = ?, orientation = ?, updated_at = ? WHERE id = ?`)
          .bind(String(b.titleAr || '').trim().slice(0, 80), String(b.titleEn || '').trim().slice(0, 80), String(b.descriptionAr || '').slice(0, 2000), String(b.descriptionEn || '').slice(0, 2000), b.category || 'arcade', orientation, nowSec(), g.id).run();
        await invalidateCatalogCache(env);
        return json({ ok: true });
      }
      if (devEdit && method === 'DELETE') {
        const g = await env.DB.prepare('SELECT id, developer_id, status FROM games WHERE id = ?').bind(devEdit[1]).first();
        if (!g || (g.developer_id !== u.id && u.role !== 'admin')) return err('forbidden', 'غير مصرح', 403);
        if (g.status === 'live' && u.role !== 'admin') return err('cannot_delete_live', 'لا يمكن حذف لعبة منشورة', 409);
        await env.DB.prepare('DELETE FROM games WHERE id = ?').bind(g.id).run();
        await invalidateCatalogCache(env);
        return json({ ok: true });
      }

      const devPrev = path.match(/^\/api\/dev\/games\/([^/]+)\/preview$/);
      if (devPrev && method === 'GET') {
        const g = await env.DB.prepare('SELECT id, title_ar, developer_id FROM games WHERE id = ?').bind(devPrev[1]).first();
        if (!g || (g.developer_id !== u.id && u.role !== 'admin')) return err('forbidden', 'غير مصرح', 403);
        const reqVid = url.searchParams.get('versionId');
        const v = reqVid
          ? await env.DB.prepare('SELECT id, version_tag FROM game_versions WHERE id = ? AND game_id = ?').bind(reqVid, g.id).first()
          : await env.DB.prepare('SELECT id, version_tag FROM game_versions WHERE game_id = ? ORDER BY created_at DESC LIMIT 1').bind(g.id).first();
        if (!v) return err('no_version', 'لا توجد نسخة مرفوعة بعد', 404);
        const playOrigin = env.PLAY_ORIGIN || 'https://play.elkafi.app';
        return json({ titleAr: g.title_ar, versionTag: v.version_tag, previewUrl: `${playOrigin}/g/${g.id}/${v.id}/index.html?portal=${encodeURIComponent(portalOrigin)}&mode=sandbox&gid=${g.id}&vid=${v.id}` });
      }

      const sub = path.match(/^\/api\/dev\/games\/([^/]+)\/submit$/);
      if (sub && method === 'POST') {
        const g = await env.DB.prepare('SELECT id, developer_id, status FROM games WHERE id = ?').bind(sub[1]).first();
        if (!g || (g.developer_id !== u.id && u.role !== 'admin')) return err('forbidden', 'غير مصرح', 403);
        const b = await readJson(req);
        const ts = nowSec();
        let vid = b?.versionId || (await env.DB.prepare('SELECT id FROM game_versions WHERE game_id = ? ORDER BY created_at DESC LIMIT 1').bind(g.id).first())?.id;
        if (!vid) return err('no_version', 'ارفع ملفات اللعبة أولاً قبل إرسالها للمراجعة', 400);
        await env.DB.prepare(`UPDATE game_versions SET status = 'pending_review', submitted_at = ? WHERE id = ? AND game_id = ?`).bind(ts, vid, g.id).run();
        // Keep game live while a NEW version update is being reviewed!
        if (g.status !== 'live') {
          await env.DB.prepare(`UPDATE games SET status = 'pending_review', updated_at = ? WHERE id = ?`).bind(ts, g.id).run();
        }
        return json({ ok: true, versionId: vid });
      }

      if (path === '/api/dev/earnings' && method === 'GET') {
        const sum = await computeAvailableEarnings(env, u.id);
        const { results: byGame } = await env.DB.prepare(
          `SELECT g.title_ar, COUNT(e.id) AS impressions, COALESCE(SUM(e.dev_share_usd), 0) AS earned_usd
           FROM games g LEFT JOIN earnings_ledger e ON e.game_id = g.id WHERE g.developer_id = ? GROUP BY g.id ORDER BY earned_usd DESC`
        ).bind(u.id).all();
        const { results: payouts } = await env.DB.prepare(
          `SELECT id, amount_usd, method, destination, status, note, created_at FROM payout_requests WHERE developer_id = ? ORDER BY created_at DESC LIMIT 20`
        ).bind(u.id).all();
        return json({
          summary: {
            ...sum,
            revSharePercent: Number(await getSetting(env, 'rev_share_percent', '70')),
            minPayoutUsd: Number(await getSetting(env, 'min_payout_usd', '10'))
          },
          byGame: byGame || [],
          payouts: payouts || []
        });
      }

      if (path === '/api/dev/ai/describe' && method === 'POST') {
        const rl = await rateLimit(env, `ai_desc:${u.id}`, 10, 60);
        if (!rl.ok) return err('rate_limited', 'حاول مجدداً بعد دقيقة', 429);
        const b = await readJson(req);
        const title = String(b?.titleAr || '').trim().slice(0, 80);
        const category = String(b?.category || 'arcade');
        if (!title) return err('invalid', 'اكتب اسم اللعبة أولاً', 400);
        const out = await runWorkersAI(
          env,
          'أنت كاتب محتوى ألعاب عربي محترف. اكتب وصفاً جذاباً ومختصراً للعبة HTML5 بالعربية (3 جمل كحد أقصى) يشمل الفكرة وطريقة اللعب بدون مقدمات.',
          `اسم اللعبة: ${title}\nالتصنيف: ${category}`,
          180
        );
        if (!out.ok) return err('ai_unavailable', out.error, 503);
        return json({ descriptionAr: out.text });
      }

      // V7: AI Rating Reply Suggestion
      if (path === '/api/dev/ai/reply-rating' && method === 'POST') {
        const rl = await rateLimit(env, `ai_rep:${u.id}`, 10, 60);
        if (!rl.ok) return err('rate_limited', 'حاول مجدداً بعد دقيقة', 429);
        const b = await readJson(req);
        const comment = String(b?.comment || '').trim().slice(0, 300);
        const stars = Number(b?.stars || 5);
        const out = await runWorkersAI(
          env,
          'أنت مطور ألعاب عربي ودود ومحترف. اكتب رداً قصيراً ومهذباً (جملة أو جملتين) على تقييم لاعب دون مقدمات.',
          `التقييم: ${stars}/5 نجوم\nتعليق اللاعب: ${comment || '(بدون تعليق)'}`,
          100
        );
        if (!out.ok) return err('ai_unavailable', out.error, 503);
        return json({ reply: out.text });
      }

      // V7: Server-Side Pre-flight Game Readiness Audit (0-100%)
      const devAuditM = path.match(/^\/api\/dev\/games\/([^/]+)\/audit$/);
      if (devAuditM && method === 'GET') {
        const g = await env.DB.prepare('SELECT * FROM games WHERE id = ?').bind(devAuditM[1]).first();
        if (!g || (g.developer_id !== u.id && u.role !== 'admin')) return err('forbidden', 'غير مصرح', 403);
        const v = await env.DB.prepare('SELECT * FROM game_versions WHERE game_id = ? ORDER BY created_at DESC LIMIT 1').bind(g.id).first();
        const checks = [];
        let score = 0;
        const add = (label, ok, weight, hint = '') => { checks.push({ label, ok, hint }); if (ok) score += weight; };
        add('اسم عربي واضح', Boolean(g.title_ar && g.title_ar.length >= 3), 10);
        add('وصف اللعبة (+20 حرف)', Boolean(g.description_ar && g.description_ar.length >= 20), 15, 'أضف وصفاً يشرح طريقة اللعب');
        add('صورة غلاف مرفوعة', Boolean(g.thumbnail_url), 15, 'ارفع صورة غلاف WebP واضحة');
        let hasIndex = false, hasViewport = false, hasSdk = false, fileCount = 0;
        if (v) {
          const prefix = `games/${g.id}/${v.id}/`;
          const listed = await env.GAMES_BUCKET.list({ prefix, limit: 100 }).catch(() => ({ objects: [] }));
          fileCount = (listed.objects || []).length;
          const idxObj = (listed.objects || []).find((o) => o.key.toLowerCase().endsWith('index.html')) || (listed.objects || []).find((o) => o.key.toLowerCase().endsWith('.html'));
          if (idxObj) {
            hasIndex = true;
            try {
              const obj = await env.GAMES_BUCKET.get(idxObj.key);
              const raw = new Uint8Array(await obj.arrayBuffer());
              let txt = '';
              if (raw.length >= 2 && raw[0] === 0x1f && raw[1] === 0x8b && typeof DecompressionStream !== 'undefined') {
                const ds = new DecompressionStream('gzip');
                const w = ds.writable.getWriter(); w.write(raw); w.close();
                txt = await new Response(ds.readable).text();
              } else txt = new TextDecoder().decode(raw);
              hasViewport = /<meta[^>]+viewport/i.test(txt);
              hasSdk = /play-sdk\.js|ElKafiPlaySDK/i.test(txt);
            } catch {}
          }
        }
        add('وجود ملف index.html', hasIndex, 25, 'ارفع ملف index.html رئيسي');
        add('متجاوب للهاتف (meta viewport)', hasViewport, 15, 'أضف وسم viewport داخل <head>');
        add('ربط El-Kafi PlaySDK', hasSdk, 10, 'أضف <script src="https://games.elkafi.app/play-sdk.js"></script>');
        add('حجم الحزمة خفيف (<10MB)', Boolean(v && v.bundle_size_kb > 0 && v.bundle_size_kb < 10240), 10, 'قلل حجم الصور والملفات لسرعة التحميل');
        return json({ score, fileCount, versionTag: v?.version_tag || null, checks });
      }

      // V7: Per-Game Custom Achievements CRUD (for PlaySDK v3.1)
      const devAchM = path.match(/^\/api\/dev\/games\/([^/]+)\/achievements$/);
      if (devAchM && method === 'GET') {
        const g = await env.DB.prepare('SELECT id, developer_id FROM games WHERE id = ?').bind(devAchM[1]).first();
        if (!g || (g.developer_id !== u.id && u.role !== 'admin')) return err('forbidden', 'غير مصرح', 403);
        const { results } = await env.DB.prepare('SELECT * FROM game_achievements WHERE game_id = ? ORDER BY created_at DESC LIMIT 30').bind(g.id).all().catch(() => ({ results: [] }));
        return json({ achievements: results || [] });
      }
      if (devAchM && method === 'POST') {
        const g = await env.DB.prepare('SELECT id, developer_id FROM games WHERE id = ?').bind(devAchM[1]).first();
        if (!g || (g.developer_id !== u.id && u.role !== 'admin')) return err('forbidden', 'غير مصرح', 403);
        const b = await readJson(req);
        const code = String(b?.code || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_').slice(0, 40);
        const title = String(b?.titleAr || '').trim().slice(0, 60);
        if (!code || !title) return err('invalid', 'أدخل الكود الإنجليزي واسم الإنجاز', 400);
        const id = 'ga_' + uid().slice(0, 8);
        await env.DB.prepare(
          `INSERT OR REPLACE INTO game_achievements (id, game_id, code, title_ar, description_ar, icon, xp_reward, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind(id, g.id, code, title, String(b?.descriptionAr || '').slice(0, 140), String(b?.icon || '🏅').slice(0, 8), Math.min(100, Math.max(5, Number(b?.xpReward || 20))), nowSec()).run();
        return json({ ok: true, id, code }, 201);
      }
      const devAchDelM = path.match(/^\/api\/dev\/games\/([^/]+)\/achievements\/([^/]+)$/);
      if (devAchDelM && method === 'DELETE') {
        const g = await env.DB.prepare('SELECT id, developer_id FROM games WHERE id = ?').bind(devAchDelM[1]).first();
        if (!g || (g.developer_id !== u.id && u.role !== 'admin')) return err('forbidden', 'غير مصرح', 403);
        await env.DB.prepare('DELETE FROM game_achievements WHERE id = ? AND game_id = ?').bind(devAchDelM[2], g.id).run();
        return json({ ok: true });
      }

      const devErrM = path.match(/^\/api\/dev\/games\/([^/]+)\/errors$/);
      if (devErrM && method === 'GET') {
        const own = await env.DB.prepare('SELECT id FROM games WHERE id = ? AND developer_id = ?').bind(devErrM[1], u.id).first();
        if (!own && u.role !== 'admin') return err('forbidden', 'غير مصرح', 403);
        const { results } = await env.DB.prepare(
          `SELECT id, message, source, line, occurrences, resolved, last_seen_at FROM game_error_logs WHERE game_id = ? ORDER BY resolved ASC, last_seen_at DESC LIMIT 40`
        ).bind(devErrM[1]).all().catch(() => ({ results: [] }));
        return json({ errors: results || [] });
      }
      if (devErrM && method === 'DELETE') {
        const own = await env.DB.prepare('SELECT id FROM games WHERE id = ? AND developer_id = ?').bind(devErrM[1], u.id).first();
        if (!own && u.role !== 'admin') return err('forbidden', 'غير مصرح', 403);
        await env.DB.prepare('DELETE FROM game_error_logs WHERE game_id = ?').bind(devErrM[1]).run();
        return json({ ok: true });
      }

      const devErrResM = path.match(/^\/api\/dev\/games\/([^/]+)\/errors\/([^/]+)\/resolve$/);
      if (devErrResM && method === 'POST') {
        const own = await env.DB.prepare('SELECT id FROM games WHERE id = ? AND developer_id = ?').bind(devErrResM[1], u.id).first();
        if (!own && u.role !== 'admin') return err('forbidden', 'غير مصرح', 403);
        await env.DB.prepare('UPDATE game_error_logs SET resolved = 1 WHERE id = ? AND game_id = ?').bind(devErrResM[2], devErrResM[1]).run();
        return json({ ok: true });
      }

      // SECURE PAYOUT REQUEST (validates available balance!)
      if (path === '/api/dev/payouts' && method === 'POST') {
        const b = await readJson(req);
        const amt = Number(b?.amountUsd);
        const minPay = Number(await getSetting(env, 'min_payout_usd', '10'));
        const destination = String(b?.destination || '').trim().slice(0, 120);
        if (!Number.isFinite(amt) || amt < minPay || !destination) {
          return err('invalid_payout', `الحد الأدنى للسحب هو $${minPay} مع إدخال وسيلة الاستلام`, 400);
        }
        const sum = await computeAvailableEarnings(env, u.id);
        if (amt > sum.availableUsd + 0.0001) {
          return err('insufficient_balance', `رصيدك المتاح ($${sum.availableUsd.toFixed(2)}) لا يكفي لهذا الطلب`, 400);
        }
        const ts = nowSec();
        await env.DB.prepare(
          `INSERT INTO payout_requests (id, developer_id, amount_usd, method, destination, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'pending', ?, ?)`
        ).bind(uid(), u.id, Math.round(amt * 100) / 100, String(b.method || 'bankily').slice(0, 30), destination, ts, ts).run();
        await notifyUser(env, u.id, 'payout', 'تم استلام طلب السحب', `مبلغ $${amt.toFixed(2)} عبر ${b.method || 'bankily'} قيد المراجعة.`, '/dev');
        await sendAdminWebhook(env, 'طلب سحب أرباح جديد', `المطور: ${u.display_name || u.email}\nالمبلغ: $${amt.toFixed(2)} عبر ${b.method || 'bankily'}`);
        return json({ ok: true });
      }
    }

    // HIDDEN LOCKED ADMIN API (Strictly ADMIN_EMAIL only)
    if (path.startsWith('/api/admin/')) {
      const u = await getSessionUser(req, env);
      if (!u) return err('admin_session_expired', 'انتهت جلسة المشرف — افتح تبويب «حسابي» وسجّل الدخول بحساب الإدارة ثم حدّث الصفحة', 404);
      if (u.role !== 'admin' || !isAdminEmail(u.email, env)) return err('admin_forbidden', 'الحساب الحالي ليس حساب الإدارة الأساسي — سجّل الدخول بحساب المشرف', 404);

      if (path === '/api/admin/overview' && method === 'GET') {
        const [gc, liveC, pc, uc, rev, openReps, pendingDr, pendingPo, openErrs, dailyRows] = await Promise.all([
          env.DB.prepare('SELECT COUNT(*) AS c FROM games').first(),
          env.DB.prepare(`SELECT COUNT(*) AS c FROM games WHERE status = 'live'`).first(),
          env.DB.prepare(`SELECT COUNT(*) AS c FROM game_versions WHERE status = 'pending_review'`).first(),
          env.DB.prepare('SELECT COUNT(*) AS c FROM users').first(),
          env.DB.prepare('SELECT COALESCE(SUM(gross_usd), 0) AS c FROM earnings_ledger').first(),
          env.DB.prepare(`SELECT COUNT(*) AS c FROM game_reports WHERE status = 'open'`).first().catch(() => ({ c: 0 })),
          env.DB.prepare(`SELECT COUNT(*) AS c FROM developer_requests WHERE status = 'pending'`).first().catch(() => ({ c: 0 })),
          env.DB.prepare(`SELECT COUNT(*) AS c FROM payout_requests WHERE status = 'pending'`).first().catch(() => ({ c: 0 })),
          env.DB.prepare(`SELECT COUNT(*) AS c FROM game_error_logs WHERE resolved = 0`).first().catch(() => ({ c: 0 })),
          env.DB.prepare(`SELECT day, plays, scores_submitted, ad_impressions, revenue_usd FROM daily_stats WHERE game_id = '__all__' ORDER BY day DESC LIMIT 14`).all().catch(() => ({ results: [] }))
        ]);
        return json({
          stats: {
            games: gc.c,
            liveGames: liveC.c,
            pendingReviews: pc.c,
            users: uc.c,
            grossRevenueUsd: rev.c,
            openReports: openReps?.c || 0,
            pendingDevRequests: pendingDr?.c || 0,
            pendingPayouts: pendingPo?.c || 0,
            openErrors: openErrs?.c || 0
          },
          daily: (dailyRows.results || []).reverse()
        });
      }

      if (path === '/api/admin/reviews' && method === 'GET') {
        const { results } = await env.DB.prepare(
          `SELECT v.id AS version_id, v.game_id, v.version_tag, v.bundle_size_kb, v.submitted_at, g.title_ar, g.description_ar, g.thumbnail_url, g.status AS game_status, u.email AS developer_email
           FROM game_versions v JOIN games g ON g.id = v.game_id JOIN users u ON u.id = g.developer_id
           WHERE v.status = 'pending_review' ORDER BY v.submitted_at ASC`
        ).all();
        return json({ reviews: results || [] });
      }

      const admPrev = path.match(/^\/api\/admin\/reviews\/([^/]+)\/preview$/);
      if (admPrev && method === 'GET') {
        const row = await env.DB.prepare(`SELECT v.id AS version_id, v.game_id, v.version_tag, g.title_ar FROM game_versions v JOIN games g ON g.id = v.game_id WHERE v.id = ? LIMIT 1`).bind(admPrev[1]).first();
        if (!row) return err('not_found', 'غير موجود', 404);
        const playOrigin = env.PLAY_ORIGIN || 'https://play.elkafi.app';
        return json({ titleAr: row.title_ar, versionTag: row.version_tag, previewUrl: `${playOrigin}/g/${row.game_id}/${row.version_id}/index.html?portal=${encodeURIComponent(portalOrigin)}&mode=sandbox&gid=${row.game_id}&vid=${row.version_id}` });
      }

      const dm = path.match(/^\/api\/admin\/reviews\/([^/]+)\/decision$/);
      if (dm && method === 'POST') {
        const b = await readJson(req);
        if (!['approved', 'changes_requested', 'rejected'].includes(b?.decision)) return err('invalid_decision', 'قرار غير صالح', 400);
        const ver = await env.DB.prepare('SELECT v.id, v.game_id, v.version_tag, g.developer_id, g.title_ar, g.status AS game_status FROM game_versions v JOIN games g ON g.id = v.game_id WHERE v.id = ?').bind(dm[1]).first();
        if (!ver) return err('not_found', 'النسخة غير موجودة', 404);
        const note = String(b.note || '').slice(0, 500);
        const ts = nowSec();
        const stmts = [
          env.DB.prepare('UPDATE game_versions SET status = ? WHERE id = ?').bind(b.decision, ver.id),
          env.DB.prepare(`INSERT INTO game_reviews (id, game_id, version_id, reviewer_id, decision, feedback_note, checklist_json, reviewed_at) VALUES (?, ?, ?, ?, ?, ?, '{}', ?)`).bind(uid(), ver.game_id, ver.id, u.id, b.decision, note, ts)
        ];
        if (b.decision === 'approved') {
          stmts.push(env.DB.prepare(`UPDATE games SET status = 'live', active_version_id = ?, updated_at = ? WHERE id = ?`).bind(ver.id, ts, ver.game_id));
        } else if (ver.game_status !== 'live') {
          stmts.push(env.DB.prepare(`UPDATE games SET status = ?, updated_at = ? WHERE id = ?`).bind(b.decision, ts, ver.game_id));
        }
        await env.DB.batch(stmts);
        await invalidateCatalogCache(env);
        const lbl = b.decision === 'approved' ? 'تمت الموافقة ونشر' : (b.decision === 'changes_requested' ? 'مطلوب تعديل في' : 'تم رفض');
        await notifyUser(env, ver.developer_id, 'review', `${lbl}: ${ver.title_ar} (${ver.version_tag})`, note || 'تحقق من استوديو المطورين للتفاصيل.', '/dev');
        await logAudit(env, u.id, `review_${b.decision}`, 'game_version', ver.id, { gameId: ver.game_id });
        return json({ ok: true });
      }

      // USERS MANAGER
      if (path === '/api/admin/users' && method === 'GET') {
        const q = (url.searchParams.get('q') || '').trim();
        const roleFilter = (url.searchParams.get('role') || '').trim();
        const suspFilter = url.searchParams.get('suspended');
        const sort = (url.searchParams.get('sort') || 'newest').trim();
        const limit = Math.max(1, Math.min(200, Number(url.searchParams.get('limit') || 60)));
        const offset = Math.max(0, Number(url.searchParams.get('offset') || 0));
        const where = [];
        const params = [];
        if (q) { where.push('(email LIKE ? OR display_name LIKE ?)'); params.push(`%${q}%`, `%${q}%`); }
        if (['player', 'dev', 'admin'].includes(roleFilter)) { where.push('role = ?'); params.push(roleFilter); }
        if (suspFilter === '1' || suspFilter === '0') { where.push('is_suspended = ?'); params.push(Number(suspFilter)); }
        const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
        const orderMap = { newest: 'created_at DESC', oldest: 'created_at ASC', xp: 'xp DESC', name: 'display_name ASC' };
        const orderSql = orderMap[sort] || 'created_at DESC';
        const [listRes, cntRes] = await Promise.all([
          env.DB.prepare(`SELECT id, email, display_name, role, xp, is_suspended, created_at FROM users ${whereSql} ORDER BY ${orderSql} LIMIT ? OFFSET ?`).bind(...params, limit, offset).all(),
          env.DB.prepare(`SELECT COUNT(*) AS c FROM users ${whereSql}`).bind(...params).first()
        ]);
        return json({ users: listRes.results || [], total: Number(cntRes?.c || 0), limit, offset });
      }
      if (path === '/api/admin/users/bulk' && method === 'POST') {
        const b = await readJson(req);
        const ids = Array.isArray(b?.ids) ? b.ids.map((x) => String(x || '').trim()).filter(Boolean).slice(0, 100) : [];
        const action = String(b?.action || '');
        if (!ids.length || !['suspend', 'unsuspend', 'make_dev', 'make_player'].includes(action)) {
          return err('invalid', 'اختر مستخدمين وإجراءً صالحاً', 400);
        }
        const ph = ids.map(() => '?').join(',');
        const adminEmail = String(env.ADMIN_EMAIL || '').toLowerCase();
        if (action === 'suspend') {
          await env.DB.prepare(`UPDATE users SET is_suspended = 1 WHERE id IN (${ph}) AND lower(email) != ? AND role != 'admin'`).bind(...ids, adminEmail).run();
          await env.DB.prepare(`DELETE FROM auth_sessions WHERE user_id IN (${ph})`).bind(...ids).run();
        } else if (action === 'unsuspend') {
          await env.DB.prepare(`UPDATE users SET is_suspended = 0 WHERE id IN (${ph})`).bind(...ids).run();
        } else if (action === 'make_dev') {
          await env.DB.prepare(`UPDATE users SET role = 'dev' WHERE id IN (${ph}) AND role != 'admin'`).bind(...ids).run();
        } else if (action === 'make_player') {
          await env.DB.prepare(`UPDATE users SET role = 'player' WHERE id IN (${ph}) AND role != 'admin'`).bind(...ids).run();
        }
        await logAudit(env, u.id, `users_bulk_${action}`, 'user', ids.join(',').slice(0, 100), { count: ids.length, action });
        return json({ ok: true, count: ids.length });
      }
      const admUserDetailsM = path.match(/^\/api\/admin\/users\/([^/]+)\/details$/);
      if (admUserDetailsM && method === 'GET') {
        const uidTarget = admUserDetailsM[1];
        const user = await env.DB.prepare(`SELECT id, email, display_name, role, xp, is_suspended, created_at FROM users WHERE id = ?`).bind(uidTarget).first();
        if (!user) return err('not_found', 'المستخدم غير موجود', 404);
        const [wallet, txRes, streak, sessRes, gamesRes, repsRes, refsRes, notesRes] = await Promise.all([
          env.DB.prepare(`SELECT coins_balance, total_earned, updated_at FROM coin_wallets WHERE user_id = ?`).bind(uidTarget).first().catch(() => null),
          env.DB.prepare(`SELECT id, delta, kind, ref_id, note, created_at FROM coin_transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT 20`).bind(uidTarget).all().catch(() => ({ results: [] })),
          env.DB.prepare(`SELECT current_streak, longest_streak, last_play_day, total_sessions FROM user_streaks WHERE user_id = ?`).bind(uidTarget).first().catch(() => null),
          env.DB.prepare(`SELECT COUNT(*) AS c FROM auth_sessions WHERE user_id = ? AND expires_at > ?`).bind(uidTarget, nowSec()).first().catch(() => ({ c: 0 })),
          env.DB.prepare(`SELECT id, title_ar, status, plays_count, created_at FROM games WHERE developer_id = ? ORDER BY created_at DESC LIMIT 20`).bind(uidTarget).all().catch(() => ({ results: [] })),
          env.DB.prepare(`SELECT id, game_id, reason, status, created_at FROM game_reports WHERE user_id = ? ORDER BY created_at DESC LIMIT 10`).bind(uidTarget).all().catch(() => ({ results: [] })),
          env.DB.prepare(`SELECT r.invitee_id, r.verified, r.created_at, u.display_name FROM referrals r LEFT JOIN users u ON u.id = r.invitee_id WHERE r.inviter_id = ? ORDER BY r.created_at DESC LIMIT 20`).bind(uidTarget).all().catch(() => ({ results: [] })),
          env.DB.prepare(`SELECT n.*, a.email AS author_email FROM admin_notes n LEFT JOIN users a ON a.id = n.author_id WHERE n.target_type = 'user' AND n.target_id = ? ORDER BY n.created_at DESC LIMIT 20`).bind(uidTarget).all().catch(() => ({ results: [] }))
        ]);
        return json({
          user,
          wallet: wallet || { coins_balance: 0, total_earned: 0 },
          transactions: txRes.results || [],
          streak: streak || { current_streak: 0, longest_streak: 0, last_play_day: '', total_sessions: 0 },
          activeSessions: Number(sessRes?.c || 0),
          games: gamesRes.results || [],
          reports: repsRes.results || [],
          referrals: refsRes.results || [],
          notes: notesRes.results || []
        });
      }
      const admUserAdjM = path.match(/^\/api\/admin\/users\/([^/]+)\/adjust-balance$/);
      if (admUserAdjM && method === 'POST') {
        const uidTarget = admUserAdjM[1];
        const target = await env.DB.prepare('SELECT id, email, xp FROM users WHERE id = ?').bind(uidTarget).first();
        if (!target) return err('not_found', 'المستخدم غير موجود', 404);
        const b = await readJson(req);
        const xpDelta = Math.trunc(Number(b?.xpDelta || 0));
        const coinsDelta = Math.trunc(Number(b?.coinsDelta || 0));
        const reason = String(b?.reason || 'تعديل إداري').trim().slice(0, 200);
        if (!xpDelta && !coinsDelta) return err('invalid', 'أدخل قيمة تعديل للـ XP أو الكوينز', 400);
        const ts = nowSec();
        if (xpDelta) {
          await env.DB.prepare('UPDATE users SET xp = MAX(0, xp + ?) WHERE id = ?').bind(xpDelta, uidTarget).run();
        }
        if (coinsDelta) {
          if (coinsDelta > 0) {
            await creditCoins(env, uidTarget, coinsDelta, 'admin_adjust', u.id, reason);
          } else {
            await env.DB.batch([
              env.DB.prepare(`INSERT OR IGNORE INTO coin_wallets (user_id, coins_balance, total_earned, updated_at) VALUES (?, 0, 0, ?)`).bind(uidTarget, ts),
              env.DB.prepare(`UPDATE coin_wallets SET coins_balance = MAX(0, coins_balance + ?), updated_at = ? WHERE user_id = ?`).bind(coinsDelta, ts, uidTarget),
              env.DB.prepare(`INSERT INTO coin_transactions (id, user_id, delta, kind, ref_id, note, created_at) VALUES (?, ?, ?, 'admin_adjust', ?, ?, ?)`).bind(uid(), uidTarget, coinsDelta, u.id, reason, ts)
            ]);
          }
        }
        await logAudit(env, u.id, 'user_adjust_balance', 'user', uidTarget, { xpDelta, coinsDelta, reason });
        const wallet = await env.DB.prepare(`SELECT coins_balance FROM coin_wallets WHERE user_id = ?`).bind(uidTarget).first().catch(() => ({ coins_balance: 0 }));
        const updatedUser = await env.DB.prepare(`SELECT xp FROM users WHERE id = ?`).bind(uidTarget).first();
        return json({ ok: true, xp: Number(updatedUser?.xp || 0), coinsBalance: Number(wallet?.coins_balance || 0) });
      }
      const admUserRevM = path.match(/^\/api\/admin\/users\/([^/]+)\/revoke-sessions$/);
      if (admUserRevM && method === 'POST') {
        const uidTarget = admUserRevM[1];
        const target = await env.DB.prepare('SELECT id FROM users WHERE id = ?').bind(uidTarget).first();
        if (!target) return err('not_found', 'المستخدم غير موجود', 404);
        await env.DB.prepare('DELETE FROM auth_sessions WHERE user_id = ?').bind(uidTarget).run();
        await logAudit(env, u.id, 'user_revoke_sessions', 'user', uidTarget, {});
        return json({ ok: true });
      }
      const admUserM = path.match(/^\/api\/admin\/users\/([^/]+)$/);
      if (admUserM && method === 'PUT') {
        const target = await env.DB.prepare('SELECT id, email, role FROM users WHERE id = ?').bind(admUserM[1]).first();
        if (!target) return err('not_found', 'المستخدم غير موجود', 404);
        if (isAdminEmail(target.email, env)) return err('forbidden', 'لا يمكن تعديل حساب المدير الرئيسي', 403);
        const b = await readJson(req);
        if (b?.role && ['player', 'dev'].includes(b.role)) {
          await env.DB.prepare('UPDATE users SET role = ? WHERE id = ?').bind(b.role, target.id).run();
          if (b.role === 'dev') await unlockAchievement(env, target.id, 'creator');
        }
        if (typeof b?.isSuspended === 'boolean') {
          await env.DB.prepare('UPDATE users SET is_suspended = ? WHERE id = ?').bind(b.isSuspended ? 1 : 0, target.id).run();
          if (b.isSuspended) await env.DB.prepare('DELETE FROM auth_sessions WHERE user_id = ?').bind(target.id).run();
        }
        await logAudit(env, u.id, 'user_update', 'user', target.id, b || {});
        return json({ ok: true });
      }

      // LIVE GAMES MANAGER
      if (path === '/api/admin/games' && method === 'GET') {
        const { results } = await env.DB.prepare(
          `SELECT g.id, g.slug, g.title_ar, g.description_ar, g.category, g.status, g.plays_count, g.max_score_per_sec, g.thumbnail_url, u.display_name AS developer_name,
           (SELECT COUNT(*) FROM game_error_logs e WHERE e.game_id = g.id AND e.resolved = 0) AS open_errors
           FROM games g LEFT JOIN users u ON u.id = g.developer_id ORDER BY g.plays_count DESC LIMIT 120`
        ).all().catch(() => ({ results: [] }));
        return json({ games: results || [] });
      }
      if (path === '/api/admin/games/bulk' && method === 'POST') {
        const b = await readJson(req);
        const ids = Array.isArray(b?.ids) ? b.ids.map((x) => String(x || '').trim()).filter(Boolean).slice(0, 100) : [];
        const action = String(b?.action || '');
        if (!ids.length || !['live', 'suspended', 'feature', 'unfeature'].includes(action)) {
          return err('invalid', 'اختر ألعاباً وإجراءً صالحاً', 400);
        }
        const ph = ids.map(() => '?').join(',');
        const ts = nowSec();
        if (action === 'live' || action === 'suspended') {
          await env.DB.prepare(`UPDATE games SET status = ?, updated_at = ? WHERE id IN (${ph})`).bind(action, ts, ...ids).run();
        } else if (action === 'feature') {
          await env.DB.prepare('INSERT OR REPLACE INTO platform_settings (key, value, updated_at) VALUES (?, ?, ?)').bind('featured_game_id', ids[0], ts).run();
        } else if (action === 'unfeature') {
          await env.DB.prepare(`DELETE FROM platform_settings WHERE key = 'featured_game_id' AND value IN (${ph})`).bind(...ids).run();
        }
        await invalidateCatalogCache(env);
        await logAudit(env, u.id, `games_bulk_${action}`, 'game', ids.join(',').slice(0, 100), { count: ids.length, action });
        return json({ ok: true, count: ids.length });
      }
      const admGameVersM = path.match(/^\/api\/admin\/games\/([^/]+)\/versions$/);
      if (admGameVersM && method === 'GET') {
        const { results } = await env.DB.prepare(
          `SELECT id, game_id, version_tag, status, bundle_size_kb, submitted_at FROM game_versions WHERE game_id = ? ORDER BY submitted_at DESC LIMIT 50`
        ).bind(admGameVersM[1]).all().catch(() => ({ results: [] }));
        return json({ versions: results || [] });
      }
      const admGameM = path.match(/^\/api\/admin\/games\/([^/]+)$/);
      if (admGameM && method === 'PUT') {
        const b = await readJson(req);
        const g = await env.DB.prepare('SELECT id, developer_id, title_ar FROM games WHERE id = ?').bind(admGameM[1]).first();
        if (!g) return err('not_found', 'اللعبة غير موجودة', 404);
        const ts = nowSec();
        if (b?.status && ['live', 'suspended', 'draft'].includes(b.status)) {
          await env.DB.prepare('UPDATE games SET status = ?, updated_at = ? WHERE id = ?').bind(b.status, ts, g.id).run();
          await notifyUser(env, g.developer_id, 'game_status', `تحديث حالة اللعبة: ${g.title_ar}`, `الحالة الحالية: ${b.status === 'live' ? 'منشورة' : (b.status === 'suspended' ? 'موقوفة' : 'مسودة')}`, '/dev');
        }
        if (b?.maxScorePerSec !== undefined) {
          const val = Math.max(10, Math.min(100000, Number(b.maxScorePerSec || 50)));
          await env.DB.prepare('UPDATE games SET max_score_per_sec = ?, updated_at = ? WHERE id = ?').bind(val, ts, g.id).run();
        }
        if (typeof b?.titleAr === 'string' && b.titleAr.trim()) {
          await env.DB.prepare('UPDATE games SET title_ar = ?, updated_at = ? WHERE id = ?').bind(b.titleAr.trim().slice(0, 80), ts, g.id).run();
        }
        if (typeof b?.descriptionAr === 'string') {
          await env.DB.prepare('UPDATE games SET description_ar = ?, updated_at = ? WHERE id = ?').bind(b.descriptionAr.trim().slice(0, 600), ts, g.id).run();
        }
        if (typeof b?.category === 'string' && b.category.trim()) {
          await env.DB.prepare('UPDATE games SET category = ?, updated_at = ? WHERE id = ?').bind(b.category.trim().slice(0, 40), ts, g.id).run();
        }
        if (b?.featured === true) {
          await env.DB.prepare('INSERT OR REPLACE INTO platform_settings (key, value, updated_at) VALUES (?, ?, ?)').bind('featured_game_id', g.id, ts).run();
        }
        await invalidateCatalogCache(env);
        await logAudit(env, u.id, 'game_admin_update', 'game', g.id, b || {});
        return json({ ok: true });
      }
      if (admGameM && method === 'DELETE') {
        await env.DB.prepare('DELETE FROM games WHERE id = ?').bind(admGameM[1]).run();
        await invalidateCatalogCache(env);
        await logAudit(env, u.id, 'game_delete', 'game', admGameM[1], {});
        return json({ ok: true });
      }

      // CHALLENGES MANAGER
      if (path === '/api/admin/challenges' && method === 'GET') {
        const { results } = await env.DB.prepare('SELECT * FROM weekly_challenges ORDER BY created_at DESC LIMIT 30').all().catch(() => ({ results: [] }));
        return json({ challenges: results || [] });
      }
      if (path === '/api/admin/challenges' && method === 'POST') {
        const b = await readJson(req);
        const title = String(b?.titleAr || '').trim().slice(0, 80);
        if (!title) return err('invalid', 'أدخل عنوان التحدي', 400);
        const allowedTypes = ['play_sessions', 'rate_games', 'submit_scores', 'favorites', 'chat_messages'];
        const ctype = allowedTypes.includes(b?.challengeType) ? b.challengeType : 'play_sessions';
        const ts = nowSec();
        const days = Math.max(1, Math.min(90, Number(b?.durationDays || 7)));
        const id = 'ch_' + uid().slice(0, 8);
        await env.DB.prepare(
          `INSERT INTO weekly_challenges (id, game_id, title_ar, description_ar, challenge_type, target_value, xp_reward, starts_at, ends_at, is_active, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`
        ).bind(id, b?.gameId || null, title, String(b?.descriptionAr || '').slice(0, 260), ctype, Math.max(1, Number(b?.targetValue || 3)), Math.max(5, Number(b?.xpReward || 50)), ts, ts + days * 86400, ts).run();
        return json({ ok: true, id }, 201);
      }
      const admChM = path.match(/^\/api\/admin\/challenges\/([^/]+)$/);
      if (admChM && method === 'PUT') {
        const b = await readJson(req);
        await env.DB.prepare('UPDATE weekly_challenges SET is_active = ? WHERE id = ?').bind(b?.isActive ? 1 : 0, admChM[1]).run();
        return json({ ok: true });
      }
      if (admChM && method === 'DELETE') {
        await env.DB.prepare('DELETE FROM weekly_challenges WHERE id = ?').bind(admChM[1]).run();
        return json({ ok: true });
      }

      // NOTIFICATIONS BROADCAST
      if (path === '/api/admin/notifications/broadcast' && method === 'POST') {
        const b = await readJson(req);
        const title = String(b?.title || '').trim().slice(0, 120);
        if (!title) return err('invalid', 'أدخل عنوان الإشعار', 400);
        const bodyTxt = String(b?.body || '').slice(0, 320);
        const link = safeUrl(b?.link || '/home');
        if (b?.userId) {
          await notifyUser(env, String(b.userId), 'admin', title, bodyTxt, link);
          return json({ ok: true, sent: 1 });
        }
        const { results } = await env.DB.prepare('SELECT id FROM users WHERE is_suspended = 0 LIMIT 500').all();
        const ts = nowSec();
        const stmts = (results || []).map((row) =>
          env.DB.prepare(`INSERT INTO user_notifications (id, user_id, kind, title, body, link, is_read, created_at) VALUES (?, ?, 'admin', ?, ?, ?, 0, ?)`)
            .bind(uid(), row.id, title, bodyTxt, link, ts)
        );
        if (stmts.length) await env.DB.batch(stmts);
        return json({ ok: true, sent: stmts.length });
      }

      // DEVELOPER REQUESTS
      if (path === '/api/admin/developer-requests' && method === 'GET') {
        const { results } = await env.DB.prepare(
          `SELECT r.*, u.email, u.display_name FROM developer_requests r JOIN users u ON u.id = r.user_id ORDER BY r.created_at DESC LIMIT 50`
        ).all();
        return json({ requests: results || [] });
      }
      const drm = path.match(/^\/api\/admin\/developer-requests\/([^/]+)$/);
      if (drm && method === 'PUT') {
        const b = await readJson(req);
        if (!['approved', 'rejected'].includes(b?.status)) return err('invalid', 'حالة غير صالحة', 400);
        const r = await env.DB.prepare('SELECT user_id, studio_name FROM developer_requests WHERE id = ?').bind(drm[1]).first();
        if (!r) return err('not_found', 'غير موجود', 404);
        const note = String(b.note || '').slice(0, 300);
        const stmts = [env.DB.prepare('UPDATE developer_requests SET status = ?, admin_note = ?, reviewed_at = ? WHERE id = ?').bind(b.status, note, nowSec(), drm[1])];
        if (b.status === 'approved') stmts.push(env.DB.prepare(`UPDATE users SET role = 'dev' WHERE id = ? AND role = 'player'`).bind(r.user_id));
        await env.DB.batch(stmts);
        if (b.status === 'approved') await unlockAchievement(env, r.user_id, 'creator');
        await notifyUser(env, r.user_id, 'dev_request', b.status === 'approved' ? 'مبروك! تم قبولك كمطور' : 'تحديث بخصوص طلب المطور', note || (b.status === 'approved' ? 'يمكنك الآن رفع ألعابك من استوديو المطورين.' : 'لم تتم الموافقة حالياً.'), b.status === 'approved' ? '/dev' : '/account');
        await logAudit(env, u.id, `dev_request_${b.status}`, 'developer_request', drm[1], {});
        return json({ ok: true });
      }

      // CHAT MODERATION
      if (path === '/api/admin/chat' && method === 'GET') {
        const room = (url.searchParams.get('room') || '').trim();
        const q = (url.searchParams.get('q') || '').trim();
        const limit = Math.max(1, Math.min(200, Number(url.searchParams.get('limit') || 60)));
        const where = [];
        const params = [];
        if (room) { where.push('m.room = ?'); params.push(room); }
        if (q) { where.push('(m.message LIKE ? OR u.display_name LIKE ? OR u.email LIKE ?)'); params.push(`%${q}%`, `%${q}%`, `%${q}%`); }
        const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
        const { results } = await env.DB.prepare(
          `SELECT m.id, m.room, m.message, m.created_at, u.display_name, u.email FROM chat_messages m JOIN users u ON u.id = m.user_id ${whereSql} ORDER BY m.created_at DESC LIMIT ?`
        ).bind(...params, limit).all().catch(() => ({ results: [] }));
        return json({ messages: results || [] });
      }
      if (path === '/api/admin/chat/clear-room' && method === 'DELETE') {
        const b = await readJson(req);
        const room = String(b?.room || '').trim();
        if (!room) return err('invalid', 'حدد اسم الغرفة', 400);
        const res = await env.DB.prepare('DELETE FROM chat_messages WHERE room = ?').bind(room).run();
        await logAudit(env, u.id, 'chat_clear_room', 'chat_room', room, { deleted: res?.meta?.changes || 0 });
        return json({ ok: true, deleted: res?.meta?.changes || 0 });
      }
      const cm = path.match(/^\/api\/admin\/chat\/([^/]+)$/);
      if (cm && method === 'DELETE') {
        await env.DB.prepare('DELETE FROM chat_messages WHERE id = ?').bind(cm[1]).run();
        await logAudit(env, u.id, 'chat_delete', 'chat_message', cm[1], {});
        return json({ ok: true });
      }

      // PAYOUTS
      if (path === '/api/admin/payouts' && method === 'GET') {
        const { results } = await env.DB.prepare(`SELECT p.*, u.display_name, u.email FROM payout_requests p JOIN users u ON u.id = p.developer_id ORDER BY p.created_at DESC LIMIT 50`).all();
        return json({ payouts: results || [] });
      }
      const pm = path.match(/^\/api\/admin\/payouts\/([^/]+)$/);
      if (pm && method === 'PUT') {
        const b = await readJson(req);
        if (!['paid', 'rejected', 'pending'].includes(b?.status)) return err('invalid', 'حالة غير صالحة', 400);
        const po = await env.DB.prepare('SELECT developer_id, amount_usd FROM payout_requests WHERE id = ?').bind(pm[1]).first();
        if (!po) return err('not_found', 'غير موجود', 404);
        const note = String(b.note || '').slice(0, 300);
        await env.DB.prepare('UPDATE payout_requests SET status = ?, note = ?, updated_at = ? WHERE id = ?').bind(b.status, note, nowSec(), pm[1]).run();
        await notifyUser(env, po.developer_id, 'payout', b.status === 'paid' ? 'تم تحويل أرباحك!' : 'تحديث بخصوص طلب السحب', `مبلغ $${po.amount_usd} — ${note || b.status}`, '/dev');
        await logAudit(env, u.id, `payout_${b.status}`, 'payout_request', pm[1], { note });
        return json({ ok: true });
      }

      // ADMIN CRYPTO REQUESTS
      if (path === '/api/admin/crypto/requests' && method === 'GET') {
        const { results } = await env.DB.prepare(
          `SELECT r.*, u.display_name, u.email FROM crypto_requests r LEFT JOIN users u ON u.id = r.user_id ORDER BY r.created_at DESC LIMIT 50`
        ).all().catch(() => ({ results: [] }));
        return json({ ok: true, requests: results || [] });
      }
      const crm = path.match(/^\/api\/admin\/crypto\/requests\/([^/]+)$/);
      if (crm && method === 'PUT') {
        const b = await readJson(req);
        if (!['approved', 'rejected'].includes(b?.status)) return err('invalid', 'حالة غير صالحة', 400);
        const r = await env.DB.prepare('SELECT * FROM crypto_requests WHERE id = ?').bind(crm[1]).first();
        if (!r) return err('not_found', 'الطلب غير موجود', 404);
        if (r.status !== 'pending') return err('already_processed', 'تمت معالجة هذا الطلب مسبقاً', 400);
        const ts = nowSec();
        const note = String(b.note || '').slice(0, 300);
        const stmts = [
          env.DB.prepare('UPDATE crypto_requests SET status = ?, admin_note = ?, updated_at = ? WHERE id = ?').bind(b.status, note, ts, r.id)
        ];
        if (r.kind === 'deposit' && b.status === 'approved') {
          stmts.push(env.DB.prepare(`INSERT INTO coin_wallets (user_id, coins_balance, total_earned, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET coins_balance = coins_balance + excluded.coins_balance, total_earned = total_earned + excluded.total_earned, updated_at = excluded.updated_at`).bind(r.user_id, r.coins, r.coins, ts));
          stmts.push(env.DB.prepare(`INSERT INTO coin_transactions (id, user_id, delta, kind, ref_id, note, created_at) VALUES (?, ?, ?, 'crypto_deposit', ?, ?, ?)`).bind(uid(), r.user_id, r.coins, r.id, `إيداع ${r.currency} (${r.network})`, ts));
        } else if (r.kind === 'withdraw' && b.status === 'rejected') {
          stmts.push(env.DB.prepare(`INSERT INTO coin_wallets (user_id, coins_balance, total_earned, updated_at) VALUES (?, ?, 0, ?) ON CONFLICT(user_id) DO UPDATE SET coins_balance = coins_balance + excluded.coins_balance, updated_at = excluded.updated_at`).bind(r.user_id, r.coins, ts));
          stmts.push(env.DB.prepare(`INSERT INTO coin_transactions (id, user_id, delta, kind, ref_id, note, created_at) VALUES (?, ?, ?, 'crypto_refund', ?, ?, ?)`).bind(uid(), r.user_id, r.coins, r.id, `استرداد سحب مرفوض ${r.currency}`, ts));
        }
        await env.DB.batch(stmts);
        await notifyUser(env, r.user_id, 'crypto', b.status === 'approved' ? 'تمت الموافقة على طلب العملات المشفرة' : 'تم رفض طلب العملات المشفرة', `${r.kind === 'deposit' ? 'إيداع' : 'سحب'} ${r.coins} كوينز (${r.currency})`, '/shop');
        return json({ ok: true });
      }

      // SETTINGS
      if (path === '/api/admin/settings' && method === 'GET') {
        const { results } = await env.DB.prepare('SELECT key, value FROM platform_settings').all();
        return json({ settings: Object.fromEntries((results || []).map((r) => [r.key, r.value])) });
      }
      if (path === '/api/admin/settings' && (method === 'PUT' || method === 'POST')) {
        const b = await readJson(req); const ts = nowSec(); const stmts = [];
        const allowedKeys = [
          'ads_enabled', 'midgame_cooldown_sec', 'max_bundle_mb', 'maintenance_mode',
          'rev_share_percent', 'ecpm_midgame_usd', 'ecpm_rewarded_usd', 'min_payout_usd',
          'featured_game_id', 'announcement_text', 'feature_flags', 'adsense_client_id', 'google_client_id',
          'ad_daily_cap_per_session', 'allow_public_registration',
          'discord_webhook_url', 'telegram_bot_token', 'telegram_chat_id', 'telegram_tournaments_chat_id', 'telegram_login_bot_token', 'telegram_login_bot_username', 'embeds_enabled',
          'resend_api_key', 'from_email', 'adgem_app_id', 'adgem_postback_secret',
          'mru_per_usd', 'referral_bonus_coins', 'referral_invitee_coins', 'tip_platform_fee_pct',
          'pay_bankily_number', 'pay_sedad_number', 'pay_masrvi_number', 'monthly_reward_budget_mru'
        ];
        for (const k of allowedKeys) {
          if (!b || !(k in b)) continue;
          let val = String(b[k] ?? '').trim();
          if ((k === 'telegram_bot_token' || k === 'telegram_login_bot_token' || k === 'resend_api_key' || k === 'adgem_postback_secret') && val === '***REDACTED***') continue;
          if (k === 'telegram_chat_id' || k === 'telegram_tournaments_chat_id') {
            const m = val.match(/^https?:\/\/(?:t|telegram)\.me\/([A-Za-z0-9_]+)\/?$/i);
            if (m) val = '@' + m[1];
          }
          stmts.push(env.DB.prepare('INSERT OR REPLACE INTO platform_settings (key, value, updated_at) VALUES (?, ?, ?)').bind(k, val, ts));
        }
        if (stmts.length) await env.DB.batch(stmts);
        await invalidateCatalogCache(env);
        return json({ ok: true });
      }

      // ADMIN WEBHOOK TEST
      if (path === '/api/admin/webhook/test' && method === 'POST') {
        const res = await sendAdminWebhook(env, 'اختبار التنبيهات', 'تم ربط تنبيهات الكافي للألعاب بنجاح! ✅');
        return json({ ok: true, sent: res.sent });
      }

      // ADMIN TELEGRAM ONE-CLICK WEBHOOK + COMMANDS SETUP
      if (path === '/api/admin/telegram/setup-webhook' && method === 'POST') {
        const token = String(await getSetting(env, 'telegram_bot_token', '')).trim();
        if (!isValidTgToken(token)) return err('invalid_token', 'احفظ رمز Telegram Bot Token الصحيح في الإعدادات أولاً', 400);
        const me = await tgApi(token, 'getMe', {});
        if (!me || !me.ok) return err('tg_error', 'تعذر التحقق من البوت — تأكد من صحة التوكن', 400);
        let secret = await getSetting(env, 'telegram_webhook_secret', '');
        if (!secret || secret.length < 24) {
          secret = toHex(crypto.getRandomValues(new Uint8Array(20)));
          await env.DB.prepare('INSERT OR REPLACE INTO platform_settings (key, value, updated_at) VALUES (?, ?, ?)').bind('telegram_webhook_secret', secret, nowSec()).run();
        }
        const webhookUrl = `${portalOrigin}/api/telegram/webhook/${secret}`;
        const setRes = await tgApi(token, 'setWebhook', { url: webhookUrl, allowed_updates: ['message'] });
        if (!setRes || !setRes.ok) return err('tg_webhook_failed', setRes?.description || 'تعذر تفعيل الـ Webhook في تلجرام', 400);
        if (me.result?.username) {
          await env.DB.prepare('INSERT OR REPLACE INTO platform_settings (key, value, updated_at) VALUES (?, ?, ?)').bind('telegram_bot_username', me.result.username, nowSec()).run().catch(() => {});
        }
        await tgApi(token, 'setMyCommands', {
          commands: [
            { command: 'tournaments', description: 'عرض البطولات النشطة' },
            { command: 'top', description: 'أفضل اللاعبين في المنصة' },
            { command: 'games', description: 'أشهر الألعاب المتاحة' },
            { command: 'me', description: 'إحصائياتك وترتيبك' },
            { command: 'wallet', description: 'رصيد الكوينز ورابط الدعوة' },
            { command: 'rewards', description: 'متجر الجوائز والاستبدال' },
            { command: 'link', description: 'ربط حسابك برمز من المنصة' },
            { command: 'unlink', description: 'إلغاء ربط حسابك' },
            { command: 'chatid', description: 'معرفة معرّف هذه المحادثة' }
          ]
        }).catch(() => {});
        await tgApi(token, 'setChatMenuButton', {
          menu_button: { type: 'web_app', text: '🎮 العب', web_app: { url: `${portalOrigin}/home` } }
        }).catch(() => {});
        return json({ ok: true, botUsername: me.result?.username || '', botName: me.result?.first_name || '' });
      }

      // ADMIN TOURNAMENTS CRUD
      if (path === '/api/admin/tournaments' && method === 'GET') {
        const { results } = await env.DB.prepare(
          `SELECT t.*, g.title_ar AS game_title,
           (SELECT COUNT(*) FROM tournament_entries e WHERE e.tournament_id = t.id) AS players_count
           FROM tournaments t LEFT JOIN games g ON g.id = t.game_id ORDER BY t.created_at DESC LIMIT 30`
        ).all().catch(() => ({ results: [] }));
        return json({ tournaments: results || [] });
      }
      if (path === '/api/admin/tournaments' && method === 'POST') {
        const b = await readJson(req);
        const title = String(b?.titleAr || '').trim().slice(0, 90);
        const gameId = String(b?.gameId || '').trim();
        if (!title || !gameId) return err('invalid', 'اختر اللعبة وأدخل عنوان البطولة', 400);
        const gameRow = await env.DB.prepare('SELECT title_ar FROM games WHERE id = ?').bind(gameId).first().catch(() => null);
        const ts = nowSec();
        const days = Math.max(1, Math.min(60, Number(b?.durationDays || 7)));
        const endsAt = ts + days * 86400;
        const xpReward = Math.max(10, Number(b?.xpReward || 150));
        const prizeText = String(b?.prizeText || '').slice(0, 120);
        const id = 'trn_' + uid().slice(0, 8);
        await env.DB.prepare(
          `INSERT INTO tournaments (id, game_id, title_ar, description_ar, prize_text, xp_reward, starts_at, ends_at, status, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', ?)`
        ).bind(id, gameId, title, String(b?.descriptionAr || '').slice(0, 300), prizeText, xpReward, ts, endsAt, ts).run();
        let telegramSent = false;
        if (b?.announceTelegram !== false) {
          const tgRes = await sendTournamentTelegram(env, 'created', { id, game_id: gameId, title_ar: title, prize_text: prizeText, xp_reward: xpReward, ends_at: endsAt }, { gameTitle: gameRow?.title_ar || '' });
          telegramSent = Boolean(tgRes && tgRes.ok);
        }
        return json({ ok: true, id, telegramSent }, 201);
      }
      const admTrnAnnM = path.match(/^\/api\/admin\/tournaments\/([^/]+)\/announce$/);
      if (admTrnAnnM && method === 'POST') {
        const trn = await env.DB.prepare(`SELECT t.*, g.title_ar AS game_title FROM tournaments t LEFT JOIN games g ON g.id = t.game_id WHERE t.id = ?`).bind(admTrnAnnM[1]).first();
        if (!trn) return err('not_found', 'البطولة غير موجودة', 404);
        const [cnt, topRes] = await Promise.all([
          env.DB.prepare('SELECT COUNT(*) AS c FROM tournament_entries WHERE tournament_id = ?').bind(trn.id).first().catch(() => ({ c: 0 })),
          env.DB.prepare(`SELECT e.best_score, u.display_name FROM tournament_entries e JOIN users u ON u.id = e.user_id WHERE e.tournament_id = ? ORDER BY e.best_score DESC LIMIT 5`).bind(trn.id).all().catch(() => ({ results: [] }))
        ]);
        const tgRes = await sendTournamentTelegram(env, 'reminder', trn, { gameTitle: trn.game_title, playersCount: cnt?.c || 0, top: topRes.results || [] });
        if (!tgRes || !tgRes.ok) return err('tg_failed', tgRes?.description || 'تأكد من حفظ Telegram Bot Token وChat ID في الإعدادات', 400);
        return json({ ok: true });
      }
      const admTrnEndM = path.match(/^\/api\/admin\/tournaments\/([^/]+)\/end$/);
      if (admTrnEndM && method === 'POST') {
        const trn = await env.DB.prepare(`SELECT t.*, g.title_ar AS game_title FROM tournaments t LEFT JOIN games g ON g.id = t.game_id WHERE t.id = ?`).bind(admTrnEndM[1]).first();
        if (!trn) return err('not_found', 'البطولة غير موجودة', 404);
        if (trn.status === 'ended') return err('already_ended', 'البطولة منتهية بالفعل', 400);
        await env.DB.prepare(`UPDATE tournaments SET status = 'ended', ends_at = ? WHERE id = ?`).bind(nowSec(), trn.id).run();
        const { results: winners } = await env.DB.prepare(
          `SELECT e.user_id, e.best_score, u.display_name FROM tournament_entries e JOIN users u ON u.id = e.user_id WHERE e.tournament_id = ? ORDER BY e.best_score DESC LIMIT 3`
        ).bind(trn.id).all().catch(() => ({ results: [] }));
        const mults = [1, 0.6, 0.4];
        const medals = ['🥇 المركز الأول', '🥈 المركز الثاني', '🥉 المركز الثالث'];
        const awardedWinners = [];
        for (let i = 0; i < (winners || []).length; i++) {
          const w = winners[i];
          const xp = Math.max(15, Math.round(Number(trn.xp_reward || 150) * mults[i]));
          const coins = Math.max(10, Math.round(xp * 0.5));
          await env.DB.prepare('UPDATE users SET xp = xp + ? WHERE id = ?').bind(xp, w.user_id).run().catch(() => {});
          await creditCoins(env, w.user_id, coins, 'tournament', trn.id, `${medals[i]} في ${trn.title_ar}`);
          await notifyUser(env, w.user_id, 'tournament', `${medals[i]} في ${trn.title_ar}!`, `حصلت على +${xp} XP و +${coins} كوينز بنتيجة ${w.best_score} نقطة!`, `/account`);
          awardedWinners.push({ ...w, xp, coins });
        }
        await sendTournamentTelegram(env, 'ended', trn, { gameTitle: trn.game_title, winners: awardedWinners });
        await logAudit(env, u.id, 'tournament_end', 'tournament', trn.id, { winnersCount: awardedWinners.length });
        return json({ ok: true, winners: awardedWinners });
      }
      const admTrnDelM = path.match(/^\/api\/admin\/tournaments\/([^/]+)$/);
      if (admTrnDelM && method === 'DELETE') {
        await env.DB.batch([
          env.DB.prepare('DELETE FROM tournament_entries WHERE tournament_id = ?').bind(admTrnDelM[1]),
          env.DB.prepare('DELETE FROM tournaments WHERE id = ?').bind(admTrnDelM[1])
        ]);
        return json({ ok: true });
      }

      // AI MODERATION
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

      // ADS MANAGER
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
        const placement = ALLOWED_AD_PLACEMENTS.has(b?.placement) ? b.placement : 'banner_home';
        const id = uid();
        await env.DB.prepare(
          `INSERT INTO custom_ads (id, title, description, image_url, cta_text, cta_url, ad_type, placement, html_code, is_active, impressions, clicks, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 0, ?)`
        ).bind(
          id, title, String(b?.description || '').slice(0, 260), safeUrl(b?.imageUrl),
          String(b?.ctaText || 'زيارة الرابط').slice(0, 40), safeUrl(b?.ctaUrl),
          adType, placement, String(b?.htmlCode || '').slice(0, 4000), nowSec()
        ).run();
        await logAudit(env, u.id, 'ad_create', 'custom_ad', id, { title, adType, placement });
        return json({ ok: true, id }, 201);
      }
      const adIdM = path.match(/^\/api\/admin\/ads\/([^/]+)$/);
      if (adIdM && method === 'PUT') {
        const b = await readJson(req);
        const existing = await env.DB.prepare('SELECT id FROM custom_ads WHERE id = ?').bind(adIdM[1]).first();
        if (!existing) return err('not_found', 'الإعلان غير موجود', 404);
        const sets = [];
        const params = [];
        if (typeof b?.title === 'string' && b.title.trim()) { sets.push('title = ?'); params.push(b.title.trim().slice(0, 100)); }
        if (typeof b?.description === 'string') { sets.push('description = ?'); params.push(b.description.slice(0, 260)); }
        if (typeof b?.placement === 'string' && ALLOWED_AD_PLACEMENTS.has(b.placement)) { sets.push('placement = ?'); params.push(b.placement); }
        if (typeof b?.ctaText === 'string') { sets.push('cta_text = ?'); params.push(b.ctaText.slice(0, 40)); }
        if (typeof b?.ctaUrl === 'string') { sets.push('cta_url = ?'); params.push(safeUrl(b.ctaUrl)); }
        if (typeof b?.imageUrl === 'string') { sets.push('image_url = ?'); params.push(safeUrl(b.imageUrl)); }
        if (typeof b?.htmlCode === 'string') { sets.push('html_code = ?'); params.push(b.htmlCode.slice(0, 4000)); }
        if (typeof b?.isActive === 'boolean') { sets.push('is_active = ?'); params.push(b.isActive ? 1 : 0); }
        if (!sets.length) return err('invalid', 'لا توجد حقول للتحديث', 400);
        await env.DB.prepare(`UPDATE custom_ads SET ${sets.join(', ')} WHERE id = ?`).bind(...params, adIdM[1]).run();
        await logAudit(env, u.id, 'ad_update', 'custom_ad', adIdM[1], b || {});
        return json({ ok: true });
      }
      if (adIdM && method === 'DELETE') {
        await env.DB.prepare('DELETE FROM custom_ads WHERE id = ?').bind(adIdM[1]).run();
        return json({ ok: true });
      }

      // REPORTS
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

      // BACKUP EXPORT (excludes passwords/session tokens!)
      if (path === '/api/admin/backup' && method === 'GET') {
        const [games, users, devReqs, payouts, settings, reports, challenges, scores] = await Promise.all([
          env.DB.prepare('SELECT id, slug, title_ar, category, status, plays_count, developer_id, created_at FROM games').all().catch(() => ({ results: [] })),
          env.DB.prepare('SELECT id, email, display_name, role, xp, is_suspended, created_at FROM users').all().catch(() => ({ results: [] })),
          env.DB.prepare('SELECT * FROM developer_requests').all().catch(() => ({ results: [] })),
          env.DB.prepare('SELECT * FROM payout_requests').all().catch(() => ({ results: [] })),
          env.DB.prepare('SELECT * FROM platform_settings').all().catch(() => ({ results: [] })),
          env.DB.prepare('SELECT * FROM game_reports').all().catch(() => ({ results: [] })),
          env.DB.prepare('SELECT * FROM weekly_challenges').all().catch(() => ({ results: [] })),
          env.DB.prepare('SELECT * FROM game_best_scores LIMIT 500').all().catch(() => ({ results: [] }))
        ]);
        return new Response(JSON.stringify({
          exportedAt: new Date().toISOString(),
          version: 'v6',
          games: games.results || [],
          users: users.results || [],
          developer_requests: devReqs.results || [],
          payout_requests: payouts.results || [],
          platform_settings: (settings.results || []).map((s) => (
            ['telegram_bot_token', 'telegram_login_bot_token', 'telegram_webhook_secret', 'discord_webhook_url'].includes(s.key)
              ? { ...s, value: s.value ? '***REDACTED***' : '' }
              : s
          )),
          game_reports: reports.results || [],
          weekly_challenges: challenges.results || [],
          game_best_scores: scores.results || []
        }, null, 2), {
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Content-Disposition': 'attachment; filename="elkafi-games-v6-backup.json"',
            'Cache-Control': 'no-store'
          }
        });
      }

      // V10: ADMIN ECONOMY (Rewards Store, Redemptions, Local Sponsors & Real Settlements)
      if (path === '/api/admin/economy/summary' && method === 'GET') {
        const [coinsRow, pendRed, pendSpn, spnRev, tipSum] = await Promise.all([
          env.DB.prepare('SELECT COALESCE(SUM(coins_balance), 0) AS c FROM coin_wallets').first().catch(() => ({ c: 0 })),
          env.DB.prepare(`SELECT COUNT(*) AS c FROM reward_redemptions WHERE status = 'pending'`).first().catch(() => ({ c: 0 })),
          env.DB.prepare(`SELECT COUNT(*) AS c FROM sponsor_orders WHERE status = 'pending'`).first().catch(() => ({ c: 0 })),
          env.DB.prepare(`SELECT COALESCE(SUM(amount_mru), 0) AS s FROM sponsor_orders WHERE status = 'approved'`).first().catch(() => ({ s: 0 })),
          env.DB.prepare('SELECT COALESCE(SUM(coins_amount), 0) AS c FROM game_tips').first().catch(() => ({ c: 0 }))
        ]);
        return json({
          totalCoins: Number(coinsRow?.c || 0),
          pendingRedemptions: Number(pendRed?.c || 0),
          pendingSponsors: Number(pendSpn?.c || 0),
          approvedSponsorMru: Number(spnRev?.s || 0),
          totalTipCoins: Number(tipSum?.c || 0)
        });
      }
      if (path === '/api/admin/rewards' && method === 'GET') {
        const { results } = await env.DB.prepare('SELECT * FROM reward_items ORDER BY coin_cost ASC').all().catch(() => ({ results: [] }));
        return json({ items: results || [] });
      }
      if (path === '/api/admin/rewards' && method === 'POST') {
        const b = await readJson(req);
        const titleAr = String(b?.titleAr || '').trim().slice(0, 80);
        const kind = ['cosmetic', 'mobile_credit', 'cash_payout', 'vip'].includes(b?.kind) ? b.kind : 'cosmetic';
        const coinCost = Math.max(10, Math.floor(Number(b?.coinCost || 100)));
        if (!titleAr) return err('invalid', 'أدخل اسم الجائزة', 400);
        const id = 'rw_' + uid().slice(0, 8);
        await env.DB.prepare(
          `INSERT INTO reward_items (id, title_ar, description_ar, kind, coin_cost, mru_value, stock, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)`
        ).bind(id, titleAr, String(b?.descriptionAr || '').slice(0, 200), kind, coinCost, Math.max(0, Math.floor(Number(b?.mruValue || 0))), b?.stock === '' || b?.stock === undefined ? -1 : Math.floor(Number(b.stock)), nowSec()).run();
        return json({ ok: true, id }, 201);
      }
      const admRwM = path.match(/^\/api\/admin\/rewards\/([^/]+)$/);
      if (admRwM && method === 'PUT') {
        const b = await readJson(req);
        const existing = await env.DB.prepare('SELECT id FROM reward_items WHERE id = ?').bind(admRwM[1]).first();
        if (!existing) return err('not_found', 'الجائزة غير موجودة', 404);
        const sets = [];
        const params = [];
        if (typeof b?.titleAr === 'string' && b.titleAr.trim()) { sets.push('title_ar = ?'); params.push(b.titleAr.trim().slice(0, 80)); }
        if (typeof b?.descriptionAr === 'string') { sets.push('description_ar = ?'); params.push(b.descriptionAr.slice(0, 200)); }
        if (typeof b?.kind === 'string' && ['cosmetic', 'mobile_credit', 'cash_payout', 'vip'].includes(b.kind)) { sets.push('kind = ?'); params.push(b.kind); }
        if (b?.coinCost !== undefined) { sets.push('coin_cost = ?'); params.push(Math.max(10, Math.floor(Number(b.coinCost || 100)))); }
        if (b?.mruValue !== undefined) { sets.push('mru_value = ?'); params.push(Math.max(0, Math.floor(Number(b.mruValue || 0)))); }
        if (b?.stock !== undefined) { sets.push('stock = ?'); params.push(b.stock === '' || b.stock === null ? -1 : Math.floor(Number(b.stock))); }
        if (typeof b?.isActive === 'boolean') { sets.push('is_active = ?'); params.push(b.isActive ? 1 : 0); }
        if (!sets.length) return err('invalid', 'لا توجد حقول للتحديث', 400);
        await env.DB.prepare(`UPDATE reward_items SET ${sets.join(', ')} WHERE id = ?`).bind(...params, admRwM[1]).run();
        await logAudit(env, u.id, 'reward_update', 'reward_item', admRwM[1], b || {});
        return json({ ok: true });
      }
      if (admRwM && method === 'DELETE') {
        await env.DB.prepare('DELETE FROM reward_items WHERE id = ?').bind(admRwM[1]).run();
        return json({ ok: true });
      }
      if (path === '/api/admin/redemptions' && method === 'GET') {
        const { results } = await env.DB.prepare(
          `SELECT r.*, u.display_name, u.email FROM reward_redemptions r LEFT JOIN users u ON u.id = r.user_id ORDER BY r.created_at DESC LIMIT 60`
        ).all().catch(() => ({ results: [] }));
        return json({ redemptions: results || [] });
      }
      const admRdmM = path.match(/^\/api\/admin\/redemptions\/([^/]+)\/decision$/);
      if (admRdmM && method === 'POST') {
        const b = await readJson(req);
        if (!['approved', 'rejected'].includes(b?.status)) return err('invalid', 'قرار غير صالح', 400);
        const r = await env.DB.prepare('SELECT * FROM reward_redemptions WHERE id = ?').bind(admRdmM[1]).first();
        if (!r) return err('not_found', 'الطلب غير موجود', 404);
        if (r.status !== 'pending') return err('already_processed', 'تمت معالجة هذا الطلب مسبقاً', 400);
        const note = String(b?.note || '').trim().slice(0, 200);
        const ts = nowSec();
        await env.DB.prepare('UPDATE reward_redemptions SET status = ?, admin_note = ?, updated_at = ? WHERE id = ?').bind(b.status, note, ts, r.id).run();
        if (b.status === 'rejected') {
          await creditCoins(env, r.user_id, r.coin_cost, 'refund', r.id, `استرجاع طلب مرفوض: ${r.item_title}`);
          await env.DB.prepare('UPDATE reward_items SET stock = stock + 1 WHERE id = ? AND stock >= 0').bind(r.item_id).run().catch(() => {});
          await notifyUser(env, r.user_id, 'reward', `تم رفض طلب «${r.item_title}» وإرجاع الكوينز`, note || `أُعيد ${r.coin_cost} كوينز لمحفظتك.`, '/account');
        } else {
          await notifyUser(env, r.user_id, 'reward', `✅ تم تنفيذ جائزتك «${r.item_title}»!`, note || 'شكراً لتفاعلك في الكافي للألعاب.', '/account');
        }
        await logAudit(env, u.id, `redemption_${b.status}`, 'redemption', r.id, { note });
        return json({ ok: true });
      }
      if (path === '/api/admin/sponsors' && method === 'GET') {
        const { results } = await env.DB.prepare('SELECT * FROM sponsor_orders ORDER BY created_at DESC LIMIT 60').all().catch(() => ({ results: [] }));
        return json({ orders: results || [] });
      }
      const admSpnM = path.match(/^\/api\/admin\/sponsors\/([^/]+)\/decision$/);
      if (admSpnM && method === 'POST') {
        const b = await readJson(req);
        if (!['approved', 'rejected'].includes(b?.status)) return err('invalid', 'قرار غير صالح', 400);
        const o = await env.DB.prepare('SELECT * FROM sponsor_orders WHERE id = ?').bind(admSpnM[1]).first();
        if (!o) return err('not_found', 'الطلب غير موجود', 404);
        if (o.status !== 'pending') return err('already_processed', 'تمت معالجة الطلب مسبقاً', 400);
        const note = String(b?.note || '').trim().slice(0, 200);
        const ts = nowSec();
        await env.DB.prepare('UPDATE sponsor_orders SET status = ?, admin_note = ?, reviewed_at = ? WHERE id = ?').bind(b.status, note, ts, o.id).run();
        if (b.status === 'approved' && (o.package_type === 'banner_home' || o.package_type === 'interstitial')) {
          await env.DB.prepare(
            `INSERT INTO custom_ads (id, title, description, image_url, cta_text, cta_url, ad_type, placement, html_code, is_active, impressions, clicks, created_at)
             VALUES (?, ?, ?, ?, 'زيارة الرابط', ?, 'image', ?, '', 1, 0, 0, ?)`
          ).bind('ad_' + uid().slice(0, 8), o.title, o.description || `برعاية ${o.advertiser_name}`, o.image_url || '', o.target_url || '', o.package_type, ts).run();
        } else if (b.status === 'approved' && o.package_type === 'tournament_sponsor') {
          const pickedGame = b?.gameId
            ? await env.DB.prepare('SELECT id, title_ar FROM games WHERE id = ? AND status = \'live\'').bind(String(b.gameId)).first()
            : await env.DB.prepare('SELECT id, title_ar FROM games WHERE status = \'live\' ORDER BY plays_count DESC LIMIT 1').first();
          if (pickedGame) {
            const trnId = 'trn_' + uid().slice(0, 8);
            const endsAt = ts + 7 * 86400;
            const prizeText = o.description || `برعاية ${o.advertiser_name}`;
            await env.DB.prepare(
              `INSERT INTO tournaments (id, game_id, title_ar, description_ar, prize_text, xp_reward, starts_at, ends_at, status, created_at)
               VALUES (?, ?, ?, ?, ?, 200, ?, ?, 'active', ?)`
            ).bind(trnId, pickedGame.id, o.title, `بطولة برعاية ${o.advertiser_name}`, prizeText, ts, endsAt, ts).run();
            await sendTournamentTelegram(env, 'created', { id: trnId, game_id: pickedGame.id, title_ar: o.title, prize_text: prizeText, xp_reward: 200, ends_at: endsAt }, { gameTitle: pickedGame.title_ar });
          }
        }
        await logAudit(env, u.id, `sponsor_${b.status}`, 'sponsor_order', o.id, { amountMru: o.amount_mru, note });
        return json({ ok: true });
      }
      const admSpnIdM = path.match(/^\/api\/admin\/sponsors\/([^/]+)$/);
      if (admSpnIdM && method === 'DELETE') {
        await env.DB.prepare('DELETE FROM sponsor_orders WHERE id = ?').bind(admSpnIdM[1]).run();
        await logAudit(env, u.id, 'sponsor_deleted', 'sponsor_order', admSpnIdM[1], {});
        return json({ ok: true });
      }
      if (admSpnIdM && method === 'PUT') {
        const b = await readJson(req);
        const sets = []; const params = [];
        if (b?.title != null) { sets.push('title = ?'); params.push(String(b.title).trim().slice(0, 120)); }
        if (b?.description != null) { sets.push('description = ?'); params.push(String(b.description).trim().slice(0, 300)); }
        if (b?.targetUrl != null) { sets.push('target_url = ?'); params.push(String(b.targetUrl).trim().slice(0, 500)); }
        if (b?.imageUrl != null) { sets.push('image_url = ?'); params.push(String(b.imageUrl).trim().slice(0, 500)); }
        if (b?.amountMru != null) { sets.push('amount_mru = ?'); params.push(Math.max(0, Number(b.amountMru || 0))); }
        if (b?.adminNote != null) { sets.push('admin_note = ?'); params.push(String(b.adminNote).trim().slice(0, 200)); }
        if (!sets.length) return err('no_changes', 'لا توجد تعديلات', 400);
        await env.DB.prepare(`UPDATE sponsor_orders SET ${sets.join(', ')} WHERE id = ?`).bind(...params, admSpnIdM[1]).run();
        await logAudit(env, u.id, 'sponsor_updated', 'sponsor_order', admSpnIdM[1], {});
        return json({ ok: true });
      }
      if (path === '/api/admin/settlements' && method === 'GET') {
        const { results } = await env.DB.prepare('SELECT * FROM revenue_settlements ORDER BY created_at DESC LIMIT 24').all().catch(() => ({ results: [] }));
        return json({ settlements: results || [] });
      }
      if (path === '/api/admin/settlements' && method === 'POST') {
        const b = await readJson(req);
        const periodMonth = String(b?.periodMonth || new Date().toISOString().slice(0, 7)).trim().slice(0, 12);
        const realRevenue = Number(b?.realRevenueUsd || 0);
        if (!Number.isFinite(realRevenue) || realRevenue <= 0) return err('invalid_amount', 'أدخل صافي الإيراد الحقيقي المحصّل بالدولار', 400);
        const sharePct = Math.min(90, Math.max(0, Number(await getSetting(env, 'rev_share_percent', '70')))) / 100;
        const devPool = Math.round(realRevenue * sharePct * 100) / 100;
        const platformUsd = Math.round((realRevenue - devPool) * 100) / 100;
        const { results: weights } = await env.DB.prepare(
          `SELECT developer_id, SUM(plays_count) AS w FROM games WHERE status = 'live' GROUP BY developer_id HAVING w > 0`
        ).all().catch(() => ({ results: [] }));
        const totalWeight = (weights || []).reduce((s, r) => s + Number(r.w || 0), 0);
        const sid = 'stl_' + uid().slice(0, 8);
        const ts = nowSec();
        const stmts = [
          env.DB.prepare(`INSERT INTO revenue_settlements (id, period_month, real_revenue_usd, dev_pool_usd, platform_usd, distributed_devs, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
            .bind(sid, periodMonth, realRevenue, devPool, platformUsd, (weights || []).length, String(b?.notes || '').slice(0, 200), ts)
        ];
        if (totalWeight > 0 && devPool > 0) {
          for (const w of weights) {
            const devAmt = Math.round((devPool * (Number(w.w) / totalWeight)) * 100) / 100;
            if (devAmt > 0) {
              stmts.push(env.DB.prepare(`INSERT INTO developer_confirmed_earnings (id, developer_id, settlement_id, amount_usd, source_type, note, created_at) VALUES (?, ?, ?, ?, 'settlement', ?, ?)`)
                .bind(uid(), w.developer_id, sid, devAmt, `تسوية ${periodMonth}`, ts));
            }
          }
        }
        await env.DB.batch(stmts);
        for (const w of weights || []) {
          const devAmt = totalWeight > 0 ? Math.round((devPool * (Number(w.w) / totalWeight)) * 100) / 100 : 0;
          if (devAmt > 0) await notifyUser(env, w.developer_id, 'payout', `💰 تم إضافة $${devAmt.toFixed(2)} إلى رصيدك المؤكد`, `تسوية أرباح شهر ${periodMonth} جاهزة للسحب عبر بنكيلي/سداد/مصرفي.`, '/dev');
        }
        await logAudit(env, u.id, 'revenue_settlement', 'settlement', sid, { periodMonth, realRevenue, devPool });
        return json({ ok: true, id: sid, devPoolUsd: devPool, platformUsd, distributedDevs: (weights || []).length }, 201);
      }

      // V13: ANALYTICS & TELEMETRY
      if (path === '/api/admin/analytics' && method === 'GET') {
        const days = Math.max(1, Math.min(180, Number(url.searchParams.get('days') || 30)));
        const [seriesRes, topGamesRes, catRes, streaksRes, tgRes, refRes, spinsRes] = await Promise.all([
          env.DB.prepare(`SELECT day, plays, unique_players, scores_submitted, ad_impressions, revenue_usd FROM daily_stats WHERE game_id = '__all__' ORDER BY day DESC LIMIT ?`).bind(days).all().catch(() => ({ results: [] })),
          env.DB.prepare(`SELECT id, title_ar, category, plays_count, status FROM games WHERE status = 'live' ORDER BY plays_count DESC LIMIT 10`).all().catch(() => ({ results: [] })),
          env.DB.prepare(`SELECT category, COUNT(*) AS games_count, COALESCE(SUM(plays_count), 0) AS total_plays FROM games GROUP BY category ORDER BY total_plays DESC`).all().catch(() => ({ results: [] })),
          env.DB.prepare(`SELECT COUNT(*) AS c FROM user_streaks WHERE current_streak > 0`).first().catch(() => ({ c: 0 })),
          env.DB.prepare(`SELECT COUNT(*) AS c FROM telegram_links`).first().catch(() => ({ c: 0 })),
          env.DB.prepare(`SELECT COUNT(*) AS total, COALESCE(SUM(CASE WHEN verified = 1 THEN 1 ELSE 0 END), 0) AS verified FROM referrals`).first().catch(() => ({ total: 0, verified: 0 })),
          env.DB.prepare(`SELECT COUNT(*) AS c FROM daily_spins`).first().catch(() => ({ c: 0 }))
        ]);
        return json({
          days,
          series: (seriesRes.results || []).reverse(),
          topGames: topGamesRes.results || [],
          categories: catRes.results || [],
          activeStreaks: Number(streaksRes?.c || 0),
          telegramLinks: Number(tgRes?.c || 0),
          referrals: { total: Number(refRes?.total || 0), verified: Number(refRes?.verified || 0) },
          dailySpins: Number(spinsRes?.c || 0)
        });
      }

      // V13: COMPRESSION STATS
      if (path === '/api/admin/compression' && method === 'GET') {
        const [sumRow, rowsRes] = await Promise.all([
          env.DB.prepare(`SELECT COUNT(*) AS files, COALESCE(SUM(raw_bytes), 0) AS raw_bytes, COALESCE(SUM(stored_bytes), 0) AS stored_bytes FROM file_compression_stats`).first().catch(() => ({ files: 0, raw_bytes: 0, stored_bytes: 0 })),
          env.DB.prepare(`SELECT c.*, g.title_ar FROM file_compression_stats c LEFT JOIN games g ON g.id = c.game_id ORDER BY c.created_at DESC LIMIT 60`).all().catch(() => ({ results: [] }))
        ]);
        const raw = Number(sumRow?.raw_bytes || 0);
        const stored = Number(sumRow?.stored_bytes || 0);
        return json({
          summary: {
            files: Number(sumRow?.files || 0),
            rawBytes: raw,
            storedBytes: stored,
            savedBytes: Math.max(0, raw - stored),
            savedPct: raw > 0 ? Math.round(((raw - stored) / raw) * 1000) / 10 : 0
          },
          rows: rowsRes.results || []
        });
      }

      // V13: ERROR LOGS
      if (path === '/api/admin/errors' && method === 'GET') {
        const resolvedParam = url.searchParams.get('resolved');
        const gameId = (url.searchParams.get('game_id') || '').trim();
        const q = (url.searchParams.get('q') || '').trim();
        const where = [];
        const params = [];
        if (resolvedParam === '0' || resolvedParam === '1') { where.push('e.resolved = ?'); params.push(Number(resolvedParam)); }
        if (gameId) { where.push('e.game_id = ?'); params.push(gameId); }
        if (q) { where.push('(e.message LIKE ? OR e.source LIKE ?)'); params.push(`%${q}%`, `%${q}%`); }
        const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
        const { results } = await env.DB.prepare(
          `SELECT e.*, g.title_ar FROM game_error_logs e LEFT JOIN games g ON g.id = e.game_id ${whereSql} ORDER BY e.resolved ASC, e.last_seen_at DESC LIMIT 100`
        ).bind(...params).all().catch(() => ({ results: [] }));
        return json({ errors: results || [] });
      }
      if (path === '/api/admin/errors/resolve-all' && method === 'POST') {
        const b = await readJson(req).catch(() => ({}));
        const gameId = String(b?.gameId || '').trim();
        const res = gameId
          ? await env.DB.prepare('UPDATE game_error_logs SET resolved = 1 WHERE game_id = ? AND resolved = 0').bind(gameId).run()
          : await env.DB.prepare('UPDATE game_error_logs SET resolved = 1 WHERE resolved = 0').run();
        await logAudit(env, u.id, 'errors_resolve_all', 'game_error_logs', gameId || 'all', { resolved: res?.meta?.changes || 0 });
        return json({ ok: true, resolved: res?.meta?.changes || 0 });
      }
      const errResM = path.match(/^\/api\/admin\/errors\/([^/]+)\/resolve$/);
      if (errResM && method === 'PUT') {
        await env.DB.prepare('UPDATE game_error_logs SET resolved = 1 WHERE id = ?').bind(errResM[1]).run();
        await logAudit(env, u.id, 'error_resolve', 'game_error_logs', errResM[1], {});
        return json({ ok: true });
      }

      // V13: ANTI-CHEAT SCORES
      if (path === '/api/admin/scores' && method === 'GET') {
        const gameId = (url.searchParams.get('game_id') || '').trim();
        const q = (url.searchParams.get('q') || '').trim();
        const limit = Math.max(1, Math.min(200, Number(url.searchParams.get('limit') || 60)));
        const where = [];
        const params = [];
        if (gameId) { where.push('s.game_id = ?'); params.push(gameId); }
        if (q) { where.push('(u.display_name LIKE ? OR u.email LIKE ? OR g.title_ar LIKE ?)'); params.push(`%${q}%`, `%${q}%`, `%${q}%`); }
        const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
        const { results } = await env.DB.prepare(
          `SELECT s.*, g.title_ar, u.display_name, u.email FROM game_best_scores s LEFT JOIN games g ON g.id = s.game_id LEFT JOIN users u ON u.id = s.user_id ${whereSql} ORDER BY s.score DESC LIMIT ?`
        ).bind(...params, limit).all().catch(() => ({ results: [] }));
        return json({ scores: results || [] });
      }
      const scoreM = path.match(/^\/api\/admin\/scores\/([^/]+)\/([^/]+)$/);
      if (scoreM && method === 'DELETE') {
        await env.DB.prepare('DELETE FROM game_best_scores WHERE game_id = ? AND user_id = ?').bind(scoreM[1], scoreM[2]).run();
        await logAudit(env, u.id, 'score_delete', 'game_best_score', `${scoreM[1]}:${scoreM[2]}`, {});
        return json({ ok: true });
      }
      if (scoreM && method === 'PUT') {
        const b = await readJson(req);
        const verified = b?.verified ? 1 : 0;
        await env.DB.prepare('UPDATE game_best_scores SET verified = ? WHERE game_id = ? AND user_id = ?').bind(verified, scoreM[1], scoreM[2]).run();
        await logAudit(env, u.id, 'score_update', 'game_best_score', `${scoreM[1]}:${scoreM[2]}`, { verified });
        return json({ ok: true });
      }

      // V13: RATINGS MODERATION
      if (path === '/api/admin/ratings' && method === 'GET') {
        const gameId = (url.searchParams.get('game_id') || '').trim();
        const q = (url.searchParams.get('q') || '').trim();
        const where = [];
        const params = [];
        if (gameId) { where.push('r.game_id = ?'); params.push(gameId); }
        if (q) { where.push('(r.comment LIKE ? OR u.display_name LIKE ? OR g.title_ar LIKE ?)'); params.push(`%${q}%`, `%${q}%`, `%${q}%`); }
        const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
        const { results } = await env.DB.prepare(
          `SELECT r.*, g.title_ar, u.display_name, u.email FROM game_ratings r LEFT JOIN games g ON g.id = r.game_id LEFT JOIN users u ON u.id = r.user_id ${whereSql} ORDER BY r.updated_at DESC LIMIT 80`
        ).bind(...params).all().catch(() => ({ results: [] }));
        return json({ ratings: results || [] });
      }
      const ratM = path.match(/^\/api\/admin\/ratings\/([^/]+)\/([^/]+)$/);
      if (ratM && method === 'DELETE') {
        await env.DB.prepare('DELETE FROM game_ratings WHERE game_id = ? AND user_id = ?').bind(ratM[1], ratM[2]).run();
        await logAudit(env, u.id, 'rating_delete', 'game_rating', `${ratM[1]}:${ratM[2]}`, {});
        return json({ ok: true });
      }

      // V13: BANNED WORDS
      if (path === '/api/admin/banned-words' && method === 'GET') {
        const { results } = await env.DB.prepare('SELECT * FROM banned_words ORDER BY created_at DESC LIMIT 200').all().catch(() => ({ results: [] }));
        return json({ words: results || [] });
      }
      if (path === '/api/admin/banned-words' && method === 'POST') {
        const b = await readJson(req);
        const word = String(b?.word || '').trim().toLowerCase().slice(0, 80);
        const action = ['block', 'mask'].includes(b?.action) ? b.action : 'block';
        if (!word) return err('invalid', 'أدخل الكلمة المراد حظرها', 400);
        const id = 'bw_' + uid().slice(0, 8);
        try {
          await env.DB.prepare('INSERT INTO banned_words (id, word, action, created_at) VALUES (?, ?, ?, ?)').bind(id, word, action, nowSec()).run();
        } catch (_) {
          return err('duplicate', 'الكلمة موجودة مسبقاً', 409);
        }
        await logAudit(env, u.id, 'banned_word_add', 'banned_word', id, { word, action });
        return json({ ok: true, id }, 201);
      }
      const bwM = path.match(/^\/api\/admin\/banned-words\/([^/]+)$/);
      if (bwM && method === 'DELETE') {
        await env.DB.prepare('DELETE FROM banned_words WHERE id = ?').bind(bwM[1]).run();
        await logAudit(env, u.id, 'banned_word_delete', 'banned_word', bwM[1], {});
        return json({ ok: true });
      }

      // V13: COIN TRANSACTIONS
      if (path === '/api/admin/transactions' && method === 'GET') {
        const kind = (url.searchParams.get('kind') || '').trim();
        const q = (url.searchParams.get('q') || '').trim();
        const limit = Math.max(1, Math.min(200, Number(url.searchParams.get('limit') || 80)));
        const where = [];
        const params = [];
        if (kind) { where.push('t.kind = ?'); params.push(kind); }
        if (q) { where.push('(t.note LIKE ? OR u.display_name LIKE ? OR u.email LIKE ?)'); params.push(`%${q}%`, `%${q}%`, `%${q}%`); }
        const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
        const { results } = await env.DB.prepare(
          `SELECT t.*, u.display_name, u.email FROM coin_transactions t LEFT JOIN users u ON u.id = t.user_id ${whereSql} ORDER BY t.created_at DESC LIMIT ?`
        ).bind(...params, limit).all().catch(() => ({ results: [] }));
        return json({ transactions: results || [] });
      }

      // V13: REFERRALS
      if (path === '/api/admin/referrals' && method === 'GET') {
        const verParam = url.searchParams.get('verified');
        const whereSql = (verParam === '0' || verParam === '1') ? `WHERE r.verified = ${Number(verParam)}` : '';
        const { results } = await env.DB.prepare(
          `SELECT r.*, inv.display_name AS inviter_name, inv.email AS inviter_email, ite.display_name AS invitee_name, ite.email AS invitee_email
           FROM referrals r
           LEFT JOIN users inv ON inv.id = r.inviter_id
           LEFT JOIN users ite ON ite.id = r.invitee_id
           ${whereSql} ORDER BY r.created_at DESC LIMIT 100`
        ).all().catch(() => ({ results: [] }));
        return json({ referrals: results || [] });
      }
      const refM = path.match(/^\/api\/admin\/referrals\/([^/]+)$/);
      if (refM && method === 'PUT') {
        const b = await readJson(req);
        const verified = b?.verified ? 1 : 0;
        const ts = verified ? nowSec() : null;
        await env.DB.prepare('UPDATE referrals SET verified = ?, verified_at = ? WHERE invitee_id = ?').bind(verified, ts, refM[1]).run();
        await logAudit(env, u.id, 'referral_update', 'referral', refM[1], { verified });
        return json({ ok: true });
      }

      // V13: GAME TIPS
      if (path === '/api/admin/tips' && method === 'GET') {
        const limit = Math.max(1, Math.min(200, Number(url.searchParams.get('limit') || 60)));
        const { results } = await env.DB.prepare(
          `SELECT t.*, g.title_ar, u.display_name AS sender_name, d.display_name AS developer_name
           FROM game_tips t
           LEFT JOIN games g ON g.id = t.game_id
           LEFT JOIN users u ON u.id = t.user_id
           LEFT JOIN users d ON d.id = t.developer_id
           ORDER BY t.created_at DESC LIMIT ?`
        ).bind(limit).all().catch(() => ({ results: [] }));
        return json({ tips: results || [] });
      }

      // V13: PROMO CODES
      if (path === '/api/admin/promos' && method === 'GET') {
        const { results } = await env.DB.prepare('SELECT * FROM promo_codes ORDER BY created_at DESC LIMIT 100').all().catch(() => ({ results: [] }));
        return json({ promos: results || [] });
      }
      if (path === '/api/admin/promos' && method === 'POST') {
        const b = await readJson(req);
        const code = String(b?.code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 32);
        if (!code) return err('invalid', 'أدخل رمز ترويجي صالح', 400);
        const rewardType = ['coins', 'xp'].includes(b?.rewardType) ? b.rewardType : 'coins';
        const rewardValue = Math.max(1, Math.min(100000, Math.floor(Number(b?.rewardValue || 50))));
        const maxUses = Math.max(1, Math.floor(Number(b?.maxUses || 100)));
        const expiresAt = b?.expiresAt ? Math.floor(Number(b.expiresAt)) : null;
        const note = String(b?.note || '').slice(0, 200);
        const id = 'pr_' + uid().slice(0, 8);
        try {
          await env.DB.prepare(
            `INSERT INTO promo_codes (id, code, reward_type, reward_value, max_uses, used_count, is_active, expires_at, note, created_at)
             VALUES (?, ?, ?, ?, ?, 0, 1, ?, ?, ?)`
          ).bind(id, code, rewardType, rewardValue, maxUses, expiresAt, note, nowSec()).run();
        } catch (_) {
          return err('duplicate', 'هذا الرمز موجود مسبقاً', 409);
        }
        await logAudit(env, u.id, 'promo_create', 'promo_code', id, { code, rewardType, rewardValue, maxUses });
        return json({ ok: true, id }, 201);
      }
      const promoM = path.match(/^\/api\/admin\/promos\/([^/]+)$/);
      if (promoM && method === 'PUT') {
        const b = await readJson(req);
        const sets = [];
        const params = [];
        if (b?.rewardValue !== undefined) { sets.push('reward_value = ?'); params.push(Math.max(1, Math.floor(Number(b.rewardValue)))); }
        if (b?.maxUses !== undefined) { sets.push('max_uses = ?'); params.push(Math.max(1, Math.floor(Number(b.maxUses)))); }
        if (typeof b?.isActive === 'boolean') { sets.push('is_active = ?'); params.push(b.isActive ? 1 : 0); }
        if (typeof b?.note === 'string') { sets.push('note = ?'); params.push(b.note.slice(0, 200)); }
        if (!sets.length) return err('invalid', 'لا توجد حقول للتحديث', 400);
        await env.DB.prepare(`UPDATE promo_codes SET ${sets.join(', ')} WHERE id = ?`).bind(...params, promoM[1]).run();
        await logAudit(env, u.id, 'promo_update', 'promo_code', promoM[1], b || {});
        return json({ ok: true });
      }
      if (promoM && method === 'DELETE') {
        await env.DB.batch([
          env.DB.prepare('DELETE FROM promo_redemptions WHERE promo_id = ?').bind(promoM[1]),
          env.DB.prepare('DELETE FROM promo_codes WHERE id = ?').bind(promoM[1])
        ]);
        await logAudit(env, u.id, 'promo_delete', 'promo_code', promoM[1], {});
        return json({ ok: true });
      }

      // V13: ANNOUNCEMENTS
      if (path === '/api/admin/announcements' && method === 'GET') {
        const { results } = await env.DB.prepare('SELECT * FROM announcements ORDER BY created_at DESC LIMIT 60').all().catch(() => ({ results: [] }));
        return json({ announcements: results || [] });
      }
      if (path === '/api/admin/announcements' && method === 'POST') {
        const b = await readJson(req);
        const title = String(b?.title || '').trim().slice(0, 120);
        if (!title) return err('invalid', 'أدخل عنوان الإعلان', 400);
        const kind = ['info', 'warning', 'success', 'promo'].includes(b?.kind) ? b.kind : 'info';
        const ts = nowSec();
        const startsAt = b?.startsAt ? Math.floor(Number(b.startsAt)) : ts;
        const endsAt = b?.endsAt ? Math.floor(Number(b.endsAt)) : null;
        const id = 'ann_' + uid().slice(0, 8);
        await env.DB.prepare(
          `INSERT INTO announcements (id, title, body, kind, link, is_active, starts_at, ends_at, created_at)
           VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?)`
        ).bind(id, title, String(b?.body || '').slice(0, 400), kind, safeUrl(b?.link || ''), startsAt, endsAt, ts).run();
        await logAudit(env, u.id, 'announcement_create', 'announcement', id, { title, kind });
        return json({ ok: true, id }, 201);
      }
      const annM = path.match(/^\/api\/admin\/announcements\/([^/]+)$/);
      if (annM && method === 'PUT') {
        const b = await readJson(req);
        const sets = [];
        const params = [];
        if (typeof b?.title === 'string' && b.title.trim()) { sets.push('title = ?'); params.push(b.title.trim().slice(0, 120)); }
        if (typeof b?.body === 'string') { sets.push('body = ?'); params.push(b.body.slice(0, 400)); }
        if (typeof b?.kind === 'string' && ['info', 'warning', 'success', 'promo'].includes(b.kind)) { sets.push('kind = ?'); params.push(b.kind); }
        if (typeof b?.link === 'string') { sets.push('link = ?'); params.push(safeUrl(b.link)); }
        if (typeof b?.isActive === 'boolean') { sets.push('is_active = ?'); params.push(b.isActive ? 1 : 0); }
        if (!sets.length) return err('invalid', 'لا توجد حقول للتحديث', 400);
        await env.DB.prepare(`UPDATE announcements SET ${sets.join(', ')} WHERE id = ?`).bind(...params, annM[1]).run();
        await logAudit(env, u.id, 'announcement_update', 'announcement', annM[1], b || {});
        return json({ ok: true });
      }
      if (annM && method === 'DELETE') {
        await env.DB.prepare('DELETE FROM announcements WHERE id = ?').bind(annM[1]).run();
        await logAudit(env, u.id, 'announcement_delete', 'announcement', annM[1], {});
        return json({ ok: true });
      }

      // V13: ADMIN NOTES
      if (path === '/api/admin/notes' && method === 'GET') {
        const targetType = (url.searchParams.get('target_type') || '').trim();
        const targetId = (url.searchParams.get('target_id') || '').trim();
        const where = [];
        const params = [];
        if (targetType) { where.push('n.target_type = ?'); params.push(targetType); }
        if (targetId) { where.push('n.target_id = ?'); params.push(targetId); }
        const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
        const { results } = await env.DB.prepare(
          `SELECT n.*, a.email AS author_email FROM admin_notes n LEFT JOIN users a ON a.id = n.author_id ${whereSql} ORDER BY n.created_at DESC LIMIT 60`
        ).bind(...params).all().catch(() => ({ results: [] }));
        return json({ notes: results || [] });
      }
      if (path === '/api/admin/notes' && method === 'POST') {
        const b = await readJson(req);
        const targetType = String(b?.targetType || '').trim().slice(0, 32);
        const targetId = String(b?.targetId || '').trim().slice(0, 80);
        const note = String(b?.note || '').trim().slice(0, 600);
        if (!targetType || !targetId || !note) return err('invalid', 'البيانات غير مكتملة', 400);
        const id = 'nt_' + uid().slice(0, 8);
        await env.DB.prepare('INSERT INTO admin_notes (id, target_type, target_id, author_id, note, created_at) VALUES (?, ?, ?, ?, ?, ?)').bind(id, targetType, targetId, u.id, note, nowSec()).run();
        return json({ ok: true, id }, 201);
      }
      const noteM = path.match(/^\/api\/admin\/notes\/([^/]+)$/);
      if (noteM && method === 'DELETE') {
        await env.DB.prepare('DELETE FROM admin_notes WHERE id = ?').bind(noteM[1]).run();
        return json({ ok: true });
      }

      // V13: SYSTEM HEALTH, CACHE PURGE & SESSION CLEANUP
      if (path === '/api/admin/health' && method === 'GET') {
        const ts = nowSec();
        const tables = ['users', 'games', 'game_versions', 'game_best_scores', 'chat_messages', 'game_reports', 'game_error_logs', 'audit_logs', 'coin_transactions', 'auth_sessions', 'rate_limits'];
        const counts = {};
        await Promise.all(tables.map(async (t) => {
          const r = await env.DB.prepare(`SELECT COUNT(*) AS c FROM ${t}`).first().catch(() => ({ c: 0 }));
          counts[t] = Number(r?.c || 0);
        }));
        const [expiredSess, maint] = await Promise.all([
          env.DB.prepare('SELECT COUNT(*) AS c FROM auth_sessions WHERE expires_at <= ?').bind(ts).first().catch(() => ({ c: 0 })),
          isMaintenanceOn(env)
        ]);
        return json({
          ok: true,
          maintenanceMode: Boolean(maint),
          tables: counts,
          expiredSessions: Number(expiredSess?.c || 0),
          rateLimitsCount: counts.rate_limits || 0,
          checkedAt: ts
        });
      }
      if (path === '/api/admin/cache/purge' && method === 'POST') {
        await invalidateCatalogCache(env);
        await logAudit(env, u.id, 'cache_purge', 'system', 'catalog', {});
        return json({ ok: true });
      }
      if (path === '/api/admin/sessions/cleanup' && method === 'POST') {
        const ts = nowSec();
        const [sRes, rRes] = await Promise.all([
          env.DB.prepare('DELETE FROM auth_sessions WHERE expires_at <= ?').bind(ts).run().catch(() => ({ meta: { changes: 0 } })),
          env.DB.prepare('DELETE FROM rate_limits WHERE reset_at <= ?').bind(ts).run().catch(() => ({ meta: { changes: 0 } }))
        ]);
        const deletedSessions = sRes?.meta?.changes || 0;
        const deletedRateLimits = rRes?.meta?.changes || 0;
        await logAudit(env, u.id, 'sessions_cleanup', 'system', 'cleanup', { deletedSessions, deletedRateLimits });
        return json({ ok: true, deletedSessions, deletedRateLimits });
      }

      // ENHANCED AUDIT LOGS
      if (path === '/api/admin/audit' && method === 'GET') {
        const action = (url.searchParams.get('action') || '').trim();
        const q = (url.searchParams.get('q') || '').trim();
        const limit = Math.max(1, Math.min(200, Number(url.searchParams.get('limit') || 60)));
        const where = [];
        const params = [];
        if (action) { where.push('a.action LIKE ?'); params.push(`%${action}%`); }
        if (q) { where.push('(a.target_id LIKE ? OR a.details_json LIKE ? OR u.email LIKE ?)'); params.push(`%${q}%`, `%${q}%`, `%${q}%`); }
        const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
        const { results } = await env.DB.prepare(
          `SELECT a.*, u.email AS actor_email FROM audit_logs a LEFT JOIN users u ON u.id = a.actor_id ${whereSql} ORDER BY a.created_at DESC LIMIT ?`
        ).bind(...params, limit).all().catch(() => ({ results: [] }));
        return json({ logs: results || [] });
      }
    }

    // PAGE ROUTES
    if (path === '/sponsor') return html(renderSponsorPage());
    if (path === '/privacy' || path === '/legal') return html(renderLegalPage('privacy'));
    if (path === '/terms') return html(renderLegalPage('terms'));
    if (path === '/disclaimer') return html(renderLegalPage('disclaimer'));
    if (path === '/admin') {
      const u = await getSessionUser(req, env);
      if (!u || u.role !== 'admin' || !isAdminEmail(u.email, env)) {
        return new Response('Not found', { status: 404 });
      }
      return html(renderAdminPage());
    }

    // Enforce real maintenance mode for non-admin public routes
    if ((path === '/' || path === '/home' || path === '/play' || path === '/chat') && await isMaintenanceOn(env)) {
      const u = await getSessionUser(req, env);
      if (!u || !isAdminEmail(u.email, env)) {
        return html(renderMaintenancePage(), 503);
      }
    }

    // Dynamic OG/SEO metadata on /play?game=<id> and clean /g/<slug> redirect
    const shortGameM = path.match(/^\/g\/([^/]+)$/);
    // Public Player Profile (/u/:id)
    const userProfM = path.match(/^\/u\/([^/]+)$/);
    if (userProfM) {
      return html(renderProfilePage(userProfM[1]));
    }

    // Lightweight Embeddable Game Widget (/embed/:idOrSlug)
    const embedM = path.match(/^\/embed\/([^/]+)$/);
    if (embedM) {
      const enabled = (await getSetting(env, 'embeds_enabled', 'true')) !== 'false';
      if (!enabled) return new Response('Embeds disabled', { status: 403 });
      const g = await env.DB.prepare(
        `SELECT id, title_ar, active_version_id FROM games WHERE (id = ? OR slug = ?) AND status = 'live' LIMIT 1`
      ).bind(embedM[1], embedM[1]).first().catch(() => null);
      if (!g || !g.active_version_id) return new Response('Game not found', { status: 404 });
      const playOrigin = env.PLAY_ORIGIN || 'https://play.elkafi.app';
      const src = `${playOrigin}/g/${g.id}/${g.active_version_id}/index.html?portal=${encodeURIComponent(portalOrigin)}&gid=${g.id}&vid=${g.active_version_id}&embed=1`;
      const embedHtml = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${escHtml(g.title_ar)} — الكافي للألعاب</title>
<style>html,body{margin:0;height:100%;background:#000;overflow:hidden;font-family:system-ui,sans-serif;}
iframe{width:100%;height:calc(100% - 28px);border:0;display:block;}
.bar{height:28px;background:#090b10;color:#8f9bb0;font-size:11.5px;display:flex;align-items:center;justify-content:space-between;padding:0 10px;border-top:1px solid rgba(255,255,255,.08);}
.bar a{color:#d4a853;text-decoration:none;font-weight:700;}</style></head>
<body><iframe src="${escHtml(src)}" allow="fullscreen; gamepad; autoplay" sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-popups"></iframe>
<div class="bar"><span>${escHtml(g.title_ar)}</span><a href="${escHtml(portalOrigin)}/play?game=${encodeURIComponent(g.id)}" target="_blank" rel="noopener">الكافي للألعاب ↗</a></div></body></html>`;
      return new Response(embedHtml, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Content-Security-Policy': 'frame-ancestors *;',
          'X-Content-Type-Options': 'nosniff'
        }
      });
    }

    if (shortGameM) {
      return Response.redirect(`${portalOrigin}/play?game=${encodeURIComponent(shortGameM[1])}`, 302);
    }

    if (path === '/play') {
      const gid = url.searchParams.get('game');
      let ogMeta = {};
      if (gid) {
        const g = await env.DB.prepare(
          `SELECT id, title_ar, description_ar, category, thumbnail_url, plays_count
           FROM games WHERE (id = ? OR slug = ?) AND status = 'live' LIMIT 1`
        ).bind(gid, gid).first().catch(() => null);
        if (g) {
          const thumb = g.thumbnail_url ? (g.thumbnail_url.startsWith('http') ? g.thumbnail_url : `${portalOrigin}${g.thumbnail_url}`) : '';
          const desc = (g.description_ar || `العب ${g.title_ar} الآن مجاناً وفوراً على الكافي للألعاب.`).slice(0, 180);
          ogMeta = {
            title: g.title_ar,
            ogTitle: `${g.title_ar} — الكافي للألعاب`,
            ogDescription: desc,
            ogImage: thumb,
            jsonLd: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'VideoGame',
              name: g.title_ar,
              description: desc,
              genre: g.category || 'arcade',
              playMode: 'SinglePlayer',
              applicationCategory: 'Game',
              operatingSystem: 'Any',
              url: `${portalOrigin}/play?game=${encodeURIComponent(g.id)}`,
              image: thumb || undefined
            }).replace(/</g, '\\u003c')
          };
        }
      }
      return html(renderPlayPage(ogMeta, env.PLAY_ORIGIN || 'https://play.elkafi.app'));
    }

    if (path === '/' || path === '/home') return html(renderHomePage());
    if (path === '/chat') return html(renderChatPage());
    if (path === '/account' || path === '/login') return html(renderAccountPage());
    if (path === '/dev') return html(renderDevPage());
    if (path === '/shop') return html(renderShopPage());

    // 1v1 Online Chess API (D1-backed)
    if (path === '/api/chess/room' && method === 'POST') {
      const b = await readJson(req).catch(() => ({}));
      const code = Math.random().toString(36).slice(2, 8).toUpperCase();
      const playerId = String(b?.playerId || uid()).slice(0, 64);
      const name = String(b?.name || 'الأبيض').slice(0, 24);
      const boardJson = JSON.stringify(b?.board || []);
      const ts = nowSec();
      await env.DB.prepare(
        `INSERT INTO chess_rooms (code, board_json, turn, moves_count, white_id, black_id, white_name, black_name, winner, updated_at)
         VALUES (?, ?, 'w', 0, ?, NULL, ?, 'بانتظار خصم...', NULL, ?)`
      ).bind(code, boardJson, playerId, name, ts).run();
      return json({ ok: true, code, color: 'w', playerId });
    }
    const chessJoinM = path.match(/^\/api\/chess\/room\/([A-Z0-9]{4,10})\/join$/i);
    if (chessJoinM && method === 'POST') {
      const code = chessJoinM[1].toUpperCase();
      const b = await readJson(req).catch(() => ({}));
      const playerId = String(b?.playerId || uid()).slice(0, 64);
      const name = String(b?.name || 'الأسود').slice(0, 24);
      const r = await env.DB.prepare('SELECT * FROM chess_rooms WHERE code = ?').bind(code).first();
      if (!r) return err('not_found', 'الغرفة غير موجودة', 404);
      if (r.white_id === playerId) return json({ ok: true, code, color: 'w', room: r });
      if (!r.black_id || r.black_id === playerId) {
        if (!r.black_id) {
          await env.DB.prepare('UPDATE chess_rooms SET black_id = ?, black_name = ?, updated_at = ? WHERE code = ?').bind(playerId, name, nowSec(), code).run();
          r.black_id = playerId; r.black_name = name;
        }
        return json({ ok: true, code, color: 'b', room: r });
      }
      return err('room_full', 'الغرفة ممتلئة بالفعل', 409);
    }
    const chessGetM = path.match(/^\/api\/chess\/room\/([A-Z0-9]{4,10})$/i);
    if (chessGetM && method === 'GET') {
      const r = await env.DB.prepare('SELECT * FROM chess_rooms WHERE code = ?').bind(chessGetM[1].toUpperCase()).first();
      if (!r) return err('not_found', 'الغرفة غير موجودة', 404);
      return json({ ok: true, room: { ...r, board: JSON.parse(r.board_json || '[]') } });
    }
    const chessMoveM = path.match(/^\/api\/chess\/room\/([A-Z0-9]{4,10})\/move$/i);
    if (chessMoveM && method === 'POST') {
      const code = chessMoveM[1].toUpperCase();
      const b = await readJson(req).catch(() => ({}));
      const r = await env.DB.prepare('SELECT * FROM chess_rooms WHERE code = ?').bind(code).first();
      if (!r) return err('not_found', 'الغرفة غير موجودة', 404);
      const boardJson = JSON.stringify(b?.board || []);
      const nextTurn = b?.turn === 'b' ? 'b' : 'w';
      const winner = b?.winner ? String(b.winner).slice(0, 8) : null;
      await env.DB.prepare(
        'UPDATE chess_rooms SET board_json = ?, turn = ?, moves_count = moves_count + 1, winner = ?, updated_at = ? WHERE code = ?'
      ).bind(boardJson, nextTurn, winner, nowSec(), code).run();
      return json({ ok: true });
    }

    // Unified 1v1 Online PvP Rooms API (D1-backed)
    if (path === '/api/pvp/room' && method === 'POST') {
      const b = await readJson(req).catch(() => ({}));
      const code = Math.random().toString(36).slice(2, 8).toUpperCase();
      const gameId = String(b?.gameId || 'xo-online').slice(0, 40);
      const playerId = String(b?.playerId || uid()).slice(0, 64);
      const stateJson = JSON.stringify(b?.state || {});
      await env.DB.prepare(
        `INSERT INTO pvp_rooms (code, game_id, state_json, turn, host_id, guest_id, host_score, guest_score, winner, updated_at)
         VALUES (?, ?, ?, 'h', ?, NULL, 0, 0, NULL, ?)`
      ).bind(code, gameId, stateJson, playerId, nowSec()).run();
      return json({ ok: true, code, role: 'h', playerId });
    }
    const pvpJoinM = path.match(/^\/api\/pvp\/room\/([A-Z0-9]{4,10})\/join$/i);
    if (pvpJoinM && method === 'POST') {
      const code = pvpJoinM[1].toUpperCase();
      const b = await readJson(req).catch(() => ({}));
      const playerId = String(b?.playerId || uid()).slice(0, 64);
      const r = await env.DB.prepare('SELECT * FROM pvp_rooms WHERE code = ?').bind(code).first();
      if (!r) return err('not_found', 'الغرفة غير موجودة', 404);
      if (r.host_id === playerId) return json({ ok: true, code, role: 'h', room: { ...r, state: JSON.parse(r.state_json || '{}') } });
      if (!r.guest_id || r.guest_id === playerId) {
        if (!r.guest_id) {
          await env.DB.prepare('UPDATE pvp_rooms SET guest_id = ?, updated_at = ? WHERE code = ?').bind(playerId, nowSec(), code).run();
          r.guest_id = playerId;
        }
        return json({ ok: true, code, role: 'g', room: { ...r, state: JSON.parse(r.state_json || '{}') } });
      }
      return err('room_full', 'الغرفة ممتلئة بالفعل', 409);
    }
    const pvpGetM = path.match(/^\/api\/pvp\/room\/([A-Z0-9]{4,10})$/i);
    if (pvpGetM && method === 'GET') {
      const r = await env.DB.prepare('SELECT * FROM pvp_rooms WHERE code = ?').bind(pvpGetM[1].toUpperCase()).first();
      if (!r) return err('not_found', 'الغرفة غير موجودة', 404);
      return json({ ok: true, room: { ...r, state: JSON.parse(r.state_json || '{}') } });
    }
    const pvpMoveM = path.match(/^\/api\/pvp\/room\/([A-Z0-9]{4,10})\/move$/i);
    if (pvpMoveM && method === 'POST') {
      const code = pvpMoveM[1].toUpperCase();
      const b = await readJson(req).catch(() => ({}));
      const r = await env.DB.prepare('SELECT * FROM pvp_rooms WHERE code = ?').bind(code).first();
      if (!r) return err('not_found', 'الغرفة غير موجودة', 404);
      const stateJson = b?.state !== undefined ? JSON.stringify(b.state) : r.state_json;
      const turn = b?.turn === 'g' ? 'g' : (b?.turn === 'h' ? 'h' : r.turn);
      const hs = Number.isFinite(Number(b?.hostScore)) ? Math.floor(Number(b.hostScore)) : r.host_score;
      const gs = Number.isFinite(Number(b?.guestScore)) ? Math.floor(Number(b.guestScore)) : r.guest_score;
      const winner = b?.winner ? String(b.winner).slice(0, 8) : (b?.winner === null ? null : r.winner);
      await env.DB.prepare(
        'UPDATE pvp_rooms SET state_json = ?, turn = ?, host_score = ?, guest_score = ?, winner = ?, updated_at = ? WHERE code = ?'
      ).bind(stateJson, turn, hs, gs, winner, nowSec(), code).run();
      return json({ ok: true });
    }

    if ((path === '/app-ads.txt' || path === '/ads.txt') && method === 'GET') {
      return new Response(APP_ADS_TXT, {
        status: 200,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' }
      });
    }

    if (path.startsWith('/cover/') && path.endsWith('.svg') && method === 'GET') {
      const id = decodeURIComponent(path.slice('/cover/'.length, -4));
      const svg = getBuiltinCoverSvg(id);
      if (svg) return new Response(svg, { status: 200, headers: { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'public, max-age=86400' } });
    }

    if (path.startsWith('/builtin/') && method === 'GET') {
      const id = decodeURIComponent(path.slice('/builtin/'.length).replace(/\/+$/, ''));
      const gameHtml = getBuiltinGameHtml(id);
      if (gameHtml) return html(gameHtml);
    }

    return new Response('Not found', { status: 404 });
  },

  // Daily cron cleanup keeps D1 & KV lean within Cloudflare Free Tier limits
  async scheduled(event, env, ctx) {
    ctx.waitUntil((async () => {
      const ts = nowSec();
      try {
        await env.DB.batch([
          env.DB.prepare('DELETE FROM auth_sessions WHERE expires_at < ?').bind(ts),
          env.DB.prepare('DELETE FROM rate_limits WHERE reset_at < ?').bind(ts),
          env.DB.prepare('DELETE FROM game_error_logs WHERE last_seen_at < ? AND resolved = 1').bind(ts - 14 * 86400),
          env.DB.prepare('DELETE FROM chat_messages WHERE created_at < ?').bind(ts - 30 * 86400),
          env.DB.prepare('DELETE FROM user_notifications WHERE created_at < ? AND is_read = 1').bind(ts - 30 * 86400)
        ]);
      } catch (_) {}
      await invalidateCatalogCache(env);
      await getCachedLiveCatalog(env).catch(() => {});
    })());
  }
};
