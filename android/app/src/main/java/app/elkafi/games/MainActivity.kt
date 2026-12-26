package app.elkafi.games

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import app.elkafi.games.ui.ElkafiRoot

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val deepGameId = intent?.data?.getQueryParameter("game")
        setContent {
            ElkafiRoot(app = application as ElkafiApp, initialGameId = deepGameId)
        }
    }
}
