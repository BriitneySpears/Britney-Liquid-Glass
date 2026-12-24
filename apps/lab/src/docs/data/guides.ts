import type { DocCategory, DocPage } from "../types";

export const docCategories: readonly DocCategory[] = [
  { id: "start", title: "Начало работы" },
  { id: "primitives", title: "Базовые поверхности" },
  { id: "navigation", title: "Навигация и панели" },
  { id: "inputs", title: "Ввод и управление" },
  { id: "pickers", title: "Выбор значений" },
  { id: "overlays", title: "Меню и окна" },
];

export const guidePages: readonly DocPage[] = [
  {
    id: "overview",
    kind: "guide",
    category: "start",
    title: "Обзор Liquid Glass",
    shortTitle: "Обзор",
    subtitle:
      "Единое руководство по оптической библиотеке Liquid Glass для Web (React) и Android (Jetpack Compose): как подключать, как использовать каждый компонент и ивент, и как формулировать задачи на добавление новых экранов.",
    platforms: ["web", "android"],
    howToRequest: [
      {
        label: "Запросить новый экран на Liquid Glass",
        prompt:
          "Сделай экран [название экрана] на библиотеке Liquid Glass. Используй материал regular, автоматическую светлую/тёмную тему и живой фон. Все кнопки объедини в GlassGroup, а выбор даты и времени сделай через отдельные компоненты GlassDatePicker и GlassTimePicker.",
        note: "Уточняйте платформу (Web, Android или обе сразу), чтобы сохранялась совместимость API.",
      },
      {
        label: "Добавить новый ивент (контрол)",
        prompt:
          "Добавь новый компонент/ивент [название] в библиотеку Liquid Glass для Web и Android по аналогии с iOS. Сделай его отдельным переиспользуемым компонентом с флагом surface (с карточкой и без), плавной анимацией изменения размера и добавь в лабораторию.",
        note: "Такая формулировка гарантирует, что контрол можно использовать и отдельно, и внутри Form Sheet.",
      },
    ],
    guideSections: [
      {
        heading: "Как устроена библиотека на обеих платформах",
        paragraphs: [
          "Web-версия (@glass-hq/liquid-glass) рисует преломление, размытие и блики реальной страницы в одном WebGL-шейдере, перечитывая только те тайлы фона, которые изменились. Android-версия (apps/android) использует те же самые оптические рецепты и физику пружин поверх Compose GraphicsLayer и шейдера AGSL (Android 13+).",
        ],
        table: {
          headers: ["Слой", "Web (React)", "Android (Compose)"],
          rows: [
            ["Пакет / модуль", "@glass-hq/liquid-glass/react", "apps/android (com.glasshq.liquidglass)"],
            ["Рендер стекла", "WebGL2 + glass.frag", "AGSL RuntimeShader (API 33+)"],
            ["Фолбэк", "Canvas / CSS", "RenderEffect Blur (API 31–32), Overlay (API 28–30)"],
            ["Контекст фона", "Автоматический захват DOM", "GlassBackdropHost + GraphicsLayer"],
            ["Физика нажатия", "пружины motion/spring.ts", "GlassSpring.kt + GlassFlex"],
            ["Материалы", "regular | clear", "GlassMaterial.Regular | Clear"],
          ],
        },
      },
      {
        heading: "Как пользоваться этой документацией",
        paragraphs: [
          "В левом меню собраны все руководства, компоненты и отдельные ивенты. На каждой странице компонента есть живое превью прямо поверх выбранного фона, переключатель платформы Web (React) / Android (Compose), примеры кода с кнопкой копирования, полная таблица параметров и список всех событий (колбэков).",
          "Отдельный блок «Как просить этот ивент» на каждой странице содержит готовые формулировки — их можно копировать и отправлять, когда нужно быстро встроить компонент в форму, модальное окно или новый экран.",
        ],
      },
    ],
  },
  {
    id: "quickstart-web",
    kind: "guide",
    category: "start",
    title: "Быстрый старт: Web (React)",
    shortTitle: "Старт: Web",
    subtitle:
      "Установка пакета, настройка GlassProvider, выбор материала и темы, и важные правила для корректного захвата фона.",
    platforms: ["web"],
    howToRequest: [
      {
        label: "Подключить библиотеку в React-проект",
        prompt:
          "Подключи @glass-hq/liquid-glass/react в корень приложения, оберни дерево в GlassProvider с material=\"regular\" и настрой тёмную/светлую тему через color-scheme на html.",
      },
      {
        label: "Настроить режимы Regular и Clear",
        prompt:
          "Добавь переключатель материала стекла Regular / Clear и цвета акцента (tint) через пропсы GlassProvider и отдельных кнопок GlassButton.",
      },
    ],
    guideSections: [
      {
        heading: "1. Установка и запуск репозитория",
        paragraphs: [
          "Пакет не имеет внешних runtime-зависимостей и работает в любом современном браузере. Внутри монорепозитория библиотека и лаборатория запускаются через Bun / Vite.",
        ],
        codeBlocks: [
          {
            title: "Установка пакета",
            language: "bash",
            code: `npm install @glass-hq/liquid-glass`,
          },
          {
            title: "Локальный запуск лаборатории из репозитория",
            language: "bash",
            code: `bun install
bun run dev      # запускает лабораторию и документацию на порту 3000
bun run build    # собирает библиотеку и сайт
bun run check    # проверка форматирования, линтера и типов`,
          },
        ],
      },
      {
        heading: "2. Базовая обёртка GlassProvider",
        paragraphs: [
          "GlassProvider задаёт общий материал (regular или clear), тему (appearance) и цвет подложки по умолчанию для всего стекла внутри. Компоненты работают и без него, используя значения по умолчанию.",
        ],
        codeBlocks: [
          {
            title: "App.tsx",
            language: "tsx",
            code: `import { GlassButton, GlassProvider, GlassSurface } from "@glass-hq/liquid-glass/react";

export function App() {
  return (
    <GlassProvider material="regular" appearance="auto">
      <main>
        <GlassSurface radius={32} style={{ padding: 24 }}>
          <GlassButton tint="#0088ff" onClick={() => console.log("Нажато")}>
            Сохранить
          </GlassButton>
        </GlassSurface>
      </main>
    </GlassProvider>
  );
}`,
          },
        ],
      },
      {
        heading: "3. Как работает захват фона и вложенное стекло",
        paragraphs: [
          "Движок сам читает элементы страницы, лежащие под стеклом, и перерисовывает тайлы только при изменении содержимого или прокрутки.",
        ],
        bullets: [
          "Статический фон, текст, изображения, видео и canvas преломляются автоматически.",
          "Вложенный элемент внутри GlassSurface с OnGlass отрисовывается самостоятельно, не смешиваясь с родительской формой.",
          "Для элементов, лежащих вплотную, используйте GlassGroup — они будут плавно сливаться друг с другом при нажатии и сближении.",
          "Содержимое кросс-доменных iframe браузер не даёт прочитать из соображений безопасности — под ними стекло останется прозрачно-матовым.",
          "Управляйте размерами для мыши и пальца через data-lg-sizes=\"touch\" или \"mouse\" на теге html.",
        ],
      },
    ],
  },
  {
    id: "quickstart-android",
    kind: "guide",
    category: "start",
    title: "Быстрый старт: Android (Compose)",
    shortTitle: "Старт: Android",
    subtitle:
      "Как устроено Android-приложение на Jetpack Compose, как оборачивать экраны в GlassBackdropHost и как собирать APK через GitHub Actions.",
    platforms: ["android"],
    howToRequest: [
      {
        label: "Собрать новый экран в Android-приложении",
        prompt:
          "Создай новый экран в apps/android внутри GlassBackdropHost. В качестве фона передай изображение или градиент в слот backdrop, а поверх размести компоненты GlassSurface, GlassButton и GlassFormSheetOverlay.",
      },
      {
        label: "Обновить или проверить сборку APK",
        prompt:
          "Проверь Kotlin-код в apps/android на отсутствие ошибок компиляции (неявные receiver вроде density внутри withTransform и конфликты имён с stdlib) и убедись, что workflow .github/workflows/android.yml соберёт debug APK.",
      },
    ],
    guideSections: [
      {
        heading: "1. Структура Android-проекта",
        paragraphs: [
          "Android-приложение находится в папке apps/android (Kotlin 2, Jetpack Compose, minSdk 28, compileSdk 35, targetSdk 35). Вся графика и физика выделены в переиспользуемые пакеты:",
        ],
        table: {
          headers: ["Файл", "Назначение"],
          rows: [
            ["engine/GlassBackdrop.kt", "GlassBackdropHost, запись фона в GraphicsLayer и синхронизация с Choreographer"],
            ["engine/GlassShader.kt", "Порт AGSL-шейдера glass.frag для Android 13+ (API 33+)"],
            ["engine/GlassRecipe.kt", "Оптические рецепты для Regular, Clear, Lens, Knob, Thumb"],
            ["engine/GlassColor.kt", "Цветовые матрицы тонирования и tint"],
            ["engine/GlassSpring.kt", "Пружинная физика GlassSpring и деформация GlassFlex"],
            ["engine/LiquidGlass.kt", "GlassSurface, GlassGroup, GlassButton и drawLiquidGlassSurface"],
            ["controls/GlassControls.kt", "GlassSwitch, GlassSlider, GlassSegmented, GlassTabBar, GlassToolbar"],
            ["controls/GlassPickers.kt", "GlassWheelPicker, GlassTimePicker, GlassDatePicker, GlassColorPicker"],
            ["controls/GlassFormSheet.kt", "Адаптивное модальное окно GlassFormSheetOverlay"],
          ],
        },
      },
      {
        heading: "2. Подключение GlassBackdropHost",
        paragraphs: [
          "В отличие от Web, где DOM захватывается автоматически, в Compose нужно явно отделить слой фона от слоя со стеклянными компонентами. GlassBackdropHost записывает содержимое слота backdrop в изолированный GPU GraphicsLayer и передаёт его через LocalGlassBackdrop всем потомкам.",
        ],
        codeBlocks: [
          {
            title: "MainActivity / LabScreen.kt",
            language: "kotlin",
            code: `val theme = GlassThemeConfig(
    material = GlassMaterial.Regular,
    appearance = GlassAppearance.Auto,
    systemDark = isSystemInDarkTheme(),
    defaultTint = null
)

GlassBackdropHost(
    modifier = Modifier.fillMaxSize(),
    theme = theme,
    backdrop = {
        Image(
            painter = painterResource(R.drawable.backdrop_day),
            contentDescription = null,
            contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxSize()
        )
    }
) {
    GlassButton(
        onClick = { /* действие */ },
        tint = Color(0xFF0088FF)
    ) {
        Text("Продолжить")
    }
}`,
          },
        ],
      },
      {
        heading: "3. Сборка APK через GitHub Actions",
        paragraphs: [
          "В репозитории настроен workflow .github/workflows/android.yml. При каждом push в main/master или ручном запуске Actions он собирает APK и выкладывает его в артефакты.",
        ],
        codeBlocks: [
          {
            title: "Локальная сборка через Gradle",
            language: "bash",
            code: `cd apps/android
gradle assembleDebug --no-daemon --stacktrace
# Готовый файл: apps/android/app/build/outputs/apk/debug/app-debug.apk`,
          },
        ],
        bullets: [
          "Откройте вкладку Actions в репозитории на GitHub и выберите «Android APK».",
          "Скачайте артефакт liquid-glass-android-apk и распакуйте liquid-glass-android.apk.",
          "Поддержка GPU-эффектов: Android 13+ (API 33+) — полный AGSL-шейдер преломления и хроматики; Android 12 (API 31–32) — размытие RenderEffect; Android 9–11 (API 28–30) — полупрозрачное стекло с бликом.",
          "Для избежания мерцания на телефонах не меняйте Compose-состояние внутри drawWithContent и держите слой фона изолированным через graphicsLayer() (уже реализовано в GlassBackdropHost).",
        ],
      },
    ],
  },
];
