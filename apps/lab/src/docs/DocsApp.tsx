import { GlassProvider } from "@glass-hq/liquid-glass/react";
import { useEffect, useMemo, useState } from "react";
import { allDocPages, componentDocPages, docCategories, findDocPage } from "./data";
import { LivePreviewStage } from "./previews";
import type { CodeBlock, DocPage, DocPlatform, PlatformDoc, PromptExample } from "./types";

interface DocsAppProps {
  readonly docId: string;
  readonly onSelectDoc: (id: string) => void;
  readonly onOpenLab: (componentKey?: string) => void;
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

function PromptCard({
  item,
  copyKey,
  copiedKey,
  onCopy,
}: {
  readonly item: PromptExample;
  readonly copyKey: string;
  readonly copiedKey: string | null;
  readonly onCopy: (key: string, text: string) => void;
}) {
  const copied = copiedKey === copyKey;
  return (
    <div className="docs-prompt-box">
      <div className="docs-prompt-head">
        <span className="docs-prompt-label">{item.label}</span>
        <button
          type="button"
          className="docs-copy-btn"
          data-copied={copied}
          onClick={() => onCopy(copyKey, item.prompt)}
        >
          {copied ? "Скопировано" : "Копировать"}
        </button>
      </div>
      <p className="docs-prompt-text">{item.prompt}</p>
      {item.note && <p className="docs-prompt-note">{item.note}</p>}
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
      <div className="docs-note">
        {doc.unavailableNote ??
          "Этот компонент пока доступен только на другой платформе."}
      </div>
    );
  }

  return (
    <>
      {doc.importLine && (
        <CodeCard
          block={{
            title: platform === "web" ? "Импорт (Web / React)" : "Импорт (Android / Compose)",
            language: platform === "web" ? "tsx" : "kotlin",
            code: doc.importLine,
          }}
          copyKey={`${page.id}-${platform}-import`}
          copiedKey={copiedKey}
          onCopy={onCopy}
        />
      )}

      {doc.summary && <p className="docs-p">{doc.summary}</p>}

      {doc.codeExamples.length > 0 && (
        <section className="docs-section">
          <h2 className="docs-h2">
            Как использовать ({platform === "web" ? "Web / React" : "Android / Compose"})
          </h2>
          {doc.codeExamples.map((block, index) => (
            <CodeCard
              key={block.title}
              block={block}
              copyKey={`${page.id}-${platform}-code-${index}`}
              copiedKey={copiedKey}
              onCopy={onCopy}
            />
          ))}
        </section>
      )}

      {doc.props.length > 0 && (
        <section className="docs-section">
          <h2 className="docs-h2">Параметры</h2>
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
          <h2 className="docs-h2">События и колбэки</h2>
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
          <h2 className="docs-h2">Полезные детали</h2>
          <ul className="docs-list">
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
  onOpenLab,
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
  const nextPage = pageIndex >= 0 && pageIndex < allDocPages.length - 1 ? allDocPages[pageIndex + 1] : undefined;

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

  return (
    <GlassProvider material={material === "Clear" ? "clear" : "regular"}>
      <div className="docs-root">
        {/* Clean 3-zone Top Bar Contract */}
        <header className="docs-header">
          <div className="docs-brand-group">
            <button
              type="button"
              className="docs-menu-toggle"
              aria-label="Открыть меню документации"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen((prev) => !prev)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
            <button
              type="button"
              className="docs-brand"
              onClick={() => onSelectDoc("overview")}
            >
              Liquid Glass
            </button>
          </div>

          <nav className="docs-nav" aria-label="Основная навигация">
            <button
              type="button"
              className="docs-nav-link"
              data-active={page.kind === "component" || page.id === "overview"}
              onClick={() => onSelectDoc("overview")}
            >
              Документация
            </button>
            <button
              type="button"
              className="docs-nav-link"
              data-active={page.id === "quickstart-web"}
              onClick={() => onSelectDoc("quickstart-web")}
            >
              Web
            </button>
            <button
              type="button"
              className="docs-nav-link"
              data-active={page.id === "quickstart-android"}
              onClick={() => onSelectDoc("quickstart-android")}
            >
              Android
            </button>
            <button
              type="button"
              className="docs-nav-link"
              data-active={page.id === "color-picker" || page.id === "date-picker" || page.id === "time-picker"}
              onClick={() => onSelectDoc("color-picker")}
            >
              Ивенты
            </button>
          </nav>

          <button
            type="button"
            className="docs-header-cta"
            onClick={() => onOpenLab(page.labKey)}
          >
            Лаборатория
          </button>
        </header>

        <div className="docs-shell">
          <div
            className="docs-sidebar-backdrop"
            data-open={drawerOpen}
            aria-hidden="true"
            onClick={() => setDrawerOpen(false)}
          />

          <aside className="docs-sidebar" data-open={drawerOpen} aria-label="Разделы документации">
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
                placeholder="Поиск компонента..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Поиск по документации"
              />
            </div>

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
                      <span className="docs-side-item-label">{item.shortTitle}</span>
                      {item.platforms.length === 1 && (
                        <span className="docs-side-item-hint">
                          {item.platforms[0] === "web" ? "Web" : "Android"}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              ))
            )}
          </aside>

          <main className="docs-main">
            <article className="docs-article">
              {/* Workspace Bar: Breadcrumb + Platform / Material / Theme controls */}
              <div className="docs-workspace-bar">
                <div className="docs-breadcrumb">
                  <span>{activeCategoryTitle}</span>
                  <span aria-hidden="true">/</span>
                  <span>{page.shortTitle}</span>
                </div>

                <div className="docs-controls-row">
                  {page.kind === "component" && (
                    <div className="docs-segmented" role="group" aria-label="Платформа">
                      <button
                        type="button"
                        className="docs-seg-btn"
                        data-active={platform === "web"}
                        onClick={() => setPlatform("web")}
                      >
                        Web (React)
                      </button>
                      <button
                        type="button"
                        className="docs-seg-btn"
                        data-active={platform === "android"}
                        onClick={() => setPlatform("android")}
                      >
                        Android
                      </button>
                    </div>
                  )}

                  <div className="docs-segmented" role="group" aria-label="Материал стекла">
                    <button
                      type="button"
                      className="docs-seg-btn"
                      data-active={material === "Regular"}
                      onClick={() => onMaterialChange("Regular")}
                    >
                      Regular
                    </button>
                    <button
                      type="button"
                      className="docs-seg-btn"
                      data-active={material === "Clear"}
                      onClick={() => onMaterialChange("Clear")}
                    >
                      Clear
                    </button>
                  </div>

                  <div className="docs-segmented" role="group" aria-label="Тема">
                    <button
                      type="button"
                      className="docs-seg-btn"
                      data-active={appearance === "Light"}
                      onClick={() => onAppearanceChange("Light")}
                    >
                      Светлая
                    </button>
                    <button
                      type="button"
                      className="docs-seg-btn"
                      data-active={appearance === "Dark"}
                      onClick={() => onAppearanceChange("Dark")}
                    >
                      Тёмная
                    </button>
                  </div>
                </div>
              </div>

              {/* Hero Title */}
              <header className="docs-hero">
                <h1 className="docs-title">{page.title}</h1>
                <p className="docs-subtitle">{page.subtitle}</p>
                <div className="docs-meta">
                  <span>{activeCategoryTitle}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {page.platforms.includes("web") && page.platforms.includes("android")
                      ? "Web и Android"
                      : page.platforms[0] === "web"
                        ? "Только Web"
                        : "Только Android"}
                  </span>
                  {page.labKey && (
                    <>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        className="docs-meta-link"
                        onClick={() => onOpenLab(page.labKey)}
                      >
                        Открыть на полном экране в Lab
                      </button>
                    </>
                  )}
                </div>
              </header>

              {/* Live Preview Stage */}
              {(page.labKey || page.previewId) && (
                <LivePreviewStage
                  key={`${page.id}-${material}`}
                  previewId={page.previewId}
                  labKey={page.labKey}
                  tint={tint}
                  onOpenInLab={(key) => onOpenLab(key)}
                />
              )}

              {/* Ready-to-copy prompts ("Как просить этот ивент") */}
              {page.howToRequest.length > 0 && (
                <section className="docs-section">
                  <div className="docs-section-head">
                    <h2 className="docs-h2">Как просить этот ивент</h2>
                  </div>
                  <div className="docs-prompts-grid">
                    {page.howToRequest.map((item, index) => (
                      <PromptCard
                        key={item.label}
                        item={item}
                        copyKey={`${page.id}-prompt-${index}`}
                        copiedKey={copiedKey}
                        onCopy={copy}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* Guide Prose Sections */}
              {page.guideSections?.map((section) => (
                <section key={section.heading} className="docs-section">
                  <h2 className="docs-h2">{section.heading}</h2>
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph} className="docs-p">
                      {paragraph}
                    </p>
                  ))}
                  {section.table && (
                    <div className="docs-table-wrap">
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
                  {section.codeBlocks?.map((block, index) => (
                    <CodeCard
                      key={block.title}
                      block={block}
                      copyKey={`${page.id}-${section.heading}-${index}`}
                      copiedKey={copiedKey}
                      onCopy={copy}
                    />
                  ))}
                  {section.bullets && (
                    <ul className="docs-list">
                      {section.bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}

              {/* Component Platform Reference (Web / Android) */}
              {page.kind === "component" && activePlatformDoc && (
                <PlatformReference
                  page={page}
                  platform={platform}
                  doc={activePlatformDoc}
                  copiedKey={copiedKey}
                  onCopy={copy}
                />
              )}

              {/* Quick Catalog on Overview Page */}
              {page.id === "overview" && (
                <section className="docs-section">
                  <h2 className="docs-h2">Все компоненты и ивенты</h2>
                  <div className="docs-catalog-grid">
                    {componentDocPages.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className="docs-catalog-card"
                        onClick={() => onSelectDoc(item.id)}
                      >
                        <span className="docs-catalog-title">{item.shortTitle}</span>
                        <span className="docs-catalog-meta">
                          {item.platforms.length === 2
                            ? "Web · Android"
                            : item.platforms[0] === "web"
                              ? "Web"
                              : "Android"}
                        </span>
                        <span className="docs-catalog-desc">{item.subtitle}</span>
                      </button>
                    ))}
                  </div>
                </section>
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
