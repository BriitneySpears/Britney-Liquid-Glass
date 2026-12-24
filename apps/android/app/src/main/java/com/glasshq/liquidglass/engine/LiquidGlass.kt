package com.glasshq.liquidglass.engine

import android.os.Build
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.LocalContentColor
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.isActive
import kotlin.math.abs
import kotlin.math.ceil
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

private class PosCache {
    var x: Float = Float.NaN
    var y: Float = Float.NaN
}

/**
 * Shared state when inside a [GlassGroup], allowing up to 8 neighbouring glass shapes
 * to melt together smoothly in a single AGSL shader pass.
 */
@Stable
class GlassGroupState(
    val meltDp: Float
) {
    internal data class Member(
        val boundsPx: Rect,
        val radius: GlassRadius,
        val flex: GlassFlex?
    )

    internal var groupCoords: LayoutCoordinates? = null
    internal val members = mutableStateMapOf<Any, Member>()
    internal var shapeTick by mutableLongStateOf(0L)

    internal fun register(key: Any, boundsPx: Rect, radius: GlassRadius, flex: GlassFlex?) {
        val next = Member(boundsPx, radius, flex)
        if (members[key] != next) {
            members[key] = next
            shapeTick++
        }
    }

    internal fun unregister(key: Any) {
        members.remove(key)
        shapeTick++
    }

    internal fun notifyTick() {
        shapeTick++
    }
}

val LocalGlassGroup = compositionLocalOf<GlassGroupState?> { null }

/**
 * Draws a single piece of Liquid Glass using Apple's quartz-optics AGSL shader on Android 13+
 * via direct `BitmapShader` + `Canvas.drawRect` (zero nested `GraphicsLayer` flicker),
 * pre-blurred bitmap crop in `Blur` mode / Android 9–12, or translucent specular rim in `Lite` mode.
 */
@Composable
fun GlassSurface(
    modifier: Modifier = Modifier,
    radius: GlassRadius = GlassRadius.Uniform(24f),
    material: GlassMaterial? = null,
    appearance: GlassAppearance? = null,
    tint: Color? = null,
    interactive: Boolean = false,
    enabled: Boolean = true,
    onClick: (() -> Unit)? = null,
    contentAlignment: Alignment = Alignment.Center,
    content: @Composable BoxScope.() -> Unit
) {
    val backdropState = LocalGlassBackdrop.current
    val theme = LocalGlassTheme.current
    val groupState = LocalGlassGroup.current
    val resolvedMaterial = material ?: theme.material
    val resolvedTint = tint ?: theme.defaultTint
    val renderMode = theme.effectiveRenderMode()
    val isDark = theme.isDark(appearance)

    val flex = remember(interactive) { if (interactive) GlassFlex() else null }
    var animTick by remember { mutableLongStateOf(0L) }
    var isAnimating by remember { mutableStateOf(false) }

    LaunchedEffect(isAnimating, flex, groupState) {
        if (!isAnimating || flex == null) return@LaunchedEffect
        var lastNanos = 0L
        while (isActive) {
            withFrameNanos { nanos ->
                val dt = if (lastNanos == 0L) 1f / 60f else ((nanos - lastNanos) / 1e9f).coerceIn(0.001f, 0.05f)
                lastNanos = nanos
                val moving = flex.step(dt)
                animTick++
                groupState?.notifyTick()
                if (!moving && !flex.isHeld) {
                    isAnimating = false
                }
            }
        }
    }

    val shaderState = remember { GlassShaderState() }
    var myCoords by remember { mutableStateOf<LayoutCoordinates?>(null) }
    var posTick by remember { mutableLongStateOf(0L) }
    val lastPos = remember { PosCache() }
    val memberKey = remember { Any() }

    if (groupState != null) {
        DisposableEffect(groupState, memberKey) {
            onDispose { groupState.unregister(memberKey) }
        }
    }

    val contentColor = if (isDark) Color.White else Color(0xFF111318)

    val interactiveModifier = if (interactive || onClick != null) {
        Modifier.pointerInput(enabled, interactive, onClick) {
            if (!enabled) return@pointerInput
            detectTapGestures(
                onPress = { offset ->
                    val wDp = size.width / density
                    val hDp = size.height / density
                    if (flex != null) {
                        flex.press(offset.x / density, offset.y / density, wDp, hDp)
                        isAnimating = true
                    }
                    val released = tryAwaitRelease()
                    if (flex != null) {
                        flex.release()
                        isAnimating = true
                    }
                    if (released && onClick != null) {
                        onClick()
                    }
                }
            )
        }
    } else Modifier

    // When inside a GlassGroup, the group draws our melted glass shape; we only update flex/bounds & draw content.
    val drawModifier = if (groupState != null) {
        Modifier
            .onGloballyPositioned { coords ->
                if (myCoords !== coords) myCoords = coords
                val gCoords = groupState.groupCoords
                if (gCoords != null && gCoords.isAttached && coords.isAttached) {
                    val pos = gCoords.localPositionOf(coords, Offset.Zero)
                    val rect = Rect(pos, Size(coords.size.width.toFloat(), coords.size.height.toFloat()))
                    groupState.register(memberKey, rect, radius, flex)
                }
            }
            .drawWithContent {
                @Suppress("UNUSED_EXPRESSION")
                animTick
                val sx = flex?.scaleX?.value ?: 1f
                val sy = flex?.scaleY?.value ?: 1f
                val ox = (flex?.offsetX?.value ?: 0f) * density
                val oy = (flex?.offsetY?.value ?: 0f) * density
                if (flex != null && (sx != 1f || sy != 1f || ox != 0f || oy != 0f)) {
                    withTransform({
                        translate(ox, oy)
                        scale(sx, sy, Offset(size.width / 2f, size.height / 2f))
                    }) {
                        this@drawWithContent.drawContent()
                    }
                } else {
                    this@drawWithContent.drawContent()
                }
            }
    } else {
        Modifier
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
                animTick
                @Suppress("UNUSED_EXPRESSION")
                posTick
                @Suppress("UNUSED_EXPRESSION")
                backdropState?.revision

                val wDp = size.width / density
                val hDp = size.height / density
                if (wDp < 1f || hDp < 1f) {
                    drawContent()
                    return@drawWithContent
                }

                val sx = flex?.scaleX?.value ?: 1f
                val sy = flex?.scaleY?.value ?: 1f
                val oxDp = flex?.offsetX?.value ?: 0f
                val oyDp = flex?.offsetY?.value ?: 0f
                val glow = flex?.light()

                val drawnWDp = wDp * sx
                val drawnHDp = hDp * sy
                val sideDp = min(drawnWDp, drawnHDp)

                val baseRecipe = GlassRecipe.forMaterial(resolvedMaterial, sideDp, isDark, density)
                val recipe = GlassRecipe.withTintAndGlow(
                    recipe = baseRecipe,
                    tint = resolvedTint,
                    glowAmount = glow?.amount ?: 0f,
                    glowFill = glow?.fill ?: 0f,
                    glowX = (glow?.xDp ?: 0f) + oxDp,
                    glowY = (glow?.yDp ?: 0f) + oyDp,
                    glowRadius = glow?.radiusDp ?: 40f
                )

                val shapes = shaderState.shapesBuffer
                val radii = shaderState.radiiBuffer
                fillShapeArrays(
                    index = 0,
                    centerX = wDp / 2f + oxDp,
                    centerY = hDp / 2f + oyDp,
                    widthDp = drawnWDp,
                    heightDp = drawnHDp,
                    radius = radius,
                    shapes = shapes,
                    radii = radii
                )

                drawLiquidGlassSurface(
                    backdropState = backdropState,
                    myCoords = myCoords,
                    shaderState = shaderState,
                    renderMode = renderMode,
                    shapes = shapes,
                    radii = radii,
                    count = 1,
                    meltDp = 0f,
                    softDp = 0f,
                    recipe = recipe,
                    dark = isDark,
                    fallbackTint = resolvedTint
                )

                if (sx != 1f || sy != 1f || oxDp != 0f || oyDp != 0f) {
                    val oxPx = oxDp * density
                    val oyPx = oyDp * density
                    withTransform({
                        translate(oxPx, oyPx)
                        scale(sx, sy, Offset(size.width / 2f, size.height / 2f))
                    }) {
                        this@drawWithContent.drawContent()
                    }
                } else {
                    this@drawWithContent.drawContent()
                }
            }
    }

    Box(
        modifier = modifier
            .then(if (onClick != null) Modifier.semantics { role = Role.Button } else Modifier)
            .then(interactiveModifier)
            .then(drawModifier),
        contentAlignment = contentAlignment
    ) {
        CompositionLocalProvider(LocalContentColor provides contentColor) {
            content()
        }
    }
}

/**
 * Draws up to 8 child glass shapes in a single pass so adjacent controls melt together
 * seamlessly when pressed or brought close.
 */
@Composable
fun GlassGroup(
    modifier: Modifier = Modifier,
    spacing: Dp = 10.dp,
    melt: Dp = 10.dp,
    material: GlassMaterial? = null,
    appearance: GlassAppearance? = null,
    tint: Color? = null,
    verticalAlignment: Alignment.Vertical = Alignment.CenterVertically,
    content: @Composable RowScope.() -> Unit
) {
    val backdropState = LocalGlassBackdrop.current
    val theme = LocalGlassTheme.current
    val resolvedMaterial = material ?: theme.material
    val resolvedTint = tint ?: theme.defaultTint
    val renderMode = theme.effectiveRenderMode()
    val isDark = theme.isDark(appearance)

    val groupState = remember(melt) { GlassGroupState(melt.value) }
    val shaderState = remember { GlassShaderState() }
    var groupCoords by remember { mutableStateOf<LayoutCoordinates?>(null) }
    var posTick by remember { mutableLongStateOf(0L) }
    val lastPos = remember { PosCache() }

    val updatedTheme = theme.copy(
        material = resolvedMaterial,
        appearance = appearance ?: theme.appearance,
        defaultTint = resolvedTint
    )

    CompositionLocalProvider(
        LocalGlassGroup provides groupState,
        LocalGlassTheme provides updatedTheme
    ) {
        Row(
            modifier = modifier
                .onGloballyPositioned { coords ->
                    if (groupCoords !== coords) groupCoords = coords
                    if (groupState.groupCoords !== coords) groupState.groupCoords = coords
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
                    groupState.shapeTick
                    @Suppress("UNUSED_EXPRESSION")
                    posTick
                    @Suppress("UNUSED_EXPRESSION")
                    backdropState?.revision

                    val members = groupState.members.values.take(8)
                    if (members.isNotEmpty() && size.width >= 1f && size.height >= 1f) {
                        val shapes = shaderState.shapesBuffer
                        val radii = shaderState.radiiBuffer
                        var minSide = Float.MAX_VALUE
                        var activeGlow: GlassGlow? = null
                        var activeGlowOffset = Offset.Zero

                        members.forEachIndexed { idx, m ->
                            val sx = m.flex?.scaleX?.value ?: 1f
                            val sy = m.flex?.scaleY?.value ?: 1f
                            val oxDp = m.flex?.offsetX?.value ?: 0f
                            val oyDp = m.flex?.offsetY?.value ?: 0f
                            val wDp = (m.boundsPx.width / density) * sx
                            val hDp = (m.boundsPx.height / density) * sy
                            minSide = min(minSide, min(wDp, hDp))
                            val cxDp = m.boundsPx.center.x / density + oxDp
                            val cyDp = m.boundsPx.center.y / density + oyDp
                            fillShapeArrays(idx, cxDp, cyDp, wDp, hDp, m.radius, shapes, radii)
                            val g = m.flex?.light()
                            if (g != null && activeGlow == null) {
                                activeGlow = g
                                activeGlowOffset = Offset(
                                    m.boundsPx.left / density + oxDp,
                                    m.boundsPx.top / density + oyDp
                                )
                            }
                        }

                        val base = GlassRecipe.forMaterial(resolvedMaterial, max(minSide, 20f), isDark, density)
                        val recipe = GlassRecipe.withTintAndGlow(
                            recipe = base,
                            tint = resolvedTint,
                            glowAmount = activeGlow?.amount ?: 0f,
                            glowFill = activeGlow?.fill ?: 0f,
                            glowX = (activeGlow?.xDp ?: 0f) + activeGlowOffset.x,
                            glowY = (activeGlow?.yDp ?: 0f) + activeGlowOffset.y,
                            glowRadius = activeGlow?.radiusDp ?: 40f
                        )

                        drawLiquidGlassSurface(
                            backdropState = backdropState,
                            myCoords = groupCoords,
                            shaderState = shaderState,
                            renderMode = renderMode,
                            shapes = shapes,
                            radii = radii,
                            count = members.size,
                            meltDp = melt.value,
                            softDp = 0f,
                            recipe = recipe,
                            dark = isDark,
                            fallbackTint = resolvedTint
                        )
                    }

                    drawContent()
                },
            horizontalArrangement = Arrangement.spacedBy(spacing),
            verticalAlignment = verticalAlignment,
            content = content
        )
    }
}

@Composable
fun GlassButton(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    material: GlassMaterial? = null,
    appearance: GlassAppearance? = null,
    tint: Color? = null,
    radius: GlassRadius = GlassRadius.Capsule,
    contentPadding: PaddingValues = PaddingValues(horizontal = 20.dp, vertical = 11.dp),
    content: @Composable RowScope.() -> Unit
) {
    GlassSurface(
        modifier = modifier.defaultMinSize(minWidth = 44.dp, minHeight = 44.dp),
        radius = radius,
        material = material,
        appearance = appearance,
        tint = tint,
        interactive = enabled,
        enabled = enabled,
        onClick = onClick
    ) {
        val alpha = if (enabled) 1f else 0.42f
        val color = LocalContentColor.current.copy(alpha = alpha)
        CompositionLocalProvider(LocalContentColor provides color) {
            Row(
                modifier = Modifier.padding(contentPadding),
                horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
                verticalAlignment = Alignment.CenterVertically,
                content = content
            )
        }
    }
}

internal fun fillShapeArrays(
    index: Int,
    centerX: Float,
    centerY: Float,
    widthDp: Float,
    heightDp: Float,
    radius: GlassRadius,
    shapes: FloatArray,
    radii: FloatArray
) {
    val halfW = max(widthDp / 2f, 0.5f)
    val halfH = max(heightDp / 2f, 0.5f)
    val most = min(halfW, halfH)
    val base = index * 4
    shapes[base] = centerX
    shapes[base + 1] = centerY
    shapes[base + 2] = halfW
    shapes[base + 3] = halfH

    when (radius) {
        GlassRadius.Capsule -> {
            radii[base] = most
            radii[base + 1] = most
            radii[base + 2] = most
            radii[base + 3] = most
        }
        is GlassRadius.Uniform -> {
            val r = min(radius.dp, most)
            radii[base] = r
            radii[base + 1] = r
            radii[base + 2] = r
            radii[base + 3] = r
        }
        is GlassRadius.Corners -> {
            radii[base] = min(radius.topLeftDp, most)
            radii[base + 1] = min(radius.topRightDp, most)
            radii[base + 2] = min(radius.bottomRightDp, most)
            radii[base + 3] = min(radius.bottomLeftDp, most)
        }
    }
}

internal fun DrawScope.drawLiquidGlassSurface(
    backdropState: GlassBackdropState?,
    myCoords: LayoutCoordinates?,
    shaderState: GlassShaderState,
    renderMode: GlassRenderMode,
    shapes: FloatArray,
    radii: FloatArray,
    count: Int,
    meltDp: Float,
    softDp: Float,
    recipe: FloatArray,
    dark: Boolean,
    fallbackTint: Color?
) {
    val safeCount = count.coerceIn(0, 8)
    if (safeCount == 0) return

    val outsetPx = ceil(GlassRecipe.outset(recipe).coerceIn(4f, 24f) * density)
    var minX = Float.MAX_VALUE
    var minY = Float.MAX_VALUE
    var maxX = -Float.MAX_VALUE
    var maxY = -Float.MAX_VALUE
    for (i in 0 until safeCount) {
        val base = i * 4
        val cxPx = shapes[base] * density
        val cyPx = shapes[base + 1] * density
        val hwPx = shapes[base + 2] * density
        val hhPx = shapes[base + 3] * density
        minX = min(minX, cxPx - hwPx - outsetPx)
        minY = min(minY, cyPx - hhPx - outsetPx)
        maxX = max(maxX, cxPx + hwPx + outsetPx)
        maxY = max(maxY, cyPx + hhPx + outsetPx)
    }

    val backdropCoords = backdropState?.coordinates
    val bdW = backdropState?.sizePx?.width ?: 0f
    val bdH = backdropState?.sizePx?.height ?: 0f
    val hasCoords =
        backdropState != null &&
            bdW >= 1f &&
            bdH >= 1f &&
            backdropCoords != null &&
            backdropCoords.isAttached &&
            myCoords != null &&
            myCoords.isAttached

    val bmp = backdropState?.bitmap
    val blurredBmp = backdropState?.blurredBitmap
    if (renderMode == GlassRenderMode.Shader &&
        Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
        hasCoords &&
        bmp != null &&
        blurredBmp != null
    ) {
        val offsetInBackdrop = backdropCoords!!.localPositionOf(myCoords!!, Offset.Zero)
        if (offsetInBackdrop.x + maxX < 0f ||
            offsetInBackdrop.x + minX > bdW ||
            offsetInBackdrop.y + maxY < 0f ||
            offsetInBackdrop.y + minY > bdH
        ) {
            return
        }

        val shader = shaderState.bindBackdrops(bmp, blurredBmp)
        if (shader != null) {
            val invBdW = 1f / bdW.coerceAtLeast(1f)
            val invBdH = 1f / bdH.coerceAtLeast(1f)

            GlassShader.bindUniforms(
                shader = shader,
                density = density,
                backdropOffsetX = offsetInBackdrop.x,
                backdropOffsetY = offsetInBackdrop.y,
                backdropScaleX = bmp.width.toFloat() * invBdW,
                backdropScaleY = bmp.height.toFloat() * invBdH,
                backdropBmpW = bmp.width.toFloat(),
                backdropBmpH = bmp.height.toFloat(),
                blurredScaleX = blurredBmp.width.toFloat() * invBdW,
                blurredScaleY = blurredBmp.height.toFloat() * invBdH,
                blurredBmpW = blurredBmp.width.toFloat(),
                blurredBmpH = blurredBmp.height.toFloat(),
                shapesDp = shapes,
                radiiDp = radii,
                count = safeCount,
                meltDp = meltDp,
                softDp = softDp,
                recipe = recipe,
                dark = dark
            )

            drawIntoCanvas { canvas ->
                canvas.nativeCanvas.drawRect(minX, minY, maxX, maxY, shaderState.paint)
            }
            return
        }
    }

    val blurred = backdropState?.blurredImageBitmap
    val useBlur = renderMode != GlassRenderMode.Lite && hasCoords && blurred != null
    val offsetInBackdrop = if (useBlur) backdropCoords!!.localPositionOf(myCoords!!, Offset.Zero) else Offset.Zero

    for (i in 0 until safeCount) {
        val base = i * 4
        val cxPx = shapes[base] * density
        val cyPx = shapes[base + 1] * density
        val hwPx = shapes[base + 2] * density
        val hhPx = shapes[base + 3] * density
        val left = cxPx - hwPx
        val top = cyPx - hhPx
        val right = cxPx + hwPx
        val bottom = cyPx + hhPx
        val path = Path().apply {
            addRoundRect(
                RoundRect(
                    left = left,
                    top = top,
                    right = right,
                    bottom = bottom,
                    topLeftCornerRadius = CornerRadius(radii[base] * density, radii[base] * density),
                    topRightCornerRadius = CornerRadius(radii[base + 1] * density, radii[base + 1] * density),
                    bottomRightCornerRadius = CornerRadius(radii[base + 2] * density, radii[base + 2] * density),
                    bottomLeftCornerRadius = CornerRadius(radii[base + 3] * density, radii[base + 3] * density)
                )
            )
        }

        if (useBlur && blurred != null) {
            val bw = blurred.width
            val bh = blurred.height
            val dstW = (right - left).roundToInt()
            val dstH = (bottom - top).roundToInt()
            if (dstW >= 1 && dstH >= 1 &&
                offsetInBackdrop.x + right >= 0f &&
                offsetInBackdrop.x + left <= bdW &&
                offsetInBackdrop.y + bottom >= 0f &&
                offsetInBackdrop.y + top <= bdH
            ) {
                val srcL = ((offsetInBackdrop.x + left) * bw / bdW).roundToInt().coerceIn(0, bw - 1)
                val srcT = ((offsetInBackdrop.y + top) * bh / bdH).roundToInt().coerceIn(0, bh - 1)
                val srcR = ((offsetInBackdrop.x + right) * bw / bdW).roundToInt().coerceIn(srcL + 1, bw)
                val srcB = ((offsetInBackdrop.y + bottom) * bh / bdH).roundToInt().coerceIn(srcT + 1, bh)
                clipPath(path) {
                    drawImage(
                        image = blurred,
                        srcOffset = IntOffset(srcL, srcT),
                        srcSize = IntSize(srcR - srcL, srcB - srcT),
                        dstOffset = IntOffset(left.roundToInt(), top.roundToInt()),
                        dstSize = IntSize(dstW, dstH)
                    )
                }
            }
        }

        drawFallbackOverlay(path, dark, fallbackTint, hasBlur = useBlur)
    }
}

private fun DrawScope.drawFallbackOverlay(
    path: Path,
    dark: Boolean,
    tint: Color?,
    hasBlur: Boolean
) {
    val baseColor = when {
        hasBlur && dark -> Color(0x661C1E24)
        hasBlur -> Color(0x66F8FAFC)
        dark -> Color(0x8C1C1E24)
        else -> Color(0x9EF8FAFC)
    }
    drawPath(path, baseColor)
    if (tint != null && tint.alpha > 0f) {
        drawPath(path, tint.copy(alpha = 0.28f))
    }
    val highlight = Brush.verticalGradient(
        colors = listOf(
            Color.White.copy(alpha = if (dark) 0.28f else 0.72f),
            Color.Transparent,
            Color.White.copy(alpha = if (dark) 0.12f else 0.26f)
        )
    )
    drawPath(path, brush = highlight, style = Stroke(width = 1.2f * density))
}
