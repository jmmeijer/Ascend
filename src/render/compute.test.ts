import { test, expect } from "vitest";
import { reference, compare, probe } from "./compute";
test("compare every elevation including the last partial workgroup", () => {
  const input = reference();
  const actual = input.expected.slice();
  expect(actual).toHaveLength(257);
  expect(actual[256]).toBeGreaterThan(0);
  expect(compare(actual, input).status).toBe("Passed · 257 / 257");
  actual[0] = NaN;
  actual[256] = 0;
  const result = compare(actual, input);
  expect(result.status).toBe("Failed · 255 / 257");
  expect(result.csv.split("\n")).toHaveLength(258);
  expect(() => compare(actual.slice(1), input)).toThrow("Incomplete");
});
test("unsupported paths cannot dispatch", async () => {
  for (const gpu of [false, true]) {
    const check = probe(undefined, gpu);
    await check.run();
    expect(check.available).toBe(false);
    expect(check.result.status).toContain(gpu ? "unavailable" : "WebGL 2");
  }
});

test("partial allocation failure releases every allocated buffer", async () => {
  const original = Reflect.get(globalThis, "GPUBufferUsage");
  Object.defineProperty(globalThis, "GPUBufferUsage", {
    configurable: true,
    value: { STORAGE: 1, COPY_SRC: 2, COPY_DST: 4, MAP_READ: 8 },
  });
  try {
    let allocated = 0,
      destroyed = 0;
    const device = {
      pushErrorScope() {},
      popErrorScope() {
        return Promise.resolve(null);
      },
      createBuffer() {
        if (++allocated === 3) throw new Error("allocation failed");
        return {
          destroy() {
            destroyed++;
          },
        };
      },
    } as unknown as GPUDevice;
    const check = probe(device, true);
    await check.run();
    expect(check.result.status).toContain("allocation failed");
    expect(destroyed).toBe(2);
    check.dispose();
    expect(destroyed).toBe(2);
    expect(check.available).toBe(false);
  } finally {
    if (original === undefined)
      Reflect.deleteProperty(globalThis, "GPUBufferUsage");
    else
      Object.defineProperty(globalThis, "GPUBufferUsage", {
        configurable: true,
        value: original,
      });
  }
});
