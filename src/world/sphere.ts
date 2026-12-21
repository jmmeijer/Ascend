export type Point = [number, number, number];
export const names = ["QSC", "Sigmoid", "Equiangular", "Normalised"] as const;
export type Mapping = (typeof names)[number];
export const faces = ["+X", "−X", "+Y", "−Y", "+Z", "−Z"];
export const unit = (x: number, y: number, z: number): Point => {
  const s = 1 / Math.sqrt(x * x + y * y + z * z);
  return [x * s, y * s, z * s];
};
export const dot = (a: Point, b: Point) =>
  a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Point, b: Point): Point => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const angle = (a: Point, b: Point) =>
  Math.atan2(Math.hypot(...cross(a, b)), dot(a, b));

// Oriented face bases. Integer cube coordinates also identify shared vertices.
export function orient(face: number, x: number, y: number, z: number): Point {
  switch (face) {
    case 0:
      return [z, y, -x];
    case 1:
      return [-z, y, x];
    case 2:
      return [x, z, -y];
    case 3:
      return [x, -z, y];
    case 4:
      return [x, y, z];
    case 5:
      return [-x, y, -z];
    default:
      throw new Error("Invalid face");
  }
}
export function vertexId(face: number, i: number, j: number, n: number) {
  const [x, y, z] = orient(face, 2 * i - n, 2 * j - n, n);
  return (((x + n) / 2) * (n + 1) + (y + n) / 2) * (n + 1) + (z + n) / 2;
}
const c = 0.87 ** 2;
function warp(m: Mapping, u: number) {
  if (m === "Sigmoid") return u / Math.sqrt(1 + c * (1 - u * u));
  if (m === "Equiangular") return Math.tan((Math.PI * u) / 4);
  return u;
}
function unwarp(m: Mapping, u: number) {
  if (m === "Sigmoid") return u * Math.sqrt((1 + c) / (1 + c * u * u));
  if (m === "Equiangular") return (Math.atan(u) * 4) / Math.PI;
  return u;
}
// Spherical QSC, reduced to one symmetric sector. Keep 1-cos(phi)
// separately to avoid cancellation near the centre of a face.
export function direction(
  m: Mapping,
  face: number,
  u: number,
  v: number,
): Point {
  if (m !== "QSC") return orient(face, ...unit(warp(m, u), warp(m, v), 1));
  const swap = Math.abs(v) > Math.abs(u),
    a = swap ? v : u,
    b = swap ? u : v;
  if (!a) return orient(face, 0, 0, 1);
  const t = ((Math.PI / 12) * b) / a,
    p = Math.sin(t),
    q = Math.cos(t) - Math.SQRT1_2;
  const h = a * a * (1 - q / Math.sqrt(2 * q * q + p * p));
  const k = Math.sign(a) * Math.sqrt((h * (2 - h)) / (p * p + q * q));
  return orient(face, k * (swap ? p : q), k * (swap ? q : p), 1 - h);
}
export function locate(m: Mapping, [x, y, z]: Point) {
  const ax = Math.abs(x),
    ay = Math.abs(y),
    az = Math.abs(z);
  const f =
    ax >= ay && ax >= az
      ? x >= 0
        ? 0
        : 1
      : ay >= az
        ? y >= 0
          ? 2
          : 3
        : z >= 0
          ? 4
          : 5;
  const [u, v, w] = orient([1, 0, 3, 2, 4, 5][f]!, x, y, z);
  if (m !== "QSC") return { f, u: unwarp(m, u / w), v: unwarp(m, v / w) };
  const swap = Math.abs(v) > Math.abs(u),
    a = swap ? v : u,
    b = swap ? u : v;
  if (!a) return { f, u: 0, v: 0 };
  const r = Math.sqrt(a * a + b * b),
    co = Math.abs(a) / r;
  const s =
    Math.sign(a) *
    Math.sqrt((r * r) / (1 + w) / (1 - co / Math.sqrt(1 + co * co)));
  const t =
    ((s * 12) / Math.PI) *
    (Math.atan(b / a) - Math.asin(((Math.sign(a) * b) / r) * Math.SQRT1_2));
  return { f, u: swap ? t : s, v: swap ? s : t };
}

function triangle(a: Point, b: Point, c: Point) {
  return (
    2 * Math.atan2(dot(a, cross(b, c)), 1 + dot(a, b) + dot(b, c) + dot(c, a))
  );
}
// All six faces are rotations. Calculate intrinsic metrics once.
export function metrics(m: Mapping, n: number) {
  const area = new Float64Array(n * n),
    mean = (2 * Math.PI) / (3 * n * n);
  let min = Infinity,
    max = 0,
    sum = 0,
    squares = 0,
    short = Infinity,
    long = 0,
    aspect = 1,
    skew = 0,
    worst = 0;
  const row = (j: number) =>
    Array.from({ length: n + 1 }, (_, i) =>
      direction(m, 4, (2 * i) / n - 1, (2 * j) / n - 1),
    );
  let prev = row(0);
  for (let j = 0; j < n; j++) {
    const next = row(j + 1);
    for (let i = 0; i < n; i++) {
      const a = prev[i]!,
        b = prev[i + 1]!,
        c = next[i + 1]!,
        d = next[i]!;
      const k = j * n + i;
      const size = triangle(a, b, c) + triangle(a, c, d);
      area[k] = size;
      const delta = size / mean - 1;
      if (Math.abs(delta) > Math.abs((area[worst] ?? size) / mean - 1))
        worst = k;
      min = Math.min(min, size);
      max = Math.max(max, size);
      sum += size;
      squares += delta * delta;
      const ab = angle(a, b),
        ad = angle(a, d),
        bc = angle(b, c),
        cd = angle(c, d);
      const small = Math.min(ab, ad, bc, cd),
        large = Math.max(ab, ad, bc, cd);
      short = Math.min(short, small);
      long = Math.max(long, large);
      aspect = Math.max(aspect, large / small);
      skew = Math.max(
        skew,
        Math.abs(Math.PI / 2 - angle(cross(a, b), cross(a, d))),
      );
    }
    prev = next;
  }
  return {
    area,
    mean,
    min,
    max,
    sum: sum * 6,
    rms: Math.sqrt(squares) / n,
    short,
    long,
    aspect,
    skew,
    worst,
  };
}
export function centers(m: Mapping, n: number) {
  const out = new Float64Array(n * n * 18);
  let k = 0;
  for (let f = 0; f < 6; f++)
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const p = direction(m, f, (2 * i + 1) / n - 1, (2 * j + 1) / n - 1);
        out[k++] = p[0];
        out[k++] = p[1];
        out[k++] = p[2];
      }
  return out;
}
export function coverage(
  points: Float64Array,
  area: Float64Array,
  p: Point,
  radius: number,
) {
  const limit = Math.cos(radius);
  let hits = 0,
    covered = 0;
  for (let k = 0; k < points.length; k += 3) {
    if (
      points[k]! * p[0] + points[k + 1]! * p[1] + points[k + 2]! * p[2] >=
      limit
    ) {
      hits++;
      covered += area[(k / 3) % area.length]!;
    }
  }
  return { hits, covered, error: covered / (2 * Math.PI * (1 - limit)) - 1 };
}
