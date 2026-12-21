import { type Mapping, direction, metrics, centers } from "../world/sphere";
import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData";
import type { Mesh } from "@babylonjs/core/Meshes/mesh";

import { land } from "../world/relief";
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
    positions,
  };
}
