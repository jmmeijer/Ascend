import { expect, it } from "vitest";
import { buildSurface } from "./surface";

it("joins every edge twice in opposite directions, including cube corners", () => {
  const { indices, positions } = buildSurface(32, true);
  const edges = new Map<number, number>();
  const n = positions.length / 3;
  for (let i = 0; i < indices.length; i += 3)
    for (let j = 0; j < 3; j++) {
      const a = indices[i + j]!,
        b = indices[i + ((j + 1) % 3)]!;
      if (a === b || a >= n || b >= n) throw new Error("Invalid edge");
      const key = a * n + b;
      edges.set(key, (edges.get(key) ?? 0) + 1);
    }
  expect(edges.size).toBe(indices.length);
  for (const key of edges.keys())
    if (edges.get((key % n) * n + Math.floor(key / n)) !== 1)
      throw new Error("Missing reverse edge");
});
it.each([32, 128, 256])(
  "has outward shared normals and bounded elevations at %i",
  (n) => {
    const { positions: p, normals: q, peak, indices } = buildSurface(n, true);
    expect(indices.length).toBe(36 * n * n);
    expect(p.length).toBe((6 * n * n + 2) * 3);
    expect(peak).toBeGreaterThan(1.05);
    for (let i = 0; i < p.length; i += 3) {
      const r = Math.hypot(p[i]!, p[i + 1]!, p[i + 2]!);
      const len = Math.hypot(q[i]!, q[i + 1]!, q[i + 2]!);
      const dot = p[i]! * q[i]! + p[i + 1]! * q[i + 1]! + p[i + 2]! * q[i + 2]!;
      if (!(
        r >= 0.999999 &&
        r <= peak + 1e-6 &&
        dot > 0 &&
        Math.abs(len - 1) < 1e-5
      ))
        throw new Error("Bad radius or normal at " + i);
    }
  },
);
it("keeps the same colours on the smooth reference", () => {
  const a = buildSurface(32, false),
    b = buildSurface(32, true);
  expect(a.peak).toBe(1);
  expect(a.colors.every((v, i) => v === b.colors[i])).toBe(true);
});
