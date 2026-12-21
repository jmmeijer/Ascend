import {
  type Mapping,
  type Point,
  locate,
  unit,
  direction,
  angle,
} from "./sphere";
import { disc, pixel, type Offset } from "./disc";

export function percentile(samples: number[], fraction: number) {
  const sorted = [...samples].sort((a, b) => a - b);
  return sorted[Math.ceil(sorted.length * fraction) - 1]!;
}

// Precompute identical sample directions for every projection.
export function trial(mapping: Mapping, local: boolean, offset?: Offset) {
  let seed = 5;
  const rnd = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 2147483648 - 1;
  };
  const count = 4096;
  const scattered = Array.from({ length: count }, () =>
    unit(rnd(), rnd(), rnd()),
  );
  const track = Array.from({ length: count }, (_, i) =>
    unit((i / count) * 2 - 1, 0.38, -1),
  );
  const points = Array.from(
    { length: count },
    () => [rnd() * 0.7, rnd() * 0.7] as const,
  );
  const samples: Record<string, number[]> = {};
  let checksum = 0,
    error = 0,
    discError = 0;
  for (const p of scattered) {
    const q = locate(mapping, p);
    error = Math.max(error, angle(p, direction(mapping, q.f, q.u, q.v)));
  }
  for (const [x, y] of points) {
    const [a, b] = pixel(disc(x, y, local, offset)!, local, offset)!;
    discError = Math.max(discError, Math.hypot(x - a, y - b));
  }
  function timed(label: string, fn: () => void) {
    const start = performance.now();
    fn();
    (samples[label] ??= []).push(performance.now() - start);
  }
  function inverse(p: Point) {
    const q = locate(mapping, p);
    checksum += q.u + q.v + q.f;
  }
  return {
    samples,
    count,
    error,
    discError,
    get checksum() {
      return checksum;
    },
    run(transform: (p: Point) => Point) {
      timed("Scattered", () => {
        for (const p of scattered) inverse(p);
      });
      timed("Coherent", () => {
        for (const p of track) inverse(p);
      });
      timed("Disc picks", () => {
        for (const [x, y] of points)
          inverse(transform(disc(x, y, local, offset)!));
      });
      timed("Markers", () => {
        for (const p of scattered)
          checksum += pixel(transform(p), local, offset)?.[0] ?? 0;
      });
    },
  };
}
