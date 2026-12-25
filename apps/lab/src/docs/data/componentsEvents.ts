import type { DocPage } from "../types";

export const eventAndOverlayPages: readonly DocPage[] = [
  // ---- Pickers / Events ----
  {
    id: "color-picker",
    kind: "component",
    category: "pickers",
    title: "GlassColorPicker (Выбор цвета)",
    shortTitle: "Выбор цвета",
    subtitle:
      "Выбор цвета в стиле iOS (UIColorPickerViewController): синхронизированные сетка 12×8 (Grid), спектр с радужным ползунком оттенка (Spectrum), живые RGB-градиенты и ввод Display P3 Hex (Sliders), пипетка (EyeDropper) и кликабельный значок копирования HEX.",
    platforms: ["web", "android"],
    labKey: "Color picker",
    previewId: "color-picker",
    web: {
      available: true,
      importLine: 'import { GlassColorPicker } from "@BriitneySpears/liquid-glass/react";',
      summary:
        "Переключение между Grid, Spectrum и Sliders полностью синхронизирует HSV/RGB-состояние: бегунок радужного оттенка Hue, живые шкалы Red/Green/Blue и ручной ввод Display P3 Hex всегда отражают актуальный цвет.",
      codeExamples: [
        {
          title: "Отдельный ивент выбора цвета",
          language: "tsx",
          code: `import { useState } from "react";
import { GlassColorPicker } from "@BriitneySpears/liquid-glass/react";

export function ColorEvent() {
  const [color, setColor] = useState("#0088ff");

  return (
    <GlassColorPicker
      value={color}
      onValueChange={setColor}
      tint={color}
    />
  );
}

// Внутри формы / листа без собственной карточки:
<GlassColorPicker surface={false} value={color} onValueChange={setColor} />`,
        },
      ],
      props: [
        { name: "value", type: "string (HEX)", defaultValue: "обязателен", description: "Текущий выбранный цвет в формате #RRGGBB." },
        { name: "surface", type: "boolean", defaultValue: "true", description: "Оборачивает ли пикер в отдельную карточку GlassSurface." },
        { name: "radius", type: "number", defaultValue: "30", description: "Скругление карточки, когда surface=true." },
        { name: "material / appearance / tint", type: "SurfaceOptions", defaultValue: "из контекста", description: "Оптический стиль внешней карточки." },
      ],
      events: [
        { name: "onValueChange", signature: "(hex: string) => void", description: "Вызывается при клике по ячейке Grid, движении в Spectrum, изменении R/G/B-градиентов, вводе Display P3 Hex, выборе пипеткой или нажатии на образец." },
      ],
      tips: [
        "Клик по капсуле с кружком и кодом цвета в правом верхнем углу копирует HEX-код в буфер обмена.",
        "В поддерживаемых браузерах (Chrome / Edge / Safari 18+) в шапке автоматически появляется кнопка экранной пипетки (EyeDropper).",
        "Кнопка «+» в нижнем ряду сохраняет текущий цвет в список быстрых образцов (хранятся до 8 последних цветов).",
      ],
    },
    android: {
      available: true,
      importLine: "import com.glasshq.liquidglass.controls.GlassColorPicker",
      summary:
        "Использует AnimatedContent с SizeTransform и пружиной для плавного изменения высоты при переключении вкладок Grid, Spectrum и Sliders.",
      codeExamples: [
        {
          title: "GlassColorPicker в Jetpack Compose",
          language: "kotlin",
          code: `var color by remember { mutableStateOf(Color(0xFF0088FF)) }

GlassColorPicker(
    color = color,
    onColorChange = { color = it },
    surface = true,
    tint = color
)

// Внутри модального листа без внешней карточки:
GlassColorPicker(
    color = color,
    onColorChange = { color = it },
    surface = false
)`,
        },
      ],
      props: [
        { name: "color", type: "Color", defaultValue: "обязателен", description: "Текущий выбранный цвет Compose." },
        { name: "surface", type: "Boolean", defaultValue: "true", description: "Оборачивает ли пикер в GlassSurface(radius = 30f)." },
        { name: "tint", type: "Color?", defaultValue: "null", description: "Тонирование внешней стеклянной карточки." },
      ],
      events: [
        { name: "onColorChange", signature: "(Color) -> Unit", description: "Вызывается при выборе цвета в сетке, спектре, RGB-слайдерах или свотчах." },
      ],
    },
  },
  {
    id: "date-picker",
    kind: "component",
    category: "pickers",
    title: "GlassDatePicker (Выбор даты)",
    shortTitle: "Выбор даты",
    subtitle:
      "Календарный выбор даты в стиле iOS: кнопка «Месяц Год ›» в шапке мгновенно открывает 3D-барабан быстрого выбора месяца и года (1940–2060), есть кнопка «Сегодня», ограничения min/max и русская/английская локализация.",
    platforms: ["web", "android"],
    labKey: "Date picker",
    previewId: "date-picker",
    web: {
      available: true,
      importLine: 'import { GlassDatePicker } from "@BriitneySpears/liquid-glass/react";',
      summary:
        "Нажатие на «December 2026 ›» или «Декабрь 2026 ›» плавно заменяет сетку чисел на двухколоночный 3D-барабан Месяц/Год через GlassPickerView и SmoothHeight — больше не нужно листать десятки месяцев стрелками.",
      codeExamples: [
        {
          title: "Использование GlassDatePicker с локалью и границами",
          language: "tsx",
          code: `import { useState } from "react";
import { GlassDatePicker } from "@BriitneySpears/liquid-glass/react";

export function DateEvent() {
  const [date, setDate] = useState(() => new Date());

  return (
    <GlassDatePicker
      value={date}
      onValueChange={setDate}
      locale="ru"
      tint="#0088ff"
    />
  );
}`,
        },
      ],
      props: [
        { name: "value", type: "Date", defaultValue: "обязателен", description: "Текущая выбранная дата." },
        { name: "locale", type: '"en" | "ru"', defaultValue: '"en"', description: "Язык названий месяцев, дней недели и кнопки Today / Сегодня." },
        { name: "min / max", type: "Date", defaultValue: "undefined", description: "Минимальная и максимальная доступные даты (дни вне диапазона отключаются)." },
        { name: "surface", type: "boolean", defaultValue: "true", description: "Показывать ли внешнюю стеклянную карточку." },
        { name: "tint", type: "string", defaultValue: "#0088ff", description: "Цвет кружка выбранного дня, шеврона и сегодняшней даты." },
        { name: "radius", type: "number", defaultValue: "30", description: "Скругление карточки." },
      ],
      events: [
        { name: "onValueChange", signature: "(date: Date) => void", description: "Вызывается при выборе дня в сетке, прокрутке 3D-барабана месяца/года или нажатии Today / Сегодня." },
      ],
      tips: [
        "Чтобы перейти на другой год (например, 1995 или 2035), нажмите на заголовок месяца и года со стрелкой в левом верхнем углу календаря.",
      ],
    },
    android: {
      available: true,
      importLine: "import com.glasshq.liquidglass.controls.GlassDatePicker",
      summary: "Использует animateContentSize с пружинной анимацией для плавной смены высоты между месяцами.",
      codeExamples: [
        {
          title: "GlassDatePicker в Compose",
          language: "kotlin",
          code: `var date by remember { mutableStateOf(LocalDate.now()) }

GlassDatePicker(
    selectedDate = date,
    onSelectDate = { date = it },
    surface = true,
    tint = Color(0xFF0088FF)
)`,
        },
      ],
      props: [
        { name: "selectedDate", type: "LocalDate", defaultValue: "обязателен", description: "Выбранная дата." },
        { name: "surface", type: "Boolean", defaultValue: "true", description: "Рисовать ли стеклянную обёртку." },
        { name: "tint", type: "Color?", defaultValue: "#0088FF", description: "Акцент выбранного дня." },
      ],
      events: [
        { name: "onSelectDate", signature: "(LocalDate) -> Unit", description: "Срабатывает при выборе числа в сетке или нажатии Today." },
      ],
    },
  },
  {
    id: "time-picker",
    kind: "component",
    category: "pickers",
    title: "GlassTimePicker (Выбор времени)",
    shortTitle: "Выбор времени",
    subtitle:
      "Барабанный выбор времени (часы и минуты) на 3D-цилиндрах с инерцией, зацикленной прокруткой и центральной стеклянной полосой выделения.",
    platforms: ["web", "android"],
    labKey: "Time picker",
    previewId: "time-picker",
    web: {
      available: true,
      importLine: 'import { GlassTimePicker } from "@BriitneySpears/liquid-glass/react";',
      codeExamples: [
        {
          title: "Барабан выбора часов и минут",
          language: "tsx",
          code: `import { useState } from "react";
import { GlassTimePicker } from "@BriitneySpears/liquid-glass/react";

export function TimeEvent() {
  const [hour, setHour] = useState(14);
  const [minute, setMinute] = useState(30);

  return (
    <GlassTimePicker
      hour={hour}
      minute={minute}
      minuteStep={5}
      onTimeChange={(nextH, nextM) => {
        setHour(nextH);
        setMinute(nextM);
      }}
    />
  );
}`,
        },
      ],
      props: [
        { name: "hour / minute", type: "number", defaultValue: "обязательны", description: "Часы (0–23) и минуты (0–59)." },
        { name: "format", type: '"24h" | "12h"', defaultValue: '"24h"', description: "24-часовой режим (00–23) или 12-часовой (1–12 + барабан AM/PM)." },
        { name: "minuteStep", type: "number", defaultValue: "1", description: "Шаг минут в барабане (например, 5, 15 или 30)." },
        { name: "surface", type: "boolean", defaultValue: "true", description: "Включает внешнюю карточку GlassSurface." },
        { name: "radius", type: "number", defaultValue: "30", description: "Радиус карточки." },
      ],
      events: [
        { name: "onTimeChange", signature: "(hour: number, minute: number) => void", description: "Срабатывает при прокрутке, клике по соседнему числу, переключении AM/PM или завершении инерционного броска." },
      ],
      tips: [
        "Работает и мышью (перетаскивание и колесо прокрутки), и плавно на тачпаде, и пальцем на телефоне с физикой инерции, а также с клавиатуры (↑/↓, PageUp/PageDown).",
      ],
    },
    android: {
      available: true,
      importLine: "import com.glasshq.liquidglass.controls.GlassTimePicker",
      codeExamples: [
        {
          title: "GlassTimePicker в Compose",
          language: "kotlin",
          code: `var hour by remember { mutableIntStateOf(14) }
var minute by remember { mutableIntStateOf(30) }

GlassTimePicker(
    hour = hour,
    minute = minute,
    minuteStep = 5,
    onTimeChange = { nextH, nextM ->
        hour = nextH
        minute = nextM
    }
)`,
        },
      ],
      props: [
        { name: "hour / minute", type: "Int", defaultValue: "обязательны", description: "Часы и минуты." },
        { name: "minuteStep", type: "Int", defaultValue: "1", description: "Шаг минут." },
        { name: "surface", type: "Boolean", defaultValue: "true", description: "Отображать ли стеклянную карточку." },
      ],
      events: [
        { name: "onTimeChange", signature: "(Int, Int) -> Unit", description: "Вызывается при смене часа или минуты на барабане." },
      ],
    },
  },
  {
    id: "wheel-picker",
    kind: "component",
    category: "pickers",
    title: "GlassPickerView (Барабан)",
    shortTitle: "3D-барабан",
    subtitle:
      "Мультиколоночный барабан в стиле iOS UIPickerView: 1–4 колонки с единой капсулой выбора, три режима отображения (Titles, Attributed, Views), инерция и 3D-затухание краёв.",
    platforms: ["web", "android"],
    labKey: "Picker view",
    previewId: "wheel-picker",
    web: {
      available: true,
      importLine:
        'import { GlassPickerView, GlassWheelPicker } from "@BriitneySpears/liquid-glass/react";',
      codeExamples: [
        {
          title: "Мультиколоночный GlassPickerView",
          language: "tsx",
          code: `const [hour, setHour] = useState(12);
const [minute, setMinute] = useState(30);

<GlassPickerView
  columns={[
    { id: "hour", items: hours, value: hour, onValueChange: setHour, loop: true },
    { id: "minute", items: minutes, value: minute, onValueChange: setMinute, loop: true },
  ]}
/>`,
        },
        {
          title: "Режим Views / Attributed через renderItem",
          language: "tsx",
          code: `<GlassWheelPicker
  items={["Monday", "Tuesday", "Wednesday"]}
  value={idx}
  onValueChange={setIdx}
  renderItem={(label, index) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
      <span style={{ width: 8, height: 8, borderRadius: 99, background: colors[index] }} />
      {label}
    </span>
  )}
/>`,
        },
      ],
      props: [
        { name: "columns", type: "readonly GlassPickerColumn[]", defaultValue: "обязателен", description: "Массив колонок барабана: items, value, onValueChange, loop, width, renderItem." },
        { name: "surface", type: "boolean", defaultValue: "false", description: "Оборачивает ли барабан во внешнюю стеклянную карточку GlassSurface." },
        { name: "renderItem", type: "(label, index) => ReactNode", defaultValue: "—", description: "Кастомный рендер строк для режимов Attributed и Views." },
        { name: "loop", type: "boolean", defaultValue: "false", description: "Бесконечная круговая прокрутка (true) или упругие границы (false)." },
      ],
      events: [
        { name: "onValueChange", signature: "(index: number) => void", description: "Вызывается при прокрутке, клике по строке или завершении инерции колонки." },
      ],
    },
    android: {
      available: true,
      importLine: "import com.glasshq.liquidglass.controls.GlassWheelPicker",
      codeExamples: [
        {
          title: "GlassWheelPicker в Compose",
          language: "kotlin",
          code: `val items = listOf("5 мин", "15 мин", "30 мин", "1 час")
var selected by remember { mutableIntStateOf(1) }

GlassWheelPicker(
    items = items,
    selectedIndex = selected,
    onSelect = { selected = it },
    loop = false
)`,
        },
      ],
      props: [
        { name: "items", type: "List<String>", defaultValue: "обязателен", description: "Строки барабана." },
        { name: "selectedIndex", type: "Int", defaultValue: "обязателен", description: "Активный индекс." },
        { name: "loop", type: "Boolean", defaultValue: "false", description: "Зацикливать ли колесо." },
      ],
      events: [
        { name: "onSelect", signature: "(Int) -> Unit", description: "Возвращает индекс выбранного элемента." },
      ],
    },
  },

  // ---- Menus & Overlays ----
  {
    id: "menu",
    kind: "component",
    category: "overlays",
    title: "GlassMenu",
    shortTitle: "GlassMenu",
    subtitle:
      "Выпадающее меню с превращением из кнопки-триггера, иконками, галочками, деструктивными пунктами и вложенными подменю прямо на месте (как на iOS).",
    platforms: ["web"],
    labKey: "Menu",
    previewId: "menu",
    web: {
      available: true,
      importLine:
        'import { GlassMenu, GlassMenuHeading, GlassMenuItem, GlassMenuPopup, GlassMenuSeparator, GlassMenuSubmenu, GlassMenuSubmenuPopup, GlassMenuSubmenuTrigger, GlassMenuTrigger } from "@BriitneySpears/liquid-glass/react";',
      codeExamples: [
        {
          title: "Меню сортировки с галочкой и подменю",
          language: "tsx",
          code: `const [sort, setSort] = useState("Имя");

<GlassMenu>
  <GlassMenuTrigger tint="#0088ff">Сортировка: {sort}</GlassMenuTrigger>
  <GlassMenuPopup aria-label="Сортировка">
    <GlassMenuHeading>Сортировать по</GlassMenuHeading>
    {["Имя", "Дата", "Размер"].map((name) => (
      <GlassMenuItem
        key={name}
        checked={name === sort}
        onSelect={() => setSort(name)}
      >
        {name}
      </GlassMenuItem>
    ))}
    <GlassMenuSeparator />
    <GlassMenuSubmenu>
      <GlassMenuSubmenuTrigger>Добавить в</GlassMenuSubmenuTrigger>
      <GlassMenuSubmenuPopup>
        <GlassMenuItem>Библиотека</GlassMenuItem>
        <GlassMenuItem>Новый альбом</GlassMenuItem>
      </GlassMenuSubmenuPopup>
    </GlassMenuSubmenu>
    <GlassMenuItem destructive onSelect={removeItem}>Удалить</GlassMenuItem>
  </GlassMenuPopup>
</GlassMenu>`,
        },
      ],
      props: [
        { name: "open / defaultOpen", type: "boolean", defaultValue: "false", description: "Управляет открытием меню." },
        { name: "align (Popup)", type: '"auto" | "start" | "end"', defaultValue: '"auto"', description: "Выравнивание панели относительно кнопки." },
        { name: "checked / destructive (Item)", type: "boolean", defaultValue: "undefined", description: "Галочка выбора или красный опасный пункт." },
        { name: "detail (Item)", type: "ReactNode", defaultValue: "undefined", description: "Вторая строка описания под названием." },
        { name: "closeOnSelect (Item)", type: "boolean", defaultValue: "true", description: "Закрывать ли меню после клика по пункту." },
      ],
      events: [
        { name: "onOpenChange", signature: "(open: boolean) => void", description: "Открытие или закрытие основного меню (и подменю)." },
        { name: "onSelect (Item)", signature: "(event: Event) => void", description: "Выбор пункта. Вызов event.preventDefault() оставляет меню открытым." },
      ],
    },
    android: {
      available: false,
      unavailableNote:
        "Стеклянное выпадающее меню с превращением из кнопки пока реализовано в Web-библиотеке. На Android используйте DropdownMenu или GlassFormSheetOverlay.",
      codeExamples: [],
      props: [],
      events: [],
    },
  },
  {
    id: "context-menu",
    kind: "component",
    category: "overlays",
    title: "GlassContextMenu",
    shortTitle: "Context menu",
    subtitle:
      "Контекстное меню, которое открывается в точке клика правой кнопкой мыши, долгого нажатия на телефоне или клавиши меню.",
    platforms: ["web"],
    labKey: "Context menu",
    previewId: "context-menu",
    web: {
      available: true,
      importLine:
        'import { GlassContextMenu, GlassContextMenuTrigger, GlassMenuItem, GlassMenuPopup } from "@BriitneySpears/liquid-glass/react";',
      codeExamples: [
        {
          title: "Область с контекстным меню",
          language: "tsx",
          code: `<GlassContextMenu>
  <GlassContextMenuTrigger ignore="input, textarea">
    Нажмите правой кнопкой или удерживайте
  </GlassContextMenuTrigger>
  <GlassMenuPopup aria-label="Действия">
    <GlassMenuItem onSelect={share}>Поделиться</GlassMenuItem>
    <GlassMenuItem destructive onSelect={remove}>Удалить</GlassMenuItem>
  </GlassMenuPopup>
</GlassContextMenu>`,
        },
      ],
      props: [
        { name: "ignore (Trigger)", type: "string (CSS-селектор)", defaultValue: "undefined", description: "Элементы внутри зоны, где нужно оставить нативное меню браузера." },
        { name: "render (Trigger)", type: "ReactElement", defaultValue: "<div />", description: "Какой элемент сделать триггером." },
      ],
      events: [
        { name: "onOpenChange", signature: "(open: boolean) => void", description: "Срабатывает при открытии/закрытии контекстного меню." },
        { name: "onSelect", signature: "(event: Event) => void", description: "Срабатывает при выборе пункта меню." },
      ],
    },
    android: {
      available: false,
      unavailableNote: "Контекстное меню по долгому нажатию доступно в Web-библиотеке.",
      codeExamples: [],
      props: [],
      events: [],
    },
  },
  {
    id: "form-sheet",
    kind: "component",
    category: "overlays",
    title: "Form Sheet (Модальное окно)",
    shortTitle: "Form sheet",
    subtitle:
      "Адаптивное окно создания формы в стиле iPadOS и iOS: на больших экранах плавает по центру со скруглением всех 4 углов, на телефоне прижимается к низу на всю ширину с полоской-хватателем. Внутри плавно раскрываются Color, Date и Time picker.",
    platforms: ["web", "android"],
    labKey: "Form sheet",
    previewId: "form-sheet",
    web: {
      available: true,
      importLine: 'import { GlassButton, GlassColorPicker, GlassDatePicker, GlassSurface, GlassSwitch, GlassTimePicker } from "@BriitneySpears/liquid-glass/react";',
      summary:
        "Строится поверх нативного <dialog>, анимируется через translate/scale из-под экрана и включает GlassColorPicker, GlassDatePicker и GlassTimePicker с surface={false} внутри CSS-grid раскрывашек.",
      codeExamples: [
        {
          title: "Адаптивный Form Sheet (фрагмент)",
          language: "tsx",
          code: `<dialog ref={dialog} className="form-sheet-dialog" data-phase={phase}>
  <GlassSurface radius={compact ? [34, 34, 0, 0] : 34} className="form-sheet">
    <header className="form-sheet-header">
      <GlassButton className="round" onClick={closeSheet}>✕</GlassButton>
      <h2>Новое событие</h2>
      <GlassButton type="submit" className="round" tint={accent}>✓</GlassButton>
    </header>

    <div className="sheet-group">
      <div className="sheet-row">
        <span>Весь день</span>
        <GlassSwitch checked={allDay} onCheckedChange={setAllDay} tint={accent} />
      </div>
      {/* Раскрывающаяся панель с surface={false} */}
      <div className="sheet-drawer" data-open={picker === "date"}>
        <div className="sheet-drawer-clip">
          <GlassDatePicker surface={false} value={date} onValueChange={setDate} />
        </div>
      </div>
    </div>
  </GlassSurface>
</dialog>`,
        },
      ],
      props: [
        { name: "radius", type: "compact ? [34,34,0,0] : 34", defaultValue: "адаптивный", description: "Полное скругление на десктопе и только верх на телефоне." },
        { name: "data-phase", type: '"closed" | "opening" | "open" | "closing"', defaultValue: '"closed"', description: "Фаза анимации выезда и скрытия окна." },
      ],
      events: [
        { name: "onCancel / backdrop click", signature: "DialogEvent", description: "Перехватывает Escape и клик вне листа для плавного закрытия." },
        { name: "onSubmit", signature: "FormEvent", description: "Сохраняет данные формы и запускает анимацию закрытия." },
      ],
    },
    android: {
      available: true,
      importLine: "import com.glasshq.liquidglass.controls.GlassFormSheetOverlay",
      summary:
        "Автоматически определяет ширину экрана через BoxWithConstraints: до 600dp прижимается к низу на всю ширину с нижним safe-area отступом, от 600dp — центрируется как на iPadOS.",
      codeExamples: [
        {
          title: "Подключение GlassFormSheetOverlay",
          language: "kotlin",
          code: `var sheetOpen by remember { mutableStateOf(false) }
var savedNote by remember { mutableStateOf<String?>(null) }

// Внутри GlassBackdropHost:
GlassButton(onClick = { sheetOpen = true }) {
    Text("New Event (Form Sheet)")
}

GlassFormSheetOverlay(
    visible = sheetOpen,
    onDismiss = { sheetOpen = false },
    onSaved = { summary -> savedNote = summary },
    tint = tint
)`,
        },
      ],
      props: [
        { name: "visible", type: "Boolean", defaultValue: "обязателен", description: "Показывает/прячет лист с пружинной анимацией выезда снизу." },
        { name: "tint", type: "Color?", defaultValue: "null", description: "Опциональный оттенок стекла и кнопок." },
      ],
      events: [
        { name: "onDismiss", signature: "() -> Unit", description: "Вызывается при нажатии «✕», тапе по затемнённому фону или кнопке Назад." },
        { name: "onSaved", signature: "(String) -> Unit", description: "Вызывается по нажатию «✓» и возвращает готовую сводку события." },
      ],
    },
  },
  {
    id: "overlay",
    kind: "component",
    category: "overlays",
    title: "Overlay (Dialog и Popover)",
    shortTitle: "Overlay",
    subtitle:
      "Лёгкие нативные HTML-окна <dialog> и popover с карточкой GlassSurface внутри — минимальный вариант без сложной формы.",
    platforms: ["web"],
    labKey: "Overlay",
    previewId: "overlay",
    web: {
      available: true,
      importLine: 'import { GlassButton, GlassSurface } from "@BriitneySpears/liquid-glass/react";',
      codeExamples: [
        {
          title: "Нативный dialog и popover",
          language: "tsx",
          code: `const dialog = useRef<HTMLDialogElement>(null);

<GlassButton onClick={() => dialog.current?.showModal()}>Открыть Dialog</GlassButton>
<GlassButton popoverTarget="my-popover">Открыть Popover</GlassButton>

<dialog ref={dialog} onClick={() => dialog.current?.close()}>
  <GlassSurface radius={32} style={{ width: 260, height: 140 }}>
    Нажмите, чтобы закрыть
  </GlassSurface>
</dialog>

<div id="my-popover" popover="auto">
  <GlassSurface radius={32} style={{ width: 260, height: 140 }}>
    Нажмите рядом, чтобы закрыть
  </GlassSurface>
</div>`,
        },
      ],
      props: [
        { name: "popoverTarget", type: "string", defaultValue: "undefined", description: "ID элемента с атрибутом popover=\"auto\"." },
        { name: "radius", type: "number", defaultValue: "32", description: "Скругление стеклянной карточки внутри окна." },
      ],
      events: [
        { name: "onClick / onCancel", signature: "Dialog / DOM events", description: "Управление закрытием диалога." },
      ],
    },
    android: {
      available: false,
      unavailableNote:
        "На Android для модальных окон поверх живого фона используется GlassFormSheetOverlay внутри GlassBackdropHost.",
      codeExamples: [],
      props: [],
      events: [],
    },
  },
  {
    id: "alert",
    kind: "component",
    category: "overlays",
    title: "GlassAlert (Алерт)",
    shortTitle: "Alert",
    subtitle:
      "Модальный диалог подтверждения на настоящем Liquid Glass: 1, 2 или 3 действия, автоматический перенос длинных кнопок в столбик, стили Preferred / Destructive / Disabled и поле ввода текста.",
    platforms: ["web"],
    labKey: "Alert",
    previewId: "alert",
    web: {
      available: true,
      importLine: 'import { GlassAlert } from "@BriitneySpears/liquid-glass/react";',
      summary:
        "Кнопки автоматически встают рядом при 1–2 коротких названиях и выстраиваются в столбик при 3 действиях или длинных заголовках.",
      codeExamples: [
        {
          title: "GlassAlert с тремя стилями действий",
          language: "tsx",
          code: `const [open, setOpen] = useState(false);

<GlassAlert
  open={open}
  onOpenChange={setOpen}
  title="Discard Draft?"
  message="You will lose any unsaved edits."
  actions={[
    { id: "cancel", label: "Cancel", style: "cancel" },
    { id: "discard", label: "Discard", style: "destructive", onSelect: handleDiscard },
  ]}
/>`,
        },
        {
          title: "GlassAlert с полем ввода",
          language: "tsx",
          code: `<GlassAlert
  open={open}
  onOpenChange={setOpen}
  title="Rename File"
  textField={{ placeholder: "Untitled", value: name, onChange: setName }}
  actions={[
    { id: "cancel", label: "Cancel", style: "cancel" },
    { id: "save", label: "Save", style: "preferred", onSelect: handleSave },
  ]}
/>`,
        },
      ],
      props: [
        { name: "open", type: "boolean", defaultValue: "обязателен", description: "Управляет открытием нативного <dialog> с анимацией." },
        { name: "title / message", type: "string", defaultValue: "undefined", description: "Заголовок и необязательное описание алерта." },
        { name: "actions", type: "readonly GlassAlertAction[]", defaultValue: "обязателен", description: "Кнопки действий со стилями default, cancel, preferred, destructive и флагом disabled." },
        { name: "textField", type: "object", defaultValue: "undefined", description: "Необязательное поле ввода внутри алерта." },
      ],
      events: [
        { name: "onOpenChange", signature: "(open: boolean) => void", description: "Вызывается при клике по кнопке, фону или клавише Escape." },
        { name: "action.onSelect", signature: "() => void", description: "Срабатывает при выборе конкретного действия." },
      ],
    },
    android: {
      available: false,
      unavailableNote:
        "На Android модальный алерт можно собрать через GlassSurface с кнопками GlassButton внутри оверлея GlassBackdropHost.",
      codeExamples: [],
      props: [],
      events: [],
    },
  },
  {
    id: "activity-indicator",
    kind: "component",
    category: "indicators",
    title: "GlassActivityIndicator (Индикатор загрузки)",
    shortTitle: "Activity Indicator",
    subtitle:
      "Фирменный 8-лучевой индикатор загрузки в стиле iOS: размеры Medium (20×20) и Large (38×38), произвольный цвет, управление анимацией, hidesWhenStopped и стеклянный HUD.",
    platforms: ["web"],
    labKey: "Activity indicator",
    previewId: "activity-indicator",
    web: {
      available: true,
      importLine: 'import { GlassActivityIndicator } from "@BriitneySpears/liquid-glass/react";',
      codeExamples: [
        {
          title: "Material HUD и стили спиннера",
          language: "tsx",
          code: `<GlassSurface radius={26} appearance="dark">
  <GlassActivityIndicator size="large" />
  <span>Preparing Workspace...</span>
</GlassSurface>

<GlassActivityIndicator size="medium" />
<GlassActivityIndicator size="large" color="#0a84ff" />
<GlassActivityIndicator animating={isLoading} hidesWhenStopped />`,
        },
      ],
      props: [
        { name: "size", type: '"medium" | "large" | number', defaultValue: '"medium"', description: "20×20 (medium), 38×38 (large) или свой размер в пикселях." },
        { name: "color", type: "string", defaultValue: "currentColor", description: "Произвольный цвет лучей индикатора." },
        { name: "animating", type: "boolean", defaultValue: "true", description: "Запускает или ставит на паузу анимацию." },
        { name: "hidesWhenStopped", type: "boolean", defaultValue: "false", description: "Плавно скрывает индикатор, когда animating=false." },
      ],
      events: [],
    },
    android: {
      available: false,
      unavailableNote:
        "На Android используйте стандартный CircularProgressIndicator внутри GlassSurface для стеклянного HUD.",
      codeExamples: [],
      props: [],
      events: [],
    },
  },
];
