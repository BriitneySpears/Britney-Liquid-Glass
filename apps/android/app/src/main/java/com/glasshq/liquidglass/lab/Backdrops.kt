package com.glasshq.liquidglass.lab

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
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
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.glasshq.liquidglass.R
import kotlin.math.PI
import kotlin.math.cos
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

@Composable
fun LabBackdrop(kind: BackdropKind, dark: Boolean) {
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
        BackdropKind.Moving -> MovingBackdrop()
        BackdropKind.Text -> TextBackdrop(dark)
        BackdropKind.Stripes -> StripesBackdrop()
        BackdropKind.Grid -> GridBackdrop(dark)
    }
}

@Composable
private fun MovingBackdrop() {
    val transition = rememberInfiniteTransition(label = "movingBackdrop")
    val phase by transition.animateFloat(
        initialValue = 0f,
        targetValue = (2.0 * PI).toFloat(),
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 7000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "phase"
    )

    Canvas(modifier = Modifier.fillMaxSize()) {
        drawRect(
            brush = Brush.verticalGradient(
                listOf(Color(0xFF0E1D34), Color(0xFF1A3A5F), Color(0xFF0B1324))
            )
        )
        val cx = size.width / 2f
        val cy = size.height / 2f
        val rx = size.width * 0.34f
        val ry = size.height * 0.28f

        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(Color(0xFFFF3B6B), Color(0x00FF3B6B)),
                center = Offset(cx + cos(phase) * rx, cy + sin(phase * 1.3f) * ry),
                radius = size.minDimension * 0.45f
            ),
            radius = size.minDimension * 0.45f,
            center = Offset(cx + cos(phase) * rx, cy + sin(phase * 1.3f) * ry)
        )

        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(Color(0xFF00D4FF), Color(0x0000D4FF)),
                center = Offset(cx - sin(phase) * rx, cy + cos(phase) * ry),
                radius = size.minDimension * 0.42f
            ),
            radius = size.minDimension * 0.42f,
            center = Offset(cx - sin(phase) * rx, cy + cos(phase) * ry)
        )

        val barX = cx + sin(phase * 2f) * (size.width * 0.28f) - 65.dp.toPx()
        val barY = cy + cos(phase) * (size.height * 0.14f) - 90.dp.toPx()
        drawRoundRect(
            color = Color(0xFFFFD426),
            topLeft = Offset(barX, barY),
            size = Size(130.dp.toPx(), 180.dp.toPx()),
            cornerRadius = CornerRadius(26.dp.toPx(), 26.dp.toPx())
        )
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
