package app.elkafi.games.ui.screens

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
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
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.elkafi.games.data.ApiClient
import app.elkafi.games.model.*
import app.elkafi.games.ui.components.EmptyState
import app.elkafi.games.ui.components.PillBadge
import app.elkafi.games.ui.theme.DangerRed
import app.elkafi.games.ui.theme.Gold
import app.elkafi.games.ui.theme.GoldSoft
import app.elkafi.games.ui.theme.OkGreen
import kotlinx.coroutines.launch

@Composable
fun AccountScreen(
    user: UserProfile?,
    darkTheme: Boolean,
    wifiOnly: Boolean,
    pendingScoresCount: Int,
    api: ApiClient,
    onUserChanged: (UserProfile?) -> Unit,
    onToggleTheme: () -> Unit,
    onToggleWifiOnly: (Boolean) -> Unit,
    onSyncScores: () -> Unit,
    onToast: (String) -> Unit
) {
    val ctx = LocalContext.current
    val scope = rememberCoroutineScope()

    if (user == null) {
        var registerMode by remember { mutableStateOf(false) }
        var name by remember { mutableStateOf("") }
        var email by remember { mutableStateOf("") }
        var pass by remember { mutableStateOf("") }
        var busy by remember { mutableStateOf(false) }

        Column(
            modifier = Modifier.fillMaxSize().padding(20.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Icon(Icons.Rounded.SportsEsports, contentDescription = null, tint = Gold, modifier = Modifier.size(48.dp))
            Spacer(Modifier.height(10.dp))
            Text("حساب الكافي للألعاب", fontSize = 22.sp, fontWeight = FontWeight.Black)
            Text("احفظ تقدمك والعب أوفلاين ونافس في البطولات", fontSize = 13.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Spacer(Modifier.height(20.dp))

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                FilterChip(selected = !registerMode, onClick = { registerMode = false }, label = { Text("دخول") },
                    colors = FilterChipDefaults.filterChipColors(selectedContainerColor = Gold, selectedLabelColor = Color(0xFF0A0D14)))
                FilterChip(selected = registerMode, onClick = { registerMode = true }, label = { Text("حساب جديد") },
                    colors = FilterChipDefaults.filterChipColors(selectedContainerColor = Gold, selectedLabelColor = Color(0xFF0A0D14)))
            }
            Spacer(Modifier.height(12.dp))

            if (registerMode) {
                OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text("الاسم المعروض") }, singleLine = true, shape = RoundedCornerShape(14.dp), modifier = Modifier.fillMaxWidth())
                Spacer(Modifier.height(8.dp))
            }
            OutlinedTextField(value = email, onValueChange = { email = it }, label = { Text("البريد الإلكتروني") }, singleLine = true, shape = RoundedCornerShape(14.dp), modifier = Modifier.fillMaxWidth())
            Spacer(Modifier.height(8.dp))
            OutlinedTextField(value = pass, onValueChange = { pass = it }, label = { Text("كلمة المرور") }, visualTransformation = PasswordVisualTransformation(), singleLine = true, shape = RoundedCornerShape(14.dp), modifier = Modifier.fillMaxWidth())
            Spacer(Modifier.height(16.dp))

            Button(
                enabled = !busy,
                onClick = {
                    busy = true
                    scope.launch {
                        runCatching {
                            if (registerMode) api.register(name.trim(), email.trim(), pass)
                            else api.login(email.trim(), pass)
                        }.onSuccess { u ->
                            onUserChanged(u)
                            onToast("أهلاً بك ${u.displayName}!")
                        }.onFailure { onToast(it.message ?: "تعذر تسجيل الدخول") }
                        busy = false
                    }
                },
                colors = ButtonDefaults.buttonColors(containerColor = Gold, contentColor = Color(0xFF0A0D14)),
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.fillMaxWidth().height(50.dp)
            ) {
                Text(if (busy) "جاري المعالجة..." else if (registerMode) "إنشاء الحساب" else "تسجيل الدخول", fontWeight = FontWeight.Black)
            }
            Spacer(Modifier.height(12.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("الوضع الداكن", fontSize = 13.sp)
                Spacer(Modifier.width(8.dp))
                Switch(checked = darkTheme, onCheckedChange = { onToggleTheme() })
            }
        }
        return
    }

    var tab by remember { mutableStateOf(0) } // 0=overview, 1=notifications, 2=settings
    var streak by remember { mutableStateOf(0) }
    var checkin by remember { mutableStateOf<CheckinState?>(null) }
    var tgLink by remember { mutableStateOf<TelegramLinkState?>(null) }
    var tgCode by remember { mutableStateOf<Pair<String, String>?>(null) }
    var notifs by remember { mutableStateOf<List<NotificationItem>>(emptyList()) }

    fun refreshAccount() {
        scope.launch {
            streak = api.getAccountStreak()
            runCatching { api.getCheckin() }.onSuccess { checkin = it }
            runCatching { api.getTelegramLink() }.onSuccess { tgLink = it }
            runCatching { api.getNotifications() }.onSuccess { notifs = it }
        }
    }

    LaunchedEffect(user.id) { refreshAccount() }

    val xpInLevel = user.xp % 100
    val xpProgress = xpInLevel / 100f

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        contentPadding = PaddingValues(top = 14.dp, bottom = 24.dp)
    ) {
        item {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(18.dp))
                    .background(MaterialTheme.colorScheme.surface)
                    .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(18.dp))
                    .padding(16.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier.size(52.dp).clip(CircleShape).background(GoldSoft),
                    contentAlignment = Alignment.Center
                ) {
                    Text(user.displayName.take(1).uppercase(), color = Gold, fontSize = 22.sp, fontWeight = FontWeight.Black)
                }
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    Text(user.displayName, fontWeight = FontWeight.Black, fontSize = 17.sp)
                    Text("المستوى ${user.level} • ${user.xp} XP • 🔥 $streak يوم", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Spacer(Modifier.height(6.dp))
                    LinearProgressIndicator(progress = { xpProgress }, color = Gold, modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(99.dp)))
                }
            }
        }

        item {
            TabRow(selectedTabIndex = tab, containerColor = Color.Transparent) {
                Tab(selected = tab == 0, onClick = { tab = 0 }, text = { Text("حسابي", fontWeight = FontWeight.Bold) })
                Tab(selected = tab == 1, onClick = { tab = 1 }, text = { Text("الإشعارات", fontWeight = FontWeight.Bold) })
                Tab(selected = tab == 2, onClick = { tab = 2 }, text = { Text("الإعدادات", fontWeight = FontWeight.Bold) })
            }
        }

        when (tab) {
            0 -> {
                checkin?.let { ck ->
                    item {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(16.dp))
                                .background(MaterialTheme.colorScheme.surface)
                                .border(1.dp, Gold.copy(alpha = 0.35f), RoundedCornerShape(16.dp))
                                .padding(14.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(Modifier.weight(1f)) {
                                Text("🎁 المكافأة اليومية", fontWeight = FontWeight.ExtraBold, fontSize = 14.5.sp)
                                Text(
                                    if (ck.claimedToday) "تم استلام مكافأة اليوم ${ck.streakDay}" else "اليوم ${ck.streakDay} من 7 — استلم +${ck.nextXp} XP",
                                    fontSize = 12.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            Button(
                                enabled = !ck.claimedToday,
                                onClick = {
                                    scope.launch {
                                        runCatching { api.claimCheckin() }
                                            .onSuccess { xp ->
                                                onToast("🎉 مبروك! حصلت على +$xp XP")
                                                api.getMe()?.let(onUserChanged)
                                                refreshAccount()
                                            }
                                            .onFailure { onToast(it.message ?: "تعذر الاستلام") }
                                    }
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = Gold, contentColor = Color(0xFF0A0D14)),
                                shape = RoundedCornerShape(10.dp)
                            ) { Text(if (ck.claimedToday) "تم ✓" else "استلام", fontWeight = FontWeight.Bold) }
                        }
                    }
                }

                if (pendingScoresCount > 0) {
                    item {
                        Surface(color = GoldSoft, shape = RoundedCornerShape(14.dp), modifier = Modifier.fillMaxWidth()) {
                            Row(Modifier.padding(14.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Text("لديك $pendingScoresCount نتائج بانتظار المزامنة", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                TextButton(onClick = onSyncScores) { Text("مزامنة الآن", color = Gold, fontWeight = FontWeight.Black) }
                            }
                        }
                    }
                }

                item {
                    OutlinedButton(
                        onClick = { scope.launch { api.logout(); onUserChanged(null) } },
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Icon(Icons.Rounded.Logout, contentDescription = null, tint = DangerRed, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("تسجيل الخروج", color = DangerRed, fontWeight = FontWeight.Bold)
                    }
                }
            }

            1 -> {
                if (notifs.any { !it.isRead }) {
                    item {
                        TextButton(onClick = { scope.launch { api.markNotificationsRead(); refreshAccount() } }) {
                            Text("تحديد الكل كمقروء", color = Gold, fontWeight = FontWeight.Bold)
                        }
                    }
                }
                if (notifs.isEmpty()) {
                    item { EmptyState("🔔", "لا توجد إشعارات حالياً") }
                } else {
                    items(notifs, key = { it.id }) { n ->
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(14.dp))
                                .background(if (n.isRead) MaterialTheme.colorScheme.surface else GoldSoft)
                                .padding(12.dp)
                        ) {
                            Text(n.title, fontWeight = FontWeight.ExtraBold, fontSize = 13.5.sp)
                            if (n.body.isNotBlank()) Text(n.body, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                }
            }

            2 -> {
                item {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(16.dp))
                            .background(MaterialTheme.colorScheme.surface)
                            .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(16.dp))
                            .padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Column {
                                Text("الوضع الداكن", fontWeight = FontWeight.Bold)
                                Text("مريح للعين وموفّر للبطارية", fontSize = 11.5.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                            Switch(checked = darkTheme, onCheckedChange = { onToggleTheme() })
                        }
                        HorizontalDivider()
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Column(Modifier.weight(1f)) {
                                Text("التنزيل عبر Wi-Fi فقط", fontWeight = FontWeight.Bold)
                                Text("لتوفير باقة الإنترنت على الهاتف", fontSize = 11.5.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                            Switch(checked = wifiOnly, onCheckedChange = onToggleWifiOnly)
                        }
                    }
                }

                item {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(16.dp))
                            .background(MaterialTheme.colorScheme.surface)
                            .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(16.dp))
                            .padding(14.dp)
                    ) {
                        Text("إشعارات تلجرام الشخصية", fontWeight = FontWeight.ExtraBold, fontSize = 14.5.sp)
                        Spacer(Modifier.height(6.dp))
                        val t = tgLink
                        when {
                            t == null -> Text("جاري التحقق...", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            !t.configured -> Text("بوت تلجرام غير مُفعّل حالياً من الإدارة.", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            t.linked -> {
                                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                    PillBadge("✅ مربوط ${if (t.username.isNotBlank()) "@${t.username}" else ""}", accent = true)
                                    TextButton(onClick = { scope.launch { runCatching { api.unlinkTelegram() }; refreshAccount(); onToast("تم إلغاء الربط") } }) {
                                        Text("إلغاء الربط", color = DangerRed)
                                    }
                                }
                            }
                            else -> {
                                Text("اربط حسابك لتصلك إشعارات البطولات والردود مباشرة على تلجرام.", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                Spacer(Modifier.height(8.dp))
                                Button(
                                    onClick = {
                                        scope.launch {
                                            runCatching { api.generateTelegramLinkCode() }
                                                .onSuccess { tgCode = it }
                                                .onFailure { onToast(it.message ?: "تعذر توليد الرمز") }
                                        }
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = Gold, contentColor = Color(0xFF0A0D14)),
                                    shape = RoundedCornerShape(10.dp)
                                ) { Text("توليد رمز الربط", fontWeight = FontWeight.Bold) }
                                tgCode?.let { (code, bot) ->
                                    val cmd = "/link $code"
                                    Spacer(Modifier.height(8.dp))
                                    Surface(color = GoldSoft, shape = RoundedCornerShape(10.dp), modifier = Modifier.fillMaxWidth()) {
                                        Row(Modifier.padding(10.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                            Text(cmd, fontWeight = FontWeight.Black, color = Gold, fontSize = 15.sp)
                                            Row {
                                                TextButton(onClick = {
                                                    val cb = ctx.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                                                    cb.setPrimaryClip(ClipData.newPlainText("Telegram Link", cmd))
                                                    onToast("تم نسخ الأمر")
                                                }) { Text("نسخ", color = OkGreen) }
                                                if (bot.isNotBlank()) {
                                                    TextButton(onClick = {
                                                        ctx.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://t.me/$bot")))
                                                    }) { Text("فتح البوت", color = Gold) }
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
        }
    }
}
