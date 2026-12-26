package app.elkafi.games.ui.screens

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.elkafi.games.data.ApiClient
import app.elkafi.games.model.DownloadedGame
import app.elkafi.games.model.GameItem
import app.elkafi.games.ui.components.*
import app.elkafi.games.ui.theme.Gold

@Composable
fun HomeScreen(
    api: ApiClient,
    games: List<GameItem>,
    featuredGameId: String,
    downloadedMap: Map<String, DownloadedGame>,
    isLoading: Boolean,
    isOfflineBanner: Boolean,
    darkTheme: Boolean,
    resolveCover: (String?) -> String?,
    onToggleTheme: () -> Unit,
    onRefresh: () -> Unit,
    onOpenGame: (GameItem) -> Unit,
    onQuickPlay: (GameItem) -> Unit
) {
    var searchOpen by remember { mutableStateOf(false) }
    var searchQuery by remember { mutableStateOf("") }
    var selectedCat by remember { mutableStateOf("all") }

    val filtered = remember(games, searchQuery, selectedCat) {
        games.filter { g ->
            val matchCat = selectedCat == "all" || g.category == selectedCat
            val q = searchQuery.trim().lowercase()
            val matchQ = q.isEmpty() ||
                g.titleAr.lowercase().contains(q) ||
                g.titleEn.lowercase().contains(q) ||
                g.descriptionAr.lowercase().contains(q)
            matchCat && matchQ
        }
    }

    val hero = remember(games, featuredGameId) {
        games.firstOrNull { it.id == featuredGameId } ?: games.firstOrNull()
    }

    Column(modifier = Modifier.fillMaxSize()) {
        // Minimal calm top bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Icon(Icons.Rounded.SportsEsports, contentDescription = null, tint = Gold, modifier = Modifier.size(24.dp))
                Text("الكافي للألعاب", fontSize = 18.sp, fontWeight = FontWeight.Black, color = MaterialTheme.colorScheme.onBackground)
            }
            Row {
                IconButton(onClick = { searchOpen = !searchOpen; if (!searchOpen) searchQuery = "" }) {
                    Icon(if (searchOpen) Icons.Rounded.Close else Icons.Rounded.Search, contentDescription = "بحث")
                }
                IconButton(onClick = onRefresh) {
                    Icon(Icons.Rounded.Refresh, contentDescription = "تحديث")
                }
                IconButton(onClick = onToggleTheme) {
                    Icon(if (darkTheme) Icons.Rounded.LightMode else Icons.Rounded.DarkMode, contentDescription = "المظهر")
                }
            }
        }

        if (searchOpen) {
            OutlinedTextField(
                value = searchQuery,
                onValueChange = { searchQuery = it },
                placeholder = { Text("ابحث عن لعبة...") },
                singleLine = true,
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp)
                    .padding(bottom = 10.dp)
            )
        }

        if (isOfflineBanner) {
            Surface(
                color = MaterialTheme.colorScheme.surfaceVariant,
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp)
                    .padding(bottom = 8.dp)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Icon(Icons.Rounded.WifiOff, contentDescription = null, tint = Gold, modifier = Modifier.size(16.dp))
                    Text("وضع عدم الاتصال — الألعاب المُنزّلة تعمل مجاناً بالكامل", fontSize = 12.sp)
                }
            }
        }

        if (isLoading && games.isEmpty()) {
            Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                CircularProgressIndicator(color = Gold)
            }
            return@Column
        }

        LazyVerticalGrid(
            columns = GridCells.Fixed(2),
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 20.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier.fillMaxSize()
        ) {
            if (hero != null && selectedCat == "all" && searchQuery.isBlank()) {
                item(span = { GridItemSpan(2) }) {
                    HeroGameCard(
                        game = hero,
                        coverUrl = resolveCover(hero.thumbnailUrl),
                        isDownloaded = downloadedMap.containsKey(hero.id),
                        onClick = { onOpenGame(hero) },
                        onPlayClick = { onQuickPlay(hero) }
                    )
                }
            }

            item(span = { GridItemSpan(2) }) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState())
                        .padding(vertical = 2.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    CategoryLabels.forEach { (key, label) ->
                        val active = selectedCat == key
                        FilterChip(
                            selected = active,
                            onClick = { selectedCat = key },
                            label = { Text(label, fontSize = 12.5.sp, fontWeight = if (active) FontWeight.Bold else FontWeight.Normal) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = Gold,
                                selectedLabelColor = androidx.compose.ui.graphics.Color(0xFF0A0D14)
                            ),
                            shape = RoundedCornerShape(99.dp)
                        )
                    }
                }
            }

            if (filtered.isEmpty()) {
                item(span = { GridItemSpan(2) }) {
                    EmptyState("🎮", "لا توجد ألعاب مطابقة", "جرّب تصنيفاً آخر أو كلمة بحث مختلفة")
                }
            } else {
                items(filtered, key = { it.id }) { game ->
                    GameGridCard(
                        game = game,
                        coverUrl = resolveCover(game.thumbnailUrl),
                        downloaded = downloadedMap[game.id],
                        onClick = { onOpenGame(game) }
                    )
                }
            }

            item(span = { GridItemSpan(2) }) {
                ElkafiAdSlot(
                    api = api,
                    isOffline = isOfflineBanner,
                    showAadsUnit = true,
                    placement = "banner_home",
                    modifier = Modifier.padding(top = 6.dp)
                )
            }
        }
    }
}
