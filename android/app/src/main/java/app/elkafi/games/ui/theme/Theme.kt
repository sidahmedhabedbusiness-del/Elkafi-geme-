package app.elkafi.games.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val Crimson = Color(0xFFE11D48)
val VibrantOrange = Color(0xFFFF4D00)
val BrandSoft = Color(0x28E11D48)
// Kept as aliases so all existing screens inherit the new brand identity automatically
val Gold = Crimson
val GoldLight = VibrantOrange
val GoldSoft = BrandSoft
val OkGreen = Color(0xFF34D399)
val WarnAmber = Color(0xFFFB923C)
val DangerRed = Color(0xFFF87171)

private val DarkPalette = darkColorScheme(
    primary = Crimson,
    onPrimary = Color.White,
    secondary = VibrantOrange,
    onSecondary = Color.White,
    background = Color(0xFF10171F),
    onBackground = Color(0xFFF5F7FA),
    surface = Color(0xFF1C2632),
    onSurface = Color(0xFFF5F7FA),
    surfaceVariant = Color(0xFF24303F),
    onSurfaceVariant = Color(0xFF9EB0C4),
    outline = Color(0xFF2C3A4C),
    error = DangerRed
)

private val LightPalette = lightColorScheme(
    primary = Crimson,
    onPrimary = Color.White,
    secondary = VibrantOrange,
    onSecondary = Color.White,
    background = Color(0xFFF2F4F7),
    onBackground = Color(0xFF10171F),
    surface = Color.White,
    onSurface = Color(0xFF10171F),
    surfaceVariant = Color(0xFFE6EAF0),
    onSurfaceVariant = Color(0xFF5A6B7F),
    outline = Color(0xFFD2DAE3),
    error = DangerRed
)

@Composable
fun ElkafiTheme(darkTheme: Boolean = true, content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkPalette else LightPalette,
        content = content
    )
}
