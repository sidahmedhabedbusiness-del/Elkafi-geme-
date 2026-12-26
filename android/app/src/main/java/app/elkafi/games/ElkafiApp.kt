package app.elkafi.games

import android.app.Application
import app.elkafi.games.data.ApiClient
import app.elkafi.games.data.ElkafiNotifyWorker
import app.elkafi.games.data.GameDownloader
import app.elkafi.games.data.LocalStore
import app.elkafi.games.data.NotificationHelper

class ElkafiApp : Application() {
    lateinit var store: LocalStore
        private set
    lateinit var api: ApiClient
        private set
    lateinit var downloader: GameDownloader
        private set

    override fun onCreate() {
        super.onCreate()
        store = LocalStore(this)
        api = ApiClient(store)
        downloader = GameDownloader(api, store)
        NotificationHelper.ensureChannels(this)
        if (store.notificationsEnabled) {
            ElkafiNotifyWorker.schedule(this)
        }
    }
}
