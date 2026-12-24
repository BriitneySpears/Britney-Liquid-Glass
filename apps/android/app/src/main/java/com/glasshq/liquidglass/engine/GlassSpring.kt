package com.glasshq.liquidglass.engine

import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.exp
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sign
import kotlin.math.sin
import kotlin.math.sqrt
import kotlin.math.tanh

data class Timing(val response: Float, val damping: Float)

/**
 * Exact iOS spring physics & finger-flex solver ported from
 * `packages/liquid-glass/src/motion/spring.ts` and `flex.ts`.
 */
class GlassSpring(
    initialValue: Float,
    var timing: Timing
) {
    var value: Float = initialValue
        private set
    var target: Float = initialValue
        private set
    var velocity: Float = 0f

    fun to(nextTarget: Float, nextTiming: Timing = timing, impulse: Float = 0f) {
        timing = nextTiming
        val w = (2f * PI.toFloat()) / max(timing.response, 1e-4f)
        velocity += (nextTarget - target) * (w * w) * impulse
        target = nextTarget
    }

    fun jump(v: Float) {
        value = v
        target = v
        velocity = 0f
    }

    fun step(dt: Float, rest: Float = 1e-3f): Boolean {
        val w = (2f * PI.toFloat()) / max(timing.response, 1e-4f)
        val damping = timing.damping
        val k = damping * w
        val x = value - target
        val b = velocity + k * x
        val fall = exp(-k * dt)
        if (damping < 1f) {
            val d = w * sqrt(1f - damping * damping)
            val c = cos(d * dt)
            val s = sin(d * dt)
            val at = x * c + (b / d) * s
            value = target + fall * at
            velocity = fall * (b * c - d * x * s - k * at)
        } else {
            val at = x + b * dt
            value = target + fall * at
            velocity = fall * (b - k * at)
        }
        if (abs(value - target) > rest || abs(velocity) > rest * 10f) return true
        jump(target)
        return false
    }
}

object GlassMotionMath {
    fun clamp(value: Float, low: Float = 0f, high: Float = 1f) = min(high, max(low, value))
    fun mix(from: Float, to: Float, amount: Float) = from + (to - from) * amount

    fun band(distance: Float, pull: Float = 1f): Float =
        sign(distance) * 12f * pull * (1f - 1f / ((0.55f * abs(distance)) / 12f + 1f))

    fun soft(value: Float, low: Float, high: Float): Float {
        val give = (high - low) / 3f
        if (value < low) return low + give * tanh((0.55f * (value - low)) / give)
        if (value > high) return high + give * tanh((0.55f * (value - high)) / give)
        return value
    }
}

data class GlassGlow(
    val amount: Float,
    val fill: Float,
    val xDp: Float,
    val yDp: Float,
    val radiusDp: Float
)

data class GiveSpec(
    val lift: Float,
    val stiffness: Float,
    val inside: Float,
    val held: Timing,
    val free: Timing,
    val glow: Float,
    val glowAround: Float
)

/**
 * Interactive press/pull physics for buttons, bars, and surfaces.
 */
class GlassFlex {
    val scaleX = GlassSpring(1f, Timing(0.3f, 1f))
    val scaleY = GlassSpring(1f, Timing(0.3f, 1f))
    val offsetX = GlassSpring(0f, Timing(0.3f, 1f))
    val offsetY = GlassSpring(0f, Timing(0.3f, 1f))

    private val glow = GlassSpring(0f, Timing(0.1f, 1f))
    private val around = GlassSpring(0f, Timing(0.1f, 1f))
    private val spread = GlassSpring(1f, Timing(0.5f, 1f))
    private val glowX = GlassSpring(0f, Timing(0.15f, 1f))
    private val glowY = GlassSpring(0f, Timing(0.15f, 1f))

    private var give = giveOf(44f, 44f)
    private var widthDp = 44f
    private var heightDp = 44f
    private var fromX: Float? = null
    private var fromY: Float = 0f
    private var liftAmount = 0f

    val isHeld: Boolean get() = fromX != null

    fun press(xDp: Float, yDp: Float, wDp: Float, hDp: Float) {
        give = giveOf(wDp, hDp)
        liftAmount = give.lift
        widthDp = max(wDp, 1f)
        heightDp = max(hDp, 1f)
        fromX = xDp
        fromY = yDp
        if (around.value < 0.01f) {
            glowX.jump(xDp)
            glowY.jump(yDp)
        }
        spread.jump(1f)
        glow.to(1f, Timing(0.1f, 1f))
        around.to(1f, Timing(0.1f, 1f))
        move(xDp, yDp)
    }

    fun move(xDp: Float, yDp: Float) {
        val startX = fromX ?: return
        val startY = fromY
        val insideX = xDp.coerceIn(0f, widthDp)
        val insideY = yDp.coerceIn(0f, heightDp)
        val dx = xDp - startX
        val dy = yDp - startY
        glowX.to(insideX)
        glowY.to(insideY)
        if (hypot(dx, dy) > 50f) {
            around.to(0.5f, Timing(0.5f, 1f))
            spread.to(2f)
        }
        val pullX = (abs(dx) - (1f - give.inside) * abs(insideX - startX)) / give.stiffness
        val pullY = (abs(dy) - (1f - give.inside) * abs(insideY - startY)) / give.stiffness
        val grown = 1f + liftAmount / max(widthDp, heightDp)
        scaleX.to(grown + pullX - pullY, give.held)
        scaleY.to(grown + pullY - pullX, give.held)
        offsetX.to(widthDp * sign(dx) * pullX, give.held)
        offsetY.to(heightDp * sign(dy) * pullY, give.held)
    }

    fun release() {
        fromX = null
        scaleX.to(1f, give.free)
        scaleY.to(1f, give.free)
        offsetX.to(0f, give.free)
        offsetY.to(0f, give.free)
        glow.to(0f, Timing(0.5f, 1f))
        around.to(0f, Timing(0.5f, 1f))
        spread.to(4f)
    }

    fun step(dt: Float): Boolean {
        val m1 = scaleX.step(dt, 1e-5f)
        val m2 = scaleY.step(dt, 1e-5f)
        val m3 = offsetX.step(dt, 0.01f)
        val m4 = offsetY.step(dt, 0.01f)
        val m5 = glow.step(dt, 0.002f)
        val m6 = around.step(dt, 0.002f)
        val m7 = spread.step(dt, 0.002f)
        val m8 = glowX.step(dt, 0.002f)
        val m9 = glowY.step(dt, 0.002f)
        return m1 || m2 || m3 || m4 || m5 || m6 || m7 || m8 || m9
    }

    fun light(): GlassGlow? {
        if (glow.value < 0.002f && around.value < 0.002f) return null
        return GlassGlow(
            amount = give.glowAround * around.value,
            fill = give.glow * glow.value,
            xDp = glowX.value,
            yDp = glowY.value,
            radiusDp = (min(160f, 1.5f * min(widthDp, heightDp)) / 2f) * spread.value
        )
    }

    companion object {
        fun giveOf(width: Float, height: Float): GiveSpec {
            val t = GlassMotionMath.clamp((min(width, height) - 44f) / 116f)
            val u = GlassMotionMath.clamp((max(width, height) - 44f) / 116f)
            val small = max(width, height) < 120f
            return GiveSpec(
                lift = if (small) 16f else GlassMotionMath.mix(16f, 4f, t),
                stiffness = if (small) 2000f else GlassMotionMath.mix(6000f, 24000f, t),
                inside = 0.25f,
                held = Timing(GlassMotionMath.mix(0.262f, 0.314f, u), 0.625f),
                free = Timing(
                    GlassMotionMath.mix(0.4f, 0.36f, u),
                    GlassMotionMath.mix(0.375f, 0.6f, u)
                ),
                glow = if (small) 1f else GlassMotionMath.mix(1f, 0f, t),
                glowAround = if (small) 1f else GlassMotionMath.mix(0.3f, 0.2f, t)
            )
        }
    }
}
