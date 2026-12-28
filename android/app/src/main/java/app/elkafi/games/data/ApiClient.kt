package app.elkafi.games.data

import app.elkafi.games.BuildConfig
import app.elkafi.games.model.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import java.net.URLEncoder
import java.util.concurrent.TimeUnit

class ApiException(override val message: String, val status: Int = 0) : Exception(message)

class ApiClient(private val store: LocalStore) {
    val baseUrl: String = BuildConfig.API_BASE.trimEnd('/')
    val http: OkHttpClient = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(30, TimeUnit.SECONDS)
        .writeTimeout(20, TimeUnit.SECONDS)
        .build()

    private val jsonType = "application/json; charset=utf-8".toMediaType()

    fun resolveMediaUrl(path: String?): String? {
        if (path.isNullOrBlank()) return null
        return if (path.startsWith("http://") || path.startsWith("https://")) path
        else "$baseUrl${if (path.startsWith("/")) "" else "/"}$path"
    }

    private suspend fun call(
        method: String,
        path: String,
        body: JSONObject? = null
    ): JSONObject = withContext(Dispatchers.IO) {
        val reqBuilder = Request.Builder()
            .url("$baseUrl$path")
            .header("Accept", "application/json")
            .header("User-Agent", "ElkafiGames-Android/${BuildConfig.VERSION_NAME}")
        store.authToken?.takeIf { it.isNotBlank() }?.let {
            reqBuilder.header("Authorization", "Bearer $it")
        }
        when (method) {
            "GET" -> reqBuilder.get()
            "DELETE" -> reqBuilder.delete(body?.toString()?.toRequestBody(jsonType))
            else -> reqBuilder.method(method, (body?.toString() ?: "{}").toRequestBody(jsonType))
        }
        val resp = try {
            http.newCall(reqBuilder.build()).execute()
        } catch (e: Exception) {
            throw ApiException("لا يوجد اتصال بالخادم — تحقق من الإنترنت")
        }
        resp.use {
            val raw = it.body?.string().orEmpty()
            val json = runCatching { JSONObject(raw) }.getOrElse { JSONObject() }
            if (!it.isSuccessful) {
                val msg = json.optString("message").ifBlank { json.optString("error", "حدث خطأ (${it.code})") }
                throw ApiException(msg, it.code)
            }
            json
        }
    }

    private fun enc(v: String): String = URLEncoder.encode(v, "UTF-8")

    suspend fun getGames(category: String = "all", query: String = "", sort: String = "popular"): Pair<List<GameItem>, String> {
        val params = mutableListOf<String>()
        if (category.isNotBlank() && category != "all") params += "category=${enc(category)}"
        if (query.isNotBlank()) params += "q=${enc(query)}"
        if (sort.isNotBlank() && sort != "popular") params += "sort=${enc(sort)}"
        val qs = if (params.isEmpty()) "" else "?${params.joinToString("&")}"
        val res = call("GET", "/api/games$qs")
        val arr = res.optJSONArray("games") ?: JSONArray()
        val games = buildList {
            for (i in 0 until arr.length()) add(LocalStore.parseGame(arr.getJSONObject(i)))
        }
        val featured = res.optString("featuredGameId", "")
        if (category == "all" && query.isBlank() && sort == "popular") {
            store.saveCatalog(games, featured)
        }
        return games to featured
    }

    suspend fun getGameDetail(idOrSlug: String): GameItem {
        val res = call("GET", "/api/games/${enc(idOrSlug)}")
        return LocalStore.parseGame(res.getJSONObject("game"))
    }

    suspend fun getBundleManifest(gameId: String): BundleManifest {
        val o = call("GET", "/api/games/${enc(gameId)}/bundle")
        val filesArr = o.optJSONArray("files") ?: JSONArray()
        val files = buildList {
            for (i in 0 until filesArr.length()) {
                val f = filesArr.getJSONObject(i)
                add(BundleFile(f.optString("path"), f.optLong("size", 0), f.optString("url")))
            }
        }
        return BundleManifest(
            gameId = o.optString("gameId", gameId),
            slug = o.optString("slug"),
            titleAr = o.optString("titleAr"),
            orientation = o.optString("orientation", "any"),
            versionId = o.optString("versionId"),
            versionTag = o.optString("versionTag", "1.0.0"),
            entryFile = o.optString("entryFile", "index.html"),
            fileCount = o.optInt("fileCount", files.size),
            totalBytes = o.optLong("totalBytes", files.sumOf { it.size }),
            files = files
        )
    }

    suspend fun login(email: String, password: String): UserProfile {
        val res = call("POST", "/api/auth/login", JSONObject().put("email", email).put("password", password))
        res.optString("token").takeIf { it.isNotBlank() }?.let { store.authToken = it }
        val user = parseUser(res.getJSONObject("user"))
        store.saveUser(user)
        return user
    }

    suspend fun getGoogleClientId(): String {
        val res = call("GET", "/api/features")
        return res.optString("googleClientId", "").trim()
    }

    suspend fun getAdgemAppId(): String {
        val res = call("GET", "/api/features")
        return res.optString("adgemAppId", "").trim()
    }

    suspend fun loginWithGoogle(credential: String): UserProfile {
        val res = call("POST", "/api/auth/google", JSONObject().put("credential", credential))
        res.optString("token").takeIf { it.isNotBlank() }?.let { store.authToken = it }
        val user = parseUser(res.getJSONObject("user"))
        store.saveUser(user)
        return user
    }

    suspend fun requestAccountDeletion(): String {
        val res = call("POST", "/api/account/delete-request", JSONObject())
        return res.optString("message", "تم إنشاء رابط حذف الحساب المؤقت (5 دقائق)")
    }

    suspend fun requestEmailVerification(): String {
        val res = call("POST", "/api/account/verify-request", JSONObject())
        return res.optString("message", "تم إرسال رابط التفعيل إلى بريدك الإلكتروني")
    }

    suspend fun redeemPromo(code: String): String {
        val res = call("POST", "/api/promos/redeem", JSONObject().put("code", code.trim().uppercase()))
        return res.optString("message", "تم تفعيل الكود بنجاح!")
    }

    suspend fun claimAdReward(): String {
        val res = call("POST", "/api/account/ad-reward", JSONObject())
        return res.optString("message", "🎉 تم إضافة +5 كوينز إلى محفظتك!")
    }

    suspend fun register(displayName: String, email: String, password: String): UserProfile {
        val res = call(
            "POST",
            "/api/auth/register",
            JSONObject().put("displayName", displayName).put("email", email).put("password", password)
        )
        res.optString("token").takeIf { it.isNotBlank() }?.let { store.authToken = it }
        val user = parseUser(res.getJSONObject("user"))
        store.saveUser(user)
        return user
    }

    suspend fun logout() {
        runCatching { call("POST", "/api/auth/logout") }
        store.authToken = null
        store.saveUser(null)
    }

    suspend fun getMe(): UserProfile? {
        val res = call("GET", "/api/auth/me")
        val u = if (res.isNull("user")) null else parseUser(res.getJSONObject("user"))
        store.saveUser(u)
        return u
    }

    suspend fun toggleFavorite(gameId: String): Boolean {
        val res = call("POST", "/api/games/${enc(gameId)}/favorite")
        return res.optBoolean("favorited", false)
    }

    suspend fun getLeaderboard(gameId: String, period: String = "all"): Pair<List<LeaderboardEntry>, Pair<Int, Long>?> {
        val res = call("GET", "/api/games/${enc(gameId)}/leaderboard?period=$period")
        val arr = res.optJSONArray("scores") ?: JSONArray()
        val list = buildList {
            for (i in 0 until arr.length()) {
                val o = arr.getJSONObject(i)
                add(LeaderboardEntry(o.optString("user_id"), o.optString("display_name", "لاعب"), o.optLong("score"), o.optInt("xp")))
            }
        }
        val my = if (res.isNull("myEntry")) null else res.getJSONObject("myEntry").let { it.optInt("rank") to it.optLong("score") }
        return list to my
    }

    suspend fun getGlobalLeaderboard(): List<LeaderboardEntry> {
        val res = call("GET", "/api/leaderboard/global")
        val arr = res.optJSONArray("leaders") ?: JSONArray()
        return buildList {
            for (i in 0 until arr.length()) {
                val o = arr.getJSONObject(i)
                add(
                    LeaderboardEntry(
                        userId = o.optString("id"),
                        displayName = o.optString("display_name", "لاعب"),
                        score = o.optLong("xp"),
                        xp = o.optInt("xp"),
                        streak = o.optInt("current_streak", 0)
                    )
                )
            }
        }
    }

    suspend fun getRatings(gameId: String): List<RatingItem> {
        val res = call("GET", "/api/games/${enc(gameId)}/ratings")
        val arr = res.optJSONArray("ratings") ?: JSONArray()
        return buildList {
            for (i in 0 until arr.length()) {
                val o = arr.getJSONObject(i)
                add(
                    RatingItem(
                        userId = o.optString("user_id"),
                        displayName = o.optString("display_name", "لاعب"),
                        stars = o.optInt("stars", 5),
                        comment = o.optString("comment", ""),
                        replyText = if (o.isNull("reply_text")) "" else o.optString("reply_text", ""),
                        createdAt = o.optLong("created_at", 0)
                    )
                )
            }
        }
    }

    suspend fun submitRating(gameId: String, stars: Int, comment: String) {
        call("POST", "/api/games/${enc(gameId)}/ratings", JSONObject().put("stars", stars).put("comment", comment))
    }

    suspend fun deleteRating(gameId: String, targetUserId: String? = null) {
        val qs = if (targetUserId.isNullOrBlank()) "" else "?userId=${enc(targetUserId)}"
        call("DELETE", "/api/games/${enc(gameId)}/ratings$qs")
    }

    suspend fun getGameAchievements(gameId: String): List<GameAchievement> {
        val res = call("GET", "/api/games/${enc(gameId)}/achievements")
        val arr = res.optJSONArray("achievements") ?: JSONArray()
        return buildList {
            for (i in 0 until arr.length()) {
                val o = arr.getJSONObject(i)
                add(
                    GameAchievement(
                        code = o.optString("code"),
                        titleAr = o.optString("title_ar"),
                        descriptionAr = o.optString("description_ar"),
                        icon = o.optString("icon", "🏅"),
                        xpReward = o.optInt("xp_reward", 20),
                        unlocked = o.optBoolean("unlocked", false)
                    )
                )
            }
        }
    }

    suspend fun unlockGameAchievement(gameId: String, code: String) {
        call("POST", "/api/games/${enc(gameId)}/achievements/unlock", JSONObject().put("code", code))
    }

    suspend fun startSession(gameId: String): Pair<String, String> {
        val res = call("POST", "/api/games/${enc(gameId)}/session")
        return res.optString("sessionId") to res.optString("iframeUrl")
    }

    suspend fun sendHeartbeat(gameId: String, sessionId: String, durationSec: Int) {
        runCatching {
            call("POST", "/api/games/${enc(gameId)}/session/${enc(sessionId)}/heartbeat", JSONObject().put("durationSec", durationSec))
        }
    }

    suspend fun submitScore(gameId: String, score: Long, sessionId: String = ""): JSONObject {
        return call("POST", "/api/games/${enc(gameId)}/score", JSONObject().put("score", score).put("sessionId", sessionId))
    }

    suspend fun putCloudSave(gameId: String, slot: String, saveJson: String) {
        call("PUT", "/api/games/${enc(gameId)}/save?slot=${enc(slot)}", JSONObject().put("data", JSONObject(saveJson)))
    }

    suspend fun getCloudSave(gameId: String, slot: String): String? {
        val res = call("GET", "/api/games/${enc(gameId)}/save?slot=${enc(slot)}")
        return if (res.isNull("data")) null else res.optJSONObject("data")?.toString()
    }

    suspend fun getTournaments(): List<TournamentItem> {
        val res = call("GET", "/api/tournaments")
        val arr = res.optJSONArray("tournaments") ?: JSONArray()
        return buildList {
            for (i in 0 until arr.length()) {
                val o = arr.getJSONObject(i)
                add(
                    TournamentItem(
                        id = o.optString("id"),
                        gameId = o.optString("game_id"),
                        gameTitle = o.optString("game_title", ""),
                        titleAr = o.optString("title_ar"),
                        descriptionAr = o.optString("description_ar", ""),
                        prizeText = o.optString("prize_text", ""),
                        xpReward = o.optInt("xp_reward", 150),
                        playersCount = o.optInt("players_count", 0),
                        endsAt = o.optLong("ends_at", 0),
                        joined = o.optBoolean("joined", false) || o.optInt("joined", 0) == 1,
                        status = o.optString("status", "active")
                    )
                )
            }
        }
    }

    suspend fun joinTournament(id: String) {
        call("POST", "/api/tournaments/${enc(id)}/join")
    }

    suspend fun getChallenges(): List<ChallengeItem> {
        val res = call("GET", "/api/challenges")
        val arr = res.optJSONArray("challenges") ?: JSONArray()
        return buildList {
            for (i in 0 until arr.length()) {
                val o = arr.getJSONObject(i)
                add(
                    ChallengeItem(
                        id = o.optString("id"),
                        titleAr = o.optString("title_ar"),
                        descriptionAr = o.optString("description_ar", ""),
                        targetValue = o.optInt("target_value", 1),
                        progress = o.optInt("progress", 0),
                        xpReward = o.optInt("xp_reward", 50),
                        claimed = o.optBoolean("claimed", false)
                    )
                )
            }
        }
    }

    suspend fun claimChallenge(id: String) {
        call("POST", "/api/challenges/${enc(id)}/claim")
    }

    suspend fun getChatMessages(room: String): List<ChatMessageItem> {
        val res = call("GET", "/api/chat/messages?room=${enc(room)}")
        val arr = res.optJSONArray("messages") ?: JSONArray()
        return buildList {
            for (i in 0 until arr.length()) {
                val o = arr.getJSONObject(i)
                add(
                    ChatMessageItem(
                        id = o.optString("id"),
                        userId = o.optString("user_id"),
                        displayName = o.optString("display_name", "لاعب"),
                        message = o.optString("message"),
                        room = o.optString("room", room),
                        createdAt = o.optLong("created_at", 0),
                        role = o.optString("role", "player")
                    )
                )
            }
        }
    }

    suspend fun sendChatMessage(room: String, message: String) {
        call("POST", "/api/chat/messages", JSONObject().put("room", room).put("message", message))
    }

    suspend fun getNotifications(): List<NotificationItem> {
        val res = call("GET", "/api/notifications")
        val arr = res.optJSONArray("notifications") ?: JSONArray()
        return buildList {
            for (i in 0 until arr.length()) {
                val o = arr.getJSONObject(i)
                add(
                    NotificationItem(
                        id = o.optString("id"),
                        kind = o.optString("kind", "info"),
                        title = o.optString("title"),
                        body = o.optString("body", ""),
                        isRead = o.optInt("is_read", 0) == 1,
                        createdAt = o.optLong("created_at", 0)
                    )
                )
            }
        }
    }

    suspend fun markNotificationsRead() {
        call("POST", "/api/notifications/read")
    }

    suspend fun getCheckin(): CheckinState {
        val o = call("GET", "/api/account/checkin")
        return CheckinState(o.optBoolean("claimedToday", false), o.optInt("streakDay", 1), o.optInt("nextXp", 10))
    }

    suspend fun claimCheckin(): Int {
        val o = call("POST", "/api/account/checkin")
        return o.optInt("xpAwarded", 10)
    }

    suspend fun getTelegramLink(): TelegramLinkState {
        val o = call("GET", "/api/account/telegram-link")
        return TelegramLinkState(
            configured = o.optBoolean("configured", false),
            linked = o.optBoolean("linked", false),
            username = o.optString("username", ""),
            botUsername = o.optString("botUsername", "")
        )
    }

    suspend fun generateTelegramLinkCode(): Pair<String, String> {
        val o = call("POST", "/api/account/telegram-link")
        return o.optString("code") to o.optString("botUsername", "")
    }

    suspend fun unlinkTelegram() {
        call("DELETE", "/api/account/telegram-link")
    }

    suspend fun getWallet(): WalletState {
        val o = call("GET", "/api/account/wallet")
        val ref = o.optJSONObject("referral") ?: JSONObject()
        val cosArr = o.optJSONArray("cosmetics") ?: JSONArray()
        val owned = buildSet {
            for (i in 0 until cosArr.length()) add(cosArr.getJSONObject(i).optString("item_id"))
        }
        val redArr = o.optJSONArray("redemptions") ?: JSONArray()
        val reds = buildList {
            for (i in 0 until redArr.length()) {
                val r = redArr.getJSONObject(i)
                add(RedemptionItem(r.optString("id"), r.optString("item_title"), r.optInt("coin_cost"), r.optString("status")))
            }
        }
        val txArr = o.optJSONArray("transactions") ?: JSONArray()
        val txs = buildList {
            for (i in 0 until txArr.length()) {
                val t = txArr.getJSONObject(i)
                add(CoinTxItem(t.optString("id"), t.optInt("delta"), t.optString("note")))
            }
        }
        return WalletState(
            coinsBalance = o.optInt("coinsBalance", 0),
            totalEarned = o.optInt("totalEarned", 0),
            mruPerUsd = o.optInt("mruPerUsd", 40),
            refCode = ref.optString("code", ""),
            refUrl = ref.optString("url", "$baseUrl/home"),
            totalInvited = ref.optInt("totalInvited", 0),
            verifiedInvited = ref.optInt("verifiedInvited", 0),
            inviterBonus = ref.optInt("inviterBonusCoins", 40),
            inviteeBonus = ref.optInt("inviteeBonusCoins", 20),
            ownedItemIds = owned,
            redemptions = reds,
            transactions = txs
        )
    }

    suspend fun getRewards(): List<RewardItem> {
        val o = call("GET", "/api/rewards")
        val arr = o.optJSONArray("items") ?: JSONArray()
        return buildList {
            for (i in 0 until arr.length()) {
                val r = arr.getJSONObject(i)
                add(
                    RewardItem(
                        id = r.optString("id"),
                        titleAr = r.optString("title_ar"),
                        descriptionAr = r.optString("description_ar"),
                        kind = r.optString("kind", "cosmetic"),
                        coinCost = r.optInt("coin_cost", 100),
                        mruValue = r.optInt("mru_value", 0),
                        stock = r.optInt("stock", -1)
                    )
                )
            }
        }
    }

    suspend fun redeemReward(itemId: String, deliveryMethod: String, destination: String): String {
        val o = call(
            "POST",
            "/api/rewards/${enc(itemId)}/redeem",
            JSONObject().put("deliveryMethod", deliveryMethod).put("destination", destination)
        )
        return o.optString("status", "pending")
    }

    suspend fun tipDeveloper(gameId: String, coins: Int): Int {
        val o = call("POST", "/api/games/${enc(gameId)}/tip", JSONObject().put("coins", coins))
        return o.optInt("devCoins", coins)
    }

    suspend fun getActiveAd(placement: String = "banner_home"): AdDeliveryResult {
        val o = call("GET", "/api/ads/active?placement=${enc(placement)}")
        val enabled = o.optBoolean("adsEnabled", true)
        val adObj = if (o.isNull("ad")) null else o.optJSONObject("ad")
        val ad = adObj?.let {
            ActiveAd(
                id = it.optString("id"),
                title = it.optString("title"),
                description = it.optString("description"),
                imageUrl = if (it.isNull("image_url")) null else it.optString("image_url").takeIf { s -> s.isNotBlank() },
                ctaText = it.optString("cta_text", "زيارة"),
                ctaUrl = it.optString("cta_url", ""),
                adType = it.optString("ad_type", "image"),
                htmlCode = it.optString("html_code", "")
            )
        }
        return AdDeliveryResult(adsEnabled = enabled, ad = ad)
    }

    suspend fun trackAdEvent(adId: String, type: String) {
        if (adId.isBlank()) return
        runCatching {
            call("POST", "/api/ads/${enc(adId)}/event", JSONObject().put("type", type))
        }
    }

    suspend fun getLatestAppUpdate(): AppUpdateInfo {
        val o = call("GET", "/api/app/latest")
        return AppUpdateInfo(
            versionCode = o.optInt("versionCode", 1),
            versionName = o.optString("versionName", "1.0.0"),
            downloadUrl = o.optString("downloadUrl", ""),
            releaseNotesAr = o.optString("releaseNotesAr", "")
        )
    }

    suspend fun getSpinState(): SpinState {
        val o = call("GET", "/api/account/spin")
        val p = if (o.isNull("prize")) null else o.optJSONObject("prize")
        return SpinState(
            spunToday = o.optBoolean("spunToday", false),
            prizeLabel = p?.optString("label", "").orEmpty()
        )
    }

    suspend fun doDailySpin(): String {
        val o = call("POST", "/api/account/spin")
        return o.optJSONObject("prize")?.optString("label", "+15 XP") ?: "+15 XP"
    }

    suspend fun getAccountStreak(): Int {
        return runCatching {
            val o = call("GET", "/api/account/stats")
            o.optJSONObject("streak")?.optInt("current_streak", 0) ?: 0
        }.getOrDefault(0)
    }

    suspend fun syncPendingScores(): Int {
        if (store.authToken.isNullOrBlank()) return 0
        var synced = 0
        for (p in store.getPendingScores()) {
            try {
                submitScore(p.gameId, p.score, p.sessionId)
                store.removePendingScore(p.id)
                synced++
            } catch (e: ApiException) {
                if (e.status in 400..499 && e.status != 401 && e.status != 429) {
                    store.removePendingScore(p.id)
                }
            } catch (_: Exception) {
                break
            }
        }
        return synced
    }

    private fun parseUser(o: JSONObject): UserProfile = UserProfile(
        id = o.optString("id"),
        email = o.optString("email"),
        displayName = o.optString("displayName", o.optString("display_name", "لاعب")),
        role = o.optString("role", "player"),
        xp = o.optInt("xp", 0),
        level = o.optInt("level", 1),
        isAdmin = o.optBoolean("isAdmin", false),
        unreadNotifications = o.optInt("unreadNotifications", 0)
    )
}
