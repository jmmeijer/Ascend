import { expect, test } from "vitest";
import { MotionTrial } from "./motion";
test("motion measures 60 seconds after warm-up including a slow final frame", () => {
  const trial = new MotionTrial();
  expect(trial.step(100).sampling).toBe(false);
  trial.step(2099);
  expect(trial.step(2100).sampling).toBe(true);
  expect(trial.frames).toEqual([]);
  for (let i = 1; i < 3000; i++)
    expect(trial.step(2100 + i * 20).done).toBe(false);
  expect(trial.step(62120).done).toBe(true);
  expect(trial.frames).toHaveLength(3000);
  expect(trial.frames.at(-1)).toBe(40);
  expect(trial.summary()["Motion duration"]).toBe("60.02 s");
});
