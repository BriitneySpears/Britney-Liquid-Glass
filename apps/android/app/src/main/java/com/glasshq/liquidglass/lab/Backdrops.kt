package com.glasshq.liquidglass.lab

import android.graphics.Bitmap
import android.graphics.Canvas as AndroidCanvas
import android.graphics.Color as AndroidColor
import android.graphics.LinearGradient
import android.graphics.Paint as AndroidPaint
import android.graphics.RadialGradient
import android.graphics.RectF
import android.graphics.Shader
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.glasshq.liquidglass.R
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.withContext
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.min
import kotlin.math.sin

enum class BackdropKind(val label: String) {
    Day("Day"),
    Night("Night"),
    Moving("Moving"),
    Text("Text"),
    Stripes("Stripes"),
    Grid("Grid")
}

private const val STORY =
    "The light comes over the ridge a little later every morning, and by noon the whole valley is warm. Then the shade crosses the river, and one after the other the windows turn gold. "

/**
 * Generates a triple-buffered animated `ARGB_8888` bitmap for the Moving backdrop at ~24fps.
 * Using 3 rotating buffers ensures RenderThread never collides with CPU writes on 120Hz screens.
 */
@Composable
fun rememberMovingBackdropState(active: Boolean): Pair<Bitmap?, Long> {
    var bitmap by remember { mutableStateOf<Bitmap?>(null) }
    var revision by remember { mutableLongStateOf(0L) }

    LaunchedEffect(active) {
        if (!active) {
            bitmap = null
            return@LaunchedEffect
        }
        val w = 270
        val h = 540
        val buffers = Array(3) { Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888) }
        var slot = 0
        var phase = 0f
        val bgPaint = AndroidPaint(AndroidPaint.ANTI_ALIAS_FLAG).apply {
            shader = LinearGradient(
                0f,
                0f,
                0f,
                h.toFloat(),
                intArrayOf(
                    AndroidColor.rgb(14, 29, 52),
                    AndroidColor.rgb(26, 58, 95),
                    AndroidColor.rgb(11, 19, 36)
                ),
                floatArrayOf(0f, 0.5f, 1f),
                Shader.TileMode.CLAMP
            )
        }
        val blobPaint = AndroidPaint(AndroidPaint.ANTI_ALIAS_FLAG)
        val barPaint = AndroidPaint(AndroidPaint.ANTI_ALIAS_FLAG).apply {
            color = AndroidColor.rgb(255, 212, 38)
        }
        val barRect = RectF()
        val twoPi = (2.0 * PI).toFloat()

        while (isActive) {
            val target = buffers[slot]
            slot = (slot + 1) % buffers.size
            val p = phase
            withContext(Dispatchers.Default) {
                drawMovingFrame(target, p, bgPaint, blobPaint, barPaint, barRect)
            }
            bitmap = target
            revision++
            phase = (phase + twoPi / (7f * 24f)) % twoPi
            delay(42L)
        }
    }

    return bitmap to revision
}

private fun drawMovingFrame(
    target: Bitmap,
    phase: Float,
    bgPaint: AndroidPaint,
    blobPaint: AndroidPaint,
    barPaint: AndroidPaint,
    barRect: RectF
) {
    val w = target.width.toFloat()
    val h = target.height.toFloat()
    val canvas = AndroidCanvas(target)
    canvas.drawRect(0f, 0f, w, h, bgPaint)

    val cx = w / 2f
    val cy = h / 2f
    val rx = w * 0.34f
    val ry = h * 0.28f
    val minDim = min(w, h)

    val pinkX = cx + cos(phase) * rx
    val pinkY = cy + sin(phase * 1.3f) * ry
    val pinkR = minDim * 0.45f
    blobPaint.shader = RadialGradient(
        pinkX,
        pinkY,
        pinkR,
        AndroidColor.argb(255, 255, 59, 107),
        AndroidColor.argb(0, 255, 59, 107),
        Shader.TileMode.CLAMP
    )
    canvas.drawCircle(pinkX, pinkY, pinkR, blobPaint)

    val cyanX = cx - sin(phase) * rx
    val cyanY = cy + cos(phase) * ry
    val cyanR = minDim * 0.42f
    blobPaint.shader = RadialGradient(
        cyanX,
        cyanY,
        cyanR,
        AndroidColor.argb(255, 0, 212, 255),
        AndroidColor.argb(0, 0, 212, 255),
        Shader.TileMode.CLAMP
    )
    canvas.drawCircle(cyanX, cyanY, cyanR, blobPaint)

    val barW = w * 0.34f
    val barH = h * 0.24f
    val barX = cx + sin(phase * 2f) * (w * 0.28f) - barW / 2f
    val barY = cy + cos(phase) * (h * 0.14f) - barH / 2f
    barRect.set(barX, barY, barX + barW, barY + barH)
    canvas.drawRoundRect(barRect, 20f, 20f, barPaint)
}

@Composable
fun LabBackdrop(kind: BackdropKind, dark: Boolean, movingBitmap: Bitmap? = null) {
    when (kind) {
        BackdropKind.Day -> Image(
            painter = painterResource(R.drawable.backdrop_day),
            contentDescription = "Day backdrop",
            contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxSize()
        )
        BackdropKind.Night -> Image(
            painter = painterResource(R.drawable.backdrop_night),
            contentDescription = "Night backdrop",
            contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxSize()
        )
        BackdropKind.Moving -> {
            if (movingBitmap != null) {
                Image(
                    bitmap = remember(movingBitmap) { movingBitmap.asImageBitmap() },
                    contentDescription = "Moving backdrop",
                    contentScale = ContentScale.FillBounds,
                    modifier = Modifier.fillMaxSize()
                )
            } else {
                androidx.compose.foundation.layout.Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(
                            Brush.verticalGradient(
                                listOf(Color(0xFF0E1D34), Color(0xFF1A3A5F), Color(0xFF0B1324))
                            )
                        )
                )
            }
        }
        BackdropKind.Text -> TextBackdrop(dark)
        BackdropKind.Stripes -> StripesBackdrop()
        BackdropKind.Grid -> GridBackdrop(dark)
    }
}

@Composable
private fun TextBackdrop(dark: Boolean) {
    val bg = if (dark) Color(0xFF0F1116) else Color(0xFFF6F7FB)
    val fg = if (dark) Color(0xFFE7EAF0) else Color(0xFF181B22)
    val muted = fg.copy(alpha = 0.72f)
    val link = Color(0xFF0088FF)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(bg)
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 24.dp, vertical = 96.dp),
        verticalArrangement = Arrangement.spacedBy(20.dp)
    ) {
        for (index in 1..12) {
            Column(modifier = Modifier.fillMaxWidth()) {
                Text(
                    text = "Morning $index",
                    fontSize = 22.sp,
                    fontWeight = FontWeight.Bold,
                    color = fg
                )
                Spacer(Modifier.height(6.dp))
                Text(
                    text = STORY + STORY,
                    fontSize = 15.sp,
                    lineHeight = 22.sp,
                    color = muted
                )
                Text(
                    text = "Read on",
                    fontSize = 15.sp,
                    fontWeight = FontWeight.Medium,
                    color = link
                )
            }
        }
    }
}

@Composable
private fun StripesBackdrop() {
    val palette = listOf(
        Color(0xFFFF3B30),
        Color(0xFFFF9500),
        Color(0xFFFFCC00),
        Color(0xFF34C759),
        Color(0xFF00C7BE),
        Color(0xFF007AFF),
        Color(0xFF5856D6),
        Color(0xFFFF2D55)
    )
    Canvas(modifier = Modifier.fillMaxSize()) {
        val stripeW = 48.dp.toPx()
        val diag = size.width + size.height
        rotate(degrees = -22f) {
            var x = -diag
            var idx = 0
            while (x < diag * 1.5f) {
                drawRect(
                    color = palette[idx % palette.size],
                    topLeft = Offset(x, -diag),
                    size = Size(stripeW, diag * 3f)
                )
                x += stripeW
                idx++
            }
        }
    }
}

@Composable
private fun GridBackdrop(dark: Boolean) {
    Canvas(modifier = Modifier.fillMaxSize()) {
        drawRect(
            brush = Brush.linearGradient(
                if (dark) listOf(Color(0xFF10131A), Color(0xFF1E293B))
                else listOf(Color(0xFFFDFCFB), Color(0xFFE2E8F0))
            )
        )
        val step = 28.dp.toPx()
        val lineColor = if (dark) Color(0x33FFFFFF) else Color(0x280F172A)
        val accentLine = if (dark) Color(0x440099FF) else Color(0x38007AFF)

        var x = 0f
        var xi = 0
        while (x < size.width) {
            drawLine(
                color = if (xi % 4 == 0) accentLine else lineColor,
                start = Offset(x, 0f),
                end = Offset(x, size.height),
                strokeWidth = if (xi % 4 == 0) 1.5.dp.toPx() else 1.dp.toPx()
            )
            x += step
            xi++
        }
        var y = 0f
        var yi = 0
        while (y < size.height) {
            drawLine(
                color = if (yi % 4 == 0) accentLine else lineColor,
                start = Offset(0f, y),
                end = Offset(size.width, y),
                strokeWidth = if (yi % 4 == 0) 1.5.dp.toPx() else 1.dp.toPx()
            )
            y += step
            yi++
        }
    }
}
