/**
 * The wheel drum picker (`UIDatePicker` / `UIPickerView` wheel). Drag or scroll to spin with
 * momentum and spring snap to the nearest item, projected around a 3D cylinder.
 */

import type { Engine } from "../scene/engine";
import { onDrag, pullOf } from "../motion/drag";
import { band, clamp, Spring } from "../motion/spring";

const rowHeight = 40;
const radius = 106;
const stepAngle = 0.345;
export const wheelVisibleSlots = 11;
const halfSlots = (wheelVisibleSlots - 1) / 2;

export interface WheelOptions {
  readonly count: number;
  readonly value: number;
  readonly loop: boolean;
  onChange(index: number): void;
  /** Called only when a slot's mapped real item index changes (for custom React row content). */
  onSlotItemsChange?(indices: readonly number[]): void;
}

function wrap(index: number, count: number): number {
  return ((index % count) + count) % count;
}

export class WheelMotion {
  readonly #engine: Engine;
  readonly #host: HTMLElement;
  readonly #slots: readonly HTMLElement[];
  readonly #position: Spring;
  readonly #stopDrag: () => void;
  readonly #abort = new AbortController();
  options: WheelOptions;
  #labels: readonly string[];
  #customContent: boolean;
  #held = false;
  #velocity = 0;
  #lastY = 0;
  #lastTime = 0;
  #startPos = 0;
  #startY = 0;
  #lastEmitted: number;
  #lastCenter: number | null = null;
  #lastCount = -1;
  #lastLoop: boolean | null = null;
  #pull = 1;

  #wheelAccum = 0;
  #wheelSnapTimer: number | undefined;

  constructor(
    engine: Engine,
    host: HTMLElement,
    slots: readonly HTMLElement[],
    labels: readonly string[],
    options: WheelOptions,
    customContent = false,
  ) {
    this.#engine = engine;
    this.#host = host;
    this.#slots = slots;
    this.#labels = labels;
    this.options = options;
    this.#customContent = customContent;
    this.#lastEmitted = options.value;
    this.#position = new Spring(options.value, [0.34, 0.92]);

    this.#stopDrag = onDrag(host, {
      down: ({ y }, event) => {
        window.clearTimeout(this.#wheelSnapTimer);
        this.#wheelAccum = 0;
        this.#held = true;
        this.#pull = pullOf(event);
        this.#startPos = this.#position.value;
        this.#startY = y;
        this.#lastY = y;
        this.#lastTime = performance.now();
        this.#velocity = 0;
        this.#host.setAttribute("data-lg-wheel-held", "");
      },
      move: ({ y }) => {
        const now = performance.now();
        const dt = Math.max(now - this.#lastTime, 4) / 1000;
        const instantV = (y - this.#lastY) / dt;
        this.#velocity = this.#velocity * 0.42 + instantV * 0.58;
        this.#lastY = y;
        this.#lastTime = now;

        const raw = this.#startPos - (y - this.#startY) / rowHeight;
        const clamped = this.options.loop
          ? raw
          : clamp(raw, 0, Math.max(0, this.options.count - 1));
        const limited = this.options.loop
          ? raw
          : clamped + band((raw - clamped) * rowHeight, this.#pull) / rowHeight;
        this.#position.jump(limited);
        this.#emitNearest();
        this.#run();
      },
      up: (_at, cancelled) => {
        this.#held = false;
        this.#host.removeAttribute("data-lg-wheel-held");
        const moved = Math.abs(this.#lastY - this.#startY) > 4;
        if (!moved && !cancelled) {
          this.#snapTo(this.#position.value);
          return;
        }
        const stale = performance.now() - this.#lastTime > 75;
        const flickV = cancelled || stale ? 0 : clamp(this.#velocity, -3200, 3200);
        const coast = (-flickV * 0.21) / rowHeight;
        this.#snapTo(this.#position.value + coast, Math.abs(coast) > 1.5 ? [0.4, 0.95] : [0.34, 0.92]);
      },
    });

    host.addEventListener(
      "wheel",
      (event) => {
        event.preventDefault();
        if (this.#held) return;
        const { count, loop } = this.options;
        if (count <= 0) return;

        // Discrete mouse-wheel notch (deltaMode === 1 or single large tick) steps 1 clean row.
        const isNotch = event.deltaMode === 1 || (Number.isInteger(event.deltaY) && Math.abs(event.deltaY) >= 48);
        if (isNotch) {
          this.#wheelAccum = 0;
          window.clearTimeout(this.#wheelSnapTimer);
          const step = Math.sign(event.deltaY);
          if (step !== 0) this.#snapTo(Math.round(this.#position.target) + step);
          return;
        }

        // Trackpad smooth accumulation.
        this.#wheelAccum += event.deltaY;
        const deltaRows = this.#wheelAccum / rowHeight;
        if (Math.abs(deltaRows) < 0.02) return;
        this.#wheelAccum -= deltaRows * rowHeight;

        const nextRaw = this.#position.value + deltaRows;
        const limited = loop ? nextRaw : clamp(nextRaw, -0.35, count - 0.65);
        this.#position.jump(limited);
        this.#emitNearest();
        this.#run();

        window.clearTimeout(this.#wheelSnapTimer);
        this.#wheelSnapTimer = window.setTimeout(() => {
          if (!this.#held) this.#snapTo(this.#position.value);
        }, 95);
      },
      { passive: false, signal: this.#abort.signal },
    );

    host.addEventListener(
      "keydown",
      (event) => {
        const { count, loop } = this.options;
        if (count <= 0) return;
        let delta = 0;
        if (event.key === "ArrowUp") delta = -1;
        else if (event.key === "ArrowDown") delta = 1;
        else if (event.key === "PageUp") delta = -5;
        else if (event.key === "PageDown") delta = 5;
        else if (event.key === "Home" && !loop) {
          event.preventDefault();
          this.#snapTo(0);
          return;
        } else if (event.key === "End" && !loop) {
          event.preventDefault();
          this.#snapTo(count - 1);
          return;
        }
        if (delta !== 0) {
          event.preventDefault();
          this.#snapTo(Math.round(this.#position.target) + delta);
        }
      },
      { signal: this.#abort.signal },
    );

    this.#render();
  }

  setCustomContent(custom: boolean): void {
    this.#customContent = custom;
    this.#lastCenter = null;
    this.#render();
  }

  setLabels(labels: readonly string[]): void {
    this.#labels = labels;
    this.#lastCenter = null;
    this.#render();
  }

  set(index: number): void {
    if (this.#held) return;
    const current = this.#nearestVirtual(index);
    if (Math.abs(current - this.#position.target) < 1e-3) return;
    this.#lastEmitted = index;
    this.#position.to(current, [0.34, 0.92]);
    this.#run();
  }

  jump(index: number): void {
    this.#lastEmitted = index;
    this.#position.jump(clamp(index, 0, Math.max(0, this.options.count - 1)));
    this.#lastCenter = null;
    this.#render();
  }

  selectSlotOffset(offsetFromCenter: number): void {
    const center = Math.round(this.#position.value);
    this.#snapTo(center + offsetFromCenter);
  }

  #nearestVirtual(targetMod: number): number {
    const { count, loop } = this.options;
    if (!loop || count <= 0) return clamp(targetMod, 0, Math.max(0, count - 1));
    const current = this.#position.value;
    const base = Math.round(current);
    const curMod = wrap(base, count);
    let diff = targetMod - curMod;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    return base + diff;
  }

  #snapTo(rawTarget: number, response: readonly [number, number] = [0.34, 0.92]): void {
    const { count, loop } = this.options;
    const snapped = Math.round(rawTarget);
    const target = loop ? snapped : clamp(snapped, 0, Math.max(0, count - 1));
    this.#position.to(target, response);
    this.#emit(wrap(target, Math.max(1, count)));
    this.#run();
  }

  #emitNearest(): void {
    const { count, loop } = this.options;
    if (count <= 0) return;
    const rounded = Math.round(this.#position.value);
    const idx = loop ? wrap(rounded, count) : clamp(rounded, 0, count - 1);
    this.#emit(idx);
  }

  #emit(index: number): void {
    if (index === this.#lastEmitted) return;
    this.#lastEmitted = index;
    this.options.onChange(index);
  }

  readonly #step = (dt: number): boolean => {
    const moving = this.#position.step(dt, 1e-3);
    this.#render();
    if (!moving && !this.#held) this.#emitNearest();
    return moving;
  };

  #render(): void {
    const { count, loop } = this.options;
    if (count <= 0) return;
    const pos = this.#position.value;
    const center = Math.round(pos);
    const slotMapChanged =
      this.#lastCenter !== center || this.#lastCount !== count || this.#lastLoop !== loop;
    const mappedIndices: number[] | null =
      this.#customContent && slotMapChanged && this.options.onSlotItemsChange
        ? new Array<number>(this.#slots.length)
        : null;

    for (let i = 0; i < this.#slots.length; i++) {
      const slot = this.#slots[i]!;
      const virtualIndex = center + (i - halfSlots);
      const outOfBounds = !loop && (virtualIndex < 0 || virtualIndex >= count);
      if (outOfBounds) {
        if (mappedIndices) mappedIndices[i] = -1;
        slot.style.opacity = "0";
        slot.style.pointerEvents = "none";
        continue;
      }
      const delta = virtualIndex - pos;
      const theta = clamp(delta * stepAngle, -1.48, 1.48);
      const y = Math.sin(theta) * radius;
      const cosT = Math.cos(theta);
      const scale = 0.84 + 0.16 * cosT;
      const fade = Math.max(0, 1 - Math.max(0, (Math.abs(delta) - 2.2) / 2.2));
      const opacity = Math.pow(cosT, 1.7) * fade;
      const realIndex = wrap(virtualIndex, count);

      if (mappedIndices) {
        mappedIndices[i] = realIndex;
      } else if (!this.#customContent) {
        slot.textContent = this.#labels[realIndex] ?? "";
      }

      slot.dataset["offset"] = String(virtualIndex - center);
      slot.toggleAttribute("data-selected", Math.abs(delta) < 0.45);
      slot.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) perspective(460px) rotateX(${(-theta).toFixed(3)}rad) scale(${scale.toFixed(3)})`;
      slot.style.opacity = opacity.toFixed(3);
      slot.style.pointerEvents = opacity > 0.08 ? "auto" : "none";
    }

    if (slotMapChanged) {
      this.#lastCenter = center;
      this.#lastCount = count;
      this.#lastLoop = loop;
      if (mappedIndices) this.options.onSlotItemsChange?.(mappedIndices);
    }
  }

  #run(): void {
    this.#engine.animate(this.#step);
  }

  remove(): void {
    window.clearTimeout(this.#wheelSnapTimer);
    this.#stopDrag();
    this.#abort.abort();
  }
}
