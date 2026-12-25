import {
  GlassButton,
  GlassSegmented,
  GlassSegmentedItem,
  GlassSurface,
  GlassTimePicker,
} from "@BriitneySpears/liquid-glass/react";
import { useState } from "react";

const pad2 = (n: number) => String(n).padStart(2, "0");

const presets = [
  { label: "09:00", hour: 9, minute: 0 },
  { label: "12:30", hour: 12, minute: 30 },
  { label: "18:00", hour: 18, minute: 0 },
  { label: "22:00", hour: 22, minute: 0 },
] as const;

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

function formatDisplay(hour: number, minute: number, format: "24h" | "12h") {
  if (format === "24h") {
    return `${pad2(hour)}:${pad2(minute)}`;
  }
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const meridiem = hour >= 12 ? "PM" : "AM";
  return `${h12}:${pad2(minute)} ${meridiem}`;
}

function dayPeriodLabel(hour: number) {
  if (hour >= 5 && hour < 12) return "Утро";
  if (hour >= 12 && hour < 17) return "День";
  if (hour >= 17 && hour < 22) return "Вечер";
  return "Ночь";
}

export function TimePickerDemo({
  tint,
}: {
  readonly tint?: string | undefined;
}) {
  const [bg, setBg] = useState<BackdropId>("night");
  const [hour, setHour] = useState(14);
  const [minute, setMinute] = useState(30);
  const [format, setFormat] = useState<"24h" | "12h">("24h");
  const [minuteStep, setMinuteStep] = useState<number>(1);
  const [inlineExpanded, setInlineExpanded] = useState(true);

  const accent = tint ?? "#0a84ff";
  const display = formatDisplay(hour, minute, format);

  const snapMinute = (m: number, step: number) =>
    Math.min(59, Math.round(m / step) * step);

  const setNow = () => {
    const now = new Date();
    setHour(now.getHours());
    setMinute(snapMinute(now.getMinutes(), minuteStep));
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
              className="docs-time-platter"
            >
              <div className="docs-time-head">
                <div className="docs-time-readout-wrap">
                  <span className="docs-time-readout" aria-live="polite">
                    {display}
                  </span>
                  <span className="docs-time-period">{dayPeriodLabel(hour)}</span>
                </div>

                <GlassButton
                  className="docs-time-now-btn"
                  appearance={bg === "day" ? "light" : "dark"}
                  tint={accent}
                  onClick={setNow}
                >
                  Сейчас
                </GlassButton>
              </div>

              <div className="docs-time-wheel-host">
                <GlassTimePicker
                  surface={false}
                  hour={hour}
                  minute={minute}
                  minuteStep={minuteStep}
                  format={format}
                  onTimeChange={(nextH, nextM) => {
                    setHour(nextH);
                    setMinute(nextM);
                  }}
                />
              </div>

              <div className="docs-time-presets" role="group" aria-label="Быстрый выбор времени">
                {presets.map((preset) => {
                  const snappedPresetMin = snapMinute(preset.minute, minuteStep);
                  const active = hour === preset.hour && minute === snappedPresetMin;
                  return (
                    <GlassButton
                      key={preset.label}
                      className="docs-time-preset-btn"
                      appearance={bg === "day" ? "light" : "dark"}
                      tint={active ? accent : undefined}
                      onClick={() => {
                        setHour(preset.hour);
                        setMinute(snappedPresetMin);
                      }}
                    >
                      {formatDisplay(preset.hour, snappedPresetMin, format)}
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
      </section>

      <section className="docs-section">
        <h2 className="docs-section-label">Параметры барабана</h2>
        <div className="docs-grouped-card">
          <div className="docs-grouped-row">
            <span className="docs-row-label">Формат</span>
            <GlassSegmented
              className="docs-time-seg"
              value={format}
              onValueChange={(next) => setFormat(next as "24h" | "12h")}
              aria-label="Формат времени"
            >
              <GlassSegmentedItem value="24h">24 часа</GlassSegmentedItem>
              <GlassSegmentedItem value="12h">12 часов (AM/PM)</GlassSegmentedItem>
            </GlassSegmented>
          </div>

          <div className="docs-grouped-row">
            <span className="docs-row-label">Шаг минут</span>
            <GlassSegmented
              className="docs-time-seg"
              value={String(minuteStep)}
              onValueChange={(next) => {
                const nextStep = Number(next);
                setMinuteStep(nextStep);
                setMinute((prev) => snapMinute(prev, nextStep));
              }}
              aria-label="Шаг минут"
            >
              <GlassSegmentedItem value="1">1</GlassSegmentedItem>
              <GlassSegmentedItem value="5">5</GlassSegmentedItem>
              <GlassSegmentedItem value="15">15</GlassSegmentedItem>
              <GlassSegmentedItem value="30">30</GlassSegmentedItem>
            </GlassSegmented>
          </div>
        </div>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-label">Встроенный режим (Inline)</h2>
        <div className="docs-grouped-card">
          <div className="docs-grouped-row">
            <span className="docs-row-label">Начало события</span>
            <button
              type="button"
              className="docs-time-inline-pill"
              data-active={inlineExpanded}
              onClick={() => setInlineExpanded((prev) => !prev)}
            >
              {display}
            </button>
          </div>

          <div className="docs-time-drawer" data-open={inlineExpanded}>
            <div className="docs-time-drawer-clip" inert={!inlineExpanded || undefined}>
              <div className="docs-time-inline-body">
                <GlassTimePicker
                  surface={false}
                  hour={hour}
                  minute={minute}
                  minuteStep={minuteStep}
                  format={format}
                  onTimeChange={(nextH, nextM) => {
                    setHour(nextH);
                    setMinute(nextM);
                  }}
                />
              </div>
            </div>
          </div>
        </div>
        <p className="docs-footnote">
          В формах и настройках пикер встраивается через surface={"{false}"} и плавно раскрывается по
          нажатию на пилл со временем. Работает жестами, колесом мыши, тачпадом, кликом по цифре и
          клавишами ↑/↓.
        </p>
      </section>
    </div>
  );
}
