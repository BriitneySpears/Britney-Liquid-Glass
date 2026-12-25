import type { DocCategory, DocPage } from "../types";

export const docCategories: readonly DocCategory[] = [
  { id: "start", title: "Начало работы" },
  { id: "primitives", title: "Базовые поверхности" },
  { id: "navigation", title: "Навигация и панели" },
  { id: "inputs", title: "Ввод и управление" },
  { id: "pickers", title: "Выбор значений" },
  { id: "indicators", title: "Индикаторы" },
  { id: "overlays", title: "Меню и окна" },
  { id: "resources", title: "Ресурсы" },
  { id: "docs", title: "Документация" },
];

export const guidePages: readonly DocPage[] = [
  {
    id: "overview",
    kind: "guide",
    category: "start",
    title: "Обзор Liquid Glass",
    shortTitle: "Обзор",
    subtitle:
      "Оптическая библиотека Liquid Glass для Web (React) и Android (Jetpack Compose): живые компоненты, системные иконки и отдельная документация для каждой платформы.",
    platforms: ["web", "android"],
    guideSections: [
      {
        heading: "Как устроена библиотека на обеих платформах",
        paragraphs: [
          "Web-версия (@BriitneySpears/liquid-glass) рисует преломление, размытие и блики реальной страницы в одном WebGL-шейдере, перечитывая только те тайлы фона, которые изменились. Android-версия (apps/android) использует те же самые оптические рецепты и физику пружин поверх Compose GraphicsLayer и шейдера AGSL (Android 13+).",
        ],
        table: {
          headers: ["Слой", "Web (React)", "Android (Compose)"],
          rows: [
            ["Пакет / модуль", "@BriitneySpears/liquid-glass/react", "apps/android (com.glasshq.liquidglass)"],
            ["Рендер стекла", "WebGL2 + glass.frag", "AGSL RuntimeShader (API 33+)"],
            ["Фолбэк", "Canvas / CSS", "RenderEffect Blur (API 31–32), Overlay (API 28–30)"],
            ["Контекст фона", "Автоматический захват DOM", "GlassBackdropHost + GraphicsLayer"],
            ["Физика нажатия", "пружины motion/spring.ts", "GlassSpring.kt + GlassFlex"],
            ["Материалы", "regular | clear", "GlassMaterial.Regular | Clear"],
          ],
        },
      },
    ],
  },
  {
    id: "sf-symbols",
    kind: "guide",
    category: "resources",
    title: "Системные иконки Apple",
    shortTitle: "Иконки Apple",
    subtitle:
      "Каталог системных UI-иконок в стиле SF Symbols для кнопок, тулбаров, таб-баров и меню. Проверяйте их прямо на Liquid Glass, выбирайте толщину линии, стиль заливки и копируйте имя SF, SVG или готовый React JSX.",
    platforms: ["web", "android"],
    previewId: "sf-symbols",
  },
];

export const documentationPages: readonly DocPage[] = [
  {
    id: "quickstart-web",
    kind: "guide",
    category: "docs",
    title: "Документация: Web (React)",
    shortTitle: "Web (React)",
    subtitle:
      "Установка пакета, настройка GlassProvider, выбор материала и темы, и важные правила для корректного захвата фона в браузере.",
    platforms: ["web"],
    guideSections: [
      {
        heading: "1. Установка и запуск репозитория",
        paragraphs: [
          "Пакет не имеет внешних runtime-зависимостей и работает в любом современном браузере. Внутри монорепозитория библиотека и сайт запускаются через Bun / Vite.",
        ],
        codeBlocks: [
          {
            title: "Установка пакета",
            language: "bash",
            code: `npm install @BriitneySpears/liquid-glass`,
          },
          {
            title: "Локальный запуск из репозитория",
            language: "bash",
            code: `bun install
bun run dev      # запускает сайт с документацией на порту 3000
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
            code: `import { GlassButton, GlassProvider, GlassSurface } from "@BriitneySpears/liquid-glass/react";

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
    category: "docs",
    title: "Документация: Android (Compose)",
    shortTitle: "Android (Compose)",
    subtitle:
      "Как устроено Android-приложение на Jetpack Compose, как оборачивать экраны в GlassBackdropHost и как собирать APK через GitHub Actions.",
    platforms: ["android"],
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
            title: "MainActivity / Screen.kt",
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
