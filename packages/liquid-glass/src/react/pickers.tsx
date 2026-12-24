"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, ComponentPropsWithRef, ReactNode } from "react";
import { WheelMotion } from "../controls/wheel";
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

// ---- Wheel & Time Picker ----

export interface GlassWheelPickerProps extends Omit<ComponentPropsWithRef<"div">, "onChange"> {
  readonly items: readonly string[];
  readonly value: number;
  readonly onValueChange: (index: number) => void;
  readonly loop?: boolean | undefined;
}

const slotIndices = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;

/** A single iOS 3D cylindrical drum wheel with momentum snap. */
export function GlassWheelPicker({
  items,
  value,
  onValueChange,
  loop = false,
  className,
  ...rest
}: GlassWheelPickerProps) {
  const host = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const motion = useRef<WheelMotion | null>(null);
  const onChangeRef = useRef(onValueChange);
  onChangeRef.current = onValueChange;

  useLayoutEffect(() => {
    const slots = slotRefs.current.filter((el): el is HTMLButtonElement => el !== null);
    if (!host.current || slots.length === 0) return;
    const made = new WheelMotion(theEngine(), host.current, slots, items, {
      count: items.length,
      value,
      loop,
      onChange: (next) => onChangeRef.current(next),
    });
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
    };
    made.setLabels(items);
    made.set(value);
  }, [items, value, loop]);

  return (
    <div
      data-lg-wheel=""
      className={className}
      role="listbox"
      aria-activedescendant={items[value]}
      {...rest}
      ref={host}
    >
      {slotIndices.map((slotIdx) => (
        <button
          key={slotIdx}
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
        />
      ))}
    </div>
  );
}

const pad2 = (n: number) => String(n).padStart(2, "0");

export interface GlassTimePickerProps extends SurfaceOptions {
  readonly hour: number;
  readonly minute: number;
  readonly onTimeChange: (hour: number, minute: number) => void;
  readonly minuteStep?: number | undefined;
  readonly surface?: boolean | undefined;
  readonly className?: string | undefined;
}

/** Apple-style wheel drum time picker with a Liquid Glass center selection lens. */
export function GlassTimePicker({
  hour,
  minute,
  onTimeChange,
  minuteStep = 1,
  surface = true,
  material,
  appearance,
  tint,
  radius = 30,
  className,
}: GlassTimePickerProps) {
  const hours = useMemo(() => Array.from({ length: 24 }, (_, i) => pad2(i)), []);
  const minutes = useMemo(() => {
    const step = Math.max(1, minuteStep);
    const list: string[] = [];
    for (let m = 0; m < 60; m += step) list.push(pad2(m));
    return list;
  }, [minuteStep]);

  const minuteIndex = Math.min(
    minutes.length - 1,
    Math.max(0, Math.round(minute / Math.max(1, minuteStep))),
  );

  const body = (
    <div data-lg-time-picker="" className={className}>
      <div data-lg-wheel-bar="" aria-hidden="true" />
      <GlassWheelPicker
        items={hours}
        value={clamp(Math.round(hour), 0, 23)}
        loop
        aria-label="Hours"
        onValueChange={(nextH) => onTimeChange(nextH, minute)}
      />
      <span data-lg-wheel-colon="" aria-hidden="true">
        :
      </span>
      <GlassWheelPicker
        items={minutes}
        value={minuteIndex}
        loop
        aria-label="Minutes"
        onValueChange={(idx) => onTimeChange(hour, idx * Math.max(1, minuteStep))}
      />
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

const monthNames = [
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

const weekdays = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;

export interface GlassDatePickerProps extends SurfaceOptions {
  readonly value: Date;
  readonly onValueChange: (date: Date) => void;
  readonly surface?: boolean | undefined;
  readonly className?: string | undefined;
}

/** Apple-style graphical calendar date picker inside Liquid Glass. */
export function GlassDatePicker({
  value,
  onValueChange,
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

  const today = useMemo(() => new Date(), []);
  const firstWeekday = (new Date(view.year, view.month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();

  const shiftMonth = (delta: number) => {
    setView((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const accent = tint ?? "#0088ff";

  const body = (
    <div
      data-lg-date-picker=""
      className={className}
      style={{ "--lg-picker-accent": accent } as CSSProperties}
    >
      <div data-lg-cal-head="">
        <span data-lg-cal-title="">
          {monthNames[view.month]} {view.year}
        </span>
        <div data-lg-cal-nav="">
          <GlassButton
            data-lg-cal-today=""
            onClick={() => {
              const now = new Date();
              setView({ year: now.getFullYear(), month: now.getMonth() });
              onValueChange(now);
            }}
          >
            Today
          </GlassButton>
          <GlassButton
            data-lg-cal-arrow=""
            aria-label="Previous month"
            onClick={() => shiftMonth(-1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </GlassButton>
          <GlassButton data-lg-cal-arrow="" aria-label="Next month" onClick={() => shiftMonth(1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </GlassButton>
        </div>
      </div>

      <SmoothHeight>
        <div key={`${view.year}-${view.month}`} data-lg-picker-stage="">
          <div data-lg-cal-weekdays="">
            {weekdays.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div data-lg-cal-grid="">
            {Array.from({ length: firstWeekday }, (_, idx) => (
              <span key={`pad-${idx}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, idx) => {
              const day = idx + 1;
              const isSelected =
                value.getFullYear() === view.year &&
                value.getMonth() === view.month &&
                value.getDate() === day;
              const isToday =
                today.getFullYear() === view.year &&
                today.getMonth() === view.month &&
                today.getDate() === day;
              return (
                <button
                  key={day}
                  type="button"
                  data-lg-cal-day=""
                  data-selected={isSelected ? "" : undefined}
                  data-today={!isSelected && isToday ? "" : undefined}
                  onClick={() => onValueChange(new Date(view.year, view.month, day))}
                >
                  {day}
                </button>
              );
            })}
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
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return [0, 136, 255];
  const n = Number.parseInt(clean, 16);
  if (Number.isNaN(n)) return [0, 136, 255];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (v: number) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export interface GlassColorPickerProps extends SurfaceOptions {
  readonly value: string;
  readonly onValueChange: (hex: string) => void;
  readonly surface?: boolean | undefined;
  readonly className?: string | undefined;
}

/** Apple-style `UIColorPickerViewController` with Grid, Spectrum (`GlassPad`), and RGB Sliders. */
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
  const [hue, setHue] = useState(210);
  const [padPos, setPadPos] = useState({ x: 0.9, y: 0.08 });
  const [swatches, setSwatches] = useState<readonly string[]>(defaultSwatches);

  const [r, g, b] = hexToRgb(value);

  const body = (
    <div data-lg-color-picker="" className={className}>
      <div data-lg-color-head="">
        <span data-lg-color-title="">Colors</span>
        <div data-lg-color-badge="">
          <span
            data-lg-color-preview=""
            style={{ "--lg-swatch": value } as CSSProperties}
            aria-hidden="true"
          />
          <span>{value.toUpperCase()}</span>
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
                style={{ "--lg-hue": hsvToHex(hue, 1, 1) } as CSSProperties}
                value={padPos}
                onValueChange={(next) => {
                  setPadPos(next);
                  onValueChange(hsvToHex(hue, next.x, 1 - next.y));
                }}
                aria-label="Color spectrum"
              />
              <GlassSlider
                value={hue}
                min={0}
                max={360}
                step={1}
                tint={hsvToHex(hue, 1, 1)}
                onValueChange={(nextHue) => {
                  setHue(nextHue);
                  onValueChange(hsvToHex(nextHue, padPos.x, 1 - padPos.y));
                }}
                aria-label="Hue"
              />
            </div>
          )}

          {mode === "Sliders" && (
            <div data-lg-color-sliders="">
              {(
                [
                  ["Red", r, "#ff3b30", (v: number) => rgbToHex(v, g, b)],
                  ["Green", g, "#34c759", (v: number) => rgbToHex(r, v, b)],
                  ["Blue", b, "#0088ff", (v: number) => rgbToHex(r, g, v)],
                ] as const
              ).map(([label, channel, fill, build]) => (
                <div key={label} data-lg-color-channel="">
                  <div data-lg-color-channel-head="">
                    <span>{label}</span>
                    <span>{channel}</span>
                  </div>
                  <GlassSlider
                    value={channel}
                    min={0}
                    max={255}
                    step={1}
                    tint={fill}
                    onValueChange={(v) => onValueChange(build(v))}
                    aria-label={label}
                  />
                </div>
              ))}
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
