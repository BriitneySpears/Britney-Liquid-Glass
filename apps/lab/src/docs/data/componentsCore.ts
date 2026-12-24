import type { DocPage } from "../types";

export const coreComponentPages: readonly DocPage[] = [
  // ---- Primitives ----
  {
    id: "surface",
    kind: "component",
    category: "primitives",
    title: "GlassSurface",
    shortTitle: "GlassSurface",
    subtitle:
      "Базовая стеклянная поверхность. Автоматически подбирает силу размытия, преломления и тени в зависимости от меньшей стороны элемента.",
    platforms: ["web", "android"],
    labKey: "Surface",
    previewId: "surface",
    howToRequest: [
      {
        label: "Создать карточку из стекла",
        prompt:
          "Сделай карточку на GlassSurface с радиусом 32 и интерактивным нажатием (interactive). Добавь внутренние отступы и размести внутри заголовок и кнопку.",
      },
      {
        label: "Стекло с прозрачным материалом",
        prompt:
          "Сделай плавающую панель поверх фото на GlassSurface с material=\"clear\", радиусом \"capsule\" и лёгким цветным оттенком tint.",
      },
    ],
    web: {
      available: true,
      importLine: 'import { GlassSurface } from "@glass-hq/liquid-glass/react";',
      summary:
        "Поддерживает полиморфизм через проп render (например, ссылка <a> вместо <div>) и скругление как число, \"capsule\" или массив 4 углов.",
      codeExamples: [
        {
          title: "Базовая и интерактивная поверхность",
          language: "tsx",
          code: `import { GlassSurface } from "@glass-hq/liquid-glass/react";

<GlassSurface
  radius={32}
  interactive
  tint="#0088ff"
  style={{ width: 260, height: 140, display: "grid", placeItems: "center" }}
>
  Карточка из стекла
</GlassSurface>

// Асимметричные углы (например, нижний лист на телефоне)
<GlassSurface radius={[34, 34, 0, 0]} material="regular">
  Контент листа
</GlassSurface>`,
        },
      ],
      props: [
        { name: "material", type: '"regular" | "clear"', defaultValue: "из GlassProvider", description: "Тип стекла: матовое регулярное или прозрачное." },
        { name: "appearance", type: '"auto" | "light" | "dark"', defaultValue: '"auto"', description: "Принудительная тема поверхности." },
        { name: "radius", type: 'number | "capsule" | [tl, tr, br, bl]', defaultValue: "0", description: "Скругление углов в пикселях или капсула." },
        { name: "tint", type: "string", defaultValue: "undefined", description: "Цвет тонирования стекла (например, \"#0088ff\")." },
        { name: "interactive", type: "boolean", defaultValue: "false", description: "Реакция на палец/мышь: лёгкий рост, растяжение и блик." },
        { name: "render", type: "ReactElement", defaultValue: "<div />", description: "Какой элемент отрендерить вместо div (например, <a />)." },
      ],
      events: [
        { name: "onClick / onPointer*", signature: "стандартные события DOM", description: "Пробрасываются напрямую на корневой элемент стекла." },
        { name: "useGlassTone()", signature: '() => "light" | "dark" | null', description: "Хук для дочерних элементов: сообщает актуальный тон стекла под ними." },
      ],
    },
    android: {
      available: true,
      importLine: "import com.glasshq.liquidglass.engine.GlassSurface",
      summary:
        "Отрисовывается через AGSL-шейдер (API 33+), RenderEffect Blur (API 31–32) или мягкий полупрозрачный фолбэк (API 28–30). Внутри GlassGroup автоматически объединяется с соседями.",
      codeExamples: [
        {
          title: "GlassSurface в Jetpack Compose",
          language: "kotlin",
          code: `GlassSurface(
    modifier = Modifier.size(width = 240.dp, height = 120.dp),
    radius = GlassRadius.Uniform(32f),
    material = GlassMaterial.Regular,
    interactive = true,
    tint = Color(0xFF0088FF)
) {
    Text("Карточка из стекла", fontWeight = FontWeight.Medium)
}

// Скругление только верхних углов (как лист на телефоне)
GlassSurface(
    radius = GlassRadius.Corners(34f, 34f, 0f, 0f)
) {
    // контент
}`,
        },
      ],
      props: [
        { name: "radius", type: "GlassRadius", defaultValue: "Uniform(24f)", description: "Capsule, Uniform(dp) или Corners(tl, tr, br, bl)." },
        { name: "material", type: "GlassMaterial?", defaultValue: "из темы", description: "Regular, Clear, Lens, Knob или Thumb." },
        { name: "appearance", type: "GlassAppearance?", defaultValue: "из темы", description: "Auto, Light или Dark." },
        { name: "tint", type: "Color?", defaultValue: "null", description: "Цвет тонирования стекла." },
        { name: "interactive", type: "Boolean", defaultValue: "false", description: "Включает пружинную физику GlassFlex при нажатии и тяге." },
        { name: "enabled", type: "Boolean", defaultValue: "true", description: "Разрешает или блокирует обработку нажатий." },
      ],
      events: [
        { name: "onClick", signature: "(() -> Unit)?", description: "Срабатывает при завершённом нажатии, когда палец отпущен." },
      ],
    },
  },
  {
    id: "button",
    kind: "component",
    category: "primitives",
    title: "GlassButton",
    shortTitle: "GlassButton",
    subtitle:
      "Интерактивная кнопка в форме капсулы с пружинным откликом и световым пятном под пальцем.",
    platforms: ["web", "android"],
    labKey: "Button",
    previewId: "button",
    howToRequest: [
      {
        label: "Добавить основную и круглую кнопку",
        prompt:
          "Добавь пару кнопок на GlassButton: основную «Продолжить» с акцентным tint=\"#0088ff\" и круглую кнопку с иконкой «+».",
      },
      {
        label: "Кнопка в состоянии disabled",
        prompt:
          "Добавь неактивную кнопку GlassButton с disabled и понятным текстом, чтобы показать недоступное действие.",
      },
    ],
    web: {
      available: true,
      importLine: 'import { GlassButton } from "@glass-hq/liquid-glass/react";',
      codeExamples: [
        {
          title: "Текстовая, круглая и неактивная кнопки",
          language: "tsx",
          code: `import { GlassButton } from "@glass-hq/liquid-glass/react";

<div style={{ display: "flex", gap: 12 }}>
  <GlassButton tint="#0088ff" onClick={onContinue}>
    Continue
  </GlassButton>
  <GlassButton className="round" aria-label="Добавить" onClick={onAdd}>
    +
  </GlassButton>
  <GlassButton disabled>Disabled</GlassButton>
</div>`,
        },
      ],
      props: [
        { name: "radius", type: 'number | "capsule" | [tl, tr, br, bl]', defaultValue: '"capsule"', description: "Форма кнопки." },
        { name: "tint", type: "string", defaultValue: "undefined", description: "Цвет тонирования кнопки." },
        { name: "material", type: '"regular" | "clear"', defaultValue: "из контекста", description: "Материал стекла." },
        { name: "disabled", type: "boolean", defaultValue: "false", description: "Отключает нажатие и приглушает кнопку." },
        { name: "render", type: "ReactElement", defaultValue: "<button />", description: "Можно передать ссылку <a /> вместо кнопки." },
      ],
      events: [
        { name: "onClick", signature: "(event: MouseEvent<HTMLButtonElement>) => void", description: "Вызывается при клике или нажатии Enter/Space." },
      ],
    },
    android: {
      available: true,
      importLine: "import com.glasshq.liquidglass.engine.GlassButton",
      codeExamples: [
        {
          title: "Кнопки на Jetpack Compose",
          language: "kotlin",
          code: `Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
    GlassButton(onClick = { onContinue() }, tint = Color(0xFF0088FF)) {
        Text("Continue", fontWeight = FontWeight.Medium)
    }
    GlassButton(
        onClick = { onAdd() },
        modifier = Modifier.size(44.dp),
        contentPadding = PaddingValues(0.dp)
    ) {
        Icon(Icons.Rounded.Add, contentDescription = "Добавить")
    }
    GlassButton(onClick = {}, enabled = false) {
        Text("Disabled")
    }
}`,
        },
      ],
      props: [
        { name: "enabled", type: "Boolean", defaultValue: "true", description: "При false уменьшает прозрачность текста и отключает физику." },
        { name: "tint", type: "Color?", defaultValue: "null", description: "Цвет заливки стекла." },
        { name: "radius", type: "GlassRadius", defaultValue: "Capsule", description: "Форма кнопки." },
        { name: "contentPadding", type: "PaddingValues", defaultValue: "20dp × 11dp", description: "Внутренние отступы вокруг содержимого." },
      ],
      events: [
        { name: "onClick", signature: "() -> Unit", description: "Обработчик нажатия на кнопку." },
      ],
    },
  },
  {
    id: "group",
    kind: "component",
    category: "primitives",
    title: "GlassGroup",
    shortTitle: "GlassGroup",
    subtitle:
      "Объединяет несколько соседних стеклянных элементов в один проход рендера, чтобы они плавно «сплавлялись» друг с другом как ртуть при сближении и нажатии.",
    platforms: ["web", "android"],
    labKey: "Group",
    previewId: "group",
    howToRequest: [
      {
        label: "Слить ряд кнопок вместе",
        prompt:
          "Оберни три круглые кнопки действий (Лайк, Звезда, Поделиться) в GlassGroup со spacing=14, чтобы они плавно соединялись стеклом при нажатии.",
      },
      {
        label: "Объединить таб-бар и кнопку поиска",
        prompt:
          "Положи GlassTabBar и круглую кнопку поиска внутрь одного GlassGroup со spacing=6 — как на iOS, где таб-бар и поиск рисуются одним стеклом.",
      },
    ],
    web: {
      available: true,
      importLine: 'import { GlassButton, GlassGroup } from "@glass-hq/liquid-glass/react";',
      codeExamples: [
        {
          title: "Группа кнопок с эффектом слияния",
          language: "tsx",
          code: `<GlassGroup spacing={14} tint="#0088ff">
  <GlassButton className="round" aria-label="Нравится">♥</GlassButton>
  <GlassButton className="round" aria-label="Избранное">★</GlassButton>
  <GlassButton className="round" aria-label="Поделиться">↗</GlassButton>
</GlassGroup>`,
        },
      ],
      props: [
        { name: "spacing", type: "number", defaultValue: "8", description: "Расстояние в пикселях, на котором соседние фигуры начинают плавно сливаться." },
        { name: "material", type: '"regular" | "clear"', defaultValue: "из контекста", description: "Общий материал для всей группы." },
        { name: "appearance", type: '"auto" | "light" | "dark"', defaultValue: '"auto"', description: "Общая тема группы." },
        { name: "tint", type: "string", defaultValue: "undefined", description: "Общий цвет тонирования." },
      ],
      events: [
        { name: "События детей", signature: "onClick на GlassButton и др.", description: "Каждая дочерняя кнопка сохраняет собственный клик и световое пятно." },
      ],
    },
    android: {
      available: true,
      importLine: "import com.glasshq.liquidglass.engine.GlassGroup",
      summary: "Поддерживает до 8 вложенных стеклянных фигур в одном AGSL-проходе.",
      codeExamples: [
        {
          title: "GlassGroup на Compose",
          language: "kotlin",
          code: `GlassGroup(spacing = 14.dp, melt = 12.dp, tint = Color(0xFF0088FF)) {
    GlassButton(onClick = {}, modifier = Modifier.size(46.dp), contentPadding = PaddingValues(0.dp)) {
        Icon(Icons.Rounded.Favorite, contentDescription = "Heart")
    }
    GlassButton(onClick = {}, modifier = Modifier.size(46.dp), contentPadding = PaddingValues(0.dp)) {
        Icon(Icons.Rounded.Star, contentDescription = "Star")
    }
    GlassButton(onClick = {}, modifier = Modifier.size(46.dp), contentPadding = PaddingValues(0.dp)) {
        Icon(Icons.Rounded.Share, contentDescription = "Share")
    }
}`,
        },
      ],
      props: [
        { name: "spacing", type: "Dp", defaultValue: "10.dp", description: "Зазор между дочерними элементами." },
        { name: "melt", type: "Dp", defaultValue: "10.dp", description: "Сила слияния соседних фигур в AGSL-шейдере." },
        { name: "material / tint", type: "GlassMaterial? / Color?", defaultValue: "из темы", description: "Переопределяют стиль всей группы." },
      ],
      events: [
        { name: "События детей", signature: "onClick на дочерних GlassButton", description: "Координаты и flex-деформация передаются в общий шейдер автоматически." },
      ],
    },
  },
  {
    id: "edge-blur",
    kind: "component",
    category: "primitives",
    title: "GlassProgressiveBlur",
    shortTitle: "Edge blur",
    subtitle:
      "Плавное нарастающее размытие к краям экрана или контейнера (как под верхней и нижней панелями iOS). Работает только на Web.",
    platforms: ["web"],
    labKey: "Edge blur",
    previewId: "edge-blur",
    howToRequest: [
      {
        label: "Мягкие края под фиксированной шапкой",
        prompt:
          "Добавь GlassProgressiveBlur с page и top={120}, чтобы прокручиваемый текст мягко размывался к верхнему краю под навигацией.",
      },
    ],
    web: {
      available: true,
      importLine: 'import { GlassProgressiveBlur } from "@glass-hq/liquid-glass/react";',
      codeExamples: [
        {
          title: "Размытие сверху и снизу контейнера",
          language: "tsx",
          code: `// Для отдельного блока
<GlassProgressiveBlur top={120} bottom={120} max={48}>
  <div>Прокручиваемый контент</div>
</GlassProgressiveBlur>

// Для краёв всего окна браузера
<GlassProgressiveBlur page top={96} bottom={80} />`,
        },
      ],
      props: [
        { name: "top / right / bottom / left", type: "number | string", defaultValue: "undefined", description: "Глубина полосы размытия от каждого края." },
        { name: "max", type: "number", defaultValue: "64", description: "Сила blur у самого края в пикселях." },
        { name: "page", type: "boolean", defaultValue: "false", description: "Фиксирует полосы по краям viewport без дочерних элементов." },
      ],
      events: [],
    },
    android: {
      available: false,
      unavailableNote:
        "На Android прогрессивное размытие краёв пока доступно только в Web-библиотеке. На Compose рекомендуется использовать вертикальный градиент прозрачности или RenderEffect.createBlurEffect поверх прокручиваемой области.",
      codeExamples: [],
      props: [],
      events: [],
    },
  },

  // ---- Navigation ----
  {
    id: "toolbar",
    kind: "component",
    category: "navigation",
    title: "GlassToolbar",
    shortTitle: "GlassToolbar",
    subtitle:
      "Плавающая панель инструментов с разделителями, пустыми разрывами (Spacer) и скользящей подсветкой при наведении мышью.",
    platforms: ["web", "android"],
    labKey: "Toolbar",
    previewId: "toolbar",
    howToRequest: [
      {
        label: "Создать панель инструментов с меню",
        prompt:
          "Сделай GlassToolbar с тремя иконками действий, разделителем GlassToolbarSeparator, разрывом GlassToolbarSpacer и кнопкой меню «Ещё», которая открывает GlassMenu.",
      },
    ],
    web: {
      available: true,
      importLine:
        'import { GlassToolbar, GlassToolbarButton, GlassToolbarSeparator, GlassToolbarSpacer } from "@glass-hq/liquid-glass/react";',
      codeExamples: [
        {
          title: "Панель инструментов из двух разделённых капсул",
          language: "tsx",
          code: `<GlassToolbar aria-label="Инструменты">
  <GlassToolbarButton aria-label="Нравится" onClick={like}>♥</GlassToolbarButton>
  <GlassToolbarButton aria-label="Звезда" onClick={star}>★</GlassToolbarButton>
  <GlassToolbarSeparator />
  <GlassToolbarButton aria-label="Поделиться" onClick={share}>↗</GlassToolbarButton>
  <GlassToolbarSpacer />
  <GlassToolbarButton aria-label="Ещё" onClick={openMenu}>⋯</GlassToolbarButton>
</GlassToolbar>`,
        },
      ],
      props: [
        { name: "material / appearance / tint", type: "SurfaceOptions", defaultValue: "из контекста", description: "Внешний вид стеклянной панели." },
        { name: "radius", type: 'number | "capsule"', defaultValue: '"capsule"', description: "Скругление капсул тулбара." },
      ],
      events: [
        { name: "onClick (GlassToolbarButton)", signature: "MouseEventHandler", description: "Обработчик нажатия на конкретную кнопку панели." },
      ],
    },
    android: {
      available: true,
      importLine: "import com.glasshq.liquidglass.controls.GlassToolbar",
      codeExamples: [
        {
          title: "GlassToolbar в Compose",
          language: "kotlin",
          code: `GlassToolbar(tint = tint) {
    GlassToolbarButton(onClick = {}, icon = Icons.Rounded.Favorite, contentDescription = "Love")
    GlassToolbarButton(onClick = {}, icon = Icons.Rounded.Star, contentDescription = "Star")
    GlassToolbarSeparator()
    GlassToolbarButton(onClick = {}, icon = Icons.Rounded.Share, contentDescription = "Share")
    Spacer(Modifier.width(12.dp))
    GlassToolbarButton(onClick = {}, icon = Icons.Rounded.MoreHoriz, contentDescription = "More")
}`,
        },
      ],
      props: [
        { name: "tint", type: "Color?", defaultValue: "null", description: "Цвет тонирования панели." },
        { name: "icon / contentDescription", type: "ImageVector / String", defaultValue: "обязательны", description: "Параметры кнопки GlassToolbarButton." },
      ],
      events: [
        { name: "onClick", signature: "() -> Unit", description: "Вызывается при нажатии на GlassToolbarButton." },
      ],
    },
  },
  {
    id: "tabbar",
    kind: "component",
    category: "navigation",
    title: "GlassTabBar",
    shortTitle: "GlassTabBar",
    subtitle:
      "Плавающий нижний таб-бар в стиле iOS: выбранная вкладка поднимается в преломляющую линзу и следует за пальцем с увеличением 1.16×.",
    platforms: ["web", "android"],
    labKey: "Tab bar",
    previewId: "tabbar",
    howToRequest: [
      {
        label: "Нижний таб-бар с перетаскиваемой линзой",
        prompt:
          "Добавь нижний GlassTabBar на 3 вкладки (Главная, Избранное, Поиск) с контролируемым состоянием value / onValueChange и иконками. При желании объедини с круглой кнопкой поиска внутри GlassGroup.",
      },
    ],
    web: {
      available: true,
      importLine: 'import { GlassTab, GlassTabBar } from "@glass-hq/liquid-glass/react";',
      codeExamples: [
        {
          title: "Контролируемый таб-бар",
          language: "tsx",
          code: `const [tab, setTab] = useState<"home" | "saved" | "profile">("home");

<GlassTabBar value={tab} onValueChange={setTab} onReselect={scrollToTop} aria-label="Навигация">
  <GlassTab value="home" label="Главная" icon={<HomeIcon />} />
  <GlassTab value="saved" label="Избранное" icon={<StarIcon />} />
  <GlassTab value="profile" label="Профиль" icon={<UserIcon />} />
</GlassTabBar>`,
        },
      ],
      props: [
        { name: "value / defaultValue", type: "string", defaultValue: "undefined", description: "Идентификатор активной вкладки." },
        { name: "tint", type: "string", defaultValue: "undefined", description: "Акцентный цвет активной вкладки внутри линзы." },
        { name: "icon / label (GlassTab)", type: "ReactNode", defaultValue: "undefined", description: "Иконка и подпись вкладки." },
      ],
      events: [
        { name: "onValueChange", signature: "(value: string) => void", description: "Вызывается при выборе другой вкладки кликом, перетаскиванием линзы или стрелками." },
        { name: "onReselect", signature: "(value: string) => void", description: "Срабатывает при повторном нажатии на уже активную вкладку (например, скролл вверх)." },
      ],
    },
    android: {
      available: true,
      importLine: "import com.glasshq.liquidglass.controls.GlassTabBar",
      codeExamples: [
        {
          title: "GlassTabBar в Compose",
          language: "kotlin",
          code: `var selectedTab by remember { mutableStateOf("heart") }
val tabs = listOf(
    GlassTabItem("heart", "Loved", Icons.Rounded.Favorite),
    GlassTabItem("star", "Starred", Icons.Rounded.Star),
    GlassTabItem("copy", "Copies", Icons.Rounded.ContentCopy)
)

GlassTabBar(
    tabs = tabs,
    selectedId = selectedTab,
    onSelect = { selectedTab = it },
    tint = Color(0xFF0088FF)
)`,
        },
      ],
      props: [
        { name: "tabs", type: "List<GlassTabItem>", defaultValue: "обязателен", description: "Список вкладок (id, label, icon)." },
        { name: "selectedId", type: "String", defaultValue: "обязателен", description: "Текущая выбранная вкладка." },
        { name: "tint", type: "Color?", defaultValue: "акцент темы", description: "Цвет увеличенной активной вкладки под линзой." },
      ],
      events: [
        { name: "onSelect", signature: "(id: String) -> Unit", description: "Вызывается при тапе или после перетаскивания линзы на другую вкладку." },
      ],
    },
  },
  {
    id: "segmented",
    kind: "component",
    category: "navigation",
    title: "GlassSegmented",
    shortTitle: "GlassSegmented",
    subtitle:
      "Сегментный переключатель с пружинным бегунком, который при перетаскивании поднимается в стеклянную линзу. Подходит и для переключения режимов, и для вкладок.",
    platforms: ["web", "android"],
    labKey: "Segments",
    previewId: "segmented",
    howToRequest: [
      {
        label: "Переключатель периода (День / Неделя / Месяц)",
        prompt:
          "Добавь GlassSegmented с вариантами День, Неделя, Месяц, Год. Если он стоит прямо поверх фото — включи стеклянный трек (glass / glassTrack).",
      },
    ],
    web: {
      available: true,
      importLine:
        'import { GlassSegmented, GlassSegmentedItem } from "@glass-hq/liquid-glass/react";',
      codeExamples: [
        {
          title: "Обычный и стеклянный сегментный контрол",
          language: "tsx",
          code: `const [period, setPeriod] = useState("Week");

<GlassSegmented glass value={period} onValueChange={setPeriod} aria-label="Период">
  {["Day", "Week", "Month", "Year"].map((item) => (
    <GlassSegmentedItem key={item} value={item}>
      {item}
    </GlassSegmentedItem>
  ))}
</GlassSegmented>`,
        },
      ],
      props: [
        { name: "value / defaultValue", type: "string", defaultValue: "undefined", description: "Выбранный сегмент." },
        { name: "kind", type: '"radio" | "tabs"', defaultValue: '"radio"', description: "ARIA-роль: выбор параметра или переключение вкладок." },
        { name: "glass", type: "boolean", defaultValue: "false", description: "Делает сам трек стеклянным (для размещения поверх контента)." },
      ],
      events: [
        { name: "onValueChange", signature: "(value: string) => void", description: "Срабатывает при клике, свайпе по бегунку или клавишах ←/→." },
        { name: "onReselect", signature: "(value: string) => void", description: "Срабатывает при повторном выборе активного пункта." },
      ],
    },
    android: {
      available: true,
      importLine: "import com.glasshq.liquidglass.controls.GlassSegmented",
      codeExamples: [
        {
          title: "GlassSegmented в Compose",
          language: "kotlin",
          code: `var selected by remember { mutableIntStateOf(1) }

GlassSegmented(
    options = listOf("Day", "Week", "Month", "Year"),
    selectedIndex = selected,
    onSelect = { selected = it },
    glassTrack = true,
    modifier = Modifier.fillMaxWidth()
)`,
        },
      ],
      props: [
        { name: "options", type: "List<String>", defaultValue: "обязателен", description: "Подписи сегментов." },
        { name: "selectedIndex", type: "Int", defaultValue: "обязателен", description: "Индекс выбранного пункта." },
        { name: "glassTrack", type: "Boolean", defaultValue: "false", description: "Оборачивает дорожку в GlassSurface." },
      ],
      events: [
        { name: "onSelect", signature: "(index: Int) -> Unit", description: "Вызывается при выборе или перетаскивании линзы на новый индекс." },
      ],
    },
  },

  // ---- Inputs ----
  {
    id: "switch",
    kind: "component",
    category: "inputs",
    title: "GlassSwitch",
    shortTitle: "GlassSwitch",
    subtitle:
      "Точная копия переключателя iOS: при удержании бегунок увеличивается, превращается в стеклянную линзу и тянется с упругим сопротивлением.",
    platforms: ["web", "android"],
    labKey: "Switch",
    previewId: "switch",
    howToRequest: [
      {
        label: "Добавить переключатель «Весь день»",
        prompt:
          "Поставь GlassSwitch справа от подписи «Весь день» с цветом tint=\"#34c759\". При включении плавно скрывай строку выбора времени.",
      },
    ],
    web: {
      available: true,
      importLine: 'import { GlassSwitch } from "@glass-hq/liquid-glass/react";',
      codeExamples: [
        {
          title: "Контролируемый переключатель",
          language: "tsx",
          code: `const [allDay, setAllDay] = useState(false);

<GlassSwitch
  checked={allDay}
  onCheckedChange={setAllDay}
  tint="#34c759"
  aria-label="Весь день"
/>`,
        },
      ],
      props: [
        { name: "checked / defaultChecked", type: "boolean", defaultValue: "false", description: "Состояние переключателя." },
        { name: "tint", type: "string", defaultValue: "#34c759", description: "Цвет дорожки во включённом состоянии." },
        { name: "name", type: "string", defaultValue: "undefined", description: "Создаёт скрытый input для отправки нативной HTML-формы." },
        { name: "disabled", type: "boolean", defaultValue: "false", description: "Блокирует переключение." },
      ],
      events: [
        { name: "onCheckedChange", signature: "(checked: boolean) => void", description: "Вызывается при тапе, свайпе бегунка через центр или нажатии Space/Enter." },
      ],
    },
    android: {
      available: true,
      importLine: "import com.glasshq.liquidglass.controls.GlassSwitch",
      codeExamples: [
        {
          title: "GlassSwitch в Compose",
          language: "kotlin",
          code: `var allDay by remember { mutableStateOf(false) }

GlassSwitch(
    checked = allDay,
    onCheckedChange = { allDay = it },
    tint = Color(0xFF34C759)
)`,
        },
      ],
      props: [
        { name: "checked", type: "Boolean", defaultValue: "обязателен", description: "Текущее состояние." },
        { name: "enabled", type: "Boolean", defaultValue: "true", description: "Включает/отключает жесты." },
        { name: "tint", type: "Color?", defaultValue: "#34C759", description: "Цвет активной дорожки." },
      ],
      events: [
        { name: "onCheckedChange", signature: "(Boolean) -> Unit", description: "Срабатывает при отпускании после тапа или свайпа." },
      ],
    },
  },
  {
    id: "slider",
    kind: "component",
    category: "inputs",
    title: "GlassSlider",
    shortTitle: "GlassSlider",
    subtitle:
      "Ползунок с резиновым растяжением дорожки за границами диапазона, дискретными метками (ticks) и преломляющей ручкой-линзой.",
    platforms: ["web", "android"],
    labKey: "Slider",
    previewId: "slider",
    howToRequest: [
      {
        label: "Ползунок с шагом и делениями",
        prompt:
          "Добавь GlassSlider от 0 до 60 с шагом step=15 и видимыми делениями ticks для выбора времени напоминания.",
      },
      {
        label: "Плавный ползунок громкости или оттенка",
        prompt:
          "Сделай плавный GlassSlider от 0 до 100 с live-обновлением onValueChange и сохранением результата на onValueCommitted.",
      },
    ],
    web: {
      available: true,
      importLine: 'import { GlassSlider } from "@glass-hq/liquid-glass/react";',
      codeExamples: [
        {
          title: "Плавный и ступенчатый слайдеры",
          language: "tsx",
          code: `const [volume, setVolume] = useState(40);
const [alert, setAlert] = useState(15);

<GlassSlider value={volume} onValueChange={setVolume} aria-label="Громкость" />
<GlassSlider
  value={alert}
  onValueChange={setAlert}
  onValueCommitted={(final) => savePreference(final)}
  min={0}
  max={60}
  step={15}
  ticks
  tint="#0088ff"
  aria-label="Напоминание"
/>`,
        },
      ],
      props: [
        { name: "value / defaultValue", type: "number", defaultValue: "min", description: "Текущее значение." },
        { name: "min / max", type: "number", defaultValue: "0 / 100", description: "Границы диапазона." },
        { name: "step", type: "number", defaultValue: "1", description: "Шаг дискретизации (0 — без привязки)." },
        { name: "ticks", type: "boolean", defaultValue: "false", description: "Показывает точки на каждом шаге." },
        { name: "jumps", type: "boolean", defaultValue: "true", description: "Прыгает ли бегунок при клике по дорожке." },
        { name: "tint", type: "string", defaultValue: "#0088ff", description: "Цвет заполненной части трека." },
      ],
      events: [
        { name: "onValueChange", signature: "(value: number) => void", description: "Вызывается непрерывно при движении пальца или клавишах." },
        { name: "onValueCommitted", signature: "(value: number) => void", description: "Вызывается один раз после отпускания ползунка." },
      ],
    },
    android: {
      available: true,
      importLine: "import com.glasshq.liquidglass.controls.GlassSlider",
      codeExamples: [
        {
          title: "GlassSlider в Compose",
          language: "kotlin",
          code: `var alert by remember { mutableFloatStateOf(15f) }

GlassSlider(
    value = alert,
    onValueChange = { alert = it },
    valueRange = 0f..60f,
    step = 15f,
    ticks = true,
    tint = Color(0xFF0088FF)
)`,
        },
      ],
      props: [
        { name: "value", type: "Float", defaultValue: "обязателен", description: "Текущее значение." },
        { name: "valueRange", type: "ClosedFloatingPointRange<Float>", defaultValue: "0f..100f", description: "Минимум и максимум." },
        { name: "step", type: "Float", defaultValue: "0f", description: "Шаг (0f — плавно)." },
        { name: "ticks", type: "Boolean", defaultValue: "false", description: "Рисует точки на шагах." },
      ],
      events: [
        { name: "onValueChange", signature: "(Float) -> Unit", description: "Обновляется при перетаскивании и после привязки к шагу." },
      ],
    },
  },
  {
    id: "pad",
    kind: "component",
    category: "inputs",
    title: "GlassPad",
    shortTitle: "GlassPad",
    subtitle:
      "Двумерный ползунок (от 0 до 1 по X и Y) с поднимающейся стеклянной ручкой — основа для палитры Spectrum и цветовых кругов.",
    platforms: ["web"],
    labKey: "Pad",
    previewId: "pad",
    howToRequest: [
      {
        label: "2D-площадка для выбора оттенка или координат",
        prompt:
          "Используй GlassPad поверх CSS-градиента насыщенности/яркости. Передавай value={{ x, y }} и обновляй цвет через onValueChange.",
      },
    ],
    web: {
      available: true,
      importLine: 'import { GlassPad } from "@glass-hq/liquid-glass/react";',
      codeExamples: [
        {
          title: "Палитра насыщенности и яркости",
          language: "tsx",
          code: `const [pos, setPos] = useState({ x: 0.3, y: 0.4 });

<GlassPad
  value={pos}
  onValueChange={setPos}
  aria-label="Спектр цвета"
  style={{
    width: 240,
    height: 160,
    borderRadius: 24,
    background: "linear-gradient(transparent, #000), linear-gradient(90deg, #fff, #0088ff)",
  }}
/>`,
        },
      ],
      props: [
        { name: "value", type: "{ x: number; y: number }", defaultValue: "обязателен", description: "Нормализованные координаты ручки от 0 до 1." },
        { name: "disabled", type: "boolean", defaultValue: "false", description: "Блокирует ввод." },
      ],
      events: [
        { name: "onValueChange", signature: "(value: { x: number; y: number }) => void", description: "Непрерывно сообщает новое положение ручки." },
        { name: "onValueCommitted", signature: "() => void", description: "Вызывается после отпускания." },
      ],
    },
    android: {
      available: false,
      unavailableNote:
        "На Android двумерный выбор цвета встроен прямо внутрь вкладки Spectrum компонента GlassColorPicker (Canvas + pointerInput).",
      codeExamples: [],
      props: [],
      events: [],
    },
  },
];
