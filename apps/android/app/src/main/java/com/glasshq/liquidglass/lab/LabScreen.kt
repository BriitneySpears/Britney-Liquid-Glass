package com.glasshq.liquidglass.lab

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.MoreHoriz
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.Share
import androidx.compose.material.icons.rounded.Star
import androidx.compose.material.icons.rounded.Tune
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.glasshq.liquidglass.controls.GlassColorPicker
import com.glasshq.liquidglass.controls.GlassDatePicker
import com.glasshq.liquidglass.controls.GlassFormSheetOverlay
import com.glasshq.liquidglass.controls.GlassSegmented
import com.glasshq.liquidglass.controls.GlassSlider
import com.glasshq.liquidglass.controls.GlassSwitch
import com.glasshq.liquidglass.controls.GlassTabBar
import com.glasshq.liquidglass.controls.GlassTabItem
import com.glasshq.liquidglass.controls.GlassTimePicker
import com.glasshq.liquidglass.controls.GlassToolbar
import com.glasshq.liquidglass.controls.GlassToolbarButton
import com.glasshq.liquidglass.controls.GlassToolbarSeparator
import com.glasshq.liquidglass.engine.GlassAppearance
import com.glasshq.liquidglass.engine.GlassBackdropHost
import com.glasshq.liquidglass.engine.GlassButton
import com.glasshq.liquidglass.engine.GlassGroup
import com.glasshq.liquidglass.engine.GlassMaterial
import com.glasshq.liquidglass.engine.GlassRadius
import com.glasshq.liquidglass.engine.GlassRenderMode
import com.glasshq.liquidglass.engine.GlassSurface
import com.glasshq.liquidglass.engine.GlassThemeConfig
import com.glasshq.liquidglass.engine.LocalGlassTheme
import java.time.LocalDate

enum class ComponentDemo(val label: String) {
    Everything("Everything"),
    Button("Button"),
    Group("Group"),
    Toolbar("Toolbar"),
    TabBar("Tab bar"),
    Segments("Segments"),
    Switch("Switch"),
    Slider("Slider"),
    Surface("Surface"),
    ColorPicker("Color picker"),
    DatePicker("Date picker"),
    TimePicker("Time picker"),
    FormSheet("Form sheet")
}

enum class TintOption(val label: String, val color: Color?) {
    None("None", null),
    Blue("Blue", Color(0xFF0088FF)),
    Pink("Pink", Color(0xFFFF2D55)),
    Yellow("Yellow", Color(0xFFFFCC00))
}

@Composable
fun LabScreen() {
    val systemDark = isSystemInDarkTheme()
    var component by remember { mutableStateOf(ComponentDemo.Everything) }
    var backdrop by remember { mutableStateOf(BackdropKind.Day) }
    var material by remember { mutableStateOf(GlassMaterial.Regular) }
    var appearance by remember { mutableStateOf(GlassAppearance.Auto) }
    var renderMode by remember { mutableStateOf(GlassRenderMode.Auto) }
    var tintOption by remember { mutableStateOf(TintOption.None) }
    var settingsOpen by remember { mutableStateOf(false) }
    var sheetOpen by remember { mutableStateOf(false) }
    var savedNote by remember { mutableStateOf<String?>(null) }

    val effectiveDark = when (appearance) {
        GlassAppearance.Dark -> true
        GlassAppearance.Light -> false
        GlassAppearance.Auto -> systemDark || backdrop == BackdropKind.Night || backdrop == BackdropKind.Moving
    }

    val theme = GlassThemeConfig(
        material = material,
        appearance = appearance,
        systemDark = effectiveDark,
        defaultTint = null,
        renderMode = renderMode
    )

    val (movingBitmap, movingRevision) = rememberMovingBackdropState(active = backdrop == BackdropKind.Moving)

    val tint = tintOption.color
    val topInset = WindowInsets.statusBars.asPaddingValues().calculateTopPadding()
    val bottomInset = WindowInsets.navigationBars.asPaddingValues().calculateBottomPadding()

    GlassBackdropHost(
        modifier = Modifier.fillMaxSize(),
        theme = theme,
        captureKey = backdrop to effectiveDark,
        externalBitmap = if (backdrop == BackdropKind.Moving) movingBitmap else null,
        externalRevision = movingRevision,
        backdrop = {
            LabBackdrop(kind = backdrop, dark = effectiveDark, movingBitmap = movingBitmap)
        }
    ) {
        // Main scrollable stage
        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(
                    top = topInset + 78.dp,
                    bottom = bottomInset + 36.dp,
                    start = 20.dp,
                    end = 20.dp
                ),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(24.dp, Alignment.CenterVertically)
        ) {
            when (component) {
                ComponentDemo.Everything -> {
                    ButtonsDemo(tint)
                    GroupDemo(tint)
                    ToolbarDemo(tint)
                    TabBarDemo(tint)
                    SegmentsDemo()
                    SwitchesDemo(tint)
                    SlidersDemo(tint)
                    SurfacesDemo(tint)
                    ColorPickerDemo(tint)
                    DatePickerDemo(tint)
                    TimePickerDemo(tint)
                    FormSheetTrigger(tint, savedNote) { sheetOpen = true }
                }
                ComponentDemo.Button -> ButtonsDemo(tint)
                ComponentDemo.Group -> GroupDemo(tint)
                ComponentDemo.Toolbar -> ToolbarDemo(tint)
                ComponentDemo.TabBar -> TabBarDemo(tint)
                ComponentDemo.Segments -> SegmentsDemo()
                ComponentDemo.Switch -> SwitchesDemo(tint)
                ComponentDemo.Slider -> SlidersDemo(tint)
                ComponentDemo.Surface -> SurfacesDemo(tint)
                ComponentDemo.ColorPicker -> ColorPickerDemo(tint)
                ComponentDemo.DatePicker -> DatePickerDemo(tint)
                ComponentDemo.TimePicker -> TimePickerDemo(tint)
                ComponentDemo.FormSheet -> FormSheetTrigger(tint, savedNote) { sheetOpen = true }
            }
        }

        // Top floating Liquid Glass bar
        Row(
            modifier = Modifier
                .align(Alignment.TopCenter)
                .fillMaxWidth()
                .padding(top = topInset + 12.dp, start = 16.dp, end = 16.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            GlassSurface(radius = GlassRadius.Capsule) {
                Row(
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Text(
                        text = "Liquid Glass",
                        fontSize = 15.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = LocalContentColor.current
                    )
                    Text(
                        text = "• ${component.label}",
                        fontSize = 13.sp,
                        color = LocalContentColor.current.copy(alpha = 0.68f)
                    )
                }
            }

            GlassButton(
                onClick = { settingsOpen = !settingsOpen },
                modifier = Modifier.size(44.dp),
                contentPadding = PaddingValues(0.dp)
            ) {
                Icon(
                    imageVector = Icons.Rounded.Tune,
                    contentDescription = "Settings",
                    modifier = Modifier.size(20.dp)
                )
            }
        }

        // Settings panel overlay
        AnimatedVisibility(
            visible = settingsOpen,
            modifier = Modifier.fillMaxSize(),
            enter = fadeIn() + slideInVertically { it / 4 },
            exit = fadeOut() + slideOutVertically { it / 4 }
        ) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(Color.Black.copy(alpha = 0.25f))
                    .clickable(
                        interactionSource = remember { MutableInteractionSource() },
                        indication = null,
                        onClick = { settingsOpen = false }
                    ),
                contentAlignment = Alignment.BottomCenter
            ) {
                Box(
                    modifier = Modifier
                        .widthIn(max = 560.dp)
                        .padding(
                            start = 12.dp,
                            end = 12.dp,
                            bottom = bottomInset + 12.dp
                        )
                        .clickable(
                            interactionSource = remember { MutableInteractionSource() },
                            indication = null,
                            onClick = {}
                        )
                ) {
                    SettingsPanel(
                        component = component,
                        onComponentChange = {
                            component = it
                            if (it == ComponentDemo.FormSheet) {
                                settingsOpen = false
                                sheetOpen = true
                            }
                        },
                        backdrop = backdrop,
                        onBackdropChange = { backdrop = it },
                        material = material,
                        onMaterialChange = { material = it },
                        appearance = appearance,
                        onAppearanceChange = { appearance = it },
                        renderMode = renderMode,
                        onRenderModeChange = { renderMode = it },
                        tint = tintOption,
                        onTintChange = { tintOption = it },
                        onClose = { settingsOpen = false }
                    )
                }
            }
        }

        // Responsive iOS / iPadOS Form Sheet modal
        GlassFormSheetOverlay(
            visible = sheetOpen,
            onDismiss = { sheetOpen = false },
            onSaved = { savedNote = it },
            tint = tint
        )
    }
}

@Composable
private fun ButtonsDemo(tint: Color?) {
    Row(
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        GlassButton(onClick = {}, tint = tint) {
            Text("Continue", fontWeight = FontWeight.Medium, fontSize = 15.sp)
        }
        GlassButton(
            onClick = {},
            tint = tint,
            modifier = Modifier.size(44.dp),
            contentPadding = PaddingValues(0.dp)
        ) {
            Icon(Icons.Rounded.Add, contentDescription = "Add", modifier = Modifier.size(20.dp))
        }
        GlassButton(onClick = {}, tint = tint, enabled = false) {
            Text("Disabled", fontWeight = FontWeight.Medium, fontSize = 15.sp)
        }
    }
}

@Composable
private fun GroupDemo(tint: Color?) {
    GlassGroup(spacing = 14.dp, melt = 12.dp, tint = tint) {
        GlassButton(
            onClick = {},
            modifier = Modifier.size(46.dp),
            contentPadding = PaddingValues(0.dp)
        ) {
            Icon(Icons.Rounded.Favorite, contentDescription = "Heart", modifier = Modifier.size(20.dp))
        }
        GlassButton(
            onClick = {},
            modifier = Modifier.size(46.dp),
            contentPadding = PaddingValues(0.dp)
        ) {
            Icon(Icons.Rounded.Star, contentDescription = "Star", modifier = Modifier.size(20.dp))
        }
        GlassButton(
            onClick = {},
            modifier = Modifier.size(46.dp),
            contentPadding = PaddingValues(0.dp)
        ) {
            Icon(Icons.Rounded.Share, contentDescription = "Share", modifier = Modifier.size(20.dp))
        }
    }
}

@Composable
private fun ToolbarDemo(tint: Color?) {
    GlassToolbar(tint = tint) {
        GlassToolbarButton(onClick = {}, icon = Icons.Rounded.Favorite, contentDescription = "Love")
        GlassToolbarButton(onClick = {}, icon = Icons.Rounded.Star, contentDescription = "Star")
        GlassToolbarSeparator()
        GlassToolbarButton(onClick = {}, icon = Icons.Rounded.Share, contentDescription = "Share")
        Spacer(Modifier.width(12.dp))
        GlassToolbarButton(onClick = {}, icon = Icons.Rounded.MoreHoriz, contentDescription = "More")
    }
}

@Composable
private fun TabBarDemo(tint: Color?) {
    var selectedTab by remember { mutableStateOf("heart") }
    val tabs = remember {
        listOf(
            GlassTabItem("heart", "Loved", Icons.Rounded.Favorite),
            GlassTabItem("star", "Starred", Icons.Rounded.Star),
            GlassTabItem("copy", "Copies", Icons.Rounded.ContentCopy)
        )
    }
    Row(
        modifier = Modifier.widthIn(max = 380.dp).fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        GlassTabBar(
            tabs = tabs,
            selectedId = selectedTab,
            onSelect = { selectedTab = it },
            tint = tint,
            modifier = Modifier.weight(1f)
        )
        GlassButton(
            onClick = {},
            tint = tint,
            modifier = Modifier.size(56.dp),
            contentPadding = PaddingValues(0.dp)
        ) {
            Icon(Icons.Rounded.Search, contentDescription = "Search", modifier = Modifier.size(22.dp))
        }
    }
}

@Composable
private fun SegmentsDemo() {
    var selected by remember { mutableIntStateOf(1) }
    val options = remember { listOf("Day", "Week", "Month", "Year") }
    GlassSegmented(
        options = options,
        selectedIndex = selected,
        onSelect = { selected = it },
        glassTrack = true,
        modifier = Modifier.widthIn(max = 320.dp).fillMaxWidth()
    )
}

@Composable
private fun SwitchesDemo(tint: Color?) {
    var on by remember { mutableStateOf(true) }
    var off by remember { mutableStateOf(false) }
    Row(
        horizontalArrangement = Arrangement.spacedBy(16.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        GlassSwitch(checked = on, onCheckedChange = { on = it }, tint = tint)
        GlassSwitch(checked = off, onCheckedChange = { off = it }, tint = tint)
        GlassSwitch(checked = false, onCheckedChange = {}, enabled = false)
    }
}

@Composable
private fun SlidersDemo(tint: Color?) {
    var continuous by remember { mutableFloatStateOf(40f) }
    var stepped by remember { mutableFloatStateOf(2f) }
    Column(
        modifier = Modifier.widthIn(max = 320.dp).fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        GlassSlider(
            value = continuous,
            onValueChange = { continuous = it },
            valueRange = 0f..100f,
            tint = tint
        )
        GlassSlider(
            value = stepped,
            onValueChange = { stepped = it },
            valueRange = 0f..5f,
            step = 1f,
            ticks = true,
            tint = tint
        )
    }
}

@Composable
private fun SurfacesDemo(tint: Color?) {
    Row(
        modifier = Modifier.horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(14.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        GlassSurface(
            modifier = Modifier.size(44.dp),
            radius = GlassRadius.Capsule,
            interactive = true,
            tint = tint
        ) {}
        GlassSurface(
            modifier = Modifier.size(120.dp, 44.dp),
            radius = GlassRadius.Capsule,
            interactive = true,
            tint = tint
        ) {
            Text("120 × 44", fontSize = 13.sp, fontWeight = FontWeight.Medium)
        }
        GlassSurface(
            modifier = Modifier.size(150.dp, 110.dp),
            radius = GlassRadius.Uniform(32f),
            interactive = true,
            tint = tint
        ) {
            Text("150 × 110", fontSize = 13.sp, fontWeight = FontWeight.Medium)
        }
    }
}

@Composable
private fun ColorPickerDemo(tint: Color?) {
    var color by remember { mutableStateOf(Color(0xFF0088FF)) }
    GlassColorPicker(
        color = color,
        onColorChange = { color = it },
        tint = tint
    )
}

@Composable
private fun DatePickerDemo(tint: Color?) {
    var date by remember { mutableStateOf(LocalDate.now()) }
    GlassDatePicker(
        selectedDate = date,
        onSelectDate = { date = it },
        tint = tint
    )
}

@Composable
private fun TimePickerDemo(tint: Color?) {
    var hour by remember { mutableIntStateOf(14) }
    var minute by remember { mutableIntStateOf(30) }
    GlassTimePicker(
        hour = hour,
        minute = minute,
        onTimeChange = { nextH, nextM ->
            hour = nextH
            minute = nextM
        },
        tint = tint
    )
}

@Composable
private fun FormSheetTrigger(tint: Color?, savedNote: String?, onOpen: () -> Unit) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        GlassButton(onClick = onOpen, tint = tint) {
            Text("New Event (Form Sheet)", fontWeight = FontWeight.Medium, fontSize = 15.sp)
        }
        if (savedNote != null) {
            GlassSurface(radius = GlassRadius.Capsule) {
                Text(
                    text = savedNote,
                    fontSize = 12.sp,
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                )
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun SettingsPanel(
    component: ComponentDemo,
    onComponentChange: (ComponentDemo) -> Unit,
    backdrop: BackdropKind,
    onBackdropChange: (BackdropKind) -> Unit,
    material: GlassMaterial,
    onMaterialChange: (GlassMaterial) -> Unit,
    appearance: GlassAppearance,
    onAppearanceChange: (GlassAppearance) -> Unit,
    renderMode: GlassRenderMode,
    onRenderModeChange: (GlassRenderMode) -> Unit,
    tint: TintOption,
    onTintChange: (TintOption) -> Unit,
    onClose: () -> Unit
) {
    val isDark = LocalGlassTheme.current.isDark()
    GlassSurface(
        modifier = Modifier.fillMaxWidth(),
        radius = GlassRadius.Uniform(30f)
    ) {
        val textColor = LocalContentColor.current
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(18.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("Lab Settings", fontSize = 17.sp, fontWeight = FontWeight.SemiBold, color = textColor)
                GlassButton(
                    onClick = onClose,
                    contentPadding = PaddingValues(horizontal = 14.dp, vertical = 6.dp),
                    modifier = Modifier.height(32.dp)
                ) {
                    Text("Done", fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                }
            }

            SettingGroup("Component", textColor) {
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    ComponentDemo.entries.forEach { item ->
                        OptionChip(
                            label = item.label,
                            selected = component == item,
                            dark = isDark,
                            onClick = { onComponentChange(item) }
                        )
                    }
                }
            }

            SettingGroup("Backdrop", textColor) {
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    BackdropKind.entries.forEach { item ->
                        OptionChip(
                            label = item.label,
                            selected = backdrop == item,
                            dark = isDark,
                            onClick = { onBackdropChange(item) }
                        )
                    }
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Material", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = textColor.copy(alpha = 0.68f))
                    GlassSegmented(
                        options = listOf("Regular", "Clear"),
                        selectedIndex = if (material == GlassMaterial.Regular) 0 else 1,
                        onSelect = { onMaterialChange(if (it == 0) GlassMaterial.Regular else GlassMaterial.Clear) }
                    )
                }
                Column(modifier = Modifier.weight(1.3f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Appearance", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = textColor.copy(alpha = 0.68f))
                    GlassSegmented(
                        options = listOf("Auto", "Light", "Dark"),
                        selectedIndex = when (appearance) {
                            GlassAppearance.Auto -> 0
                            GlassAppearance.Light -> 1
                            GlassAppearance.Dark -> 2
                        },
                        onSelect = {
                            onAppearanceChange(
                                when (it) {
                                    0 -> GlassAppearance.Auto
                                    1 -> GlassAppearance.Light
                                    else -> GlassAppearance.Dark
                                }
                            )
                        }
                    )
                }
            }

            SettingGroup("Render mode", textColor) {
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    GlassRenderMode.entries.forEach { item ->
                        OptionChip(
                            label = item.label,
                            selected = renderMode == item,
                            dark = isDark,
                            onClick = { onRenderModeChange(item) }
                        )
                    }
                }
            }

            SettingGroup("Tint", textColor) {
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    TintOption.entries.forEach { item ->
                        OptionChip(
                            label = item.label,
                            selected = tint == item,
                            dark = isDark,
                            onClick = { onTintChange(item) }
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun SettingGroup(title: String, textColor: Color, content: @Composable () -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text(title, fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = textColor.copy(alpha = 0.68f))
        content()
    }
}

@Composable
private fun OptionChip(
    label: String,
    selected: Boolean,
    dark: Boolean,
    onClick: () -> Unit
) {
    val bg = when {
        selected -> Color(0xFF0088FF)
        dark -> Color(0x28FFFFFF)
        else -> Color(0x22000000)
    }
    val fg = when {
        selected -> Color.White
        dark -> Color.White
        else -> Color(0xFF111318)
    }
    Box(
        modifier = Modifier
            .background(bg, shape = androidx.compose.foundation.shape.RoundedCornerShape(50))
            .clickable(onClick = onClick)
            .padding(horizontal = 12.dp, vertical = 6.dp)
    ) {
        Text(text = label, fontSize = 13.sp, fontWeight = FontWeight.Medium, color = fg)
    }
}
