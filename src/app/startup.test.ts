import { test, expect } from "vitest";
import { start } from "./startup";
test("waits for the image before reporting readiness", async () => {
  const status = { textContent: "Loading", dataset: { state: "loading" } };
  const pending = start({ decode: async () => {} }, status);
  expect(status.dataset.state).toBe("loading");
  await pending;
  expect(status.dataset.state).toBe("ready");
});
test("reports unusable assets", async () => {
  const status = { textContent: "Loading", dataset: { state: "loading" } };
  await start(
    {
      decode: async () => {
        throw new Error("Invalid image");
      },
    },
    status,
  );
  expect(status.dataset.state).toBe("error");
});
