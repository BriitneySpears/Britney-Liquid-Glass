package com.glasshq.liquidglass.engine

import android.graphics.Bitmap
import android.os.Build
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.layer.drawLayer
import androidx.compose.ui.graphics.rememberGraphicsLayer
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.onGloballyPositioned
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

@Stable
class GlassBackdropState {
    var coordinates: LayoutCoordinates? by mutableStateOf(null)
        internal set

    var sizePx: Size by mutableStateOf(Size.Zero)
        internal set

    /** Immutable ARGB_8888 snapshot for flicker-free AGSL `BitmapShader` sampling. */
    var bitmap: Bitmap? by mutableStateOf(null)
        internal set

    /** Pre-blurred tiny ARGB_8888 bitmap for O(1) AGSL `uBlurred` sampling. */
    var blurredBitmap: Bitmap? by mutableStateOf(null)
        internal set

    /** Pre-blurred tiny snapshot for smooth `Blur` mode and Android 9–12 fallback. */
    var blurredImageBitmap: ImageBitmap? by mutableStateOf(null)
        internal set

    /** Incremented only when [bitmap] or [blurredImageBitmap] actually updates. */
    var revision: Long by mutableLongStateOf(0L)
        internal set

    /** Requests a fresh one-shot snapshot if an app manually updates its static backdrop. */
    var manualCaptureTick: Long by mutableLongStateOf(0L)
        private set

    fun invalidateGlass() {
        manualCaptureTick++
    }
}

@Stable
data class GlassThemeConfig(
    val material: GlassMaterial = GlassMaterial.Regular,
    val appearance: GlassAppearance = GlassAppearance.Auto,
    val systemDark: Boolean = false,
    val defaultTint: Color? = null,
    val renderMode: GlassRenderMode = GlassRenderMode.Auto
) {
    fun isDark(overrideAppearance: GlassAppearance? = null): Boolean {
        return when (overrideAppearance ?: appearance) {
            GlassAppearance.Dark -> true
            GlassAppearance.Light -> false
            GlassAppearance.Auto -> systemDark
        }
    }

    fun effectiveRenderMode(): GlassRenderMode {
        return when (renderMode) {
            GlassRenderMode.Auto -> {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    GlassRenderMode.Shader
                } else {
                    GlassRenderMode.Blur
                }
            }
            else -> renderMode
        }
    }
}

val LocalGlassBackdrop = compositionLocalOf<GlassBackdropState?> { null }
val LocalGlassTheme = compositionLocalOf { GlassThemeConfig() }

/**
 * Provides a flicker-free immutable backdrop snapshot to all Liquid Glass surfaces inside [content].
 *
 * Unlike nested `GraphicsLayer.record` + `RenderEffect` feedback loops, static backdrops are
 * captured **once** per [captureKey] or size change into a downscaled `ARGB_8888` bitmap.
 * For continuously animated backdrops, pass a ring-buffered [externalBitmap] and [externalRevision].
 */
@Composable
fun GlassBackdropHost(
    modifier: Modifier = Modifier,
    theme: GlassThemeConfig = GlassThemeConfig(),
    captureKey: Any? = null,
    externalBitmap: Bitmap? = null,
    externalRevision: Long = 0L,
    backdrop: @Composable BoxScope.() -> Unit,
    content: @Composable BoxScope.() -> Unit
) {
    val captureLayer = rememberGraphicsLayer()
    val state = remember { GlassBackdropState() }
    val blurScratch = remember { BlurScratch() }
    var recordRequested by remember { mutableStateOf(true) }

    // Trigger a one-shot capture whenever static backdrop inputs change.
    LaunchedEffect(captureKey, state.sizePx, state.manualCaptureTick, externalBitmap == null) {
        if (externalBitmap != null) {
            recordRequested = false
            return@LaunchedEffect
        }
        if (state.sizePx.width < 1f || state.sizePx.height < 1f) return@LaunchedEffect

        recordRequested = true
        // Wait two frames so layout and drawable painters finish rendering into captureLayer.
        withFrameNanos { }
        withFrameNanos { }

        val rawBitmap = try {
            captureLayer.toImageBitmap().asAndroidBitmap()
        } catch (_: Throwable) {
            null
        }
        recordRequested = false

        if (rawBitmap != null) {
            val (sharp, blurredBmp, blurredImg) = withContext(Dispatchers.Default) {
                val sharpBmp = prepareBackdropBitmap(rawBitmap, maxDimension = 480)
                val blurBmp = createBlurredSnapshot(sharpBmp, targetWidth = 128, radius = 4, passes = 3, scratch = blurScratch)
                Triple(sharpBmp, blurBmp, blurBmp.asImageBitmap())
            }
            state.bitmap = sharp
            state.blurredBitmap = blurredBmp
            state.blurredImageBitmap = blurredImg
            state.revision++
        }
    }

    // For animated external bitmaps (e.g. Moving backdrop), publish directly with zero readback.
    LaunchedEffect(externalBitmap, externalRevision) {
        val bmp = externalBitmap ?: return@LaunchedEffect
        recordRequested = false
        val (blurBmp, blurImg) = withContext(Dispatchers.Default) {
            val b = createBlurredSnapshot(bmp, targetWidth = 96, radius = 3, passes = 2, scratch = blurScratch)
            b to b.asImageBitmap()
        }
        state.bitmap = bmp
        state.blurredBitmap = blurBmp
        state.blurredImageBitmap = blurImg
        state.revision++
    }

    Box(modifier = modifier) {
        Box(
            modifier = Modifier
                .fillMaxSize()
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
                    if (externalBitmap == null && recordRequested && size.width >= 1f && size.height >= 1f) {
                        captureLayer.record {
                            this@drawWithContent.drawContent()
                        }
                        drawLayer(captureLayer)
                    } else {
                        drawContent()
                    }
                }
        ) {
            backdrop()
        }

        Box(modifier = Modifier.fillMaxSize()) {
            CompositionLocalProvider(
                LocalGlassBackdrop provides state,
                LocalGlassTheme provides theme
            ) {
                content()
            }
        }
    }
}

private fun prepareBackdropBitmap(src: Bitmap, maxDimension: Int): Bitmap {
    val soft = if (src.config == Bitmap.Config.HARDWARE) {
        src.copy(Bitmap.Config.ARGB_8888, false) ?: src
    } else if (src.config != Bitmap.Config.ARGB_8888) {
        src.copy(Bitmap.Config.ARGB_8888, false) ?: src
    } else {
        src
    }
    val maxSide = max(soft.width, soft.height)
    if (maxSide <= maxDimension) {
        // Make an independent immutable copy so Skia never shares mutable backing storage.
        return soft.copy(Bitmap.Config.ARGB_8888, false) ?: soft
    }
    val scale = maxDimension.toFloat() / maxSide.toFloat()
    val w = max(1, (soft.width * scale).roundToInt())
    val h = max(1, (soft.height * scale).roundToInt())
    return Bitmap.createScaledBitmap(soft, w, h, true)
}

private class BlurScratch {
    var pixels: IntArray = IntArray(0)
    var temp: IntArray = IntArray(0)

    fun ensure(size: Int) {
        if (pixels.size < size) {
            pixels = IntArray(size)
            temp = IntArray(size)
        }
    }
}

private fun createBlurredSnapshot(
    src: Bitmap,
    targetWidth: Int,
    radius: Int,
    passes: Int = 3,
    scratch: BlurScratch
): Bitmap {
    val aspect = if (src.width > 0) src.height.toFloat() / src.width.toFloat() else 1f
    val w = targetWidth.coerceIn(16, max(16, src.width))
    val h = (w * aspect).roundToInt().coerceIn(16, 260)
    val scaled = Bitmap.createScaledBitmap(src, w, h, true)
    val work = if (scaled.config == Bitmap.Config.ARGB_8888 && scaled.isMutable) {
        scaled
    } else {
        scaled.copy(Bitmap.Config.ARGB_8888, true) ?: return scaled
    }

    val total = w * h
    synchronized(scratch) {
        scratch.ensure(total)
        val pixels = scratch.pixels
        val temp = scratch.temp
        work.getPixels(pixels, 0, w, 0, 0, w, h)

        repeat(passes.coerceAtLeast(1)) {
            boxBlurHorizontal(pixels, temp, w, h, radius)
            boxBlurVertical(temp, pixels, w, h, radius)
        }

        work.setPixels(pixels, 0, w, 0, 0, w, h)
    }
    return work
}

/** Exact O(w * h) sliding-window horizontal box blur with clamped edges. */
private fun boxBlurHorizontal(src: IntArray, dst: IntArray, w: Int, h: Int, radius: Int) {
    val count = radius * 2 + 1
    val maxX = w - 1
    for (y in 0 until h) {
        val row = y * w
        var rSum = 0
        var gSum = 0
        var bSum = 0
        for (k in -radius..radius) {
            val c = src[row + k.coerceIn(0, maxX)]
            rSum += (c shr 16) and 0xFF
            gSum += (c shr 8) and 0xFF
            bSum += c and 0xFF
        }
        for (x in 0 until w) {
            dst[row + x] = (0xFF shl 24) or ((rSum / count) shl 16) or ((gSum / count) shl 8) or (bSum / count)
            val outPx = src[row + max(0, x - radius)]
            val inPx = src[row + min(maxX, x + radius + 1)]
            rSum += ((inPx shr 16) and 0xFF) - ((outPx shr 16) and 0xFF)
            gSum += ((inPx shr 8) and 0xFF) - ((outPx shr 8) and 0xFF)
            bSum += (inPx and 0xFF) - (outPx and 0xFF)
        }
    }
}

/** Exact O(w * h) sliding-window vertical box blur with clamped edges. */
private fun boxBlurVertical(src: IntArray, dst: IntArray, w: Int, h: Int, radius: Int) {
    val count = radius * 2 + 1
    val maxY = h - 1
    for (x in 0 until w) {
        var rSum = 0
        var gSum = 0
        var bSum = 0
        for (k in -radius..radius) {
            val c = src[k.coerceIn(0, maxY) * w + x]
            rSum += (c shr 16) and 0xFF
            gSum += (c shr 8) and 0xFF
            bSum += c and 0xFF
        }
        for (y in 0 until h) {
            dst[y * w + x] = (0xFF shl 24) or ((rSum / count) shl 16) or ((gSum / count) shl 8) or (bSum / count)
            val outPx = src[max(0, y - radius) * w + x]
            val inPx = src[min(maxY, y + radius + 1) * w + x]
            rSum += ((inPx shr 16) and 0xFF) - ((outPx shr 16) and 0xFF)
            gSum += ((inPx shr 8) and 0xFF) - ((outPx shr 8) and 0xFF)
            bSum += (inPx and 0xFF) - (outPx and 0xFF)
        }
    }
}
