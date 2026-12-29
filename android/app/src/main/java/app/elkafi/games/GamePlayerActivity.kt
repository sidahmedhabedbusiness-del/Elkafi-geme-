package app.elkafi.games

import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.content.pm.ActivityInfo
import android.os.Build
import android.os.Bundle
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.view.Gravity
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.webkit.*
import android.widget.FrameLayout
import android.widget.ImageButton
import android.widget.LinearLayout
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.webkit.WebViewAssetLoader
import app.elkafi.games.model.PendingScore
import kotlinx.coroutines.*
import org.json.JSONObject
import java.io.File
import java.util.UUID

/**
 * Isolated full-screen runtime strictly for playing downloaded HTML5 game bundles
 * 100% offline from internal storage with a native Kotlin PlaySDK bridge.
 * (All portal UI, store, library, chat, tournaments, and account screens are 100% native Compose.)
 */
class GamePlayerActivity : ComponentActivity() {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main)
    private lateinit var webView: WebView
    private lateinit var gameId: String
    private lateinit var versionId: String
    private lateinit var entryFile: String
    private var gameTitle: String = "اللعبة"
    private var sessionId: String = ""
    private var sessionStartedAt: Long = 0L
    private var heartbeatJob: Job? = null

    private val app get() = application as ElkafiApp

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        gameId = intent.getStringExtra(EXTRA_GAME_ID) ?: run { finish(); return }
        versionId = intent.getStringExtra(EXTRA_VERSION_ID).orEmpty()
        entryFile = intent.getStringExtra(EXTRA_ENTRY_FILE) ?: "index.html"
        gameTitle = intent.getStringExtra(EXTRA_TITLE) ?: "اللعبة"
        val orientation = intent.getStringExtra(EXTRA_ORIENTATION) ?: "any"
        val onlineFallbackUrl = intent.getStringExtra(EXTRA_ONLINE_URL)

        requestedOrientation = when (orientation) {
            "portrait" -> ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT
            "landscape" -> ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
            else -> ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED
        }

        val gameDir = app.store.getGameDir(gameId, versionId)
        val isOfflineReady = versionId.isNotBlank() && File(gameDir, entryFile).exists()

        val root = FrameLayout(this).apply { setBackgroundColor(0xFF000000.toInt()) }
        webView = WebView(this).apply {
            setBackgroundColor(0xFF000000.toInt())
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.databaseEnabled = true
            settings.mediaPlaybackRequiresUserGesture = false
            settings.allowFileAccess = false
            settings.allowContentAccess = false
            settings.cacheMode = if (isOfflineReady) WebSettings.LOAD_NO_CACHE else WebSettings.LOAD_DEFAULT
            addJavascriptInterface(NativeBridge(), "ElkafiNative")
        }

        val assetLoader = if (isOfflineReady) {
            WebViewAssetLoader.Builder()
                .setDomain("localgame.elkafi.app")
                .addPathHandler("/game/", WebViewAssetLoader.InternalStoragePathHandler(this, gameDir))
                .build()
        } else null

        webView.webViewClient = object : WebViewClient() {
            private var triedFallback = false
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
                return assetLoader?.shouldInterceptRequest(request.url) ?: super.shouldInterceptRequest(view, request)
            }

            override fun onReceivedHttpError(view: WebView, request: WebResourceRequest, errorResponse: WebResourceResponse) {
                super.onReceivedHttpError(view, request, errorResponse)
                if (request.isForMainFrame && errorResponse.statusCode == 404 && !triedFallback && !onlineFallbackUrl.isNullOrBlank()) {
                    triedFallback = true
                    view.loadUrl(onlineFallbackUrl)
                }
            }

            override fun onPageFinished(view: WebView, url: String) {
                super.onPageFinished(view, url)
                injectNativeSdkShim(view)
            }
        }
        webView.webChromeClient = WebChromeClient()

        root.addView(webView, FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT))

        // Minimal translucent floating control pill (Exit + Reload)
        val controls = LinearLayout(this).apply {
            setOrientation(LinearLayout.HORIZONTAL)
            gravity = Gravity.CENTER
            setPadding(10, 6, 10, 6)
            setBackgroundColor(0x880B0F17.toInt())
        }
        val exitBtn = ImageButton(this).apply {
            setImageResource(android.R.drawable.ic_menu_close_clear_cancel)
            setBackgroundColor(0x00000000)
            setColorFilter(0xFFD4A853.toInt())
            contentDescription = "إغلاق"
            setOnClickListener { finish() }
        }
        val reloadBtn = ImageButton(this).apply {
            setImageResource(android.R.drawable.ic_menu_rotate)
            setBackgroundColor(0x00000000)
            setColorFilter(0xFFFFFFFF.toInt())
            contentDescription = "إعادة التشغيل"
            setOnClickListener { webView.reload() }
        }
        controls.addView(exitBtn, LinearLayout.LayoutParams(88, 88))
        controls.addView(reloadBtn, LinearLayout.LayoutParams(88, 88))

        val pillParams = FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.WRAP_CONTENT,
            FrameLayout.LayoutParams.WRAP_CONTENT,
            Gravity.TOP or Gravity.START
        ).apply { setMargins(24, 24, 24, 24) }
        root.addView(controls, pillParams)

        setContentView(root)
        enableImmersiveMode()

        sessionStartedAt = System.currentTimeMillis()
        scope.launch {
            runCatching {
                val (sid, _) = app.api.startSession(gameId)
                sessionId = sid
                startHeartbeatLoop()
            }
        }

        val startUrl = when {
            isOfflineReady -> "https://localgame.elkafi.app/game/$entryFile"
            !onlineFallbackUrl.isNullOrBlank() -> onlineFallbackUrl
            else -> {
                Toast.makeText(this, "لم يتم تنزيل اللعبة بعد", Toast.LENGTH_SHORT).show()
                finish()
                return
            }
        }
        webView.loadUrl(startUrl)
    }

    private fun injectNativeSdkShim(view: WebView) {
        val shim = """
            (function(){
              if (window.__ekgNativeHooked) return;
              window.__ekgNativeHooked = true;
              window.addEventListener('message', function(ev){
                var d = ev && ev.data;
                if (!d || !d.action || !d.module || !window.ElkafiNative) return;
                var reqId = d.reqId || '';
                try {
                  if (d.module === 'score' && d.action === 'submit') {
                    window.ElkafiNative.submitScore(Number(d.payload && d.payload.score || 0), reqId);
                  } else if (d.module === 'storage' && d.action === 'save') {
                    window.ElkafiNative.saveState(String((d.payload && d.payload.slot) || 'default'), JSON.stringify((d.payload && d.payload.data) || {}));
                  } else if (d.module === 'storage' && d.action === 'load') {
                    var raw = window.ElkafiNative.loadState(String((d.payload && d.payload.slot) || 'default'));
                    window.postMessage({ sdk: d.sdk || 'PlaySDK/3.1', reqId: reqId, result: { data: raw ? JSON.parse(raw) : null } }, '*');
                  } else if (d.module === 'device' && d.action === 'vibrate') {
                    window.ElkafiNative.vibrate(Number((d.payload && d.payload.ms) || 35));
                  } else if (d.module === 'achievements' && d.action === 'unlock') {
                    window.ElkafiNative.unlockAchievement(String((d.payload && d.payload.code) || ''));
                  } else if (d.module === 'lifecycle' && d.action === 'exit') {
                    window.ElkafiNative.exitGame();
                  }
                } catch(e){}
              });
              if (window.PlaySDK && !window.PlaySDK.__nativePatched) {
                window.PlaySDK.__nativePatched = true;
                var origSubmit = window.PlaySDK.submitScore;
                if (typeof origSubmit === 'function') {
                  window.PlaySDK.submitScore = function(s){
                    try { window.ElkafiNative.submitScore(Number(s || 0), ''); } catch(e){}
                    return origSubmit.apply(this, arguments);
                  };
                }
              }
            })();
        """.trimIndent()
        view.evaluateJavascript(shim, null)
    }

    private fun startHeartbeatLoop() {
        heartbeatJob?.cancel()
        heartbeatJob = scope.launch {
            while (isActive) {
                delay(40_000)
                sendSessionBeat()
            }
        }
    }

    private fun sendSessionBeat() {
        if (sessionId.isBlank() || sessionStartedAt == 0L) return
        val dur = ((System.currentTimeMillis() - sessionStartedAt) / 1000L).toInt().coerceAtLeast(1)
        CoroutineScope(Dispatchers.IO).launch {
            app.api.sendHeartbeat(gameId, sessionId, dur)
        }
    }

    private fun enableImmersiveMode() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.setDecorFitsSystemWindows(false)
            window.insetsController?.let {
                it.hide(WindowInsets.Type.statusBars() or WindowInsets.Type.navigationBars())
                it.systemBarsBehavior = WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            }
        } else {
            @Suppress("DEPRECATION")
            window.decorView.systemUiVisibility = (
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY or
                    View.SYSTEM_UI_FLAG_FULLSCREEN or
                    View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                )
        }
    }

    private fun doVibrate(ms: Long) {
        val dur = ms.coerceIn(10L, 200L)
        val vib = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            (getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager)?.defaultVibrator
        } else {
            @Suppress("DEPRECATION")
            getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
        }
        vib ?: return
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            vib.vibrate(VibrationEffect.createOneShot(dur, VibrationEffect.DEFAULT_AMPLITUDE))
        } else {
            @Suppress("DEPRECATION")
            vib.vibrate(dur)
        }
    }

    inner class NativeBridge {
        @JavascriptInterface
        fun submitScore(score: Double, reqId: String) {
            val s = score.toLong().coerceAtLeast(0L)
            scope.launch {
                val res = try {
                    if (app.store.authToken.isNullOrBlank()) throw IllegalStateException("offline_or_guest")
                    app.api.submitScore(gameId, s, sessionId)
                } catch (_: Exception) {
                    app.store.queueOfflineScore(
                        PendingScore(UUID.randomUUID().toString(), gameId, s, sessionId, System.currentTimeMillis() / 1000L)
                    )
                    runOnUiThread { Toast.makeText(this@GamePlayerActivity, "تم حفظ نتيجتك محلياً وستُرفع عند عودة الاتصال", Toast.LENGTH_SHORT).show() }
                    JSONObject().put("ok", true).put("offline", true)
                }
                if (reqId.isNotBlank()) {
                    webView.evaluateJavascript(
                        "window.postMessage({sdk:'PlaySDK/3.1',reqId:'$reqId',result:$res},'*')",
                        null
                    )
                } else if (res.optBoolean("best", false)) {
                    Toast.makeText(this@GamePlayerActivity, "🏆 رقم قياسي جديد: $s", Toast.LENGTH_SHORT).show()
                }
            }
        }

        @JavascriptInterface
        fun saveState(slot: String, json: String) {
            val safeSlot = slot.ifBlank { "default" }
            app.store.saveLocalGameState(gameId, safeSlot, json)
            if (!app.store.authToken.isNullOrBlank()) {
                CoroutineScope(Dispatchers.IO).launch {
                    runCatching { app.api.putCloudSave(gameId, safeSlot, json) }
                }
            }
        }

        @JavascriptInterface
        fun loadState(slot: String): String {
            return app.store.getLocalGameState(gameId, slot.ifBlank { "default" }).orEmpty()
        }

        @JavascriptInterface
        fun unlockAchievement(code: String) {
            if (code.isBlank() || app.store.authToken.isNullOrBlank()) return
            CoroutineScope(Dispatchers.IO).launch {
                runCatching { app.api.unlockGameAchievement(gameId, code) }
            }
        }

        @JavascriptInterface
        fun vibrate(ms: Double) = doVibrate(ms.toLong())

        @JavascriptInterface
        fun exitGame() = runOnUiThread { finish() }
    }

    override fun onPause() {
        super.onPause()
        sendSessionBeat()
        webView.onPause()
    }

    override fun onResume() {
        super.onResume()
        webView.onResume()
        enableImmersiveMode()
    }

    override fun onDestroy() {
        heartbeatJob?.cancel()
        sendSessionBeat()
        webView.destroy()
        scope.cancel()
        super.onDestroy()
    }

    companion object {
        private const val EXTRA_GAME_ID = "game_id"
        private const val EXTRA_VERSION_ID = "version_id"
        private const val EXTRA_ENTRY_FILE = "entry_file"
        private const val EXTRA_TITLE = "title"
        private const val EXTRA_ORIENTATION = "orientation"
        private const val EXTRA_ONLINE_URL = "online_url"

        fun launchOffline(
            ctx: Context,
            gameId: String,
            versionId: String,
            entryFile: String,
            title: String,
            orientation: String
        ) {
            ctx.startActivity(
                Intent(ctx, GamePlayerActivity::class.java)
                    .putExtra(EXTRA_GAME_ID, gameId)
                    .putExtra(EXTRA_VERSION_ID, versionId)
                    .putExtra(EXTRA_ENTRY_FILE, entryFile)
                    .putExtra(EXTRA_TITLE, title)
                    .putExtra(EXTRA_ORIENTATION, orientation)
            )
        }

        fun launchOnline(ctx: Context, gameId: String, title: String, orientation: String, url: String) {
            ctx.startActivity(
                Intent(ctx, GamePlayerActivity::class.java)
                    .putExtra(EXTRA_GAME_ID, gameId)
                    .putExtra(EXTRA_TITLE, title)
                    .putExtra(EXTRA_ORIENTATION, orientation)
                    .putExtra(EXTRA_ONLINE_URL, url)
            )
        }
    }
}
