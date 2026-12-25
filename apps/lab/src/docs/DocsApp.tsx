import {
  GlassButton,
  GlassMenu,
  GlassMenuHeading,
  GlassMenuItem,
  GlassMenuPopup,
  GlassMenuSeparator,
  GlassMenuTrigger,
  GlassProvider,
  GlassSegmented,
  GlassSegmentedItem,
} from "@BriitneySpears/liquid-glass/react";
import { useEffect, useMemo, useState } from "react";
import {
  allDocPages,
  componentDocPages,
  docCategories,
  documentationPages,
  findDocPage,
} from "./data";
import { DocItemIcon } from "./icons";
import { LivePreviewStage, OverviewPlatter, SliderShowcase } from "./previews";
import { SymbolsCatalog } from "./SymbolsCatalog";
import type { CodeBlock, DocPage, DocPlatform, PlatformDoc } from "./types";

interface DocsAppProps {
  readonly docId: string;
  readonly onSelectDoc: (id: string) => void;
  readonly appearance: "Light" | "Dark";
  readonly onAppearanceChange: (next: "Light" | "Dark") => void;
  readonly material: "Regular" | "Clear";
  readonly onMaterialChange: (next: "Regular" | "Clear") => void;
  readonly tint?: string | undefined;
}

function useCopyText() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current));
    }, 1500);
  };

  return { copiedKey, copy };
}

function CodeCard({
  block,
  copyKey,
  copiedKey,
  onCopy,
}: {
  readonly block: CodeBlock;
  readonly copyKey: string;
  readonly copiedKey: string | null;
  readonly onCopy: (key: string, text: string) => void;
}) {
  const copied = copiedKey === copyKey;
  return (
    <div className="docs-code-block">
      <div className="docs-code-head">
        <span className="docs-code-title">{block.title}</span>
        <button
          type="button"
          className="docs-copy-btn"
          data-copied={copied}
          onClick={() => onCopy(copyKey, block.code)}
        >
          {copied ? "Скопировано" : "Копировать"}
        </button>
      </div>
      <pre className="docs-code-pre">
        <code>{block.code}</code>
      </pre>
    </div>
  );
}

function PlatformReference({
  page,
  platform,
  doc,
  copiedKey,
  onCopy,
}: {
  readonly page: DocPage;
  readonly platform: DocPlatform;
  readonly doc: PlatformDoc;
  readonly copiedKey: string | null;
  readonly onCopy: (key: string, text: string) => void;
}) {
  if (!doc.available) {
    return (
      <div className="docs-note-card">
        {doc.unavailableNote ?? "Этот компонент пока доступен только на другой платформе."}
      </div>
    );
  }

  return (
    <>
      {doc.importLine && (
        <section className="docs-section">
          <h3 className="docs-section-label">
            {platform === "web" ? "Импорт (Web / React)" : "Импорт (Android / Compose)"}
          </h3>
          <CodeCard
            block={{
              title: platform === "web" ? "TypeScript" : "Kotlin",
              language: platform === "web" ? "tsx" : "kotlin",
              code: doc.importLine,
            }}
            copyKey={`${page.id}-${platform}-import`}
            copiedKey={copiedKey}
            onCopy={onCopy}
          />
          {doc.summary && <p className="docs-footnote">{doc.summary}</p>}
        </section>
      )}

      {doc.codeExamples.length > 0 && (
        <section className="docs-section">
          <h3 className="docs-section-label">
            Примеры ({platform === "web" ? "Web / React" : "Android / Compose"})
          </h3>
          <div className="docs-code-stack">
            {doc.codeExamples.map((block, index) => (
              <CodeCard
                key={block.title}
                block={block}
                copyKey={`${page.id}-${platform}-code-${index}`}
                copiedKey={copiedKey}
                onCopy={onCopy}
              />
            ))}
          </div>
        </section>
      )}

      {doc.props.length > 0 && (
        <section className="docs-section">
          <h3 className="docs-section-label">Параметры</h3>
          <div className="docs-table-wrap">
            <table className="docs-table">
              <thead>
                <tr>
                  <th>Параметр</th>
                  <th>Тип</th>
                  <th>По умолчанию</th>
                  <th>Описание</th>
                </tr>
              </thead>
              <tbody>
                {doc.props.map((row) => (
                  <tr key={row.name}>
                    <td>
                      <code>{row.name}</code>
                    </td>
                    <td>
                      <span className="docs-type">{row.type}</span>
                    </td>
                    <td>{row.defaultValue ? <code>{row.defaultValue}</code> : "—"}</td>
                    <td>{row.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {doc.events.length > 0 && (
        <section className="docs-section">
          <h3 className="docs-section-label">События и колбэки</h3>
          <div className="docs-table-wrap">
            <table className="docs-table">
              <thead>
                <tr>
                  <th>Событие</th>
                  <th>Сигнатура</th>
                  <th>Когда срабатывает</th>
                </tr>
              </thead>
              <tbody>
                {doc.events.map((row) => (
                  <tr key={row.name}>
                    <td>
                      <code>{row.name}</code>
                    </td>
                    <td>
                      <span className="docs-type">{row.signature}</span>
                    </td>
                    <td>{row.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {doc.tips && doc.tips.length > 0 && (
        <section className="docs-section">
          <h3 className="docs-section-label">Полезные детали</h3>
          <ul className="docs-list-card">
            {doc.tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

export function DocsApp({
  docId,
  onSelectDoc,
  appearance,
  onAppearanceChange,
  material,
  onMaterialChange,
  tint,
}: DocsAppProps) {
  const [platform, setPlatform] = useState<DocPlatform>("web");
  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { copiedKey, copy } = useCopyText();

  const page = findDocPage(docId);
  const pageIndex = allDocPages.findIndex((item) => item.id === page.id);
  const prevPage = pageIndex > 0 ? allDocPages[pageIndex - 1] : undefined;
  const nextPage =
    pageIndex >= 0 && pageIndex < allDocPages.length - 1 ? allDocPages[pageIndex + 1] : undefined;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setDrawerOpen(false);
  }, [docId]);

  useEffect(() => {
    if (page.id === "quickstart-android") setPlatform("android");
    if (page.id === "quickstart-web") setPlatform("web");
  }, [page.id]);

  const filteredByCategory = useMemo(() => {
    const q = search.trim().toLowerCase();
    return docCategories
      .map((cat) => ({
        category: cat,
        items: allDocPages.filter((item) => {
          if (item.category !== cat.id) return false;
          if (!q) return true;
          return (
            item.title.toLowerCase().includes(q) ||
            item.shortTitle.toLowerCase().includes(q) ||
            item.subtitle.toLowerCase().includes(q)
          );
        }),
      }))
      .filter((group) => group.items.length > 0);
  }, [search]);

  const activeCategoryTitle =
    docCategories.find((cat) => cat.id === page.category)?.title ?? "Документация";
  const activePlatformDoc = platform === "web" ? page.web : page.android;
  const headerTitle = page.id === "overview" ? "Liquid Glass" : page.shortTitle;

  return (
    <GlassProvider material={material === "Clear" ? "clear" : "regular"}>
      <div className="docs-root">
        <div className="docs-shell">
          <div
            className="docs-sidebar-backdrop"
            data-open={drawerOpen}
            aria-hidden="true"
            onClick={() => setDrawerOpen(false)}
          />

          {/* Left Navigation Sidebar */}
          <aside className="docs-sidebar" data-open={drawerOpen} aria-label="Разделы">
            <div className="docs-sidebar-header">
              <button
                type="button"
                className="docs-sidebar-brand"
                onClick={() => onSelectDoc("overview")}
              >
                Liquid Glass
              </button>

              <div className="docs-more-wrap">
                <GlassMenu>
                  <GlassMenuTrigger
                    className="docs-more-btn"
                    aria-label="Параметры отображения"
                    appearance={appearance === "Dark" ? "dark" : "light"}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <circle cx="5" cy="12" r="2.1" />
                      <circle cx="12" cy="12" r="2.1" />
                      <circle cx="19" cy="12" r="2.1" />
                    </svg>
                  </GlassMenuTrigger>
                  <GlassMenuPopup align="end" appearance={appearance === "Dark" ? "dark" : "light"}>
                    <GlassMenuHeading>Тема</GlassMenuHeading>
                    <GlassMenuItem
                      checked={appearance === "Dark"}
                      closeOnSelect={false}
                      onSelect={() => onAppearanceChange("Dark")}
                    >
                      Тёмная
                    </GlassMenuItem>
                    <GlassMenuItem
                      checked={appearance === "Light"}
                      closeOnSelect={false}
                      onSelect={() => onAppearanceChange("Light")}
                    >
                      Светлая
                    </GlassMenuItem>
                    <GlassMenuSeparator />
                    <GlassMenuHeading>Материал стекла</GlassMenuHeading>
                    <GlassMenuItem
                      checked={material === "Regular"}
                      closeOnSelect={false}
                      onSelect={() => onMaterialChange("Regular")}
                    >
                      Regular
                    </GlassMenuItem>
                    <GlassMenuItem
                      checked={material === "Clear"}
                      closeOnSelect={false}
                      onSelect={() => onMaterialChange("Clear")}
                    >
                      Clear
                    </GlassMenuItem>
                    <GlassMenuSeparator />
                    <GlassMenuHeading>Документация</GlassMenuHeading>
                    <GlassMenuItem
                      checked={platform === "web"}
                      closeOnSelect={false}
                      onSelect={() => setPlatform("web")}
                    >
                      Web (React)
                    </GlassMenuItem>
                    <GlassMenuItem
                      checked={platform === "android"}
                      closeOnSelect={false}
                      onSelect={() => setPlatform("android")}
                    >
                      Android (Compose)
                    </GlassMenuItem>
                  </GlassMenuPopup>
                </GlassMenu>
              </div>
            </div>

            <div className="docs-search-wrap">
              <svg
                className="docs-search-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <input
                type="search"
                className="docs-search-input"
                placeholder="Поиск"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Поиск"
              />
            </div>

            <nav className="docs-sidebar-scroll" aria-label="Компоненты и документация">
              {filteredByCategory.length === 0 ? (
                <div className="docs-side-empty">Ничего не найдено</div>
              ) : (
                filteredByCategory.map(({ category, items }) => (
                  <div key={category.id} className="docs-group">
                    <h3 className="docs-group-title">{category.title}</h3>
                    {items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className="docs-side-item"
                        data-active={item.id === page.id}
                        onClick={() => onSelectDoc(item.id)}
                      >
                        <span className="docs-side-item-icon">
                          <DocItemIcon id={item.id} />
                        </span>
                        <span className="docs-side-item-label">{item.shortTitle}</span>
                        {category.id !== "docs" && item.platforms.length === 1 && (
                          <span className="docs-side-item-hint">
                            {item.platforms[0] === "web" ? "Web" : "Android"}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                ))
              )}
            </nav>
          </aside>

          {/* Right Main Canvas */}
          <main className="docs-main">
            <header className="docs-topbar">
              <div className="docs-topbar-left">
                <GlassButton
                  className="docs-menu-toggle"
                  aria-label="Открыть меню"
                  aria-expanded={drawerOpen}
                  appearance={appearance === "Dark" ? "dark" : "light"}
                  onClick={() => setDrawerOpen((prev) => !prev)}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M4 7h16M4 12h16M4 17h16" />
                  </svg>
                </GlassButton>
              </div>

              <h1 className="docs-topbar-title">{headerTitle}</h1>

              <div className="docs-topbar-right" />
            </header>

            <article className="docs-article">
              {/* Quiet subtitle & metadata */}
              <div className="docs-intro">
                <p className="docs-intro-subtitle">{page.subtitle}</p>
                <div className="docs-intro-meta">
                  <span>{activeCategoryTitle}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {page.platforms.includes("web") && page.platforms.includes("android")
                      ? "Web и Android"
                      : page.platforms[0] === "web"
                        ? "Только Web"
                        : "Только Android"}
                  </span>
                </div>
              </div>

              {/* Interactive Showcases using REAL GlassSurface */}
              {page.id === "slider" ? (
                <SliderShowcase
                  key={`slider-${material}-${appearance}`}
                  tint={tint}
                />
              ) : page.id === "overview" ? (
                <OverviewPlatter
                  key={`overview-${material}-${appearance}`}
                  tint={tint}
                />
              ) : page.id === "sf-symbols" ? (
                <SymbolsCatalog
                  key={`symbols-${material}-${appearance}`}
                  appearance={appearance}
                  copiedKey={copiedKey}
                  onCopy={copy}
                />
              ) : (
                (page.labKey || page.previewId) && (
                  <LivePreviewStage
                    key={`${page.id}-${material}-${appearance}`}
                    previewId={page.previewId}
                    labKey={page.labKey}
                    tint={tint}
                  />
                )
              )}

              {/* Guide Sections */}
              {page.guideSections?.map((section) => (
                <section key={section.heading} className="docs-section">
                  <h2 className="docs-section-label">{section.heading}</h2>

                  {section.paragraphs.length > 0 && (
                    <div className="docs-grouped-card">
                      {section.paragraphs.map((paragraph) => (
                        <div key={paragraph} className="docs-grouped-row is-block">
                          <p className="docs-p">{paragraph}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {section.table && (
                    <div
                      className="docs-table-wrap"
                      style={section.paragraphs.length > 0 ? { marginTop: 14 } : undefined}
                    >
                      <table className="docs-table">
                        <thead>
                          <tr>
                            {section.table.headers.map((header) => (
                              <th key={header}>{header}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {section.table.rows.map((row, rowIndex) => (
                            <tr key={rowIndex}>
                              {row.map((cell, cellIndex) => (
                                <td key={cellIndex}>
                                  {cellIndex === 0 ? <code>{cell}</code> : cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {section.codeBlocks && section.codeBlocks.length > 0 && (
                    <div
                      className="docs-code-stack"
                      style={
                        section.paragraphs.length > 0 || section.table
                          ? { marginTop: 14 }
                          : undefined
                      }
                    >
                      {section.codeBlocks.map((block, index) => (
                        <CodeCard
                          key={block.title}
                          block={block}
                          copyKey={`${page.id}-${section.heading}-${index}`}
                          copiedKey={copiedKey}
                          onCopy={copy}
                        />
                      ))}
                    </div>
                  )}

                  {section.bullets && section.bullets.length > 0 && (
                    <ul
                      className="docs-list-card"
                      style={
                        section.paragraphs.length > 0 ||
                        section.table ||
                        (section.codeBlocks && section.codeBlocks.length > 0)
                          ? { marginTop: 14 }
                          : undefined
                      }
                    >
                      {section.bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}

              {/* Overview Component Directory */}
              {page.id === "overview" && (
                <section className="docs-section">
                  <h2 className="docs-section-label">Все компоненты</h2>
                  <div className="docs-catalog-list">
                    {componentDocPages.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className="docs-catalog-row"
                        onClick={() => onSelectDoc(item.id)}
                      >
                        <span className="docs-catalog-icon">
                          <DocItemIcon id={item.id} />
                        </span>
                        <span className="docs-catalog-body">
                          <span className="docs-catalog-title">{item.shortTitle}</span>
                          <span className="docs-catalog-desc">{item.subtitle}</span>
                        </span>
                        <span className="docs-catalog-meta">
                          {item.platforms.length === 2
                            ? "Web · Android"
                            : item.platforms[0] === "web"
                              ? "Web"
                              : "Android"}
                        </span>
                        <svg
                          className="docs-catalog-chevron"
                          width="17"
                          height="17"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="m9 6 6 6-6 6" />
                        </svg>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* Bottom Documentation Section — separate for Web and Android */}
              {page.kind === "component" ? (
                <section className="docs-bottom-docs" aria-label="Документация">
                  <div className="docs-platform-bar">
                    <h2 className="docs-section-label" style={{ padding: 0 }}>
                      Документация
                    </h2>
                    <GlassSegmented
                      className="docs-platform-seg"
                      value={platform}
                      onValueChange={(next) => setPlatform(next as DocPlatform)}
                      aria-label="Документация для платформы"
                    >
                      <GlassSegmentedItem value="web">Web (React)</GlassSegmentedItem>
                      <GlassSegmentedItem value="android">Android</GlassSegmentedItem>
                    </GlassSegmented>
                  </div>

                  {activePlatformDoc && (
                    <PlatformReference
                      page={page}
                      platform={platform}
                      doc={activePlatformDoc}
                      copiedKey={copiedKey}
                      onCopy={copy}
                    />
                  )}
                </section>
              ) : (
                page.category !== "docs" && (
                  <section className="docs-section" aria-label="Документация">
                    <h2 className="docs-section-label">Документация</h2>
                    <div className="docs-bottom-docs-grid">
                      {documentationPages.map((docPage) => (
                        <button
                          key={docPage.id}
                          type="button"
                          className="docs-bottom-doc-card"
                          onClick={() => onSelectDoc(docPage.id)}
                        >
                          <span className="docs-bottom-doc-icon">
                            <DocItemIcon id={docPage.id} />
                          </span>
                          <span className="docs-bottom-doc-body">
                            <span className="docs-bottom-doc-title">{docPage.shortTitle}</span>
                            <span className="docs-bottom-doc-desc">{docPage.subtitle}</span>
                          </span>
                          <svg
                            className="docs-catalog-chevron"
                            width="17"
                            height="17"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="m9 6 6 6-6 6" />
                          </svg>
                        </button>
                      ))}
                    </div>
                  </section>
                )
              )}

              {/* Prev / Next pager */}
              <nav className="docs-pager" aria-label="Навигация по страницам">
                {prevPage ? (
                  <button
                    type="button"
                    className="docs-pager-btn"
                    onClick={() => onSelectDoc(prevPage.id)}
                  >
                    <span className="docs-pager-kicker">Назад</span>
                    <span className="docs-pager-title">{prevPage.shortTitle}</span>
                  </button>
                ) : (
                  <div />
                )}
                {nextPage ? (
                  <button
                    type="button"
                    className="docs-pager-btn is-next"
                    onClick={() => onSelectDoc(nextPage.id)}
                  >
                    <span className="docs-pager-kicker">Далее</span>
                    <span className="docs-pager-title">{nextPage.shortTitle}</span>
                  </button>
                ) : (
                  <div />
                )}
              </nav>

              <footer className="docs-footer-line">
                <span>Liquid Glass · Web (React) и Android (Jetpack Compose)</span>
                <span>MIT License</span>
              </footer>
            </article>
          </main>
        </div>
      </div>
    </GlassProvider>
  );
}
