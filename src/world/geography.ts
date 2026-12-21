import { colour, relief } from "./relief";
import { orient, unit } from "./sphere";

// Presentation-only texture. Its face spacing is independent of the world's
// cell projection. The closed grid includes both sides of each shared edge.
const n = 256,
  side = n + 1,
  faceSize = side * side;
export function buildGeography() {
  const data = new Float32Array(6 * faceSize);
  let k = 0;
  for (let f = 0; f < 6; f++)
    for (let j = 0; j <= n; j++)
      for (let i = 0; i <= n; i++) {
        const [x, y, z] = orient(f, 2 * i - n, 2 * j - n, n);
        data[k++] = relief(...unit(x, y, z));
      }
  return data;
}

export function geographySampler(data: Float32Array) {
  if (data.length !== 6 * faceSize) throw new Error("Incomplete geography");
  return function sample(x: number, y: number, z: number) {
    // Same dominant-axis order as locate("Normalised"). Avoid temporary
    // vectors and objects in the pixel loop.
    const ax = Math.abs(x),
      ay = Math.abs(y),
      az = Math.abs(z);
    let face: number, u: number, v: number;
    if (ax >= ay && ax >= az) {
      face = x >= 0 ? 0 : 1;
      u = -z / x;
      v = y / ax;
    } else if (ay >= az) {
      face = y >= 0 ? 2 : 3;
      u = x / ay;
      v = -z / y;
    } else {
      face = z >= 0 ? 4 : 5;
      u = x / z;
      v = y / az;
    }
    const a = (u + 1) * (n / 2),
      b = (v + 1) * (n / 2);
    const i = Math.min(n - 1, Math.floor(a)),
      j = Math.min(n - 1, Math.floor(b));
    const s = a - i,
      t = b - j,
      k = face * faceSize + j * side + i;
    const top = data[k]! * (1 - s) + data[k + 1]! * s;
    const bottom = data[k + side]! * (1 - s) + data[k + side + 1]! * s;
    const h = top * (1 - t) + bottom * t;
    // Interpolate height before applying the palette. Re-evaluate the coast
    // directly to avoid classifying shallow water as land or vice versa.
    return colour(x, y, z, h, true);
  };
}
