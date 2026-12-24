/**
 * The wheel drum picker (`UIDatePicker` / `UIPickerView` wheel). Drag or scroll to spin with
 * momentum and spring snap to the nearest item, projected around a 3D cylinder.
 */

import type { Engine } from "../scene/engine";
import { onDrag, pullOf } from "../motion/drag";
import { band, clamp, Spring } from "../motion/spring";

const rowHeight = 36;
const radius = 82;
const stepAngle = 0.42;
const visibleSlots = 9;
const halfSlots = (visibleSlots - 1) / 2;

export interface WheelOptions {
  readonly count: number;
  readonly value: number;
  readonly loop: boolean;
  onChange(index: number): void;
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
  #held = false;
  #velocity = 0;
  #lastY = 0;
  #lastTime = 0;
  #startPos = 0;
  #startY = 0;
  #lastEmitted: number;
  #pull = 1;

  constructor(
    engine: Engine,
    host: HTMLElement,
    slots: readonly HTMLElement[],
    labels: readonly string[],
    options: WheelOptions,
  ) {
    this.#engine = engine;
    this.#host = host;
    this.#slots = slots;
    this.#labels = labels;
    this.options = options;
    this.#lastEmitted = options.value;
    this.#position = new Spring(options.value, [0.34, 0.92]);

    this.#stopDrag = onDrag(host, {
      down: ({ y }, event) => {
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
        this.#velocity = this.#velocity * 0.45 + instantV * 0.55;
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
          // Click/tap on a row: handled by slot click or snap nearest.
          this.#snapTo(this.#position.value);
          return;
        }
        const coast = cancelled ? 0 : (-this.#velocity * 0.14) / rowHeight;
        this.#snapTo(this.#position.value + coast);
      },
    });

    host.addEventListener(
      "wheel",
      (event) => {
        event.preventDefault();
        const step = Math.sign(event.deltaY);
        if (step === 0) return;
        this.#snapTo(Math.round(this.#position.target) + step);
      },
      { passive: false, signal: this.#abort.signal },
    );

    this.#render();
  }

  setLabels(labels: readonly string[]): void {
    this.#labels = labels;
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

  #snapTo(rawTarget: number): void {
    const { count, loop } = this.options;
    const snapped = Math.round(rawTarget);
    const target = loop ? snapped : clamp(snapped, 0, Math.max(0, count - 1));
    this.#position.to(target, [0.34, 0.92]);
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
    for (let i = 0; i < this.#slots.length; i++) {
      const slot = this.#slots[i]!;
      const virtualIndex = center + (i - halfSlots);
      const outOfBounds = !loop && (virtualIndex < 0 || virtualIndex >= count);
      if (outOfBounds) {
        slot.style.opacity = "0";
        slot.style.pointerEvents = "none";
        continue;
      }
      const delta = virtualIndex - pos;
      const theta = clamp(delta * stepAngle, -1.45, 1.45);
      const y = Math.sin(theta) * radius;
      const cosT = Math.cos(theta);
      const scale = 0.86 + 0.14 * cosT;
      const fade = Math.max(0, 1 - Math.max(0, (Math.abs(delta) - 2.1) / 1.6));
      const opacity = Math.pow(cosT, 1.55) * fade;
      const realIndex = wrap(virtualIndex, count);

      slot.textContent = this.#labels[realIndex] ?? "";
      slot.dataset["offset"] = String(virtualIndex - center);
      slot.toggleAttribute("data-selected", Math.abs(delta) < 0.45);
      slot.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) perspective(420px) rotateX(${(-theta).toFixed(3)}rad) scale(${scale.toFixed(3)})`;
      slot.style.opacity = opacity.toFixed(3);
      slot.style.pointerEvents = opacity > 0.1 ? "auto" : "none";
    }
  }

  #run(): void {
    this.#engine.animate(this.#step);
  }

  remove(): void {
    this.#stopDrag();
    this.#abort.abort();
  }
}
