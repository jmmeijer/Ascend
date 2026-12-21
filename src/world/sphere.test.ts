import { test, expect } from "vitest";
import {
  type Point,
  angle,
  centers,
  coverage,
  cross,
  direction,
  dot,
  locate,
  metrics,
  names,
  unit,
  vertexId,
} from "./sphere";
import { disc, pixel } from "./disc";
// Independent inverse values from PROJ 9.8.1 +proj=qsc +lat_0=0 +lon_0=0 +R=1.
test("QSC off-grid reference points", () => {
  for (const [u, v, x, y, z] of [
    [
      0.123, -0.456, 0.08249303433203585, -0.339521532385798,
      0.9369738674760855,
    ],
    [
      -0.83, 0.721, -0.5227844728705541, 0.44121632301187574,
      0.7294001310894707,
    ],
    [0.35, 0.91, 0.22163090856046616, 0.634603254721823, 0.7403772345683863],
    [
      -0.66, -0.177, -0.48265068555519747, -0.11658247335824383,
      0.8680189183645551,
    ],
  ] as const)
    expect(angle(direction("QSC", 4, u, v), [x, y, z])).toBeLessThan(1e-12);
});
test("map round trips and clipping", () => {
  for (const local of [false, true]) {
    for (const [x, y] of [
      [0, 0],
      [0.4, 0.6],
      [0.99, -0.01],
      [1, 0],
    ] as const) {
      const [a, b] = pixel(disc(x, y, local)!, local)!;
      expect(Math.hypot(a - x, b - y)).toBeLessThan(1e-10);
    }
    expect(disc(1.01, 0, local)).toBeNull();
    expect(pixel([0, 0, 1], local)).toBeNull();
  }
});
for (const n of [128, 256]) {
  test(
    "oppositely wound paired edges and canonical vertices " + n,
    () => {
      const ids = new Set<number>(),
        edges = new Set<number>(),
        corners = new Map<number, number>();
      const stride = (n + 1) ** 3;
      let pairs = 0;
      for (let f = 0; f < 6; f++)
        for (let y = 0; y <= n; y++)
          for (let x = 0; x <= n; x++) {
            const id = vertexId(f, x, y, n);
            ids.add(id);
            if ((!x || x === n) && (!y || y === n))
              corners.set(id, 1 + (corners.get(id) ?? 0));
            if (x === n || y === n) continue;
            const cell = [
              id,
              vertexId(f, x + 1, y, n),
              vertexId(f, x + 1, y + 1, n),
              vertexId(f, x, y + 1, n),
            ];
            for (let j = 0; j < 4; j++) {
              const a = cell[j]!,
                b = cell[(j + 1) % 4]!;
              if (edges.delete(b * stride + a)) pairs++;
              else edges.add(a * stride + b);
            }
          }
      expect(ids.size).toBe(6 * n * n + 2);
      expect([...corners.values()]).toEqual(Array(8).fill(3));
      expect(edges.size).toBe(0);
      expect(pairs).toBe(12 * n * n);
    },
    30000,
  );
  for (const m of names)
    test(
      m + " " + n + " geometry invariants",
      () => {
        const seams = new Map<number, Point>();
        let worst = 0;
        for (let f = 0; f < 6; f++) {
          const p = direction(m, f, 0, 0);
          expect(
            dot(p, cross(direction(m, f, 0.1, 0), direction(m, f, 0, 0.1))),
          ).toBeGreaterThan(0);
          for (let i = 0; i <= n; i++)
            for (const [x, y] of [
              [i, 0],
              [n, i],
              [i, n],
              [0, i],
              [i, (i * 71) % n],
            ] as const) {
              const id = vertexId(f, x, y, n),
                pos = direction(m, f, (x * 2) / n - 1, (y * 2) / n - 1);
              const q = locate(m, pos);
              worst = Math.max(
                worst,
                Math.abs(1 - dot(pos, pos)),
                angle(pos, direction(m, q.f, q.u, q.v)),
                angle(pos, seams.get(id) ?? pos),
              );
              seams.set(id, pos);
            }
        }
        expect(worst).toBeLessThan(1e-10);
        const data = metrics(m, n);
        expect(data.min).toBeGreaterThan(0);
        expect(data.sum).toBeCloseTo(4 * Math.PI, 9);
        const points = centers(m, n);
        let total = 0;
        for (const p of [
          unit(1, 0, 0),
          unit(1, 1, 1),
          unit(1, 1, 0),
          unit(0, 1, 0),
        ]) {
          const cap = coverage(points, data.area, p, Math.PI / 12);
          expect(Math.abs(cap.error)).toBeLessThan(0.025);
          total += cap.hits;
        }
        expect(coverage(points, data.area, [0, 0, 1], Math.PI).hits).toBe(
          6 * n * n,
        );
        console.log(m, n, {
          ratio: data.max / data.min,
          rms: data.rms,
          worst,
          total,
        });
      },
      20000,
    );
}
