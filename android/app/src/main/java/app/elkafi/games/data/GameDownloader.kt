package app.elkafi.games.data

import app.elkafi.games.model.DownloadProgress
import app.elkafi.games.model.DownloadedGame
import app.elkafi.games.model.GameItem
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.Request
import java.io.File
import java.io.FileOutputStream

class GameDownloader(
    private val api: ApiClient,
    private val store: LocalStore
) {
    suspend fun downloadGame(
        game: GameItem,
        onProgress: (DownloadProgress) -> Unit
    ): DownloadedGame = withContext(Dispatchers.IO) {
        val manifest = api.getBundleManifest(game.id)
        if (manifest.files.isEmpty()) {
            throw ApiException("لم يتم العثور على ملفات لهذه اللعبة بعد")
        }
        val targetDir = store.getGameDir(manifest.gameId, manifest.versionId)
        val tempDir = File(targetDir.parentFile, "${manifest.versionId}.tmp")
        if (tempDir.exists()) tempDir.deleteRecursively()
        tempDir.mkdirs()

        var downloadedBytes = 0L
        val totalBytes = manifest.totalBytes.coerceAtLeast(1L)

        try {
            manifest.files.forEachIndexed { index, fileItem ->
                val cleanRel = fileItem.path.replace("\\", "/").trimStart('/')
                if (cleanRel.contains("..")) return@forEachIndexed
                val dest = File(tempDir, cleanRel)
                dest.parentFile?.mkdirs()
                val req = Request.Builder()
                    .url(fileItem.url)
                    .header("Accept-Encoding", "identity")
                    .build()
                api.http.newCall(req).execute().use { resp ->
                    if (!resp.isSuccessful) {
                        throw ApiException("فشل تنزيل ${fileItem.path} (${resp.code})")
                    }
                    val body = resp.body ?: throw ApiException("ملف فارغ: ${fileItem.path}")
                    body.byteStream().use { input ->
                        FileOutputStream(dest).use { out ->
                            val buf = ByteArray(16 * 1024)
                            var n: Int
                            while (input.read(buf).also { n = it } != -1) {
                                out.write(buf, 0, n)
                                downloadedBytes += n
                            }
                        }
                    }
                }
                onProgress(
                    DownloadProgress(
                        gameId = game.id,
                        downloadedBytes = downloadedBytes,
                        totalBytes = totalBytes,
                        filesDone = index + 1,
                        filesTotal = manifest.files.size
                    )
                )
            }

            if (targetDir.exists()) targetDir.deleteRecursively()
            targetDir.parentFile?.mkdirs()
            if (!tempDir.renameTo(targetDir)) {
                tempDir.copyRecursively(targetDir, overwrite = true)
                tempDir.deleteRecursively()
            }

            // Clean older versions of the same game to save phone storage
            targetDir.parentFile?.listFiles()?.forEach { sibling ->
                if (sibling.name != manifest.versionId && sibling.isDirectory) {
                    sibling.deleteRecursively()
                }
            }

            val saved = DownloadedGame(
                gameId = manifest.gameId,
                slug = manifest.slug,
                titleAr = manifest.titleAr.ifBlank { game.titleAr },
                category = game.category,
                orientation = manifest.orientation.ifBlank { game.orientation },
                thumbnailUrl = game.thumbnailUrl,
                versionId = manifest.versionId,
                versionTag = manifest.versionTag,
                entryFile = manifest.entryFile,
                totalBytes = downloadedBytes,
                downloadedAt = System.currentTimeMillis()
            )
            store.saveDownloadedGame(saved)
            saved
        } catch (e: Exception) {
            tempDir.deleteRecursively()
            throw e
        }
    }

    fun getTotalStorageBytes(): Long =
        store.getDownloadedGames().sumOf { it.totalBytes }
}
