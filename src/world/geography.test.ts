import { test, expect } from "vitest";
import { buildGeography, geographySampler } from "./geography";
import { land, isWet } from "./relief";
import { direction, unit, type Point } from "./sphere";
const data = buildGeography();
const sample = geographySampler(data);
test("cached relief follows the six face bases including edges and corners", () => {
  expect(data.byteLength).toBe(1585176);
  expect(() => geographySampler(data.subarray(1))).toThrow();
  for (let f = 0; f < 6; f++)
    for (const u of [-1, -0.5, 0, 0.5, 1])
      for (const v of [-1, -0.25, 0, 0.25, 1]) {
        const p = direction("Normalised", f, u, v);
        expect(sample(...p)).toBe(land(p));
      }
});
test("sampled palette and wet mask agree with the reference near seams and around the sphere", () => {
  const seen = new Set<number>();
  let differences = 0,
    wetErrors = 0,
    count = 0;
  function compare(p: Point) {
    const direct = land(p),
      cached = sample(...p);
    seen.add(direct);
    if (direct !== cached) differences++;
    if (isWet(direct) !== isWet(cached)) wetErrors++;
    count++;
  }
  for (let i = 0; i < 65536; i++) {
    const y = (2 * (i + 0.5)) / 65536 - 1,
      r = Math.sqrt(1 - y * y),
      a = i * 2.399963229728653;
    compare(unit(r * Math.cos(a), y, r * Math.sin(a)));
  }
  for (let f = 0; f < 6; f++)
    for (const edge of [-1, 1])
      for (let i = -128; i <= 128; i++)
        for (const d of [0, 1e-8, -1e-8]) {
          compare(direction("Normalised", f, edge + d, i / 128));
          compare(direction("Normalised", f, i / 128, edge + d));
        }
  console.log({ count, differences, wetErrors });
  expect(seen.size).toBe(12);
  expect(wetErrors).toBe(0);
  expect(differences).toBe(0);
});
