package app.elkafi.games.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.elkafi.games.model.DownloadedGame
import app.elkafi.games.model.GameItem
import app.elkafi.games.ui.theme.Gold
import app.elkafi.games.ui.theme.GoldSoft
import app.elkafi.games.ui.theme.OkGreen
import coil.compose.AsyncImage

val CategoryLabels = listOf(
    "all" to "الكل",
    "arcade" to "أركيد",
    "action" to "أكشن",
    "puzzle" to "ألغاز",
    "racing" to "سباق",
    "adventure" to "مغامرات",
    "strategy" to "استراتيجية",
    "sports" to "رياضة"
)

fun categoryLabel(key: String): String =
    CategoryLabels.firstOrNull { it.first == key }?.second ?: key

fun formatBytes(bytes: Long): String = when {
    bytes >= 1024 * 1024 -> String.format("%.1f MB", bytes / (1024.0 * 1024.0))
    bytes >= 1024 -> "${bytes / 1024} KB"
    bytes > 0 -> "$bytes B"
    else -> "خفيفة"
}

@Composable
fun GameCover(
    imageUrl: String?,
    title: String,
    modifier: Modifier = Modifier
) {
    Box(
        modifier = modifier
            .background(
                Brush.linearGradient(
                    listOf(Color(0xFF141B29), Color(0xFF1E2638))
                )
            ),
        contentAlignment = Alignment.Center
    ) {
        Icon(
            Icons.Rounded.SportsEsports,
            contentDescription = null,
            tint = Gold.copy(alpha = 0.5f),
            modifier = Modifier.size(38.dp)
        )
        if (!imageUrl.isNullOrBlank()) {
            AsyncImage(
                model = imageUrl,
                contentDescription = title,
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize()
            )
        }
    }
}

@Composable
fun HeroGameCard(
    game: GameItem,
    coverUrl: String?,
    isDownloaded: Boolean,
    onClick: () -> Unit,
    onPlayClick: () -> Unit
) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(190.dp)
            .clip(RoundedCornerShape(20.dp))
            .border(1.dp, Gold.copy(alpha = 0.25f), RoundedCornerShape(20.dp))
            .clickable(onClick = onClick)
    ) {
        GameCover(coverUrl, game.titleAr, Modifier.fillMaxSize())
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    Brush.verticalGradient(
                        listOf(Color(0x2207090E), Color(0xAA07090E), Color(0xF007090E))
                    )
                )
        )
        Column(
            modifier = Modifier
                .align(Alignment.BottomStart)
                .fillMaxWidth()
                .padding(16.dp)
        ) {
            Text(
                text = game.titleAr,
                color = Color.White,
                fontSize = 21.sp,
                fontWeight = FontWeight.Black,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            Spacer(Modifier.height(4.dp))
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(
                    text = categoryLabel(game.category),
                    color = Color(0xFFD6DBE6),
                    fontSize = 12.sp
                )
                if (game.bundleSizeKb > 0) {
                    Text(
                        text = "• ${formatBytes(game.bundleSizeKb * 1024L)}",
                        color = Color(0xFFD6DBE6),
                        fontSize = 12.sp
                    )
                }
                if (isDownloaded) {
                    Text(
                        text = "• جاهزة أوفلاين",
                        color = OkGreen,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            }
            Spacer(Modifier.height(10.dp))
            Button(
                onClick = onPlayClick,
                colors = ButtonDefaults.buttonColors(containerColor = Gold, contentColor = Color(0xFF0A0D14)),
                shape = RoundedCornerShape(12.dp),
                contentPadding = PaddingValues(horizontal = 20.dp, vertical = 8.dp),
                modifier = Modifier.height(38.dp)
            ) {
                Icon(
                    if (isDownloaded) Icons.Rounded.PlayArrow else Icons.Rounded.Download,
                    contentDescription = null,
                    modifier = Modifier.size(18.dp)
                )
                Spacer(Modifier.width(6.dp))
                Text(
                    if (isDownloaded) "العب أوفلاين" else "تنزيل والعب",
                    fontWeight = FontWeight.ExtraBold,
                    fontSize = 13.sp
                )
            }
        }
    }
}

@Composable
fun GameGridCard(
    game: GameItem,
    coverUrl: String?,
    downloaded: DownloadedGame?,
    onClick: () -> Unit
) {
    val hasUpdate = downloaded != null && game.activeVersionId.isNotBlank() && downloaded.versionId != game.activeVersionId
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .background(MaterialTheme.colorScheme.surface)
            .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(16.dp))
            .clickable(onClick = onClick)
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .aspectRatio(1.22f)
                .clip(RoundedCornerShape(topStart = 16.dp, topEnd = 16.dp))
        ) {
            GameCover(coverUrl, game.titleAr, Modifier.fillMaxSize())
        }
        Column(modifier = Modifier.padding(10.dp)) {
            Text(
                text = game.titleAr,
                fontWeight = FontWeight.ExtraBold,
                fontSize = 14.sp,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                color = MaterialTheme.colorScheme.onSurface
            )
            Spacer(Modifier.height(4.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = when {
                        hasUpdate -> "تحديث متاح"
                        downloaded != null -> "✓ أوفلاين"
                        game.bundleSizeKb > 0 -> formatBytes(game.bundleSizeKb * 1024L)
                        else -> categoryLabel(game.category)
                    },
                    fontSize = 11.sp,
                    fontWeight = if (downloaded != null || hasUpdate) FontWeight.Bold else FontWeight.Normal,
                    color = when {
                        hasUpdate -> Gold
                        downloaded != null -> OkGreen
                        else -> MaterialTheme.colorScheme.onSurfaceVariant
                    }
                )
                if (game.avgRating > 0) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Rounded.Star, contentDescription = null, tint = Gold, modifier = Modifier.size(13.dp))
                        Text(
                            text = String.format("%.1f", game.avgRating),
                            fontSize = 11.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun EmptyState(icon: String, title: String, subtitle: String = "") {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 36.dp, horizontal = 20.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(icon, fontSize = 36.sp)
        Spacer(Modifier.height(8.dp))
        Text(title, fontWeight = FontWeight.Bold, fontSize = 15.sp, color = MaterialTheme.colorScheme.onSurface)
        if (subtitle.isNotBlank()) {
            Spacer(Modifier.height(4.dp))
            Text(subtitle, fontSize = 12.5.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
fun PillBadge(text: String, accent: Boolean = false) {
    Surface(
        color = if (accent) GoldSoft else MaterialTheme.colorScheme.surfaceVariant,
        shape = RoundedCornerShape(99.dp)
    ) {
        Text(
            text = text,
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold,
            color = if (accent) Gold else MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}
