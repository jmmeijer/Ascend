import { locate, type Point } from "./sphere";
import type { buildSurface } from "./surface";

// Interpolate the displayed grid, including its diagonal, instead of sampling
// fine relief beneath a coarse mesh. Directions must be unit vectors.
export function groundRadius(data: ReturnType<typeof buildSurface>, p: Point) {
  const n = Math.sqrt(data.indices.length / 36);
  const { f, u, v } = locate("QSC", p);
  const x = ((u + 1) * n) / 2,
    y = ((v + 1) * n) / 2;
  const i = Math.max(0, Math.min(n - 1, Math.floor(x))),
    j = Math.max(0, Math.min(n - 1, Math.floor(y)));
  const a = x - i,
    b = y - j,
    cell = 6 * ((f * n + j) * n + i);
  const dotAt = (corner: number) => {
    const k = data.indices[cell + corner]! * 3;
    return (
      p[0] * data.positions[k]! +
      p[1] * data.positions[k + 1]! +
      p[2] * data.positions[k + 2]!
    );
  };
  return (
    dotAt(0) * (1 - Math.max(a, b)) +
    dotAt(1) * Math.min(a, b) +
    dotAt(a > b ? 2 : 4) * Math.abs(a - b)
  );
}
