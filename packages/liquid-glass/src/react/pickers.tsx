"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, ComponentPropsWithRef, ReactNode } from "react";
import { WheelMotion, wheelVisibleSlots } from "../controls/wheel";
import { clamp } from "../motion/spring";
import { theEngine } from "../scene/engine";
import type { SurfaceOptions } from "../scene/surface";
import { GlassPad, GlassSegmented, GlassSegmentedItem, GlassSlider } from "./controls";
import { GlassButton, GlassSurface } from "./surface";

/** Animates height smoothly with WAAPI whenever its inner content changes size. */
function SmoothHeight({
  children,
  className,
}: {
  readonly children: ReactNode;
  readonly className?: string | undefined;
}) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const lastHeight = useRef<number | null>(null);

  useLayoutEffect(() => {
    const outerEl = outer.current;
    const innerEl = inner.current;
    if (!outerEl || !innerEl) return;

    let anim: Animation | null = null;
    const sync = (animate: boolean) => {
      const next = innerEl.offsetHeight;
      if (next <= 0) return;
      const prev = lastHeight.current;
      lastHeight.current = next;
      if (!animate || prev === null || Math.abs(prev - next) < 0.5) {
        outerEl.style.height = `${next}px`;
        return;
      }
      const from = outerEl.getBoundingClientRect().height || prev;
      anim?.cancel();
      outerEl.style.height = `${next}px`;
      anim = outerEl.animate([{ height: `${from}px` }, { height: `${next}px` }], {
        duration: 420,
        easing: "cubic-bezier(0.32, 0.72, 0, 1)",
      });
    };

    sync(false);
    const observer = new ResizeObserver(() => sync(true));
    observer.observe(innerEl);
    return () => {
      observer.disconnect();
      anim?.cancel();
    };
  }, []);

  return (
    <div ref={outer} data-lg-smooth-height="" className={className}>
      <div ref={inner} data-lg-smooth-inner="">
        {children}
      </div>
    </div>
  );
}

// ---- Wheel, Multi-column Picker View & Time Picker ----

export interface GlassWheelPickerProps extends Omit<ComponentPropsWithRef<"div">, "onChange"> {
  readonly items: readonly string[];
  readonly value: number;
  readonly onValueChange: (index: number) => void;
  readonly loop?: boolean | undefined;
  /** Optional custom React renderer for rich row views or attributed text. */
  readonly renderItem?: ((label: string, index: number) => ReactNode) | undefined;
}

const slotIndices = Array.from({ length: wheelVisibleSlots }, (_, i) => i);
const halfSlots = (wheelVisibleSlots - 1) / 2;

function computeSlotMap(value: number, count: number, loop: boolean): readonly number[] {
  if (count <= 0) return slotIndices.map(() => -1);
  const center = Math.round(value);
  return slotIndices.map((slotIdx) => {
    const virtualIndex = center + (slotIdx - halfSlots);
    if (!loop && (virtualIndex < 0 || virtualIndex >= count)) return -1;
    return ((virtualIndex % count) + count) % count;
  });
}

/** A single iOS 3D cylindrical drum wheel with momentum snap. */
export function GlassWheelPicker({
  items,
  value,
  onValueChange,
  loop = false,
  renderItem,
  className,
  ...rest
}: GlassWheelPickerProps) {
  const host = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const motion = useRef<WheelMotion | null>(null);
  const onChangeRef = useRef(onValueChange);
  onChangeRef.current = onValueChange;
  const hasCustom = renderItem !== undefined;

  const [slotMap, setSlotMap] = useState<readonly number[]>(() =>
    computeSlotMap(value, items.length, loop),
  );

  useLayoutEffect(() => {
    const slots = slotRefs.current.filter((el): el is HTMLButtonElement => el !== null);
    if (!host.current || slots.length === 0) return;
    const made = new WheelMotion(
      theEngine(),
      host.current,
      slots,
      items,
      {
        count: items.length,
        value,
        loop,
        onChange: (next) => onChangeRef.current(next),
        onSlotItemsChange: (indices) => setSlotMap([...indices]),
      },
      hasCustom,
    );
    motion.current = made;
    return () => {
      made.remove();
      motion.current = null;
    };
  }, [loop]);

  useLayoutEffect(() => {
    const made = motion.current;
    if (!made) return;
    made.options = {
      count: items.length,
      value,
      loop,
      onChange: (next) => onChangeRef.current(next),
      onSlotItemsChange: (indices) => setSlotMap([...indices]),
    };
    made.setCustomContent(hasCustom);
    made.setLabels(items);
    made.set(value);
  }, [items, value, loop, hasCustom]);

  return (
    <div
      data-lg-wheel=""
      tabIndex={0}
      className={className}
      role="listbox"
      aria-activedescendant={items[value]}
      {...rest}
      ref={host}
    >
      {slotIndices.map((slotIdx) => {
        const realIdx = slotMap[slotIdx] ?? -1;
        const label = realIdx >= 0 ? (items[realIdx] ?? "") : "";
        return (
          <button
            key={`${hasCustom ? "c" : "t"}-${slotIdx}`}
            type="button"
            data-lg-wheel-item=""
            ref={(el) => {
              slotRefs.current[slotIdx] = el;
            }}
            onClick={() => {
              const raw = slotRefs.current[slotIdx]?.dataset["offset"];
              const offset = raw ? Number(raw) : 0;
              if (offset !== 0) motion.current?.selectSlotOffset(offset);
            }}
          >
            {hasCustom && realIdx >= 0 ? renderItem(label, realIdx) : null}
          </button>
        );
      })}
    </div>
  );
}

export interface GlassPickerColumn {
  readonly id: string;
  readonly items: readonly string[];
  readonly value: number;
  readonly onValueChange: (index: number) => void;
  readonly loop?: boolean | undefined;
  readonly width?: number | string | undefined;
  readonly ariaLabel?: string | undefined;
  readonly renderItem?: ((label: string, index: number) => ReactNode) | undefined;
}

export interface GlassPickerViewProps extends SurfaceOptions {
  readonly columns: readonly GlassPickerColumn[];
  readonly surface?: boolean | undefined;
  readonly className?: string | undefined;
  readonly style?: CSSProperties | undefined;
}

/** Multi-column iOS `UIPickerView` drum sharing one seamless center selection capsule. */
export function GlassPickerView({
  columns,
  surface = false,
  material,
  appearance,
  tint,
  radius = 30,
  className,
  style,
}: GlassPickerViewProps) {
  const body = (
    <div data-lg-picker-view="" className={className} style={style}>
      <div data-lg-wheel-bar="" aria-hidden="true" />
      <div data-lg-picker-columns="">
        {columns.map((col) => (
          <GlassWheelPicker
            key={col.id}
            items={col.items}
            value={col.value}
            onValueChange={col.onValueChange}
            loop={col.loop}
            renderItem={col.renderItem}
            aria-label={col.ariaLabel ?? col.id}
            style={col.width !== undefined ? { width: col.width } : undefined}
          />
        ))}
      </div>
    </div>
  );

  if (!surface) return body;
  return (
    <GlassSurface
      radius={radius}
      material={material}
      appearance={appearance}
      tint={tint}
      data-lg-picker-card=""
    >
      {body}
    </GlassSurface>
  );
}

const pad2 = (n: number) => String(n).padStart(2, "0");

export interface GlassTimePickerProps extends SurfaceOptions {
  readonly hour: number;
  readonly minute: number;
  readonly onTimeChange: (hour: number, minute: number) => void;
  readonly minuteStep?: number | undefined;
  /** `"24h"` (`00–23`) or `"12h"` (`1–12` + `AM`/`PM` wheel). */
  readonly format?: "24h" | "12h" | undefined;
  readonly surface?: boolean | undefined;
  readonly className?: string | undefined;
}

const hours24 = Array.from({ length: 24 }, (_, i) => pad2(i));
const hours12 = ["12", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11"] as const;
const meridiemLabels = ["AM", "PM"] as const;

/** Apple-style wheel drum time picker with 24h / 12h AM-PM support and Liquid Glass center selection lens. */
export function GlassTimePicker({
  hour,
  minute,
  onTimeChange,
  minuteStep = 1,
  format = "24h",
  surface = true,
  material,
  appearance,
  tint,
  radius = 30,
  className,
}: GlassTimePickerProps) {
  const safeHour = clamp(Math.round(hour), 0, 23);
  const safeStep = Math.max(1, minuteStep);

  const minutes = useMemo(() => {
    const list: string[] = [];
    for (let m = 0; m < 60; m += safeStep) list.push(pad2(m));
    return list;
  }, [safeStep]);

  const minuteIndex = Math.min(
    minutes.length - 1,
    Math.max(0, Math.round(minute / safeStep)),
  );
  const snappedMinute = minuteIndex * safeStep;

  // Keep latest values in refs so rapid or simultaneous multi-drum spins never overwrite each other.
  const latest = useRef({ hour: safeHour, minute: snappedMinute, onTimeChange });
  latest.current = { hour: safeHour, minute: snappedMinute, onTimeChange };

  const isPm = safeHour >= 12;
  const hour12Index = safeHour % 12;

  const commit = (nextHour: number, nextMinute: number) => {
    const h = clamp(Math.round(nextHour), 0, 23);
    const m = clamp(Math.round(nextMinute), 0, 59);
    latest.current.hour = h;
    latest.current.minute = m;
    latest.current.onTimeChange(h, m);
  };

  const body = (
    <div data-lg-time-picker="" data-format={format} className={className}>
      <div data-lg-wheel-bar="" aria-hidden="true" />
      <GlassWheelPicker
        items={format === "12h" ? hours12 : hours24}
        value={format === "12h" ? hour12Index : safeHour}
        loop
        aria-label="Hours"
        onValueChange={(nextIdx) => {
          if (format === "12h") {
            const pm = latest.current.hour >= 12;
            const next24 = (nextIdx % 12) + (pm ? 12 : 0);
            commit(next24, latest.current.minute);
          } else {
            commit(nextIdx, latest.current.minute);
          }
        }}
      />
      <span data-lg-wheel-colon="" aria-hidden="true">
        :
      </span>
      <GlassWheelPicker
        items={minutes}
        value={minuteIndex}
        loop
        aria-label="Minutes"
        onValueChange={(idx) => commit(latest.current.hour, idx * safeStep)}
      />
      {format === "12h" && (
        <GlassWheelPicker
          data-lg-time-ampm=""
          items={meridiemLabels}
          value={isPm ? 1 : 0}
          loop={false}
          aria-label="AM or PM"
          onValueChange={(meridiemIdx) => {
            const base12 = latest.current.hour % 12;
            commit(base12 + (meridiemIdx === 1 ? 12 : 0), latest.current.minute);
          }}
        />
      )}
    </div>
  );

  if (!surface) return body;
  return (
    <GlassSurface
      radius={radius}
      material={material}
      appearance={appearance}
      tint={tint}
      data-lg-picker-card=""
    >
      {body}
    </GlassSurface>
  );
}

// ---- Date Picker ----

const monthNamesEn = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const monthNamesRu = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
] as const;

const weekdaysEn = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;
const weekdaysRu = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"] as const;

const minYear = 1940;
const maxYear = 2060;
const yearItems = Array.from({ length: maxYear - minYear + 1 }, (_, i) => String(minYear + i));

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export interface GlassDatePickerProps extends SurfaceOptions {
  readonly value: Date;
  readonly onValueChange: (date: Date) => void;
  readonly min?: Date | undefined;
  readonly max?: Date | undefined;
  readonly locale?: "en" | "ru" | undefined;
  readonly surface?: boolean | undefined;
  readonly className?: string | undefined;
}

/** Apple-style graphical calendar date picker with smooth directional month slides and Month & Year 3D wheel morph. */
export function GlassDatePicker({
  value,
  onValueChange,
  min,
  max,
  locale = "en",
  surface = true,
  material,
  appearance,
  tint,
  radius = 30,
  className,
}: GlassDatePickerProps) {
  const [view, setView] = useState(() => ({
    year: value.getFullYear(),
    month: value.getMonth(),
  }));
  const [mode, setMode] = useState<"calendar" | "monthYear">("calendar");
  const [slide, setSlide] = useState<{
    readonly dir: "prev" | "next" | "jump";
    readonly departing: { readonly year: number; readonly month: number } | null;
  }>({ dir: "jump", departing: null });

  const departTimer = useRef<number | undefined>(undefined);
  const viewRef = useRef(view);
  viewRef.current = view;

  const valueKey = `${value.getFullYear()}-${value.getMonth()}-${value.getDate()}`;
  const prevValueKey = useRef(valueKey);
  useLayoutEffect(() => {
    if (prevValueKey.current !== valueKey) {
      prevValueKey.current = valueKey;
      const nextView = { year: value.getFullYear(), month: value.getMonth() };
      if (nextView.year !== viewRef.current.year || nextView.month !== viewRef.current.month) {
        const prevTotal = viewRef.current.year * 12 + viewRef.current.month;
        const nextTotal = nextView.year * 12 + nextView.month;
        window.clearTimeout(departTimer.current);
        setSlide({
          dir: nextTotal >= prevTotal ? "next" : "prev",
          departing: mode === "calendar" ? viewRef.current : null,
        });
        if (mode === "calendar") {
          departTimer.current = window.setTimeout(() => {
            setSlide((prev) => ({ ...prev, departing: null }));
          }, 340);
        }
        viewRef.current = nextView;
        setView(nextView);
      }
    }
  }, [valueKey, value, mode]);

  useLayoutEffect(() => () => window.clearTimeout(departTimer.current), []);

  const monthNames = locale === "ru" ? monthNamesRu : monthNamesEn;
  const weekdays = locale === "ru" ? weekdaysRu : weekdaysEn;
  const todayLabel = locale === "ru" ? "Сегодня" : "Today";

  const today = useMemo(() => new Date(), []);
  const minTime = min ? startOfDay(min) : undefined;
  const maxTime = max ? startOfDay(max) : undefined;

  const shiftMonth = (delta: number) => {
    const cur = viewRef.current;
    const nextDate = new Date(cur.year, cur.month + delta, 1);
    const nextView = {
      year: clamp(nextDate.getFullYear(), minYear, maxYear),
      month: nextDate.getMonth(),
    };
    if (nextView.year === cur.year && nextView.month === cur.month) return;
    window.clearTimeout(departTimer.current);
    setSlide({
      dir: delta > 0 ? "next" : "prev",
      departing: cur,
    });
    viewRef.current = nextView;
    setView(nextView);
    departTimer.current = window.setTimeout(() => {
      setSlide((prev) => ({ ...prev, departing: null }));
    }, 340);
  };

  const applyYearMonth = (nextYear: number, nextMonth: number) => {
    const clampedYear = clamp(nextYear, minYear, maxYear);
    const nextView = { year: clampedYear, month: nextMonth };
    viewRef.current = nextView;
    setView(nextView);
    setSlide({ dir: "jump", departing: null });
    const maxDay = new Date(clampedYear, nextMonth + 1, 0).getDate();
    const nextDate = new Date(clampedYear, nextMonth, Math.min(value.getDate(), maxDay));
    const time = startOfDay(nextDate);
    if ((minTime === undefined || time >= minTime) && (maxTime === undefined || time <= maxTime)) {
      onValueChange(nextDate);
    }
  };

  const accent = tint ?? "#0088ff";

  const wheelColumns: readonly GlassPickerColumn[] = useMemo(
    () => [
      {
        id: "month",
        items: monthNames,
        value: view.month,
        loop: true,
        width: 150,
        ariaLabel: locale === "ru" ? "Месяц" : "Month",
        onValueChange: (nextMonth) => applyYearMonth(viewRef.current.year, nextMonth),
      },
      {
        id: "year",
        items: yearItems,
        value: clamp(view.year - minYear, 0, yearItems.length - 1),
        loop: false,
        width: 96,
        ariaLabel: locale === "ru" ? "Год" : "Year",
        onValueChange: (yearIdx) => applyYearMonth(minYear + yearIdx, viewRef.current.month),
      },
    ],
    [monthNames, view.month, view.year, locale],
  );

  const renderMonthDays = (year: number, month: number, interactive: boolean) => {
    const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return (
      <div data-lg-cal-grid="">
        {Array.from({ length: firstWeekday }, (_, idx) => (
          <span key={`pad-${idx}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, idx) => {
          const day = idx + 1;
          const cellDate = new Date(year, month, day);
          const cellTime = cellDate.getTime();
          const isDisabled =
            !interactive ||
            (minTime !== undefined && cellTime < minTime) ||
            (maxTime !== undefined && cellTime > maxTime);
          const isSelected =
            value.getFullYear() === year &&
            value.getMonth() === month &&
            value.getDate() === day;
          const isToday =
            today.getFullYear() === year &&
            today.getMonth() === month &&
            today.getDate() === day;
          return (
            <button
              key={day}
              type="button"
              disabled={isDisabled}
              tabIndex={interactive ? undefined : -1}
              data-lg-cal-day=""
              data-selected={isSelected ? "" : undefined}
              data-today={!isSelected && isToday ? "" : undefined}
              aria-label={interactive ? `${day} ${monthNames[month]} ${year}` : undefined}
              aria-pressed={interactive ? isSelected : undefined}
              onClick={interactive ? () => onValueChange(cellDate) : undefined}
            >
              {day}
            </button>
          );
        })}
      </div>
    );
  };

  const body = (
    <div
      data-lg-date-picker=""
      className={className}
      style={{ "--lg-picker-accent": accent } as CSSProperties}
    >
      <div data-lg-cal-head="">
        <button
          type="button"
          data-lg-cal-title-btn=""
          data-open={mode === "monthYear" ? "" : undefined}
          aria-expanded={mode === "monthYear"}
          aria-label={
            mode === "monthYear"
              ? locale === "ru"
                ? "Вернуться к календарю"
                : "Back to calendar"
              : locale === "ru"
                ? "Выбрать месяц и год"
                : "Choose month and year"
          }
          onClick={() => {
            window.clearTimeout(departTimer.current);
            setSlide({ dir: "jump", departing: null });
            setMode((prev) => (prev === "calendar" ? "monthYear" : "calendar"));
          }}
        >
          <span>
            {monthNames[view.month]} {view.year}
          </span>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M6 3.5 10.5 8 6 12.5" />
          </svg>
        </button>

        <div data-lg-cal-nav="">
          <GlassButton
            data-lg-cal-today=""
            onClick={() => {
              const now = new Date();
              const delta =
                (now.getFullYear() - viewRef.current.year) * 12 +
                (now.getMonth() - viewRef.current.month);
              if (mode === "calendar" && delta !== 0) {
                shiftMonth(delta);
              } else {
                window.clearTimeout(departTimer.current);
                const nextView = { year: now.getFullYear(), month: now.getMonth() };
                viewRef.current = nextView;
                setView(nextView);
                setSlide({ dir: "jump", departing: null });
              }
              setMode("calendar");
              onValueChange(now);
            }}
          >
            {todayLabel}
          </GlassButton>
          <div
            data-lg-cal-arrows=""
            data-hidden={mode === "monthYear" ? "" : undefined}
            inert={mode === "monthYear" || undefined}
          >
            <GlassButton
              data-lg-cal-arrow=""
              aria-label={locale === "ru" ? "Предыдущий месяц" : "Previous month"}
              onClick={() => shiftMonth(-1)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 6l-6 6 6 6" />
              </svg>
            </GlassButton>
            <GlassButton
              data-lg-cal-arrow=""
              aria-label={locale === "ru" ? "Следующий месяц" : "Next month"}
              onClick={() => shiftMonth(1)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 6l6 6-6 6" />
              </svg>
            </GlassButton>
          </div>
        </div>
      </div>

      <SmoothHeight>
        <div data-lg-cal-stage="">
          <div
            data-lg-cal-pane="calendar"
            data-active={mode === "calendar" ? "" : undefined}
            inert={mode !== "calendar" || undefined}
          >
            <div data-lg-cal-weekdays="">
              {weekdays.map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>

            <div data-lg-cal-track="">
              {slide.departing && (
                <div
                  key={`out-${slide.departing.year}-${slide.departing.month}`}
                  data-lg-cal-month="out"
                  data-dir={slide.dir}
                  aria-hidden="true"
                >
                  {renderMonthDays(slide.departing.year, slide.departing.month, false)}
                </div>
              )}
              <div
                key={`in-${view.year}-${view.month}`}
                data-lg-cal-month={slide.departing ? "in" : undefined}
                data-dir={slide.dir}
              >
                {renderMonthDays(view.year, view.month, true)}
              </div>
            </div>
          </div>

          <div
            data-lg-cal-pane="wheels"
            data-lg-cal-wheels=""
            data-active={mode === "monthYear" ? "" : undefined}
            inert={mode !== "monthYear" || undefined}
          >
            <GlassPickerView columns={wheelColumns} />
          </div>
        </div>
      </SmoothHeight>
    </div>
  );

  if (!surface) return body;
  return (
    <GlassSurface
      radius={radius}
      material={material}
      appearance={appearance}
      tint={tint}
      data-lg-picker-card=""
    >
      {body}
    </GlassSurface>
  );
}

// ---- Color Picker ----

function buildAppleGrid(): readonly string[] {
  const cols = 12;
  const rows = 8;
  const list: string[] = [];
  // Row 0: grayscale ramp from white to black
  for (let c = 0; c < cols; c++) {
    const v = Math.round(255 * (1 - c / (cols - 1)));
    const hex = v.toString(16).padStart(2, "0");
    list.push(`#${hex}${hex}${hex}`);
  }
  // Rows 1..7: spectrum hues with varying lightness
  const hues = [195, 212, 240, 272, 310, 345, 4, 24, 42, 56, 86, 145];
  const lightnessRows = [0.24, 0.34, 0.44, 0.52, 0.62, 0.74, 0.85];
  for (let r = 0; r < rows - 1; r++) {
    const l = lightnessRows[r]!;
    for (let c = 0; c < cols; c++) {
      list.push(hslToHex(hues[c]!, 0.88, l));
    }
  }
  return list;
}

const appleGridColors = buildAppleGrid();

const defaultSwatches = [
  "#0088ff",
  "#5856d6",
  "#af52de",
  "#ff2d55",
  "#ff3b30",
  "#ff9500",
  "#ffcc00",
  "#34c759",
] as const;

function hslToHex(h: number, s: number, l: number): string {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function hsvToHex(h: number, s: number, v: number): string {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    const c = v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
    return Math.round(c * 255)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(5)}${f(3)}${f(1)}`;
}

function hexToRgb(hex: string): readonly [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : clean;
  if (full.length !== 6) return [0, 136, 255];
  const n = Number.parseInt(full, 16);
  if (Number.isNaN(n)) return [0, 136, 255];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHsv(r: number, g: number, b: number): readonly [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d > 1e-5) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  return [h, s, max];
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (v: number) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function normalizeHexInput(raw: string): string | null {
  const clean = raw.replace("#", "").trim();
  if (/^[0-9a-fA-F]{6}$/.test(clean)) return `#${clean.toLowerCase()}`;
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return `#${clean
      .split("")
      .map((c) => c + c)
      .join("")
      .toLowerCase()}`;
  }
  return null;
}

interface EyeDropperResult {
  readonly sRGBHex: string;
}

interface EyeDropperConstructor {
  new (): { open(): Promise<EyeDropperResult> };
}

export interface GlassColorPickerProps extends SurfaceOptions {
  readonly value: string;
  readonly onValueChange: (hex: string) => void;
  readonly surface?: boolean | undefined;
  readonly className?: string | undefined;
}

/** Apple-style `UIColorPickerViewController` with synced Grid, Spectrum (`GlassPad`), RGB Sliders, HEX editor, EyeDropper, and Swatches. */
export function GlassColorPicker({
  value,
  onValueChange,
  surface = true,
  material,
  appearance,
  tint,
  radius = 30,
  className,
}: GlassColorPickerProps) {
  const [mode, setMode] = useState<"Grid" | "Spectrum" | "Sliders">("Grid");
  const [r, g, b] = hexToRgb(value);
  const [initialH, initialS, initialV] = rgbToHsv(r, g, b);
  const [hue, setHue] = useState(() => (initialS > 0.01 ? initialH : 210));
  const [padPos, setPadPos] = useState(() => ({ x: initialS, y: 1 - initialV }));
  const [swatches, setSwatches] = useState<readonly string[]>(defaultSwatches);
  const [hexDraft, setHexDraft] = useState(() => value.toUpperCase());
  const [copied, setCopied] = useState(false);

  // Sync Spectrum pad & Hue slider whenever `value` changes externally or from Grid / Sliders / Swatches.
  const lastEmitted = useRef<string | null>(null);
  useLayoutEffect(() => {
    setHexDraft(value.toUpperCase());
    if (lastEmitted.current === value.toLowerCase()) {
      lastEmitted.current = null;
      return;
    }
    const [nr, ng, nb] = hexToRgb(value);
    const [nh, ns, nv] = rgbToHsv(nr, ng, nb);
    if (ns > 0.01) setHue(nh);
    setPadPos({ x: ns, y: 1 - nv });
  }, [value]);

  const emitFromSpectrum = (nextHex: string) => {
    lastEmitted.current = nextHex.toLowerCase();
    onValueChange(nextHex);
  };

  const copyHex = async () => {
    const text = value.toUpperCase();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore clipboard failures in restricted contexts.
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  const EyeDropperCtor =
    typeof window !== "undefined"
      ? (window as Window & { EyeDropper?: EyeDropperConstructor }).EyeDropper
      : undefined;

  const pickWithEyeDropper = async () => {
    if (!EyeDropperCtor) return;
    try {
      const picker = new EyeDropperCtor();
      const result = await picker.open();
      if (result?.sRGBHex) {
        onValueChange(result.sRGBHex.toLowerCase());
      }
    } catch {
      // Cancelled by user.
    }
  };

  const body = (
    <div data-lg-color-picker="" className={className}>
      <div data-lg-color-head="">
        <span data-lg-color-title="">Colors</span>
        <div data-lg-color-head-actions="">
          {EyeDropperCtor && (
            <button
              type="button"
              data-lg-color-eyedropper=""
              aria-label="Pick color from screen"
              title="Pick color from screen"
              onClick={pickWithEyeDropper}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19.5 4.5a2.6 2.6 0 0 0-3.7 0l-2.3 2.3-1.4-1.4-1.5 1.5 1.4 1.4-6.9 6.9-.9 4.6 4.6-.9 6.9-6.9 1.4 1.4 1.5-1.5-1.4-1.4 2.3-2.3a2.6 2.6 0 0 0 0-3.7Z" />
              </svg>
            </button>
          )}
          <button
            type="button"
            data-lg-color-badge=""
            onClick={copyHex}
            title="Copy HEX"
          >
            <span
              data-lg-color-preview=""
              style={{ "--lg-swatch": value } as CSSProperties}
              aria-hidden="true"
            />
            <span>{copied ? "Copied" : value.toUpperCase()}</span>
          </button>
        </div>
      </div>

      <GlassSegmented
        kind="tabs"
        value={mode}
        onValueChange={(next) => {
          if (next === "Grid" || next === "Spectrum" || next === "Sliders") setMode(next);
        }}
        aria-label="Color picker mode"
      >
        <GlassSegmentedItem value="Grid">Grid</GlassSegmentedItem>
        <GlassSegmentedItem value="Spectrum">Spectrum</GlassSegmentedItem>
        <GlassSegmentedItem value="Sliders">Sliders</GlassSegmentedItem>
      </GlassSegmented>

      <SmoothHeight>
        <div key={mode} data-lg-picker-stage="">
          {mode === "Grid" && (
            <div data-lg-color-grid="" role="radiogroup" aria-label="Color grid">
              {appleGridColors.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  data-lg-color-cell=""
                  aria-label={hex}
                  data-selected={value.toLowerCase() === hex ? "" : undefined}
                  style={{ "--lg-swatch": hex } as CSSProperties}
                  onClick={() => onValueChange(hex)}
                />
              ))}
            </div>
          )}

          {mode === "Spectrum" && (
            <div data-lg-color-spectrum="">
              <GlassPad
                data-lg-color-pad=""
                style={
                  {
                    "--lg-hue": hsvToHex(hue, 1, 1),
                    "--lg-pad-fill": value,
                  } as CSSProperties
                }
                value={padPos}
                onValueChange={(next) => {
                  setPadPos(next);
                  emitFromSpectrum(hsvToHex(hue, next.x, 1 - next.y));
                }}
                aria-label="Color spectrum"
              />
              <div data-lg-color-hue-wrap="">
                <GlassSlider
                  data-lg-color-gradient-slider=""
                  style={
                    {
                      "--lg-slider-track":
                        "linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)",
                    } as CSSProperties
                  }
                  value={hue}
                  min={0}
                  max={360}
                  step={1}
                  onValueChange={(nextHue) => {
                    setHue(nextHue);
                    emitFromSpectrum(hsvToHex(nextHue, padPos.x, 1 - padPos.y));
                  }}
                  aria-label="Hue"
                />
              </div>
            </div>
          )}

          {mode === "Sliders" && (
            <div data-lg-color-sliders="">
              {(
                [
                  [
                    "Red",
                    r,
                    `linear-gradient(to right, rgb(0 ${g} ${b}), rgb(255 ${g} ${b}))`,
                    (v: number) => rgbToHex(v, g, b),
                  ],
                  [
                    "Green",
                    g,
                    `linear-gradient(to right, rgb(${r} 0 ${b}), rgb(${r} 255 ${b}))`,
                    (v: number) => rgbToHex(r, v, b),
                  ],
                  [
                    "Blue",
                    b,
                    `linear-gradient(to right, rgb(${r} ${g} 0), rgb(${r} ${g} 255))`,
                    (v: number) => rgbToHex(r, g, v),
                  ],
                ] as const
              ).map(([label, channel, trackGradient, build]) => (
                <div key={label} data-lg-color-channel="">
                  <div data-lg-color-channel-head="">
                    <span>{label}</span>
                    <span>{channel}</span>
                  </div>
                  <GlassSlider
                    data-lg-color-gradient-slider=""
                    style={{ "--lg-slider-track": trackGradient } as CSSProperties}
                    value={channel}
                    min={0}
                    max={255}
                    step={1}
                    onValueChange={(v) => onValueChange(build(v))}
                    aria-label={label}
                  />
                </div>
              ))}

              <label data-lg-color-hex-row="">
                <span>Display P3 Hex</span>
                <input
                  type="text"
                  data-lg-color-hex-input=""
                  value={hexDraft}
                  maxLength={7}
                  spellCheck={false}
                  aria-label="Hex color value"
                  onChange={(event) => {
                    const next = event.target.value;
                    setHexDraft(next.toUpperCase());
                    const parsed = normalizeHexInput(next);
                    if (parsed) onValueChange(parsed);
                  }}
                  onBlur={() => setHexDraft(value.toUpperCase())}
                />
              </label>
            </div>
          )}
        </div>
      </SmoothHeight>

      <div data-lg-color-swatches="">
        {swatches.map((hex) => (
          <button
            key={hex}
            type="button"
            data-lg-swatch=""
            aria-label={`Color ${hex}`}
            data-selected={value.toLowerCase() === hex.toLowerCase() ? "" : undefined}
            style={{ "--lg-swatch": hex } as CSSProperties}
            onClick={() => onValueChange(hex)}
          />
        ))}
        <button
          type="button"
          data-lg-swatch="add"
          aria-label="Save color swatch"
          onClick={() => {
            const lower = value.toLowerCase();
            setSwatches((prev) =>
              prev.includes(lower) ? prev : [...prev.slice(-7), lower],
            );
          }}
        >
          +
        </button>
      </div>
    </div>
  );

  if (!surface) return body;
  return (
    <GlassSurface
      radius={radius}
      material={material}
      appearance={appearance}
      tint={tint}
      data-lg-picker-card=""
    >
      {body}
    </GlassSurface>
  );
}
