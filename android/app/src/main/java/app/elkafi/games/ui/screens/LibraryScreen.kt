package app.elkafi.games.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.elkafi.games.model.DownloadedGame
import app.elkafi.games.model.GameItem
import app.elkafi.games.ui.components.EmptyState
import app.elkafi.games.ui.components.GameCover
import app.elkafi.games.ui.components.categoryLabel
import app.elkafi.games.ui.components.formatBytes
import app.elkafi.games.ui.theme.DangerRed
import app.elkafi.games.ui.theme.Gold
import app.elkafi.games.ui.theme.OkGreen

@Composable
fun LibraryScreen(
    downloaded: List<DownloadedGame>,
    allGames: List<GameItem>,
    pendingScoresCount: Int,
    resolveCover: (String?) -> String?,
    onPlayOffline: (DownloadedGame) -> Unit,
    onUpdateGame: (GameItem) -> Unit,
    onDeleteGame: (String) -> Unit,
    onClearAll: () -> Unit,
    onSyncScores: () -> Unit,
    onOpenGame: (GameItem) -> Unit
) {
    var tab by remember { mutableStateOf(0) } // 0 = Downloaded, 1 = Favorites
    val totalBytes = remember(downloaded) { downloaded.sumOf { it.totalBytes } }
    val favorites = remember(allGames) { allGames.filter { it.isFav } }
    val gamesById = remember(allGames) { allGames.associateBy { it.id } }

    Column(modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp)) {
        Row(
            modifier = Modifier.fillMaxWidth().padding(vertical = 14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text("مكتبتي", fontSize = 20.sp, fontWeight = FontWeight.Black)
            if (downloaded.isNotEmpty() && tab == 0) {
                TextButton(onClick = onClearAll) {
                    Text("تحرير المساحة", color = DangerRed, fontSize = 12.5.sp, fontWeight = FontWeight.Bold)
                }
            }
        }

        // Storage usage & Offline Sync card
        Surface(
            color = MaterialTheme.colorScheme.surface,
            shape = RoundedCornerShape(16.dp),
            border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            modifier = Modifier.fillMaxWidth()
        ) {
            Row(
                modifier = Modifier.padding(14.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text("الألعاب المُنزّلة: ${downloaded.size}", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                    Spacer(Modifier.height(2.dp))
                    Text("المساحة المستخدمة: ${formatBytes(totalBytes)}", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
                if (pendingScoresCount > 0) {
                    FilledTonalButton(onClick = onSyncScores, contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp)) {
                        Icon(Icons.Rounded.Sync, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("مزامنة ($pendingScoresCount)", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    }
                } else {
                    Surface(color = OkGreen.copy(alpha = 0.14f), shape = RoundedCornerShape(99.dp)) {
                        Text(
                            "أوفلاين جاهز",
                            color = OkGreen,
                            fontSize = 11.5.sp,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
                        )
                    }
                }
            }
        }

        Spacer(Modifier.height(12.dp))

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            FilterChip(
                selected = tab == 0,
                onClick = { tab = 0 },
                label = { Text("المُنزّلة (${downloaded.size})") },
                colors = FilterChipDefaults.filterChipColors(selectedContainerColor = Gold, selectedLabelColor = Color(0xFF0A0D14))
            )
            FilterChip(
                selected = tab == 1,
                onClick = { tab = 1 },
                label = { Text("المفضلة (${favorites.size})") },
                colors = FilterChipDefaults.filterChipColors(selectedContainerColor = Gold, selectedLabelColor = Color(0xFF0A0D14))
            )
        }

        Spacer(Modifier.height(10.dp))

        LazyColumn(
            verticalArrangement = Arrangement.spacedBy(10.dp),
            contentPadding = PaddingValues(bottom = 20.dp),
            modifier = Modifier.fillMaxSize()
        ) {
            if (tab == 0) {
                if (downloaded.isEmpty()) {
                    item { EmptyState("📥", "لا توجد ألعاب مُنزّلة بعد", "افتح أي لعبة واضغط «تنزيل» للعبها مجاناً بدون إنترنت") }
                } else {
                    items(downloaded, key = { it.gameId }) { d ->
                        val live = gamesById[d.gameId]
                        val hasUpdate = live != null && live.activeVersionId.isNotBlank() && live.activeVersionId != d.versionId
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(16.dp))
                                .background(MaterialTheme.colorScheme.surface)
                                .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(16.dp))
                                .clickable { onPlayOffline(d) }
                                .padding(10.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            GameCover(
                                imageUrl = resolveCover(d.thumbnailUrl),
                                title = d.titleAr,
                                modifier = Modifier.size(64.dp).clip(RoundedCornerShape(12.dp))
                            )
                            Spacer(Modifier.width(12.dp))
                            Column(modifier = Modifier.weight(1f)) {
                                Text(d.titleAr, fontWeight = FontWeight.ExtraBold, fontSize = 14.5.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                Text(
                                    "${categoryLabel(d.category)} • ${formatBytes(d.totalBytes)} • v${d.versionTag}",
                                    fontSize = 11.5.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                if (hasUpdate) {
                                    Text("تحديث جديد متاح!", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Gold)
                                }
                            }
                            if (hasUpdate && live != null) {
                                IconButton(onClick = { onUpdateGame(live) }) {
                                    Icon(Icons.Rounded.SystemUpdate, contentDescription = "تحديث", tint = Gold)
                                }
                            }
                            IconButton(onClick = { onPlayOffline(d) }) {
                                Icon(Icons.Rounded.PlayCircle, contentDescription = "لعب", tint = OkGreen, modifier = Modifier.size(30.dp))
                            }
                            IconButton(onClick = { onDeleteGame(d.gameId) }) {
                                Icon(Icons.Rounded.DeleteOutline, contentDescription = "حذف", tint = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                        }
                    }
                }
            } else {
                if (favorites.isEmpty()) {
                    item { EmptyState("♡", "قائمة المفضلة فارغة", "أضف ألعابك المفضلة من صفحة تفاصيل اللعبة") }
                } else {
                    items(favorites, key = { it.id }) { g ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(16.dp))
                                .background(MaterialTheme.colorScheme.surface)
                                .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(16.dp))
                                .clickable { onOpenGame(g) }
                                .padding(10.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            GameCover(
                                imageUrl = resolveCover(g.thumbnailUrl),
                                title = g.titleAr,
                                modifier = Modifier.size(58.dp).clip(RoundedCornerShape(12.dp))
                            )
                            Spacer(Modifier.width(12.dp))
                            Column(modifier = Modifier.weight(1f)) {
                                Text(g.titleAr, fontWeight = FontWeight.ExtraBold, fontSize = 14.5.sp)
                                Text(categoryLabel(g.category), fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                            Icon(Icons.Rounded.Favorite, contentDescription = null, tint = DangerRed)
                        }
                    }
                }
            }
        }
    }
}
