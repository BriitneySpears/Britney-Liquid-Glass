"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, ComponentPropsWithRef } from "react";
import { Bender } from "../controls/press";
import { byMouse, onDrag } from "../motion/drag";
import { Flex } from "../motion/flex";
import type { Give } from "../motion/flex";
import { theEngine } from "../scene/engine";
import type { Appearance, Radius, SurfaceOptions } from "../scene/surface";
import { OnGlass, useSurface } from "./base";

// ---- Activity Indicator (UIActivityIndicatorView) ----

export interface GlassActivityIndicatorProps extends ComponentPropsWithRef<"span"> {
  /** `"medium"` (20×20), `"large"` (38×38), or an explicit pixel size. */
  readonly size?: "medium" | "large" | number | undefined;
  /** Custom tint color; inherits `currentColor` (muted iOS grey) by default. */
  readonly color?: string | undefined;
  /** Whether the radial fade animation is running. */
  readonly animating?: boolean | undefined;
  /** When `true`, hides the indicator while `animating` is `false`. */
  readonly hidesWhenStopped?: boolean | undefined;
}

const spokeAngles = [0, 45, 90, 135, 180, 225, 270, 315] as const;

/** Authentic iOS 8-spoke radial activity indicator. */
export function GlassActivityIndicator({
  size = "medium",
  color,
  animating = true,
  hidesWhenStopped = false,
  className,
  style,
  ...rest
}: GlassActivityIndicatorProps) {
  const px = typeof size === "number" ? size : size === "large" ? 38 : 20;
  const hidden = hidesWhenStopped && !animating;

  return (
    <span
      role="status"
      aria-label={rest["aria-label"] ?? (animating ? "Loading" : "Stopped")}
      data-lg-spinner=""
      data-animating={animating ? "" : undefined}
      data-hidden={hidden ? "" : undefined}
      className={className}
      style={
        {
          width: px,
          height: px,
          color,
          ...style,
        } as CSSProperties
      }
      {...rest}
    >
      <svg viewBox="0 0 38 38" width="100%" height="100%" aria-hidden="true">
        {spokeAngles.map((angle, idx) => (
          <rect
            key={angle}
            x="17.2"
            y="2.5"
            width="3.6"
            height="9.8"
            rx="1.8"
            fill="currentColor"
            transform={`rotate(${angle} 19 19)`}
            data-lg-spinner-spoke=""
            style={{ "--lg-spoke": idx } as CSSProperties}
          />
        ))}
      </svg>
    </span>
  );
}

// ---- Alert (UIAlertControllerStyleAlert) ----

export interface GlassAlertAction {
  readonly id: string;
  readonly label: string;
  readonly style?: "default" | "cancel" | "preferred" | "destructive" | undefined;
  readonly disabled?: boolean | undefined;
  readonly onSelect?: (() => void) | undefined;
}

export interface GlassAlertProps extends SurfaceOptions {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly title?: string | undefined;
  readonly message?: string | undefined;
  readonly actions: readonly GlassAlertAction[];
  /** Optional text input field inside the alert body. */
  readonly textField?:
    | {
        readonly placeholder?: string | undefined;
        readonly value: string;
        readonly onChange: (next: string) => void;
        readonly type?: "text" | "password" | "email" | undefined;
      }
    | undefined;
}

const alertSheetGive: Give = {
  lift: 8,
  stiffness: 3800,
  inside: 0.45,
  held: [0.22, 0.56],
  free: [0.42, 0.46],
  glow: 0.25,
  glowAround: 0.65,
};

const alertButtonGive: Give = {
  lift: 6,
  stiffness: 1700,
  inside: 0.55,
  held: [0.2, 0.52],
  free: [0.38, 0.42],
  glow: 0,
  glowAround: 0,
};

function attachElastic(
  host: HTMLElement,
  give: Give,
  options?: {
    readonly skip?: (target: EventTarget | null) => boolean;
    readonly light?: (glow: Flex["light"]) => void;
  },
): () => void {
  const engine = theEngine();
  const flex = new Flex();
  const bender = new Bender(host);
  let undrive: (() => void) | undefined;
  const step = (dt: number) => {
    const moving = flex.step(dt);
    bender.apply(flex);
    options?.light?.(flex.light);
    if (!moving && !flex.held) {
      undrive?.();
      undrive = undefined;
    }
    return moving;
  };
  const stop = onDrag(host, {
    down(at, event) {
      if (host.matches(":disabled, [aria-disabled=true]")) return false;
      if (options?.skip?.(event.target)) return false;
      undrive ??= engine.drive(host);
      host.setAttribute("data-lg-pressed", "");
      flex.press(at, host.offsetWidth, host.offsetHeight, byMouse(event), give);
      engine.animate(step);
    },
    move(at) {
      flex.move(at);
      engine.animate(step);
    },
    up() {
      host.removeAttribute("data-lg-pressed");
      flex.release();
      engine.animate(step);
    },
  });
  return () => {
    host.removeAttribute("data-lg-pressed");
    stop();
    undrive?.();
  };
}

function ElasticAlertButton({
  action,
  onSelect,
}: {
  readonly action: GlassAlertAction;
  readonly onSelect: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    return attachElastic(el, alertButtonGive);
  }, []);

  return (
    <button
      ref={ref}
      type="button"
      disabled={action.disabled}
      data-lg-alert-btn=""
      data-style={action.style ?? "default"}
      onClick={onSelect}
    >
      {action.label}
    </button>
  );
}

function shouldStackActions(actions: readonly GlassAlertAction[]): boolean {
  if (actions.length !== 2) return actions.length > 2;
  const lengths = actions.map((action) => action.label.trim().length);
  return lengths.some((len) => len > 12) || lengths[0]! + lengths[1]! > 20;
}

function AlertSheet({
  title,
  message,
  titleId,
  messageId,
  actions,
  textField,
  material,
  appearance,
  radius,
  onClose,
}: {
  readonly title?: string | undefined;
  readonly message?: string | undefined;
  readonly titleId: string;
  readonly messageId: string;
  readonly actions: readonly GlassAlertAction[];
  readonly textField?: GlassAlertProps["textField"];
  readonly material: "regular" | "clear";
  readonly appearance?: Appearance | undefined;
  readonly radius: Radius;
  readonly onClose: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const surface = useSurface(host, { material, appearance, radius });
  const stacked = shouldStackActions(actions);
  const titleOnly = Boolean(title && !message && !textField);

  useLayoutEffect(() => {
    const el = host.current;
    if (!el) return;
    return attachElastic(el, alertSheetGive, {
      skip: (target) =>
        target instanceof Element && target.closest("input, textarea") !== null,
      light: (glow) => {
        if (surface.current) surface.current.glow = glow;
      },
    });
  }, [surface]);

  return (
    <OnGlass surface={surface}>
      <div
        ref={host}
        data-lg-surface=""
        data-lg-alert=""
        data-title-only={titleOnly ? "" : undefined}
      >
        {(title || message) && (
          <div data-lg-alert-header="">
            {title && (
              <h2 id={titleId} data-lg-alert-title="">
                {title}
              </h2>
            )}
            {message && (
              <p id={messageId} data-lg-alert-message="">
                {message}
              </p>
            )}
          </div>
        )}

        {textField && (
          <input
            type={textField.type ?? "text"}
            data-lg-alert-input=""
            placeholder={textField.placeholder}
            value={textField.value}
            onChange={(event) => textField.onChange(event.target.value)}
            autoFocus
          />
        )}

        <div
          data-lg-alert-actions=""
          data-count={actions.length}
          data-stacked={stacked ? "" : undefined}
        >
          {actions.map((action) => (
            <ElasticAlertButton
              key={action.id}
              action={action}
              onSelect={() => {
                action.onSelect?.();
                onClose();
              }}
            />
          ))}
        </div>
      </div>
    </OnGlass>
  );
}

/** Authentic compact iOS Liquid Glass alert dialog with elastic finger drag and capsule buttons. */
export function GlassAlert({
  open,
  onOpenChange,
  title,
  message,
  actions,
  textField,
  material = "regular",
  appearance,
  tint,
  radius = 34,
}: GlassAlertProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const titleId = useId();
  const messageId = useId();
  const [phase, setPhase] = useState<"closed" | "opening" | "open" | "closing">("closed");

  useLayoutEffect(() => {
    const el = dialogRef.current;
    if (!el) return;

    window.clearTimeout(timerRef.current);

    if (open) {
      if (!el.open) {
        el.showModal();
        if (!textField) el.focus({ preventScroll: true });
      }
      setPhase("opening");
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => setPhase("open"));
      });
      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
      };
    }

    if (el.open) {
      setPhase("closing");
      timerRef.current = window.setTimeout(() => {
        if (el.open) el.close();
        setPhase("closed");
      }, 240);
    } else {
      setPhase("closed");
    }
    return undefined;
  }, [open]);

  useLayoutEffect(() => () => window.clearTimeout(timerRef.current), []);

  const mounted = open || phase !== "closed";

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      data-lg-alert-dialog=""
      data-phase={phase}
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={message ? messageId : undefined}
      aria-label={title ? undefined : "Alert"}
      style={tint ? ({ "--lg-alert-accent": tint } as CSSProperties) : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onOpenChange(false);
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onOpenChange(false);
      }}
    >
      {mounted && (
        <AlertSheet
          title={title}
          message={message}
          titleId={titleId}
          messageId={messageId}
          actions={actions}
          textField={textField}
          material={material}
          appearance={appearance}
          radius={radius}
          onClose={() => onOpenChange(false)}
        />
      )}
    </dialog>
  );
}
