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
      "Отдельный ивент выбора цвета в стиле iOS (UIColorPickerViewController): три режима — сетка 12×8 (Grid), спектр с ползунком оттенка (Spectrum) и RGB-слайдеры (Sliders), плюс сохраняемые образцы.",
    platforms: ["web", "android"],
    labKey: "Color picker",
    previewId: "color-picker",
    howToRequest: [
      {
        label: "Отдельный экран или карточка выбора цвета",
        prompt:
          "Добавь ивент выбора цвета через GlassColorPicker с режимами Grid, Spectrum и Sliders и сохранением избранных свотчей. Свяжи выбранный цвет с акцентным tint на экране.",
      },
      {
        label: "Встроить выбор цвета внутрь Form Sheet",
        prompt:
          "Добавь строку «Цвет» внутри формы и раскрывай под ней GlassColorPicker с surface={false} и плавной анимацией высоты.",
        note: "Флаг surface={false} убирает внешнюю стеклянную карточку, чтобы пикер аккуратно вписывался внутрь существующей группы.",
      },
    ],
    web: {
      available: true,
      importLine: 'import { GlassColorPicker } from "@glass-hq/liquid-glass/react";',
      summary:
        "Внутри переключение вкладок Grid / Spectrum / Sliders автоматически анимирует высоту через SmoothHeight (WAAPI), поэтому карточка растёт и сжимается плавно.",
      codeExamples: [
        {
          title: "Отдельный ивент выбора цвета",
          language: "tsx",
          code: `import { useState } from "react";
import { GlassColorPicker } from "@glass-hq/liquid-glass/react";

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
        { name: "onValueChange", signature: "(hex: string) => void", description: "Вызывается при клике по ячейке Grid, перетаскивании в Spectrum, движении RGB-слайдеров или выборе сохранённого образца." },
      ],
      tips: [
        "Кнопка «+» в нижнем ряду сохраняет текущий цвет в список быстрых образцов (хранятся до 8 последних цветов).",
        "При смене высоты между Grid, Spectrum и Sliders не фиксируйте height у родителя — SmoothHeight сам отработает плавный переход.",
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
      "Календарный выбор даты в стиле Apple с кнопкой быстрого перехода «Today», листанием месяцев и плавной перестройкой высоты между месяцами на 4, 5 и 6 строк.",
    platforms: ["web", "android"],
    labKey: "Date picker",
    previewId: "date-picker",
    howToRequest: [
      {
        label: "Отдельный календарь выбора даты",
        prompt:
          "Добавь ивент выбора даты через GlassDatePicker. Сохраняй выбранную дату в состоянии, подсвечивай сегодняшний день и позволь быстро возвращаться кнопкой Today.",
      },
      {
        label: "Раскрывающийся календарь в форме события",
        prompt:
          "Сделай строку «Дата» с капсулой значения; по нажатию плавно раскрывай GlassDatePicker с surface={false} прямо внутри карточки.",
      },
    ],
    web: {
      available: true,
      importLine: 'import { GlassDatePicker } from "@glass-hq/liquid-glass/react";',
      codeExamples: [
        {
          title: "Использование GlassDatePicker",
          language: "tsx",
          code: `import { useState } from "react";
import { GlassDatePicker } from "@glass-hq/liquid-glass/react";

export function DateEvent() {
  const [date, setDate] = useState(() => new Date());

  return (
    <GlassDatePicker
      value={date}
      onValueChange={setDate}
      tint="#0088ff"
    />
  );
}`,
        },
      ],
      props: [
        { name: "value", type: "Date", defaultValue: "обязателен", description: "Текущая выбранная дата." },
        { name: "surface", type: "boolean", defaultValue: "true", description: "Показывать ли внешнюю стеклянную карточку." },
        { name: "tint", type: "string", defaultValue: "#0088ff", description: "Цвет кружка выбранного дня и текста сегодняшней даты." },
        { name: "radius", type: "number", defaultValue: "30", description: "Скругление карточки." },
      ],
      events: [
        { name: "onValueChange", signature: "(date: Date) => void", description: "Вызывается при нажатии на день календаря или кнопку Today." },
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
    howToRequest: [
      {
        label: "Барабан выбора времени (как на iOS)",
        prompt:
          "Добавь ивент выбора времени в виде 3D-барабана (колеса) через GlassTimePicker с часами 00–23 и минутами с шагом 5 минут (minuteStep={5}).",
      },
      {
        label: "Встроенное колесо времени под переключателем",
        prompt:
          "Покажи строку «Время» со значением 14:30. По клику плавно раскрывай GlassTimePicker с surface={false} и скрывай всю секцию, если включён переключатель «Весь день».",
      },
    ],
    web: {
      available: true,
      importLine: 'import { GlassTimePicker } from "@glass-hq/liquid-glass/react";',
      codeExamples: [
        {
          title: "Барабан выбора часов и минут",
          language: "tsx",
          code: `import { useState } from "react";
import { GlassTimePicker } from "@glass-hq/liquid-glass/react";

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
        { name: "minuteStep", type: "number", defaultValue: "1", description: "Шаг минут в барабане (например, 5 или 15)." },
        { name: "surface", type: "boolean", defaultValue: "true", description: "Включает внешнюю карточку GlassSurface." },
        { name: "radius", type: "number", defaultValue: "30", description: "Радиус карточки." },
      ],
      events: [
        { name: "onTimeChange", signature: "(hour: number, minute: number) => void", description: "Срабатывает при прокрутке, клике по соседнему числу или завершении инерционного броска барабана." },
      ],
      tips: [
        "Работает и мышью (перетаскивание и колесо прокрутки), и пальцем на телефоне с физикой инерции.",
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
    title: "GlassWheelPicker (3D-барабан)",
    shortTitle: "3D-барабан",
    subtitle:
      "Универсальное цилиндрическое колесо выбора для любого списка строк — таймеров, городов, единиц измерения или валют.",
    platforms: ["web", "android"],
    previewId: "wheel-picker",
    howToRequest: [
      {
        label: "Свой барабан выбора из списка",
        prompt:
          "Сделай собственный барабан выбора повтора события (Никогда, Каждый день, Каждую неделю, Каждый месяц) на основе GlassWheelPicker внутри GlassSurface.",
      },
    ],
    web: {
      available: true,
      importLine: 'import { GlassWheelPicker } from "@glass-hq/liquid-glass/react";',
      codeExamples: [
        {
          title: "Собственный барабан строк",
          language: "tsx",
          code: `const items = ["Никогда", "Ежедневно", "Еженедельно", "Ежемесячно"];
const [idx, setIdx] = useState(1);

<GlassWheelPicker
  items={items}
  value={idx}
  onValueChange={setIdx}
  loop={false}
/>`,
        },
      ],
      props: [
        { name: "items", type: "readonly string[]", defaultValue: "обязателен", description: "Список подписей для слотов барабана." },
        { name: "value", type: "number", defaultValue: "обязателен", description: "Индекс выбранного пункта." },
        { name: "loop", type: "boolean", defaultValue: "false", description: "Бесконечная круговая прокрутка (true) или упругие границы (false)." },
      ],
      events: [
        { name: "onValueChange", signature: "(index: number) => void", description: "Вызывается при переходе к новому ближайшему пункту." },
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
    howToRequest: [
      {
        label: "Меню сортировки со списком пунктов",
        prompt:
          "Сделай кнопку «Сортировать» через GlassMenu и GlassMenuTrigger. Внутри добавь заголовок GlassMenuHeading и три варианта с галочкой checked (По имени, По дате, По размеру).",
      },
      {
        label: "Меню действий с вложенным подменю",
        prompt:
          "Добавь кнопку «⋯» на GlassMenu с пунктами Поделиться, Избранное, подменю «Добавить в» через GlassMenuSubmenu, разделителем и красным пунктом Удалить (destructive).",
      },
    ],
    web: {
      available: true,
      importLine:
        'import { GlassMenu, GlassMenuHeading, GlassMenuItem, GlassMenuPopup, GlassMenuSeparator, GlassMenuSubmenu, GlassMenuSubmenuPopup, GlassMenuSubmenuTrigger, GlassMenuTrigger } from "@glass-hq/liquid-glass/react";',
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
    howToRequest: [
      {
        label: "Контекстное меню на карточке",
        prompt:
          "Оберни карточку в GlassContextMenu и GlassContextMenuTrigger, чтобы по правому клику или удержанию на телефоне открывалось стеклянное меню с действиями Поделиться и Удалить.",
      },
    ],
    web: {
      available: true,
      importLine:
        'import { GlassContextMenu, GlassContextMenuTrigger, GlassMenuItem, GlassMenuPopup } from "@glass-hq/liquid-glass/react";',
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
    howToRequest: [
      {
        label: "Сделать модальную форму создания события",
        prompt:
          "Сделай модальное окно Form Sheet на Liquid Glass, которое выезжает снизу. На компьютере/планшете оно должно быть по центру со скруглением 34px, а на телефоне — на всю ширину внизу со скруглённым верхом. Добавь внутрь переключатель «Весь день» и раскрывающиеся выбор цвета, даты и времени.",
      },
      {
        label: "Анимация уменьшения и раскрытия секций",
        prompt:
          "При переключении сегмента или тумблера внутри Form Sheet скрывай и показывай лишние строки плавно (grid-template-rows 0fr ↔ 1fr в Web, AnimatedVisibility в Android), чтобы высота окна мягко менялась без рывков.",
      },
    ],
    web: {
      available: true,
      importLine: 'import { GlassButton, GlassColorPicker, GlassDatePicker, GlassSurface, GlassSwitch, GlassTimePicker } from "@glass-hq/liquid-glass/react";',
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
    howToRequest: [
      {
        label: "Простое модальное окно или поповер",
        prompt:
          "Добавь кнопку, открывающую нативный <dialog> или popover с карточкой GlassSurface внутри и закрытием по клику мимо окна.",
      },
    ],
    web: {
      available: true,
      importLine: 'import { GlassButton, GlassSurface } from "@glass-hq/liquid-glass/react";',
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
];
