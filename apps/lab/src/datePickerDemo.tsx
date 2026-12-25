import {
  GlassButton,
  GlassDatePicker,
  GlassSegmented,
  GlassSegmentedItem,
  GlassSurface,
} from "@BriitneySpears/liquid-glass/react";
import { useState } from "react";

const sampleText =
  "Свет приходит из-за хребта каждое утро чуть позже, и к полудню вся долина становится тёплой. Потом тень пересекает реку, и одно за другим окна становятся золотыми. ";

const previewBackdrops = [
  { id: "night", label: "Night" },
  { id: "ocean", label: "Ocean" },
  { id: "day", label: "Day" },
  { id: "stripes", label: "Stripes" },
  { id: "grid", label: "Grid" },
  { id: "text", label: "Text" },
] as const;

type BackdropId = (typeof previewBackdrops)[number]["id"];

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(base: Date, days: number): Date {
  const next = new Date(base.getFullYear(), base.getMonth(), base.getDate() + days);
  return next;
}

function formatFullDate(date: Date, locale: "ru" | "en"): string {
  const formatted = new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
  const normalized = formatted.replace(" г.", "\u00A0г.");
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

function formatShortDate(date: Date, locale: "ru" | "en"): string {
  return new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function relativeLabel(date: Date, locale: "ru" | "en"): string {
  const today = startOfDay(new Date()).getTime();
  const target = startOfDay(date).getTime();
  const diffDays = Math.round((target - today) / 86_400_000);
  if (diffDays === 0) return locale === "ru" ? "Сегодня" : "Today";
  if (diffDays === 1) return locale === "ru" ? "Завтра" : "Tomorrow";
  if (diffDays === -1) return locale === "ru" ? "Вчера" : "Yesterday";
  const rtf = new Intl.RelativeTimeFormat(locale === "ru" ? "ru" : "en", { numeric: "auto" });
  if (Math.abs(diffDays) < 60) return rtf.format(diffDays, "day");
  const diffYears = date.getFullYear() - new Date().getFullYear();
  if (Math.abs(diffYears) >= 1) return rtf.format(diffYears, "year");
  const diffMonths = Math.round(diffDays / 30);
  return rtf.format(diffMonths, "month");
}

export function DatePickerDemo({
  tint,
}: {
  readonly tint?: string | undefined;
}) {
  const [bg, setBg] = useState<BackdropId>("night");
  const [date, setDate] = useState(() => new Date());
  const [locale, setLocale] = useState<"ru" | "en">("ru");
  const [bounded, setBounded] = useState(false);
  const [inlineExpanded, setInlineExpanded] = useState(true);

  const accent = tint ?? "#0a84ff";
  const today = startOfDay(new Date());
  const minDate = bounded ? addDays(today, -30) : undefined;
  const maxDate = bounded ? addDays(today, 30) : undefined;

  const presets = [
    { label: locale === "ru" ? "Сегодня" : "Today", target: () => new Date() },
    { label: locale === "ru" ? "+1 неделя" : "+1 week", target: () => addDays(new Date(), 7) },
    { label: "1 янв 2027", target: () => new Date(2027, 0, 1) },
    { label: "1995", target: () => new Date(1995, 5, 15) },
  ] as const;

  const setWithBounds = (next: Date) => {
    if (bounded && minDate && maxDate) {
      const clampedTime = Math.min(maxDate.getTime(), Math.max(minDate.getTime(), startOfDay(next).getTime()));
      setDate(new Date(clampedTime));
      return;
    }
    setDate(next);
  };

  return (
    <div className="docs-feedback-stack">
      <section className="docs-section">
        <h2 className="docs-section-label">Живое превью</h2>

        <div className="docs-platter-frame is-tall">
          <div className={`docs-platter-bg is-${bg}`} aria-hidden="true">
            {bg === "night" && <img src="/night.webp" alt="" className="docs-platter-img" />}
            {bg === "ocean" && <img src="/ocean.jpg" alt="" className="docs-platter-img" />}
            {bg === "day" && <img src="/day.webp" alt="" className="docs-platter-img" />}
            {bg === "text" && sampleText.repeat(18)}
          </div>

          <div className="docs-platter-foreground">
            <GlassSurface
              radius={30}
              appearance={bg === "day" ? "light" : "dark"}
              tint={tint}
              className="docs-date-platter"
            >
              <div className="docs-date-summary">
                <div className="docs-date-readout" aria-live="polite">
                  {formatFullDate(date, locale)}
                </div>
                <span className="docs-date-relative">{relativeLabel(date, locale)}</span>
              </div>

              <GlassDatePicker
                surface={false}
                value={date}
                onValueChange={setWithBounds}
                min={minDate}
                max={maxDate}
                locale={locale}
                tint={accent}
              />

              <div className="docs-date-presets" role="group" aria-label="Быстрый выбор даты">
                {presets.map((preset) => {
                  const candidate = preset.target();
                  const disabled =
                    bounded &&
                    minDate &&
                    maxDate &&
                    (startOfDay(candidate) < minDate || startOfDay(candidate) > maxDate);
                  return (
                    <GlassButton
                      key={preset.label}
                      className="docs-date-preset-btn"
                      appearance={bg === "day" ? "light" : "dark"}
                      disabled={Boolean(disabled)}
                      onClick={() => setWithBounds(candidate)}
                    >
                      {preset.label}
                    </GlassButton>
                  );
                })}
              </div>
            </GlassSurface>
          </div>
        </div>

        <div className="docs-preview-bar">
          <GlassSegmented
            className="docs-backdrop-seg"
            value={bg}
            onValueChange={(next) => setBg(next as BackdropId)}
            aria-label="Фон превью"
          >
            {previewBackdrops.map((item) => (
              <GlassSegmentedItem key={item.id} value={item.id}>
                {item.label}
              </GlassSegmentedItem>
            ))}
          </GlassSegmented>
        </div>

        <p className="docs-footnote">
          Нажмите на заголовок «Месяц Год ›» в шапке календаря, чтобы переключиться на 3D-барабан
          быстрого выбора месяца и года (1940–2060), и нажмите ещё раз для возврата к сетке дней.
        </p>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-label">Параметры календаря</h2>
        <div className="docs-grouped-card">
          <div className="docs-grouped-row">
            <span className="docs-row-label">Язык (locale)</span>
            <GlassSegmented
              className="docs-time-seg"
              value={locale}
              onValueChange={(next) => setLocale(next as "ru" | "en")}
              aria-label="Язык календаря"
            >
              <GlassSegmentedItem value="ru">Русский</GlassSegmentedItem>
              <GlassSegmentedItem value="en">English</GlassSegmentedItem>
            </GlassSegmented>
          </div>

          <div className="docs-grouped-row">
            <span className="docs-row-label">Диапазон (min / max)</span>
            <GlassSegmented
              className="docs-time-seg"
              value={bounded ? "30d" : "all"}
              onValueChange={(next) => {
                const enable = next === "30d";
                setBounded(enable);
                if (enable) {
                  const minD = addDays(today, -30);
                  const maxD = addDays(today, 30);
                  const clamped = Math.min(
                    maxD.getTime(),
                    Math.max(minD.getTime(), startOfDay(date).getTime()),
                  );
                  setDate(new Date(clamped));
                }
              }}
              aria-label="Диапазон дат"
            >
              <GlassSegmentedItem value="all">Без границ</GlassSegmentedItem>
              <GlassSegmentedItem value="30d">±30 дней</GlassSegmentedItem>
            </GlassSegmented>
          </div>
        </div>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-label">Встроенный режим (Inline)</h2>
        <div className="docs-grouped-card">
          <div className="docs-grouped-row">
            <span className="docs-row-label">Дата события</span>
            <button
              type="button"
              className="docs-time-inline-pill"
              data-active={inlineExpanded}
              onClick={() => setInlineExpanded((prev) => !prev)}
            >
              {formatShortDate(date, locale)}
            </button>
          </div>

          <div className="docs-time-drawer" data-open={inlineExpanded}>
            <div className="docs-time-drawer-clip" inert={!inlineExpanded || undefined}>
              <div className="docs-time-inline-body">
                <GlassDatePicker
                  surface={false}
                  value={date}
                  onValueChange={setWithBounds}
                  min={minDate}
                  max={maxDate}
                  locale={locale}
                  tint={accent}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
