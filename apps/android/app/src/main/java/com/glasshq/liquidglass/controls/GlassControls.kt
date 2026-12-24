package com.glasshq.liquidglass.controls

import android.graphics.RuntimeShader
import android.os.Build
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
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
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.rememberGraphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.input.pointer.positionChanged
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.glasshq.liquidglass.engine.GlassAppearance
import com.glasshq.liquidglass.engine.GlassBackdropState
import com.glasshq.liquidglass.engine.GlassGroup
import com.glasshq.liquidglass.engine.GlassMaterial
import com.glasshq.liquidglass.engine.GlassMotionMath
import com.glasshq.liquidglass.engine.GlassRadius
import com.glasshq.liquidglass.engine.GlassRecipe
import com.glasshq.liquidglass.engine.GlassShader
import com.glasshq.liquidglass.engine.GlassSpring
import com.glasshq.liquidglass.engine.GlassSurface
import com.glasshq.liquidglass.engine.LocalGlassBackdrop
import com.glasshq.liquidglass.engine.LocalGlassTheme
import com.glasshq.liquidglass.engine.Timing
import com.glasshq.liquidglass.engine.drawLiquidGlassSurface
import com.glasshq.liquidglass.engine.fillShapeArrays
import kotlinx.coroutines.isActive
import kotlin.math.abs
import kotlin.math.exp
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sign

private class ControlPosCache {
    var x: Float = Float.NaN
    var y: Float = Float.NaN
}

private fun DrawScope.drawLiftedLens(
    backdropState: GlassBackdropState?,
    myCoords: LayoutCoordinates?,
    glassLayer: androidx.compose.ui.graphics.layer.GraphicsLayer,
    runtimeShader: RuntimeShader?,
    material: GlassMaterial,
    centerXDp: Float,
    centerYDp: Float,
    widthDp: Float,
    heightDp: Float,
    glassAmount: Float,
    dark: Boolean
) {
    val amount = glassAmount.coerceIn(0f, 1f)
    if (amount <= 0.005f) return

    val side = min(widthDp, heightDp)
    val lowered = GlassRecipe.lowered(material)
    val lifted = GlassRecipe.forMaterial(material, side, dark, density)
    val recipe = GlassRecipe.mixRecipes(lowered, lifted, amount)

    val shapes = FloatArray(8 * 4)
    val radii = FloatArray(8 * 4)
    fillShapeArrays(0, centerXDp, centerYDp, widthDp, heightDp, GlassRadius.Capsule, shapes, radii)

    drawLiquidGlassSurface(
        backdropState = backdropState,
        myCoords = myCoords,
        glassLayer = glassLayer,
        runtimeShader = runtimeShader,
        shapes = shapes,
        radii = radii,
        count = 1,
        meltDp = 0f,
        softDp = 0f,
        recipe = recipe,
        dark = dark,
        fallbackTint = null,
        fallbackRadius = GlassRadius.Capsule
    )
}

/**
 * iOS Liquid Glass switch (`63dp x 28dp`) with rubber-band drag and a refracting lifted knob.
 */
@Composable
fun GlassSwitch(
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    tint: Color? = null
) {
    val backdropState = LocalGlassBackdrop.current
    val theme = LocalGlassTheme.current
    val isDark = theme.isDark()
    val activeColor = tint ?: theme.defaultTint ?: Color(0xFF34C759)
    val latestOnChange by rememberUpdatedState(onCheckedChange)
    val latestChecked by rememberUpdatedState(checked)

    val xSpring = remember { GlassSpring(if (checked) 42.5f else 20.5f, Timing(0.3f, 1f)) }
    val fillSpring = remember { GlassSpring(if (checked) 1f else 0f, Timing(0.55f, 1f)) }
    val sizeSpring = remember { GlassSpring(0f, Timing(0.27f, 0.625f)) }
    val glassSpring = remember { GlassSpring(0f, Timing(0.27f, 0.625f)) }

    var held by remember { mutableStateOf(false) }
    var internalChecked by remember { mutableStateOf(checked) }
    var beforeChecked by remember { mutableStateOf(checked) }
    var pullDp by remember { mutableFloatStateOf(0f) }
    var turnedAtDp by remember { mutableFloatStateOf(0f) }
    var upTime by remember { mutableFloatStateOf(0f) }
    var animating by remember { mutableStateOf(false) }
    var tick by remember { mutableLongStateOf(0L) }

    LaunchedEffect(checked) {
        if (!held && checked != internalChecked) {
            internalChecked = checked
            fillSpring.to(if (checked) 1f else 0f, if (checked) Timing(0.68f, 1f) else Timing(0.4f, 1f))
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
                upTime += dt
                if (!held && sizeSpring.target == 1f && upTime >= 0.22f) {
                    sizeSpring.to(0f, Timing(0.5f, 0.7f), 0.016f)
                    glassSpring.to(0f, Timing(0.4f, 1f))
                }
                val wanted = (if (held) (if (beforeChecked) 42.5f else 20.5f) else (if (internalChecked) 42.5f else 20.5f)) +
                    (if (held) pullDp else 0f)
                val inside = wanted.coerceIn(20.5f, 42.5f)
                xSpring.to(inside + GlassMotionMath.band(wanted - inside, 1f), Timing(0.3f, 1f))

                val m1 = xSpring.step(dt, 0.01f)
                val m2 = fillSpring.step(dt, 0.002f)
                val m3 = sizeSpring.step(dt, 1e-3f)
                val m4 = glassSpring.step(dt, 0.002f)
                tick++
                if (!m1 && !m2 && !m3 && !m4 && !held && sizeSpring.target == 0f) {
                    animating = false
                }
            }
        }
    }

    val glassLayer = rememberGraphicsLayer()
    val runtimeShader = remember {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) RuntimeShader(GlassShader.LIQUID_GLASS_AGSL) else null
    }
    var myCoords by remember { mutableStateOf<LayoutCoordinates?>(null) }
    var posTick by remember { mutableLongStateOf(0L) }
    val lastPos = remember { ControlPosCache() }

    Box(
        modifier = modifier
            .size(width = 63.dp, height = 28.dp)
            .alpha(if (enabled) 1f else 0.45f)
            .graphicsLayer()
            .onGloballyPositioned { coords ->
                if (myCoords !== coords) myCoords = coords
                val bdCoords = backdropState?.coordinates
                if (bdCoords != null && bdCoords.isAttached && coords.isAttached) {
                    val pos = bdCoords.localPositionOf(coords, Offset.Zero)
                    if (lastPos.x.isNaN() || abs(pos.x - lastPos.x) > 0.5f || abs(pos.y - lastPos.y) > 0.5f) {
                        lastPos.x = pos.x
                        lastPos.y = pos.y
                        posTick++
                    }
                }
            }
            .pointerInput(enabled) {
                if (!enabled) return@pointerInput
                awaitEachGesture {
                    val down = awaitFirstDown(requireUnconsumed = false)
                    held = true
                    var tap = true
                    val startX = down.position.x
                    beforeChecked = latestChecked
                    internalChecked = latestChecked
                    pullDp = 0f
                    turnedAtDp = 0f
                    upTime = 0f
                    sizeSpring.to(1f, Timing(0.27f, 0.625f), 0.032f)
                    glassSpring.to(1f, Timing(0.27f, 0.625f), 0.032f)
                    animating = true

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
                            pullDp = (change.position.x - startX) / density
                            val needed = if (internalChecked) -25f else 25f
                            val since = pullDp - turnedAtDp
                            if (sign(since) == sign(needed) && abs(since) > 25f) {
                                tap = false
                                turnedAtDp = pullDp
                                val next = !internalChecked
                                internalChecked = next
                                fillSpring.to(if (next) 1f else 0f, if (next) Timing(0.68f, 1f) else Timing(0.4f, 1f))
                            }
                            change.consume()
                        }
                    }

                    held = false
                    if (cancelled) {
                        internalChecked = beforeChecked
                        fillSpring.to(if (beforeChecked) 1f else 0f, Timing(0.4f, 1f))
                    } else if (tap) {
                        val next = !internalChecked
                        internalChecked = next
                        fillSpring.to(if (next) 1f else 0f, if (next) Timing(0.68f, 1f) else Timing(0.4f, 1f))
                    }
                    if (internalChecked != beforeChecked) {
                        latestOnChange(internalChecked)
                    }
                    animating = true
                }
            }
            .drawBehind {
                @Suppress("UNUSED_EXPRESSION")
                tick
                @Suppress("UNUSED_EXPRESSION")
                posTick
                @Suppress("UNUSED_EXPRESSION")
                backdropState?.revision

                val trackOff = if (isDark) Color(0x4D787880) else Color(0x2E787880)
                drawRoundRect(
                    color = trackOff,
                    cornerRadius = CornerRadius(size.height / 2f, size.height / 2f)
                )

                val fillAmt = fillSpring.value.coerceIn(0f, 1f)
                if (fillAmt > 0.005f) {
                    drawRoundRect(
                        color = activeColor.copy(alpha = fillAmt),
                        cornerRadius = CornerRadius(size.height / 2f, size.height / 2f)
                    )
                }

                val liftAmt = sizeSpring.value
                val knobW = GlassMotionMath.mix(37f, 58f, liftAmt)
                val knobH = GlassMotionMath.mix(24f, 38.33f, liftAmt)
                val cxDp = xSpring.value
                val cyDp = 14f

                val glassAmt = glassSpring.value.coerceIn(0f, 1f)
                val restAlpha = 1f - glassAmt
                if (restAlpha > 0.01f) {
                    val leftPx = (cxDp - knobW / 2f) * density
                    val topPx = (cyDp - knobH / 2f) * density
                    val wPx = knobW * density
                    val hPx = knobH * density
                    drawRoundRect(
                        color = Color.Black.copy(alpha = 0.14f * restAlpha),
                        topLeft = Offset(leftPx, topPx + 1.5f * density),
                        size = Size(wPx, hPx),
                        cornerRadius = CornerRadius(hPx / 2f, hPx / 2f)
                    )
                    drawRoundRect(
                        color = Color.White.copy(alpha = restAlpha),
                        topLeft = Offset(leftPx, topPx),
                        size = Size(wPx, hPx),
                        cornerRadius = CornerRadius(hPx / 2f, hPx / 2f)
                    )
                }

                if (glassAmt > 0.005f) {
                    drawLiftedLens(
                        backdropState = backdropState,
                        myCoords = myCoords,
                        glassLayer = glassLayer,
                        runtimeShader = runtimeShader,
                        material = GlassMaterial.Knob,
                        centerXDp = cxDp,
                        centerYDp = cyDp,
                        widthDp = knobW,
                        heightDp = knobH,
                        glassAmount = glassAmt,
                        dark = isDark
                    )
                }
            }
    )
}

/**
 * iOS Liquid Glass slider with elastic overscroll track and refracting thumb lens.
 */
@Composable
fun GlassSlider(
    value: Float,
    onValueChange: (Float) -> Unit,
    modifier: Modifier = Modifier,
    valueRange: ClosedFloatingPointRange<Float> = 0f..100f,
    step: Float = 0f,
    ticks: Boolean = false,
    enabled: Boolean = true,
    tint: Color? = null
) {
    val backdropState = LocalGlassBackdrop.current
    val theme = LocalGlassTheme.current
    val isDark = theme.isDark()
    val activeColor = tint ?: theme.defaultTint ?: Color(0xFF0088FF)
    val latestOnChange by rememberUpdatedState(onValueChange)

    val span = (valueRange.endInclusive - valueRange.start).coerceAtLeast(1e-4f)
    val normStep = if (step > 0f) (step / span).coerceIn(0f, 1f) else 0f
    val normalized = ((value - valueRange.start) / span).coerceIn(0f, 1f)

    fun nearest(v: Float): Float =
        if (normStep > 0f) min(1f, ((v.coerceIn(0f, 1f) / normStep).roundToInt() * normStep))
        else v.coerceIn(0f, 1f)

    fun heldSnap(v: Float): Float {
        if (normStep <= 0f || v <= 0f || v >= 1f) return v
        val from = floor(v / normStep)
        val over = 1f / (1f + exp(-16f * (v / normStep - from - 0.5f)))
        return GlassMotionMath.mix(from * normStep, min(1f, (from + 1f) * normStep), over)
    }

    val atSpring = remember { GlassSpring(normalized, Timing(0.4f, 1f)) }
    val sizeSpring = remember { GlassSpring(0f, Timing(0.27f, 0.625f)) }
    val glassSpring = remember { GlassSpring(0f, Timing(0.27f, 0.625f)) }

    var goal by remember { mutableFloatStateOf(normalized) }
    var held by remember { mutableStateOf(false) }
    var upTime by remember { mutableFloatStateOf(0f) }
    var animating by remember { mutableStateOf(false) }
    var tick by remember { mutableLongStateOf(0L) }

    LaunchedEffect(normalized) {
        if (!held && abs(normalized - goal) > 1e-4f) {
            goal = normalized
            atSpring.to(normalized, Timing(0.4f, 0.8f))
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
                upTime += dt
                if (!held && sizeSpring.target == 1f && upTime >= 0.22f) {
                    sizeSpring.to(0f, Timing(0.5f, 0.7f), 0.016f)
                    glassSpring.to(0f, Timing(0.4f, 1f))
                }
                val m1 = atSpring.step(dt, 1e-4f)
                val m2 = sizeSpring.step(dt, 1e-3f)
                val m3 = glassSpring.step(dt, 0.002f)
                tick++
                if (!m1 && !m2 && !m3 && !held && sizeSpring.target == 0f) {
                    animating = false
                }
            }
        }
    }

    val glassLayer = rememberGraphicsLayer()
    val runtimeShader = remember {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) RuntimeShader(GlassShader.LIQUID_GLASS_AGSL) else null
    }
    var myCoords by remember { mutableStateOf<LayoutCoordinates?>(null) }
    var posTick by remember { mutableLongStateOf(0L) }
    val lastPos = remember { ControlPosCache() }

    Box(
        modifier = modifier
            .fillMaxWidth()
            .height(34.dp)
            .alpha(if (enabled) 1f else 0.45f)
            .graphicsLayer()
            .onGloballyPositioned { coords ->
                if (myCoords !== coords) myCoords = coords
                val bdCoords = backdropState?.coordinates
                if (bdCoords != null && bdCoords.isAttached && coords.isAttached) {
                    val pos = bdCoords.localPositionOf(coords, Offset.Zero)
                    if (lastPos.x.isNaN() || abs(pos.x - lastPos.x) > 0.5f || abs(pos.y - lastPos.y) > 0.5f) {
                        lastPos.x = pos.x
                        lastPos.y = pos.y
                        posTick++
                    }
                }
            }
            .pointerInput(enabled, normStep, valueRange) {
                if (!enabled) return@pointerInput
                awaitEachGesture {
                    val down = awaitFirstDown(requireUnconsumed = false)
                    val wPx = size.width.toFloat().coerceAtLeast(1f)
                    val wDp = wPx / density
                    val thumbW = 37f
                    val currentCenterDp = (wDp - thumbW) * atSpring.value.coerceIn(0f, 1f) + thumbW / 2f
                    val downXDp = down.position.x / density
                    val near = abs(downXDp - currentCenterDp) <= max(24f, thumbW / 2f)

                    held = true
                    upTime = 0f
                    var lastXDp = downXDp
                    goal = if (near) atSpring.value else ((downXDp - thumbW / 2f) / max(wDp - thumbW, 1f)).coerceIn(0f, 1f)
                    atSpring.to(heldSnap(goal), if (near) Timing(0.4f, 1f) else Timing(0.4f, 0.8f))
                    if (!near) {
                        latestOnChange(valueRange.start + nearest(goal) * span)
                    }
                    sizeSpring.to(1f, Timing(0.27f, 0.625f), 0.032f)
                    glassSpring.to(1f, Timing(0.27f, 0.625f), 0.032f)
                    animating = true

                    while (true) {
                        val event = awaitPointerEvent()
                        val change = event.changes.firstOrNull { it.id == down.id } ?: break
                        if (!change.pressed) break
                        if (change.positionChanged()) {
                            val xDp = change.position.x / density
                            goal += (xDp - lastXDp) / wDp
                            lastXDp = xDp
                            atSpring.to(heldSnap(goal), Timing(0.4f, 1f))
                            latestOnChange(valueRange.start + nearest(goal) * span)
                            change.consume()
                        }
                    }

                    held = false
                    val snapped = nearest(goal)
                    goal = snapped
                    atSpring.to(snapped, Timing(0.4f, 1f))
                    latestOnChange(valueRange.start + snapped * span)
                    animating = true
                }
            }
            .drawBehind {
                @Suppress("UNUSED_EXPRESSION")
                tick
                @Suppress("UNUSED_EXPRESSION")
                posTick
                @Suppress("UNUSED_EXPRESSION")
                backdropState?.revision

                val wDp = size.width / density
                val hDp = size.height / density
                val v = atSpring.value
                val inside = v.coerceIn(0f, 1f)
                val over = GlassMotionMath.band((v - inside) * wDp, 1f)
                val pulled = abs(over)
                val thumbW = 37f
                val trackW = wDp + 0.73f * pulled
                val trackH = GlassMotionMath.mix(6f, 2f, (pulled / 12f).coerceIn(0f, 1f))
                val leftDp = (wDp - trackW) / 2f + 0.77f * over
                val topDp = (hDp - trackH) / 2f

                val trackBg = if (isDark) Color(0x4D787880) else Color(0x2E787880)
                drawRoundRect(
                    color = trackBg,
                    topLeft = Offset(leftDp * density, topDp * density),
                    size = Size(trackW * density, trackH * density),
                    cornerRadius = CornerRadius(trackH * density / 2f, trackH * density / 2f)
                )

                val under = when {
                    inside <= 0.02f -> inside / 0.02f
                    inside >= 0.98f -> 2f - (1f - inside) / 0.02f
                    else -> 1f
                }
                val fillW = (trackW - thumbW) * inside + (thumbW / 2f) * under
                if (fillW > 0.5f) {
                    drawRoundRect(
                        color = activeColor,
                        topLeft = Offset(leftDp * density, topDp * density),
                        size = Size(fillW * density, trackH * density),
                        cornerRadius = CornerRadius(trackH * density / 2f, trackH * density / 2f)
                    )
                }

                if (ticks && normStep > 0f) {
                    val count = (1f / normStep).roundToInt()
                    for (i in 0..count) {
                        val t = i * normStep
                        val txDp = leftDp + thumbW / 2f + (trackW - thumbW) * t
                        drawCircle(
                            color = if (t <= inside) Color.White.copy(alpha = 0.7f)
                            else if (isDark) Color.White.copy(alpha = 0.35f) else Color.Black.copy(alpha = 0.25f),
                            radius = 1.6f * density,
                            center = Offset(txDp * density, (hDp / 2f) * density)
                        )
                    }
                }

                val liftAmt = sizeSpring.value
                val knobW = GlassMotionMath.mix(37f, 57.35f, liftAmt)
                val knobH = GlassMotionMath.mix(24f, 37.2f, liftAmt)
                val centerXDp = leftDp + (trackW - thumbW) * inside + thumbW / 2f
                val centerYDp = hDp / 2f

                val glassAmt = glassSpring.value.coerceIn(0f, 1f)
                val restAlpha = 1f - glassAmt
                if (restAlpha > 0.01f) {
                    val lPx = (centerXDp - knobW / 2f) * density
                    val tPx = (centerYDp - knobH / 2f) * density
                    val wPx = knobW * density
                    val hPx = knobH * density
                    drawRoundRect(
                        color = Color.Black.copy(alpha = 0.16f * restAlpha),
                        topLeft = Offset(lPx, tPx + 1.5f * density),
                        size = Size(wPx, hPx),
                        cornerRadius = CornerRadius(hPx / 2f, hPx / 2f)
                    )
                    drawRoundRect(
                        color = Color.White.copy(alpha = restAlpha),
                        topLeft = Offset(lPx, tPx),
                        size = Size(wPx, hPx),
                        cornerRadius = CornerRadius(hPx / 2f, hPx / 2f)
                    )
                }

                if (glassAmt > 0.005f) {
                    drawLiftedLens(
                        backdropState = backdropState,
                        myCoords = myCoords,
                        glassLayer = glassLayer,
                        runtimeShader = runtimeShader,
                        material = GlassMaterial.Thumb,
                        centerXDp = centerXDp,
                        centerYDp = centerYDp,
                        widthDp = knobW,
                        heightDp = knobH,
                        glassAmount = glassAmt,
                        dark = isDark
                    )
                }
            }
    )
}

/**
 * iOS Segmented control with gliding & lifting Liquid Glass lens pill.
 */
@Composable
fun GlassSegmented(
    options: List<String>,
    selectedIndex: Int,
    onSelect: (Int) -> Unit,
    modifier: Modifier = Modifier,
    glassTrack: Boolean = false
) {
    if (options.isEmpty()) return
    val backdropState = LocalGlassBackdrop.current
    val theme = LocalGlassTheme.current
    val isDark = theme.isDark()
    val latestOnSelect by rememberUpdatedState(onSelect)

    val heightDp = if (glassTrack) 44f else 32f
    val insetDp = heightDp / (if (glassTrack) 12f else 16f)

    val xSpring = remember { GlassSpring(0f, Timing(0.4f, 0.85f)) }
    val wSpring = remember { GlassSpring(0f, Timing(0.25f, 1f)) }
    val sizeSpring = remember { GlassSpring(0f, Timing(0.25f, 1f)) }
    val glassSpring = remember { GlassSpring(0f, Timing(0.25f, 1f)) }

    var widthDp by remember { mutableFloatStateOf(0f) }
    var held by remember { mutableStateOf(false) }
    var upTime by remember { mutableFloatStateOf(0f) }
    var currentIdx by remember { mutableIntStateOf(selectedIndex.coerceIn(0, options.lastIndex)) }
    var animating by remember { mutableStateOf(false) }
    var tick by remember { mutableLongStateOf(0L) }

    fun segWidth(w: Float) = max(0f, w / options.size)
    fun segCenter(idx: Int, w: Float) = segWidth(w) * (idx + 0.5f)
    fun segPillWidth(w: Float) = max(0f, segWidth(w) - 2f * insetDp)

    LaunchedEffect(selectedIndex, widthDp) {
        if (widthDp <= 0f) return@LaunchedEffect
        val safe = selectedIndex.coerceIn(0, options.lastIndex)
        val first = wSpring.target == 0f
        currentIdx = safe
        xSpring.to(segCenter(safe, widthDp), Timing(0.4f, 0.85f))
        wSpring.to(segPillWidth(widthDp), Timing(0.25f, 1f))
        if (first) {
            xSpring.jump(xSpring.target)
            wSpring.jump(wSpring.target)
        } else {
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
                upTime += dt
                if (!held && sizeSpring.target == 1f && upTime >= 0.22f) {
                    sizeSpring.to(0f, Timing(0.25f, 1f))
                    glassSpring.to(0f, Timing(0.4f, 1f))
                }
                val m1 = xSpring.step(dt, 0.01f)
                val m2 = wSpring.step(dt, 0.01f)
                val m3 = sizeSpring.step(dt, 1e-3f)
                val m4 = glassSpring.step(dt, 0.002f)
                tick++
                if (!m1 && !m2 && !m3 && !m4 && !held && sizeSpring.target == 0f) {
                    animating = false
                }
            }
        }
    }

    val glassLayer = rememberGraphicsLayer()
    val runtimeShader = remember {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) RuntimeShader(GlassShader.LIQUID_GLASS_AGSL) else null
    }
    var myCoords by remember { mutableStateOf<LayoutCoordinates?>(null) }
    var posTick by remember { mutableLongStateOf(0L) }
    val lastPos = remember { ControlPosCache() }
    val densityValue = LocalDensity.current.density

    val trackWrapper: @Composable (@Composable () -> Unit) -> Unit = { inner ->
        if (glassTrack) {
            GlassSurface(
                modifier = modifier.height(heightDp.dp),
                radius = GlassRadius.Capsule
            ) { inner() }
        } else {
            Box(
                modifier = modifier
                    .height(heightDp.dp)
                    .clip(RoundedCornerShape(50))
                    .background(if (isDark) Color(0x3D767680) else Color(0x1F767680))
            ) { inner() }
        }
    }

    trackWrapper {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .graphicsLayer()
                .onSizeChanged { newSize ->
                    val nextWidthDp = newSize.width / densityValue
                    if (abs(nextWidthDp - widthDp) > 0.5f) {
                        widthDp = nextWidthDp
                    }
                }
                .onGloballyPositioned { coords ->
                    if (myCoords !== coords) myCoords = coords
                    val bdCoords = backdropState?.coordinates
                    if (bdCoords != null && bdCoords.isAttached && coords.isAttached) {
                        val pos = bdCoords.localPositionOf(coords, Offset.Zero)
                        if (lastPos.x.isNaN() || abs(pos.x - lastPos.x) > 0.5f || abs(pos.y - lastPos.y) > 0.5f) {
                            lastPos.x = pos.x
                            lastPos.y = pos.y
                            posTick++
                        }
                    }
                }
                .drawWithContent {
                    @Suppress("UNUSED_EXPRESSION")
                    tick
                    @Suppress("UNUSED_EXPRESSION")
                    posTick
                    @Suppress("UNUSED_EXPRESSION")
                    backdropState?.revision

                    val wDp = size.width / density
                    if (xSpring.target == 0f && wDp > 0f) {
                        xSpring.jump(segCenter(currentIdx, wDp))
                        wSpring.jump(segPillWidth(wDp))
                    }

                    val k = heightDp / (if (glassTrack) 48f else 32f)
                    val liftAmt = sizeSpring.value
                    val baseW = wSpring.value
                    val baseH = heightDp - 2f * insetDp
                    val pillW = GlassMotionMath.mix(baseW, baseW + 24f * k, liftAmt)
                    val pillH = GlassMotionMath.mix(baseH, baseH + 16f * k, liftAmt)
                    val cxDp = xSpring.value
                    val cyDp = heightDp / 2f

                    val glassAmt = glassSpring.value.coerceIn(0f, 1f)
                    val restAlpha = 1f - glassAmt
                    if (restAlpha > 0.01f && pillW > 0f) {
                        val pillColor = if (isDark) Color(0xFF48484D) else Color.White
                        drawRoundRect(
                            color = pillColor.copy(alpha = restAlpha * (if (isDark) 0.9f else 0.96f)),
                            topLeft = Offset((cxDp - pillW / 2f) * density, (cyDp - pillH / 2f) * density),
                            size = Size(pillW * density, pillH * density),
                            cornerRadius = CornerRadius(pillH * density / 2f, pillH * density / 2f)
                        )
                    }

                    if (glassAmt > 0.005f && pillW > 0f) {
                        drawLiftedLens(
                            backdropState = backdropState,
                            myCoords = myCoords,
                            glassLayer = glassLayer,
                            runtimeShader = runtimeShader,
                            material = GlassMaterial.Lens,
                            centerXDp = cxDp,
                            centerYDp = cyDp,
                            widthDp = pillW,
                            heightDp = pillH,
                            glassAmount = glassAmt,
                            dark = isDark
                        )
                    }

                    drawContent()
                }
                .pointerInput(options.size) {
                    awaitEachGesture {
                        val down = awaitFirstDown(requireUnconsumed = false)
                        val wDp = size.width / density
                        fun indexAt(xDp: Float) =
                            (xDp / max(segWidth(wDp), 1f)).toInt().coerceIn(0, options.lastIndex)

                        val pressed = indexAt(down.position.x / density)
                        val startXDp = down.position.x / density
                        val draggingSelected = pressed == currentIdx
                        var over = pressed

                        if (draggingSelected) {
                            held = true
                            upTime = 0f
                            sizeSpring.to(1f, Timing(0.25f, 1f))
                            glassSpring.to(1f, Timing(0.25f, 1f))
                            animating = true
                        }

                        while (true) {
                            val event = awaitPointerEvent()
                            val change = event.changes.firstOrNull { it.id == down.id } ?: break
                            if (!change.pressed) break
                            if (change.positionChanged()) {
                                val xDp = change.position.x / density
                                if (draggingSelected) {
                                    val wanted = segCenter(currentIdx, wDp) + (xDp - startXDp)
                                    val minC = segCenter(0, wDp)
                                    val maxC = segCenter(options.lastIndex, wDp)
                                    val inside = wanted.coerceIn(minC, maxC)
                                    xSpring.to(inside + GlassMotionMath.band(wanted - inside), Timing(0.2f, 0.85f))
                                    over = indexAt(wanted)
                                    animating = true
                                } else {
                                    over = indexAt(xDp)
                                }
                                change.consume()
                            }
                        }

                        held = false
                        val changed = over != currentIdx
                        if (!draggingSelected && changed) {
                            upTime = 0f
                            sizeSpring.to(1f, Timing(0.25f, 1f))
                            glassSpring.to(1f, Timing(0.25f, 1f))
                        }
                        currentIdx = over
                        xSpring.to(segCenter(over, wDp), Timing(0.4f, 0.85f))
                        wSpring.to(segPillWidth(wDp), Timing(0.25f, 1f))
                        animating = true
                        if (changed) latestOnSelect(over)
                    }
                }
        ) {
            Row(modifier = Modifier.fillMaxSize()) {
                options.forEachIndexed { idx, label ->
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxHeight()
                            .padding(horizontal = 6.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = label,
                            fontSize = 13.sp,
                            fontWeight = if (idx == currentIdx) FontWeight.SemiBold else FontWeight.Medium,
                            color = (if (isDark) Color.White else Color(0xFF111318)).copy(
                                alpha = if (idx == currentIdx) 1f else 0.72f
                            ),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }
            }
        }
    }
}

data class GlassTabItem(
    val id: String,
    val label: String,
    val icon: ImageVector
)

/**
 * Floating iOS Liquid Glass tab bar with draggable refracting lens and 1.16x magnified tinted labels.
 */
@Composable
fun GlassTabBar(
    tabs: List<GlassTabItem>,
    selectedId: String,
    onSelect: (String) -> Unit,
    modifier: Modifier = Modifier,
    tint: Color? = null
) {
    if (tabs.isEmpty()) return
    val backdropState = LocalGlassBackdrop.current
    val theme = LocalGlassTheme.current
    val isDark = theme.isDark()
    val accent = tint ?: theme.defaultTint ?: Color(0xFF0088FF)
    val latestOnSelect by rememberUpdatedState(onSelect)

    val heightDp = 62f
    val insetDp = 4f
    val xSpring = remember { GlassSpring(0f, Timing(0.4f, 0.85f)) }
    val sizeSpring = remember { GlassSpring(0f, Timing(0.25f, 1f)) }
    val glassSpring = remember { GlassSpring(0f, Timing(0.25f, 1f)) }

    var widthDp by remember { mutableFloatStateOf(0f) }
    var held by remember { mutableStateOf(false) }
    var upTime by remember { mutableFloatStateOf(0f) }
    var currentIdx by remember {
        mutableIntStateOf(tabs.indexOfFirst { it.id == selectedId }.coerceAtLeast(0))
    }
    var animating by remember { mutableStateOf(false) }
    var tick by remember { mutableLongStateOf(0L) }

    fun tabWidth(w: Float) = max(0f, w / tabs.size)
    fun tabCenter(idx: Int, w: Float) = tabWidth(w) * (idx + 0.5f)

    LaunchedEffect(selectedId, widthDp) {
        if (widthDp <= 0f) return@LaunchedEffect
        val idx = tabs.indexOfFirst { it.id == selectedId }.coerceAtLeast(0)
        val first = xSpring.target == 0f
        currentIdx = idx
        xSpring.to(tabCenter(idx, widthDp), Timing(0.4f, 0.85f))
        if (first) xSpring.jump(xSpring.target) else animating = true
    }

    LaunchedEffect(animating) {
        if (!animating) return@LaunchedEffect
        var lastNanos = 0L
        while (isActive) {
            withFrameNanos { nanos ->
                val dt = if (lastNanos == 0L) 1f / 60f else ((nanos - lastNanos) / 1e9f).coerceIn(0.001f, 0.05f)
                lastNanos = nanos
                upTime += dt
                if (!held && sizeSpring.target == 1f && upTime >= 0.22f) {
                    sizeSpring.to(0f, Timing(0.25f, 1f))
                    glassSpring.to(0f, Timing(0.4f, 1f))
                }
                val m1 = xSpring.step(dt, 0.01f)
                val m2 = sizeSpring.step(dt, 1e-3f)
                val m3 = glassSpring.step(dt, 0.002f)
                tick++
                if (!m1 && !m2 && !m3 && !held && sizeSpring.target == 0f) {
                    animating = false
                }
            }
        }
    }

    val glassLayer = rememberGraphicsLayer()
    val runtimeShader = remember {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) RuntimeShader(GlassShader.LIQUID_GLASS_AGSL) else null
    }
    var myCoords by remember { mutableStateOf<LayoutCoordinates?>(null) }
    var posTick by remember { mutableLongStateOf(0L) }
    val lastPos = remember { ControlPosCache() }
    val densityValue = LocalDensity.current.density

    GlassSurface(
        modifier = modifier.height(heightDp.dp),
        radius = GlassRadius.Capsule,
        tint = tint
    ) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .onSizeChanged { newSize ->
                    val nextWidthDp = newSize.width / densityValue
                    if (abs(nextWidthDp - widthDp) > 0.5f) {
                        widthDp = nextWidthDp
                    }
                }
                .onGloballyPositioned { coords ->
                    if (myCoords !== coords) myCoords = coords
                    val bdCoords = backdropState?.coordinates
                    if (bdCoords != null && bdCoords.isAttached && coords.isAttached) {
                        val pos = bdCoords.localPositionOf(coords, Offset.Zero)
                        if (lastPos.x.isNaN() || abs(pos.x - lastPos.x) > 0.5f || abs(pos.y - lastPos.y) > 0.5f) {
                            lastPos.x = pos.x
                            lastPos.y = pos.y
                            posTick++
                        }
                    }
                }
                .pointerInput(tabs) {
                    awaitEachGesture {
                        val down = awaitFirstDown(requireUnconsumed = false)
                        val wDp = size.width / density
                        val tw = max(tabWidth(wDp), 1f)
                        fun idxAt(xDp: Float) = (xDp / tw).toInt().coerceIn(0, tabs.lastIndex)

                        var over = idxAt(down.position.x / density)
                        val startXDp = down.position.x / density
                        val anchor = startXDp - tabCenter(over, wDp)
                        var dragged = false

                        held = true
                        upTime = 0f
                        sizeSpring.to(1f, Timing(0.25f, 1f))
                        glassSpring.to(1f, Timing(0.25f, 1f))
                        xSpring.to(tabCenter(over, wDp), Timing(0.4f, 0.85f))
                        animating = true

                        while (true) {
                            val event = awaitPointerEvent()
                            val change = event.changes.firstOrNull { it.id == down.id } ?: break
                            if (!change.pressed) break
                            if (change.positionChanged()) {
                                val xDp = change.position.x / density
                                if (abs(xDp - startXDp) >= insetDp) dragged = true
                                if (dragged) {
                                    val half = tw / 2f
                                    xSpring.to((xDp - anchor).coerceIn(half, wDp - half), Timing(0.2f, 0.85f))
                                    over = idxAt(xDp)
                                    animating = true
                                }
                                change.consume()
                            }
                        }

                        held = false
                        currentIdx = over
                        xSpring.to(tabCenter(over, wDp), Timing(0.4f, 0.85f))
                        animating = true
                        latestOnSelect(tabs[over].id)
                    }
                }
        ) {
            // Base tabs layer
            TabRowContent(
                tabs = tabs,
                selectedIdx = currentIdx,
                color = if (isDark) Color.White else Color(0xFF111318),
                scale = 1f
            )

            // Lens pill & magnified tinted tabs inside the lens
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .graphicsLayer()
                    .drawWithContent {
                        @Suppress("UNUSED_EXPRESSION")
                        tick
                        @Suppress("UNUSED_EXPRESSION")
                        posTick
                        @Suppress("UNUSED_EXPRESSION")
                        backdropState?.revision

                        val wDp = size.width / density
                        if (xSpring.target == 0f && wDp > 0f) {
                            xSpring.jump(tabCenter(currentIdx, wDp))
                        }

                        val tw = tabWidth(wDp)
                        val restW = max(tw - insetDp * 0.5f, 24f)
                        val restH = heightDp - 2f * insetDp
                        val grows = 16f
                        val liftAmt = sizeSpring.value
                        val pillW = GlassMotionMath.mix(restW, restW + grows, liftAmt)
                        val pillH = GlassMotionMath.mix(restH, restH + grows, liftAmt)
                        val cxDp = xSpring.value
                        val cyDp = heightDp / 2f

                        val glassAmt = glassSpring.value.coerceIn(0f, 1f)
                        val restAlpha = 1f - glassAmt
                        if (restAlpha > 0.01f && pillW > 0f) {
                            val pillColor = if (isDark) Color(0x33FFFFFF) else Color(0x4D000000).copy(alpha = 0.08f)
                            drawRoundRect(
                                color = pillColor.copy(alpha = pillColor.alpha * restAlpha),
                                topLeft = Offset((cxDp - pillW / 2f) * density, (cyDp - pillH / 2f) * density),
                                size = Size(pillW * density, pillH * density),
                                cornerRadius = CornerRadius(pillH * density / 2f, pillH * density / 2f)
                            )
                        }

                        if (glassAmt > 0.005f && pillW > 0f) {
                            drawLiftedLens(
                                backdropState = backdropState,
                                myCoords = myCoords,
                                glassLayer = glassLayer,
                                runtimeShader = runtimeShader,
                                material = GlassMaterial.Lens,
                                centerXDp = cxDp,
                                centerYDp = cyDp,
                                widthDp = pillW,
                                heightDp = pillH,
                                glassAmount = glassAmt,
                                dark = isDark
                            )
                        }

                        // Clipped magnified tinted tabs inside the lens
                        val clipRect = RoundRect(
                            left = (cxDp - pillW / 2f) * density,
                            top = (cyDp - pillH / 2f) * density,
                            right = (cxDp + pillW / 2f) * density,
                            bottom = (cyDp + pillH / 2f) * density,
                            cornerRadius = CornerRadius(pillH * density / 2f, pillH * density / 2f)
                        )
                        val clip = Path().apply { addRoundRect(clipRect) }
                        clipPath(clip) {
                            val mag = 1f + 0.16f * glassAmt
                            val cxPx = cxDp * density
                            val cyPx = cyDp * density
                            withTransform({
                                scale(mag, mag, Offset(cxPx, cyPx))
                            }) {
                                this@drawWithContent.drawContent()
                            }
                        }
                    }
            ) {
                TabRowContent(
                    tabs = tabs,
                    selectedIdx = currentIdx,
                    color = accent,
                    scale = 1f,
                    highlightAll = true
                )
            }
        }
    }
}

@Composable
private fun TabRowContent(
    tabs: List<GlassTabItem>,
    selectedIdx: Int,
    color: Color,
    scale: Float,
    highlightAll: Boolean = false
) {
    Row(
        modifier = Modifier.fillMaxSize(),
        verticalAlignment = Alignment.CenterVertically
    ) {
        tabs.forEachIndexed { idx, tab ->
            val alpha = if (highlightAll || idx == selectedIdx) 1f else 0.72f
            Column(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxHeight(),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center
            ) {
                Icon(
                    imageVector = tab.icon,
                    contentDescription = tab.label,
                    tint = color.copy(alpha = alpha),
                    modifier = Modifier.size((22f * scale).dp)
                )
                Spacer(Modifier.height(2.dp))
                Text(
                    text = tab.label,
                    fontSize = 11.sp,
                    fontWeight = if (idx == selectedIdx || highlightAll) FontWeight.SemiBold else FontWeight.Medium,
                    color = color.copy(alpha = alpha),
                    maxLines = 1
                )
            }
        }
    }
}

@Composable
fun GlassToolbar(
    modifier: Modifier = Modifier,
    tint: Color? = null,
    content: @Composable RowScope.() -> Unit
) {
    GlassSurface(
        modifier = modifier.height(50.dp),
        radius = GlassRadius.Capsule,
        tint = tint,
        interactive = true
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(2.dp),
            content = content
        )
    }
}

@Composable
fun GlassToolbarButton(
    onClick: () -> Unit,
    icon: ImageVector,
    contentDescription: String,
    modifier: Modifier = Modifier
) {
    val contentColor = LocalContentColor.current
    Box(
        modifier = modifier
            .size(40.dp)
            .clip(CircleShape)
            .clickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = null,
                onClick = onClick
            ),
        contentAlignment = Alignment.Center
    ) {
        Icon(
            imageVector = icon,
            contentDescription = contentDescription,
            tint = contentColor,
            modifier = Modifier.size(20.dp)
        )
    }
}

@Composable
fun GlassToolbarSeparator() {
    val color = LocalContentColor.current.copy(alpha = 0.22f)
    Box(
        modifier = Modifier
            .padding(horizontal = 4.dp)
            .width(1.dp)
            .height(22.dp)
            .background(color)
    )
}
