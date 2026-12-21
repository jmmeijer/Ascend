import {
  type Mapping,
  type Point,
  direction,
  metrics,
  centers,
} from "../world/sphere";
import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData";
import type { Mesh } from "@babylonjs/core/Meshes/mesh";

// Fixed synthetic geography in world space. Colour thresholds also define the wet mask.
const palette = [
  0x072541, 0x0b4367, 0x096988, 0x19a6ac, 0x67d9c5, 0xffdb87, 0x8abc56,
  0x379459, 0x17684b, 0x8e7958, 0xd1ad78, 0xfff0ce,
];
const { sin, cos } = Math;
export function land([x, y, z]: Point) {
  const u = x + 0.09 * sin(8 * y + 5 * z),
    v = y + 0.08 * sin(11 * z - 5 * x);
  const h =
    0.7 * sin(6 * u + 2 * z) * cos(5 * v - 3 * z) +
    0.46 * cos(9 * u + 6 * v + 4 * z) +
    0.18 * sin(20 * u - 18 * v + 6 * z) +
    0.1 * cos(48 * v + 40 * x - 16 * z) +
    0.05 * sin(93 * x - 52 * y + 43 * z);
  const i =
    Math.abs(y) > 0.94 + 0.03 * sin(14 * x + 8 * z)
      ? 11
      : h < -0.66
        ? 0
        : h < -0.3
          ? 1
          : h < -0.12
            ? 2
            : h < -0.04
              ? 3
              : h < 0
                ? 4
                : h < 0.075
                  ? 5
                  : h < 0.23
                    ? 6
                    : h < 0.46
                      ? 7
                      : h < 0.64
                        ? 8
                        : h < 0.81
                          ? 9
                          : h < 1
                            ? 10
                            : 11;
  return palette[i]!;
}
function heat(delta: number) {
  const strength = Math.min(1, Math.sqrt(Math.abs(delta) / 0.25));
  const a = delta < 0 ? [27, 167, 213] : [248, 124, 62];
  return (
    (Math.round(30 + (a[0]! - 30) * strength) << 16) |
    (Math.round(59 + (a[1]! - 59) * strength) << 8) |
    Math.round(74 + (a[2]! - 74) * strength)
  );
}
export function geometry(m: Mapping, n: number) {
  const start = performance.now();
  const stats = metrics(m, n);
  const points = centers(m, n);
  const side = n + 1,
    count = 6 * side * side;
  const positions = new Float32Array(count * 3),
    colors = new Float32Array(count * 4),
    indices = new Uint32Array(36 * n * n);
  const paint = new Uint32Array(count);
  let k = 0,
    idx = 0;
  for (let f = 0; f < 6; f++)
    for (let y = 0; y <= n; y++)
      for (let x = 0; x <= n; x++, k++) {
        const p = direction(m, f, (x * 2) / n - 1, (y * 2) / n - 1);
        positions.set(p, 3 * k);
        paint[k] = land(p);
        if (x === n || y === n) continue;
        indices[idx++] = k;
        indices[idx++] = k + side + 1;
        indices[idx++] = k + 1;
        indices[idx++] = k;
        indices[idx++] = k + side;
        indices[idx++] = k + side + 1;
      }
  const data = new VertexData();
  data.positions = positions;
  data.normals = positions;
  data.indices = indices;
  data.colors = colors;
  const build = performance.now() - start;
  function tint(heatmap: boolean) {
    for (let f = 0; f < 6; f++)
      for (let y = 0; y <= n; y++)
        for (let x = 0; x <= n; x++) {
          const i = f * side * side + y * side + x;
          const error =
            stats.area[Math.min(y, n - 1) * n + Math.min(x, n - 1)]! /
              stats.mean -
            1;
          const rgb = heatmap ? heat(error) : paint[i]!;
          colors[i * 4] = (rgb >> 16) / 255;
          colors[i * 4 + 1] = ((rgb >> 8) & 255) / 255;
          colors[i * 4 + 2] = (rgb & 255) / 255;
          colors[i * 4 + 3] = 1;
        }
  }
  return {
    m,
    n,
    stats,
    points,
    build,
    bytes: [positions, colors, indices, paint, points, stats.area].reduce(
      (s, a) => s + a.byteLength,
      0,
    ),
    apply(target: Mesh, heatmap: boolean) {
      tint(heatmap);
      data.applyToMesh(target, true);
    },
    recolor(target: Mesh, heatmap: boolean) {
      tint(heatmap);
      target.updateVerticesData("color", colors);
    },
    at(f: number, x: number, y: number): Point {
      const i = 3 * (f * side * side + y * side + x);
      return [positions[i]!, positions[i + 1]!, positions[i + 2]!];
    },
  };
}
