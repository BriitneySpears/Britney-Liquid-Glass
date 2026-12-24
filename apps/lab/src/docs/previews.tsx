import { GlassSurface, GlassWheelPicker } from "@glass-hq/liquid-glass/react";
import { useState } from "react";
import { components } from "../components";

const previewBackdrops = [
  { id: "day", label: "Day" },
  { id: "night", label: "Night" },
  { id: "stripes", label: "Stripes" },
  { id: "grid", label: "Grid" },
  { id: "text", label: "Text" },
] as const;

type PreviewBackdropId = (typeof previewBackdrops)[number]["id"];

const sampleText =
  "Свет приходит из-за хребта каждое утро чуть позже, и к полудню вся долина становится тёплой. Потом тень пересекает реку, и одно за другим окна становятся золотыми. ";

function WheelOnlyPreview({ tint }: { readonly tint?: string | undefined }) {
  const items = ["Никогда", "Каждый день", "Каждую неделю", "Каждый месяц", "Каждый год"];
  const [idx, setIdx] = useState(1);
  return (
    <GlassSurface
      radius={28}
      tint={tint}
      style={{
        padding: "14px 26px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
      }}
    >
      <GlassWheelPicker
        items={items}
        value={idx}
        onValueChange={setIdx}
        style={{ width: 176 }}
      />
      <span style={{ fontSize: 12, opacity: 0.72 }}>Выбрано: {items[idx]}</span>
    </GlassSurface>
  );
}

export function LivePreviewStage({
  previewId,
  labKey,
  tint,
  onOpenInLab,
}: {
  readonly previewId?: string | undefined;
  readonly labKey?: string | undefined;
  readonly tint?: string | undefined;
  readonly onOpenInLab?: ((labKey: string) => void) | undefined;
}) {
  const [bg, setBg] = useState<PreviewBackdropId>("day");

  const LabComp = labKey ? components[labKey] : undefined;
  if (!LabComp && previewId !== "wheel-picker") return null;

  return (
    <div className="docs-preview-card">
      <div className="docs-preview-toolbar">
        <span className="docs-preview-label">Живой пример</span>
        <div className="docs-controls-row">
          <div className="docs-segmented" role="group" aria-label="Фон превью">
            {previewBackdrops.map((item) => (
              <button
                key={item.id}
                type="button"
                className="docs-seg-btn"
                data-active={bg === item.id}
                onClick={() => setBg(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          {labKey && onOpenInLab && (
            <button
              type="button"
              className="docs-copy-btn"
              onClick={() => onOpenInLab(labKey)}
            >
              Открыть в Lab
            </button>
          )}
        </div>
      </div>

      <div className="docs-preview-canvas">
        <div className={`docs-preview-bg is-${bg}`} aria-hidden="true">
          {bg === "text" && sampleText.repeat(12)}
        </div>
        <div className="docs-preview-foreground">
          {previewId === "wheel-picker" ? (
            <WheelOnlyPreview tint={tint} />
          ) : (
            LabComp && <LabComp tint={tint} />
          )}
        </div>
      </div>
    </div>
  );
}
