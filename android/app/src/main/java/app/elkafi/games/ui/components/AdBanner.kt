package app.elkafi.games.ui.components

import android.annotation.SuppressLint
import android.content.Intent
import android.net.Uri
import android.view.ViewGroup
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import app.elkafi.games.data.ApiClient
import app.elkafi.games.model.ActiveAd
import app.elkafi.games.ui.theme.Gold
import coil.compose.AsyncImage
import kotlinx.coroutines.launch

const val AADS_HOME_UNIT_ID = "2467328"

/**
 * Quiet, single adaptive ad slot at the bottom of native screens.
 * - Respects the admin `ads_enabled` toggle via /api/ads/active.
 * - Collapses cleanly when offline or ads are disabled.
 * - Renders local Bankily/Sedad/Masrvi sponsor banners natively via Coil,
 *   plus the isolated A-ADS adaptive unit 2467328 (opening clicks in external browser).
 */
@SuppressLint("SetJavaScriptEnabled")
@Composable
fun ElkafiAdSlot(
    api: ApiClient,
    isOffline: Boolean,
    showAadsUnit: Boolean = true,
    placement: String = "banner_home",
    modifier: Modifier = Modifier
) {
    if (isOffline) return
    val ctx = LocalContext.current
    val scope = rememberCoroutineScope()
    var adsEnabled by remember { mutableStateOf(true) }
    var sponsorAd by remember { mutableStateOf<ActiveAd?>(null) }
    var loaded by remember { mutableStateOf(false) }

    LaunchedEffect(placement) {
        runCatching { api.getActiveAd(placement) }
            .onSuccess { res ->
                adsEnabled = res.adsEnabled
                sponsorAd = res.ad
                if (res.adsEnabled && res.ad != null) {
                    scope.launch { api.trackAdEvent(res.ad.id, "impression") }
                }
            }
            .onFailure { adsEnabled = false }
        loaded = true
    }

    if (!loaded || !adsEnabled) return

    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        // 1) Native local sponsor banner (Bankily/Sedad/Masrvi advertisers)
        val ad = sponsorAd
        if (ad != null && ad.adType != "adsense") {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(14.dp))
                    .background(MaterialTheme.colorScheme.surface)
                    .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(14.dp))
                    .clickable {
                        if (ad.ctaUrl.startsWith("http://") || ad.ctaUrl.startsWith("https://")) {
                            scope.launch { api.trackAdEvent(ad.id, "click") }
                            runCatching { ctx.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(ad.ctaUrl))) }
                        }
                    }
                    .padding(10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                val imgUrl = api.resolveMediaUrl(ad.imageUrl)
                if (!imgUrl.isNullOrBlank()) {
                    AsyncImage(
                        model = imgUrl,
                        contentDescription = ad.title,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.size(56.dp, 42.dp).clip(RoundedCornerShape(8.dp))
                    )
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text("إعلان راعٍ", fontSize = 9.5.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Text(ad.title, fontWeight = FontWeight.Bold, fontSize = 13.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    if (ad.description.isNotBlank()) {
                        Text(ad.description, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                }
                if (ad.ctaUrl.startsWith("http")) {
                    Text(ad.ctaText.ifBlank { "زيارة" }, color = Gold, fontWeight = FontWeight.ExtraBold, fontSize = 12.sp)
                }
            }
        }

        // 2) Isolated A-ADS adaptive unit (2467328)
        if (showAadsUnit) {
            val aadsHtml = remember {
                """
                <!DOCTYPE html>
                <html><head><meta name="viewport" content="width=device-width,initial-scale=1">
                <style>html,body{margin:0;padding:0;background:transparent;overflow:hidden;display:flex;justify-content:center;align-items:center;min-height:90px;}</style>
                </head><body>
                <iframe data-aa="$AADS_HOME_UNIT_ID" src="https://acceptable.a-ads.com/$AADS_HOME_UNIT_ID/?size=Adaptive"
                  style="border:0;padding:0;width:100%;min-height:90px;height:90px;overflow:hidden;display:block;margin:auto;"></iframe>
                </body></html>
                """.trimIndent()
            }
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(14.dp))
                    .background(MaterialTheme.colorScheme.surface)
                    .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(14.dp))
                    .padding(horizontal = 8.dp, vertical = 6.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    "إعلان",
                    fontSize = 9.5.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.7f),
                    modifier = Modifier.padding(bottom = 3.dp)
                )
                AndroidView(
                    factory = { context ->
                        WebView(context).apply {
                            layoutParams = ViewGroup.LayoutParams(
                                ViewGroup.LayoutParams.MATCH_PARENT,
                                (92 * context.resources.displayMetrics.density).toInt()
                            )
                            setBackgroundColor(0x00000000)
                            settings.javaScriptEnabled = true
                            settings.domStorageEnabled = true
                            settings.loadWithOverviewMode = true
                            settings.useWideViewPort = true
                            webViewClient = object : WebViewClient() {
                                override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                                    val u = request.url?.toString().orEmpty()
                                    if (u.startsWith("https://acceptable.a-ads.com/")) return false
                                    if (u.startsWith("http://") || u.startsWith("https://")) {
                                        runCatching { context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(u))) }
                                        return true
                                    }
                                    return true
                                }
                            }
                            loadDataWithBaseURL("https://games.elkafi.app/", aadsHtml, "text/html", "UTF-8", null)
                        }
                    },
                    modifier = Modifier.fillMaxWidth().height(92.dp)
                )
            }
        }
    }
}
