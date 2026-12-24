package com.glasshq.liquidglass.engine

import android.graphics.RenderEffect as PlatformRenderEffect
import android.graphics.RuntimeShader
import android.graphics.Shader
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
import androidx.compose.ui.graphics.asComposeRenderEffect
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.layer.drawLayer
import androidx.compose.ui.graphics.rememberGraphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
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
 * (or blurred/translucent glass fallback on older Android versions).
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

    val glassLayer = rememberGraphicsLayer()
    val runtimeShader = remember {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            RuntimeShader(GlassShader.LIQUID_GLASS_AGSL)
        } else null
    }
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

    // When inside a GlassGroup, the group draws our melted glass shape; we only update our flex/bounds & draw content.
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

                val shapes = FloatArray(8 * 4)
                val radii = FloatArray(8 * 4)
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
                    glassLayer = glassLayer,
                    runtimeShader = runtimeShader,
                    shapes = shapes,
                    radii = radii,
                    count = 1,
                    meltDp = 0f,
                    softDp = 0f,
                    recipe = recipe,
                    dark = isDark,
                    fallbackTint = resolvedTint,
                    fallbackRadius = radius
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
            .graphicsLayer()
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
    val isDark = theme.isDark(appearance)

    val groupState = remember(melt) { GlassGroupState(melt.value) }
    val glassLayer = rememberGraphicsLayer()
    val runtimeShader = remember {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            RuntimeShader(GlassShader.LIQUID_GLASS_AGSL)
        } else null
    }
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
                .graphicsLayer()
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
                        val shapes = FloatArray(8 * 4)
                        val radii = FloatArray(8 * 4)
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
                            glassLayer = glassLayer,
                            runtimeShader = runtimeShader,
                            shapes = shapes,
                            radii = radii,
                            count = members.size,
                            meltDp = melt.value,
                            softDp = 0f,
                            recipe = recipe,
                            dark = isDark,
                            fallbackTint = resolvedTint,
                            fallbackRadius = GlassRadius.Capsule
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
        modifier = modifier
            .defaultMinSize(minWidth = 44.dp, minHeight = 44.dp)
            .let { if (!enabled) it else it },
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
    glassLayer: androidx.compose.ui.graphics.layer.GraphicsLayer,
    runtimeShader: RuntimeShader?,
    shapes: FloatArray,
    radii: FloatArray,
    count: Int,
    meltDp: Float,
    softDp: Float,
    recipe: FloatArray,
    dark: Boolean,
    fallbackTint: Color?,
    fallbackRadius: GlassRadius
) {
    val backdropCoords = backdropState?.coordinates
    val canSampleBackdrop =
        backdropState != null &&
            backdropState.sizePx.width >= 1f &&
            backdropState.sizePx.height >= 1f &&
            backdropCoords != null &&
            backdropCoords.isAttached &&
            myCoords != null &&
            myCoords.isAttached

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && runtimeShader != null && canSampleBackdrop) {
        val offsetInBackdrop = backdropCoords!!.localPositionOf(myCoords!!, Offset.Zero)
        val marginDp = max(GlassRecipe.outset(recipe), min(GlassRecipe.reach(recipe), 72f)).coerceIn(8f, 72f)
        val marginPx = ceil(marginDp * density)
        val bdW = backdropState!!.sizePx.width
        val bdH = backdropState.sizePx.height
        if (offsetInBackdrop.x + size.width + marginPx < 0f ||
            offsetInBackdrop.x - marginPx > bdW ||
            offsetInBackdrop.y + size.height + marginPx < 0f ||
            offsetInBackdrop.y - marginPx > bdH
        ) {
            return
        }

        val expandedW = (size.width + 2f * marginPx).roundToInt().coerceAtLeast(1)
        val expandedH = (size.height + 2f * marginPx).roundToInt().coerceAtLeast(1)

        glassLayer.record(size = IntSize(expandedW, expandedH)) {
            translate(
                left = marginPx - offsetInBackdrop.x,
                top = marginPx - offsetInBackdrop.y
            ) {
                drawLayer(backdropState.layer)
            }
        }

        val bdLeft = marginPx - offsetInBackdrop.x
        val bdTop = marginPx - offsetInBackdrop.y
        val bdRight = bdLeft + bdW.coerceAtLeast(1f)
        val bdBottom = bdTop + bdH.coerceAtLeast(1f)

        GlassShader.bindUniforms(
            shader = runtimeShader,
            density = density,
            marginPx = marginPx,
            backdropBoundsPx = floatArrayOf(bdLeft, bdTop, bdRight, bdBottom),
            shapesDp = shapes,
            radiiDp = radii,
            count = count,
            meltDp = meltDp,
            softDp = softDp,
            recipe = recipe,
            dark = dark
        )

        glassLayer.renderEffect = PlatformRenderEffect
            .createRuntimeShaderEffect(runtimeShader, "uBackdrop")
            .asComposeRenderEffect()

        translate(left = -marginPx, top = -marginPx) {
            drawLayer(glassLayer)
        }
    } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && canSampleBackdrop) {
        // Android 12 (API 31-32): Real backdrop RenderEffect blur + highlights + rim
        val offsetInBackdrop = backdropCoords!!.localPositionOf(myCoords!!, Offset.Zero)
        val bdW = backdropState!!.sizePx.width
        val bdH = backdropState.sizePx.height
        if (offsetInBackdrop.x + size.width < 0f ||
            offsetInBackdrop.x > bdW ||
            offsetInBackdrop.y + size.height < 0f ||
            offsetInBackdrop.y > bdH
        ) {
            return
        }

        val blurPx = max(recipe[GlassRecipe.FILL_BLUR], recipe[GlassRecipe.BLUR]) * density
        val w = size.width.roundToInt().coerceAtLeast(1)
        val h = size.height.roundToInt().coerceAtLeast(1)
        val path = buildRoundedPath(size, fallbackRadius, density)

        glassLayer.record(size = IntSize(w, h)) {
            translate(left = -offsetInBackdrop.x, top = -offsetInBackdrop.y) {
                drawLayer(backdropState.layer)
            }
        }
        glassLayer.renderEffect = if (blurPx > 0.5f) {
            PlatformRenderEffect
                .createBlurEffect(blurPx, blurPx, Shader.TileMode.CLAMP)
                .asComposeRenderEffect()
        } else {
            null
        }
        clipPath(path) {
            drawLayer(glassLayer)
        }
        drawFallbackOverlay(path, dark, fallbackTint)
    } else {
        // Android 9-11 fallback
        val path = buildRoundedPath(size, fallbackRadius, density)
        drawFallbackOverlay(path, dark, fallbackTint)
    }
}

private fun buildRoundedPath(size: Size, radius: GlassRadius, density: Float): Path {
    val maxR = min(size.width, size.height) / 2f
    val (tl, tr, br, bl) = when (radius) {
        GlassRadius.Capsule -> listOf(maxR, maxR, maxR, maxR)
        is GlassRadius.Uniform -> {
            val r = min(radius.dp * density, maxR)
            listOf(r, r, r, r)
        }
        is GlassRadius.Corners -> listOf(
            min(radius.topLeftDp * density, maxR),
            min(radius.topRightDp * density, maxR),
            min(radius.bottomRightDp * density, maxR),
            min(radius.bottomLeftDp * density, maxR)
        )
    }
    return Path().apply {
        addRoundRect(
            RoundRect(
                left = 0f,
                top = 0f,
                right = size.width,
                bottom = size.height,
                topLeftCornerRadius = CornerRadius(tl, tl),
                topRightCornerRadius = CornerRadius(tr, tr),
                bottomRightCornerRadius = CornerRadius(br, br),
                bottomLeftCornerRadius = CornerRadius(bl, bl)
            )
        )
    }
}

private fun DrawScope.drawFallbackOverlay(path: Path, dark: Boolean, tint: Color?) {
    val baseColor = if (dark) Color(0x881C1E24) else Color(0x99F8FAFC)
    drawPath(path, baseColor)
    if (tint != null && tint.alpha > 0f) {
        drawPath(path, tint.copy(alpha = 0.28f))
    }
    val highlight = Brush.verticalGradient(
        colors = listOf(
            Color.White.copy(alpha = if (dark) 0.26f else 0.65f),
            Color.Transparent,
            Color.White.copy(alpha = if (dark) 0.10f else 0.22f)
        )
    )
    drawPath(path, brush = highlight, style = Stroke(width = 1.2f * density))
}
