package com.glasshq.liquidglass.controls

import android.graphics.Color as AndroidColor
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.SizeTransform
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.ChevronLeft
import androidx.compose.material.icons.rounded.ChevronRight
import androidx.compose.material3.Icon
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.input.pointer.positionChanged
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.glasshq.liquidglass.engine.GlassButton
import com.glasshq.liquidglass.engine.GlassMotionMath
import com.glasshq.liquidglass.engine.GlassRadius
import com.glasshq.liquidglass.engine.GlassSpring
import com.glasshq.liquidglass.engine.GlassSurface
import com.glasshq.liquidglass.engine.LocalGlassTheme
import com.glasshq.liquidglass.engine.Timing
import kotlinx.coroutines.isActive
import java.time.LocalDate
import java.time.YearMonth
import java.time.format.TextStyle as JavaTextStyle
import java.util.Locale
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.pow
import kotlin.math.roundToInt
import kotlin.math.sin

// ---- Wheel & Time Picker ----

private const val WHEEL_ROW_DP = 36f
private const val WHEEL_RADIUS_DP = 82f
private const val WHEEL_STEP_RAD = 0.42f
private const val WHEEL_HALF_SLOTS = 4

private fun wrapIndex(index: Int, count: Int): Int {
    if (count <= 0) return 0
    return ((index % count) + count) % count
}

private fun pad2(value: Int): String = value.toString().padStart(2, '0')

/**
 * Single iOS-style 3D cylindrical drum wheel with momentum flick, rubber-band bounds,
 * and spring snap driven by [GlassSpring].
 */
@Composable
fun GlassWheelPicker(
    items: List<String>,
    selectedIndex: Int,
    onSelect: (Int) -> Unit,
    modifier: Modifier = Modifier,
    loop: Boolean = false
) {
    if (items.isEmpty()) return
    val textColor = LocalContentColor.current
    val latestOnSelect by rememberUpdatedState(onSelect)
    val count = items.size
    val safeSelected = selectedIndex.coerceIn(0, count - 1)

    val posSpring = remember { GlassSpring(safeSelected.toFloat(), Timing(0.34f, 0.92f)) }
    var held by remember { mutableStateOf(false) }
    var animating by remember { mutableStateOf(false) }
    var tick by remember { mutableLongStateOf(0L) }
    var lastEmitted by remember { mutableIntStateOf(safeSelected) }

    fun nearestVirtual(targetMod: Int): Float {
        if (!loop) return targetMod.coerceIn(0, count - 1).toFloat()
        val base = posSpring.value.roundToInt()
        val curMod = wrapIndex(base, count)
        var diff = targetMod - curMod
        if (diff > count / 2f) diff -= count
        if (diff < -count / 2f) diff += count
        return (base + diff).toFloat()
    }

    fun emitNearest(pos: Float) {
        val rounded = pos.roundToInt()
        val idx = if (loop) wrapIndex(rounded, count) else rounded.coerceIn(0, count - 1)
        if (idx != lastEmitted) {
            lastEmitted = idx
            latestOnSelect(idx)
        }
    }

    fun snapTo(rawTarget: Float) {
        val snapped = rawTarget.roundToInt()
        val target = if (loop) snapped else snapped.coerceIn(0, count - 1)
        posSpring.to(target.toFloat(), Timing(0.34f, 0.92f))
        val idx = if (loop) wrapIndex(target, count) else target
        if (idx != lastEmitted) {
            lastEmitted = idx
            latestOnSelect(idx)
        }
        animating = true
    }

    LaunchedEffect(safeSelected, count, loop) {
        if (held) return@LaunchedEffect
        val target = nearestVirtual(safeSelected)
        if (abs(target - posSpring.target) > 1e-3f) {
            lastEmitted = safeSelected
            posSpring.to(target, Timing(0.34f, 0.92f))
            animating = true
        }
    }

    LaunchedEffect(animating) {
        if (!animating) return@LaunchedEffect
        var lastNanos = 0L
        while (isActive) {
            withFrameNanos { nanos ->
                val dt = if (lastNanos == 0L) 1f / 60f else ((nanos - lastNanos) / 1e9f).coerceIn(0.001f, 0.05f)
                lastNanos = nanos
                val moving = posSpring.step(dt, 1e-3f)
                if (!held) emitNearest(posSpring.value)
                tick++
                if (!moving && !held) {
                    emitNearest(posSpring.value)
                    animating = false
                }
            }
        }
    }

    Box(
        modifier = modifier
            .width(68.dp)
            .height(196.dp)
            .clipToBounds()
            .pointerInput(count, loop) {
                awaitEachGesture {
                    val down = awaitFirstDown(requireUnconsumed = false)
                    held = true
                    val startY = down.position.y
                    val startPos = posSpring.value
                    var lastY = startY
                    var lastTimeNs = System.nanoTime()
                    var velocityPxPerSec = 0f
                    var moved = false
                    var cancelled = false

                    while (true) {
                        val event = awaitPointerEvent()
                        val change = event.changes.firstOrNull { it.id == down.id }
                        if (change == null) {
                            cancelled = true
                            break
                        }
                        if (!change.pressed) break
                        if (change.positionChanged()) {
                            val y = change.position.y
                            if (abs(y - startY) > 4f * density) moved = true
                            val nowNs = System.nanoTime()
                            val dtSec = max((nowNs - lastTimeNs) / 1e9f, 0.004f)
                            val instantV = (y - lastY) / dtSec
                            velocityPxPerSec = velocityPxPerSec * 0.45f + instantV * 0.55f
                            lastY = y
                            lastTimeNs = nowNs

                            val raw = startPos - (y - startY) / (WHEEL_ROW_DP * density)
                            val limited = if (loop) {
                                raw
                            } else {
                                val clamped = raw.coerceIn(0f, (count - 1).toFloat())
                                val overDp = (raw - clamped) * WHEEL_ROW_DP
                                clamped + GlassMotionMath.band(overDp, 1f) / WHEEL_ROW_DP
                            }
                            posSpring.jump(limited)
                            emitNearest(limited)
                            tick++
                            change.consume()
                        }
                    }

                    held = false
                    if (!moved && !cancelled) {
                        val centerY = size.height / 2f
                        val tapOffset = ((down.position.y - centerY) / (WHEEL_ROW_DP * density)).roundToInt()
                        snapTo(posSpring.value.roundToInt() + tapOffset.toFloat())
                    } else {
                        val velocityDpPerSec = velocityPxPerSec / density
                        val coast = if (cancelled) 0f else (-velocityDpPerSec * 0.14f) / WHEEL_ROW_DP
                        snapTo(posSpring.value + coast)
                    }
                }
            },
        contentAlignment = Alignment.Center
    ) {
        @Suppress("UNUSED_EXPRESSION")
        tick
        val pos = posSpring.value
        val center = pos.roundToInt()

        for (slotOffset in -WHEEL_HALF_SLOTS..WHEEL_HALF_SLOTS) {
            val virtualIndex = center + slotOffset
            if (!loop && (virtualIndex < 0 || virtualIndex >= count)) continue

            val delta = virtualIndex - pos
            val theta = (delta * WHEEL_STEP_RAD).coerceIn(-1.45f, 1.45f)
            val yDp = sin(theta) * WHEEL_RADIUS_DP
            val cosT = cos(theta)
            val scale = 0.86f + 0.14f * cosT
            val fade = (1f - max(0f, (abs(delta) - 2.1f) / 1.6f)).coerceIn(0f, 1f)
            val alpha = cosT.pow(1.55f) * fade
            if (alpha <= 0.01f) continue

            val selected = abs(delta) < 0.45f
            val realIndex = wrapIndex(virtualIndex, count)
            val rotDeg = (-theta * 180f / PI.toFloat())

            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(WHEEL_ROW_DP.dp)
                    .graphicsLayer {
                        translationY = yDp * density
                        rotationX = rotDeg
                        scaleX = scale
                        scaleY = scale
                        this.alpha = alpha
                        cameraDistance = 12f
                    },
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = items[realIndex],
                    fontSize = 22.sp,
                    fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Normal,
                    color = textColor
                )
            }
        }
    }
}

/**
 * Apple-style wheel drum time picker with center selection lens bar.
 */
@Composable
fun GlassTimePicker(
    hour: Int,
    minute: Int,
    onTimeChange: (Int, Int) -> Unit,
    modifier: Modifier = Modifier,
    minuteStep: Int = 1,
    surface: Boolean = true,
    tint: Color? = null
) {
    val theme = LocalGlassTheme.current
    val isDark = theme.isDark()
    val safeStep = max(1, minuteStep)
    val hours = remember { (0..23).map { pad2(it) } }
    val minutes = remember(safeStep) {
        buildList {
            var m = 0
            while (m < 60) {
                add(pad2(m))
                m += safeStep
            }
        }
    }
    val minuteIdx = (minute / safeStep).coerceIn(0, minutes.lastIndex)

    val content: @Composable () -> Unit = {
        val textColor = LocalContentColor.current
        Box(
            modifier = Modifier.padding(horizontal = 10.dp),
            contentAlignment = Alignment.Center
        ) {
            // Center Liquid Glass selection bar spanning the drum pair
            Box(
                modifier = Modifier
                    .width(168.dp)
                    .height(36.dp)
                    .clip(CircleShape)
                    .background(if (isDark) Color(0x28FFFFFF) else Color(0x22787880))
                    .border(
                        width = 0.6.dp,
                        color = if (isDark) Color(0x36FFFFFF) else Color(0x45FFFFFF),
                        shape = CircleShape
                    )
            )
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                GlassWheelPicker(
                    items = hours,
                    selectedIndex = hour.coerceIn(0, 23),
                    onSelect = { nextH -> onTimeChange(nextH, minute) },
                    loop = true
                )
                Text(
                    text = ":",
                    fontSize = 22.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = textColor.copy(alpha = 0.72f),
                    modifier = Modifier.padding(bottom = 2.dp)
                )
                GlassWheelPicker(
                    items = minutes,
                    selectedIndex = minuteIdx,
                    onSelect = { idx -> onTimeChange(hour, idx * safeStep) },
                    loop = true
                )
            }
        }
    }

    if (surface) {
        GlassSurface(
            modifier = modifier,
            radius = GlassRadius.Uniform(30f),
            tint = tint
        ) {
            Box(modifier = Modifier.padding(14.dp)) {
                content()
            }
        }
    } else {
        Box(modifier = modifier, contentAlignment = Alignment.Center) {
            content()
        }
    }
}

// ---- Date Picker ----

private val WEEKDAYS = listOf("Mo", "Tu", "We", "Th", "Fr", "Sa", "Su")

/**
 * Apple-style graphical calendar date picker inside Liquid Glass.
 */
@Composable
fun GlassDatePicker(
    selectedDate: LocalDate,
    onSelectDate: (LocalDate) -> Unit,
    modifier: Modifier = Modifier,
    surface: Boolean = true,
    tint: Color? = null
) {
    val theme = LocalGlassTheme.current
    val accent = tint ?: theme.defaultTint ?: Color(0xFF0088FF)
    val today = remember { LocalDate.now() }
    var viewMonth by remember { mutableStateOf(YearMonth.from(selectedDate)) }

    val content: @Composable () -> Unit = {
        val textColor = LocalContentColor.current
        val mutedColor = textColor.copy(alpha = 0.52f)
        val monthTitle = "${viewMonth.month.getDisplayName(JavaTextStyle.FULL, Locale.ENGLISH)} ${viewMonth.year}"
        val firstOffset = viewMonth.atDay(1).dayOfWeek.value - 1
        val daysCount = viewMonth.lengthOfMonth()
        val totalCells = firstOffset + daysCount
        val rows = (totalCells + 6) / 7

        Column(
            modifier = Modifier
                .widthIn(max = 312.dp)
                .fillMaxWidth()
                .animateContentSize(
                    animationSpec = spring(dampingRatio = 0.88f, stiffness = 360f)
                ),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = monthTitle,
                    fontSize = 16.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = textColor
                )
                Row(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    GlassButton(
                        onClick = {
                            val now = LocalDate.now()
                            viewMonth = YearMonth.from(now)
                            onSelectDate(now)
                        },
                        contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                        modifier = Modifier.height(28.dp)
                    ) {
                        Text("Today", fontSize = 12.sp, fontWeight = FontWeight.Medium)
                    }
                    GlassButton(
                        onClick = { viewMonth = viewMonth.minusMonths(1L) },
                        contentPadding = PaddingValues(0.dp),
                        modifier = Modifier.size(28.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.ChevronLeft,
                            contentDescription = "Previous month",
                            modifier = Modifier.size(16.dp)
                        )
                    }
                    GlassButton(
                        onClick = { viewMonth = viewMonth.plusMonths(1L) },
                        contentPadding = PaddingValues(0.dp),
                        modifier = Modifier.size(28.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.ChevronRight,
                            contentDescription = "Next month",
                            modifier = Modifier.size(16.dp)
                        )
                    }
                }
            }

            Row(modifier = Modifier.fillMaxWidth()) {
                WEEKDAYS.forEach { dayName ->
                    Text(
                        text = dayName,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = mutedColor,
                        textAlign = TextAlign.Center,
                        modifier = Modifier.weight(1f)
                    )
                }
            }

            for (row in 0 until rows) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(2.dp)
                ) {
                    for (col in 0 until 7) {
                        val cellIdx = row * 7 + col
                        val dayNum = cellIdx - firstOffset + 1
                        if (dayNum < 1 || dayNum > daysCount) {
                            Spacer(modifier = Modifier.weight(1f).height(34.dp))
                        } else {
                            val date = viewMonth.atDay(dayNum)
                            val isSelected = date == selectedDate
                            val isToday = date == today
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .height(34.dp)
                                    .clip(CircleShape)
                                    .background(if (isSelected) accent else Color.Transparent)
                                    .clickable { onSelectDate(date) },
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = dayNum.toString(),
                                    fontSize = 14.sp,
                                    fontWeight = if (isSelected || isToday) FontWeight.SemiBold else FontWeight.Medium,
                                    color = when {
                                        isSelected -> Color.White
                                        isToday -> accent
                                        else -> textColor
                                    }
                                )
                            }
                        }
                    }
                }
            }
        }
    }

    if (surface) {
        GlassSurface(
            modifier = modifier,
            radius = GlassRadius.Uniform(30f),
            tint = tint
        ) {
            Box(modifier = Modifier.padding(16.dp)) {
                content()
            }
        }
    } else {
        Box(modifier = modifier) {
            content()
        }
    }
}

// ---- Color Picker ----

private val APPLE_GRID_COLORS: List<Color> by lazy {
    val cols = 12
    val list = ArrayList<Color>(cols * 8)
    for (c in 0 until cols) {
        val v = 1f - c / (cols - 1f)
        list.add(Color(v, v, v, 1f))
    }
    val hues = floatArrayOf(195f, 212f, 240f, 272f, 310f, 345f, 4f, 24f, 42f, 56f, 86f, 145f)
    val lightness = floatArrayOf(0.24f, 0.34f, 0.44f, 0.52f, 0.62f, 0.74f, 0.85f)
    for (l in lightness) {
        for (h in hues) {
            list.add(Color.hsl(h, 0.88f, l))
        }
    }
    list
}

private val DEFAULT_SWATCHES = listOf(
    Color(0xFF0088FF),
    Color(0xFF5856D6),
    Color(0xFFAF52DE),
    Color(0xFFFF2D55),
    Color(0xFFFF3B30),
    Color(0xFFFF9500),
    Color(0xFFFFCC00),
    Color(0xFF34C759)
)

private fun colorToHex(color: Color): String {
    val r = (color.red * 255f).roundToInt().coerceIn(0, 255)
    val g = (color.green * 255f).roundToInt().coerceIn(0, 255)
    val b = (color.blue * 255f).roundToInt().coerceIn(0, 255)
    fun hex2(v: Int) = v.toString(16).padStart(2, '0').uppercase()
    return "#${hex2(r)}${hex2(g)}${hex2(b)}"
}

/**
 * Apple-style `UIColorPickerViewController` with Grid (12×8), Spectrum pad + hue slider,
 * RGB Sliders, and saved swatches inside Liquid Glass.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun GlassColorPicker(
    color: Color,
    onColorChange: (Color) -> Unit,
    modifier: Modifier = Modifier,
    surface: Boolean = true,
    tint: Color? = null
) {
    val theme = LocalGlassTheme.current
    val isDark = theme.isDark()
    var modeIdx by remember { mutableIntStateOf(0) }
    val modeOptions = remember { listOf("Grid", "Spectrum", "Sliders") }

    val initialHsv = remember {
        FloatArray(3).also { AndroidColor.colorToHSV(color.toArgb(), it) }
    }
    var hue by remember { mutableFloatStateOf(initialHsv[0]) }
    var sat by remember { mutableFloatStateOf(initialHsv[1]) }
    var brightness by remember { mutableFloatStateOf(initialHsv[2]) }
    var swatches by remember { mutableStateOf(DEFAULT_SWATCHES) }

    fun syncHsvFromColor(nextColor: Color) {
        val hsv = FloatArray(3)
        AndroidColor.colorToHSV(nextColor.toArgb(), hsv)
        if (hsv[1] > 0.01f) hue = hsv[0]
        sat = hsv[1]
        brightness = hsv[2]
    }

    val content: @Composable () -> Unit = {
        val textColor = LocalContentColor.current
        val hexText = colorToHex(color)
        val selectedArgb = color.toArgb()

        Column(
            modifier = Modifier.widthIn(max = 312.dp).fillMaxWidth(),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = "Colors",
                    fontSize = 16.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = textColor
                )
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(22.dp)
                            .clip(CircleShape)
                            .background(color)
                            .border(0.8.dp, Color.Black.copy(alpha = 0.16f), CircleShape)
                    )
                    Text(
                        text = hexText,
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Medium,
                        color = textColor.copy(alpha = 0.85f)
                    )
                }
            }

            GlassSegmented(
                options = modeOptions,
                selectedIndex = modeIdx,
                onSelect = { modeIdx = it },
                modifier = Modifier.fillMaxWidth()
            )

            AnimatedContent(
                targetState = modeIdx,
                transitionSpec = {
                    (fadeIn(animationSpec = tween(220)) togetherWith
                        fadeOut(animationSpec = tween(140)))
                        .using(
                            SizeTransform(clip = true) { _, _ ->
                                spring(dampingRatio = 0.88f, stiffness = 360f)
                            }
                        )
                },
                label = "colorPickerMode"
            ) { currentMode ->
                when (currentMode) {
                    0 -> {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(14.dp))
                        ) {
                            for (row in 0 until 8) {
                                Row(modifier = Modifier.fillMaxWidth()) {
                                    for (col in 0 until 12) {
                                        val cellColor = APPLE_GRID_COLORS[row * 12 + col]
                                        val selected = cellColor.toArgb() == selectedArgb
                                        Box(
                                            modifier = Modifier
                                                .weight(1f)
                                                .aspectRatio(1f)
                                                .background(cellColor)
                                                .then(
                                                    if (selected) {
                                                        Modifier.border(2.dp, Color.White, RoundedCornerShape(3.dp))
                                                    } else Modifier
                                                )
                                                .clickable {
                                                    syncHsvFromColor(cellColor)
                                                    onColorChange(cellColor)
                                                }
                                        )
                                    }
                                }
                            }
                        }
                    }
                    1 -> {
                        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(150.dp)
                                    .clip(RoundedCornerShape(16.dp))
                                    .pointerInput(hue) {
                                        detectTapGestures { offset ->
                                            val s = (offset.x / size.width).coerceIn(0f, 1f)
                                            val v = (1f - offset.y / size.height).coerceIn(0f, 1f)
                                            sat = s
                                            brightness = v
                                            onColorChange(Color.hsv(hue, s, v))
                                        }
                                    }
                                    .pointerInput(hue) {
                                        detectDragGestures { change, _ ->
                                            change.consume()
                                            val s = (change.position.x / size.width).coerceIn(0f, 1f)
                                            val v = (1f - change.position.y / size.height).coerceIn(0f, 1f)
                                            sat = s
                                            brightness = v
                                            onColorChange(Color.hsv(hue, s, v))
                                        }
                                    }
                            ) {
                                Canvas(modifier = Modifier.fillMaxSize()) {
                                    drawRect(Brush.horizontalGradient(listOf(Color.White, Color.hsv(hue, 1f, 1f))))
                                    drawRect(Brush.verticalGradient(listOf(Color.Transparent, Color.Black)))
                                    val cx = sat * size.width
                                    val cy = (1f - brightness) * size.height
                                    drawCircle(
                                        color = Color.White,
                                        radius = 9.dp.toPx(),
                                        center = Offset(cx, cy),
                                        style = Stroke(width = 2.5.dp.toPx())
                                    )
                                }
                            }
                            GlassSlider(
                                value = hue,
                                onValueChange = { nextHue ->
                                    hue = nextHue
                                    onColorChange(Color.hsv(nextHue, sat, brightness))
                                },
                                valueRange = 0f..360f,
                                step = 1f,
                                tint = Color.hsv(hue, 1f, 1f)
                            )
                        }
                    }
                    else -> {
                        val r = (color.red * 255f).roundToInt().coerceIn(0, 255)
                        val g = (color.green * 255f).roundToInt().coerceIn(0, 255)
                        val b = (color.blue * 255f).roundToInt().coerceIn(0, 255)
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            ColorChannelSlider(
                                label = "Red",
                                value = r,
                                tint = Color(0xFFFF3B30),
                                onChange = { nextR ->
                                    val c = Color(nextR / 255f, g / 255f, b / 255f, 1f)
                                    syncHsvFromColor(c)
                                    onColorChange(c)
                                },
                                textColor = textColor
                            )
                            ColorChannelSlider(
                                label = "Green",
                                value = g,
                                tint = Color(0xFF34C759),
                                onChange = { nextG ->
                                    val c = Color(r / 255f, nextG / 255f, b / 255f, 1f)
                                    syncHsvFromColor(c)
                                    onColorChange(c)
                                },
                                textColor = textColor
                            )
                            ColorChannelSlider(
                                label = "Blue",
                                value = b,
                                tint = Color(0xFF0088FF),
                                onChange = { nextB ->
                                    val c = Color(r / 255f, g / 255f, nextB / 255f, 1f)
                                    syncHsvFromColor(c)
                                    onColorChange(c)
                                },
                                textColor = textColor
                            )
                        }
                    }
                }
            }

            FlowRow(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                swatches.forEach { swatch ->
                    val selected = swatch.toArgb() == selectedArgb
                    Box(
                        modifier = Modifier
                            .size(24.dp)
                            .clip(CircleShape)
                            .background(swatch)
                            .then(
                                if (selected) {
                                    Modifier.border(2.5.dp, Color.White, CircleShape)
                                } else {
                                    Modifier.border(0.6.dp, Color.Black.copy(alpha = 0.14f), CircleShape)
                                }
                            )
                            .clickable {
                                syncHsvFromColor(swatch)
                                onColorChange(swatch)
                            }
                    )
                }
                Box(
                    modifier = Modifier
                        .size(24.dp)
                        .clip(CircleShape)
                        .background(if (isDark) Color(0x24FFFFFF) else Color(0x14000000))
                        .clickable {
                            if (swatches.none { it.toArgb() == selectedArgb }) {
                                swatches = swatches.takeLast(7) + color
                            }
                        },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Add,
                        contentDescription = "Save swatch",
                        tint = textColor,
                        modifier = Modifier.size(15.dp)
                    )
                }
            }
        }
    }

    if (surface) {
        GlassSurface(
            modifier = modifier,
            radius = GlassRadius.Uniform(30f),
            tint = tint
        ) {
            Box(modifier = Modifier.padding(16.dp)) {
                content()
            }
        }
    } else {
        Box(modifier = modifier) {
            content()
        }
    }
}

@Composable
private fun ColorChannelSlider(
    label: String,
    value: Int,
    tint: Color,
    onChange: (Int) -> Unit,
    textColor: Color
) {
    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(text = label, fontSize = 12.sp, color = textColor.copy(alpha = 0.72f))
            Text(text = value.toString(), fontSize = 12.sp, color = textColor.copy(alpha = 0.72f))
        }
        GlassSlider(
            value = value.toFloat(),
            onValueChange = { onChange(it.roundToInt().coerceIn(0, 255)) },
            valueRange = 0f..255f,
            step = 1f,
            tint = tint
        )
    }
}
