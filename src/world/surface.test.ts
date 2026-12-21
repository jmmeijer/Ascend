import { expect, it } from "vitest";
import { buildSurface } from "./surface";
import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData";
import { direction, unit } from "./sphere";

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

it.each([32, 128, 256])(
  "patches seam caches and normals and restores the original grid at %i",
  (n) => {
    const s = buildSurface(n, true);
    expect(s.chunks.length).toBe(6 * (n / 32) ** 2);
    const positions = s.positions.slice(),
      heights = s.heights.slice(),
      colors = s.colors.slice(),
      normals = s.normals.slice();
    const cache = s.chunks.map((c) => c.pixels.slice());
    for (const [focus, numFaces] of [
      [unit(1, 0, -1), 2],
      [unit(1, 1, -1), 3],
      [direction("QSC", 0, 0.125, 0.25), 1],
    ] as const) {
      const { owners, tiles } = s.togglePatch(focus);
      expect(new Set([...tiles].map((t) => t.face)).size).toBe(numFaces);
      expect(owners.size).toBeLessThan(s.chunks.length);
      const reference = new Float32Array(normals.length);
      VertexData.ComputeNormals(s.positions, s.indices, reference);
      expect(reference.every((v, i) => v === s.normals[i])).toBe(true);
      expect(s.positions.some((v, i) => v !== positions[i])).toBe(true);
      for (const [i, c] of s.chunks.entries()) {
        if (!owners.has(c)) {
          if (
            !s.positions
              .subarray(3 * c.start, 3 * c.end)
              .every(
                (v, k) =>
                  v === positions[3 * c.start + k] &&
                  s.normals[3 * c.start + k] === normals[3 * c.start + k],
              )
          )
            throw new Error("Missing range");
        }
        if (!tiles.has(c) && c.pixels.some((v, k) => v !== cache[i]![k]))
          throw new Error("Unrelated tile changed");
        for (let j = 0; j < 32; j++)
          for (let x = 0; x < 32; x++) {
            const a = 6 * ((c.face * n + c.y + j) * n + c.x + x);
            const u = s.indices[a]! * 4,
              v = s.indices[a + 1]! * 4;
            for (let k = 0; k < 3; k++)
              if (
                Math.abs(
                  c.pixels[(32 * j + x) * 4 + k]! -
                    (s.colors[u + k]! + s.colors[v + k]!) * 127.5,
                ) > 0.501
              )
                throw new Error("Stale geography");
          }
      }
      expect(s.heights.some((v, i) => v !== heights[i])).toBe(true);
      s.togglePatch(unit(0, 0, 1));
      expect(s.heights.every((v, i) => v === heights[i])).toBe(true);
      expect(s.positions.every((v, i) => v === positions[i])).toBe(true);
      expect(s.normals.every((v, i) => v === normals[i])).toBe(true);
      expect(s.colors.every((v, i) => v === colors[i])).toBe(true);
      expect(
        s.chunks.every((c, i) => c.pixels.every((v, k) => v === cache[i]![k])),
      ).toBe(true);
    }
  },
  15000,
);
