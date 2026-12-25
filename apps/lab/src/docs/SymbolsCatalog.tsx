import {
  GlassButton,
  GlassGroup,
  GlassSegmented,
  GlassSegmentedItem,
} from "@BriitneySpears/liquid-glass/react";
import { useMemo, useState } from "react";
import {
  appleSymbols,
  symbolCategories,
  symbolToSvgMarkup,
} from "./sfSymbols";
import type {
  AppleSymbolDef,
  SymbolCategoryId,
  SymbolNode,
} from "./sfSymbols";

type WeightKey = "thin" | "regular" | "bold";
type StyleKey = "outline" | "fill";

const weightMap: Record<WeightKey, number> = {
  thin: 1.35,
  regular: 1.8,
  bold: 2.3,
};

const swatchColors = [
  { id: "white", value: "#ffffff", label: "Белый" },
  { id: "blue", value: "#0a84ff", label: "Синий" },
  { id: "green", value: "#30d158", label: "Зелёный" },
  { id: "orange", value: "#ff9f0a", label: "Оранжевый" },
  { id: "red", value: "#ff453a", label: "Красный" },
  { id: "purple", value: "#bf5af2", label: "Фиолетовый" },
] as const;

function renderNode(node: SymbolNode, index: number) {
  if (node.t === "line") {
    return (
      <line
        key={index}
        x1={node.x1}
        y1={node.y1}
        x2={node.x2}
        y2={node.y2}
        opacity={node.opacity}
      />
    );
  }
  const fill = node.fill ? "currentColor" : "none";
  const stroke = node.stroke === false ? "none" : undefined;
  const opacity = node.opacity;
  if (node.t === "path") {
    return (
      <path
        key={index}
        d={node.d}
        fill={fill}
        stroke={stroke}
        strokeWidth={node.sw}
        opacity={opacity}
      />
    );
  }
  if (node.t === "circle") {
    return (
      <circle
        key={index}
        cx={node.cx}
        cy={node.cy}
        r={node.r}
        fill={fill}
        stroke={stroke}
        opacity={opacity}
      />
    );
  }
  return (
    <rect
      key={index}
      x={node.x}
      y={node.y}
      width={node.width}
      height={node.height}
      rx={node.rx}
      fill={fill}
      stroke={stroke}
      opacity={opacity}
    />
  );
}

export function AppleSymbolSvg({
  symbol,
  size = 24,
  strokeWidth = 1.8,
  filled = false,
  color,
  className,
}: {
  readonly symbol: AppleSymbolDef;
  readonly size?: number;
  readonly strokeWidth?: number;
  readonly filled?: boolean;
  readonly color?: string | undefined;
  readonly className?: string | undefined;
}) {
  const nodes = filled && symbol.fillNodes ? symbol.fillNodes : symbol.nodes;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={color ? { color } : undefined}
      aria-hidden="true"
    >
      {nodes.map(renderNode)}
    </svg>
  );
}

function makeJsxSnippet(symbol: AppleSymbolDef, strokeWidth: number, filled: boolean) {
  const svg = symbolToSvgMarkup(symbol, { size: 20, strokeWidth, filled })
    .replaceAll("stroke-width=", "strokeWidth=")
    .replaceAll("stroke-linecap=", "strokeLinecap=")
    .replaceAll("stroke-linejoin=", "strokeLinejoin=")
    .split("\n")
    .map((line) => `  ${line}`)
    .join("\n");

  return `<GlassButton aria-label="${symbol.label}">\n${svg}\n</GlassButton>`;
}

export function SymbolsCatalog({
  appearance,
  onCopy,
  copiedKey,
}: {
  readonly appearance: "Light" | "Dark";
  readonly onCopy: (key: string, text: string) => void;
  readonly copiedKey: string | null;
}) {
  const [category, setCategory] = useState<SymbolCategoryId>("all");
  const [query, setQuery] = useState("");
  const [weight, setWeight] = useState<WeightKey>("regular");
  const [styleMode, setStyleMode] = useState<StyleKey>("outline");
  const [color, setColor] = useState<string>(
    appearance === "Dark" ? "#ffffff" : "#000000",
  );
  const [selectedId, setSelectedId] = useState<string>("share");

  const strokeWidth = weightMap[weight];
  const isFilled = styleMode === "fill";
  const effectiveColor =
    appearance === "Light" && color === "#ffffff" ? "#111111" : color;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return appleSymbols.filter((sym) => {
      if (category !== "all" && sym.category !== category) return false;
      if (!q) return true;
      return (
        sym.sfName.toLowerCase().includes(q) ||
        sym.label.toLowerCase().includes(q) ||
        sym.id.toLowerCase().includes(q) ||
        sym.keywords.some((kw) => kw.toLowerCase().includes(q))
      );
    });
  }, [category, query]);

  const selected = useMemo(
    () =>
      appleSymbols.find((item) => item.id === selectedId) ?? appleSymbols[0]!,
    [selectedId],
  );

  const svgMarkup = useMemo(
    () =>
      symbolToSvgMarkup(selected, {
        size: 24,
        strokeWidth,
        filled: isFilled,
      }),
    [selected, strokeWidth, isFilled],
  );

  const jsxSnippet = useMemo(
    () => makeJsxSnippet(selected, strokeWidth, isFilled),
    [selected, strokeWidth, isFilled],
  );

  const filledCount = appleSymbols.filter((s) => s.fillNodes).length;

  return (
    <div className="docs-symbols-wrap">
      {/* Live Inspector over Night backdrop */}
      <section className="docs-section">
        <div className="docs-section-row-head">
          <h2 className="docs-section-label">Превью на стекле</h2>
          <span className="docs-symbols-count">
            {appleSymbols.length} иконок · {filledCount} с заливкой
          </span>
        </div>

        <div className="docs-platter-frame docs-symbols-stage">
          <div className="docs-platter-bg is-night" aria-hidden="true">
            <img src="/night.webp" alt="" className="docs-platter-img" />
          </div>

          <div className="docs-platter-foreground docs-symbols-preview-col">
            <div className="docs-symbols-preview-row">
              <GlassButton
                className="docs-symbols-circle-btn"
                appearance="dark"
                aria-label={selected.label}
                onClick={() => onCopy("sym-svg-quick", svgMarkup)}
              >
                <AppleSymbolSvg
                  symbol={selected}
                  size={22}
                  strokeWidth={strokeWidth}
                  filled={isFilled}
                  color={color === "#111111" ? "#ffffff" : color}
                />
              </GlassButton>

              <GlassButton
                className="docs-symbols-pill-btn"
                appearance="dark"
                onClick={() => onCopy("sym-jsx-quick", jsxSnippet)}
              >
                <AppleSymbolSvg
                  symbol={selected}
                  size={19}
                  strokeWidth={strokeWidth}
                  filled={isFilled}
                  color={color === "#111111" ? "#ffffff" : color}
                />
                <span>{selected.label}</span>
              </GlassButton>

              <GlassButton
                className="docs-symbols-pill-btn"
                appearance="dark"
                tint={color === "#ffffff" || color === "#111111" ? "#0a84ff" : color}
                onClick={() => onCopy("sym-sf-quick", selected.sfName)}
              >
                <AppleSymbolSvg
                  symbol={selected}
                  size={19}
                  strokeWidth={strokeWidth}
                  filled={isFilled}
                  color="#ffffff"
                />
                <span>Кнопка</span>
              </GlassButton>
            </div>

            <GlassGroup className="docs-symbols-toolbar" spacing={10}>
              <GlassButton
                className="docs-symbols-group-btn"
                appearance="dark"
                aria-label="Назад"
                onClick={() => setSelectedId("chevron-left")}
              >
                <AppleSymbolSvg
                  symbol={appleSymbols.find((s) => s.id === "chevron-left")!}
                  size={19}
                  strokeWidth={strokeWidth}
                />
              </GlassButton>
              <GlassButton
                className="docs-symbols-group-btn"
                appearance="dark"
                aria-label={selected.label}
                onClick={() => onCopy("sym-svg-group", svgMarkup)}
              >
                <AppleSymbolSvg
                  symbol={selected}
                  size={20}
                  strokeWidth={strokeWidth}
                  filled={isFilled}
                  color={color === "#111111" ? "#ffffff" : color}
                />
              </GlassButton>
              <GlassButton
                className="docs-symbols-group-btn"
                appearance="dark"
                aria-label="Ещё"
                onClick={() => setSelectedId("ellipsis")}
              >
                <AppleSymbolSvg
                  symbol={appleSymbols.find((s) => s.id === "ellipsis")!}
                  size={20}
                  strokeWidth={strokeWidth}
                />
              </GlassButton>
            </GlassGroup>
          </div>
        </div>

        {/* Selected Symbol Details & Copy Actions */}
        <div className="docs-grouped-card docs-symbols-detail">
          <div className="docs-symbols-detail-left">
            <div className="docs-symbols-detail-glyph">
              <AppleSymbolSvg
                symbol={selected}
                size={34}
                strokeWidth={strokeWidth}
                filled={isFilled}
                color={effectiveColor}
              />
            </div>
            <div className="docs-symbols-detail-meta">
              <div className="docs-symbols-detail-name">{selected.label}</div>
              <code className="docs-symbols-detail-sf">{selected.sfName}</code>
            </div>
          </div>

          <div className="docs-symbols-copy-group">
            <button
              type="button"
              className="docs-copy-btn"
              data-copied={copiedKey === "sym-sf"}
              onClick={() => onCopy("sym-sf", selected.sfName)}
            >
              {copiedKey === "sym-sf" ? "Скопировано" : "Имя SF"}
            </button>
            <button
              type="button"
              className="docs-copy-btn"
              data-copied={copiedKey === "sym-svg"}
              onClick={() => onCopy("sym-svg", svgMarkup)}
            >
              {copiedKey === "sym-svg" ? "Скопировано" : "SVG"}
            </button>
            <button
              type="button"
              className="docs-copy-btn"
              data-copied={copiedKey === "sym-jsx"}
              onClick={() => onCopy("sym-jsx", jsxSnippet)}
            >
              {copiedKey === "sym-jsx" ? "Скопировано" : "React JSX"}
            </button>
          </div>
        </div>
      </section>

      {/* Filters & Style Controls */}
      <section className="docs-section">
        <div className="docs-symbols-controls">
          <div className="docs-symbols-search-wrap">
            <svg
              className="docs-symbols-search-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="10.8" cy="10.8" r="6.6" />
              <line x1="15.8" y1="15.8" x2="20.2" y2="20.2" />
            </svg>
            <input
              type="search"
              className="docs-search-input docs-symbols-search-input"
              placeholder="Поиск иконок (share, корзина, chevron, звук…)"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Поиск системных иконок"
            />
          </div>

          <div className="docs-symbols-style-row">
            <GlassSegmented
              className="docs-symbols-seg"
              value={styleMode}
              onValueChange={(next) => setStyleMode(next as StyleKey)}
              aria-label="Стиль иконки"
            >
              <GlassSegmentedItem value="outline">Контур</GlassSegmentedItem>
              <GlassSegmentedItem value="fill">Заливка</GlassSegmentedItem>
            </GlassSegmented>

            <GlassSegmented
              className="docs-symbols-seg"
              value={weight}
              onValueChange={(next) => setWeight(next as WeightKey)}
              aria-label="Толщина линии"
            >
              <GlassSegmentedItem value="thin">Тонкий</GlassSegmentedItem>
              <GlassSegmentedItem value="regular">Обычный</GlassSegmentedItem>
              <GlassSegmentedItem value="bold">Жирный</GlassSegmentedItem>
            </GlassSegmented>

            <div className="docs-symbols-swatches" role="radiogroup" aria-label="Цвет иконки">
              {swatchColors.map((swatch) => {
                const active = color === swatch.value;
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    aria-label={swatch.label}
                    className="docs-symbols-swatch"
                    data-active={active}
                    style={{ backgroundColor: swatch.value }}
                    onClick={() => setColor(swatch.value)}
                  />
                );
              })}
            </div>
          </div>

          <div className="docs-symbols-cats" role="tablist" aria-label="Категории иконок">
            {symbolCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={category === cat.id}
                className="docs-symbols-cat"
                data-active={category === cat.id}
                onClick={() => setCategory(cat.id)}
              >
                {cat.title}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Icon Grid */}
      <section className="docs-section">
        <div className="docs-section-row-head">
          <h2 className="docs-section-label">
            {category === "all"
              ? "Все иконки"
              : symbolCategories.find((c) => c.id === category)?.title}
          </h2>
          <span className="docs-symbols-count">Найдено: {filtered.length}</span>
        </div>

        {filtered.length === 0 ? (
          <div className="docs-note-card">
            По запросу «{query}» ничего не найдено. Попробуйте английское имя (например,
            <code> share</code>, <code>gear</code>, <code>bell</code>) или выберите категорию «Все».
          </div>
        ) : (
          <div className="docs-symbols-grid">
            {filtered.map((sym) => {
              const isSelected = sym.id === selected.id;
              return (
                <button
                  key={sym.id}
                  type="button"
                  className="docs-symbol-tile"
                  data-selected={isSelected}
                  onClick={() => setSelectedId(sym.id)}
                  onDoubleClick={() =>
                    onCopy(
                      `tile-${sym.id}`,
                      symbolToSvgMarkup(sym, {
                        size: 24,
                        strokeWidth,
                        filled: isFilled,
                      }),
                    )
                  }
                  title={`${sym.label} (${sym.sfName}) — двойной клик копирует SVG`}
                >
                  <span className="docs-symbol-glyph">
                    <AppleSymbolSvg
                      symbol={sym}
                      size={26}
                      strokeWidth={strokeWidth}
                      filled={isFilled}
                      color={effectiveColor}
                    />
                  </span>
                  <span className="docs-symbol-label">{sym.label}</span>
                  <span className="docs-symbol-sf">{sym.sfName}</span>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
