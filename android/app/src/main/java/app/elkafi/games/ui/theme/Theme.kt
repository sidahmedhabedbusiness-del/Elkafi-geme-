package app.elkafi.games.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val Gold = Color(0xFFD4A853)
val GoldLight = Color(0xFFF0CF82)
val GoldSoft = Color(0x28D4A853)
val OkGreen = Color(0xFF2DC98A)
val WarnAmber = Color(0xFFF2B644)
val DangerRed = Color(0xFFEF5B67)

private val DarkPalette = darkColorScheme(
    primary = Gold,
    onPrimary = Color(0xFF0A0D14),
    secondary = GoldLight,
    onSecondary = Color(0xFF0A0D14),
    background = Color(0xFF07090E),
    onBackground = Color(0xFFF4F6F9),
    surface = Color(0xFF10141E),
    onSurface = Color(0xFFF4F6F9),
    surfaceVariant = Color(0xFF171D2B),
    onSurfaceVariant = Color(0xFF94A0B5),
    outline = Color(0xFF242D3F),
    error = DangerRed
)

private val LightPalette = lightColorScheme(
    primary = Color(0xFFB38629),
    onPrimary = Color.White,
    secondary = Color(0xFF8C6618),
    onSecondary = Color.White,
    background = Color(0xFFF5F6F9),
    onBackground = Color(0xFF121621),
    surface = Color.White,
    onSurface = Color(0xFF121621),
    surfaceVariant = Color(0xFFECEFF4),
    onSurfaceVariant = Color(0xFF5D6677),
    outline = Color(0xFFDCE1EB),
    error = DangerRed
)

@Composable
fun ElkafiTheme(darkTheme: Boolean = true, content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkPalette else LightPalette,
        content = content
    )
}
