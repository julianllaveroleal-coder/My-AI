package com.mya.i

import android.content.Context
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.Send
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

private val Bg = Color(0xFF101512)
private val Panel = Color(0xFF19221D)
private val Lime = Color(0xFFB7F36B)
private val Muted = Color(0xFF9AA79D)
private data class ChatMessage(val role: String, val content: String)
private data class Chat(val id: Long, val title: String, val messages: List<ChatMessage>)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { MyAIApp(this) }
    }
}

@Composable
private fun MyAIApp(context: Context) {
    val prefs = remember { context.getSharedPreferences("my_ai", Context.MODE_PRIVATE) }
    var endpoint by remember { mutableStateOf(prefs.getString("endpoint", "") ?: "") }
    var showSettings by remember { mutableStateOf(false) }
    var chats by remember { mutableStateOf(loadChats(prefs)) }
    var activeId by remember { mutableLongStateOf(chats.firstOrNull()?.id ?: 1L) }
    var input by remember { mutableStateOf("") }
    var loading by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf("") }
    val scope = rememberCoroutineScope()
    val active = chats.find { it.id == activeId }

    fun persist(updated: List<Chat>) {
        chats = updated
        prefs.edit().putString("chats", encodeChats(updated)).apply()
    }
    fun newChat() {
        val id = System.currentTimeMillis()
        persist(listOf(Chat(id, "Nueva conversación", emptyList())) + chats)
        activeId = id
        error = ""
    }

    MaterialTheme(colorScheme = darkColorScheme(background = Bg, surface = Panel, primary = Lime, onPrimary = Bg, onBackground = Color(0xFFF1F5F0), onSurface = Color(0xFFF1F5F0))) {
        Surface(Modifier.fillMaxSize(), color = Bg) {
            Column(Modifier.fillMaxSize().padding(horizontal = 16.dp)) {
                Row(Modifier.fillMaxWidth().padding(top = 18.dp, bottom = 14.dp), verticalAlignment = Alignment.CenterVertically) {
                    Box(Modifier.size(38.dp).background(Lime, RoundedCornerShape(13.dp)), contentAlignment = Alignment.Center) { Text("✦", color = Bg, fontSize = 23.sp, fontWeight = FontWeight.Bold) }
                    Spacer(Modifier.width(10.dp))
                    Column(Modifier.weight(1f)) {
                        Text("My AI", fontSize = 21.sp, fontWeight = FontWeight.Bold)
                        Text("TU ASISTENTE INTELIGENTE", color = Muted, fontSize = 9.sp, letterSpacing = 1.4.sp)
                    }
                    IconButton(onClick = { newChat() }) { Icon(Icons.Default.Add, "Nueva conversación", tint = Lime) }
                    IconButton(onClick = { showSettings = !showSettings }) { Icon(Icons.Default.Settings, "Configuración", tint = Muted) }
                }
                HorizontalDivider(color = Color(0xFF29332D))
                if (showSettings) {
                    Column(Modifier.fillMaxWidth().padding(top = 22.dp)) {
                        Text("Conexión de My AI", fontSize = 20.sp, fontWeight = FontWeight.Bold)
                        Text("Dirección del servicio de IA", color = Muted, fontSize = 13.sp)
                        Spacer(Modifier.height(8.dp))
                        OutlinedTextField(value = endpoint, onValueChange = { endpoint = it }, modifier = Modifier.fillMaxWidth(), placeholder = { Text("https://tu-servicio.workers.dev/api/chat") }, singleLine = true, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Uri))
                        Spacer(Modifier.height(10.dp))
                        Button(onClick = { prefs.edit().putString("endpoint", endpoint.trim()).apply(); showSettings = false }, colors = ButtonDefaults.buttonColors(containerColor = Lime, contentColor = Bg)) { Text("Guardar conexión") }
                        Text("La aplicación es nativa. Necesita una dirección de servidor de IA para generar respuestas.", color = Muted, fontSize = 12.sp, modifier = Modifier.padding(top = 14.dp))
                    }
                } else {
                    Row(Modifier.fillMaxWidth().padding(top = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                        Text("CONVERSACIÓN", color = Muted, fontSize = 10.sp, letterSpacing = 1.3.sp, modifier = Modifier.weight(1f))
                        IconButton(onClick = { persist(chats.filterNot { it.id == activeId }); activeId = chats.firstOrNull { it.id != activeId }?.id ?: 1L }) { Icon(Icons.Default.DeleteOutline, "Eliminar conversación", tint = Muted) }
                    }
                    val messages = active?.messages ?: emptyList()
                    if (messages.isEmpty()) {
                        Column(Modifier.weight(1f).fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
                            Box(Modifier.size(76.dp).background(Panel, CircleShape), contentAlignment = Alignment.Center) { Text("✦", color = Lime, fontSize = 42.sp) }
                            Spacer(Modifier.height(22.dp))
                            Text("¿En qué puedo ayudarte?", fontSize = 25.sp, fontWeight = FontWeight.Bold)
                            Text("Pregunta, aprende, crea y descubre nuevas ideas.", color = Muted, fontSize = 13.sp, modifier = Modifier.padding(top = 8.dp))
                            Spacer(Modifier.height(20.dp))
                            Text("Empieza escribiendo un mensaje abajo.", color = Muted, fontSize = 12.sp)
                        }
                    } else {
                        LazyColumn(Modifier.weight(1f).fillMaxWidth().padding(top = 12.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                            items(messages) { m ->
                                Column(Modifier.fillMaxWidth(), horizontalAlignment = if (m.role == "user") Alignment.End else Alignment.Start) {
                                    Text(if (m.role == "user") "TÚ" else "MY AI", color = Lime, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                                    Spacer(Modifier.height(4.dp))
                                    Surface(color = if (m.role == "user") Color(0xFF26352A) else Panel, shape = RoundedCornerShape(16.dp)) {
                                        Text(m.content, modifier = Modifier.padding(13.dp), fontSize = 15.sp, lineHeight = 22.sp)
                                    }
                                }
                            }
                            if (loading) item { Text("My AI está pensando…", color = Lime, fontSize = 13.sp) }
                        }
                    }
                    if (error.isNotBlank()) Text(error, color = Color(0xFFFF8C80), fontSize = 12.sp, modifier = Modifier.padding(vertical = 6.dp))
                    Row(Modifier.fillMaxWidth().padding(top = 10.dp, bottom = 8.dp).background(Panel, RoundedCornerShape(22.dp)).padding(start = 16.dp, end = 8.dp, top = 7.dp, bottom = 7.dp), verticalAlignment = Alignment.CenterVertically) {
                        BasicTextField(value = input, onValueChange = { input = it }, modifier = Modifier.weight(1f).padding(vertical = 10.dp), textStyle = androidx.compose.ui.text.TextStyle(color = Color.White, fontSize = 15.sp), decorationBox = { inner -> if (input.isEmpty()) Text("Escribe tu mensaje…", color = Muted, fontSize = 14.sp); inner() })
                        IconButton(enabled = input.isNotBlank() && !loading, onClick = {
                            val question = input.trim()
                            if (endpoint.isBlank()) error = "Configura primero la dirección del servicio en ⚙️ Configuración."
                            else {
                                input = ""; error = ""
                                val id = active?.id ?: System.currentTimeMillis()
                                val old = active?.messages ?: emptyList()
                                val history = old + ChatMessage("user", question)
                                val title = if (old.isEmpty()) question.take(35) else (active?.title ?: "Conversación")
                                persist(listOf(Chat(id, title, history)) + chats.filterNot { it.id == id })
                                activeId = id
                                loading = true
                                scope.launch {
                                    try {
                                        val answer = withContext(Dispatchers.IO) { askAI(endpoint.trim(), history) }
                                        persist(chats.map { if (it.id == id) it.copy(messages = it.messages + ChatMessage("assistant", answer)) else it })
                                    } catch (e: Exception) { error = e.message ?: "No se pudo conectar con My AI." }
                                    finally { loading = false }
                                }
                            }
                        }) { Icon(Icons.Default.Send, "Enviar", tint = Lime) }
                    }
                    Text("My AI puede cometer errores. Comprueba la información importante.", color = Muted, fontSize = 10.sp, modifier = Modifier.align(Alignment.CenterHorizontally).padding(bottom = 10.dp))
                }
            }
        }
    }
}

private fun askAI(endpoint: String, messages: List<ChatMessage>): String {
    val connection = URL(endpoint).openConnection() as HttpURLConnection
    try {
        connection.requestMethod = "POST"
        connection.connectTimeout = 20000
        connection.readTimeout = 90000
        connection.doOutput = true
        connection.setRequestProperty("Content-Type", "application/json")
        val body = JSONObject().put("messages", JSONArray().apply {
            messages.takeLast(30).forEach { put(JSONObject().put("role", it.role).put("content", it.content)) }
        }).toString()
        connection.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
        val code = connection.responseCode
        val stream = if (code in 200..299) connection.inputStream else connection.errorStream
        val json = JSONObject(stream.bufferedReader().use { it.readText() })
        if (code !in 200..299) throw IllegalStateException(json.optString("error", "Error del servidor ($code)."))
        val choices = json.optJSONArray("choices")
        val answer = choices?.optJSONObject(0)?.optJSONObject("message")?.optString("content")
            ?: json.optString("response").takeIf { it.isNotBlank() }
        return answer?.takeIf { it.isNotBlank() } ?: throw IllegalStateException("La IA no ha devuelto ninguna respuesta.")
    } finally { connection.disconnect() }
}

private fun encodeChats(chats: List<Chat>): String = JSONArray().apply {
    chats.forEach { c -> put(JSONObject().put("id", c.id).put("title", c.title).put("messages", JSONArray().apply {
        c.messages.forEach { put(JSONObject().put("role", it.role).put("content", it.content)) }
    })) }
}.toString()

private fun loadChats(prefs: android.content.SharedPreferences): List<Chat> = try {
    val array = JSONArray(prefs.getString("chats", "[]"))
    (0 until array.length()).map { i ->
        val c = array.getJSONObject(i)
        val a = c.optJSONArray("messages") ?: JSONArray()
        Chat(c.optLong("id"), c.optString("title"), (0 until a.length()).map { j ->
            val m = a.getJSONObject(j); ChatMessage(m.optString("role"), m.optString("content"))
        })
    }
} catch (_: Exception) { emptyList() }
