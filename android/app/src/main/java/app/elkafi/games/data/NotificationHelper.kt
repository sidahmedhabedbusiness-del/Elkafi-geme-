package app.elkafi.games.data

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import app.elkafi.games.MainActivity
import app.elkafi.games.R

object NotificationHelper {
    const val CHANNEL_TOURNAMENTS = "elkafi_tournaments"
    const val CHANNEL_GENERAL = "elkafi_general"

    fun ensureChannels(ctx: Context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        val nm = ctx.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager ?: return
        val trn = NotificationChannel(
            CHANNEL_TOURNAMENTS,
            "البطولات والتحديات",
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = "تنبيهات انطلاق البطولات الجديدة وتذكير الجوائز"
        }
        val gen = NotificationChannel(
            CHANNEL_GENERAL,
            "إشعارات الحساب والمكافآت",
            NotificationManager.IMPORTANCE_DEFAULT
        ).apply {
            description = "الردود، المكافآت، الإحالات، وتحديثات المنصة"
        }
        nm.createNotificationChannel(trn)
        nm.createNotificationChannel(gen)
    }

    fun hasPermission(ctx: Context): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(ctx, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED
        } else true
    }

    fun show(
        ctx: Context,
        id: Int,
        channel: String,
        title: String,
        body: String,
        deepGameId: String? = null
    ) {
        if (!hasPermission(ctx)) return
        ensureChannels(ctx)
        val intent = Intent(ctx, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            if (!deepGameId.isNullOrBlank()) {
                data = android.net.Uri.parse("https://games.elkafi.app/play?game=$deepGameId")
            }
        }
        val pi = PendingIntent.getActivity(
            ctx,
            id,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val logoBmp = runCatching {
            android.graphics.BitmapFactory.decodeResource(ctx.resources, R.drawable.elkafi_logo)
        }.getOrNull()
        val notif = NotificationCompat.Builder(ctx, channel)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setLargeIcon(logoBmp)
            .setColor(0xFFE11D48.toInt())
            .setSubText("الكافي للألعاب")
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(if (channel == CHANNEL_TOURNAMENTS) NotificationCompat.PRIORITY_HIGH else NotificationCompat.PRIORITY_DEFAULT)
            .setAutoCancel(true)
            .setContentIntent(pi)
            .build()
        runCatching { NotificationManagerCompat.from(ctx).notify(id, notif) }
    }
}
