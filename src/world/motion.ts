import { percentile } from "./trial";

// Sample intervals between actual render callbacks. Skip the warm-up interval
// that straddles the boundary and keep the last interval even if it runs long.
export class MotionTrial {
  readonly frames: number[] = [];
  readonly overlays: number[] = [];
  readonly maps: number[] = [];
  readonly updates: number[] = [];
  readonly rasters: number[] = [];
  private start?: number;
  private last?: number;
  private measured = 0;
  step(now: number) {
    this.start ??= now;
    const elapsed = now - this.start;
    if (elapsed >= 2000) {
      if (this.last !== undefined) {
        this.frames.push(now - this.last);
        this.measured += now - this.last;
      }
      this.last = now;
    }
    return {
      yaw: (elapsed * Math.PI) / 15000,
      remaining: Math.ceil((60000 - this.measured) / 1000),
      sampling: this.last !== undefined,
      done: this.measured >= 60000,
    };
  }
  summary() {
    const avg = (values: number[]) =>
      (values.reduce((a, b) => a + b, 0) / this.frames.length).toFixed(3) +
      " ms";
    return {
      "Raster count": String(this.updates.length),
      "Raster rate":
        ((1000 * this.updates.length) / this.measured).toFixed(2) + " Hz",
      "Raster mean per frame": avg(this.rasters),
      "Map mean per frame": avg(this.maps),
      "Worst raster": this.updates.length
        ? percentile(this.updates, 1).toFixed(2) + " ms"
        : "—",
      "Motion duration": (this.measured / 1000).toFixed(2) + " s",
      "Motion frames": String(this.frames.length),
      "Motion FPS": percentile(
        this.frames.map((ms) => 1000 / ms),
        0.5,
      ).toFixed(1),
      "Mean motion FPS": ((1000 * this.frames.length) / this.measured).toFixed(
        1,
      ),
      "Motion p99": percentile(this.frames, 0.99).toFixed(2) + " ms",
      "Over 20 ms":
        (
          (100 * this.frames.filter((t) => t > 20).length) /
          this.frames.length
        ).toFixed(1) + "%",
    };
  }
}
