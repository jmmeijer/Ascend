import { test, expect } from "vitest";
import { candidates } from "./startup";
test("tries WebGPU before compatibility mode", () =>
  expect(candidates(false, true)).toEqual(["WebGPU", "WebGL 2"]));
test("does not request WebGPU if forced or unavailable", () => {
  expect(candidates(true, true)).toEqual(["WebGL 2"]);
  expect(candidates(false, false)).toEqual(["WebGL 2"]);
});
