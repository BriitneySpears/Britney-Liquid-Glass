export type SymbolCategoryId =
  | "all"
  | "actions"
  | "navigation"
  | "communication"
  | "media"
  | "system"
  | "editing";

export interface SymbolCategory {
  readonly id: SymbolCategoryId;
  readonly title: string;
}

export type SymbolNode =
  | {
      readonly t: "path";
      readonly d: string;
      readonly fill?: boolean;
      readonly stroke?: boolean;
      readonly sw?: number;
      readonly opacity?: number;
    }
  | {
      readonly t: "circle";
      readonly cx: number;
      readonly cy: number;
      readonly r: number;
      readonly fill?: boolean;
      readonly stroke?: boolean;
      readonly opacity?: number;
    }
  | {
      readonly t: "rect";
      readonly x: number;
      readonly y: number;
      readonly width: number;
      readonly height: number;
      readonly rx?: number;
      readonly fill?: boolean;
      readonly stroke?: boolean;
      readonly opacity?: number;
    }
  | {
      readonly t: "line";
      readonly x1: number;
      readonly y1: number;
      readonly x2: number;
      readonly y2: number;
      readonly opacity?: number;
    };

export interface AppleSymbolDef {
  readonly id: string;
  readonly sfName: string;
  readonly label: string;
  readonly category: Exclude<SymbolCategoryId, "all">;
  readonly keywords: readonly string[];
  readonly nodes: readonly SymbolNode[];
  readonly fillNodes?: readonly SymbolNode[];
}

export const symbolCategories: readonly SymbolCategory[] = [
  { id: "all", title: "Все" },
  { id: "actions", title: "Действия" },
  { id: "navigation", title: "Навигация" },
  { id: "communication", title: "Связь" },
  { id: "media", title: "Медиа" },
  { id: "system", title: "Система" },
  { id: "editing", title: "Текст" },
];

export const appleSymbols: readonly AppleSymbolDef[] = [
  // ======================== ACTIONS ========================
  {
    id: "plus",
    sfName: "plus",
    label: "Добавить",
    category: "actions",
    keywords: ["add", "new", "create", "плюс", "создать", "новый"],
    nodes: [
      { t: "line", x1: 12, y1: 5, x2: 12, y2: 19 },
      { t: "line", x1: 5, y1: 12, x2: 19, y2: 12 },
    ],
  },
  {
    id: "minus",
    sfName: "minus",
    label: "Уменьшить",
    category: "actions",
    keywords: ["remove", "subtract", "минус", "убрать"],
    nodes: [{ t: "line", x1: 5, y1: 12, x2: 19, y2: 12 }],
  },
  {
    id: "xmark",
    sfName: "xmark",
    label: "Закрыть",
    category: "actions",
    keywords: ["close", "cancel", "dismiss", "крестик", "отмена"],
    nodes: [
      { t: "line", x1: 6, y1: 6, x2: 18, y2: 18 },
      { t: "line", x1: 18, y1: 6, x2: 6, y2: 18 },
    ],
  },
  {
    id: "checkmark",
    sfName: "checkmark",
    label: "Готово",
    category: "actions",
    keywords: ["done", "ok", "check", "галочка", "выбрать", "подтвердить"],
    nodes: [{ t: "path", d: "M4.5 12.5 9.5 17.5 19.5 6.5" }],
  },
  {
    id: "checkmark-circle",
    sfName: "checkmark.circle",
    label: "Подтверждено",
    category: "actions",
    keywords: ["done", "success", "verified", "галочка", "круг", "успех"],
    nodes: [
      { t: "circle", cx: 12, cy: 12, r: 9 },
      { t: "path", d: "M8.3 12.3 10.9 14.9 15.9 9.5" },
    ],
  },
  {
    id: "plus-circle",
    sfName: "plus.circle",
    label: "Добавить в круге",
    category: "actions",
    keywords: ["add", "circle", "плюс", "круг"],
    nodes: [
      { t: "circle", cx: 12, cy: 12, r: 9 },
      { t: "line", x1: 12, y1: 8, x2: 12, y2: 16 },
      { t: "line", x1: 8, y1: 12, x2: 16, y2: 12 },
    ],
  },
  {
    id: "xmark-circle",
    sfName: "xmark.circle",
    label: "Очистить",
    category: "actions",
    keywords: ["clear", "close", "delete", "крестик", "круг", "сбросить"],
    nodes: [
      { t: "circle", cx: 12, cy: 12, r: 9 },
      { t: "line", x1: 9.2, y1: 9.2, x2: 14.8, y2: 14.8 },
      { t: "line", x1: 14.8, y1: 9.2, x2: 9.2, y2: 14.8 },
    ],
  },
  {
    id: "ellipsis",
    sfName: "ellipsis",
    label: "Ещё",
    category: "actions",
    keywords: ["more", "dots", "menu", "три точки", "меню", "опции"],
    nodes: [
      { t: "circle", cx: 5.5, cy: 12, r: 1.5, fill: true, stroke: false },
      { t: "circle", cx: 12, cy: 12, r: 1.5, fill: true, stroke: false },
      { t: "circle", cx: 18.5, cy: 12, r: 1.5, fill: true, stroke: false },
    ],
  },
  {
    id: "ellipsis-circle",
    sfName: "ellipsis.circle",
    label: "Опции",
    category: "actions",
    keywords: ["more", "menu", "actions", "круг", "действия", "ещё"],
    nodes: [
      { t: "circle", cx: 12, cy: 12, r: 9 },
      { t: "circle", cx: 8, cy: 12, r: 1.15, fill: true, stroke: false },
      { t: "circle", cx: 12, cy: 12, r: 1.15, fill: true, stroke: false },
      { t: "circle", cx: 16, cy: 12, r: 1.15, fill: true, stroke: false },
    ],
  },
  {
    id: "share",
    sfName: "square.and.arrow.up",
    label: "Поделиться",
    category: "actions",
    keywords: ["share", "export", "send", "экспорт", "отправить", "шаринг"],
    nodes: [
      { t: "path", d: "M12 15V3.5" },
      { t: "path", d: "M8.2 7.2 12 3.4l3.8 3.8" },
      { t: "path", d: "M7.5 10.5H6a2 2 0 0 0-2 2v6.2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6.2a2 2 0 0 0-2-2h-1.5" },
    ],
  },
  {
    id: "download",
    sfName: "square.and.arrow.down",
    label: "Сохранить",
    category: "actions",
    keywords: ["save", "download", "import", "скачать", "загрузить", "импорт"],
    nodes: [
      { t: "path", d: "M12 3.5V15" },
      { t: "path", d: "M8.2 11.2 12 15l3.8-3.8" },
      { t: "path", d: "M7.5 10.5H6a2 2 0 0 0-2 2v6.2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6.2a2 2 0 0 0-2-2h-1.5" },
    ],
  },
  {
    id: "pencil",
    sfName: "pencil",
    label: "Изменить",
    category: "actions",
    keywords: ["edit", "write", "карандаш", "редактировать", "править"],
    nodes: [
      { t: "path", d: "M4.5 19.5h3.2L18.4 8.8a2.2 2.2 0 0 0-3.1-3.1L4.5 16.4v3.1Z" },
      { t: "line", x1: 13.8, y1: 7.2, x2: 16.9, y2: 10.3 },
    ],
  },
  {
    id: "compose",
    sfName: "square.and.pencil",
    label: "Новая запись",
    category: "actions",
    keywords: ["edit", "new note", "compose", "написать", "заметка", "редактировать"],
    nodes: [
      { t: "path", d: "M11.5 4.5H6.2a2.2 2.2 0 0 0-2.2 2.2v11.1a2.2 2.2 0 0 0 2.2 2.2h11.1a2.2 2.2 0 0 0 2.2-2.2V12.5" },
      { t: "path", d: "M17.2 3.8a2.1 2.1 0 0 1 3 3L11.5 15.5l-4 1 1-4 8.7-8.7Z" },
    ],
  },
  {
    id: "trash",
    sfName: "trash",
    label: "Удалить",
    category: "actions",
    keywords: ["delete", "bin", "корзина", "удалить", "мусор"],
    nodes: [
      { t: "line", x1: 4.5, y1: 6.5, x2: 19.5, y2: 6.5 },
      { t: "path", d: "M9 6.5V4.8A1.3 1.3 0 0 1 10.3 3.5h3.4A1.3 1.3 0 0 1 15 4.8v1.7" },
      { t: "path", d: "M6.5 6.5 7.4 19a2 2 0 0 0 2 1.8h5.2a2 2 0 0 0 2-1.8l.9-12.5" },
      { t: "line", x1: 10.2, y1: 10.5, x2: 10.5, y2: 16.8 },
      { t: "line", x1: 13.8, y1: 10.5, x2: 13.5, y2: 16.8 },
    ],
    fillNodes: [
      { t: "path", d: "M9 6.5V4.8A1.3 1.3 0 0 1 10.3 3.5h3.4A1.3 1.3 0 0 1 15 4.8v1.7" },
      { t: "line", x1: 4.5, y1: 6.5, x2: 19.5, y2: 6.5 },
      { t: "path", d: "M6.5 6.5 7.4 19a2 2 0 0 0 2 1.8h5.2a2 2 0 0 0 2-1.8l.9-12.5Z", fill: true, stroke: false },
    ],
  },
  {
    id: "copy",
    sfName: "doc.on.doc",
    label: "Копировать",
    category: "actions",
    keywords: ["copy", "duplicate", "дублировать", "копия", "буфер"],
    nodes: [
      { t: "rect", x: 8.5, y: 8.5, width: 11, height: 12, rx: 2.2 },
      { t: "path", d: "M15.5 8.5V5.7a2.2 2.2 0 0 0-2.2-2.2H6.7a2.2 2.2 0 0 0-2.2 2.2v7.6a2.2 2.2 0 0 0 2.2 2.2h1.8" },
    ],
  },
  {
    id: "link",
    sfName: "link",
    label: "Ссылка",
    category: "actions",
    keywords: ["url", "chain", "связь", "скопировать ссылку"],
    nodes: [
      { t: "path", d: "M10.2 13.8a4.2 4.2 0 0 0 5.9 0l2.8-2.8a4.2 4.2 0 0 0-5.9-5.9l-1.5 1.5" },
      { t: "path", d: "M13.8 10.2a4.2 4.2 0 0 0-5.9 0l-2.8 2.8a4.2 4.2 0 0 0 5.9 5.9l1.5-1.5" },
    ],
  },
  {
    id: "paperclip",
    sfName: "paperclip",
    label: "Вложение",
    category: "actions",
    keywords: ["attach", "file", "скрепка", "прикрепить", "файл"],
    nodes: [
      {
        t: "path",
        d: "M18.6 11.4 11.3 18.7a4.6 4.6 0 0 1-6.5-6.5l8.1-8.1a3 3 0 0 1 4.2 4.2l-8 8a1.4 1.4 0 0 1-2-2l7.1-7.1",
      },
    ],
  },
  {
    id: "bookmark",
    sfName: "bookmark",
    label: "Закладка",
    category: "actions",
    keywords: ["save", "favorite", "сохранить", "избранное"],
    nodes: [{ t: "path", d: "M6.5 4.8A1.8 1.8 0 0 1 8.3 3h7.4a1.8 1.8 0 0 1 1.8 1.8V20.5L12 16.4l-5.5 4.1V4.8Z" }],
    fillNodes: [{ t: "path", d: "M6.5 4.8A1.8 1.8 0 0 1 8.3 3h7.4a1.8 1.8 0 0 1 1.8 1.8V20.5L12 16.4l-5.5 4.1V4.8Z", fill: true }],
  },
  {
    id: "flag",
    sfName: "flag",
    label: "Флажок",
    category: "actions",
    keywords: ["report", "mark", "отметить", "пожаловаться"],
    nodes: [
      { t: "line", x1: 5.5, y1: 3.5, x2: 5.5, y2: 20.5 },
      { t: "path", d: "M5.5 4.5h12.2l-2.6 4.5 2.6 4.5H5.5" },
    ],
    fillNodes: [
      { t: "line", x1: 5.5, y1: 3.5, x2: 5.5, y2: 20.5 },
      { t: "path", d: "M5.5 4.5h12.2l-2.6 4.5 2.6 4.5H5.5Z", fill: true },
    ],
  },
  {
    id: "tag",
    sfName: "tag",
    label: "Тег",
    category: "actions",
    keywords: ["label", "price", "метка", "ярлык", "цена"],
    nodes: [
      { t: "path", d: "M3.8 11.8V5.6a1.8 1.8 0 0 1 1.8-1.8h6.2l8.4 8.4a1.8 1.8 0 0 1 0 2.5l-5.5 5.5a1.8 1.8 0 0 1-2.5 0l-8.4-8.4Z" },
      { t: "circle", cx: 8.2, cy: 8.2, r: 1.25, fill: true, stroke: false },
    ],
  },
  {
    id: "archive",
    sfName: "archivebox",
    label: "Архив",
    category: "actions",
    keywords: ["box", "store", "коробка", "архивировать"],
    nodes: [
      { t: "rect", x: 3.5, y: 4.5, width: 17, height: 4, rx: 1.2 },
      { t: "path", d: "M5.2 8.5v9.2a2 2 0 0 0 2 2h9.6a2 2 0 0 0 2-2V8.5" },
      { t: "line", x1: 9.8, y1: 12.5, x2: 14.2, y2: 12.5 },
    ],
  },
  {
    id: "folder",
    sfName: "folder",
    label: "Папка",
    category: "actions",
    keywords: ["directory", "files", "файлы", "каталог"],
    nodes: [
      { t: "path", d: "M3.5 7.2a2 2 0 0 1 2-2h4.1l2.2 2.4h6.7a2 2 0 0 1 2 2v7.6a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2V7.2Z" },
    ],
    fillNodes: [
      { t: "path", d: "M3.5 7.2a2 2 0 0 1 2-2h4.1l2.2 2.4h6.7a2 2 0 0 1 2 2v7.6a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2V7.2Z", fill: true },
    ],
  },
  {
    id: "doc",
    sfName: "doc",
    label: "Документ",
    category: "actions",
    keywords: ["file", "page", "файл", "страница", "документ"],
    nodes: [
      { t: "path", d: "M6.5 3.5h7.2l4.3 4.3v10.9a2 2 0 0 1-2 2H6.5a2 2 0 0 1-2-2V5.5a2 2 0 0 1 2-2Z" },
      { t: "path", d: "M13.5 3.5V8h4.5" },
    ],
  },
  {
    id: "doc-text",
    sfName: "doc.text",
    label: "Текст. документ",
    category: "actions",
    keywords: ["file", "article", "notes", "статья", "текст", "файл"],
    nodes: [
      { t: "path", d: "M6.5 3.5h7.2l4.3 4.3v10.9a2 2 0 0 1-2 2H6.5a2 2 0 0 1-2-2V5.5a2 2 0 0 1 2-2Z" },
      { t: "path", d: "M13.5 3.5V8h4.5" },
      { t: "line", x1: 8, y1: 12, x2: 14.5, y2: 12 },
      { t: "line", x1: 8, y1: 15.8, x2: 13.5, y2: 15.8 },
    ],
  },
  {
    id: "refresh",
    sfName: "arrow.clockwise",
    label: "Обновить",
    category: "actions",
    keywords: ["reload", "sync", "retry", "обновить", "перезагрузить", "повтор"],
    nodes: [
      { t: "path", d: "M19.5 12a7.5 7.5 0 1 1-2.2-5.3L19.5 9" },
      { t: "path", d: "M19.5 4.2V9h-4.8" },
    ],
  },
  {
    id: "sliders",
    sfName: "slider.horizontal.3",
    label: "Параметры",
    category: "actions",
    keywords: ["filter", "tune", "adjust", "настройки", "фильтры", "ползунки"],
    nodes: [
      { t: "line", x1: 3.5, y1: 7, x2: 11.5, y2: 7 },
      { t: "line", x1: 15.5, y1: 7, x2: 20.5, y2: 7 },
      { t: "circle", cx: 13.5, cy: 7, r: 2 },
      { t: "line", x1: 3.5, y1: 12, x2: 6.5, y2: 12 },
      { t: "line", x1: 10.5, y1: 12, x2: 20.5, y2: 12 },
      { t: "circle", cx: 8.5, cy: 12, r: 2 },
      { t: "line", x1: 3.5, y1: 17, x2: 13.5, y2: 17 },
      { t: "line", x1: 17.5, y1: 17, x2: 20.5, y2: 17 },
      { t: "circle", cx: 15.5, cy: 17, r: 2 },
    ],
  },
  {
    id: "filter",
    sfName: "line.3.horizontal.decrease",
    label: "Фильтр",
    category: "actions",
    keywords: ["sort", "filter", "сортировка", "отбор"],
    nodes: [
      { t: "line", x1: 4, y1: 7, x2: 20, y2: 7 },
      { t: "line", x1: 7, y1: 12, x2: 17, y2: 12 },
      { t: "line", x1: 10, y1: 17, x2: 14, y2: 17 },
    ],
  },
  {
    id: "sparkles",
    sfName: "sparkles",
    label: "Эффекты",
    category: "actions",
    keywords: ["magic", "auto", "stars", "искры", "магия", "эффект"],
    nodes: [
      { t: "path", d: "M12 3.2 14 9l5.8 2-5.8 2-2 5.8-2-5.8L4.2 11 10 9l2-5.8Z" },
      { t: "path", d: "M18.5 3.5v3M17 5h3" },
      { t: "path", d: "M5.5 17v2.4M4.3 18.2h2.4" },
    ],
    fillNodes: [
      { t: "path", d: "M12 3.2 14 9l5.8 2-5.8 2-2 5.8-2-5.8L4.2 11 10 9l2-5.8Z", fill: true },
      { t: "path", d: "M18.5 3.5v3M17 5h3" },
      { t: "path", d: "M5.5 17v2.4M4.3 18.2h2.4" },
    ],
  },
  {
    id: "pin",
    sfName: "pin",
    label: "Закрепить",
    category: "actions",
    keywords: ["attach", "sticky", "булавка", "прикрепить"],
    nodes: [
      { t: "path", d: "M9 4.5h6l-1 5 3.5 3.5v1.5h-11V13L10 9.5l-1-5Z" },
      { t: "line", x1: 12, y1: 14.5, x2: 12, y2: 20.5 },
    ],
    fillNodes: [
      { t: "path", d: "M9 4.5h6l-1 5 3.5 3.5v1.5h-11V13L10 9.5l-1-5Z", fill: true },
      { t: "line", x1: 12, y1: 14.5, x2: 12, y2: 20.5 },
    ],
  },

  // ======================== NAVIGATION ========================
  {
    id: "chevron-left",
    sfName: "chevron.left",
    label: "Назад",
    category: "navigation",
    keywords: ["back", "previous", "arrow", "влево", "стрелка"],
    nodes: [{ t: "path", d: "M15 5.5 8.5 12l6.5 6.5" }],
  },
  {
    id: "chevron-right",
    sfName: "chevron.right",
    label: "Далее",
    category: "navigation",
    keywords: ["next", "forward", "arrow", "вправо", "стрелка"],
    nodes: [{ t: "path", d: "M9 5.5 15.5 12 9 18.5" }],
  },
  {
    id: "chevron-up",
    sfName: "chevron.up",
    label: "Вверх",
    category: "navigation",
    keywords: ["collapse", "top", "свернуть", "стрелка"],
    nodes: [{ t: "path", d: "M5.5 15 12 8.5l6.5 6.5" }],
  },
  {
    id: "chevron-down",
    sfName: "chevron.down",
    label: "Вниз",
    category: "navigation",
    keywords: ["expand", "dropdown", "раскрыть", "стрелка"],
    nodes: [{ t: "path", d: "M5.5 9 12 15.5 18.5 9" }],
  },
  {
    id: "chevron-up-down",
    sfName: "chevron.up.chevron.down",
    label: "Выбрать",
    category: "navigation",
    keywords: ["picker", "select", "dropdown", "список", "выбор"],
    nodes: [
      { t: "path", d: "M8 9.2 12 5.2l4 4" },
      { t: "path", d: "M8 14.8l4 4 4-4" },
    ],
  },
  {
    id: "arrow-left",
    sfName: "arrow.left",
    label: "Стрелка влево",
    category: "navigation",
    keywords: ["back", "return", "назад", "вернуться"],
    nodes: [
      { t: "line", x1: 19.5, y1: 12, x2: 4.8, y2: 12 },
      { t: "path", d: "M10.5 6.2 4.7 12l5.8 5.8" },
    ],
  },
  {
    id: "arrow-right",
    sfName: "arrow.right",
    label: "Стрелка вправо",
    category: "navigation",
    keywords: ["next", "go", "вперёд", "перейти"],
    nodes: [
      { t: "line", x1: 4.5, y1: 12, x2: 19.2, y2: 12 },
      { t: "path", d: "M13.5 6.2 19.3 12l-5.8 5.8" },
    ],
  },
  {
    id: "arrow-up",
    sfName: "arrow.up",
    label: "Стрелка вверх",
    category: "navigation",
    keywords: ["send", "upload", "отправить", "вверх"],
    nodes: [
      { t: "line", x1: 12, y1: 19.5, x2: 12, y2: 4.8 },
      { t: "path", d: "M6.2 10.5 12 4.7l5.8 5.8" },
    ],
  },
  {
    id: "arrow-down",
    sfName: "arrow.down",
    label: "Стрелка вниз",
    category: "navigation",
    keywords: ["download", "scroll", "вниз", "скачать"],
    nodes: [
      { t: "line", x1: 12, y1: 4.5, x2: 12, y2: 19.2 },
      { t: "path", d: "M6.2 13.5 12 19.3l5.8-5.8" },
    ],
  },
  {
    id: "arrow-up-right",
    sfName: "arrow.up.right",
    label: "Открыть ссылку",
    category: "navigation",
    keywords: ["external", "open", "внешняя", "перейти"],
    nodes: [
      { t: "line", x1: 6.5, y1: 17.5, x2: 17.5, y2: 6.5 },
      { t: "path", d: "M9.5 6.5h8v8" },
    ],
  },
  {
    id: "magnifyingglass",
    sfName: "magnifyingglass",
    label: "Поиск",
    category: "navigation",
    keywords: ["search", "find", "лупа", "найти"],
    nodes: [
      { t: "circle", cx: 10.8, cy: 10.8, r: 6.6 },
      { t: "line", x1: 15.8, y1: 15.8, x2: 20.2, y2: 20.2 },
    ],
  },
  {
    id: "house",
    sfName: "house",
    label: "Главная",
    category: "navigation",
    keywords: ["home", "main", "дом", "домой"],
    nodes: [
      { t: "path", d: "M3.5 10.8 12 3.8l8.5 7" },
      { t: "path", d: "M5.8 9.2v9.3a1.5 1.5 0 0 0 1.5 1.5h9.4a1.5 1.5 0 0 0 1.5-1.5V9.2" },
      { t: "path", d: "M9.8 20v-5.2a1.2 1.2 0 0 1 1.2-1.2h2a1.2 1.2 0 0 1 1.2 1.2V20" },
    ],
    fillNodes: [
      { t: "path", d: "M12 3.5 3.5 10.5h2v8.2A1.3 1.3 0 0 0 6.8 20h3.1v-5.2h4.2V20h3.1a1.3 1.3 0 0 0 1.3-1.3v-8.2h2L12 3.5Z", fill: true },
    ],
  },
  {
    id: "sidebar-left",
    sfName: "sidebar.left",
    label: "Боковое меню",
    category: "navigation",
    keywords: ["drawer", "panel", "панель", "сайбар", "навигация"],
    nodes: [
      { t: "rect", x: 3, y: 4.5, width: 18, height: 15, rx: 3 },
      { t: "line", x1: 9.2, y1: 4.5, x2: 9.2, y2: 19.5 },
      { t: "line", x1: 5.5, y1: 8.6, x2: 7, y2: 8.6 },
      { t: "line", x1: 5.5, y1: 12, x2: 7, y2: 12 },
    ],
  },
  {
    id: "menu-lines",
    sfName: "line.3.horizontal",
    label: "Меню",
    category: "navigation",
    keywords: ["hamburger", "list", "бургер", "список"],
    nodes: [
      { t: "line", x1: 4, y1: 7, x2: 20, y2: 7 },
      { t: "line", x1: 4, y1: 12, x2: 20, y2: 12 },
      { t: "line", x1: 4, y1: 17, x2: 20, y2: 17 },
    ],
  },
  {
    id: "grid",
    sfName: "square.grid.2x2",
    label: "Сетка",
    category: "navigation",
    keywords: ["tiles", "gallery", "плитка", "галерея"],
    nodes: [
      { t: "rect", x: 3.5, y: 3.5, width: 7, height: 7, rx: 2 },
      { t: "rect", x: 13.5, y: 3.5, width: 7, height: 7, rx: 2 },
      { t: "rect", x: 3.5, y: 13.5, width: 7, height: 7, rx: 2 },
      { t: "rect", x: 13.5, y: 13.5, width: 7, height: 7, rx: 2 },
    ],
    fillNodes: [
      { t: "rect", x: 3.5, y: 3.5, width: 7, height: 7, rx: 2, fill: true },
      { t: "rect", x: 13.5, y: 3.5, width: 7, height: 7, rx: 2, fill: true },
      { t: "rect", x: 3.5, y: 13.5, width: 7, height: 7, rx: 2, fill: true },
      { t: "rect", x: 13.5, y: 13.5, width: 7, height: 7, rx: 2, fill: true },
    ],
  },
  {
    id: "list-bullet",
    sfName: "list.bullet",
    label: "Список",
    category: "navigation",
    keywords: ["items", "rows", "пункты", "меню"],
    nodes: [
      { t: "circle", cx: 5, cy: 7, r: 1.1, fill: true, stroke: false },
      { t: "line", x1: 9, y1: 7, x2: 20, y2: 7 },
      { t: "circle", cx: 5, cy: 12, r: 1.1, fill: true, stroke: false },
      { t: "line", x1: 9, y1: 12, x2: 20, y2: 12 },
      { t: "circle", cx: 5, cy: 17, r: 1.1, fill: true, stroke: false },
      { t: "line", x1: 9, y1: 17, x2: 20, y2: 17 },
    ],
  },
  {
    id: "expand",
    sfName: "arrow.up.left.and.arrow.down.right",
    label: "Развернуть",
    category: "navigation",
    keywords: ["fullscreen", "zoom", "полный экран", "увеличить"],
    nodes: [
      { t: "path", d: "M14.5 4.5h5v5" },
      { t: "line", x1: 19.2, y1: 4.8, x2: 13.8, y2: 10.2 },
      { t: "path", d: "M9.5 19.5h-5v-5" },
      { t: "line", x1: 4.8, y1: 19.2, x2: 10.2, y2: 13.8 },
    ],
  },
  {
    id: "globe",
    sfName: "globe",
    label: "Интернет",
    category: "navigation",
    keywords: ["web", "language", "world", "мир", "язык", "сайт"],
    nodes: [
      { t: "circle", cx: 12, cy: 12, r: 9 },
      { t: "line", x1: 3, y1: 12, x2: 21, y2: 12 },
      { t: "path", d: "M12 3a13.5 13.5 0 0 1 0 18" },
      { t: "path", d: "M12 3a13.5 13.5 0 0 0 0 18" },
    ],
  },
  {
    id: "location",
    sfName: "location",
    label: "Геопозиция",
    category: "navigation",
    keywords: ["gps", "map", "navigation", "стрелка", "навигация", "карта"],
    nodes: [{ t: "path", d: "M3.6 11.4 20.2 3.8l-7.6 16.6-2-7-7-2Z" }],
    fillNodes: [{ t: "path", d: "M3.6 11.4 20.2 3.8l-7.6 16.6-2-7-7-2Z", fill: true }],
  },
  {
    id: "compass",
    sfName: "safari",
    label: "Компас",
    category: "navigation",
    keywords: ["browser", "explore", "обзор", "сафари"],
    nodes: [
      { t: "circle", cx: 12, cy: 12, r: 9 },
      { t: "path", d: "M15.8 8.2 13.8 13.8 8.2 15.8 10.2 10.2 15.8 8.2Z" },
    ],
  },
  {
    id: "mappin",
    sfName: "mappin.and.ellipse",
    label: "Точка на карте",
    category: "navigation",
    keywords: ["place", "pin", "место", "адрес", "метка"],
    nodes: [
      { t: "path", d: "M12 20.5s6.5-5.6 6.5-10.6a6.5 6.5 0 1 0-13 0c0 5 6.5 10.6 6.5 10.6Z" },
      { t: "circle", cx: 12, cy: 9.8, r: 2.3 },
    ],
  },

  // ======================== COMMUNICATION ========================
  {
    id: "bell",
    sfName: "bell",
    label: "Уведомления",
    category: "communication",
    keywords: ["alert", "notification", "колокольчик", "оповещение"],
    nodes: [
      { t: "path", d: "M6.2 15.8v-5.2a5.8 5.8 0 0 1 11.6 0v5.2l1.7 2.2H4.5l1.7-2.2Z" },
      { t: "path", d: "M9.8 18a2.3 2.3 0 0 0 4.4 0" },
    ],
    fillNodes: [
      { t: "path", d: "M6.2 15.8v-5.2a5.8 5.8 0 0 1 11.6 0v5.2l1.7 2.2H4.5l1.7-2.2Z", fill: true },
      { t: "path", d: "M9.8 18a2.3 2.3 0 0 0 4.4 0" },
    ],
  },
  {
    id: "bell-slash",
    sfName: "bell.slash",
    label: "Без звука",
    category: "communication",
    keywords: ["mute", "silent", "отключить", "уведомления"],
    nodes: [
      { t: "path", d: "M17.8 13.8v-3.2a5.8 5.8 0 0 0-8.6-5" },
      { t: "path", d: "M6.2 10.6v5.2L4.5 18h11.2" },
      { t: "path", d: "M9.8 18a2.3 2.3 0 0 0 4.4 0" },
      { t: "line", x1: 3.5, y1: 3.5, x2: 20.5, y2: 20.5 },
    ],
  },
  {
    id: "envelope",
    sfName: "envelope",
    label: "Почта",
    category: "communication",
    keywords: ["mail", "email", "письмо", "сообщение"],
    nodes: [
      { t: "rect", x: 3, y: 5.5, width: 18, height: 13, rx: 2.6 },
      { t: "path", d: "M4 7.2 12 12.8 20 7.2" },
    ],
  },
  {
    id: "bubble",
    sfName: "bubble.left",
    label: "Сообщение",
    category: "communication",
    keywords: ["chat", "comment", "чат", "комментарий"],
    nodes: [
      { t: "path", d: "M4.5 6.8a2.3 2.3 0 0 1 2.3-2.3h10.4a2.3 2.3 0 0 1 2.3 2.3v7.4a2.3 2.3 0 0 1-2.3 2.3H10.5l-4.5 3.6v-3.6h-.2a1.3 1.3 0 0 1-1.3-1.3V6.8Z" },
    ],
    fillNodes: [
      { t: "path", d: "M4.5 6.8a2.3 2.3 0 0 1 2.3-2.3h10.4a2.3 2.3 0 0 1 2.3 2.3v7.4a2.3 2.3 0 0 1-2.3 2.3H10.5l-4.5 3.6v-3.6h-.2a1.3 1.3 0 0 1-1.3-1.3V6.8Z", fill: true },
    ],
  },
  {
    id: "paperplane",
    sfName: "paperplane",
    label: "Отправить",
    category: "communication",
    keywords: ["send", "telegram", "самолёт", "отправка"],
    nodes: [
      { t: "path", d: "M20.5 3.5 3.5 10.6l6.8 2.8 2.8 6.8 7.4-16.7Z" },
      { t: "line", x1: 20.2, y1: 3.8, x2: 10.3, y2: 13.4 },
    ],
    fillNodes: [
      { t: "path", d: "M20.5 3.5 3.5 10.6l6.8 2.8 2.8 6.8 7.4-16.7Z", fill: true },
    ],
  },
  {
    id: "phone",
    sfName: "phone",
    label: "Звонок",
    category: "communication",
    keywords: ["call", "telephone", "телефон", "вызов"],
    nodes: [
      {
        t: "path",
        d: "M6.5 4.2h3.2l1.6 4.2-2.2 1.8a11.8 11.8 0 0 0 4.7 4.7l1.8-2.2 4.2 1.6v3.2a2 2 0 0 1-2.2 2A15.8 15.8 0 0 1 4.5 6.4 2 2 0 0 1 6.5 4.2Z",
      },
    ],
    fillNodes: [
      {
        t: "path",
        d: "M6.5 4.2h3.2l1.6 4.2-2.2 1.8a11.8 11.8 0 0 0 4.7 4.7l1.8-2.2 4.2 1.6v3.2a2 2 0 0 1-2.2 2A15.8 15.8 0 0 1 4.5 6.4 2 2 0 0 1 6.5 4.2Z",
        fill: true,
      },
    ],
  },
  {
    id: "video",
    sfName: "video",
    label: "Видеозвонок",
    category: "communication",
    keywords: ["facetime", "camera", "видео", "камера"],
    nodes: [
      { t: "rect", x: 3, y: 6.5, width: 12.2, height: 11, rx: 2.5 },
      { t: "path", d: "M15.2 10.3 20.8 7v10l-5.6-3.3" },
    ],
    fillNodes: [
      { t: "rect", x: 3, y: 6.5, width: 12.2, height: 11, rx: 2.5, fill: true },
      { t: "path", d: "M15.2 10.3 20.8 7v10l-5.6-3.3Z", fill: true },
    ],
  },
  {
    id: "mic",
    sfName: "mic",
    label: "Микрофон",
    category: "communication",
    keywords: ["voice", "audio", "record", "голос", "запись"],
    nodes: [
      { t: "rect", x: 9, y: 3.5, width: 6, height: 10.5, rx: 3 },
      { t: "path", d: "M5.8 11.2a6.2 6.2 0 0 0 12.4 0" },
      { t: "line", x1: 12, y1: 17.4, x2: 12, y2: 20.6 },
      { t: "line", x1: 9.2, y1: 20.6, x2: 14.8, y2: 20.6 },
    ],
    fillNodes: [
      { t: "rect", x: 9, y: 3.5, width: 6, height: 10.5, rx: 3, fill: true },
      { t: "path", d: "M5.8 11.2a6.2 6.2 0 0 0 12.4 0" },
      { t: "line", x1: 12, y1: 17.4, x2: 12, y2: 20.6 },
      { t: "line", x1: 9.2, y1: 20.6, x2: 14.8, y2: 20.6 },
    ],
  },
  {
    id: "mic-slash",
    sfName: "mic.slash",
    label: "Микрофон выкл.",
    category: "communication",
    keywords: ["mute", "voice off", "без микрофона"],
    nodes: [
      { t: "path", d: "M15 9.8V6.5a3 3 0 0 0-5.4-1.8" },
      { t: "path", d: "M9 9.8v1.2a3 3 0 0 0 4.4 2.6" },
      { t: "path", d: "M5.8 11.2a6.2 6.2 0 0 0 9.6 5.1" },
      { t: "path", d: "M18.2 11.2c0 .9-.2 1.7-.5 2.5" },
      { t: "line", x1: 12, y1: 17.4, x2: 12, y2: 20.6 },
      { t: "line", x1: 3.5, y1: 3.5, x2: 20.5, y2: 20.5 },
    ],
  },
  {
    id: "person",
    sfName: "person",
    label: "Профиль",
    category: "communication",
    keywords: ["user", "account", "аккаунт", "пользователь", "человек"],
    nodes: [
      { t: "circle", cx: 12, cy: 7.8, r: 3.8 },
      { t: "path", d: "M4.8 19.8c0-3.4 3.2-5.8 7.2-5.8s7.2 2.4 7.2 5.8" },
    ],
    fillNodes: [
      { t: "circle", cx: 12, cy: 7.8, r: 3.9, fill: true },
      { t: "path", d: "M4.8 19.8c0-3.4 3.2-5.8 7.2-5.8s7.2 2.4 7.2 5.8Z", fill: true },
    ],
  },
  {
    id: "person-circle",
    sfName: "person.circle",
    label: "Аккаунт",
    category: "communication",
    keywords: ["avatar", "profile", "аватар", "профиль"],
    nodes: [
      { t: "circle", cx: 12, cy: 12, r: 9 },
      { t: "circle", cx: 12, cy: 9.6, r: 2.9 },
      { t: "path", d: "M6.8 18.2a5.8 5.8 0 0 1 10.4 0" },
    ],
  },
  {
    id: "person-2",
    sfName: "person.2",
    label: "Люди",
    category: "communication",
    keywords: ["users", "group", "friends", "группа", "друзья", "команда"],
    nodes: [
      { t: "circle", cx: 9.2, cy: 8.2, r: 3.2 },
      { t: "path", d: "M3.5 19c0-2.9 2.5-5 5.7-5s5.7 2.1 5.7 5" },
      { t: "circle", cx: 16.4, cy: 9, r: 2.5 },
      { t: "path", d: "M16.4 14.3c2.4 0 4.2 1.6 4.2 4" },
    ],
  },
  {
    id: "person-plus",
    sfName: "person.badge.plus",
    label: "Добавить контакт",
    category: "communication",
    keywords: ["invite", "add user", "пригласить", "друг"],
    nodes: [
      { t: "circle", cx: 9.5, cy: 7.8, r: 3.6 },
      { t: "path", d: "M3.5 19.6c0-3.2 2.7-5.4 6-5.4s6 2.2 6 5.4" },
      { t: "line", x1: 18.5, y1: 8.5, x2: 18.5, y2: 14.5 },
      { t: "line", x1: 15.5, y1: 11.5, x2: 21.5, y2: 11.5 },
    ],
  },

  // ======================== MEDIA ========================
  {
    id: "play",
    sfName: "play.fill",
    label: "Воспроизвести",
    category: "media",
    keywords: ["start", "video", "music", "старт", "играть", "плей"],
    nodes: [{ t: "path", d: "M7.2 4.8 19.2 12l-12 7.2V4.8Z" }],
    fillNodes: [{ t: "path", d: "M7.2 4.8 19.2 12l-12 7.2V4.8Z", fill: true }],
  },
  {
    id: "pause",
    sfName: "pause.fill",
    label: "Пауза",
    category: "media",
    keywords: ["stop", "hold", "остановить"],
    nodes: [
      { t: "rect", x: 6.2, y: 4.8, width: 4.2, height: 14.4, rx: 1.4 },
      { t: "rect", x: 13.6, y: 4.8, width: 4.2, height: 14.4, rx: 1.4 },
    ],
    fillNodes: [
      { t: "rect", x: 6.2, y: 4.8, width: 4.2, height: 14.4, rx: 1.4, fill: true },
      { t: "rect", x: 13.6, y: 4.8, width: 4.2, height: 14.4, rx: 1.4, fill: true },
    ],
  },
  {
    id: "stop",
    sfName: "stop.fill",
    label: "Стоп",
    category: "media",
    keywords: ["halt", "end", "остановить"],
    nodes: [{ t: "rect", x: 5.5, y: 5.5, width: 13, height: 13, rx: 2.6 }],
    fillNodes: [{ t: "rect", x: 5.5, y: 5.5, width: 13, height: 13, rx: 2.6, fill: true }],
  },
  {
    id: "backward",
    sfName: "backward.fill",
    label: "Предыдущий",
    category: "media",
    keywords: ["prev", "rewind", "назад", "перемотка"],
    nodes: [
      { t: "path", d: "M12.2 6.8 4.4 12l7.8 5.2V6.8Z" },
      { t: "path", d: "M20 6.8 12.2 12 20 17.2V6.8Z" },
    ],
    fillNodes: [
      { t: "path", d: "M12.2 6.8 4.4 12l7.8 5.2V6.8Z", fill: true },
      { t: "path", d: "M20 6.8 12.2 12 20 17.2V6.8Z", fill: true },
    ],
  },
  {
    id: "forward",
    sfName: "forward.fill",
    label: "Следующий",
    category: "media",
    keywords: ["next", "skip", "вперёд", "перемотка"],
    nodes: [
      { t: "path", d: "M4 6.8 11.8 12 4 17.2V6.8Z" },
      { t: "path", d: "M11.8 6.8 19.6 12l-7.8 5.2V6.8Z" },
    ],
    fillNodes: [
      { t: "path", d: "M4 6.8 11.8 12 4 17.2V6.8Z", fill: true },
      { t: "path", d: "M11.8 6.8 19.6 12l-7.8 5.2V6.8Z", fill: true },
    ],
  },
  {
    id: "speaker",
    sfName: "speaker.wave.2",
    label: "Звук",
    category: "media",
    keywords: ["volume", "audio", "громкость", "динамик"],
    nodes: [
      { t: "path", d: "M4 9.2h3.4l4.6-4v13.6l-4.6-4H4a1 1 0 0 1-1-1v-3.6a1 1 0 0 1 1-1Z" },
      { t: "path", d: "M15.6 8.8a4.6 4.6 0 0 1 0 6.4" },
      { t: "path", d: "M18.4 6a8.6 8.6 0 0 1 0 12" },
    ],
    fillNodes: [
      { t: "path", d: "M4 9.2h3.4l4.6-4v13.6l-4.6-4H4a1 1 0 0 1-1-1v-3.6a1 1 0 0 1 1-1Z", fill: true },
      { t: "path", d: "M15.6 8.8a4.6 4.6 0 0 1 0 6.4" },
      { t: "path", d: "M18.4 6a8.6 8.6 0 0 1 0 12" },
    ],
  },
  {
    id: "speaker-slash",
    sfName: "speaker.slash",
    label: "Звук выкл.",
    category: "media",
    keywords: ["mute", "silent", "тишина", "выключить звук"],
    nodes: [
      { t: "path", d: "M12 5.2 7.4 9.2H4a1 1 0 0 0-1 1v3.6a1 1 0 0 0 1 1h3.4l4.6 4v-3.6" },
      { t: "line", x1: 16, y1: 9.2, x2: 20.5, y2: 14.8 },
      { t: "line", x1: 20.5, y1: 9.2, x2: 16, y2: 14.8 },
    ],
  },
  {
    id: "music-note",
    sfName: "music.note",
    label: "Музыка",
    category: "media",
    keywords: ["song", "audio", "трек", "песня", "нота"],
    nodes: [
      { t: "path", d: "M11.5 16.5V5.2l7-1.7v11" },
      { t: "circle", cx: 8.8, cy: 17, r: 2.8 },
      { t: "circle", cx: 15.8, cy: 15, r: 2.8 },
    ],
    fillNodes: [
      { t: "path", d: "M11.5 16.5V5.2l7-1.7v11" },
      { t: "circle", cx: 8.8, cy: 17, r: 2.8, fill: true },
      { t: "circle", cx: 15.8, cy: 15, r: 2.8, fill: true },
    ],
  },
  {
    id: "headphones",
    sfName: "headphones",
    label: "Наушники",
    category: "media",
    keywords: ["airpods", "audio", "слушать"],
    nodes: [
      { t: "path", d: "M4.5 14v-2a7.5 7.5 0 0 1 15 0v2" },
      { t: "rect", x: 3.5, y: 13.5, width: 3.8, height: 6.2, rx: 1.8 },
      { t: "rect", x: 16.7, y: 13.5, width: 3.8, height: 6.2, rx: 1.8 },
    ],
  },
  {
    id: "airplay",
    sfName: "airplayvideo",
    label: "AirPlay",
    category: "media",
    keywords: ["cast", "screen", "трансляция", "экран"],
    nodes: [
      { t: "path", d: "M6.5 16.8H5a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8.3a2 2 0 0 1-2 2h-1.5" },
      { t: "path", d: "M12 13.5 17 20H7l5-6.5Z" },
    ],
  },
  {
    id: "camera",
    sfName: "camera",
    label: "Камера",
    category: "media",
    keywords: ["photo", "picture", "фото", "снимок"],
    nodes: [
      { t: "path", d: "M4 8.2a2 2 0 0 1 2-2h2.2l1.4-2h4.8l1.4 2H18a2 2 0 0 1 2 2v8.8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8.2Z" },
      { t: "circle", cx: 12, cy: 12.6, r: 3.4 },
    ],
  },
  {
    id: "photo",
    sfName: "photo",
    label: "Фото",
    category: "media",
    keywords: ["image", "gallery", "картинка", "галерея", "изображение"],
    nodes: [
      { t: "rect", x: 3, y: 4.5, width: 18, height: 15, rx: 3 },
      { t: "circle", cx: 8.6, cy: 9.4, r: 1.7 },
      { t: "path", d: "M3.8 16.8 8.8 12l3.8 3.6 3.1-3 4.5 4.2" },
    ],
  },
  {
    id: "shuffle",
    sfName: "shuffle",
    label: "Перемешать",
    category: "media",
    keywords: ["random", "mix", "случайно", "плеер"],
    nodes: [
      { t: "path", d: "M3.5 7.5h3.2c2 0 3.2 1.2 4.3 2.8l2 3.2c1.1 1.7 2.3 3 4.3 3h3.2" },
      { t: "path", d: "M17.5 13.8 20.5 16.5l-3 2.7" },
      { t: "path", d: "M3.5 16.5h3.2c1.2 0 2.2-.5 3-1.3" },
      { t: "path", d: "M14.2 8.8c.9-.9 1.9-1.3 3.1-1.3h3.2" },
      { t: "path", d: "M17.5 4.8 20.5 7.5l-3 2.7" },
    ],
  },
  {
    id: "repeat",
    sfName: "repeat",
    label: "Повтор",
    category: "media",
    keywords: ["loop", "cycle", "цикл", "плеер"],
    nodes: [
      { t: "path", d: "M17.2 4.2 20 7l-2.8 2.8" },
      { t: "path", d: "M4 11V9a2 2 0 0 1 2-2h14" },
      { t: "path", d: "M6.8 19.8 4 17l2.8-2.8" },
      { t: "path", d: "M20 13v2a2 2 0 0 1-2 2H4" },
    ],
  },
  {
    id: "waveform",
    sfName: "waveform",
    label: "Аудиоволна",
    category: "media",
    keywords: ["voice", "sound", "equalizer", "волна", "звук"],
    nodes: [
      { t: "line", x1: 4, y1: 10.5, x2: 4, y2: 13.5 },
      { t: "line", x1: 8, y1: 7.2, x2: 8, y2: 16.8 },
      { t: "line", x1: 12, y1: 4.2, x2: 12, y2: 19.8 },
      { t: "line", x1: 16, y1: 7.8, x2: 16, y2: 16.2 },
      { t: "line", x1: 20, y1: 10, x2: 20, y2: 14 },
    ],
  },
  {
    id: "crop",
    sfName: "crop",
    label: "Обрезать",
    category: "media",
    keywords: ["trim", "cut", "кадрировать", "обрезка"],
    nodes: [
      { t: "path", d: "M7.2 3.5v13.3h13.3" },
      { t: "path", d: "M3.5 7.2h13.3v13.3" },
    ],
  },

  // ======================== SYSTEM ========================
  {
    id: "gear",
    sfName: "gearshape",
    label: "Настройки",
    category: "system",
    keywords: ["settings", "preferences", "шестерёнка", "параметры"],
    nodes: [
      { t: "circle", cx: 12, cy: 12, r: 3.1 },
      {
        t: "path",
        d: "M19.4 13.4a7.7 7.7 0 0 0 0-2.8l2-1.5-2-3.4-2.4 1a7.4 7.4 0 0 0-2.4-1.4L14.2 3h-4.4l-.4 2.3A7.4 7.4 0 0 0 7 6.7l-2.4-1-2 3.4 2 1.5a7.7 7.7 0 0 0 0 2.8l-2 1.5 2 3.4 2.4-1a7.4 7.4 0 0 0 2.4 1.4l.4 2.3h4.4l.4-2.3a7.4 7.4 0 0 0 2.4-1.4l2.4 1 2-3.4-2-1.5Z",
      },
    ],
  },
  {
    id: "sun",
    sfName: "sun.max",
    label: "Светлая тема",
    category: "system",
    keywords: ["brightness", "light", "день", "яркость", "солнце"],
    nodes: [
      { t: "circle", cx: 12, cy: 12, r: 4 },
      { t: "line", x1: 12, y1: 2.8, x2: 12, y2: 5 },
      { t: "line", x1: 12, y1: 19, x2: 12, y2: 21.2 },
      { t: "line", x1: 2.8, y1: 12, x2: 5, y2: 12 },
      { t: "line", x1: 19, y1: 12, x2: 21.2, y2: 12 },
      { t: "line", x1: 5.5, y1: 5.5, x2: 7.1, y2: 7.1 },
      { t: "line", x1: 16.9, y1: 16.9, x2: 18.5, y2: 18.5 },
      { t: "line", x1: 18.5, y1: 5.5, x2: 16.9, y2: 7.1 },
      { t: "line", x1: 7.1, y1: 16.9, x2: 5.5, y2: 18.5 },
    ],
    fillNodes: [
      { t: "circle", cx: 12, cy: 12, r: 4.3, fill: true },
      { t: "line", x1: 12, y1: 2.8, x2: 12, y2: 5 },
      { t: "line", x1: 12, y1: 19, x2: 12, y2: 21.2 },
      { t: "line", x1: 2.8, y1: 12, x2: 5, y2: 12 },
      { t: "line", x1: 19, y1: 12, x2: 21.2, y2: 12 },
      { t: "line", x1: 5.5, y1: 5.5, x2: 7.1, y2: 7.1 },
      { t: "line", x1: 16.9, y1: 16.9, x2: 18.5, y2: 18.5 },
      { t: "line", x1: 18.5, y1: 5.5, x2: 16.9, y2: 7.1 },
      { t: "line", x1: 7.1, y1: 16.9, x2: 5.5, y2: 18.5 },
    ],
  },
  {
    id: "moon",
    sfName: "moon",
    label: "Тёмная тема",
    category: "system",
    keywords: ["night", "dark", "ночь", "луна", "не беспокоить"],
    nodes: [{ t: "path", d: "M19.8 14.6A8.1 8.1 0 1 1 9.4 4.2a6.4 6.4 0 0 0 10.4 10.4Z" }],
    fillNodes: [{ t: "path", d: "M19.8 14.6A8.1 8.1 0 1 1 9.4 4.2a6.4 6.4 0 0 0 10.4 10.4Z", fill: true }],
  },
  {
    id: "heart",
    sfName: "heart",
    label: "Избранное",
    category: "system",
    keywords: ["like", "love", "лайк", "сердце", "нравится"],
    nodes: [
      {
        t: "path",
        d: "M12 20s-8-4.9-8-10.7a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3C20 15.1 12 20 12 20Z",
      },
    ],
    fillNodes: [
      {
        t: "path",
        d: "M12 20s-8-4.9-8-10.7a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3C20 15.1 12 20 12 20Z",
        fill: true,
      },
    ],
  },
  {
    id: "star",
    sfName: "star",
    label: "Звезда",
    category: "system",
    keywords: ["favorite", "rating", "избранное", "рейтинг", "оценка"],
    nodes: [
      {
        t: "path",
        d: "M12 3.3 14.7 8.9l6.1.9-4.4 4.3 1 6.1L12 17.3l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3.3Z",
      },
    ],
    fillNodes: [
      {
        t: "path",
        d: "M12 3.3 14.7 8.9l6.1.9-4.4 4.3 1 6.1L12 17.3l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3.3Z",
        fill: true,
      },
    ],
  },
  {
    id: "lock",
    sfName: "lock",
    label: "Закрыто",
    category: "system",
    keywords: ["secure", "privacy", "замок", "пароль", "безопасность"],
    nodes: [
      { t: "rect", x: 5, y: 10.5, width: 14, height: 10, rx: 2.5 },
      { t: "path", d: "M8 10.5V7.8a4 4 0 0 1 8 0v2.7" },
    ],
    fillNodes: [
      { t: "rect", x: 5, y: 10.5, width: 14, height: 10, rx: 2.5, fill: true },
      { t: "path", d: "M8 10.5V7.8a4 4 0 0 1 8 0v2.7" },
    ],
  },
  {
    id: "lock-open",
    sfName: "lock.open",
    label: "Открыто",
    category: "system",
    keywords: ["unlock", "разблокировать", "замок"],
    nodes: [
      { t: "rect", x: 5, y: 10.5, width: 14, height: 10, rx: 2.5 },
      { t: "path", d: "M8 10.5V7.8a4 4 0 0 1 7.6-1.6" },
    ],
  },
  {
    id: "shield",
    sfName: "checkmark.shield",
    label: "Защита",
    category: "system",
    keywords: ["security", "verified", "щит", "безопасность"],
    nodes: [
      { t: "path", d: "M12 3.2 4.8 6.2v5.4c0 4.6 3.1 7.9 7.2 9.4 4.1-1.5 7.2-4.8 7.2-9.4V6.2L12 3.2Z" },
      { t: "path", d: "M8.8 12.1 11 14.3l4.3-4.6" },
    ],
  },
  {
    id: "key",
    sfName: "key",
    label: "Ключ",
    category: "system",
    keywords: ["password", "passkey", "ключ", "доступ", "пароль"],
    nodes: [
      { t: "circle", cx: 8.2, cy: 12, r: 4 },
      { t: "line", x1: 12.2, y1: 12, x2: 20.5, y2: 12 },
      { t: "line", x1: 17.5, y1: 12, x2: 17.5, y2: 15.6 },
      { t: "line", x1: 20.2, y1: 12, x2: 20.2, y2: 14.8 },
    ],
  },
  {
    id: "eye",
    sfName: "eye",
    label: "Показать",
    category: "system",
    keywords: ["view", "preview", "глаз", "смотреть", "видимость"],
    nodes: [
      { t: "path", d: "M2.8 12s3.5-6.2 9.2-6.2 9.2 6.2 9.2 6.2-3.5 6.2-9.2 6.2-9.2-6.2-9.2-6.2Z" },
      { t: "circle", cx: 12, cy: 12, r: 2.8 },
    ],
  },
  {
    id: "eye-slash",
    sfName: "eye.slash",
    label: "Скрыть",
    category: "system",
    keywords: ["hide", "password", "скрыть", "пароль"],
    nodes: [
      { t: "path", d: "M10.4 6.1A9 9 0 0 1 12 5.8c5.7 0 9.2 6.2 9.2 6.2a16 16 0 0 1-2.8 3.6" },
      { t: "path", d: "M6.5 8.1A15 15 0 0 0 2.8 12s3.5 6.2 9.2 6.2c1.2 0 2.4-.2 3.5-.6" },
      { t: "line", x1: 3.5, y1: 3.5, x2: 20.5, y2: 20.5 },
    ],
  },
  {
    id: "wifi",
    sfName: "wifi",
    label: "Wi-Fi",
    category: "system",
    keywords: ["network", "internet", "сеть", "вайфай"],
    nodes: [
      { t: "path", d: "M2.8 8.8a14.4 14.4 0 0 1 18.4 0" },
      { t: "path", d: "M6 12.2a9.8 9.8 0 0 1 12 0" },
      { t: "path", d: "M9.3 15.6a5.1 5.1 0 0 1 5.4 0" },
      { t: "circle", cx: 12, cy: 18.6, r: 1.2, fill: true, stroke: false },
    ],
  },
  {
    id: "airplane",
    sfName: "airplane",
    label: "Авиарежим",
    category: "system",
    keywords: ["flight", "plane", "самолёт", "полёт"],
    nodes: [
      {
        t: "path",
        d: "M12 3c.9 0 1.5.7 1.5 1.8v4.8l6.8 3.9v1.8l-6.8-2.2v4l2 1.4V20L12 19l-3.5 1v-1.5l2-1.4v-4L3.7 15.3v-1.8l6.8-3.9V4.8C10.5 3.7 11.1 3 12 3Z",
      },
    ],
    fillNodes: [
      {
        t: "path",
        d: "M12 3c.9 0 1.5.7 1.5 1.8v4.8l6.8 3.9v1.8l-6.8-2.2v4l2 1.4V20L12 19l-3.5 1v-1.5l2-1.4v-4L3.7 15.3v-1.8l6.8-3.9V4.8C10.5 3.7 11.1 3 12 3Z",
        fill: true,
      },
    ],
  },
  {
    id: "bolt",
    sfName: "bolt",
    label: "Энергия",
    category: "system",
    keywords: ["flash", "fast", "power", "молния", "заряд", "вспышка"],
    nodes: [{ t: "path", d: "M13.2 3.2 5.4 13.1h6.1l-1 7.7 8.1-9.9h-6.1l.7-7.7Z" }],
    fillNodes: [{ t: "path", d: "M13.2 3.2 5.4 13.1h6.1l-1 7.7 8.1-9.9h-6.1l.7-7.7Z", fill: true }],
  },
  {
    id: "cloud",
    sfName: "cloud",
    label: "Облако",
    category: "system",
    keywords: ["icloud", "sync", "weather", "погода", "синхронизация"],
    nodes: [
      { t: "path", d: "M7.2 18.2h10.2a3.8 3.8 0 0 0 .5-7.6A5.6 5.6 0 0 0 7.1 9a4.6 4.6 0 0 0 .1 9.2Z" },
    ],
    fillNodes: [
      { t: "path", d: "M7.2 18.2h10.2a3.8 3.8 0 0 0 .5-7.6A5.6 5.6 0 0 0 7.1 9a4.6 4.6 0 0 0 .1 9.2Z", fill: true },
    ],
  },
  {
    id: "flame",
    sfName: "flame",
    label: "Огонь",
    category: "system",
    keywords: ["hot", "trend", "fire", "тренд", "популярное"],
    nodes: [
      { t: "path", d: "M12.2 3.2c1.2 2.4 5.8 5.2 5.8 10.1a6 6 0 0 1-12 0c0-2.5 1.3-4.6 2.8-5.9.1 1.6 1 2.7 2.2 2.9-.5-2.5-.1-5.1 1.2-7.1Z" },
    ],
    fillNodes: [
      { t: "path", d: "M12.2 3.2c1.2 2.4 5.8 5.2 5.8 10.1a6 6 0 0 1-12 0c0-2.5 1.3-4.6 2.8-5.9.1 1.6 1 2.7 2.2 2.9-.5-2.5-.1-5.1 1.2-7.1Z", fill: true },
    ],
  },
  {
    id: "clock",
    sfName: "clock",
    label: "Часы",
    category: "system",
    keywords: ["time", "history", "recent", "время", "история", "недавние"],
    nodes: [
      { t: "circle", cx: 12, cy: 12, r: 9 },
      { t: "path", d: "M12 6.8v5.4l3.6 2.2" },
    ],
  },
  {
    id: "calendar",
    sfName: "calendar",
    label: "Календарь",
    category: "system",
    keywords: ["date", "schedule", "дата", "событие", "расписание"],
    nodes: [
      { t: "rect", x: 3.5, y: 5, width: 17, height: 15.5, rx: 3 },
      { t: "line", x1: 8, y1: 3, x2: 8, y2: 6.5 },
      { t: "line", x1: 16, y1: 3, x2: 16, y2: 6.5 },
      { t: "line", x1: 3.5, y1: 9.8, x2: 20.5, y2: 9.8 },
    ],
  },
  {
    id: "info-circle",
    sfName: "info.circle",
    label: "Информация",
    category: "system",
    keywords: ["about", "help", "details", "инфо", "справка", "подробнее"],
    nodes: [
      { t: "circle", cx: 12, cy: 12, r: 9 },
      { t: "line", x1: 12, y1: 11, x2: 12, y2: 16.5 },
      { t: "circle", cx: 12, cy: 7.7, r: 1, fill: true, stroke: false },
    ],
  },
  {
    id: "question-circle",
    sfName: "questionmark.circle",
    label: "Помощь",
    category: "system",
    keywords: ["help", "faq", "support", "вопрос", "поддержка"],
    nodes: [
      { t: "circle", cx: 12, cy: 12, r: 9 },
      { t: "path", d: "M9.4 9.2a2.7 2.7 0 0 1 5.2.9c0 1.8-2.6 2.1-2.6 3.7" },
      { t: "circle", cx: 12, cy: 16.7, r: 0.95, fill: true, stroke: false },
    ],
  },
  {
    id: "exclamation-triangle",
    sfName: "exclamationmark.triangle",
    label: "Предупреждение",
    category: "system",
    keywords: ["warning", "alert", "error", "ошибка", "внимание"],
    nodes: [
      { t: "path", d: "M10.4 4.1 2.7 17.6A1.9 1.9 0 0 0 4.3 20.5h15.4a1.9 1.9 0 0 0 1.6-2.9L13.6 4.1a1.9 1.9 0 0 0-3.2 0Z" },
      { t: "line", x1: 12, y1: 9.2, x2: 12, y2: 13.6 },
      { t: "circle", cx: 12, cy: 16.7, r: 0.95, fill: true, stroke: false },
    ],
  },
  {
    id: "exclamation-circle",
    sfName: "exclamationmark.circle",
    label: "Важно",
    category: "system",
    keywords: ["error", "alert", "ошибка", "внимание"],
    nodes: [
      { t: "circle", cx: 12, cy: 12, r: 9 },
      { t: "line", x1: 12, y1: 7.4, x2: 12, y2: 13 },
      { t: "circle", cx: 12, cy: 16.4, r: 0.95, fill: true, stroke: false },
    ],
  },
  {
    id: "qrcode",
    sfName: "qrcode",
    label: "QR-код",
    category: "system",
    keywords: ["scan", "code", "сканер", "код"],
    nodes: [
      { t: "rect", x: 3.5, y: 3.5, width: 6.5, height: 6.5, rx: 1.2 },
      { t: "rect", x: 14, y: 3.5, width: 6.5, height: 6.5, rx: 1.2 },
      { t: "rect", x: 3.5, y: 14, width: 6.5, height: 6.5, rx: 1.2 },
      { t: "rect", x: 14.2, y: 14.2, width: 2.2, height: 2.2, fill: true, stroke: false },
      { t: "rect", x: 18.2, y: 14.2, width: 2.2, height: 2.2, fill: true, stroke: false },
      { t: "rect", x: 16.2, y: 16.2, width: 2.2, height: 2.2, fill: true, stroke: false },
      { t: "rect", x: 14.2, y: 18.2, width: 2.2, height: 2.2, fill: true, stroke: false },
      { t: "rect", x: 18.2, y: 18.2, width: 2.2, height: 2.2, fill: true, stroke: false },
    ],
  },
  {
    id: "creditcard",
    sfName: "creditcard",
    label: "Карта",
    category: "system",
    keywords: ["pay", "wallet", "оплата", "кошелёк", "apple pay"],
    nodes: [
      { t: "rect", x: 2.8, y: 5.5, width: 18.4, height: 13, rx: 2.6 },
      { t: "line", x1: 2.8, y1: 10, x2: 21.2, y2: 10 },
      { t: "line", x1: 6.8, y1: 14.8, x2: 10.6, y2: 14.8 },
    ],
  },
  {
    id: "bag",
    sfName: "bag",
    label: "Покупки",
    category: "system",
    keywords: ["shop", "store", "сумка", "магазин", "заказ"],
    nodes: [
      { t: "path", d: "M5.5 8h13l1.1 10.6a2 2 0 0 1-2 2.2H6.4a2 2 0 0 1-2-2.2L5.5 8Z" },
      { t: "path", d: "M8.8 8V6.4a3.2 3.2 0 0 1 6.4 0V8" },
    ],
  },

  // ======================== EDITING ========================
  {
    id: "undo",
    sfName: "arrow.uturn.backward",
    label: "Отменить",
    category: "editing",
    keywords: ["undo", "revert", "назад", "вернуть"],
    nodes: [
      { t: "path", d: "M8 10.5 4.2 6.8 8 3" },
      { t: "path", d: "M4.5 6.8H14a5.8 5.8 0 0 1 0 11.6H9.2" },
    ],
  },
  {
    id: "redo",
    sfName: "arrow.uturn.forward",
    label: "Повторить",
    category: "editing",
    keywords: ["redo", "forward", "вернуть", "вперёд"],
    nodes: [
      { t: "path", d: "M16 10.5 19.8 6.8 16 3" },
      { t: "path", d: "M19.5 6.8H10a5.8 5.8 0 0 0 0 11.6h4.8" },
    ],
  },
  {
    id: "bold",
    sfName: "bold",
    label: "Жирный",
    category: "editing",
    keywords: ["font", "text", "текст", "формат"],
    nodes: [
      { t: "path", d: "M7.5 4.8h5.2a3.3 3.3 0 0 1 0 6.6H7.5V4.8Z" },
      { t: "path", d: "M7.5 11.4h6a3.9 3.9 0 0 1 0 7.8h-6v-7.8Z" },
    ],
  },
  {
    id: "italic",
    sfName: "italic",
    label: "Курсив",
    category: "editing",
    keywords: ["font", "text", "наклонный", "текст"],
    nodes: [
      { t: "line", x1: 11.2, y1: 5, x2: 16.5, y2: 5 },
      { t: "line", x1: 7.5, y1: 19, x2: 12.8, y2: 19 },
      { t: "line", x1: 13.8, y1: 5, x2: 10.2, y2: 19 },
    ],
  },
  {
    id: "underline",
    sfName: "underline",
    label: "Подчёркнутый",
    category: "editing",
    keywords: ["font", "text", "линия", "текст"],
    nodes: [
      { t: "path", d: "M7 4.8v6.2a5 5 0 0 0 10 0V4.8" },
      { t: "line", x1: 5.5, y1: 19.2, x2: 18.5, y2: 19.2 },
    ],
  },
  {
    id: "align-left",
    sfName: "text.alignleft",
    label: "По левому краю",
    category: "editing",
    keywords: ["align", "paragraph", "выравнивание", "абзац"],
    nodes: [
      { t: "line", x1: 4, y1: 6.5, x2: 20, y2: 6.5 },
      { t: "line", x1: 4, y1: 10.2, x2: 14.5, y2: 10.2 },
      { t: "line", x1: 4, y1: 13.9, x2: 18.5, y2: 13.9 },
      { t: "line", x1: 4, y1: 17.6, x2: 12.2, y2: 17.6 },
    ],
  },
  {
    id: "align-center",
    sfName: "text.aligncenter",
    label: "По центру",
    category: "editing",
    keywords: ["align", "paragraph", "выравнивание", "центр"],
    nodes: [
      { t: "line", x1: 4, y1: 6.5, x2: 20, y2: 6.5 },
      { t: "line", x1: 6.8, y1: 10.2, x2: 17.2, y2: 10.2 },
      { t: "line", x1: 4.8, y1: 13.9, x2: 19.2, y2: 13.9 },
      { t: "line", x1: 7.8, y1: 17.6, x2: 16.2, y2: 17.6 },
    ],
  },
  {
    id: "align-right",
    sfName: "text.alignright",
    label: "По правому краю",
    category: "editing",
    keywords: ["align", "paragraph", "выравнивание", "право"],
    nodes: [
      { t: "line", x1: 4, y1: 6.5, x2: 20, y2: 6.5 },
      { t: "line", x1: 9.5, y1: 10.2, x2: 20, y2: 10.2 },
      { t: "line", x1: 5.5, y1: 13.9, x2: 20, y2: 13.9 },
      { t: "line", x1: 11.8, y1: 17.6, x2: 20, y2: 17.6 },
    ],
  },
  {
    id: "code",
    sfName: "chevron.left.forwardslash.chevron.right",
    label: "Код",
    category: "editing",
    keywords: ["developer", "xml", "html", "разработка", "скобки"],
    nodes: [
      { t: "path", d: "M8.2 7.5 3.5 12l4.7 4.5" },
      { t: "path", d: "M15.8 7.5 20.5 12l-4.7 4.5" },
      { t: "line", x1: 13.6, y1: 5.2, x2: 10.4, y2: 18.8 },
    ],
  },
  {
    id: "terminal",
    sfName: "terminal",
    label: "Терминал",
    category: "editing",
    keywords: ["console", "shell", "cli", "командная строка"],
    nodes: [
      { t: "rect", x: 3, y: 4.5, width: 18, height: 15, rx: 3 },
      { t: "path", d: "M7.2 9.4 10.4 12l-3.2 2.6" },
      { t: "line", x1: 12.6, y1: 14.6, x2: 16.5, y2: 14.6 },
    ],
  },
  {
    id: "paintbrush",
    sfName: "paintbrush",
    label: "Кисть",
    category: "editing",
    keywords: ["design", "style", "color", "стиль", "цвет", "рисование"],
    nodes: [
      { t: "path", d: "M18.4 3.8a2.2 2.2 0 0 1 2.8 2.8l-7.8 8.2-3.4-3.4 8.4-7.6Z" },
      { t: "path", d: "M10 11.4c-2.6.2-4 2-4.2 4.2-.2 1.6-.9 2.7-2.2 3.2 2.4 1.1 5.6 1 7.6-.8 1.5-1.3 1.7-3.4.5-4.9" },
    ],
  },
  {
    id: "eyedropper",
    sfName: "eyedropper",
    label: "Пипетка",
    category: "editing",
    keywords: ["color", "picker", "цвет", "выбор цвета"],
    nodes: [
      { t: "path", d: "M19.5 4.5a2.6 2.6 0 0 0-3.7 0l-2.3 2.3-1.4-1.4-1.5 1.5 1.4 1.4-6.9 6.9-.9 4.6 4.6-.9 6.9-6.9 1.4 1.4 1.5-1.5-1.4-1.4 2.3-2.3a2.6 2.6 0 0 0 0-3.7Z" },
    ],
  },
  {
    id: "layers",
    sfName: "square.3.layers.3d",
    label: "Слои",
    category: "editing",
    keywords: ["stack", "depth", "z-index", "стек", "глубина"],
    nodes: [
      { t: "path", d: "M12 4 3.5 8.5 12 13l8.5-4.5L12 4Z" },
      { t: "path", d: "M3.5 12.6 12 17.1l8.5-4.5" },
      { t: "path", d: "M3.5 16.4 12 20.9l8.5-4.5" },
    ],
  },
  {
    id: "command",
    sfName: "command",
    label: "Command",
    category: "editing",
    keywords: ["shortcut", "key", "mac", "клавиша", "команда"],
    nodes: [
      {
        t: "path",
        d: "M16.5 4.5a2.5 2.5 0 0 0-2.5 2.5v10a2.5 2.5 0 1 0 2.5-2.5h-9A2.5 2.5 0 1 0 10 17V7a2.5 2.5 0 1 0-2.5 2.5h9A2.5 2.5 0 1 0 16.5 4.5Z",
      },
    ],
  },
];

export function symbolToSvgMarkup(
  symbol: AppleSymbolDef,
  options: {
    readonly size?: number;
    readonly strokeWidth?: number;
    readonly filled?: boolean;
    readonly color?: string;
  } = {},
): string {
  const size = options.size ?? 24;
  const strokeWidth = options.strokeWidth ?? 1.75;
  const color = options.color ?? "currentColor";
  const nodes = options.filled && symbol.fillNodes ? symbol.fillNodes : symbol.nodes;

  const lines = nodes.map((node) => {
    const opacityAttr = node.opacity !== undefined ? ` opacity="${node.opacity}"` : "";
    if (node.t === "line") {
      return `  <line x1="${node.x1}" y1="${node.y1}" x2="${node.x2}" y2="${node.y2}"${opacityAttr} />`;
    }
    const fillAttr = node.fill ? ` fill="${color}"` : ' fill="none"';
    const strokeAttr = node.stroke === false ? ' stroke="none"' : "";
    if (node.t === "path") {
      return `  <path d="${node.d}"${fillAttr}${strokeAttr}${opacityAttr} />`;
    }
    if (node.t === "circle") {
      return `  <circle cx="${node.cx}" cy="${node.cy}" r="${node.r}"${fillAttr}${strokeAttr}${opacityAttr} />`;
    }
    const rxAttr = node.rx !== undefined ? ` rx="${node.rx}"` : "";
    return `  <rect x="${node.x}" y="${node.y}" width="${node.width}" height="${node.height}"${rxAttr}${fillAttr}${strokeAttr}${opacityAttr} />`;
  });

  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">\n${lines.join("\n")}\n</svg>`;
}
