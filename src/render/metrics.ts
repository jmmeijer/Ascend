// Report complete, roughly one-second windows. Ignore time in hidden tabs.
export class FrameMeter {
  private start: number | undefined;
  private intervals = 0;
  private count = 0;
  private elapsed = 0;
  private minimum = Infinity;
  latest:
    | {
        fps: number;
        average: number;
        minimum: number;
        frameMs: number;
        seconds: number;
      }
    | undefined;

  pause() {
    this.start = undefined;
    this.intervals = 0;
  }
  frame(now: number) {
    if (this.start === undefined) {
      this.start = now;
      return;
    }
    this.intervals++;
    const ms = now - this.start;
    if (ms < 1000) return;
    this.count += this.intervals;
    this.elapsed += ms;
    const fps = (1000 * this.intervals) / ms;
    this.minimum = Math.min(this.minimum, fps);
    this.latest = {
      fps,
      average: (1000 * this.count) / this.elapsed,
      minimum: this.minimum,
      frameMs: ms / this.intervals,
      seconds: this.elapsed / 1000,
    };
    this.start = now;
    this.intervals = 0;
  }
}
