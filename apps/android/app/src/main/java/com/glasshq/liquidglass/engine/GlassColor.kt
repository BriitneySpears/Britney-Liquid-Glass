package com.glasshq.liquidglass.engine

import androidx.compose.ui.graphics.Color
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min

/**
 * The colour matrices of the glass filter: 3 rows of (r, g, b, bias).
 * Exact port of `packages/liquid-glass/src/optics/color.ts`.
 */
object GlassColor {
    private val lumaWeights = floatArrayOf(0.2126f, 0.7152f, 0.0722f)

    /** Maps luma to `black`..`white`, scales chroma, then lays `veil` of white over the result. */
    fun toneMatrix(
        white: Float,
        black: Float,
        saturation: Float,
        veil: Float
    ): FloatArray {
        val keep = 1f - veil
        val matrix = FloatArray(12)
        for (row in 0 until 3) {
            for (column in 0 until 3) {
                val diag = if (row == column) saturation else 0f
                matrix[row * 4 + column] =
                    keep * (lumaWeights[column] * (white - black - saturation) + diag)
            }
            matrix[row * 4 + 3] = keep * black + veil
        }
        return matrix
    }

    private fun shifted(color: FloatArray, vividness: Float, lightness: Float): FloatArray {
        val high = max(color[0], max(color[1], color[2]))
        val low = min(color[0], min(color[1], color[2]))
        val light = (high + low) / 2f
        val chroma = high - low
        fun range(at: Float) = 1f - abs(2f * at - 1f)
        val goal = light * lightness
        val scale = (vividness * range(goal)) / max(range(light), 1e-6f)
        return FloatArray(3) { idx ->
            val channel = color[idx]
            goal + if (chroma > 0f) (channel - light) * scale else 0f
        }
    }

    /**
     * How tinted glass colours what is behind it: deeper over dark content on light glass,
     * paler over light content on dark glass.
     */
    fun tintMatrix(red: Float, green: Float, blue: Float, dark: Boolean): FloatArray {
        val color = floatArrayOf(red, green, blue)
        val high = max(red, max(green, blue))
        val low = min(red, min(green, blue))
        val matrix = FloatArray(12)
        if (high - low < 1f / 512f) {
            val white = max(high + (1f - high) * 0.8f, 1f / 256f)
            val black = min(high * 0.2f, 255f / 256f)
            for (row in 0 until 3) {
                matrix[row * 5] = 0.25f / white / (1f - black)
                matrix[row * 4 + 3] = ((0.75f * high) / white + 1f - 1f / white) / (1f - black)
            }
            return matrix
        }
        val from = 0.15f
        val to = if (dark) 0.75f else 1f
        val deep = if (dark) color else shifted(color, 1.2f, 0.6f).let {
            floatArrayOf(it[0].coerceIn(0f, 1f), it[1].coerceIn(0f, 1f), it[2].coerceIn(0f, 1f))
        }
        val pale = if (dark) shifted(color, 0.95f, 1.1f) else color
        for (row in 0 until 3) {
            val slope = (pale[row] - deep[row]) / (to - from)
            for (column in 0 until 3) {
                matrix[row * 4 + column] = slope * lumaWeights[column]
            }
            matrix[row * 4 + 3] = deep[row] - slope * from
        }
        return matrix
    }

    fun luma(color: Color): Float =
        0.2126f * color.red + 0.7152f * color.green + 0.0722f * color.blue
}
