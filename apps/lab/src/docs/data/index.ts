import { coreComponentPages } from "./componentsCore";
import { eventAndOverlayPages } from "./componentsEvents";
import { docCategories, documentationPages, guidePages } from "./guides";
import type { DocPage } from "../types";

export { docCategories, documentationPages };

export const allDocPages: readonly DocPage[] = [
  ...guidePages.filter((page) => page.category === "start"),
  ...coreComponentPages,
  ...eventAndOverlayPages,
  ...guidePages.filter((page) => page.category !== "start"),
  ...documentationPages,
];

export const componentDocPages: readonly DocPage[] = [
  ...coreComponentPages,
  ...eventAndOverlayPages,
];

export function findDocPage(id: string): DocPage {
  return allDocPages.find((page) => page.id === id) ?? allDocPages[0]!;
}
