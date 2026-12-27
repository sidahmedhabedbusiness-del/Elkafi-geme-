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
    background = Color(0xFF070709),
    onBackground = Color(0xFFFAFAFA),
    surface = Color(0xFF121216),
    onSurface = Color(0xFFFAFAFA),
    surfaceVariant = Color(0xFF1B1B22),
    onSurfaceVariant = Color(0xFFA1A1AA),
    outline = Color(0xFF2D2D38),
    error = DangerRed
)

private val LightPalette = lightColorScheme(
    primary = Crimson,
    onPrimary = Color.White,
    secondary = VibrantOrange,
    onSecondary = Color.White,
    background = Color(0xFFF4F4F6),
    onBackground = Color(0xFF09090B),
    surface = Color.White,
    onSurface = Color(0xFF09090B),
    surfaceVariant = Color(0xFFECECEF),
    onSurfaceVariant = Color(0xFF52525B),
    outline = Color(0xFFD4D4D8),
    error = DangerRed
)

@Composable
fun ElkafiTheme(darkTheme: Boolean = true, content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkPalette else LightPalette,
        content = content
    )
}
