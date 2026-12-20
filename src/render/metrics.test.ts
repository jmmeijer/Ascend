import { test, expect } from "vitest";
import { FrameMeter } from "./metrics";
test("weights average by visible time and uses the slowest full window", () => {
  const meter = new FrameMeter();
  for (let t = 0; t <= 1000; t += 20) meter.frame(t);
  expect(meter.latest?.fps).toBe(50);
  for (let t = 1101; t <= 2010; t += 101) meter.frame(t);
  expect(meter.latest?.minimum).toBeCloseTo(10000 / 1010);
  expect(meter.latest?.average).toBeCloseTo(60000 / 2010);
  expect(meter.latest?.frameMs).toBe(101);
});
test("excludes hidden time and discards incomplete windows", () => {
  const meter = new FrameMeter();
  meter.frame(0);
  meter.frame(800);
  meter.pause();
  meter.frame(10000);
  expect(meter.latest).toBeUndefined();
  meter.frame(11000);
  expect(meter.latest?.seconds).toBe(1);
});
