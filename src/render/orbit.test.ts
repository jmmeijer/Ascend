import { expect, it } from "vitest";
import { pairChange, approach, clearPitch } from "./orbit";
const finger = (clientX: number, clientY: number) => ({ clientX, clientY });
const zero = finger(0, 0);
it("combines a clockwise twist and pinch independent of translation", () => {
  const change = pairChange(
    zero,
    finger(50, 0),
    finger(20, 30),
    finger(20, 105),
  );
  expect(change.twist).toBeCloseTo(-Math.PI / 2);
  expect(change.ratio).toBe(1.5);
});
it("takes the short arc across the angle boundary and ignores coincident fingers", () => {
  expect(
    pairChange(zero, finger(-100, 1), zero, finger(-100, -1)).twist,
  ).toBeCloseTo(-0.02);
  expect(pairChange(zero, zero, zero, finger(100, 0))).toEqual({
    twist: 0,
    ratio: 1,
  });
});
it("keeps orbit overhead, then reaches the requested tilt over clear ground", () => {
  expect(approach(1)).toBe(0);
  expect(approach(15)).toBe(0.5);
  expect(approach(96)).toBe(1);
  expect(clearPitch(1.3, 0.04, 1, () => 1)).toBe(1.3);
});
it("lifts the sight line to clear an intervening ridge", () => {
  const angle = clearPitch(
    1.3,
    0.05,
    1,
    (y) => 1 + Math.min(0.02, Math.abs(y) * 0.9),
  );
  expect(angle).toBeGreaterThan(0.6);
  expect(angle).toBeLessThan(0.85);
});
