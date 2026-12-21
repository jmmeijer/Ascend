import { pixel, type Offset } from "./disc";
import type { Point } from "./sphere";
export type Behaviour = "Centered" | "Fixed" | "Window";
export const margin = 1.5;
export const origin: Offset = [0, 0];

// Units are radii of the visible 45-degree disc. Reserve space for
// filtering around the moving crop and re-anchor before reaching the edge.
export function region(behaviour: Behaviour, focus: Point) {
  const shift = pixel(focus, true);
  const recenter =
    behaviour === "Centered" ||
    !shift ||
    Math.hypot(...shift) > (behaviour === "Window" ? 0.45 : 0.65);
  return {
    recenter,
    offset: behaviour === "Window" && !recenter ? shift! : origin,
  };
}

// Keep phase across uneven frame intervals. Never replay missed refreshes.
export class RefreshClock {
  private next = 0;
  due(now: number) {
    return now >= this.next;
  }
  advance(now: number, hz: number, reset: boolean) {
    if (!hz) {
      this.next = now;
      return;
    }
    const period = 1000 / hz;
    this.next =
      reset || now - this.next >= period ? now + period : this.next + period;
  }
}
