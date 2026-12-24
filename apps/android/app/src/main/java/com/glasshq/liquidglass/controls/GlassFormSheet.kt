package com.glasshq.liquidglass.controls

import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material3.Icon
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.glasshq.liquidglass.engine.GlassButton
import com.glasshq.liquidglass.engine.GlassRadius
import com.glasshq.liquidglass.engine.GlassSurface
import com.glasshq.liquidglass.engine.LocalGlassTheme
import java.time.LocalDate
import kotlin.math.roundToInt

private enum class SheetPicker {
    Color,
    Date,
    Time
}

private data class EventColorPreset(val name: String, val color: Color)

private val EVENT_COLOR_PRESETS = listOf(
    EventColorPreset("Blue", Color(0xFF0088FF)),
    EventColorPreset("Purple", Color(0xFFAF52DE)),
    EventColorPreset("Pink", Color(0xFFFF2D55)),
    EventColorPreset("Red", Color(0xFFFF3B30)),
    EventColorPreset("Orange", Color(0xFFFF9500)),
    EventColorPreset("Yellow", Color(0xFFFFCC00)),
    EventColorPreset("Green", Color(0xFF34C759)),
    EventColorPreset("Teal", Color(0xFF00C7BE))
)

private val SHORT_MONTHS = listOf(
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
)

private fun pad2(v: Int): String = v.toString().padStart(2, '0')

/**
 * iOS / iPadOS Form Sheet rendered inside the live Liquid Glass backdrop window:
 * - Slides up from below the screen with spring physics
 * - Docks full-width at the bottom on phones (`maxWidth < 600.dp`) with top rounded corners
 * - Floats centered on tablets (`maxWidth >= 600.dp`) with all 4 corners rounded
 * - Includes expandable Color, Date, and Wheel Time pickers with smooth height morphing
 */
@Composable
fun GlassFormSheetOverlay(
    visible: Boolean,
    onDismiss: () -> Unit,
    onSaved: (String) -> Unit,
    tint: Color? = null
) {
    val theme = LocalGlassTheme.current
    val isDark = theme.isDark()

    val today = remember { LocalDate.now() }
    var title by remember { mutableStateOf("Design Review") }
    var location by remember { mutableStateOf("Cupertino") }
    var calendarIdx by remember { mutableIntStateOf(1) } // 0=Personal, 1=Work, 2=Shared
    var eventColor by remember { mutableStateOf(EVENT_COLOR_PRESETS[0].color) }

    var selectedDate by remember { mutableStateOf(today) }

    var allDay by remember { mutableStateOf(false) }
    var hour by remember { mutableIntStateOf(14) }
    var minute by remember { mutableIntStateOf(30) }
    var activePicker by remember { mutableStateOf<SheetPicker?>(null) }

    var alertMinutes by remember { mutableFloatStateOf(15f) }
    var notes by remember { mutableStateOf("") }

    val calendars = remember { listOf("Personal", "Work", "Shared") }
    val accent = tint ?: theme.defaultTint ?: eventColor

    if (visible) {
        BackHandler(onBack = onDismiss)
    }

    val scrimAlpha by animateFloatAsState(
        targetValue = if (visible) (if (isDark) 0.42f else 0.24f) else 0f,
        animationSpec = spring(stiffness = Spring.StiffnessMediumLow),
        label = "sheetScrim"
    )

    BoxWithConstraints(
        modifier = Modifier.fillMaxSize()
    ) {
        val compactPhone = maxWidth < 600.dp

        if (visible || scrimAlpha > 0.01f) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(Color.Black.copy(alpha = scrimAlpha))
                    .then(
                        if (visible) {
                            Modifier.clickable(
                                interactionSource = remember { MutableInteractionSource() },
                                indication = null,
                                onClick = onDismiss
                            )
                        } else Modifier
                    )
            )
        }

        AnimatedVisibility(
            visible = visible,
            modifier = Modifier
                .align(if (compactPhone) Alignment.BottomCenter else Alignment.Center)
                .imePadding(),
            enter = slideInVertically(
                animationSpec = spring(dampingRatio = 0.86f, stiffness = 360f),
                initialOffsetY = { fullHeight -> fullHeight + 120 }
            ) + fadeIn(animationSpec = spring(stiffness = 500f)),
            exit = slideOutVertically(
                animationSpec = spring(dampingRatio = 1f, stiffness = 420f),
                targetOffsetY = { fullHeight -> fullHeight + 120 }
            ) + fadeOut(animationSpec = spring(stiffness = 600f))
        ) {
            val navBottom = WindowInsets.navigationBars.asPaddingValues().calculateBottomPadding()
            val sheetRadius = if (compactPhone) {
                GlassRadius.Corners(34f, 34f, 0f, 0f)
            } else {
                GlassRadius.Uniform(34f)
            }

            Box(
                modifier = Modifier
                    .then(
                        if (compactPhone) Modifier.fillMaxWidth()
                        else Modifier.widthIn(max = 520.dp).padding(24.dp)
                    )
                    .clickable(
                        interactionSource = remember { MutableInteractionSource() },
                        indication = null,
                        onClick = {}
                    )
            ) {
                GlassSurface(
                    modifier = Modifier.fillMaxWidth(),
                    radius = sheetRadius,
                    tint = tint
                ) {
                    val textColor = LocalContentColor.current
                    val mutedColor = textColor.copy(alpha = 0.56f)
                    val groupBg = if (isDark) Color(0x28FFFFFF) else Color(0x88FFFFFF)
                    val dividerColor = textColor.copy(alpha = 0.1f)
                    val pillBg = if (isDark) Color(0x24FFFFFF) else Color(0x12000000)

                    val dateLabel = "${selectedDate.dayOfMonth} ${SHORT_MONTHS[selectedDate.monthValue - 1]} ${selectedDate.year}"
                    val timeLabel = "${pad2(hour)}:${pad2(minute)}"
                    val colorLabel = EVENT_COLOR_PRESETS.firstOrNull {
                        it.color.toArgb() == eventColor.toArgb()
                    }?.name ?: "Custom"

                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .verticalScroll(rememberScrollState())
                            .padding(
                                start = 18.dp,
                                end = 18.dp,
                                top = if (compactPhone) 10.dp else 18.dp,
                                bottom = if (compactPhone) (18.dp + navBottom) else 20.dp
                            ),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        if (compactPhone) {
                            Box(
                                modifier = Modifier
                                    .align(Alignment.CenterHorizontally)
                                    .width(38.dp)
                                    .height(5.dp)
                                    .clip(RoundedCornerShape(50))
                                    .background(textColor.copy(alpha = 0.24f))
                            )
                        }

                        // Header bar
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            GlassButton(
                                onClick = onDismiss,
                                modifier = Modifier.size(42.dp),
                                contentPadding = PaddingValues(0.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.Close,
                                    contentDescription = "Cancel",
                                    modifier = Modifier.size(20.dp)
                                )
                            }

                            Text(
                                text = "New Event",
                                fontSize = 17.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = textColor
                            )

                            GlassButton(
                                onClick = {
                                    val clean = title.trim().ifEmpty { "Untitled" }
                                    val whenText = if (allDay) "$dateLabel, All-day" else "$dateLabel, $timeLabel"
                                    onSaved("$clean • $whenText (${calendars[calendarIdx]})")
                                    onDismiss()
                                },
                                modifier = Modifier.size(42.dp),
                                tint = accent,
                                contentPadding = PaddingValues(0.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.Check,
                                    contentDescription = "Done",
                                    modifier = Modifier.size(20.dp)
                                )
                            }
                        }

                        // Title & Location group
                        SheetGroup(groupBg) {
                            SheetTextField(
                                value = title,
                                onValueChange = { title = it },
                                placeholder = "Title",
                                textColor = textColor,
                                mutedColor = mutedColor
                            )
                            SheetAnimatedDrawer(visible = calendarIdx != 0) {
                                Column {
                                    Box(Modifier.fillMaxWidth().height(0.8.dp).background(dividerColor))
                                    SheetTextField(
                                        value = location,
                                        onValueChange = { location = it },
                                        placeholder = "Location or Video Call",
                                        textColor = textColor,
                                        mutedColor = mutedColor
                                    )
                                }
                            }
                        }

                        // Color Picker group
                        SheetGroup(groupBg) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = 14.dp, vertical = 10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text("Color", fontSize = 15.sp, color = textColor)
                                SheetValuePill(
                                    text = colorLabel,
                                    active = activePicker == SheetPicker.Color,
                                    accent = accent,
                                    pillBg = pillBg,
                                    textColor = textColor,
                                    leadingDot = eventColor,
                                    onClick = {
                                        activePicker =
                                            if (activePicker == SheetPicker.Color) null else SheetPicker.Color
                                    }
                                )
                            }

                            SheetAnimatedDrawer(visible = activePicker == SheetPicker.Color) {
                                Column {
                                    Box(Modifier.fillMaxWidth().height(0.8.dp).background(dividerColor))
                                    GlassColorPicker(
                                        color = eventColor,
                                        onColorChange = { eventColor = it },
                                        surface = false,
                                        modifier = Modifier.fillMaxWidth().padding(14.dp)
                                    )
                                }
                            }
                        }

                        // Date, All-day & Time group
                        SheetGroup(groupBg) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = 14.dp, vertical = 10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text("All-day", fontSize = 15.sp, color = textColor)
                                GlassSwitch(
                                    checked = allDay,
                                    onCheckedChange = { checked ->
                                        allDay = checked
                                        if (checked && activePicker == SheetPicker.Time) {
                                            activePicker = null
                                        }
                                    },
                                    tint = accent
                                )
                            }

                            Box(Modifier.fillMaxWidth().height(0.8.dp).background(dividerColor))

                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = 14.dp, vertical = 10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text("Date", fontSize = 15.sp, color = textColor)
                                SheetValuePill(
                                    text = dateLabel,
                                    active = activePicker == SheetPicker.Date,
                                    accent = accent,
                                    pillBg = pillBg,
                                    textColor = textColor,
                                    onClick = {
                                        activePicker =
                                            if (activePicker == SheetPicker.Date) null else SheetPicker.Date
                                    }
                                )
                            }

                            SheetAnimatedDrawer(visible = activePicker == SheetPicker.Date) {
                                Column {
                                    Box(Modifier.fillMaxWidth().height(0.8.dp).background(dividerColor))
                                    GlassDatePicker(
                                        selectedDate = selectedDate,
                                        onSelectDate = { selectedDate = it },
                                        surface = false,
                                        tint = accent,
                                        modifier = Modifier.fillMaxWidth().padding(14.dp)
                                    )
                                }
                            }

                            SheetAnimatedDrawer(visible = !allDay) {
                                Column {
                                    Box(Modifier.fillMaxWidth().height(0.8.dp).background(dividerColor))
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .padding(horizontal = 14.dp, vertical = 10.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.SpaceBetween
                                    ) {
                                        Text("Time", fontSize = 15.sp, color = textColor)
                                        SheetValuePill(
                                            text = timeLabel,
                                            active = activePicker == SheetPicker.Time,
                                            accent = accent,
                                            pillBg = pillBg,
                                            textColor = textColor,
                                            onClick = {
                                                activePicker =
                                                    if (activePicker == SheetPicker.Time) null else SheetPicker.Time
                                            }
                                        )
                                    }

                                    SheetAnimatedDrawer(visible = !allDay && activePicker == SheetPicker.Time) {
                                        Column {
                                            Box(Modifier.fillMaxWidth().height(0.8.dp).background(dividerColor))
                                            GlassTimePicker(
                                                hour = hour,
                                                minute = minute,
                                                onTimeChange = { nextH, nextM ->
                                                    hour = nextH
                                                    minute = nextM
                                                },
                                                surface = false,
                                                modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp)
                                            )
                                        }
                                    }
                                }
                            }
                        }

                        // Calendar, Alert & Invitees group
                        SheetGroup(groupBg) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = 14.dp, vertical = 10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text("Calendar", fontSize = 15.sp, color = textColor)
                                Spacer(Modifier.width(12.dp))
                                GlassSegmented(
                                    options = calendars,
                                    selectedIndex = calendarIdx,
                                    onSelect = { calendarIdx = it },
                                    modifier = Modifier.width(204.dp)
                                )
                            }

                            SheetAnimatedDrawer(visible = !allDay) {
                                Column {
                                    Box(Modifier.fillMaxWidth().height(0.8.dp).background(dividerColor))
                                    Column(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .padding(horizontal = 14.dp, vertical = 10.dp),
                                        verticalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Text("Alert", fontSize = 15.sp, color = textColor)
                                            val mins = alertMinutes.roundToInt()
                                            Text(
                                                text = if (mins == 0) "At time of event" else "$mins min before",
                                                fontSize = 13.sp,
                                                color = mutedColor
                                            )
                                        }
                                        GlassSlider(
                                            value = alertMinutes,
                                            onValueChange = { alertMinutes = it },
                                            valueRange = 0f..60f,
                                            step = 15f,
                                            ticks = true,
                                            tint = accent
                                        )
                                    }
                                }
                            }

                            SheetAnimatedDrawer(visible = calendarIdx == 2) {
                                Column {
                                    Box(Modifier.fillMaxWidth().height(0.8.dp).background(dividerColor))
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .padding(horizontal = 14.dp, vertical = 12.dp),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text("Invitees", fontSize = 15.sp, color = textColor)
                                        Text("Design Team (4)", fontSize = 14.sp, color = mutedColor)
                                    }
                                }
                            }
                        }

                        SheetGroup(groupBg) {
                            SheetTextField(
                                value = notes,
                                onValueChange = { notes = it },
                                placeholder = "Notes",
                                textColor = textColor,
                                mutedColor = mutedColor,
                                singleLine = false,
                                minHeight = if (calendarIdx == 0) 56.dp else 76.dp
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun SheetValuePill(
    text: String,
    active: Boolean,
    accent: Color,
    pillBg: Color,
    textColor: Color,
    leadingDot: Color? = null,
    onClick: () -> Unit
) {
    Row(
        modifier = Modifier
            .clip(RoundedCornerShape(999.dp))
            .background(if (active) accent else pillBg)
            .clickable(onClick = onClick)
            .padding(horizontal = 12.dp, vertical = 6.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(6.dp)
    ) {
        if (leadingDot != null) {
            Box(
                modifier = Modifier
                    .size(9.dp)
                    .clip(CircleShape)
                    .background(leadingDot)
                    .border(1.dp, Color.White.copy(alpha = 0.65f), CircleShape)
            )
        }
        Text(
            text = text,
            fontSize = 14.sp,
            fontWeight = FontWeight.Medium,
            color = if (active) Color.White else textColor
        )
    }
}

@Composable
private fun SheetGroup(
    background: Color,
    content: @Composable () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(18.dp))
            .background(background)
    ) {
        content()
    }
}

@Composable
private fun SheetTextField(
    value: String,
    onValueChange: (String) -> Unit,
    placeholder: String,
    textColor: Color,
    mutedColor: Color,
    singleLine: Boolean = true,
    minHeight: Dp = 44.dp
) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(if (singleLine) 44.dp else minHeight)
            .padding(horizontal = 14.dp, vertical = if (singleLine) 0.dp else 11.dp),
        contentAlignment = if (singleLine) Alignment.CenterStart else Alignment.TopStart
    ) {
        if (value.isEmpty()) {
            Text(text = placeholder, fontSize = 15.sp, color = mutedColor)
        }
        BasicTextField(
            value = value,
            onValueChange = onValueChange,
            singleLine = singleLine,
            textStyle = TextStyle(color = textColor, fontSize = 15.sp),
            cursorBrush = SolidColor(textColor),
            modifier = Modifier.fillMaxWidth()
        )
    }
}

@Composable
private fun SheetAnimatedDrawer(
    visible: Boolean,
    content: @Composable () -> Unit
) {
    AnimatedVisibility(
        visible = visible,
        enter = expandVertically(
            animationSpec = spring(dampingRatio = 0.88f, stiffness = 360f),
            expandFrom = Alignment.Top
        ) + fadeIn(animationSpec = tween(220)),
        exit = shrinkVertically(
            animationSpec = spring(dampingRatio = 0.94f, stiffness = 400f),
            shrinkTowards = Alignment.Top
        ) + fadeOut(animationSpec = tween(150))
    ) {
        content()
    }
}
