import type { Point } from "./sphere";
// Fixed synthetic geography in world space. Colour thresholds also define the wet mask.
const palette = [
  0x072541, 0x0b4367, 0x096988, 0x19a6ac, 0x67d9c5, 0xffdb87, 0x8abc56,
  0x379459, 0x17684b, 0x8e7958, 0xd1ad78, 0xfff0ce,
];
const breaks = [
  -Infinity,
  -0.66,
  -0.3,
  -0.12,
  -0.04,
  0,
  0.075,
  0.23,
  0.46,
  0.64,
  0.81,
  1,
  Infinity,
];
const { sin, cos } = Math;
export function relief(x: number, y: number, z: number) {
  const u = x + 0.09 * sin(8 * y + 5 * z),
    v = y + 0.08 * sin(11 * z - 5 * x);
  return (
    0.7 * sin(6 * u + 2 * z) * cos(5 * v - 3 * z) +
    0.46 * cos(9 * u + 6 * v + 4 * z) +
    0.18 * sin(20 * u - 18 * v + 6 * z) +
    0.1 * cos(48 * v + 40 * x - 16 * z) +
    0.05 * sin(93 * x - 52 * y + 43 * z)
  );
}
export function land([x, y, z]: Point) {
  return colour(x, y, z, relief(x, y, z));
}
export function colour(
  x: number,
  y: number,
  z: number,
  h: number,
  cached = false,
) {
  const i =
    Math.abs(y) > 0.94 + 0.03 * sin(14 * x + 8 * z)
      ? 11
      : h < breaks[1]!
        ? 0
        : h < breaks[2]!
          ? 1
          : h < breaks[3]!
            ? 2
            : h < breaks[4]!
              ? 3
              : h < breaks[5]!
                ? 4
                : h < breaks[6]!
                  ? 5
                  : h < breaks[7]!
                    ? 6
                    : h < breaks[8]!
                      ? 7
                      : h < breaks[9]!
                        ? 8
                        : h < breaks[10]!
                          ? 9
                          : h < breaks[11]!
                            ? 10
                            : 11;
  if (
    cached &&
    (Math.abs(h) < 0.05 ||
      Math.abs(h - breaks[i]!) < 0.012 ||
      Math.abs(h - breaks[i + 1]!) < 0.012)
  )
    return colour(x, y, z, relief(x, y, z));
  return palette[i]!;
}
export function isWet(rgb: number) {
  return palette.indexOf(rgb) < 5;
}
