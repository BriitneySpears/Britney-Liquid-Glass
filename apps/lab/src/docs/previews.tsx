import {
  GlassSegmented,
  GlassSegmentedItem,
  GlassSlider,
  GlassSurface,
  GlassSwitch,
} from "@BriitneySpears/liquid-glass/react";
import { useState } from "react";
import { components } from "../components";
import { ColorPickerDemo } from "../colorPickerDemo";
import { DatePickerDemo } from "../datePickerDemo";
import { ActivityIndicatorDemo, AlertDemo } from "../feedbackDemos";
import { PickerViewDemo } from "../pickerViewDemo";
import { TimePickerDemo } from "../timePickerDemo";
import { SunIcon } from "./icons";

const previewBackdrops = [
  { id: "night", label: "Night" },
  { id: "ocean", label: "Ocean" },
  { id: "day", label: "Day" },
  { id: "stripes", label: "Stripes" },
  { id: "grid", label: "Grid" },
  { id: "text", label: "Text" },
] as const;

type PreviewBackdropId = (typeof previewBackdrops)[number]["id"];

const sampleText =
  "Свет приходит из-за хребта каждое утро чуть позже, и к полудню вся долина становится тёплой. Потом тень пересекает реку, и одно за другим окна становятся золотыми. ";

function BackdropContents({ bg }: { readonly bg: PreviewBackdropId }) {
  return (
    <div className={`docs-platter-bg is-${bg}`} aria-hidden="true">
      {bg === "ocean" && <img src="/ocean.jpg" alt="" className="docs-platter-img" />}
      {bg === "day" && <img src="/day.webp" alt="" className="docs-platter-img" />}
      {bg === "night" && <img src="/night.webp" alt="" className="docs-platter-img" />}
      {bg === "text" && sampleText.repeat(18)}
    </div>
  );
}

function BackdropBar({
  bg,
  onChange,
}: {
  readonly bg: PreviewBackdropId;
  readonly onChange: (next: PreviewBackdropId) => void;
}) {
  return (
    <div className="docs-preview-bar">
      <GlassSegmented
        className="docs-backdrop-seg"
        value={bg}
        onValueChange={(next) => onChange(next as PreviewBackdropId)}
        aria-label="Фон превью"
      >
        {previewBackdrops.map((item) => (
          <GlassSegmentedItem key={item.id} value={item.id}>
            {item.label}
          </GlassSegmentedItem>
        ))}
      </GlassSegmented>
    </div>
  );
}

export function SliderShowcase({
  tint,
}: {
  readonly tint?: string | undefined;
}) {
  const [bg, setBg] = useState<PreviewBackdropId>("night");
  const [brightness, setBrightness] = useState(72);
  const [continuous, setContinuous] = useState(0.5);
  const [committed, setCommitted] = useState(50);
  const accent = tint ?? "#0a84ff";

  return (
    <>
      <section className="docs-section">
        <h2 className="docs-section-label">Control Center Platter</h2>
        <div className="docs-platter-frame">
          <BackdropContents bg={bg} />
          <div className="docs-platter-foreground">
            <GlassSurface
              radius={26}
              appearance={bg === "day" ? "light" : "dark"}
              className="docs-cc-platter"
            >
              <div className="docs-cc-head">
                <span className="docs-cc-title">Display Brightness</span>
                <span className="docs-cc-value">{Math.round(brightness)}%</span>
              </div>
              <div className="docs-cc-slider-row">
                <span className="docs-cc-icon">
                  <SunIcon />
                </span>
                <div className="docs-slider-fill">
                  <GlassSlider
                    min={0}
                    max={100}
                    step={1}
                    value={brightness}
                    onValueChange={setBrightness}
                    tint={accent}
                    style={{ width: "100%" }}
                    aria-label="Display Brightness"
                  />
                </div>
                <span className="docs-cc-icon is-max">
                  <SunIcon max />
                </span>
              </div>
            </GlassSurface>
          </div>
        </div>
        <BackdropBar bg={bg} onChange={setBg} />
      </section>

      <section className="docs-section">
        <h2 className="docs-section-label">Continuous</h2>
        <div className="docs-grouped-card">
          <div className="docs-slider-card-row">
            <div className="docs-slider-fill">
              <GlassSlider
                min={0}
                max={1}
                step={0.01}
                value={continuous}
                onValueChange={setContinuous}
                tint={accent}
                style={{ width: "100%" }}
                aria-label="Continuous slider"
              />
            </div>
          </div>
          <div className="docs-grouped-row">
            <span className="docs-row-label">Current Value</span>
            <span className="docs-row-value">{continuous.toFixed(2)}</span>
          </div>
        </div>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-label">Updates on Release</h2>
        <div className="docs-grouped-card">
          <div className="docs-slider-card-row">
            <div className="docs-slider-fill">
              <GlassSlider
                min={0}
                max={100}
                step={1}
                defaultValue={50}
                onValueCommitted={setCommitted}
                tint={accent}
                style={{ width: "100%" }}
                aria-label="Updates on release slider"
              />
            </div>
          </div>
          <div className="docs-grouped-row">
            <span className="docs-row-label">Committed Value</span>
            <span className="docs-row-value">{Math.round(committed)}</span>
          </div>
        </div>
        <p className="docs-footnote">
          Значение обновляется после отпускания ползунка: onValueCommitted (Web) или
          onValueChangeFinished (Android).
        </p>
      </section>
    </>
  );
}

export function OverviewPlatter({
  tint,
}: {
  readonly tint?: string | undefined;
}) {
  const [bg, setBg] = useState<PreviewBackdropId>("night");
  const [enabled, setEnabled] = useState(true);
  const [level, setLevel] = useState(72);
  const [mode, setMode] = useState("regular");
  const accent = tint ?? "#0a84ff";

  return (
    <section className="docs-section">
      <h2 className="docs-section-label">Interactive Platter</h2>
      <div className="docs-platter-frame is-tall">
        <BackdropContents bg={bg} />
        <div className="docs-platter-foreground">
          <GlassSurface
            radius={28}
            material={mode === "clear" ? "clear" : "regular"}
            appearance={bg === "day" ? "light" : "dark"}
            tint={mode === "tinted" ? accent : undefined}
            className="docs-overview-platter"
          >
            <div className="docs-overview-row">
              <div>
                <div className="docs-overview-label">Живое преломление</div>
                <div className="docs-overview-sub">Web (React) и Android (Compose)</div>
              </div>
              <GlassSwitch
                checked={enabled}
                onCheckedChange={setEnabled}
                tint={accent}
                aria-label="Живое преломление"
              />
            </div>
            <div className="docs-cc-slider-row">
              <span className="docs-cc-icon">
                <SunIcon />
              </span>
              <div className="docs-slider-fill">
                <GlassSlider
                  min={0}
                  max={100}
                  step={1}
                  value={level}
                  onValueChange={setLevel}
                  tint={accent}
                  style={{ width: "100%" }}
                  aria-label="Интенсивность"
                />
              </div>
              <span className="docs-cc-value" style={{ minWidth: 42, textAlign: "right" }}>
                {Math.round(level)}%
              </span>
            </div>
            <GlassSegmented
              glass
              value={mode}
              onValueChange={setMode}
              style={{ width: "100%" }}
            >
              <GlassSegmentedItem value="regular">Regular</GlassSegmentedItem>
              <GlassSegmentedItem value="clear">Clear</GlassSegmentedItem>
              <GlassSegmentedItem value="tinted">Tinted</GlassSegmentedItem>
            </GlassSegmented>
          </GlassSurface>
        </div>
      </div>
      <BackdropBar bg={bg} onChange={setBg} />
    </section>
  );
}

export function LivePreviewStage({
  previewId,
  labKey,
  tint,
}: {
  readonly previewId?: string | undefined;
  readonly labKey?: string | undefined;
  readonly tint?: string | undefined;
}) {
  const [bg, setBg] = useState<PreviewBackdropId>("night");

  if (previewId === "wheel-picker") {
    return <PickerViewDemo tint={tint} />;
  }
  if (previewId === "date-picker") {
    return <DatePickerDemo tint={tint} />;
  }
  if (previewId === "color-picker") {
    return <ColorPickerDemo tint={tint} />;
  }
  if (previewId === "time-picker") {
    return <TimePickerDemo tint={tint} />;
  }
  if (previewId === "alert") {
    return <AlertDemo tint={tint} />;
  }
  if (previewId === "activity-indicator") {
    return <ActivityIndicatorDemo tint={tint} />;
  }

  const LabComp = labKey ? components[labKey] : undefined;
  if (!LabComp) return null;

  return (
    <section className="docs-section">
      <h2 className="docs-section-label">Живое превью</h2>
      <div className="docs-platter-frame is-tall">
        <BackdropContents bg={bg} />
        <div className="docs-platter-foreground">
          <LabComp tint={tint} />
        </div>
      </div>
      <BackdropBar bg={bg} onChange={setBg} />
    </section>
  );
}
