import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { DocsApp } from "./docs/DocsApp";
import "./docs/docs.css";
import "./style.css";

/** Every setting and its values. The first is what it starts with. */
const settings = {
  doc: ["overview"],
  glass: ["Regular", "Clear"],
  appearance: ["Dark", "Light"],
  tint: ["None", "Blue", "Pink", "Yellow"],
  // On a phone there is only the one.
  sizes: matchMedia("(pointer: fine)").matches ? ["Mouse", "Touch"] : ["Touch"],
} as const;

type Setting = keyof typeof settings;

const tints: Record<string, string> = { Blue: "#0088ff", Pink: "#ff2d55", Yellow: "#ffcc00" };

/** The address keeps what is chosen, so a reload or a link shows the same. */
function useSettings() {
  const [chosen, choose] = useState(() => {
    const address = new URLSearchParams(location.search);
    return Object.fromEntries(
      Object.entries(settings).map(([name, values]) => [name, address.get(name) ?? values[0]]),
    ) as Record<Setting, string>;
  });

  useEffect(() => {
    const changed = Object.entries(chosen).filter(
      ([name, value]) => value !== settings[name as Setting][0],
    );
    const query = new URLSearchParams(changed).toString();
    history.replaceState(null, "", query ? `?${query}` : location.pathname);
    const page = document.documentElement;
    page.style.colorScheme = chosen.appearance.toLowerCase();
    page.dataset["lgSizes"] = chosen.sizes.toLowerCase();
  }, [chosen]);

  return [
    chosen,
    (name: Setting, value: string) => choose((now) => ({ ...now, [name]: value })),
  ] as const;
}

function App() {
  const [chosen, choose] = useSettings();

  useEffect(() => {
    const page = document.documentElement;
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === "Tab" ||
        event.key === "ArrowUp" ||
        event.key === "ArrowDown" ||
        event.key === "ArrowLeft" ||
        event.key === "ArrowRight"
      ) {
        page.dataset["lgKeyboard"] = "";
      }
    };
    const onPointerDown = () => {
      delete page.dataset["lgKeyboard"];
    };
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("pointerdown", onPointerDown, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("pointerdown", onPointerDown, true);
    };
  }, []);

  return (
    <DocsApp
      docId={chosen.doc}
      onSelectDoc={(id) => choose("doc", id)}
      appearance={chosen.appearance === "Dark" ? "Dark" : "Light"}
      onAppearanceChange={(next) => choose("appearance", next)}
      material={chosen.glass === "Clear" ? "Clear" : "Regular"}
      onMaterialChange={(next) => choose("glass", next)}
      tint={tints[chosen.tint]}
    />
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
