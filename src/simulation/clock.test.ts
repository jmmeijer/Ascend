import { expect, test } from "vitest";
import { Clock, type Stamp } from "./clock";
for (const fps of [30, 60, 120])
  test("ten seconds at " + fps + " Hz", () => {
    const trace: Stamp[] = [];
    let calls = 0;
    const clock = new Clock(
      0,
      () => ++calls,
      (t) => trace.push(t),
    );
    for (let i = 0; i <= fps * 10; i++) clock.frame((i * 1000) / fps);
    expect(clock.snapshot).toMatchObject({
      step: 600,
      state: 600,
      waterTicks: 200,
    });
    expect(trace).toEqual(
      Array.from({ length: 200 }, (_, i) => ({
        world: 1,
        terrain: 0,
        step: (i + 1) * 3,
      })),
    );
    console.log({
      fps,
      steps: calls,
      ticks: trace.length,
      first: trace[0],
      last: trace.at(-1),
    });
  });
test("four steps per frame, no hidden or paused catch-up", () => {
  const c = new Clock(
    0,
    () => 0,
    () => {},
  );
  c.frame(0);
  c.frame(1000);
  expect([c.snapshot.step, c.backlog]).toEqual([4, 56]);
  c.frame(1000);
  expect([c.snapshot.step, c.backlog]).toEqual([8, 52]);
  c.frame(1200, true);
  c.frame(90000);
  expect([c.snapshot.step, c.backlog, c.peakBacklog]).toEqual([8, 0, 56]);
  c.pause(true);
  c.frame(92000);
  c.pause(false);
  c.frame(93000);
  expect(c.snapshot.step).toBe(8);
  c.frame(93017);
  expect(c.snapshot.step).toBe(9);
});
test("ordered commands precede physics, stale work cannot cross a restore", () => {
  let value = "";
  const c = new Clock(
    value,
    () => (value += "P"),
    () => {},
  );
  const initial = c.snapshot;
  c.enqueue(() => (value += "A"));
  c.enqueue(() => (value += "B"));
  c.frame(0);
  c.frame(17);
  expect(c.snapshot.state).toBe("ABP");
  expect(initial.state).toBe("");
  expect(c.enqueue(() => {}, initial)).toBe(false);
  const restored = new Clock(
    value,
    () => value,
    () => {},
    c.snapshot,
  );
  expect(restored.enqueue(() => {}, c.snapshot)).toBe(false);
  expect(restored.enqueue(() => {}, { ...restored.snapshot, terrain: 1 })).toBe(
    false,
  );
  expect(restored.snapshot.world).toBe(2);
});
