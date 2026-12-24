import { coreComponentPages } from "./componentsCore";
import { eventAndOverlayPages } from "./componentsEvents";
import { docCategories, guidePages } from "./guides";
import type { DocPage } from "../types";

export { docCategories };

export const allDocPages: readonly DocPage[] = [
  ...guidePages,
  ...coreComponentPages,
  ...eventAndOverlayPages,
];

export const componentDocPages: readonly DocPage[] = [
  ...coreComponentPages,
  ...eventAndOverlayPages,
];

export function findDocPage(id: string): DocPage {
  return allDocPages.find((page) => page.id === id) ?? allDocPages[0]!;
}
