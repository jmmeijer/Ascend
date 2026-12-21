export const hz = 60;
export const stepMs = 1000 / hz;
export type Stamp = Readonly<{ world: number; terrain: number; step: number }>;
export type Snapshot<T> = Stamp &
  Readonly<{ state: T; waterTicks: number; paused: boolean }>;

// All elapsed time comes from the render loop. Keep fractional steps between frames.
export class Clock<T> {
  private last: number | undefined;
  private pending = 0;
  private commands: (() => void)[] = [];
  private current: Snapshot<T>;
  peakBacklog = 0;
  constructor(
    state: T,
    private readonly advance: () => T,
    private readonly water: (tag: Stamp) => void,
    restore?: Snapshot<T>,
  ) {
    this.current = {
      world: (restore?.world ?? 0) + 1,
      terrain: restore?.terrain ?? 0,
      step: restore?.step ?? 0,
      state,
      waterTicks: restore?.waterTicks ?? 0,
      paused: restore?.paused ?? false,
    };
  }
  get snapshot() {
    return this.current;
  }
  get queued() {
    return this.commands.length;
  }
  get backlog() {
    return Math.floor(this.pending + 1e-8);
  }
  resetTime() {
    this.last = undefined;
    this.pending = 0;
  }
  pause(paused: boolean) {
    this.resetTime();
    this.current = { ...this.current, paused };
  }
  enqueue(action: () => void, tag: Stamp = this.current) {
    const { world, terrain, step, paused } = this.current;
    if (
      paused ||
      tag.world !== world ||
      tag.terrain !== terrain ||
      tag.step !== step
    )
      return false;
    this.commands.push(action);
    return true;
  }
  frame(now: number, hidden = false) {
    if (hidden || this.current.paused) {
      this.resetTime();
      return;
    }
    const elapsed = now - (this.last ?? now);
    this.last = now;
    this.pending += (Math.max(0, elapsed) * hz) / 1000;
    const count = Math.min(4, this.backlog);
    for (let i = 0; i < count; i++) {
      const { step, world, terrain, waterTicks } = this.current;
      for (const command of this.commands.splice(0)) command();
      const state = this.advance();
      const tag = { world, terrain, step: step + 1 };
      const flow = tag.step % 3 === 0;
      if (flow) this.water(tag);
      this.current = {
        ...tag,
        state,
        waterTicks: waterTicks + Number(flow),
        paused: false,
      };
      this.pending = Math.max(0, this.pending - 1);
    }
    this.peakBacklog = Math.max(this.peakBacklog, this.backlog);
  }
}
