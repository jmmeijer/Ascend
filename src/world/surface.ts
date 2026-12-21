import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData";
import { direction, vertexId, type Point } from "./sphere";
import { colour, relief } from "./relief";

export const chunkSize = 32;
export interface Chunk {
  face: number;
  x: number;
  y: number;
  start: number;
  end: number;
  peak: number;
  centre: Point;
  reach: number;
  pixels: Uint8ClampedArray;
}

// One index buffer retains face-row order for picking. Vertex attributes are
// contiguous by first owning chunk, including a single copy of each seam.
export function buildSurface(n: number, raised: boolean) {
  if (![32, 128, 256].includes(n)) throw new RangeError("Unsupported grid");
  const count = 6 * n * n + 2,
    side = n + 1;
  const positions = new Float32Array(count * 3),
    heights = new Float32Array(count),
    colors = new Float32Array(count * 4),
    normals = new Float32Array(count * 3),
    indices = new Uint32Array(36 * n * n);
  const grid = new Uint32Array(6 * side * side),
    source = new Uint32Array(count);
  const borders = new Map<number, number>(),
    aliases = new Map<number, number[]>();
  const chunks: Chunk[] = [];
  const across = n / chunkSize;
  const chunkAt = (f: number, i: number, j: number) =>
    chunks[
      (f * across + Math.floor(j / chunkSize)) * across +
        Math.floor(i / chunkSize)
    ]!;
  let next = 0;
  function write(k: number, lift: number) {
    const code = source[k]!,
      f = Math.floor(code / (side * side)),
      i = code % side,
      j = Math.floor(code / side) % side;
    const [x, y, z] = direction("QSC", f, (2 * i) / n - 1, (2 * j) / n - 1);
    const h = relief(x, y, z),
      height = h + lift * Math.max(0.25, 1.15 - h);
    heights[k] = height;
    const low = colour(x, y, z, height - 0.045),
      mid = colour(x, y, z, height),
      high = colour(x, y, z, height + 0.045);
    const radius = 1 + (raised ? 0.065 * Math.max(0, height) ** 1.35 : 0);
    positions[3 * k] = radius * x;
    positions[3 * k + 1] = radius * y;
    positions[3 * k + 2] = radius * z;
    for (let c = 0; c < 3; c++) {
      const shift = 16 - 8 * c;
      colors[4 * k + c] =
        (((low >> shift) & 255) +
          2 * ((mid >> shift) & 255) +
          ((high >> shift) & 255)) /
        1020;
    }
    colors[4 * k + 3] = 1;
    return radius;
  }
  const at = (f: number, i: number, j: number) => (f * side + j) * side + i;
  const cell = (f: number, i: number, j: number) => 6 * ((f * n + j) * n + i);
  for (let f = 0; f < 6; f++)
    for (let y = 0; y < n; y += chunkSize)
      for (let x = 0; x < n; x += chunkSize) {
        const start = next;
        const centre = direction(
          "QSC",
          f,
          (2 * x + chunkSize) / n - 1,
          (2 * y + chunkSize) / n - 1,
        );
        let peak = 1,
          reach = 0;
        for (let j = y; j <= y + chunkSize; j++)
          for (let i = x; i <= x + chunkSize; i++) {
            const code = at(f, i, j);
            if (grid[code]) continue;
            if (!i || !j || i === n || j === n) {
              const id = vertexId(f, i, j, n),
                known = borders.get(id);
              if (known !== undefined) {
                grid[code] = known + 1;
                const extra = aliases.get(known) ?? [];
                extra.push(code);
                aliases.set(known, extra);
                continue;
              }
              borders.set(id, next);
            }
            const k = next++;
            grid[code] = k + 1;
            source[k] = code;
            const r = write(k, 0);
            peak = Math.max(peak, r);
            const dx = positions[3 * k]! / r - centre[0],
              dy = positions[3 * k + 1]! / r - centre[1],
              dz = positions[3 * k + 2]! / r - centre[2];
            reach = Math.max(reach, dx * dx + dy * dy + dz * dz);
          }
        for (let j = y; j < y + chunkSize; j++)
          for (let i = x; i < x + chunkSize; i++) {
            const a = at(f, i, j),
              p = cell(f, i, j);
            indices[p] = grid[a]! - 1;
            indices[p + 1] = grid[a + side + 1]! - 1;
            indices[p + 2] = grid[a + 1]! - 1;
            indices[p + 3] = grid[a]! - 1;
            indices[p + 4] = grid[a + side]! - 1;
            indices[p + 5] = grid[a + side + 1]! - 1;
          }
        const chunk = {
          face: f,
          x,
          y,
          start,
          end: next,
          peak,
          centre,
          reach: Math.sqrt(reach) + 1e-6,
          pixels: new Uint8ClampedArray(chunkSize * chunkSize * 4),
        };
        chunks.push(chunk);
        paint(chunk);
      }
  if (next !== count) throw new Error("Open surface");
  VertexData.ComputeNormals(positions, indices, normals);
  // The diagonal midpoint is the displayed centre colour of each cell.
  function paint(chunk: Chunk) {
    let p = 0;
    for (let j = chunk.y; j < chunk.y + chunkSize; j++)
      for (let i = chunk.x; i < chunk.x + chunkSize; i++) {
        const a = cell(chunk.face, i, j),
          u = 4 * indices[a]!,
          v = 4 * indices[a + 1]!;
        for (let c = 0; c < 4; c++)
          chunk.pixels[p++] = 127.5 * (colors[u + c]! + colors[v + c]!);
      }
  }
  // Include cells from every incident face, even at three-way corners.
  function incident(keys: Iterable<number>, tiles?: Set<Chunk>) {
    const cells = new Set<number>();
    function visit(code: number) {
      const f = Math.floor(code / (side * side)),
        x = code % side,
        y = Math.floor(code / side) % side;
      for (let j = Math.max(0, y - 1); j <= Math.min(n - 1, y); j++)
        for (let i = Math.max(0, x - 1); i <= Math.min(n - 1, x); i++) {
          cells.add(cell(f, i, j));
          tiles?.add(chunkAt(f, i, j));
        }
    }
    for (const k of keys) {
      visit(source[k]!);
      aliases.get(k)?.forEach(visit);
    }
    return cells;
  }
  function refresh(changed: number[]) {
    const tiles = new Set<Chunk>(),
      affected = new Set<number>();
    for (const p of incident(changed, tiles))
      for (let j = 0; j < 6; j++) affected.add(indices[p + j]!);
    // One extra ring supplies unchanged triangles contributing to the normals.
    const local = new Map<number, number>(),
      xyz: number[] = [],
      triangles: number[] = [];
    for (const p of [...incident(affected)].sort((a, b) => a - b))
      for (let j = 0; j < 6; j++) {
        const k = indices[p + j]!;
        if (!local.has(k)) {
          local.set(k, xyz.length / 3);
          xyz.push(
            positions[3 * k]!,
            positions[3 * k + 1]!,
            positions[3 * k + 2]!,
          );
        }
        triangles.push(local.get(k)!);
      }
    const result = new Float32Array(xyz.length);
    VertexData.ComputeNormals(xyz, triangles, result);
    const owners = new Set<Chunk>();
    for (const k of affected) {
      const from = 3 * local.get(k)!;
      normals.set(result.subarray(from, from + 3), 3 * k);
      const code = source[k]!,
        f = Math.floor(code / (side * side)),
        i = code % side,
        j = Math.floor(code / side) % side;
      // A boundary vertex belongs to the first block that emitted it.
      owners.add(chunkAt(f, Math.max(0, i - 1), Math.max(0, j - 1)));
    }
    for (const chunk of owners) {
      let peak = 1;
      for (let k = chunk.start; k < chunk.end; k++)
        peak = Math.max(
          peak,
          Math.hypot(
            positions[3 * k]!,
            positions[3 * k + 1]!,
            positions[3 * k + 2]!,
          ),
        );
      chunk.peak = peak;
    }
    tiles.forEach(paint);
    return { tiles, owners, vertices: changed.length };
  }
  let edited: number[] = [];
  function togglePatch(p: Point) {
    if (!raised) throw new Error("Raise the surface first");
    if (edited.length) {
      const previous = edited;
      edited = [];
      for (const k of previous) write(k, 0);
      return refresh(previous);
    }
    const radius = 0.085;
    for (const c of chunks) {
      if (
        Math.hypot(c.centre[0] - p[0], c.centre[1] - p[1], c.centre[2] - p[2]) >
        radius + c.reach
      )
        continue;
      for (let k = c.start; k < c.end; k++) {
        const x = positions[3 * k]!,
          y = positions[3 * k + 1]!,
          z = positions[3 * k + 2]!,
          r = Math.hypot(x, y, z);
        const d2 =
          (x / r - p[0]) ** 2 + (y / r - p[1]) ** 2 + (z / r - p[2]) ** 2;
        if (d2 >= radius * radius) continue;
        write(k, (1 - d2 / (radius * radius)) ** 2);
        edited.push(k);
      }
    }
    return refresh(edited);
  }
  return {
    positions,
    indices,
    colors,
    heights,
    normals,
    chunks,
    togglePatch,
    get edited() {
      return edited.length > 0;
    },
    get peak() {
      return Math.max(...chunks.map((c) => c.peak));
    },
  };
}
