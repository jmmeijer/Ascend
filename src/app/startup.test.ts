import { test, expect } from "vitest";
import { candidates, webGPUFailure } from "./startup";
test("tries WebGPU before compatibility mode", () =>
  expect(candidates(false, true)).toEqual(["WebGPU", "WebGL 2"]));
test("does not request WebGPU if forced or unavailable", () => {
  expect(candidates(true, true)).toEqual(["WebGL 2"]);
  expect(candidates(false, false)).toEqual(["WebGL 2"]);
});
test("reports only an observed failure category", () => {
  expect(
    webGPUFailure(
      "Could not retrieve a WebGPU adapter (adapter is null or undefined).",
    ),
  ).toBe("No adapter returned");
  expect(webGPUFailure(new Error("device denied"))).toBe(
    "Device initialisation failed",
  );
  expect(webGPUFailure(new Error("private data"))).toBe(
    "Initialisation failed",
  );
});
