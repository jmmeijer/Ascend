import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData";
import { direction, vertexId } from "./sphere";
import { colour, relief } from "./relief";

// Static M06 fixture. QSC is provisional. Negative heights tint the sea,
// which stays at the reference radius until the hydrology milestones.
export function buildSurface(n: number, raised: boolean) {
  if (![32, 128, 256].includes(n)) throw new RangeError("Unsupported grid");
  const count = 6 * n * n + 2;
  const positions = new Float32Array(count * 3),
    colors = new Float32Array(count * 4),
    normals = new Float32Array(count * 3),
    indices = new Uint32Array(36 * n * n);
  const borders = new Map<number, number>();
  const side = n + 1,
    face = new Uint32Array(side * side);
  let next = 0,
    cursor = 0,
    peak = 1;
  for (let f = 0; f < 6; f++) {
    for (let j = 0; j <= n; j++)
      for (let i = 0; i <= n; i++) {
        const offset = j * side + i;
        if (!i || !j || i === n || j === n) {
          const id = vertexId(f, i, j, n),
            known = borders.get(id);
          if (known !== undefined) {
            face[offset] = known;
            continue;
          }
          borders.set(id, next);
        }
        const k = next++;
        face[offset] = k;
        const [x, y, z] = direction("QSC", f, (2 * i) / n - 1, (2 * j) / n - 1);
        const h = relief(x, y, z),
          // Blend palette bands across a small height range, independent of detail.
          low = colour(x, y, z, h - 0.045),
          mid = colour(x, y, z, h),
          high = colour(x, y, z, h + 0.045);
        const radius = 1 + (raised ? 0.065 * Math.max(0, h) ** 1.35 : 0);
        peak = Math.max(peak, radius);
        positions[3 * k] = radius * x;
        positions[3 * k + 1] = radius * y;
        positions[3 * k + 2] = radius * z;
        for (let channel = 0; channel < 3; channel++) {
          const shift = 16 - 8 * channel;
          colors[4 * k + channel] =
            (((low >> shift) & 255) +
              2 * ((mid >> shift) & 255) +
              ((high >> shift) & 255)) /
            1020;
        }
        colors[4 * k + 3] = 1;
      }
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const a = j * side + i;
        indices[cursor++] = face[a]!;
        indices[cursor++] = face[a + side + 1]!;
        indices[cursor++] = face[a + 1]!;
        indices[cursor++] = face[a]!;
        indices[cursor++] = face[a + side]!;
        indices[cursor++] = face[a + side + 1]!;
      }
  }
  if (next !== count) throw new Error("Open surface");
  // Accumulate across all six faces before lighting shared corners.
  VertexData.ComputeNormals(positions, indices, normals);
  return { positions, indices, colors, normals, peak };
}
