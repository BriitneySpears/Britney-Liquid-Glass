package com.glasshq.liquidglass.engine

import android.view.Choreographer
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.layer.GraphicsLayer
import androidx.compose.ui.graphics.layer.drawLayer
import androidx.compose.ui.graphics.rememberGraphicsLayer
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.onGloballyPositioned

@Stable
class GlassBackdropState(
    val layer: GraphicsLayer
) {
    var coordinates: LayoutCoordinates? by mutableStateOf(null)
        internal set

    var sizePx: Size by mutableStateOf(Size.Zero)
        internal set

    var revision: Long by mutableLongStateOf(0L)
        private set

    private var bumpScheduled = false
    private var disposed = false

    private val frameCallback = Choreographer.FrameCallback {
        bumpScheduled = false
        if (!disposed) {
            revision++
        }
    }

    internal fun notifyBackdropDrawn() {
        if (disposed || bumpScheduled) return
        bumpScheduled = true
        Choreographer.getInstance().postFrameCallback(frameCallback)
    }

    internal fun dispose() {
        disposed = true
        if (bumpScheduled) {
            bumpScheduled = false
            Choreographer.getInstance().removeFrameCallback(frameCallback)
        }
    }

    /** Call immediately during continuous animations or scroll if needed. */
    fun invalidateGlass() {
        if (!disposed) {
            revision++
        }
    }
}

@Stable
data class GlassThemeConfig(
    val material: GlassMaterial = GlassMaterial.Regular,
    val appearance: GlassAppearance = GlassAppearance.Auto,
    val systemDark: Boolean = false,
    val defaultTint: Color? = null
) {
    fun isDark(overrideAppearance: GlassAppearance? = null): Boolean {
        return when (overrideAppearance ?: appearance) {
            GlassAppearance.Dark -> true
            GlassAppearance.Light -> false
            GlassAppearance.Auto -> systemDark
        }
    }
}

val LocalGlassBackdrop = compositionLocalOf<GlassBackdropState?> { null }
val LocalGlassTheme = compositionLocalOf { GlassThemeConfig() }

/**
 * Captures the backdrop into a GPU `GraphicsLayer` with zero CPU readback,
 * then provides it to all Liquid Glass surfaces drawn inside [content].
 */
@Composable
fun GlassBackdropHost(
    modifier: Modifier = Modifier,
    theme: GlassThemeConfig = GlassThemeConfig(),
    backdrop: @Composable BoxScope.() -> Unit,
    content: @Composable BoxScope.() -> Unit
) {
    val backdropLayer = rememberGraphicsLayer()
    val state = remember(backdropLayer) { GlassBackdropState(backdropLayer) }

    DisposableEffect(state) {
        onDispose { state.dispose() }
    }

    Box(modifier = modifier) {
        // Dedicated graphicsLayer isolates backdrop redraws from foreground glass invalidations.
        Box(
            modifier = Modifier
                .fillMaxSize()
                .graphicsLayer()
                .onGloballyPositioned { coords ->
                    if (state.coordinates !== coords) {
                        state.coordinates = coords
                    }
                    val newSize = Size(coords.size.width.toFloat(), coords.size.height.toFloat())
                    if (state.sizePx != newSize) {
                        state.sizePx = newSize
                    }
                }
                .drawWithContent {
                    backdropLayer.record {
                        this@drawWithContent.drawContent()
                    }
                    drawLayer(backdropLayer)
                    state.notifyBackdropDrawn()
                }
        ) {
            backdrop()
        }

        // Dedicated graphicsLayer prevents foreground child invalidations from dirtying backdrop.
        Box(
            modifier = Modifier
                .fillMaxSize()
                .graphicsLayer()
        ) {
            CompositionLocalProvider(
                LocalGlassBackdrop provides state,
                LocalGlassTheme provides theme
            ) {
                content()
            }
        }
    }
}
