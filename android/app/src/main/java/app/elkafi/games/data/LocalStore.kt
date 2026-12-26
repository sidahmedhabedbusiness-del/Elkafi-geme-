package app.elkafi.games.data

import android.content.Context
import app.elkafi.games.model.DownloadedGame
import app.elkafi.games.model.GameItem
import app.elkafi.games.model.PendingScore
import app.elkafi.games.model.UserProfile
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

class LocalStore(private val context: Context) {
    private val prefs = context.getSharedPreferences("elkafi_store_v1", Context.MODE_PRIVATE)

    var authToken: String?
        get() = prefs.getString("auth_token", null)
        set(value) {
            if (value.isNullOrBlank()) prefs.edit().remove("auth_token").apply()
            else prefs.edit().putString("auth_token", value).apply()
        }

    var darkTheme: Boolean
        get() = prefs.getBoolean("dark_theme", true)
        set(value) = prefs.edit().putBoolean("dark_theme", value).apply()

    var wifiOnlyDownloads: Boolean
        get() = prefs.getBoolean("wifi_only", false)
        set(value) = prefs.edit().putBoolean("wifi_only", value).apply()

    var featuredGameId: String
        get() = prefs.getString("featured_game_id", "") ?: ""
        set(value) = prefs.edit().putString("featured_game_id", value).apply()

    var notificationsEnabled: Boolean
        get() = prefs.getBoolean("notifications_enabled", true)
        set(value) = prefs.edit().putBoolean("notifications_enabled", value).apply()

    var liteMode: Boolean
        get() = prefs.getBoolean("lite_mode", false)
        set(value) = prefs.edit().putBoolean("lite_mode", value).apply()

    fun getSeenIds(bucket: String): MutableSet<String> =
        (prefs.getStringSet("seen_$bucket", emptySet()) ?: emptySet()).toMutableSet()

    fun markSeenIds(bucket: String, ids: Set<String>) {
        prefs.edit().putStringSet("seen_$bucket", ids.toList().takeLast(120).toSet()).apply()
    }

    fun saveUser(user: UserProfile?) {
        if (user == null) {
            prefs.edit().remove("cached_user").apply()
            return
        }
        val obj = JSONObject()
            .put("id", user.id)
            .put("email", user.email)
            .put("displayName", user.displayName)
            .put("role", user.role)
            .put("xp", user.xp)
            .put("level", user.level)
            .put("isAdmin", user.isAdmin)
            .put("unreadNotifications", user.unreadNotifications)
        prefs.edit().putString("cached_user", obj.toString()).apply()
    }

    fun getCachedUser(): UserProfile? {
        val raw = prefs.getString("cached_user", null) ?: return null
        return runCatching {
            val o = JSONObject(raw)
            UserProfile(
                id = o.optString("id"),
                email = o.optString("email"),
                displayName = o.optString("displayName", "لاعب"),
                role = o.optString("role", "player"),
                xp = o.optInt("xp", 0),
                level = o.optInt("level", 1),
                isAdmin = o.optBoolean("isAdmin", false),
                unreadNotifications = o.optInt("unreadNotifications", 0)
            )
        }.getOrNull()
    }

    fun saveCatalog(games: List<GameItem>, featuredId: String) {
        val arr = JSONArray()
        games.forEach { g ->
            arr.put(
                JSONObject()
                    .put("id", g.id)
                    .put("slug", g.slug)
                    .put("title_ar", g.titleAr)
                    .put("title_en", g.titleEn)
                    .put("description_ar", g.descriptionAr)
                    .put("category", g.category)
                    .put("orientation", g.orientation)
                    .put("thumbnail_url", g.thumbnailUrl ?: JSONObject.NULL)
                    .put("plays_count", g.playsCount)
                    .put("bundle_size_kb", g.bundleSizeKb)
                    .put("avg_rating", g.avgRating)
                    .put("ratings_count", g.ratingsCount)
                    .put("developer_name", g.developerName)
                    .put("active_version_id", g.activeVersionId)
                    .put("is_fav", if (g.isFav) 1 else 0)
            )
        }
        prefs.edit()
            .putString("cached_catalog", arr.toString())
            .putString("featured_game_id", featuredId)
            .apply()
    }

    fun getCachedCatalog(): List<GameItem> {
        val raw = prefs.getString("cached_catalog", null) ?: return emptyList()
        return runCatching {
            val arr = JSONArray(raw)
            buildList {
                for (i in 0 until arr.length()) {
                    add(parseGame(arr.getJSONObject(i)))
                }
            }
        }.getOrDefault(emptyList())
    }

    fun getDownloadedGames(): List<DownloadedGame> {
        val raw = prefs.getString("downloaded_games", null) ?: return emptyList()
        return runCatching {
            val arr = JSONArray(raw)
            buildList {
                for (i in 0 until arr.length()) {
                    val o = arr.getJSONObject(i)
                    val g = DownloadedGame(
                        gameId = o.optString("gameId"),
                        slug = o.optString("slug"),
                        titleAr = o.optString("titleAr"),
                        category = o.optString("category", "arcade"),
                        orientation = o.optString("orientation", "any"),
                        thumbnailUrl = o.optString("thumbnailUrl").takeIf { it.isNotBlank() && it != "null" },
                        versionId = o.optString("versionId"),
                        versionTag = o.optString("versionTag", "1.0.0"),
                        entryFile = o.optString("entryFile", "index.html"),
                        totalBytes = o.optLong("totalBytes", 0),
                        downloadedAt = o.optLong("downloadedAt", 0)
                    )
                    if (g.gameId.isNotBlank() && getGameDir(g.gameId, g.versionId).exists()) {
                        add(g)
                    }
                }
            }
        }.getOrDefault(emptyList())
    }

    fun saveDownloadedGame(item: DownloadedGame) {
        val current = getDownloadedGames().filterNot { it.gameId == item.gameId }.toMutableList()
        current.add(0, item)
        persistDownloaded(current)
    }

    fun removeDownloadedGame(gameId: String) {
        val current = getDownloadedGames().filterNot { it.gameId == gameId }
        persistDownloaded(current)
        File(context.filesDir, "games/$gameId").deleteRecursively()
    }

    fun clearAllDownloads() {
        persistDownloaded(emptyList())
        File(context.filesDir, "games").deleteRecursively()
    }

    private fun persistDownloaded(items: List<DownloadedGame>) {
        val arr = JSONArray()
        items.forEach { d ->
            arr.put(
                JSONObject()
                    .put("gameId", d.gameId)
                    .put("slug", d.slug)
                    .put("titleAr", d.titleAr)
                    .put("category", d.category)
                    .put("orientation", d.orientation)
                    .put("thumbnailUrl", d.thumbnailUrl ?: "")
                    .put("versionId", d.versionId)
                    .put("versionTag", d.versionTag)
                    .put("entryFile", d.entryFile)
                    .put("totalBytes", d.totalBytes)
                    .put("downloadedAt", d.downloadedAt)
            )
        }
        prefs.edit().putString("downloaded_games", arr.toString()).apply()
    }

    fun getGameDir(gameId: String, versionId: String): File =
        File(context.filesDir, "games/$gameId/$versionId")

    fun saveLocalGameState(gameId: String, slot: String, json: String) {
        prefs.edit().putString("save_${gameId}_$slot", json).apply()
    }

    fun getLocalGameState(gameId: String, slot: String): String? =
        prefs.getString("save_${gameId}_$slot", null)

    fun queueOfflineScore(score: PendingScore) {
        val list = getPendingScores().toMutableList()
        list.add(score)
        persistPendingScores(list.takeLast(50))
    }

    fun getPendingScores(): List<PendingScore> {
        val raw = prefs.getString("pending_scores", null) ?: return emptyList()
        return runCatching {
            val arr = JSONArray(raw)
            buildList {
                for (i in 0 until arr.length()) {
                    val o = arr.getJSONObject(i)
                    add(
                        PendingScore(
                            id = o.optString("id"),
                            gameId = o.optString("gameId"),
                            score = o.optLong("score"),
                            sessionId = o.optString("sessionId"),
                            createdAt = o.optLong("createdAt")
                        )
                    )
                }
            }
        }.getOrDefault(emptyList())
    }

    fun removePendingScore(id: String) {
        persistPendingScores(getPendingScores().filterNot { it.id == id })
    }

    private fun persistPendingScores(items: List<PendingScore>) {
        val arr = JSONArray()
        items.forEach { s ->
            arr.put(
                JSONObject()
                    .put("id", s.id)
                    .put("gameId", s.gameId)
                    .put("score", s.score)
                    .put("sessionId", s.sessionId)
                    .put("createdAt", s.createdAt)
            )
        }
        prefs.edit().putString("pending_scores", arr.toString()).apply()
    }

    companion object {
        fun parseGame(o: JSONObject): GameItem {
            val thumbRaw = if (o.isNull("thumbnail_url")) null else o.optString("thumbnail_url").takeIf { it.isNotBlank() }
            return GameItem(
                id = o.optString("id"),
                slug = o.optString("slug"),
                titleAr = o.optString("title_ar", o.optString("title_en", "لعبة")),
                titleEn = o.optString("title_en", ""),
                descriptionAr = o.optString("description_ar", ""),
                category = o.optString("category", "arcade"),
                orientation = o.optString("orientation", "any"),
                thumbnailUrl = thumbRaw,
                playsCount = o.optInt("plays_count", 0),
                bundleSizeKb = o.optInt("bundle_size_kb", 0),
                avgRating = if (o.isNull("avg_rating")) 0.0 else o.optDouble("avg_rating", 0.0),
                ratingsCount = o.optInt("ratings_count", 0),
                developerName = o.optString("developer_name", "مطور مستقل"),
                activeVersionId = o.optString("active_version_id", ""),
                isFav = o.optInt("is_fav", 0) == 1
            )
        }
    }
}
