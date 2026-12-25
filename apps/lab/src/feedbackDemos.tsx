import {
  GlassActivityIndicator,
  GlassAlert,
  GlassSurface,
  GlassSwitch,
} from "@BriitneySpears/liquid-glass/react";
import type { GlassAlertAction } from "@BriitneySpears/liquid-glass/react";
import { useState } from "react";

interface AlertConfig {
  readonly title?: string | undefined;
  readonly message?: string | undefined;
  readonly actions: readonly GlassAlertAction[];
  readonly withTextField?: boolean | undefined;
}

export function AlertDemo({ tint }: { readonly tint?: string | undefined }) {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [lastResult, setLastResult] = useState<string | null>(null);
  const [config, setConfig] = useState<AlertConfig>({
    title: "Notice",
    message: "Your changes have been saved.",
    actions: [{ id: "ok", label: "OK", style: "preferred" }],
  });

  const show = (next: AlertConfig) => {
    setInputValue("");
    setConfig(next);
    setOpen(true);
  };

  return (
    <div className="docs-feedback-stack">
      <section className="docs-section">
        <h2 className="docs-section-label">Actions</h2>
        <div className="docs-grouped-card">
          <button
            type="button"
            className="docs-action-row"
            onClick={() =>
              show({
                title: "Saved",
                message: "Your document has been synced to the cloud.",
                actions: [
                  {
                    id: "ok",
                    label: "OK",
                    style: "preferred",
                    onSelect: () => setLastResult("OK"),
                  },
                ],
              })
            }
          >
            One Action
          </button>
          <button
            type="button"
            className="docs-action-row"
            onClick={() =>
              show({
                title: "Title",
                message: "A message that explains what happens.",
                actions: [
                  {
                    id: "cancel",
                    label: "Cancel",
                    style: "cancel",
                    onSelect: () => setLastResult("Cancel"),
                  },
                  {
                    id: "ok",
                    label: "OK",
                    style: "default",
                    onSelect: () => setLastResult("OK"),
                  },
                ],
              })
            }
          >
            Two Actions
          </button>
          <button
            type="button"
            className="docs-action-row"
            onClick={() =>
              show({
                title: "Save Changes?",
                message: "Choose what to do with your current edits.",
                actions: [
                  {
                    id: "save",
                    label: "Save",
                    style: "preferred",
                    onSelect: () => setLastResult("Save"),
                  },
                  {
                    id: "dont-save",
                    label: "Don’t Save",
                    style: "destructive",
                    onSelect: () => setLastResult("Don’t Save"),
                  },
                  {
                    id: "cancel",
                    label: "Cancel",
                    style: "cancel",
                    onSelect: () => setLastResult("Cancel"),
                  },
                ],
              })
            }
          >
            Three Actions
          </button>
          <button
            type="button"
            className="docs-action-row"
            onClick={() =>
              show({
                title: "Choose a Format",
                message: "Actions whose titles do not fit side by side are stacked.",
                actions: [
                  {
                    id: "original",
                    label: "Keep Original Format",
                    style: "default",
                    onSelect: () => setLastResult("Keep Original Format"),
                  },
                  {
                    id: "compatible",
                    label: "Convert to Most Compatible",
                    style: "default",
                    onSelect: () => setLastResult("Convert to Most Compatible"),
                  },
                ],
              })
            }
          >
            Long Action Titles
          </button>
        </div>
        <p className="docs-footnote">
          Когда действий меньше трёх и названия короткие, кнопки располагаются рядом в одну строку.
        </p>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-label">Action Styles</h2>
        <div className="docs-grouped-card">
          <button
            type="button"
            className="docs-action-row"
            onClick={() =>
              show({
                title: "Update Available",
                message: "Version 2.4 includes faster shader rendering and stability improvements.",
                actions: [
                  {
                    id: "later",
                    label: "Later",
                    style: "cancel",
                    onSelect: () => setLastResult("Later"),
                  },
                  {
                    id: "update",
                    label: "Update",
                    style: "preferred",
                    onSelect: () => setLastResult("Update"),
                  },
                ],
              })
            }
          >
            Preferred Action
          </button>
          <button
            type="button"
            className="docs-action-row"
            onClick={() =>
              show({
                title: "Delete Photo?",
                message: "This photo will be deleted from all your devices.",
                actions: [
                  {
                    id: "cancel",
                    label: "Cancel",
                    style: "cancel",
                    onSelect: () => setLastResult("Cancel"),
                  },
                  {
                    id: "delete",
                    label: "Delete",
                    style: "destructive",
                    onSelect: () => setLastResult("Delete"),
                  },
                ],
              })
            }
          >
            Destructive Action
          </button>
          <button
            type="button"
            className="docs-action-row"
            onClick={() =>
              show({
                title: "Confirm Purchase",
                message: "Accept the terms to enable the confirm button.",
                actions: [
                  {
                    id: "cancel",
                    label: "Cancel",
                    style: "cancel",
                    onSelect: () => setLastResult("Cancel"),
                  },
                  {
                    id: "confirm",
                    label: "Confirm",
                    style: "preferred",
                    disabled: true,
                  },
                ],
              })
            }
          >
            Disabled Action
          </button>
        </div>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-label">Text</h2>
        <div className="docs-grouped-card">
          <button
            type="button"
            className="docs-action-row"
            onClick={() =>
              show({
                title: "Copied to Clipboard",
                actions: [
                  {
                    id: "ok",
                    label: "OK",
                    style: "preferred",
                    onSelect: () => setLastResult("OK"),
                  },
                ],
              })
            }
          >
            Title Only
          </button>
          <button
            type="button"
            className="docs-action-row"
            onClick={() =>
              show({
                title: "Enable Notifications",
                message: "Receive updates when builds complete or comments arrive.",
                actions: [
                  {
                    id: "not-now",
                    label: "Not Now",
                    style: "cancel",
                    onSelect: () => setLastResult("Not Now"),
                  },
                  {
                    id: "allow",
                    label: "Allow",
                    style: "preferred",
                    onSelect: () => setLastResult("Allow"),
                  },
                ],
              })
            }
          >
            Title & Message
          </button>
          <button
            type="button"
            className="docs-action-row"
            onClick={() =>
              show({
                title: "Rename File",
                message: "Enter a new name for this document.",
                withTextField: true,
                actions: [
                  {
                    id: "cancel",
                    label: "Cancel",
                    style: "cancel",
                    onSelect: () => setLastResult("Cancel"),
                  },
                  {
                    id: "save",
                    label: "Save",
                    style: "preferred",
                    onSelect: () =>
                      setLastResult(inputValue.trim() ? `Renamed: ${inputValue.trim()}` : "Save"),
                  },
                ],
              })
            }
          >
            Text Field
          </button>
        </div>
        {lastResult && <p className="docs-footnote">Последнее действие: {lastResult}</p>}
      </section>

      <GlassAlert
        open={open}
        onOpenChange={setOpen}
        title={config.title}
        message={config.message}
        actions={config.actions}
        tint={tint}
        textField={
          config.withTextField
            ? {
                placeholder: "Untitled",
                value: inputValue,
                onChange: setInputValue,
              }
            : undefined
        }
      />
    </div>
  );
}

export function ActivityIndicatorDemo({ tint }: { readonly tint?: string | undefined }) {
  const [animating, setAnimating] = useState(true);
  const [hidesWhenStopped, setHidesWhenStopped] = useState(false);
  const accent = tint ?? "#0a84ff";

  return (
    <div className="docs-feedback-stack">
      <section className="docs-section">
        <h2 className="docs-section-label">Material HUD</h2>
        <div className="docs-platter-frame is-hud">
          <div className="docs-platter-bg is-slate" aria-hidden="true">
            <img src="/slate.jpg" alt="" className="docs-platter-img" />
          </div>
          <div className="docs-platter-foreground">
            <GlassSurface radius={26} appearance="dark" className="docs-hud-platter">
              <GlassActivityIndicator size="large" animating={animating} />
              <span className="docs-hud-label">Preparing Workspace...</span>
            </GlassSurface>
          </div>
        </div>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-label">Styles</h2>
        <div className="docs-grouped-card">
          <div className="docs-grouped-row">
            <span className="docs-row-label">Medium (20 × 20)</span>
            <GlassActivityIndicator size="medium" animating={animating} />
          </div>
          <div className="docs-spinner-center-row">
            <GlassActivityIndicator size="large" animating={animating} />
          </div>
        </div>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-label">Custom Colors</h2>
        <div className="docs-grouped-card">
          <div className="docs-spinner-pair-row">
            <GlassActivityIndicator size="large" color={accent} animating={animating} />
            <GlassActivityIndicator size="large" color="#ff9f0a" animating={animating} />
          </div>
        </div>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-label">Playback & hidesWhenStopped</h2>
        <div className="docs-grouped-card">
          <div className="docs-grouped-row">
            <span className="docs-row-label">Animating</span>
            <GlassSwitch
              checked={animating}
              onCheckedChange={setAnimating}
              tint="#30d158"
              aria-label="Animating"
            />
          </div>
          <div className="docs-grouped-row">
            <span className="docs-row-label">hidesWhenStopped</span>
            <GlassSwitch
              checked={hidesWhenStopped}
              onCheckedChange={setHidesWhenStopped}
              tint="#30d158"
              aria-label="hidesWhenStopped"
            />
          </div>
          <div className="docs-grouped-row">
            <span className="docs-row-label">Preview</span>
            <GlassActivityIndicator
              size="medium"
              animating={animating}
              hidesWhenStopped={hidesWhenStopped}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
