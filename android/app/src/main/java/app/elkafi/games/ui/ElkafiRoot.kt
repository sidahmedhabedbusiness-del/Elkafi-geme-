package app.elkafi.games.ui

import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.elkafi.games.BuildConfig
import app.elkafi.games.ElkafiApp
import app.elkafi.games.GamePlayerActivity
import app.elkafi.games.model.DownloadProgress
import app.elkafi.games.model.DownloadedGame
import app.elkafi.games.model.GameItem
import app.elkafi.games.model.UserProfile
import app.elkafi.games.ui.screens.*
import app.elkafi.games.ui.theme.ElkafiTheme
import app.elkafi.games.ui.theme.Gold
import kotlinx.coroutines.launch

private enum class NavTab(val label: String, val icon: ImageVector) {
    HOME("الرئيسية", Icons.Rounded.Home),
    LIBRARY("مكتبتي", Icons.Rounded.DownloadForOffline),
    ARENA("البطولات", Icons.Rounded.EmojiEvents),
    CHAT("الدردشة", Icons.Rounded.Forum),
    ACCOUNT("حسابي", Icons.Rounded.Person)
}

private fun isOnWifi(ctx: Context): Boolean {
    val cm = ctx.getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager ?: return true
    val net = cm.activeNetwork ?: return false
    val caps = cm.getNetworkCapabilities(net) ?: return false
    return caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)
}

@Composable
fun ElkafiRoot(app: ElkafiApp, initialGameId: String? = null) {
    val ctx = LocalContext.current
    val scope = rememberCoroutineScope()
    val snackbar = remember { SnackbarHostState() }

    var darkTheme by remember { mutableStateOf(app.store.darkTheme) }
    var wifiOnly by remember { mutableStateOf(app.store.wifiOnlyDownloads) }
    var liteMode by remember { mutableStateOf(app.store.liteMode) }
    var updateInfo by remember { mutableStateOf<app.elkafi.games.model.AppUpdateInfo?>(null) }
    var currentTab by remember { mutableStateOf(NavTab.HOME) }
    var games by remember { mutableStateOf(app.store.getCachedCatalog()) }
    var featuredId by remember { mutableStateOf(app.store.featuredGameId) }
    var downloaded by remember { mutableStateOf(app.store.getDownloadedGames()) }
    var user by remember { mutableStateOf<UserProfile?>(app.store.getCachedUser()) }
    var pendingCount by remember { mutableStateOf(app.store.getPendingScores().size) }
    var loading by remember { mutableStateOf(games.isEmpty()) }
    var offlineMode by remember { mutableStateOf(false) }
    var selectedGame by remember { mutableStateOf<GameItem?>(null) }
    val progressMap = remember { mutableStateMapOf<String, DownloadProgress>() }

    fun toast(msg: String) {
        scope.launch { snackbar.showSnackbar(msg, duration = SnackbarDuration.Short) }
    }

    fun refreshCatalog() {
        loading = true
        scope.launch {
            runCatching { app.api.getGames() }
                .onSuccess { (list, feat) ->
                    games = list
                    featuredId = feat
                    offlineMode = false
                    if (!initialGameId.isNullOrBlank() && selectedGame == null) {
                        selectedGame = list.firstOrNull { it.id == initialGameId || it.slug == initialGameId }
                    }
                }
                .onFailure {
                    offlineMode = true
                    if (games.isEmpty()) games = app.store.getCachedCatalog()
                }
            loading = false
            downloaded = app.store.getDownloadedGames()
            if (!app.store.authToken.isNullOrBlank()) {
                runCatching { app.api.getMe() }.onSuccess { if (it != null) user = it }
                val synced = app.api.syncPendingScores()
                if (synced > 0) toast("تمت مزامنة $synced نتائج محفوظة!")
                pendingCount = app.store.getPendingScores().size
            }
        }
    }

    fun startDownload(game: GameItem, playWhenDone: Boolean = false) {
        if (wifiOnly && !isOnWifi(ctx)) {
            toast("وضع Wi-Fi فقط مُفعّل — أوقفه من الإعدادات أو اتصل بشبكة Wi-Fi")
            return
        }
        if (progressMap.containsKey(game.id)) return
        progressMap[game.id] = DownloadProgress(game.id, 0, game.bundleSizeKb * 1024L, 0, 1)
        scope.launch {
            runCatching {
                app.downloader.downloadGame(game) { p ->
                    progressMap[game.id] = p
                }
            }.onSuccess { saved ->
                progressMap.remove(game.id)
                downloaded = app.store.getDownloadedGames()
                toast("✓ تم تنزيل «${saved.titleAr}» للعب أوفلاين")
                if (playWhenDone) {
                    GamePlayerActivity.launchOffline(ctx, saved.gameId, saved.versionId, saved.entryFile, saved.titleAr, saved.orientation)
                }
            }.onFailure { err ->
                progressMap.remove(game.id)
                toast(err.message ?: "تعذر تنزيل اللعبة")
            }
        }
    }

    LaunchedEffect(Unit) {
        refreshCatalog()
        runCatching { app.api.getLatestAppUpdate() }.onSuccess { info ->
            if (info.versionCode > BuildConfig.VERSION_CODE && info.downloadUrl.startsWith("https://")) {
                updateInfo = info
            }
        }
    }

    val downloadedMap = remember(downloaded) { downloaded.associateBy { it.gameId } }

    ElkafiTheme(darkTheme = darkTheme) {
        CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
            updateInfo?.let { upd ->
                AlertDialog(
                    onDismissRequest = { updateInfo = null },
                    title = { Text("تحديث جديد متاح (${upd.versionName})") },
                    text = { Text(upd.releaseNotesAr.ifBlank { "يتوفر إصدار أحدث من تطبيق الكافي للألعاب." }) },
                    confirmButton = {
                        Button(
                            onClick = {
                                updateInfo = null
                                runCatching {
                                    ctx.startActivity(
                                        android.content.Intent(
                                            android.content.Intent.ACTION_VIEW,
                                            android.net.Uri.parse(upd.downloadUrl)
                                        )
                                    )
                                }
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = Gold, contentColor = androidx.compose.ui.graphics.Color(0xFF0A0D14))
                        ) { Text("تنزيل التحديث") }
                    },
                    dismissButton = {
                        TextButton(onClick = { updateInfo = null }) { Text("لاحقاً") }
                    }
                )
            }
            Scaffold(
                snackbarHost = { SnackbarHost(snackbar) },
                containerColor = MaterialTheme.colorScheme.background,
                bottomBar = {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .navigationBarsPadding()
                            .padding(horizontal = 12.dp, vertical = 10.dp)
                    ) {
                        Surface(
                            shape = androidx.compose.foundation.shape.RoundedCornerShape(30.dp),
                            color = MaterialTheme.colorScheme.surface.copy(alpha = 0.88f),
                            border = androidx.compose.foundation.BorderStroke(
                                1.dp,
                                androidx.compose.ui.graphics.Color.White.copy(alpha = if (darkTheme) 0.12f else 0.6f)
                            ),
                            shadowElevation = 10.dp
                        ) {
                            NavigationBar(
                                containerColor = androidx.compose.ui.graphics.Color.Transparent,
                                tonalElevation = 0.dp,
                                modifier = Modifier.height(66.dp)
                            ) {
                                NavTab.entries.forEach { tab ->
                                    NavigationBarItem(
                                        selected = currentTab == tab,
                                        onClick = {
                                            currentTab = tab
                                            pendingCount = app.store.getPendingScores().size
                                        },
                                        icon = {
                                            BadgedBox(
                                                badge = {
                                                    if (tab == NavTab.ACCOUNT && (user?.unreadNotifications ?: 0) > 0) {
                                                        Badge()
                                                    }
                                                }
                                            ) {
                                                Icon(tab.icon, contentDescription = tab.label, modifier = Modifier.size(21.dp))
                                            }
                                        },
                                        label = {
                                            Text(
                                                tab.label,
                                                maxLines = 1,
                                                softWrap = false,
                                                fontSize = 10.sp,
                                                fontWeight = if (currentTab == tab) FontWeight.Bold else FontWeight.Medium
                                            )
                                        },
                                        colors = NavigationBarItemDefaults.colors(
                                            selectedIconColor = Gold,
                                            selectedTextColor = Gold,
                                            unselectedIconColor = MaterialTheme.colorScheme.onSurfaceVariant,
                                            unselectedTextColor = MaterialTheme.colorScheme.onSurfaceVariant,
                                            indicatorColor = Gold.copy(alpha = 0.18f)
                                        )
                                    )
                                }
                            }
                        }
                    }
                }
            ) { innerPadding ->
                Box(modifier = Modifier.fillMaxSize().padding(innerPadding)) {
                    when (currentTab) {
                        NavTab.HOME -> HomeScreen(
                            api = app.api,
                            games = games,
                            featuredGameId = featuredId,
                            downloadedMap = downloadedMap,
                            isLoading = loading,
                            isOfflineBanner = offlineMode,
                            darkTheme = darkTheme,
                            resolveCover = { if (liteMode) null else app.api.resolveMediaUrl(it) },
                            onToggleTheme = { darkTheme = !darkTheme; app.store.darkTheme = darkTheme },
                            onRefresh = { refreshCatalog() },
                            onOpenGame = { selectedGame = it },
                            onQuickPlay = { g ->
                                val d = downloadedMap[g.id]
                                if (d != null) GamePlayerActivity.launchOffline(ctx, d.gameId, d.versionId, d.entryFile, d.titleAr, d.orientation)
                                else startDownload(g, playWhenDone = true)
                            }
                        )

                        NavTab.LIBRARY -> LibraryScreen(
                            downloaded = downloaded,
                            allGames = games,
                            pendingScoresCount = pendingCount,
                            resolveCover = { app.api.resolveMediaUrl(it) },
                            onPlayOffline = { d: DownloadedGame ->
                                GamePlayerActivity.launchOffline(ctx, d.gameId, d.versionId, d.entryFile, d.titleAr, d.orientation)
                            },
                            onUpdateGame = { startDownload(it, playWhenDone = false) },
                            onDeleteGame = { gid ->
                                app.store.removeDownloadedGame(gid)
                                downloaded = app.store.getDownloadedGames()
                                toast("تم حذف ملفات اللعبة")
                            },
                            onClearAll = {
                                app.store.clearAllDownloads()
                                downloaded = emptyList()
                                toast("تم تحرير المساحة بنجاح")
                            },
                            onSyncScores = {
                                scope.launch {
                                    val synced = app.api.syncPendingScores()
                                    pendingCount = app.store.getPendingScores().size
                                    toast(if (synced > 0) "تمت مزامنة $synced نتائج" else "سجّل الدخول أو تحقق من الاتصال")
                                }
                            },
                            onOpenGame = { selectedGame = it }
                        )

                        NavTab.ARENA -> ArenaScreen(
                            api = app.api,
                            onOpenGameId = { gid ->
                                val g = games.firstOrNull { it.id == gid }
                                if (g != null) selectedGame = g
                                else toast("افتح اللعبة من الرئيسية")
                            },
                            onToast = { toast(it) }
                        )

                        NavTab.CHAT -> ChatScreen(api = app.api, onToast = { toast(it) })

                        NavTab.ACCOUNT -> AccountScreen(
                            user = user,
                            darkTheme = darkTheme,
                            wifiOnly = wifiOnly,
                            pendingScoresCount = pendingCount,
                            api = app.api,
                            onUserChanged = { user = it; refreshCatalog() },
                            onToggleTheme = { darkTheme = !darkTheme; app.store.darkTheme = darkTheme },
                            onToggleWifiOnly = { v -> wifiOnly = v; app.store.wifiOnlyDownloads = v },
                            onSyncScores = {
                                scope.launch {
                                    val synced = app.api.syncPendingScores()
                                    pendingCount = app.store.getPendingScores().size
                                    toast("تمت مزامنة $synced نتائج")
                                }
                            },
                            onToast = { toast(it) }
                        )
                    }
                }

                selectedGame?.let { g ->
                    GameDetailSheet(
                        game = g,
                        downloaded = downloadedMap[g.id],
                        progress = progressMap[g.id],
                        currentUser = user,
                        api = app.api,
                        onDismiss = { selectedGame = null },
                        onDownload = { startDownload(it, playWhenDone = false) },
                        onPlayOffline = { d ->
                            selectedGame = null
                            GamePlayerActivity.launchOffline(ctx, d.gameId, d.versionId, d.entryFile, d.titleAr, d.orientation)
                        },
                        onPlayOnline = { item ->
                            selectedGame = null
                            val url = if (item.activeVersionId.isBlank()) {
                                "${BuildConfig.API_BASE}/builtin/${item.id}"
                            } else {
                                "${BuildConfig.PLAY_ORIGIN}/g/${item.id}/${item.activeVersionId}/index.html"
                            }
                            GamePlayerActivity.launchOnline(ctx, item.id, item.titleAr, item.orientation, url)
                        },
                        onDeleteDownload = { gid ->
                            app.store.removeDownloadedGame(gid)
                            downloaded = app.store.getDownloadedGames()
                            toast("تم حذف ملفات اللعبة")
                        },
                        onFavoriteToggled = { fav ->
                            games = games.map { if (it.id == g.id) it.copy(isFav = fav) else it }
                            selectedGame = g.copy(isFav = fav)
                        },
                        onToast = { toast(it) }
                    )
                }
            }
        }
    }
}
