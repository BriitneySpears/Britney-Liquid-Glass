package com.glasshq.liquidglass.engine

import android.os.Handler
import android.os.Looper
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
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

    private val handler = Handler(Looper.getMainLooper())
    private var bumpScheduled = false

    internal fun notifyBackdropDrawn() {
        if (bumpScheduled) return
        bumpScheduled = true
        handler.post {
            bumpScheduled = false
            revision++
        }
    }

    /** Call immediately during continuous animations or scroll if needed. */
    fun invalidateGlass() {
        revision++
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

    Box(modifier = modifier) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .onGloballyPositioned { coords ->
                    state.coordinates = coords
                    state.sizePx = Size(coords.size.width.toFloat(), coords.size.height.toFloat())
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

        CompositionLocalProvider(
            LocalGlassBackdrop provides state,
            LocalGlassTheme provides theme
        ) {
            content()
        }
    }
}
