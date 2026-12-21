import { type Point, unit } from "./sphere";
export const localRadius = Math.PI / 4;
// View space looks toward +Z. The front of the sphere is at -Z.
export function disc(x: number, y: number, local: boolean): Point | null {
  const r = Math.hypot(x, y);
  if (r > 1) return null;
  if (!local || !r) return [x, y, -Math.sqrt(Math.max(0, 1 - r * r))];
  const s = Math.sin(r * localRadius) / r;
  return [x * s, y * s, -Math.cos(r * localRadius)];
}
export function pixel([x, y, z]: Point, local: boolean) {
  if (z > 0 || (local && -z < Math.cos(localRadius) - 1e-12)) return null;
  const r = Math.hypot(x, y),
    s = local && r ? Math.atan2(r, -z) / (localRadius * r) : 1;
  return [x * s, y * s] as const;
}
export function ring(center: Point, radius: number) {
  const [x, y, z] = center;
  const a = Math.abs(y) < 0.95 ? unit(-z, 0, x) : unit(0, z, -y);
  const b: Point = [
    y * a[2] - z * a[1],
    z * a[0] - x * a[2],
    x * a[1] - y * a[0],
  ];
  const s = Math.sin(radius),
    c = Math.cos(radius);
  return Array.from({ length: 97 }, (_, i) => {
    const t = (i * Math.PI) / 48,
      u = s * Math.cos(t),
      v = s * Math.sin(t);
    return [
      x * c + a[0] * u + b[0] * v,
      y * c + a[1] * u + b[1] * v,
      z * c + a[2] * u + b[2] * v,
    ] as Point;
  });
}
