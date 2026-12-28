package app.elkafi.games.ui.screens

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.credentials.CredentialManager
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import com.google.android.libraries.identity.googleid.GetGoogleIdOption
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.Logout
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
                colors = ButtonDefaults.buttonColors(containerColor = Gold, contentColor = Color.White),
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.fillMaxWidth().height(50.dp)
            ) {
                Text(if (busy) "جاري المعالجة..." else if (registerMode) "إنشاء الحساب" else "تسجيل الدخول", fontWeight = FontWeight.Black)
            }
            Spacer(Modifier.height(10.dp))
            OutlinedButton(
                enabled = !busy,
                onClick = {
                    busy = true
                    scope.launch {
                        runCatching {
                            val clientId = api.getGoogleClientId()
                            if (clientId.isBlank()) throw Exception("أضف Google Client ID في لوحة التحكم → الإعدادات أولاً")
                            val credentialManager = CredentialManager.create(ctx)
                            val signInOption = GetSignInWithGoogleOption.Builder(clientId)
                                .build()
                            val request = GetCredentialRequest.Builder()
                                .addCredentialOption(signInOption)
                                .build()
                            val result = credentialManager.getCredential(request = request, context = ctx)
                            val credential = result.credential
                            if (credential is CustomCredential && credential.type == GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL) {
                                val idToken = GoogleIdTokenCredential.createFrom(credential.data).idToken
                                api.loginWithGoogle(idToken)
                            } else {
                                throw Exception("تعذر قراءة بيانات حساب Google")
                            }
                        }.onSuccess { u ->
                            onUserChanged(u)
                            onToast("أهلاً بك ${u.displayName}!")
                        }.onFailure { err ->
                            val m = err.message ?: "تم إلغاء تسجيل الدخول"
                            onToast(m.take(120))
                        }
                        busy = false
                    }
                },
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.fillMaxWidth().height(48.dp)
            ) {
                Icon(Icons.Rounded.AccountCircle, contentDescription = null, modifier = Modifier.size(20.dp))
                Spacer(Modifier.width(8.dp))
                Text("المتابعة بحساب Google", fontWeight = FontWeight.Bold)
            }
            Spacer(Modifier.height(12.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("الوضع الداكن", fontSize = 13.sp)
                Spacer(Modifier.width(8.dp))
                Switch(checked = darkTheme, onCheckedChange = { onToggleTheme() })
            }
            Spacer(Modifier.height(10.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                TextButton(onClick = { runCatching { ctx.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("${api.baseUrl}/privacy"))) } }) {
                    Text("الخصوصية", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
                TextButton(onClick = { runCatching { ctx.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("${api.baseUrl}/terms"))) } }) {
                    Text("الشروط", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
                TextButton(onClick = { runCatching { ctx.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("${api.baseUrl}/disclaimer"))) } }) {
                    Text("إخلاء المسؤولية", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }
        }
        return
    }

    var tab by remember { mutableStateOf(0) } // 0=overview, 1=rewards, 2=notifications, 3=settings
    var streak by remember { mutableStateOf(0) }
    var checkin by remember { mutableStateOf<CheckinState?>(null) }
    var tgLink by remember { mutableStateOf<TelegramLinkState?>(null) }
    var tgCode by remember { mutableStateOf<Pair<String, String>?>(null) }
    var notifs by remember { mutableStateOf<List<NotificationItem>>(emptyList()) }
    var wallet by remember { mutableStateOf<WalletState?>(null) }
    var rewards by remember { mutableStateOf<List<RewardItem>>(emptyList()) }
    var redeemTarget by remember { mutableStateOf<RewardItem?>(null) }
    var redeemDest by remember { mutableStateOf("") }
    var redeemMethod by remember { mutableStateOf("bankily") }
    var spinState by remember { mutableStateOf<SpinState?>(null) }

    fun refreshAccount() {
        scope.launch {
            streak = api.getAccountStreak()
            runCatching { api.getCheckin() }.onSuccess { checkin = it }
            runCatching { api.getTelegramLink() }.onSuccess { tgLink = it }
            runCatching { api.getNotifications() }.onSuccess { notifs = it }
            runCatching { api.getWallet() }.onSuccess { wallet = it }
            runCatching { api.getRewards() }.onSuccess { rewards = it }
            runCatching { api.getSpinState() }.onSuccess { spinState = it }
        }
    }

    LaunchedEffect(user.id) { refreshAccount() }

    val xpInLevel = user.xp % 100
    val xpProgress = xpInLevel / 100f

    redeemTarget?.let { item ->
        AlertDialog(
            onDismissRequest = { redeemTarget = null },
            title = { Text("استبدال: ${item.titleAr}", fontWeight = FontWeight.Black) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("التكلفة: ${item.coinCost} كوينز", color = Gold, fontWeight = FontWeight.Bold)
                    if (item.kind != "cosmetic") {
                        OutlinedTextField(
                            value = redeemDest,
                            onValueChange = { redeemDest = it },
                            label = { Text(if (item.kind == "mobile_credit") "رقم الهاتف (موريتل/ماتل/شنقيتل)" else "رقم حساب بنكيلي/سداد/مصرفي") },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth()
                        )
                        if (item.kind == "cash_payout") {
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                listOf("bankily" to "بنكيلي", "sedad" to "سداد", "masrvi" to "مصرفي").forEach { (k, lbl) ->
                                    FilterChip(selected = redeemMethod == k, onClick = { redeemMethod = k }, label = { Text(lbl, fontSize = 11.5.sp) })
                                }
                            }
                        }
                    } else {
                        Text("سيتم فتح هذا العنصر في حسابك فوراً!")
                    }
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        val method = if (item.kind == "cosmetic") "digital" else if (item.kind == "mobile_credit") "mobile_credit" else redeemMethod
                        val dest = if (item.kind == "cosmetic") "" else redeemDest.trim()
                        redeemTarget = null
                        scope.launch {
                            runCatching { api.redeemReward(item.id, method, dest) }
                                .onSuccess { st ->
                                    redeemDest = ""
                                    onToast(if (st == "approved") "🎉 تم فتح الجائزة فوراً!" else "✅ تم إرسال طلب الاستبدال للمراجعة")
                                    refreshAccount()
                                }
                                .onFailure { onToast(it.message ?: "تعذر الاستبدال") }
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Gold, contentColor = Color(0xFF0A0D14))
                ) { Text("تأكيد", fontWeight = FontWeight.Bold) }
            },
            dismissButton = {
                TextButton(onClick = { redeemTarget = null }) { Text("إلغاء") }
            }
        )
    }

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
                    Text("المستوى ${user.level} • ${user.xp} XP • 🪙 ${wallet?.coinsBalance ?: 0}", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Spacer(Modifier.height(6.dp))
                    LinearProgressIndicator(progress = { xpProgress }, color = Gold, modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(99.dp)))
                }
            }
        }

        item {
            ScrollableTabRow(selectedTabIndex = tab, edgePadding = 8.dp, containerColor = Color.Transparent) {
                Tab(selected = tab == 0, onClick = { tab = 0 }, text = { Text("حسابي", fontWeight = FontWeight.Bold, fontSize = 12.5.sp, maxLines = 1, softWrap = false) })
                Tab(selected = tab == 1, onClick = { tab = 1 }, text = { Text("المكافآت", fontWeight = FontWeight.Bold, fontSize = 12.5.sp, maxLines = 1, softWrap = false) })
                Tab(selected = tab == 2, onClick = { tab = 2 }, text = { Text("الإشعارات", fontWeight = FontWeight.Bold, fontSize = 12.5.sp, maxLines = 1, softWrap = false) })
                Tab(selected = tab == 3, onClick = { tab = 3 }, text = { Text("الإعدادات", fontWeight = FontWeight.Bold, fontSize = 12.5.sp, maxLines = 1, softWrap = false) })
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
                        Icon(Icons.AutoMirrored.Rounded.Logout, contentDescription = null, tint = DangerRed, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("تسجيل الخروج", color = DangerRed, fontWeight = FontWeight.Bold)
                    }
                    Spacer(Modifier.height(8.dp))
                    var showRewardAd by remember { mutableStateOf(false) }
                    Button(
                        onClick = { showRewardAd = true },
                        colors = ButtonDefaults.buttonColors(containerColor = Gold, contentColor = Color.White),
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Icon(Icons.Rounded.PlayCircle, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("شاهد إعلان واربح +5 كوينز", fontWeight = FontWeight.Bold, fontSize = 13.sp, maxLines = 1, softWrap = false)
                    }
                    if (showRewardAd) {
                        var left by remember { mutableStateOf(5) }
                        var claiming by remember { mutableStateOf(false) }
                        LaunchedEffect(Unit) {
                            while (left > 0) {
                                kotlinx.coroutines.delay(1000)
                                left--
                            }
                        }
                        AlertDialog(
                            onDismissRequest = { if (!claiming) showRewardAd = false },
                            title = { Text("إعلان بمكافأة (+5 كوينز)", fontWeight = FontWeight.Black) },
                            text = {
                                Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp)) {
                                    app.elkafi.games.ui.components.ElkafiAdSlot(api = api, placement = "banner_home")
                                    Text(
                                        if (left > 0) "انتظر $left ثوانٍ لاستلام مكافأتك..." else "جاهز! اضغط لاستلام +5 كوينز",
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 13.sp
                                    )
                                }
                            },
                            confirmButton = {
                                Button(
                                    enabled = left <= 0 && !claiming,
                                    onClick = {
                                        claiming = true
                                        scope.launch {
                                            runCatching { api.claimAdReward() }
                                                .onSuccess { msg -> onToast(msg); refreshAccount() }
                                                .onFailure { onToast(it.message ?: "تعذر إضافة المكافأة") }
                                            claiming = false
                                            showRewardAd = false
                                        }
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = Gold, contentColor = Color.White)
                                ) { Text(if (left > 0) "انتظر ($left)" else "استلام +5 كوينز") }
                            },
                            dismissButton = {
                                TextButton(onClick = { if (!claiming) showRewardAd = false }) { Text("إغلاق") }
                            }
                        )
                    }
                    Spacer(Modifier.height(8.dp))
                    var showAdgemWall by remember { mutableStateOf(false) }
                    var adgemUrl by remember { mutableStateOf("") }
                    OutlinedButton(
                        onClick = {
                            scope.launch {
                                runCatching { api.getAdgemAppId() }
                                    .onSuccess { appId ->
                                        if (appId.isBlank()) {
                                            onToast("أضف AdGem App ID في لوحة التحكم → الإعدادات أولاً")
                                        } else {
                                            adgemUrl = "https://adunits.adgem.com/wall?appid=${java.net.URLEncoder.encode(appId, "UTF-8")}&playerid=${java.net.URLEncoder.encode(user.id, "UTF-8")}"
                                            showAdgemWall = true
                                        }
                                    }
                                    .onFailure { onToast("تعذر تحميل جدار العروض حالياً") }
                            }
                        },
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Icon(Icons.Rounded.CardGiftcard, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("مهام وعروض AdGem", fontWeight = FontWeight.Bold, fontSize = 13.sp, maxLines = 1, softWrap = false)
                    }
                    if (showAdgemWall && adgemUrl.isNotBlank()) {
                        androidx.compose.ui.window.Dialog(
                            onDismissRequest = { showAdgemWall = false; refreshAccount() },
                            properties = androidx.compose.ui.window.DialogProperties(usePlatformDefaultWidth = false)
                        ) {
                            Surface(
                                shape = RoundedCornerShape(22.dp),
                                color = MaterialTheme.colorScheme.surface,
                                modifier = Modifier.fillMaxWidth(0.95f).fillMaxHeight(0.88f)
                            ) {
                                Column(modifier = Modifier.fillMaxSize()) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 10.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.SpaceBetween
                                    ) {
                                        Text("🎯 مهام وعروض AdGem", fontWeight = FontWeight.Black, fontSize = 15.sp)
                                        IconButton(onClick = { showAdgemWall = false; refreshAccount() }) {
                                            Icon(Icons.Rounded.Close, contentDescription = "إغلاق")
                                        }
                                    }
                                    HorizontalDivider(color = MaterialTheme.colorScheme.outline)
                                    androidx.compose.ui.viewinterop.AndroidView(
                                        factory = { viewCtx ->
                                            android.webkit.WebView(viewCtx).apply {
                                                settings.javaScriptEnabled = true
                                                settings.domStorageEnabled = true
                                                webViewClient = android.webkit.WebViewClient()
                                                loadUrl(adgemUrl)
                                            }
                                        },
                                        modifier = Modifier.fillMaxSize()
                                    )
                                }
                            }
                        }
                    }
                    Spacer(Modifier.height(8.dp))
                    OutlinedButton(
                        onClick = {
                            scope.launch {
                                runCatching { api.requestEmailVerification() }
                                    .onSuccess { msg -> onToast(msg) }
                                    .onFailure { onToast(it.message ?: "تعذر إرسال رابط التفعيل") }
                            }
                        },
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Icon(Icons.Rounded.MarkEmailRead, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("تأكيد البريد الإلكتروني", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                    }
                    Spacer(Modifier.height(8.dp))
                    OutlinedButton(
                        onClick = {
                            scope.launch {
                                runCatching { api.requestAccountDeletion() }
                                    .onSuccess { msg -> onToast(msg) }
                                    .onFailure { onToast(it.message ?: "تعذر طلب حذف الحساب") }
                            }
                        },
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Icon(Icons.Rounded.DeleteForever, contentDescription = null, tint = DangerRed, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("حذف الحساب", color = DangerRed, fontWeight = FontWeight.Bold, fontSize = 13.sp, maxLines = 1, softWrap = false)
                    }
                }
            }

            1 -> {
                item {
                    val sp = spinState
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
                            Text("🎡 عجلة الحظ اليومية", fontWeight = FontWeight.ExtraBold, fontSize = 14.5.sp)
                            Text(
                                if (sp?.spunToday == true) "ربحت اليوم: ${sp.prizeLabel}" else "لفة مجانية يومياً لربح XP أو كوينز!",
                                fontSize = 12.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        Button(
                            enabled = sp?.spunToday != true,
                            onClick = {
                                scope.launch {
                                    runCatching { api.doDailySpin() }
                                        .onSuccess { prize ->
                                            onToast("🎉 مبروك! ربحت $prize")
                                            refreshAccount()
                                        }
                                        .onFailure { onToast(it.message ?: "تعذر تنفيذ اللفة") }
                                }
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = Gold, contentColor = Color(0xFF0A0D14)),
                            shape = RoundedCornerShape(10.dp)
                        ) { Text(if (sp?.spunToday == true) "تمت ✓" else "لف", fontWeight = FontWeight.Bold) }
                    }
                }
                item {
                    val w = wallet
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(16.dp))
                            .background(MaterialTheme.colorScheme.surface)
                            .border(1.dp, Gold.copy(alpha = 0.35f), RoundedCornerShape(16.dp))
                            .padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Column {
                                Text("رصيد الكافي كوينز", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                Text("🪙 ${w?.coinsBalance ?: 0}", fontSize = 26.sp, fontWeight = FontWeight.Black, color = Gold)
                            }
                            TextButton(onClick = { ctx.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://games.elkafi.app/sponsor"))) }) {
                                Text("أعلن معنا", color = Gold, fontWeight = FontWeight.Bold)
                            }
                        }
                        if (w != null) {
                            HorizontalDivider()
                            Text("🎁 ادعُ أصدقاءك (+${w.inviterBonus} لك / +${w.inviteeBonus} لصديقك)", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                            Text("دعوات: ${w.totalInvited} (موثّقة: ${w.verifiedInvited}) — تُحتسب بعد يومَي لعب", fontSize = 11.5.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                                PillBadge(w.refCode, accent = true)
                                TextButton(onClick = {
                                    val cb = ctx.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                                    cb.setPrimaryClip(ClipData.newPlainText("Referral", w.refUrl))
                                    onToast("تم نسخ رابط الدعوة")
                                }) { Text("نسخ الرابط", color = OkGreen) }
                                TextButton(onClick = {
                                    val share = Intent(Intent.ACTION_SEND).apply {
                                        type = "text/plain"
                                        putExtra(Intent.EXTRA_TEXT, "العب ألعاب مجانية واربح جوائز على الكافي للألعاب! سجّل من رابطي: ${w.refUrl}")
                                    }
                                    ctx.startActivity(Intent.createChooser(share, "مشاركة رابط الدعوة"))
                                }) { Text("مشاركة", color = Gold) }
                            }
                        }
                    }
                }
                item { Text("متجر الجوائز", fontWeight = FontWeight.Black, fontSize = 15.sp) }
                if (rewards.isEmpty()) {
                    item { EmptyState("🎁", "لا توجد جوائز حالياً") }
                } else {
                    items(rewards, key = { it.id }) { it ->
                        val owned = wallet?.ownedItemIds?.contains(it.id) == true
                        val soldOut = it.stock == 0
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(14.dp))
                                .background(MaterialTheme.colorScheme.surface)
                                .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(14.dp))
                                .padding(12.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(Modifier.weight(1f)) {
                                Text(it.titleAr, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                                if (it.descriptionAr.isNotBlank()) Text(it.descriptionAr, fontSize = 11.5.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                            when {
                                owned -> PillBadge("مملوك ✓", accent = true)
                                soldOut -> PillBadge("نفدت")
                                else -> Button(
                                    onClick = { redeemTarget = it },
                                    colors = ButtonDefaults.buttonColors(containerColor = Gold, contentColor = Color(0xFF0A0D14)),
                                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 4.dp),
                                    modifier = Modifier.height(34.dp)
                                ) { Text("${it.coinCost} 🪙", fontSize = 12.sp, fontWeight = FontWeight.Bold) }
                            }
                        }
                    }
                }
                val rds = wallet?.redemptions.orEmpty()
                if (rds.isNotEmpty()) {
                    item { Text("طلبات الاستبدال", fontWeight = FontWeight.Bold, fontSize = 14.sp) }
                    items(rds, key = { it.id }) { r ->
                        val lbl = when (r.status) { "approved" -> "تم ✓"; "rejected" -> "مرفوض (أُرجع)"; else -> "قيد المراجعة" }
                        Row(
                            modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(MaterialTheme.colorScheme.surface).padding(10.dp),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(r.itemTitle, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                            PillBadge(lbl, accent = r.status == "approved")
                        }
                    }
                }
            }

            2 -> {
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

            3 -> {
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
                        HorizontalDivider()
                        val appRef = ctx.applicationContext as? app.elkafi.games.ElkafiApp
                        var liteOn by remember { mutableStateOf(appRef?.store?.liteMode ?: false) }
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Column(Modifier.weight(1f)) {
                                Text("وضع توفير البيانات الفائق (Lite)", fontWeight = FontWeight.Bold)
                                Text("يخفي صور الأغلفة لتسريع التصفح على 3G/4G", fontSize = 11.5.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                            Switch(
                                checked = liteOn,
                                onCheckedChange = { enabled ->
                                    liteOn = enabled
                                    appRef?.store?.liteMode = enabled
                                    onToast(if (enabled) "تم تفعيل وضع Lite — أعد فتح الرئيسية للتطبيق" else "تم إيقاف وضع Lite")
                                }
                            )
                        }
                        HorizontalDivider()
                        var bgNotifs by remember { mutableStateOf(appRef?.store?.notificationsEnabled ?: true) }
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Column(Modifier.weight(1f)) {
                                Text("إشعارات البطولات في الخلفية", fontWeight = FontWeight.Bold)
                                Text("تنبيه تلقائي عند انطلاق بطولة جديدة أو وصول مكافأة", fontSize = 11.5.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                            Switch(
                                checked = bgNotifs,
                                onCheckedChange = { enabled ->
                                    bgNotifs = enabled
                                    appRef?.store?.notificationsEnabled = enabled
                                    if (enabled) app.elkafi.games.data.ElkafiNotifyWorker.schedule(ctx)
                                    else app.elkafi.games.data.ElkafiNotifyWorker.cancel(ctx)
                                    onToast(if (enabled) "تم تفعيل إشعارات الخلفية والبطولات" else "تم إيقاف إشعارات الخلفية")
                                }
                            )
                        }
                        OutlinedButton(
                            onClick = {
                                if (!app.elkafi.games.data.NotificationHelper.hasPermission(ctx)) {
                                    onToast("اسمح بصلاحية الإشعارات من إعدادات الهاتف أولاً")
                                } else {
                                    app.elkafi.games.data.NotificationHelper.show(
                                        ctx = ctx,
                                        id = 9901,
                                        channel = app.elkafi.games.data.NotificationHelper.CHANNEL_TOURNAMENTS,
                                        title = "🏆 إشعارات البطولات تعمل!",
                                        body = "ستصلك تنبيهات البطولات الجديدة والجوائز في الخلفية تلقائياً."
                                    )
                                    onToast("تم إرسال إشعار تجريبي ✅")
                                }
                            },
                            shape = RoundedCornerShape(10.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text("اختبار إشعار البطولات الآن", fontSize = 12.5.sp, fontWeight = FontWeight.Bold)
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
