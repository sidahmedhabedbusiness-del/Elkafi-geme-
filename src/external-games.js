// External iframe / Catalog API loader (GameMonetize JSON feed or custom iframe list)
let _cache = { at: 0, key: '', games: [] };
const CACHE_MS = 10 * 60 * 1000;

function mapCategory(raw) {
  const s = String(raw || '').toLowerCase();
  if (s.includes('action') || s.includes('shoot') || s.includes('fight')) return 'action';
  if (s.includes('puzzle') || s.includes('brain') || s.includes('quiz') || s.includes('match')) return 'puzzle';
  if (s.includes('rac') || s.includes('car') || s.includes('driv')) return 'racing';
  if (s.includes('strat') || s.includes('board') || s.includes('card')) return 'strategy';
  return 'arcade';
}

function normalizeItem(it, idx) {
  const url = String(it?.iframe_url || it?.url || '').trim();
  if (!url || !/^https?:\/\//i.test(url)) return null;
  const rawId = String(it?.id || `ext_${idx}`).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 36);
  const id = rawId.startsWith('ext_') ? rawId : `ext_${rawId}`;
  const title = String(it?.title_ar || it?.title || it?.name || `Game ${idx + 1}`).slice(0, 60);
  return {
    id,
    slug: id,
    title_ar: title,
    title_en: String(it?.title_en || it?.title || title).slice(0, 60),
    description_ar: String(it?.description_ar || it?.description || 'العب الآن مباشرة عبر المتصفح!').slice(0, 220),
    category: mapCategory(it?.category),
    orientation: it?.orientation === 'landscape' ? 'landscape' : 'portrait',
    thumbnail_url: String(it?.thumbnail_url || it?.thumb || it?.image || '').trim(),
    iframe_url: url,
    plays_count: 0,
    avg_rating: 5,
    ratings_count: 0,
    developer_name: String(it?.developer_name || it?.company || 'شريك خارجي').slice(0, 40),
    is_fav: 0,
    is_external: 1
  };
}

export async function getExternalCatalogGames(env, getSetting) {
  const apiUrl = String(await getSetting(env, 'external_games_api_url', '')).trim();
  const customJson = String(await getSetting(env, 'external_iframe_games_json', '')).trim();
  const key = `${apiUrl}|${customJson.length}`;
  if (_cache.games.length && _cache.key === key && (Date.now() - _cache.at) < CACHE_MS) {
    return _cache.games;
  }

  const out = [];
  if (customJson) {
    try {
      const arr = JSON.parse(customJson);
      if (Array.isArray(arr)) {
        arr.forEach((it, i) => { const n = normalizeItem(it, i); if (n) out.push(n); });
      }
    } catch {}
  }

  if (apiUrl && /^https?:\/\//i.test(apiUrl)) {
    try {
      const res = await fetch(apiUrl, { cf: { cacheTtl: 600, cacheEverything: true } });
      if (res.ok) {
        const data = await res.json();
        const arr = Array.isArray(data) ? data : (Array.isArray(data?.games) ? data.games : []);
        arr.slice(0, 60).forEach((it, i) => { const n = normalizeItem(it, i); if (n) out.push(n); });
      }
    } catch {}
  }

  _cache = { at: Date.now(), key, games: out };
  return out;
}

export async function getExternalGameById(env, getSetting, id) {
  if (!id || !String(id).startsWith('ext_')) return null;
  const list = await getExternalCatalogGames(env, getSetting);
  return list.find((g) => g.id === id || g.slug === id) || null;
}
