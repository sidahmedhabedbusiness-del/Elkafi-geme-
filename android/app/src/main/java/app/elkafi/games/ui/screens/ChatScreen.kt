package app.elkafi.games.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.Send
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.elkafi.games.data.ApiClient
import app.elkafi.games.model.ChatMessageItem
import app.elkafi.games.ui.components.EmptyState
import app.elkafi.games.ui.theme.Gold
import kotlinx.coroutines.launch

private val ChatRooms = listOf("general" to "عام", "tournaments" to "البطولات", "devs" to "المطورين")

@Composable
fun ChatScreen(
    api: ApiClient,
    onToast: (String) -> Unit
) {
    val scope = rememberCoroutineScope()
    var room by remember { mutableStateOf("general") }
    var messages by remember { mutableStateOf<List<ChatMessageItem>>(emptyList()) }
    var input by remember { mutableStateOf("") }
    var loading by remember { mutableStateOf(false) }

    fun load() {
        loading = true
        scope.launch {
            runCatching { api.getChatMessages(room) }
                .onSuccess { messages = it }
                .onFailure { onToast(it.message ?: "تعذر تحميل الدردشة") }
            loading = false
        }
    }

    LaunchedEffect(room) { load() }

    Column(modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp)) {
        Row(
            modifier = Modifier.fillMaxWidth().padding(vertical = 12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("الدردشة", fontSize = 20.sp, fontWeight = FontWeight.Black)
            IconButton(onClick = { load() }) { Icon(Icons.Rounded.Refresh, contentDescription = "تحديث") }
        }

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.padding(bottom = 10.dp)) {
            ChatRooms.forEach { (key, label) ->
                FilterChip(
                    selected = room == key,
                    onClick = { room = key },
                    label = { Text(label, fontWeight = if (room == key) FontWeight.Bold else FontWeight.Normal) },
                    colors = FilterChipDefaults.filterChipColors(selectedContainerColor = Gold, selectedLabelColor = Color(0xFF0A0D14))
                )
            }
        }

        Box(modifier = Modifier.weight(1f).fillMaxWidth()) {
            if (loading && messages.isEmpty()) {
                CircularProgressIndicator(color = Gold, modifier = Modifier.align(Alignment.Center))
            } else if (messages.isEmpty()) {
                EmptyState("💬", "لا توجد رسائل بعد", "ابدأ المحادثة مع لاعبي المنصة!")
            } else {
                LazyColumn(
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                    contentPadding = PaddingValues(bottom = 12.dp),
                    modifier = Modifier.fillMaxSize()
                ) {
                    items(messages, key = { it.id }) { m ->
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(14.dp))
                                .background(MaterialTheme.colorScheme.surface)
                                .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(14.dp))
                                .padding(12.dp)
                        ) {
                            Text(
                                m.displayName + if (m.role == "admin") " ★" else "",
                                color = Gold,
                                fontWeight = FontWeight.ExtraBold,
                                fontSize = 12.5.sp
                            )
                            Spacer(Modifier.height(3.dp))
                            Text(m.message, fontSize = 13.5.sp, lineHeight = 20.sp)
                        }
                    }
                }
            }
        }

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            OutlinedTextField(
                value = input,
                onValueChange = { input = it.take(300) },
                placeholder = { Text("اكتب رسالة...") },
                singleLine = true,
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.weight(1f)
            )
            FilledIconButton(
                onClick = {
                    val txt = input.trim()
                    if (txt.isEmpty()) return@FilledIconButton
                    scope.launch {
                        runCatching { api.sendChatMessage(room, txt) }
                            .onSuccess { input = ""; load() }
                            .onFailure { onToast(it.message ?: "سجّل الدخول للمشاركة") }
                    }
                },
                colors = IconButtonDefaults.filledIconButtonColors(containerColor = Gold, contentColor = Color(0xFF0A0D14)),
                modifier = Modifier.size(48.dp)
            ) {
                Icon(Icons.AutoMirrored.Rounded.Send, contentDescription = "إرسال")
            }
        }
    }
}
