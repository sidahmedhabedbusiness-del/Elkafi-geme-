package app.elkafi.games.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.elkafi.games.data.ApiClient
import app.elkafi.games.model.ChallengeItem
import app.elkafi.games.model.LeaderboardEntry
import app.elkafi.games.model.TournamentItem
import app.elkafi.games.ui.components.EmptyState
import app.elkafi.games.ui.components.PillBadge
import app.elkafi.games.ui.theme.Gold
import app.elkafi.games.ui.theme.OkGreen
import kotlinx.coroutines.launch

@Composable
fun ArenaScreen(
    api: ApiClient,
    onOpenGameId: (String) -> Unit,
    onToast: (String) -> Unit
) {
    val scope = rememberCoroutineScope()
    var tab by remember { mutableStateOf(0) } // 0=tournaments, 1=challenges, 2=leaders
    var tournaments by remember { mutableStateOf<List<TournamentItem>>(emptyList()) }
    var challenges by remember { mutableStateOf<List<ChallengeItem>>(emptyList()) }
    var leaders by remember { mutableStateOf<List<LeaderboardEntry>>(emptyList()) }
    var loading by remember { mutableStateOf(true) }

    fun loadAll() {
        loading = true
        scope.launch {
            runCatching { api.getTournaments() }.onSuccess { tournaments = it }
            runCatching { api.getChallenges() }.onSuccess { challenges = it }
            runCatching { api.getGlobalLeaderboard() }.onSuccess { leaders = it }
            loading = false
        }
    }

    LaunchedEffect(Unit) { loadAll() }

    Column(modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp)) {
        Text("البطولات والتحديات", fontSize = 20.sp, fontWeight = FontWeight.Black, modifier = Modifier.padding(vertical = 14.dp))

        TabRow(selectedTabIndex = tab, containerColor = Color.Transparent) {
            Tab(selected = tab == 0, onClick = { tab = 0 }, text = { Text("البطولات", fontWeight = FontWeight.Bold) })
            Tab(selected = tab == 1, onClick = { tab = 1 }, text = { Text("التحديات", fontWeight = FontWeight.Bold) })
            Tab(selected = tab == 2, onClick = { tab = 2 }, text = { Text("الأبطال", fontWeight = FontWeight.Bold) })
        }

        Spacer(Modifier.height(12.dp))

        if (loading && tournaments.isEmpty() && challenges.isEmpty()) {
            Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                CircularProgressIndicator(color = Gold)
            }
            return@Column
        }

        LazyColumn(
            verticalArrangement = Arrangement.spacedBy(10.dp),
            contentPadding = PaddingValues(bottom = 20.dp),
            modifier = Modifier.fillMaxSize()
        ) {
            when (tab) {
                0 -> {
                    if (tournaments.isEmpty()) {
                        item { EmptyState("🏆", "لا توجد بطولات نشطة حالياً", "سيتم إعلامك عبر التطبيق وتلجرام فور انطلاق بطولة جديدة") }
                    } else {
                        items(tournaments, key = { it.id }) { t ->
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(16.dp))
                                    .background(MaterialTheme.colorScheme.surface)
                                    .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(16.dp))
                                    .padding(14.dp)
                            ) {
                                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                    Text(t.titleAr, fontWeight = FontWeight.Black, fontSize = 15.sp, modifier = Modifier.weight(1f))
                                    PillBadge("+${t.xpReward} XP", accent = true)
                                }
                                Spacer(Modifier.height(4.dp))
                                Text("${t.gameTitle} • ${t.playersCount} مشارك", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                if (t.prizeText.isNotBlank()) {
                                    Spacer(Modifier.height(4.dp))
                                    Text("🎁 الجائزة: ${t.prizeText}", fontSize = 12.5.sp, fontWeight = FontWeight.Bold, color = Gold)
                                }
                                Spacer(Modifier.height(10.dp))
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    if (t.joined) {
                                        Button(
                                            onClick = { onOpenGameId(t.gameId) },
                                            colors = ButtonDefaults.buttonColors(containerColor = OkGreen, contentColor = Color(0xFF06160E)),
                                            shape = RoundedCornerShape(10.dp),
                                            modifier = Modifier.weight(1f)
                                        ) { Text("العب الآن", fontWeight = FontWeight.Bold) }
                                    } else {
                                        Button(
                                            onClick = {
                                                scope.launch {
                                                    runCatching { api.joinTournament(t.id) }
                                                        .onSuccess { onToast("تم الانضمام للبطولة!"); loadAll() }
                                                        .onFailure { onToast(it.message ?: "سجّل الدخول أولاً") }
                                                }
                                            },
                                            colors = ButtonDefaults.buttonColors(containerColor = Gold, contentColor = Color.White),
                                            shape = RoundedCornerShape(10.dp),
                                            modifier = Modifier.weight(1f)
                                        ) { Text("انضم للبطولة", fontWeight = FontWeight.Bold) }
                                    }
                                }
                            }
                        }
                    }
                }

                1 -> {
                    item {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(16.dp))
                                .background(Gold.copy(alpha = 0.12f))
                                .border(1.dp, Gold.copy(alpha = 0.45f), RoundedCornerShape(16.dp))
                                .padding(14.dp)
                        ) {
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Text("♟️ تحدي الشطرنج 1v1 أونلاين", fontWeight = FontWeight.Black, fontSize = 15.5.sp)
                                PillBadge("5 كوينز", accent = true)
                            }
                            Spacer(Modifier.height(4.dp))
                            Text(
                                "تحدَّ صديقك مباشرةً بكود غرفة • الفائز يربح 10 كوينز • الخاسر يمكنه مشاهدة إعلان لاسترداد الكوينز.",
                                fontSize = 12.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Spacer(Modifier.height(10.dp))
                            Button(
                                onClick = { onOpenGameId("chess-online") },
                                colors = ButtonDefaults.buttonColors(containerColor = Gold, contentColor = Color.Black),
                                shape = RoundedCornerShape(10.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) { Text("ابدأ تحدي 1v1 الآن", fontWeight = FontWeight.Black) }
                        }
                    }
                    if (challenges.isEmpty()) {
                        item { EmptyState("🎯", "لا توجد تحديات أسبوعية حالياً") }
                    } else {
                        items(challenges, key = { it.id }) { c ->
                            val frac = (c.progress.toFloat() / c.targetValue.coerceAtLeast(1).toFloat()).coerceIn(0f, 1f)
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(16.dp))
                                    .background(MaterialTheme.colorScheme.surface)
                                    .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(16.dp))
                                    .padding(14.dp)
                            ) {
                                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                    Text(c.titleAr, fontWeight = FontWeight.ExtraBold, fontSize = 14.5.sp, modifier = Modifier.weight(1f))
                                    PillBadge("+${c.xpReward} XP", accent = true)
                                }
                                if (c.descriptionAr.isNotBlank()) {
                                    Text(c.descriptionAr, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                                Spacer(Modifier.height(8.dp))
                                LinearProgressIndicator(
                                    progress = { frac },
                                    color = if (c.claimed || frac >= 1f) OkGreen else Gold,
                                    modifier = Modifier.fillMaxWidth().height(7.dp).clip(RoundedCornerShape(99.dp))
                                )
                                Spacer(Modifier.height(6.dp))
                                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                    Text("${c.progress} / ${c.targetValue}", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                    when {
                                        c.claimed -> Text("تم الاستلام ✓", color = OkGreen, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                                        frac >= 1f -> Button(
                                            onClick = {
                                                scope.launch {
                                                    runCatching { api.claimChallenge(c.id) }
                                                        .onSuccess { onToast("🎉 حصلت على +${c.xpReward} XP"); loadAll() }
                                                        .onFailure { onToast(it.message ?: "تعذر الاستلام") }
                                                }
                                            },
                                            colors = ButtonDefaults.buttonColors(containerColor = Gold, contentColor = Color(0xFF0A0D14)),
                                            contentPadding = PaddingValues(horizontal = 14.dp, vertical = 4.dp),
                                            modifier = Modifier.height(32.dp)
                                        ) { Text("استلام", fontSize = 12.sp, fontWeight = FontWeight.Bold) }
                                    }
                                }
                            }
                        }
                    }
                }

                2 -> {
                    if (leaders.isEmpty()) {
                        item { EmptyState("👑", "لا توجد بيانات بعد") }
                    } else {
                        items(leaders.indices.toList()) { i ->
                            val p = leaders[i]
                            val medal = when (i) { 0 -> "🥇"; 1 -> "🥈"; 2 -> "🥉"; else -> "${i + 1}." }
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(14.dp))
                                    .background(MaterialTheme.colorScheme.surface)
                                    .padding(horizontal = 14.dp, vertical = 12.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                    Text(medal, fontSize = 17.sp, fontWeight = FontWeight.Black)
                                    Column {
                                        Text(p.displayName, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                                        if (p.streak > 0) Text("🔥 سلسلة ${p.streak} يوم", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                    }
                                }
                                Text("${p.xp} XP", color = Gold, fontWeight = FontWeight.Black)
                            }
                        }
                    }
                }
            }
        }
    }
}
