package com.glasshq.liquidglass.engine

import androidx.compose.ui.graphics.Color
import kotlin.math.PI
import kotlin.math.ceil
import kotlin.math.max
import kotlin.math.min

enum class GlassMaterial {
    Regular,
    Clear,
    Lens,
    Knob,
    Thumb
}

enum class GlassAppearance {
    Auto,
    Light,
    Dark
}

sealed interface GlassRadius {
    data object Capsule : GlassRadius
    data class Uniform(val dp: Float) : GlassRadius
    data class Corners(
        val topLeftDp: Float,
        val topRightDp: Float,
        val bottomRightDp: Float,
        val bottomLeftDp: Float
    ) : GlassRadius
}

/**
 * Apple's glass recipes ported directly from `packages/liquid-glass/src/optics/recipe.ts`.
 * Lengths are in dp (iOS points).
 */
object GlassRecipe {
    const val LENGTH = 71

    const val INNER_AMOUNT = 0
    const val INNER_HEIGHT = 1
    const val OUTER_AMOUNT = 2
    const val OUTER_HEIGHT = 3
    const val OUTER_OPACITY = 4
    const val BLUR = 5
    const val BLUR_DEPTH = 6
    const val BLUR_AT_0 = 7
    const val BLUR_AT_1 = 8
    const val BLUR_AT_2 = 9
    const val BLUR_AT_3 = 10
    const val FILL_BLUR = 11
    const val FILL_DARKEN = 12
    const val FILL_LIGHTEN = 13
    const val FILL_NORMAL = 14
    const val FACE_WHITE = 15
    const val FACE_BLACK = 16
    const val FACE_SATURATION = 17
    const val FACE_VEIL = 18
    const val MAX_LUMA = 19
    const val BLEED = 20
    const val BLEED_BLUR = 21
    const val BLEED_OPACITY = 22
    const val BLEED_WHITE = 23
    const val BLEED_BLACK = 24
    const val BLEED_SATURATION = 25
    const val BLEED_DARKENS = 26
    const val OVALIZATION = 27
    const val RING_WIDTH = 28
    const val RING_BLUR = 29
    const val RING_OFFSET = 30
    const val RING_OPACITY = 31
    const val RING_MASK = 32
    const val SHADOW_OPACITY = 33
    const val SHADOW_RADIUS = 34
    const val SHADOW_OFFSET = 35
    const val SHADOW_RED = 36
    const val SHADOW_GREEN = 37
    const val SHADOW_BLUE = 38
    const val SHADOW_ALPHA = 39
    const val RIM_AMOUNT = 40
    const val RIM_HEIGHT = 41
    const val RIM_SPREAD = 42
    const val RIM_OFFSET = 43
    const val RIM_BIAS = 44
    const val HIGHLIGHT = 45
    const val HIGHLIGHT_SPREAD = 46
    const val HIGHLIGHT_SATURATION = 47
    const val HIGHLIGHT_GAIN = 48
    const val HIGHLIGHT_LIFT = 49
    const val FRINGE = 50
    const val FRINGE_ANGLE = 51
    const val FRINGE_BAND = 52
    const val WARP_AMOUNT = 53
    const val WARP_HEIGHT = 54
    const val LABEL_AMOUNT = 55
    const val LABEL_HEIGHT = 56
    const val CONTENT_AMOUNT = 57
    const val CONTENT_HEIGHT = 58
    const val TINT_RED = 59
    const val TINT_GREEN = 60
    const val TINT_BLUE = 61
    const val TINT_AMOUNT = 62
    const val GLOW_GAIN = 63
    const val GLOW = 64
    const val GLOW_FILL = 65
    const val GLOW_X = 66
    const val GLOW_Y = 67
    const val GLOW_RADIUS = 68
    const val OPACITY = 69
    const val SHARP = 70

    private val PIf = PI.toFloat()

    private fun clamp01(value: Float) = min(1f, max(0f, value))
    private fun lerp(a: Float, b: Float, t: Float) = a + (b - a) * t

    private fun none(): FloatArray = FloatArray(LENGTH).apply {
        this[INNER_HEIGHT] = 1f
        this[OUTER_HEIGHT] = 1f
        this[BLUR_DEPTH] = -10f
        this[BLUR_AT_0] = 1f
        this[BLUR_AT_1] = 1f
        this[BLUR_AT_2] = 1f
        this[BLUR_AT_3] = 1f
        this[FACE_WHITE] = 1f
        this[FACE_SATURATION] = 1f
        this[MAX_LUMA] = 1f
        this[BLEED_WHITE] = 1f
        this[BLEED_SATURATION] = 1f
        this[RING_BLUR] = 1f
        this[RING_MASK] = 1f
        this[SHADOW_RADIUS] = 1f
        this[SHADOW_OFFSET] = 8f
        this[SHADOW_ALPHA] = 1f
        this[RIM_AMOUNT] = 0.4f
        this[RIM_SPREAD] = (5f * PIf) / 12f
        this[HIGHLIGHT_SPREAD] = (80f * PIf) / 180f
        this[HIGHLIGHT_SATURATION] = 1.1765f
        this[HIGHLIGHT_GAIN] = 0.9118f
        this[HIGHLIGHT_LIFT] = 0.1471f
        this[FRINGE_ANGLE] = PIf / 2f
        this[FRINGE_BAND] = 1f
        this[WARP_HEIGHT] = 1f
        this[CONTENT_HEIGHT] = 1f
        this[GLOW_GAIN] = 1.67f
        this[OPACITY] = 1f
        this[SHARP] = 1f
    }

    private fun applyRim(r: FloatArray, pixelRatio: Float) {
        val pixel = 1f / max(pixelRatio, 1f)
        if (pixel < 0.5f) {
            r[RIM_HEIGHT] = 1.6f * pixel
            r[RIM_OFFSET] = -1.6f * pixel
            r[RIM_BIAS] = -0.3f
        } else {
            r[RIM_HEIGHT] = pixel
            r[RIM_OFFSET] = -pixel
            r[RIM_BIAS] = -0.25f
        }
    }

    private fun highlightSpread(side: Float) =
        lerp((80f * PIf) / 180f, PIf / 2f, clamp01((side - 96f) / 96f))

    fun regular(side: Float, dark: Boolean, pixelRatio: Float): FloatArray = none().apply {
        val large = clamp01((side - 64f) / 96f)
        applyRim(this, pixelRatio)
        this[INNER_AMOUNT] = -min(side / 2f, 60f)
        this[INNER_HEIGHT] = min(side / 4f, 20f)
        this[OUTER_AMOUNT] = max(16f, side / 4f)
        this[OUTER_HEIGHT] = max(16f, side / 5f)
        this[OUTER_OPACITY] = 0.6f
        this[BLUR] = 5f
        this[BLUR_DEPTH] = -side / 2f
        this[BLUR_AT_0] = 0.8f * large
        this[BLUR_AT_1] = 0.4f * large
        this[BLUR_AT_2] = 0.5f
        this[BLUR_AT_3] = 1f
        this[FILL_BLUR] = 8f
        this[FILL_DARKEN] = if (dark) 0.9f else 0f
        this[FILL_LIGHTEN] = if (dark) 0f else 0.9f
        this[FILL_NORMAL] = 0.5f
        this[FACE_WHITE] = if (dark) 1.125f else 1.03f
        this[FACE_BLACK] = if (dark) 0.125f else 0.4f
        this[FACE_SATURATION] = if (dark) 1.3f else 1.2f
        this[FACE_VEIL] = if (dark) 0f else 0.2f
        this[MAX_LUMA] = if (dark) max(0.35f, 0.6f * (1f - large)) else 0.94f
        this[BLEED] = 0.35f * side
        this[BLEED_BLUR] = if (large > 0f) min(0.35f * side, 160f) else 0f
        this[BLEED_OPACITY] = (if (dark) 0.8f else 0.5f) * large
        this[BLEED_WHITE] = if (dark) 0.5f else 1f
        this[BLEED_BLACK] = if (dark) 0.125f else 0.9f
        this[BLEED_SATURATION] = if (dark) 1f else 1.2f
        this[BLEED_DARKENS] = if (dark) 0f else 1f
        this[OVALIZATION] = if (large > 0f) 0.5f else 0f
        this[RING_WIDTH] = 4f
        this[RING_BLUR] = 5f
        this[RING_OFFSET] = 8f
        this[RING_OPACITY] = 0.06f
        this[RING_MASK] = 1f
        this[SHADOW_OPACITY] = lerp(0.04f, if (dark) 0.6f else 0.4f, large)
        this[SHADOW_RADIUS] = lerp(4f, 24f, large)
        this[SHADOW_ALPHA] = 0.3f
        this[RIM_SPREAD] = if (dark) (5f * PIf) / 12f else (106f * PIf) / 180f
        this[HIGHLIGHT] = 1f
        this[HIGHLIGHT_SPREAD] = highlightSpread(side)
        this[GLOW_GAIN] = if (dark) 4f else 1.67f
        this[SHARP] = 0f
    }

    fun clear(side: Float, pixelRatio: Float): FloatArray = none().apply {
        applyRim(this, pixelRatio)
        this[INNER_AMOUNT] = -min(0.65f * side, 60f)
        this[INNER_HEIGHT] = min(0.36f * side, 20f)
        this[OUTER_AMOUNT] = 0.2f * side
        this[OUTER_HEIGHT] = 0.125f * side
        this[BLUR] = 0.75f
        this[BLUR_DEPTH] = -side / 2f
        this[BLUR_AT_0] = 1f
        this[BLUR_AT_1] = 0.5f
        this[BLUR_AT_2] = 0.5f
        this[BLUR_AT_3] = 1f
        this[FACE_WHITE] = 1.08f
        this[FACE_BLACK] = 0.125f
        this[FACE_SATURATION] = 1.06f
        this[RING_MASK] = 0f
        this[SHADOW_ALPHA] = 0.1f
        this[HIGHLIGHT] = 1f
        this[HIGHLIGHT_SPREAD] = highlightSpread(side)
        this[HIGHLIGHT_SATURATION] = 1.3333f
        this[HIGHLIGHT_GAIN] = 1.2667f
        this[HIGHLIGHT_LIFT] = 0.2f
    }

    fun lifted(side: Float, kind: GlassMaterial, dark: Boolean, pixelRatio: Float): FloatArray = none().apply {
        val knob = kind != GlassMaterial.Lens
        this[INNER_AMOUNT] = -min((if (knob) 0.3f else 0.15f) * side, 60f)
        this[INNER_HEIGHT] = min((if (knob) 0.18f else 0.1f) * side, 20f)
        this[FACE_BLACK] = if (knob) 0.1f else 0f
        this[BLEED_DARKENS] = if (dark) 0f else 1f
        this[RING_WIDTH] = 4f
        this[RING_BLUR] = 3f
        this[RING_OFFSET] = 8f
        this[RING_OPACITY] = if (knob) (if (dark) 0.4f else 0.15f) else 0.1f
        this[RING_MASK] = 0f
        this[SHADOW_OPACITY] = if (knob) 0.0018f else 0.001f
        this[SHADOW_RADIUS] = 8f
        this[SHADOW_OFFSET] = 7f
        this[RIM_AMOUNT] = 0.5f
        this[RIM_HEIGHT] = 1f
        this[RIM_SPREAD] = (2f * PIf) / 3f
        this[RIM_OFFSET] = -2f / max(pixelRatio, 1f)
        val rimTmp = GlassRecipe.none().also { applyRim(it, pixelRatio) }
        this[RIM_BIAS] = rimTmp[RIM_BIAS]
        this[HIGHLIGHT] = 1f
        this[HIGHLIGHT_SPREAD] = highlightSpread(side)
        this[FRINGE] = if (knob) 0f else side / 19f
        this[FRINGE_ANGLE] = -PIf / 12f
        this[FRINGE_BAND] = 14f
        this[WARP_AMOUNT] = if (kind == GlassMaterial.Thumb) 0f else 9f
        this[WARP_HEIGHT] = 36f
        this[LABEL_AMOUNT] = -17.5f
        this[LABEL_HEIGHT] = 11.2f
        this[CONTENT_AMOUNT] = if (knob) 0f else -0.2f * side
        this[CONTENT_HEIGHT] = if (knob) 1f else 0.16f * side
    }

    fun lowered(kind: GlassMaterial): FloatArray = none().apply {
        when (kind) {
            GlassMaterial.Knob -> {
                this[BLUR] = 6f
                this[WARP_AMOUNT] = 50f
                this[WARP_HEIGHT] = 36f
            }
            GlassMaterial.Thumb -> {
                this[BLUR] = 6f
            }
            else -> Unit
        }
    }

    fun forMaterial(material: GlassMaterial, side: Float, dark: Boolean, pixelRatio: Float): FloatArray =
        when (material) {
            GlassMaterial.Regular -> regular(side, dark, pixelRatio)
            GlassMaterial.Clear -> clear(side, pixelRatio)
            GlassMaterial.Lens, GlassMaterial.Knob, GlassMaterial.Thumb ->
                lifted(side, material, dark, pixelRatio)
        }

    fun mixRecipes(from: FloatArray, to: FloatArray, amount: Float): FloatArray {
        if (amount <= 0f) return from.copyOf()
        if (amount >= 1f) return to.copyOf()
        return FloatArray(LENGTH) { i -> from[i] + (to[i] - from[i]) * amount }
    }

    fun withTintAndGlow(
        recipe: FloatArray,
        tint: Color?,
        tintStrength: Float = 0.72f,
        glowAmount: Float = 0f,
        glowFill: Float = 0f,
        glowX: Float = 0f,
        glowY: Float = 0f,
        glowRadius: Float = 40f
    ): FloatArray {
        val copy = recipe.copyOf()
        if (tint != null && tint.alpha > 0f) {
            copy[TINT_RED] = tint.red
            copy[TINT_GREEN] = tint.green
            copy[TINT_BLUE] = tint.blue
            copy[TINT_AMOUNT] = tint.alpha * tintStrength
        }
        if (glowAmount > 0f || glowFill > 0f) {
            copy[GLOW] = glowAmount
            copy[GLOW_FILL] = glowFill
            copy[GLOW_X] = glowX
            copy[GLOW_Y] = glowY
            copy[GLOW_RADIUS] = max(glowRadius, 1f)
        }
        return copy
    }

    fun outset(recipe: FloatArray): Float {
        val shadow = if (recipe[SHADOW_OPACITY] > 0.002f) {
            recipe[SHADOW_RADIUS] * 1.7f + recipe[SHADOW_OFFSET]
        } else 0f
        val ring = if (recipe[RING_MASK] < 1f && recipe[RING_OPACITY] > 0f) {
            recipe[RING_BLUR] * 2f + recipe[RING_OFFSET] + recipe[RING_WIDTH]
        } else 0f
        return ceil(max(shadow, max(ring, 2f)))
    }

    fun reach(recipe: FloatArray): Float {
        val bleed = if (recipe[BLEED_OPACITY] > 0f) recipe[BLEED] else 0f
        val outer = if (recipe[OUTER_OPACITY] > 0f) recipe[OUTER_AMOUNT] else 0f
        val blurred = max(recipe[BLUR], max(recipe[FILL_BLUR], recipe[BLEED_BLUR] / 2f))
        return max(bleed, outer) + 2f * blurred + 2f
    }
}
