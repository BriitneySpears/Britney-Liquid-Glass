import {
  GlassButton,
  GlassColorPicker,
  GlassSegmented,
  GlassSegmentedItem,
  GlassSlider,
  GlassSurface,
  GlassSwitch,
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

function hexToRgbTuple(hex: string): readonly [number, number, number] {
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

function rgbToHslLabel(r: number, g: number, b: number): string {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0;
  let s = 0;
  if (d > 1e-5) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return `${Math.round(h)}° ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

export function ColorPickerDemo({
  tint,
}: {
  readonly tint?: string | undefined;
}) {
  const [bg, setBg] = useState<BackdropId>("night");
  const [color, setColor] = useState(tint ?? "#0088ff");
  const [tintGlass, setTintGlass] = useState(true);
  const [previewLevel, setPreviewLevel] = useState(68);
  const [inlineExpanded, setInlineExpanded] = useState(true);

  const [r, g, b] = hexToRgbTuple(color);
  const hsl = rgbToHslLabel(r, g, b);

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

          <div className="docs-platter-foreground docs-color-stage">
            <GlassColorPicker
              value={color}
              onValueChange={setColor}
              appearance={bg === "day" ? "light" : "dark"}
            />

            <GlassSurface
              radius={30}
              appearance={bg === "day" ? "light" : "dark"}
              tint={tintGlass ? color : undefined}
              className="docs-color-preview-card"
            >
              <div className="docs-color-preview-head">
                <span className="docs-color-preview-swatch" style={{ background: color }} />
                <div className="docs-color-preview-meta">
                  <span className="docs-color-preview-title">Акцент в интерфейсе</span>
                  <span className="docs-color-preview-hex">{color.toUpperCase()}</span>
                </div>
              </div>

              <div className="docs-color-readout-grid">
                <div className="docs-color-readout-cell">
                  <span className="docs-color-readout-k">RGB</span>
                  <span className="docs-color-readout-v">
                    {r}, {g}, {b}
                  </span>
                </div>
                <div className="docs-color-readout-cell">
                  <span className="docs-color-readout-k">HSL</span>
                  <span className="docs-color-readout-v">{hsl}</span>
                </div>
              </div>

              <div className="docs-color-sample-controls">
                <div className="docs-color-sample-row">
                  <span>Тонировать стекло</span>
                  <GlassSwitch
                    checked={tintGlass}
                    onCheckedChange={setTintGlass}
                    tint={color}
                    aria-label="Тонировать стекло"
                  />
                </div>
                <GlassSlider
                  value={previewLevel}
                  onValueChange={setPreviewLevel}
                  tint={color}
                  style={{ width: "100%" }}
                  aria-label="Проба оттенка на слайдере"
                />
                <GlassButton
                  tint={color}
                  appearance={bg === "day" ? "light" : "dark"}
                  style={{ width: "100%" }}
                >
                  Применить оттенок
                </GlassButton>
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
          Вкладка Spectrum синхронизирует позицию со всеми режимами и оснащена радужным слайдером Hue;
          во вкладке Sliders ползунки R/G/B показывают живой градиент итогового цвета и поле ввода
          Display P3 Hex. Клик по плашке HEX в шапке копирует код в буфер обмена.
        </p>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-label">Встроенный режим (Inline)</h2>
        <div className="docs-grouped-card">
          <div className="docs-grouped-row">
            <span className="docs-row-label">Цвет тега</span>
            <button
              type="button"
              className="docs-time-inline-pill docs-color-inline-pill"
              data-active={inlineExpanded}
              onClick={() => setInlineExpanded((prev) => !prev)}
            >
              <span className="docs-color-inline-dot" style={{ background: color }} />
              <span>{color.toUpperCase()}</span>
            </button>
          </div>

          <div className="docs-time-drawer" data-open={inlineExpanded}>
            <div className="docs-time-drawer-clip" inert={!inlineExpanded || undefined}>
              <div className="docs-time-inline-body">
                <GlassColorPicker surface={false} value={color} onValueChange={setColor} />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
