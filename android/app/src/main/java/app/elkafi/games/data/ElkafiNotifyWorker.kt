package app.elkafi.games.data

import android.content.Context
import androidx.work.*
import app.elkafi.games.ElkafiApp
import java.util.concurrent.TimeUnit

class ElkafiNotifyWorker(
    appContext: Context,
    workerParams: WorkerParameters
) : CoroutineWorker(appContext, workerParams) {

    override suspend fun doWork(): Result {
        val app = applicationContext as? ElkafiApp ?: return Result.success()
        if (!app.store.notificationsEnabled) return Result.success()
        if (!NotificationHelper.hasPermission(applicationContext)) return Result.success()

        // 1. Check active tournaments (works for both guests and signed-in players!)
        runCatching {
            val tournaments = app.api.getTournaments().filter { it.status == "active" }
            val seenTrn = app.store.getSeenIds("tournaments")
            val isFirstRun = seenTrn.isEmpty()
            var shown = 0
            for (t in tournaments) {
                if (seenTrn.add(t.id) && !isFirstRun && shown < 2) {
                    val prize = if (t.prizeText.isNotBlank()) " • الجائزة: ${t.prizeText}" else ""
                    NotificationHelper.show(
                        ctx = applicationContext,
                        id = ("trn_${t.id}").hashCode(),
                        channel = NotificationHelper.CHANNEL_TOURNAMENTS,
                        title = "🏆 بطولة جديدة: ${t.titleAr}",
                        body = "${t.gameTitle} • +${t.xpReward} XP$prize — اضغط للمشاركة الآن!",
                        deepGameId = t.gameId
                    )
                    shown++
                }
            }
            app.store.markSeenIds("tournaments", seenTrn)
        }

        // 2. Check personal account notifications (only if signed in)
        if (!app.store.authToken.isNullOrBlank()) {
            runCatching {
                val notifs = app.api.getNotifications().filter { !it.isRead }
                val seenNotif = app.store.getSeenIds("notifs")
                val isFirstRun = seenNotif.isEmpty()
                var shown = 0
                for (n in notifs) {
                    if (seenNotif.add(n.id) && !isFirstRun && shown < 3) {
                        val isTrn = n.kind == "tournament"
                        NotificationHelper.show(
                            ctx = applicationContext,
                            id = ("ntf_${n.id}").hashCode(),
                            channel = if (isTrn) NotificationHelper.CHANNEL_TOURNAMENTS else NotificationHelper.CHANNEL_GENERAL,
                            title = n.title,
                            body = n.body.ifBlank { "افتح الكافي للألعاب لعرض التفاصيل." }
                        )
                        shown++
                    }
                }
                app.store.markSeenIds("notifs", seenNotif)
            }
        }

        return Result.success()
    }

    companion object {
        private const val WORK_NAME = "elkafi_bg_notifications"

        fun schedule(ctx: Context) {
            val constraints = Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build()
            val req = PeriodicWorkRequestBuilder<ElkafiNotifyWorker>(15, TimeUnit.MINUTES)
                .setConstraints(constraints)
                .build()
            WorkManager.getInstance(ctx).enqueueUniquePeriodicWork(
                WORK_NAME,
                ExistingPeriodicWorkPolicy.KEEP,
                req
            )
        }

        fun cancel(ctx: Context) {
            WorkManager.getInstance(ctx).cancelUniqueWork(WORK_NAME)
        }
    }
}
