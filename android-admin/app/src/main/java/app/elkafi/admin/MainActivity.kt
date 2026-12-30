package app.elkafi.admin

import android.content.Context
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.BorderStroke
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
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject

private val Bg = Color(0xFF10171F)
private val Surface = Color(0xFF1C2632)
private val SurfaceAlt = Color(0xFF24303F)
private val Border = Color(0x22FFFFFF)
private val Crimson = Color(0xFFE11D48)
private val Orange = Color(0xFFFF4D00)
private val Gold = Color(0xFFFBBF24)
private val Green = Color(0xFF34D399)
private val Muted = Color(0xFF9EB0C4)

private val http = OkHttpClient()
private val JSON_TYPE = "application/json; charset=utf-8".toMediaType()

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val prefs = getSharedPreferences("elkafi_admin", Context.MODE_PRIVATE)
        setContent {
            CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                MaterialTheme(
                    colorScheme = darkColorScheme(
                        background = Bg,
                        surface = Surface,
                        surfaceVariant = SurfaceAlt,
                        primary = Crimson,
                        secondary = Orange,
                        onPrimary = Color.White,
                        onBackground = Color(0xFFF5F7FA),
                        onSurface = Color(0xFFF5F7FA)
                    )
                ) {
                    Surface(Modifier.fillMaxSize(), color = Bg) {
                        var token by remember { mutableStateOf(prefs.getString("token", "") ?: "") }
                        if (token.isBlank()) {
                            LoginScreen(
                                onLoggedIn = { newToken ->
                                    prefs.edit().putString("token", newToken).apply()
                                    token = newToken
                                }
                            )
                        } else {
                            AdminDashboard(
                                token = token,
                                onLogout = {
                                    prefs.edit().remove("token").apply()
                                    token = ""
                                }
                            )
                        }
                    }
                }
            }
        }
    }
}

private suspend fun apiCall(
    token: String,
    method: String,
    path: String,
    body: JSONObject? = null
): Result<JSONObject> = withContext(Dispatchers.IO) {
    runCatching {
        val builder = Request.Builder()
            .url("${BuildConfig.API_BASE}$path")
            .header("Authorization", "Bearer $token")
            .header("Accept", "application/json")
        when (method) {
            "GET" -> builder.get()
            "DELETE" -> builder.delete(body?.toString()?.toRequestBody(JSON_TYPE))
            else -> builder.method(method, (body?.toString() ?: "{}").toRequestBody(JSON_TYPE))
        }
        http.newCall(builder.build()).execute().use { resp ->
            val txt = resp.body?.string() ?: "{}"
            if (resp.code == 401 || resp.code == 403) throw IllegalStateException("UNAUTHORIZED")
            val obj = runCatching { JSONObject(txt) }.getOrElse { JSONObject() }
            if (!resp.isSuccessful) {
                throw IllegalStateException(
                    obj.optJSONObject("error")?.optString("message")
                        ?: obj.optString("message").ifBlank { "HTTP ${resp.code}" }
                )
            }
            obj
        }
    }
}

@Composable
private fun LoginScreen(onLoggedIn: (String) -> Unit) {
    val scope = rememberCoroutineScope()
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var loading by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf("") }

    Column(
        modifier = Modifier.fillMaxSize().padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Text("🛡️ إدارة الكافي", fontSize = 28.sp, fontWeight = FontWeight.Black, color = Color.White)
        Spacer(Modifier.height(6.dp))
        Text("مركز التحكم الأصلي — Elkafi Games", fontSize = 13.sp, color = Muted)
        Spacer(Modifier.height(24.dp))

        OutlinedTextField(
            value = email,
            onValueChange = { email = it },
            label = { Text("البريد الإلكتروني للمدير") },
            singleLine = true,
            shape = RoundedCornerShape(14.dp),
            modifier = Modifier.fillMaxWidth()
        )
        Spacer(Modifier.height(10.dp))
        OutlinedTextField(
            value = password,
            onValueChange = { password = it },
            label = { Text("كلمة المرور") },
            singleLine = true,
            shape = RoundedCornerShape(14.dp),
            visualTransformation = PasswordVisualTransformation(),
            modifier = Modifier.fillMaxWidth()
        )
        if (error.isNotBlank()) {
            Spacer(Modifier.height(10.dp))
            Text(error, color = Crimson, fontSize = 13.sp, fontWeight = FontWeight.Bold)
        }
        Spacer(Modifier.height(18.dp))
        Button(
            onClick = {
                loading = true; error = ""
                scope.launch {
                    val res = withContext(Dispatchers.IO) {
                        runCatching {
                            val body = JSONObject().put("email", email.trim()).put("password", password).toString()
                            val req = Request.Builder()
                                .url("${BuildConfig.API_BASE}/api/auth/login")
                                .post(body.toRequestBody(JSON_TYPE))
                                .build()
                            http.newCall(req).execute().use { resp ->
                                val txt = resp.body?.string() ?: "{}"
                                val obj = JSONObject(txt)
                                if (!resp.isSuccessful) {
                                    throw IllegalStateException(obj.optJSONObject("error")?.optString("message") ?: "فشل تسجيل الدخول")
                                }
                                val user = obj.optJSONObject("user")
                                if (user?.optString("role") != "admin") {
                                    throw IllegalStateException("هذا الحساب ليس حساب مدير (Admin)")
                                }
                                obj.optString("token")
                            }
                        }
                    }
                    loading = false
                    res.onSuccess { if (it.isNotBlank()) onLoggedIn(it) else error = "لم يصل توكن الجلسة" }
                        .onFailure { error = it.message ?: "خطأ في الاتصال" }
                }
            },
            enabled = !loading && email.isNotBlank() && password.length >= 6,
            colors = ButtonDefaults.buttonColors(containerColor = Crimson, contentColor = Color.White),
            shape = RoundedCornerShape(14.dp),
            modifier = Modifier.fillMaxWidth().height(50.dp)
        ) {
            if (loading) CircularProgressIndicator(Modifier.size(20.dp), color = Color.White, strokeWidth = 2.dp)
            else Text("دخول إلى لوحة الإدارة", fontWeight = FontWeight.Black, fontSize = 15.sp)
        }
    }
}

@Composable
private fun AdminDashboard(token: String, onLogout: () -> Unit) {
    val scope = rememberCoroutineScope()
    var tab by remember { mutableStateOf(0) } // 0=overview, 1=games, 2=users, 3=sponsors, 4=promos, 5=payouts
    var loading by remember { mutableStateOf(true) }
    var statusMsg by remember { mutableStateOf("") }
    var isError by remember { mutableStateOf(false) }

    var stats by remember { mutableStateOf<List<Pair<String, String>>>(emptyList()) }
    var games by remember { mutableStateOf<List<JSONObject>>(emptyList()) }
    var users by remember { mutableStateOf<List<JSONObject>>(emptyList()) }
    var sponsors by remember { mutableStateOf<List<JSONObject>>(emptyList()) }
    var promos by remember { mutableStateOf<List<JSONObject>>(emptyList()) }
    var redemptions by remember { mutableStateOf<List<JSONObject>>(emptyList()) }

    fun toast(msg: String, error: Boolean = false) {
        statusMsg = msg
        isError = error
    }

    fun loadAll() {
        loading = true; statusMsg = ""
        scope.launch {
            val ov = apiCall(token, "GET", "/api/admin/overview")
            ov.onSuccess { obj ->
                val s = obj.optJSONObject("stats") ?: JSONObject()
                stats = listOf(
                    "اللاعبون" to s.optString("users", "0"),
                    "الألعاب" to s.optString("games", "0"),
                    "الجلسات" to s.optString("sessions", "0"),
                    "ربط تلجرام" to s.optString("telegramLinks", "0"),
                    "البطولات" to s.optString("tournaments", "0"),
                    "طلبات السحب" to s.optString("pendingPayouts", "0")
                )
            }.onFailure {
                if (it.message == "UNAUTHORIZED") { onLogout(); return@launch }
                toast("تعذر تحميل النظرة العامة: ${it.message}", true)
            }

            apiCall(token, "GET", "/api/admin/economy/summary").onSuccess { eco ->
                stats = stats + listOf(
                    "مجموع الكوينز" to eco.optString("totalCoins", "0"),
                    "أرباح الرعاة (MRU)" to eco.optString("approvedSponsorMru", "0")
                )
            }
            apiCall(token, "GET", "/api/admin/games").onSuccess {
                games = it.optJSONArray("games").toList()
            }
            apiCall(token, "GET", "/api/admin/users").onSuccess {
                users = it.optJSONArray("users").toList()
            }
            apiCall(token, "GET", "/api/admin/sponsors").onSuccess {
                sponsors = it.optJSONArray("orders").toList()
            }
            apiCall(token, "GET", "/api/admin/promos").onSuccess {
                promos = it.optJSONArray("promos").toList()
            }
            apiCall(token, "GET", "/api/admin/redemptions").onSuccess {
                redemptions = it.optJSONArray("redemptions").toList()
            }
            loading = false
        }
    }

    LaunchedEffect(Unit) { loadAll() }

    Column(Modifier.fillMaxSize().padding(horizontal = 12.dp, vertical = 10.dp)) {
        // Sleek Telegram-glass Header
        Row(
            Modifier.fillMaxWidth().padding(bottom = 8.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("🛡️ إدارة الكافي", fontSize = 19.sp, fontWeight = FontWeight.Black, color = Color.White)
            Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                TextButton(onClick = { loadAll() }) { Text("تحديث", color = Green, fontWeight = FontWeight.Bold) }
                TextButton(onClick = onLogout) { Text("خروج", color = Crimson, fontWeight = FontWeight.Bold) }
            }
        }

        val tabs = listOf(
            "نظرة عامة",
            "الألعاب (${games.size})",
            "اللاعبون (${users.size})",
            "الرعاة (${sponsors.size})",
            "الأكواد (${promos.size})",
            "الجوائز (${redemptions.size})"
        )
        ScrollableTabRow(
            selectedTabIndex = tab,
            edgePadding = 4.dp,
            containerColor = Color.Transparent
        ) {
            tabs.forEachIndexed { idx, label ->
                Tab(
                    selected = tab == idx,
                    onClick = { tab = idx },
                    text = {
                        Text(
                            label,
                            fontWeight = FontWeight.Bold,
                            fontSize = 12.sp,
                            maxLines = 1,
                            softWrap = false
                        )
                    }
                )
            }
        }
        Spacer(Modifier.height(10.dp))

        if (statusMsg.isNotBlank()) {
            Surface(
                shape = RoundedCornerShape(12.dp),
                color = if (isError) Crimson.copy(alpha = 0.2f) else Green.copy(alpha = 0.16f),
                border = BorderStroke(1.dp, if (isError) Crimson else Green),
                modifier = Modifier.fillMaxWidth().padding(bottom = 8.dp)
            ) {
                Text(
                    statusMsg,
                    color = Color.White,
                    fontSize = 12.5.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp)
                )
            }
        }

        if (loading) {
            Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                CircularProgressIndicator(color = Crimson)
            }
            return@Column
        }

        LazyColumn(
            verticalArrangement = Arrangement.spacedBy(8.dp),
            contentPadding = PaddingValues(bottom = 24.dp),
            modifier = Modifier.fillMaxSize()
        ) {
            when (tab) {
                0 -> items(stats.chunked(2)) { pair ->
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        pair.forEach { (label, value) ->
                            GlassCard(Modifier.weight(1f)) {
                                Text(label, fontSize = 12.sp, color = Muted, maxLines = 1)
                                Spacer(Modifier.height(4.dp))
                                Text(value, fontSize = 22.sp, fontWeight = FontWeight.Black, color = Gold)
                            }
                        }
                        if (pair.size == 1) Spacer(Modifier.weight(1f))
                    }
                }

                1 -> {
                    if (games.isEmpty()) item { EmptyText("لا توجد ألعاب مسجلة.") }
                    else items(games) { g ->
                        GlassCard(Modifier.fillMaxWidth()) {
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Text(g.optString("title_ar", g.optString("id")), fontWeight = FontWeight.Bold, fontSize = 14.sp)
                                StatusChip(g.optString("status", "live"))
                            }
                            Spacer(Modifier.height(4.dp))
                            Text(
                                "التصنيف: ${g.optString("category", "—")} • الجلسات: ${g.optInt("plays_count", 0)}",
                                fontSize = 12.sp,
                                color = Muted
                            )
                        }
                    }
                }

                2 -> {
                    if (users.isEmpty()) item { EmptyText("لا يوجد مستخدمون.") }
                    else items(users) { u ->
                        GlassCard(Modifier.fillMaxWidth()) {
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Text(u.optString("display_name", "لاعب"), fontWeight = FontWeight.Bold, fontSize = 14.sp)
                                StatusChip(u.optString("role", "player"))
                            }
                            Spacer(Modifier.height(3.dp))
                            Text(u.optString("email", ""), fontSize = 12.sp, color = Muted)
                            Text("XP: ${u.optInt("xp", 0)}", fontSize = 12.sp, color = Gold, fontWeight = FontWeight.Bold)
                        }
                    }
                }

                3 -> {
                    if (sponsors.isEmpty()) item { EmptyText("لا توجد طلبات رعاية حالياً.") }
                    else items(sponsors) { o ->
                        val id = o.optString("id")
                        val status = o.optString("status", "pending")
                        GlassCard(Modifier.fillMaxWidth()) {
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Text(o.optString("title", "إعلان"), fontWeight = FontWeight.Bold, fontSize = 14.sp)
                                StatusChip("${o.optInt("amount_mru", 0)} MRU")
                            }
                            Spacer(Modifier.height(3.dp))
                            Text(
                                "${o.optString("advertiser_name")} • ${o.optString("contact_phone")} • $status",
                                fontSize = 12.sp,
                                color = Muted
                            )
                            Spacer(Modifier.height(8.dp))
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                if (status == "pending") {
                                    Button(
                                        onClick = {
                                            scope.launch {
                                                apiCall(token, "POST", "/api/admin/sponsors/$id/decision", JSONObject().put("status", "approved"))
                                                    .onSuccess { toast("تم تفعيل إعلان الراعي ✓"); loadAll() }
                                                    .onFailure { toast(it.message ?: "خطأ", true) }
                                            }
                                        },
                                        colors = ButtonDefaults.buttonColors(containerColor = Green, contentColor = Color.Black),
                                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 4.dp),
                                        shape = RoundedCornerShape(10.dp)
                                    ) { Text("تفعيل", fontSize = 12.sp, fontWeight = FontWeight.Bold) }
                                    OutlinedButton(
                                        onClick = {
                                            scope.launch {
                                                apiCall(token, "POST", "/api/admin/sponsors/$id/decision", JSONObject().put("status", "rejected"))
                                                    .onSuccess { toast("تم رفض الطلب"); loadAll() }
                                                    .onFailure { toast(it.message ?: "خطأ", true) }
                                            }
                                        },
                                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 4.dp),
                                        shape = RoundedCornerShape(10.dp)
                                    ) { Text("رفض", color = Crimson, fontSize = 12.sp, fontWeight = FontWeight.Bold) }
                                }
                                TextButton(onClick = {
                                    scope.launch {
                                        apiCall(token, "DELETE", "/api/admin/sponsors/$id")
                                            .onSuccess { toast("تم حذف الطلب"); loadAll() }
                                            .onFailure { toast(it.message ?: "خطأ", true) }
                                    }
                                }) { Text("حذف", color = Muted, fontSize = 12.sp) }
                            }
                        }
                    }
                }

                4 -> {
                    item {
                        var newCode by remember { mutableStateOf("") }
                        var newVal by remember { mutableStateOf("25") }
                        var newMax by remember { mutableStateOf("50") }
                        GlassCard(Modifier.fillMaxWidth()) {
                            Text("➕ إنشاء كود ترويجي سريع", fontWeight = FontWeight.Black, fontSize = 14.sp)
                            Spacer(Modifier.height(8.dp))
                            OutlinedTextField(
                                value = newCode,
                                onValueChange = { newCode = it.uppercase() },
                                label = { Text("الكود (مثال: FRIDAY25)") },
                                singleLine = true,
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.fillMaxWidth()
                            )
                            Spacer(Modifier.height(6.dp))
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                OutlinedTextField(
                                    value = newVal,
                                    onValueChange = { newVal = it.filter(Char::isDigit) },
                                    label = { Text("الكوينز") },
                                    singleLine = true,
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier.weight(1f)
                                )
                                OutlinedTextField(
                                    value = newMax,
                                    onValueChange = { newMax = it.filter(Char::isDigit) },
                                    label = { Text("الحد الأقصى") },
                                    singleLine = true,
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier.weight(1f)
                                )
                            }
                            Spacer(Modifier.height(8.dp))
                            Button(
                                onClick = {
                                    if (newCode.trim().length < 3) { toast("أدخل كوداً من 3 أحرف على الأقل", true); return@Button }
                                    scope.launch {
                                        val body = JSONObject()
                                            .put("code", newCode.trim().uppercase())
                                            .put("rewardType", "coins")
                                            .put("rewardValue", newVal.toIntOrNull() ?: 25)
                                            .put("maxUses", newMax.toIntOrNull() ?: 50)
                                        apiCall(token, "POST", "/api/admin/promos", body)
                                            .onSuccess {
                                                toast("تم إنشاء الكود ${newCode.trim().uppercase()} ✓")
                                                newCode = ""
                                                loadAll()
                                            }
                                            .onFailure { toast(it.message ?: "تعذر الإنشاء", true) }
                                    }
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = Crimson, contentColor = Color.White),
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) { Text("إنشاء الكود الآن", fontWeight = FontWeight.Bold) }
                        }
                    }
                    if (promos.isEmpty()) item { EmptyText("لا توجد أكواد ترويجية.") }
                    else items(promos) { pr ->
                        GlassCard(Modifier.fillMaxWidth()) {
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Text(pr.optString("code"), fontWeight = FontWeight.Black, color = Gold, fontSize = 15.sp)
                                StatusChip("${pr.optInt("used_count", 0)}/${pr.optInt("max_uses", 0)}")
                            }
                            Text(
                                "المكافأة: +${pr.optInt("reward_value", 0)} ${pr.optString("reward_type", "coins")}",
                                fontSize = 12.sp,
                                color = Muted
                            )
                        }
                    }
                }

                5 -> {
                    if (redemptions.isEmpty()) item { EmptyText("لا توجد طلبات استبدال جوائز حالياً.") }
                    else items(redemptions) { r ->
                        val id = r.optString("id")
                        val status = r.optString("status", "pending")
                        GlassCard(Modifier.fillMaxWidth()) {
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Text(r.optString("item_title", "جائزة"), fontWeight = FontWeight.Bold, fontSize = 14.sp)
                                StatusChip(status)
                            }
                            Text(
                                "${r.optString("display_name")} • ${r.optInt("coin_cost", 0)} كوينز • ${r.optString("delivery_method")} ${r.optString("destination")}",
                                fontSize = 12.sp,
                                color = Muted
                            )
                            if (status == "pending") {
                                Spacer(Modifier.height(8.dp))
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Button(
                                        onClick = {
                                            scope.launch {
                                                apiCall(token, "POST", "/api/admin/redemptions/$id/decision", JSONObject().put("status", "approved"))
                                                    .onSuccess { toast("تم اعتماد الطلب ✓"); loadAll() }
                                                    .onFailure { toast(it.message ?: "خطأ", true) }
                                            }
                                        },
                                        colors = ButtonDefaults.buttonColors(containerColor = Green, contentColor = Color.Black),
                                        shape = RoundedCornerShape(10.dp)
                                    ) { Text("تم التسليم", fontSize = 12.sp, fontWeight = FontWeight.Bold) }
                                    OutlinedButton(
                                        onClick = {
                                            scope.launch {
                                                apiCall(token, "POST", "/api/admin/redemptions/$id/decision", JSONObject().put("status", "rejected"))
                                                    .onSuccess { toast("تم الرفض وإرجاع الكوينز"); loadAll() }
                                                    .onFailure { toast(it.message ?: "خطأ", true) }
                                            }
                                        },
                                        shape = RoundedCornerShape(10.dp)
                                    ) { Text("رفض وإرجاع", color = Crimson, fontSize = 12.sp, fontWeight = FontWeight.Bold) }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun GlassCard(modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) {
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(16.dp))
            .background(Surface.copy(alpha = 0.92f))
            .border(1.dp, Border, RoundedCornerShape(16.dp))
            .padding(13.dp),
        content = content
    )
}

@Composable
private fun StatusChip(text: String) {
    Surface(
        shape = RoundedCornerShape(999.dp),
        color = Crimson.copy(alpha = 0.16f),
        border = BorderStroke(1.dp, Crimson.copy(alpha = 0.45f))
    ) {
        Text(
            text,
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold,
            color = Color.White,
            modifier = Modifier.padding(horizontal = 9.dp, vertical = 3.dp)
        )
    }
}

@Composable
private fun EmptyText(text: String) {
    Box(Modifier.fillMaxWidth().padding(32.dp), contentAlignment = Alignment.Center) {
        Text(text, color = Muted, fontSize = 13.5.sp, fontWeight = FontWeight.Bold)
    }
}

private fun JSONArray?.toList(): List<JSONObject> {
    if (this == null) return emptyList()
    return (0 until length()).mapNotNull { optJSONObject(it) }
}
