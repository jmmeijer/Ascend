import { test, expect } from "vitest";
import { disc, pixel } from "./disc";
import { region, RefreshClock, margin, origin } from "./regional";
import { MotionTrial } from "./motion";

test("moving crop maps its centre and rim through the same shifted coordinates", () => {
  for (const shift of [origin, [0.44, 0], [-0.3, 0.3]] as const) {
    const focus = disc(shift[0], shift[1], true)!;
    const { offset, recenter } = region("Window", focus);
    expect(recenter).toBe(false);
    for (const [x, y] of [
      [0, 0],
      [1, 0],
      [0, -1],
      [-0.6, 0.8],
    ] as const) {
      const selected = disc(x, y, true, offset)!;
      const rendered = disc(
        x + offset[0],
        y + offset[1],
        true,
        undefined,
        margin,
      );
      expect(selected).toEqual(rendered);
      const xy = pixel(selected, true, offset)!;
      expect(xy[0]).toBeCloseTo(x, 10);
      expect(xy[1]).toBeCloseTo(y, 10);
    }
    expect(disc(1.01, 0, true, offset)).toBeNull();
    expect(pixel([0, 0, 1], true, offset)).toBeNull();
  }
});
test("fixed and moving anchors recenter at different limits and reject the far side", () => {
  const p = disc(0.5, 0, true)!;
  expect(region("Fixed", p)).toEqual({ recenter: false, offset: origin });
  expect(region("Window", p).recenter).toBe(true);
  expect(region("Fixed", disc(0.66, 0, true)!).recenter).toBe(true);
  expect(region("Fixed", [0, 0, 1]).recenter).toBe(true);
  expect(region("Centered", [0, 0, -1]).recenter).toBe(true);
});
test("refresh caps preserve phase and skip missed ticks", () => {
  for (const hz of [10, 15, 30, 60]) {
    const clock = new RefreshClock();
    let count = 0;
    for (let i = 0; i < 1200; i++) {
      const now = (i * 1000) / 120;
      if (clock.due(now)) clock.advance(now, hz, count++ === 0);
    }
    expect(count).toBe(hz * 10);
    clock.advance(30000, hz, false);
    expect(clock.due(30001)).toBe(false);
  }
});
test("raster cost per frame includes zeroes while refresh statistics exclude reuse", () => {
  const t = new MotionTrial();
  t.step(0);
  t.step(2000);
  t.step(2100);
  t.step(2200);
  t.rasters.push(4, 0);
  t.updates.push(4);
  expect(t.summary()).toMatchObject({
    "Raster count": "1",
    "Raster mean per frame": "2.000 ms",
    "Worst raster": "4.00 ms",
  });
});
