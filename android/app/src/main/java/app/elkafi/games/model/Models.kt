package app.elkafi.games.model

data class GameItem(
    val id: String,
    val slug: String,
    val titleAr: String,
    val titleEn: String,
    val descriptionAr: String,
    val category: String,
    val orientation: String,
    val thumbnailUrl: String?,
    val playsCount: Int,
    val bundleSizeKb: Int,
    val avgRating: Double,
    val ratingsCount: Int,
    val developerName: String,
    val activeVersionId: String,
    val isFav: Boolean = false
)

data class BundleFile(
    val path: String,
    val size: Long,
    val url: String
)

data class BundleManifest(
    val gameId: String,
    val slug: String,
    val titleAr: String,
    val orientation: String,
    val versionId: String,
    val versionTag: String,
    val entryFile: String,
    val fileCount: Int,
    val totalBytes: Long,
    val files: List<BundleFile>
)

data class DownloadedGame(
    val gameId: String,
    val slug: String,
    val titleAr: String,
    val category: String,
    val orientation: String,
    val thumbnailUrl: String?,
    val versionId: String,
    val versionTag: String,
    val entryFile: String,
    val totalBytes: Long,
    val downloadedAt: Long
)

data class PendingScore(
    val id: String,
    val gameId: String,
    val score: Long,
    val sessionId: String,
    val createdAt: Long
)

data class UserProfile(
    val id: String,
    val email: String,
    val displayName: String,
    val role: String,
    val xp: Int,
    val level: Int,
    val isAdmin: Boolean,
    val unreadNotifications: Int = 0
)

data class LeaderboardEntry(
    val userId: String,
    val displayName: String,
    val score: Long,
    val xp: Int = 0,
    val streak: Int = 0
)

data class RatingItem(
    val userId: String,
    val displayName: String,
    val stars: Int,
    val comment: String,
    val replyText: String = "",
    val createdAt: Long = 0
)

data class GameAchievement(
    val code: String,
    val titleAr: String,
    val descriptionAr: String,
    val icon: String,
    val xpReward: Int,
    val unlocked: Boolean
)

data class TournamentItem(
    val id: String,
    val gameId: String,
    val gameTitle: String,
    val titleAr: String,
    val descriptionAr: String,
    val prizeText: String,
    val xpReward: Int,
    val playersCount: Int,
    val endsAt: Long,
    val joined: Boolean,
    val status: String
)

data class ChallengeItem(
    val id: String,
    val titleAr: String,
    val descriptionAr: String,
    val targetValue: Int,
    val progress: Int,
    val xpReward: Int,
    val claimed: Boolean
)

data class ChatMessageItem(
    val id: String,
    val userId: String,
    val displayName: String,
    val message: String,
    val room: String,
    val createdAt: Long,
    val role: String = "player"
)

data class NotificationItem(
    val id: String,
    val kind: String,
    val title: String,
    val body: String,
    val isRead: Boolean,
    val createdAt: Long
)

data class CheckinState(
    val claimedToday: Boolean,
    val streakDay: Int,
    val nextXp: Int
)

data class TelegramLinkState(
    val configured: Boolean,
    val linked: Boolean,
    val username: String,
    val botUsername: String
)

data class RewardItem(
    val id: String,
    val titleAr: String,
    val descriptionAr: String,
    val kind: String,
    val coinCost: Int,
    val mruValue: Int,
    val stock: Int
)

data class RedemptionItem(
    val id: String,
    val itemTitle: String,
    val coinCost: Int,
    val status: String
)

data class CoinTxItem(
    val id: String,
    val delta: Int,
    val note: String
)

data class WalletState(
    val coinsBalance: Int,
    val totalEarned: Int,
    val mruPerUsd: Int,
    val refCode: String,
    val refUrl: String,
    val totalInvited: Int,
    val verifiedInvited: Int,
    val inviterBonus: Int,
    val inviteeBonus: Int,
    val ownedItemIds: Set<String>,
    val redemptions: List<RedemptionItem>,
    val transactions: List<CoinTxItem>
)

data class ActiveAd(
    val id: String,
    val title: String,
    val description: String,
    val imageUrl: String?,
    val ctaText: String,
    val ctaUrl: String,
    val adType: String,
    val htmlCode: String
)

data class AdDeliveryResult(
    val adsEnabled: Boolean,
    val ad: ActiveAd?
)

data class AppUpdateInfo(
    val versionCode: Int,
    val versionName: String,
    val downloadUrl: String,
    val releaseNotesAr: String
)

data class SpinState(
    val spunToday: Boolean,
    val prizeLabel: String
)

data class DownloadProgress(
    val gameId: String,
    val downloadedBytes: Long,
    val totalBytes: Long,
    val filesDone: Int,
    val filesTotal: Int
) {
    val fraction: Float
        get() = if (totalBytes > 0) (downloadedBytes.toFloat() / totalBytes.toFloat()).coerceIn(0f, 1f)
        else if (filesTotal > 0) (filesDone.toFloat() / filesTotal.toFloat()).coerceIn(0f, 1f)
        else 0f
}
