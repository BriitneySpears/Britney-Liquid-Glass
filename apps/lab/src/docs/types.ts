export type DocPlatform = "web" | "android";

export type DocCategoryId =
  | "start"
  | "primitives"
  | "navigation"
  | "inputs"
  | "pickers"
  | "overlays";

export interface DocCategory {
  readonly id: DocCategoryId;
  readonly title: string;
}

export interface PropRow {
  readonly name: string;
  readonly type: string;
  readonly defaultValue?: string | undefined;
  readonly description: string;
}

export interface EventRow {
  readonly name: string;
  readonly signature: string;
  readonly description: string;
}

export interface PromptExample {
  readonly label: string;
  readonly prompt: string;
  readonly note?: string | undefined;
}

export interface CodeBlock {
  readonly title: string;
  readonly language: "tsx" | "kotlin" | "bash" | "xml" | "css";
  readonly code: string;
}

export interface PlatformDoc {
  readonly available: boolean;
  readonly unavailableNote?: string | undefined;
  readonly importLine?: string | undefined;
  readonly summary?: string | undefined;
  readonly codeExamples: readonly CodeBlock[];
  readonly props: readonly PropRow[];
  readonly events: readonly EventRow[];
  readonly tips?: readonly string[] | undefined;
}

export interface GuideSection {
  readonly heading: string;
  readonly paragraphs: readonly string[];
  readonly bullets?: readonly string[] | undefined;
  readonly codeBlocks?: readonly CodeBlock[] | undefined;
  readonly table?: {
    readonly headers: readonly string[];
    readonly rows: readonly (readonly string[])[];
  } | undefined;
}

export interface DocPage {
  readonly id: string;
  readonly kind: "guide" | "component";
  readonly category: DocCategoryId;
  readonly title: string;
  readonly shortTitle: string;
  readonly subtitle: string;
  readonly platforms: readonly DocPlatform[];
  /** Matches key in interactive lab `components` when present */
  readonly labKey?: string | undefined;
  readonly previewId?: string | undefined;
  readonly howToRequest: readonly PromptExample[];
  readonly web?: PlatformDoc | undefined;
  readonly android?: PlatformDoc | undefined;
  readonly guideSections?: readonly GuideSection[] | undefined;
  readonly notes?: readonly string[] | undefined;
}
