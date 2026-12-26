package app.elkafi.games.ui.screens

import android.content.Intent
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.elkafi.games.data.ApiClient
import app.elkafi.games.model.*
import app.elkafi.games.ui.components.*
import app.elkafi.games.ui.theme.DangerRed
import app.elkafi.games.ui.theme.Gold
import app.elkafi.games.ui.theme.GoldSoft
import app.elkafi.games.ui.theme.OkGreen
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun GameDetailSheet(
    game: GameItem,
    downloaded: DownloadedGame?,
    progress: DownloadProgress?,
    currentUser: UserProfile?,
    api: ApiClient,
    onDismiss: () -> Unit,
    onDownload: (GameItem) -> Unit,
    onPlayOffline: (DownloadedGame) -> Unit,
    onPlayOnline: (GameItem) -> Unit,
    onDeleteDownload: (String) -> Unit,
    onFavoriteToggled: (Boolean) -> Unit,
    onToast: (String) -> Unit
) {
    val ctx = LocalContext.current
    val scope = rememberCoroutineScope()
    val hasUpdate = downloaded != null && game.activeVersionId.isNotBlank() && downloaded.versionId != game.activeVersionId

    var tab by remember { mutableStateOf(0) } // 0=about, 1=leaderboard, 2=ratings
    var lbPeriod by remember { mutableStateOf("all") }
    var leaderboard by remember { mutableStateOf<List<LeaderboardEntry>>(emptyList()) }
    var myRank by remember { mutableStateOf<Pair<Int, Long>?>(null) }
    var ratings by remember { mutableStateOf<List<RatingItem>>(emptyList()) }
    var achievements by remember { mutableStateOf<List<GameAchievement>>(emptyList()) }
    var newStars by remember { mutableStateOf(5) }
    var newComment by remember { mutableStateOf("") }
    var isFav by remember(game.id, game.isFav) { mutableStateOf(game.isFav) }

    fun refreshLb(period: String) {
        scope.launch {
            runCatching { api.getLeaderboard(game.id, period) }.onSuccess { (list, my) ->
                leaderboard = list
                myRank = my
            }
        }
    }

    fun refreshRatings() {
        scope.launch {
            runCatching { api.getRatings(game.id) }.onSuccess { ratings = it }
        }
    }

    LaunchedEffect(game.id) {
        refreshLb(lbPeriod)
        refreshRatings()
        runCatching { api.getGameAchievements(game.id) }.onSuccess { achievements = it }
    }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        containerColor = MaterialTheme.colorScheme.background,
        dragHandle = { BottomSheetDefaults.DragHandle() }
    ) {
        LazyColumn(
            modifier = Modifier
                .fillMaxWidth()
                .fillMaxHeight(0.88f)
                .padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            contentPadding = PaddingValues(bottom = 28.dp)
        ) {
            item {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(175.dp)
                        .clip(RoundedCornerShape(18.dp))
                ) {
                    GameCover(api.resolveMediaUrl(game.thumbnailUrl), game.titleAr, Modifier.fillMaxSize())
                }
            }

            item {
                Text(game.titleAr, fontSize = 22.sp, fontWeight = FontWeight.Black)
                Spacer(Modifier.height(6.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    PillBadge(categoryLabel(game.category), accent = true)
                    if (game.bundleSizeKb > 0) PillBadge(formatBytes(game.bundleSizeKb * 1024L))
                    if (game.avgRating > 0) PillBadge("★ ${String.format("%.1f", game.avgRating)}")
                    PillBadge("${game.playsCount} جلسة")
                }
            }

            // Primary Action Area: Download / Progress / Play Offline / Update / Delete
            item {
                if (progress != null) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(14.dp))
                            .background(MaterialTheme.colorScheme.surface)
                            .padding(14.dp)
                    ) {
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text("جاري التنزيل للعب بدون إنترنت...", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                            Text("${(progress.fraction * 100).toInt()}%", fontWeight = FontWeight.Black, color = Gold)
                        }
                        Spacer(Modifier.height(8.dp))
                        LinearProgressIndicator(
                            progress = { progress.fraction },
                            color = Gold,
                            modifier = Modifier.fillMaxWidth().height(8.dp).clip(RoundedCornerShape(99.dp))
                        )
                        Spacer(Modifier.height(4.dp))
                        Text(
                            "${formatBytes(progress.downloadedBytes)} / ${formatBytes(progress.totalBytes)} (${progress.filesDone}/${progress.filesTotal} ملف)",
                            fontSize = 11.5.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                } else {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        if (downloaded != null && !hasUpdate) {
                            Button(
                                onClick = { onPlayOffline(downloaded) },
                                colors = ButtonDefaults.buttonColors(containerColor = OkGreen, contentColor = Color(0xFF06160E)),
                                shape = RoundedCornerShape(14.dp),
                                modifier = Modifier.weight(1f).height(48.dp)
                            ) {
                                Icon(Icons.Rounded.PlayArrow, contentDescription = null)
                                Spacer(Modifier.width(6.dp))
                                Text("العب أوفلاين مجاناً", fontWeight = FontWeight.Black)
                            }
                            OutlinedIconButton(
                                onClick = { onDeleteDownload(game.id) },
                                shape = RoundedCornerShape(14.dp),
                                modifier = Modifier.size(48.dp)
                            ) {
                                Icon(Icons.Rounded.DeleteOutline, contentDescription = "حذف", tint = DangerRed)
                            }
                        } else {
                            Button(
                                onClick = { onDownload(game) },
                                colors = ButtonDefaults.buttonColors(containerColor = Gold, contentColor = Color(0xFF0A0D14)),
                                shape = RoundedCornerShape(14.dp),
                                modifier = Modifier.weight(1f).height(48.dp)
                            ) {
                                Icon(if (hasUpdate) Icons.Rounded.SystemUpdate else Icons.Rounded.Download, contentDescription = null)
                                Spacer(Modifier.width(6.dp))
                                Text(if (hasUpdate) "تحديث اللعبة" else "تنزيل للعب أوفلاين", fontWeight = FontWeight.Black)
                            }
                            FilledTonalButton(
                                onClick = { onPlayOnline(game) },
                                shape = RoundedCornerShape(14.dp),
                                modifier = Modifier.height(48.dp)
                            ) {
                                Icon(Icons.Rounded.PlayArrow, contentDescription = "تشغيل مباشر")
                            }
                        }
                    }
                }

                Spacer(Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedButton(
                        onClick = {
                            scope.launch {
                                runCatching { api.toggleFavorite(game.id) }
                                    .onSuccess { fav ->
                                        isFav = fav
                                        onFavoriteToggled(fav)
                                        onToast(if (fav) "أُضيفت إلى المفضلة" else "أُزيلت من المفضلة")
                                    }
                                    .onFailure { onToast(it.message ?: "سجّل الدخول أولاً") }
                            }
                        },
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        Icon(if (isFav) Icons.Rounded.Favorite else Icons.Rounded.FavoriteBorder, contentDescription = null, tint = if (isFav) DangerRed else Gold, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(if (isFav) "في المفضلة" else "مفضلة", fontSize = 12.5.sp)
                    }
                    OutlinedButton(
                        onClick = {
                            val send = Intent(Intent.ACTION_SEND).apply {
                                type = "text/plain"
                                putExtra(Intent.EXTRA_TEXT, "تحدّاك في لعبة ${game.titleAr} على الكافي للألعاب!\nhttps://games.elkafi.app/play?game=${game.id}")
                            }
                            ctx.startActivity(Intent.createChooser(send, "مشاركة اللعبة"))
                        },
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        Icon(Icons.Rounded.Share, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("مشاركة", fontSize = 12.5.sp)
                    }
                }
            }

            // 3 Clean Tabs
            item {
                TabRow(selectedTabIndex = tab, containerColor = Color.Transparent) {
                    Tab(selected = tab == 0, onClick = { tab = 0 }, text = { Text("عن اللعبة", fontWeight = FontWeight.Bold) })
                    Tab(selected = tab == 1, onClick = { tab = 1 }, text = { Text("الصدارة", fontWeight = FontWeight.Bold) })
                    Tab(selected = tab == 2, onClick = { tab = 2 }, text = { Text("التقييمات", fontWeight = FontWeight.Bold) })
                }
            }

            when (tab) {
                0 -> {
                    item {
                        Text(
                            game.descriptionAr.ifBlank { "استمتع بهذه اللعبة مجاناً مباشرة على هاتفك مع دعم اللعب بدون إنترنت." },
                            fontSize = 13.5.sp,
                            lineHeight = 22.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Spacer(Modifier.height(8.dp))
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Text("المطور: ${game.developerName}", fontSize = 12.5.sp, fontWeight = FontWeight.Bold)
                            FilledTonalButton(
                                onClick = {
                                    scope.launch {
                                        runCatching { api.tipDeveloper(game.id, 10) }
                                            .onSuccess { got -> onToast("💝 تم دعم المطور! وصلته +$got كوينز") }
                                            .onFailure { onToast(it.message ?: "سجّل الدخول أو تحقق من رصيد الكوينز") }
                                    }
                                },
                                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 4.dp),
                                modifier = Modifier.height(34.dp)
                            ) { Text("💝 دعم (10 كوينز)", fontSize = 11.5.sp, fontWeight = FontWeight.Bold) }
                        }
                    }
                    if (achievements.isNotEmpty()) {
                        item {
                            Text("إنجازات اللعبة", fontSize = 14.sp, fontWeight = FontWeight.ExtraBold)
                            Spacer(Modifier.height(6.dp))
                            achievements.forEach { a ->
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(vertical = 3.dp)
                                        .clip(RoundedCornerShape(12.dp))
                                        .background(if (a.unlocked) GoldSoft else MaterialTheme.colorScheme.surface)
                                        .padding(10.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(a.icon, fontSize = 20.sp)
                                    Spacer(Modifier.width(10.dp))
                                    Column(Modifier.weight(1f)) {
                                        Text(a.titleAr, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                        if (a.descriptionAr.isNotBlank()) {
                                            Text(a.descriptionAr, fontSize = 11.5.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                        }
                                    }
                                    PillBadge("+${a.xpReward} XP", accent = a.unlocked)
                                }
                            }
                        }
                    }
                }

                1 -> {
                    item {
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            FilterChip(
                                selected = lbPeriod == "all",
                                onClick = { lbPeriod = "all"; refreshLb("all") },
                                label = { Text("الكل") },
                                colors = FilterChipDefaults.filterChipColors(selectedContainerColor = Gold, selectedLabelColor = Color(0xFF0A0D14))
                            )
                            FilterChip(
                                selected = lbPeriod == "week",
                                onClick = { lbPeriod = "week"; refreshLb("week") },
                                label = { Text("هذا الأسبوع") },
                                colors = FilterChipDefaults.filterChipColors(selectedContainerColor = Gold, selectedLabelColor = Color(0xFF0A0D14))
                            )
                        }
                        myRank?.let { (rk, sc) ->
                            Spacer(Modifier.height(6.dp))
                            Surface(color = GoldSoft, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth()) {
                                Text(
                                    "ترتيبك: #$rk • $sc نقطة",
                                    color = Gold,
                                    fontWeight = FontWeight.ExtraBold,
                                    modifier = Modifier.padding(12.dp)
                                )
                            }
                        }
                    }
                    if (leaderboard.isEmpty()) {
                        item { EmptyState("🏆", "لا توجد نتائج مسجلة بعد", "كن أول بطل يسجل نتيجة!") }
                    } else {
                        items(leaderboard.indices.toList()) { i ->
                            val r = leaderboard[i]
                            val medal = when (i) { 0 -> "🥇"; 1 -> "🥈"; 2 -> "🥉"; else -> "${i + 1}." }
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(if (currentUser?.id == r.userId) GoldSoft else MaterialTheme.colorScheme.surface)
                                    .padding(horizontal = 12.dp, vertical = 10.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text("$medal  ${r.displayName}", fontWeight = FontWeight.Bold, fontSize = 13.5.sp)
                                Text("${r.score}", color = Gold, fontWeight = FontWeight.Black, fontSize = 14.sp)
                            }
                        }
                    }
                }

                2 -> {
                    item {
                        Surface(
                            color = MaterialTheme.colorScheme.surface,
                            shape = RoundedCornerShape(14.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(modifier = Modifier.padding(12.dp)) {
                                Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                    (1..5).forEach { s ->
                                        IconButton(onClick = { newStars = s }, modifier = Modifier.size(34.dp)) {
                                            Icon(
                                                if (s <= newStars) Icons.Rounded.Star else Icons.Rounded.StarBorder,
                                                contentDescription = null,
                                                tint = Gold
                                            )
                                        }
                                    }
                                }
                                OutlinedTextField(
                                    value = newComment,
                                    onValueChange = { newComment = it.take(300) },
                                    placeholder = { Text("اكتب رأيك في اللعبة...") },
                                    modifier = Modifier.fillMaxWidth(),
                                    shape = RoundedCornerShape(12.dp),
                                    maxLines = 3
                                )
                                Spacer(Modifier.height(8.dp))
                                Button(
                                    onClick = {
                                        scope.launch {
                                            runCatching { api.submitRating(game.id, newStars, newComment.trim()) }
                                                .onSuccess {
                                                    newComment = ""
                                                    onToast("تم إرسال تقييمك")
                                                    refreshRatings()
                                                }
                                                .onFailure { onToast(it.message ?: "سجّل الدخول لتقييم اللعبة") }
                                        }
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = Gold, contentColor = Color(0xFF0A0D14)),
                                    shape = RoundedCornerShape(10.dp)
                                ) {
                                    Text("إرسال التقييم", fontWeight = FontWeight.Bold)
                                }
                            }
                        }
                    }
                    if (ratings.isEmpty()) {
                        item { EmptyState("💬", "لا توجد تقييمات بعد") }
                    } else {
                        items(ratings, key = { it.userId }) { r ->
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(MaterialTheme.colorScheme.surface)
                                    .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(12.dp))
                                    .padding(12.dp)
                            ) {
                                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                    Text(r.displayName, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        Text("★".repeat(r.stars.coerceIn(1, 5)), color = Gold, fontSize = 12.sp)
                                        if (currentUser != null && (currentUser.id == r.userId || currentUser.isAdmin)) {
                                            IconButton(
                                                onClick = {
                                                    scope.launch {
                                                        val target = if (currentUser.isAdmin && currentUser.id != r.userId) r.userId else null
                                                        runCatching { api.deleteRating(game.id, target) }
                                                            .onSuccess { onToast("تم حذف التقييم"); refreshRatings() }
                                                            .onFailure { onToast(it.message ?: "تعذر الحذف") }
                                                    }
                                                },
                                                modifier = Modifier.size(28.dp)
                                            ) {
                                                Icon(Icons.Rounded.DeleteOutline, contentDescription = "حذف", tint = DangerRed, modifier = Modifier.size(16.dp))
                                            }
                                        }
                                    }
                                }
                                if (r.comment.isNotBlank()) {
                                    Spacer(Modifier.height(4.dp))
                                    Text(r.comment, fontSize = 12.5.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                                if (r.replyText.isNotBlank()) {
                                    Spacer(Modifier.height(6.dp))
                                    Surface(color = GoldSoft, shape = RoundedCornerShape(8.dp), modifier = Modifier.fillMaxWidth()) {
                                        Text(
                                            "رد المطور: ${r.replyText}",
                                            fontSize = 12.sp,
                                            modifier = Modifier.padding(8.dp)
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
