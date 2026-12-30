package app.elkafi.admin

import android.content.Context
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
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

private val Bg = Color(0xFF090B10)
private val Surface = Color(0xFF12151F)
private val Border = Color(0x26FFFFFF)
private val Accent = Color(0xFFE11D48)
private val Gold = Color(0xFFFBBF24)
private val Green = Color(0xFF22C55E)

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
                        primary = Accent,
                        onBackground = Color.White,
                        onSurface = Color.White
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
        Text("🛡️ إدارة الكافي", fontSize = 28.sp, fontWeight = FontWeight.Black, color = Gold)
        Spacer(Modifier.height(6.dp))
        Text("تطبيق لوحة التحكم الأصلي", fontSize = 14.sp, color = Color(0xFFA1A1AA))
        Spacer(Modifier.height(24.dp))

        OutlinedTextField(
            value = email,
            onValueChange = { email = it },
            label = { Text("البريد الإلكتروني للمدير") },
            singleLine = true,
            modifier = Modifier.fillMaxWidth()
        )
        Spacer(Modifier.height(10.dp))
        OutlinedTextField(
            value = password,
            onValueChange = { password = it },
            label = { Text("كلمة المرور") },
            singleLine = true,
            visualTransformation = PasswordVisualTransformation(),
            modifier = Modifier.fillMaxWidth()
        )
        if (error.isNotBlank()) {
            Spacer(Modifier.height(10.dp))
            Text(error, color = Accent, fontSize = 13.sp, fontWeight = FontWeight.Bold)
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
            colors = ButtonDefaults.buttonColors(containerColor = Accent),
            shape = RoundedCornerShape(12.dp),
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
    var tab by remember { mutableStateOf(0) } // 0=overview, 1=payouts, 2=games
    var loading by remember { mutableStateOf(true) }
    var statusMsg by remember { mutableStateOf("") }
    var stats by remember { mutableStateOf<List<Pair<String, String>>>(emptyList()) }
    var payouts by remember { mutableStateOf<List<JSONObject>>(emptyList()) }
    var games by remember { mutableStateOf<List<JSONObject>>(emptyList()) }

    fun loadOverview() {
        loading = true; statusMsg = ""
        scope.launch {
            val res = withContext(Dispatchers.IO) {
                runCatching {
                    val req = Request.Builder()
                        .url("${BuildConfig.API_BASE}/api/admin/overview")
                        .header("Authorization", "Bearer $token")
                        .get()
                        .build()
                    http.newCall(req).execute().use { resp ->
                        val txt = resp.body?.string() ?: "{}"
                        if (resp.code == 401 || resp.code == 403) throw IllegalStateException("UNAUTHORIZED")
                        JSONObject(txt)
                    }
                }
            }
            loading = false
            res.onSuccess { obj ->
                val s = obj.optJSONObject("stats") ?: JSONObject()
                stats = listOf(
                    "اللاعبون" to s.optString("users", "0"),
                    "الألعاب" to s.optString("games", "0"),
                    "الجلسات" to s.optString("sessions", "0"),
                    "ربط تلجرام" to s.optString("telegramLinks", "0"),
                    "البطولات" to s.optString("tournaments", "0"),
                    "طلبات السحب" to s.optString("pendingPayouts", "0")
                )
                payouts = obj.optJSONArray("payout_requests").toList()
                games = obj.optJSONArray("games").toList()
            }.onFailure {
                if (it.message == "UNAUTHORIZED") onLogout()
                else statusMsg = "تعذّر تحميل البيانات: ${it.message}"
            }
        }
    }

    LaunchedEffect(Unit) { loadOverview() }

    Column(Modifier.fillMaxSize().padding(14.dp)) {
        Row(
            Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("🛡️ إدارة الكافي", fontSize = 20.sp, fontWeight = FontWeight.Black, color = Gold)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                TextButton(onClick = { loadOverview() }) { Text("تحديث", color = Green) }
                TextButton(onClick = onLogout) { Text("خروج", color = Accent) }
            }
        }

        TabRow(selectedTabIndex = tab, containerColor = Color.Transparent) {
            Tab(selected = tab == 0, onClick = { tab = 0 }, text = { Text("نظرة عامة", fontWeight = FontWeight.Bold) })
            Tab(selected = tab == 1, onClick = { tab = 1 }, text = { Text("السحب (${payouts.size})", fontWeight = FontWeight.Bold) })
            Tab(selected = tab == 2, onClick = { tab = 2 }, text = { Text("الألعاب (${games.size})", fontWeight = FontWeight.Bold) })
        }
        Spacer(Modifier.height(12.dp))

        if (statusMsg.isNotBlank()) {
            Text(statusMsg, color = Accent, fontSize = 13.sp, modifier = Modifier.padding(bottom = 8.dp))
        }
        if (loading) {
            Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { CircularProgressIndicator(color = Gold) }
            return@Column
        }

        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxSize()) {
            when (tab) {
                0 -> items(stats.chunked(2)) { pair ->
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        pair.forEach { (label, value) ->
                            Column(
                                Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(14.dp))
                                    .background(Surface)
                                    .border(1.dp, Border, RoundedCornerShape(14.dp))
                                    .padding(14.dp)
                            ) {
                                Text(label, fontSize = 12.sp, color = Color(0xFFA1A1AA))
                                Spacer(Modifier.height(4.dp))
                                Text(value, fontSize = 24.sp, fontWeight = FontWeight.Black, color = Gold)
                            }
                        }
                    }
                }
                1 -> {
                    if (payouts.isEmpty()) item { Text("لا توجد طلبات سحب حالياً.", color = Color(0xFFA1A1AA)) }
                    else items(payouts) { p ->
                        Column(
                            Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(Surface).border(1.dp, Border, RoundedCornerShape(14.dp)).padding(12.dp)
                        ) {
                            Text("${p.optString("developer_name", "مطور")} — $${p.optDouble("amount_usd", 0.0)}", fontWeight = FontWeight.Bold)
                            Text("الوسيلة: ${p.optString("method")} • الحالة: ${p.optString("status")}", fontSize = 12.sp, color = Color(0xFFA1A1AA))
                            Text("الحساب: ${p.optString("destination")}", fontSize = 12.sp, color = Gold)
                        }
                    }
                }
                2 -> {
                    if (games.isEmpty()) item { Text("لا توجد ألعاب مسجلة في D1.", color = Color(0xFFA1A1AA)) }
                    else items(games) { g ->
                        Column(
                            Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(Surface).border(1.dp, Border, RoundedCornerShape(14.dp)).padding(12.dp)
                        ) {
                            Text(g.optString("title_ar", g.optString("id")), fontWeight = FontWeight.Bold)
                            Text("الحالة: ${g.optString("status")} • الجلسات: ${g.optInt("plays_count", 0)}", fontSize = 12.sp, color = Color(0xFFA1A1AA))
                        }
                    }
                }
            }
        }
    }
}

private fun JSONArray?.toList(): List<JSONObject> {
    if (this == null) return emptyList()
    return (0 until length()).mapNotNull { optJSONObject(it) }
}
