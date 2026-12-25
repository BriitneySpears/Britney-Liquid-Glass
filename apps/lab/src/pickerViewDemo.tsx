import {
  GlassPickerView,
  GlassSegmented,
  GlassSegmentedItem,
} from "@BriitneySpears/liquid-glass/react";
import type { GlassPickerColumn } from "@BriitneySpears/liquid-glass/react";
import { useMemo, useState } from "react";

const pad2 = (n: number) => String(n).padStart(2, "0");

const weekdayNames = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

const weekdayColors = [
  "#0a84ff",
  "#5e5ce6",
  "#30d158",
  "#ff9f0a",
  "#ff375f",
  "#bf5af2",
  "#64d2ff",
] as const;

const shortMonthNames = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const monthColors = [
  "#64d2ff",
  "#5e5ce6",
  "#30d158",
  "#32d74b",
  "#ffd60a",
  "#ff9f0a",
  "#ff453a",
  "#ff375f",
  "#bf5af2",
  "#ff9f0a",
  "#0a84ff",
  "#64d2ff",
] as const;

const hourItems = Array.from({ length: 24 }, (_, i) => pad2(i));
const minuteItems = Array.from({ length: 60 }, (_, i) => pad2(i));
const dayItems = Array.from({ length: 31 }, (_, i) => String(i + 1));
const yearItems = Array.from({ length: 17 }, (_, i) => String(2020 + i));
const digitItems = Array.from({ length: 10 }, (_, i) => String(i));

type PickerColumnMode = "1" | "2" | "3" | "4";
type PickerStyleMode = "titles" | "attributed" | "views";

export function PickerViewDemo({
  tint,
}: {
  readonly tint?: string | undefined;
}) {
  const [colMode, setColMode] = useState<PickerColumnMode>("2");
  const [styleMode, setStyleMode] = useState<PickerStyleMode>("titles");

  const [dayOfWeek, setDayOfWeek] = useState(2); // Wednesday
  const [hour, setHour] = useState(12);
  const [minute, setMinute] = useState(30);
  const [month, setMonth] = useState(10); // Nov
  const [dateDay, setDateDay] = useState(23); // 24
  const [yearIdx, setYearIdx] = useState(6); // 2026
  const [d0, setD0] = useState(1);
  const [d1, setD1] = useState(9);
  const [d2, setD2] = useState(8);
  const [d3, setD3] = useState(4);

  const accent = tint ?? "#0a84ff";

  const readout = useMemo(() => {
    if (colMode === "1") return weekdayNames[dayOfWeek] ?? "Wednesday";
    if (colMode === "2") return `${pad2(hour)}:${pad2(minute)}`;
    if (colMode === "3") {
      return `${shortMonthNames[month]} ${dayItems[dateDay]}, ${yearItems[yearIdx]}`;
    }
    return `${d0}${d1}${d2}${d3}`;
  }, [colMode, dayOfWeek, hour, minute, month, dateDay, yearIdx, d0, d1, d2, d3]);

  const makeRenderer = (kind: "weekday" | "hour" | "minute" | "month" | "day" | "year" | "digit") => {
    if (styleMode === "titles") return undefined;

    if (styleMode === "attributed") {
      return (label: string, index: number) => {
        if (kind === "weekday") {
          const isWeekend = index >= 5;
          return (
            <span
              className="docs-picker-attr"
              style={{
                color: isWeekend ? "#ff9f0a" : undefined,
                fontStyle: isWeekend ? "italic" : undefined,
              }}
            >
              {label}
            </span>
          );
        }
        if (kind === "month") {
          return (
            <span className="docs-picker-attr" style={{ color: monthColors[index] }}>
              {label}
            </span>
          );
        }
        if (kind === "hour") {
          const isPm = index >= 12;
          return (
            <span
              className="docs-picker-attr"
              style={{ color: isPm ? accent : "#ffd60a", fontWeight: 600 }}
            >
              {label}
            </span>
          );
        }
        if (kind === "minute") {
          const quarter = index % 15 === 0;
          return (
            <span
              className="docs-picker-attr"
              style={{ color: quarter ? accent : undefined, fontWeight: quarter ? 600 : 400 }}
            >
              {label}
            </span>
          );
        }
        if (kind === "year") {
          return (
            <span
              className="docs-picker-attr"
              style={{ color: label === "2026" ? accent : undefined, fontWeight: 600 }}
            >
              {label}
            </span>
          );
        }
        if (kind === "digit") {
          return (
            <span
              className="docs-picker-attr"
              style={{ color: index % 2 === 0 ? accent : "#30d158", fontWeight: 600 }}
            >
              {label}
            </span>
          );
        }
        return (
          <span
            className="docs-picker-attr"
            style={{ color: index === 0 ? "#ff453a" : undefined }}
          >
            {label}
          </span>
        );
      };
    }

    return (label: string, index: number) => {
      if (kind === "weekday") {
        return (
          <span className="docs-picker-view-row">
            <span
              className="docs-picker-dot"
              style={{ background: weekdayColors[index % weekdayColors.length] }}
            />
            <span>{label}</span>
          </span>
        );
      }
      if (kind === "month") {
        return (
          <span className="docs-picker-view-row">
            <span
              className="docs-picker-dot"
              style={{ background: monthColors[index % monthColors.length] }}
            />
            <span>{label}</span>
          </span>
        );
      }
      if (kind === "hour") {
        const isNight = index < 6 || index >= 20;
        return (
          <span className="docs-picker-view-row">
            <span
              className="docs-picker-chip-icon"
              style={{ color: isNight ? "#64d2ff" : "#ffd60a" }}
            >
              {isNight ? "☾" : "☀"}
            </span>
            <span>{label}</span>
          </span>
        );
      }
      if (kind === "digit") {
        return <span className="docs-picker-digit-pill">{label}</span>;
      }
      return (
        <span className="docs-picker-view-row">
          <span className="docs-picker-badge">{label}</span>
        </span>
      );
    };
  };

  const columns: readonly GlassPickerColumn[] = useMemo(() => {
    if (colMode === "1") {
      return [
        {
          id: "weekday",
          items: weekdayNames,
          value: dayOfWeek,
          onValueChange: setDayOfWeek,
          width: styleMode === "views" ? 240 : 210,
          renderItem: makeRenderer("weekday"),
        },
      ];
    }
    if (colMode === "2") {
      return [
        {
          id: "hour",
          items: hourItems,
          value: hour,
          onValueChange: setHour,
          loop: true,
          width: styleMode === "views" ? 132 : 112,
          renderItem: makeRenderer("hour"),
        },
        {
          id: "minute",
          items: minuteItems,
          value: minute,
          onValueChange: setMinute,
          loop: true,
          width: styleMode === "views" ? 132 : 112,
          renderItem: makeRenderer("minute"),
        },
      ];
    }
    if (colMode === "3") {
      return [
        {
          id: "month",
          items: shortMonthNames,
          value: month,
          onValueChange: setMonth,
          loop: true,
          width: styleMode === "views" ? 124 : 104,
          renderItem: makeRenderer("month"),
        },
        {
          id: "day",
          items: dayItems,
          value: dateDay,
          onValueChange: setDateDay,
          loop: true,
          width: styleMode === "views" ? 88 : 76,
          renderItem: makeRenderer("day"),
        },
        {
          id: "year",
          items: yearItems,
          value: yearIdx,
          onValueChange: setYearIdx,
          width: styleMode === "views" ? 116 : 104,
          renderItem: makeRenderer("year"),
        },
      ];
    }
    return [
      { id: "d0", items: digitItems, value: d0, onValueChange: setD0, loop: true, width: 74, renderItem: makeRenderer("digit") },
      { id: "d1", items: digitItems, value: d1, onValueChange: setD1, loop: true, width: 74, renderItem: makeRenderer("digit") },
      { id: "d2", items: digitItems, value: d2, onValueChange: setD2, loop: true, width: 74, renderItem: makeRenderer("digit") },
      { id: "d3", items: digitItems, value: d3, onValueChange: setD3, loop: true, width: 74, renderItem: makeRenderer("digit") },
    ];
  }, [colMode, styleMode, dayOfWeek, hour, minute, month, dateDay, yearIdx, d0, d1, d2, d3, accent]);

  const stage = (
    <div className="docs-picker-stage">
      <div className="docs-picker-controls">
        <GlassSegmented
          className="docs-picker-seg"
          value={colMode}
          onValueChange={(next) => setColMode(next as PickerColumnMode)}
          aria-label="Количество колонок"
        >
          <GlassSegmentedItem value="1">1 column</GlassSegmentedItem>
          <GlassSegmentedItem value="2">2 columns</GlassSegmentedItem>
          <GlassSegmentedItem value="3">3 columns</GlassSegmentedItem>
          <GlassSegmentedItem value="4">4 columns</GlassSegmentedItem>
        </GlassSegmented>

        <GlassSegmented
          className="docs-picker-seg is-modes"
          value={styleMode}
          onValueChange={(next) => setStyleMode(next as PickerStyleMode)}
          aria-label="Режим отображения"
        >
          <GlassSegmentedItem value="titles">Titles</GlassSegmentedItem>
          <GlassSegmentedItem value="attributed">Attributed</GlassSegmentedItem>
          <GlassSegmentedItem value="views">Views</GlassSegmentedItem>
        </GlassSegmented>
      </div>

      <div className="docs-picker-readout" aria-live="polite">
        {readout}
      </div>

      <div className="docs-picker-drum-wrap">
        <GlassPickerView
          key={`${colMode}-${styleMode}`}
          columns={columns}
          className="docs-picker-drum"
        />
      </div>
    </div>
  );

  return stage;
}
