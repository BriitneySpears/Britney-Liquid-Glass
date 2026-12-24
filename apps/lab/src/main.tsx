import { GlassProvider } from "@glass-hq/liquid-glass/react";
import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { backdrops } from "./backdrops";
import { components } from "./components";
import { DocsApp } from "./docs/DocsApp";
import "./docs/docs.css";
import "./style.css";

/** Every setting and its values. The first is what it starts with. */
const settings = {
  view: ["docs", "lab"],
  doc: ["overview"],
  component: Object.keys(components),
  behind: Object.keys(backdrops),
  glass: ["Regular", "Clear"],
  appearance: matchMedia("(prefers-color-scheme: dark)").matches
    ? ["Dark", "Light"]
    : ["Light", "Dark"],
  tint: ["None", "Blue", "Pink", "Yellow"],
  // On a phone there is only the one.
  sizes: matchMedia("(pointer: fine)").matches ? ["Mouse", "Touch"] : ["Touch"],
} as const;

type Setting = keyof typeof settings;

const labSettingKeys: readonly Setting[] = [
  "component",
  "behind",
  "glass",
  "appearance",
  "tint",
  "sizes",
];

/** Those with something to choose in the Lab panel. */
const shown = labSettingKeys
  .map((name) => [name, settings[name]] as const)
  .filter(([, values]) => values.length > 1);

const tints: Record<string, string> = { Blue: "#0088ff", Pink: "#ff2d55", Yellow: "#ffcc00" };

/** The address keeps what is chosen, so a reload or a link shows the same. */
function useSettings() {
  const [chosen, choose] = useState(() => {
    const address = new URLSearchParams(location.search);
    const hasLabQuery =
      address.has("component") || address.has("behind") || address.get("view") === "lab";
    return Object.fromEntries(
      Object.entries(settings).map(([name, values]) => {
        if (name === "view") {
          return [name, address.get("view") ?? (hasLabQuery ? "lab" : "docs")];
        }
        return [name, address.get(name) ?? values[0]];
      }),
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
    (patch: Partial<Record<Setting, string>>) => choose((now) => ({ ...now, ...patch })),
  ] as const;
}

function App() {
  const [chosen, choose, patch] = useSettings();

  if (chosen.view !== "lab") {
    return (
      <DocsApp
        docId={chosen.doc}
        onSelectDoc={(id) => choose("doc", id)}
        onOpenLab={(componentKey) =>
          patch({
            view: "lab",
            ...(componentKey && componentKey in components ? { component: componentKey } : {}),
          })
        }
        appearance={chosen.appearance === "Dark" ? "Dark" : "Light"}
        onAppearanceChange={(next) => choose("appearance", next)}
        material={chosen.glass === "Clear" ? "Clear" : "Regular"}
        onMaterialChange={(next) => choose("glass", next)}
        tint={tints[chosen.tint]}
      />
    );
  }

  const Component = components[chosen.component] ?? components["Everything"]!;
  const Behind = backdrops[chosen.behind] ?? backdrops["Day"]!;

  return (
    <>
      <button
        type="button"
        className="lab-docs-back"
        onClick={() => choose("view", "docs")}
      >
        К документации
      </button>

      <form className="panel" aria-label="Settings">
        {shown.map(([name, values]) => (
          <fieldset key={name}>
            <legend>{name}</legend>
            {values.map((value) => (
              <label key={value}>
                <input
                  type="radio"
                  name={name}
                  value={value}
                  checked={chosen[name] === value}
                  onChange={() => choose(name, value)}
                />
                {value}
              </label>
            ))}
          </fieldset>
        ))}
      </form>

      <main className="lab-main">
        <div className="behind">
          <Behind />
        </div>
        <GlassProvider material={chosen.glass === "Clear" ? "clear" : "regular"}>
          <div className="stage" key={chosen.component}>
            <Component tint={tints[chosen.tint]} />
          </div>
        </GlassProvider>
      </main>
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
