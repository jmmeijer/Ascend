import { Quaternion, Vector3 } from "@babylonjs/core/Maths/math.vector";
import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData";
import type { Mesh } from "@babylonjs/core/Meshes/mesh";
import { groundRadius } from "../world/ground";
import type { buildSurface } from "../world/surface";

export const site = new Vector3(-0.28, -0.388, -0.8780979444230581).normalize();
export const villageView = () =>
  Quaternion.FromUnitVectorsToRef(
    site,
    new Vector3(0, 0, -1),
    Quaternion.Identity(),
  );

// A single decorative mesh in the local tangent frame. Units are illustrative.
export function placeHamlet(mesh: Mesh, data: ReturnType<typeof buildSurface>) {
  const world = villageView().conjugate();
  mesh.rotationQuaternion = world;
  const positions: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  const height = (x: number, y: number) => {
    const local = new Vector3(x / 1000, y / 1000, -1).normalize();
    const p = local.rotateByQuaternionToRef(world, new Vector3());
    return -1000 * local.z * groundRadius(data, [p.x, p.y, p.z]);
  };
  // Radius, height above ground and optional offset for crooked roof peaks.
  type Ring = [number, number, number?, number?];
  function band(
    x: number,
    y: number,
    h: number,
    lo: Ring,
    hi: Ring,
    rgb: number,
    sides = 9,
  ) {
    const first = positions.length / 3;
    for (let i = 0; i < sides; i++) {
      const a = (i * 2 * Math.PI) / sides;
      for (const [r, z, dx = 0, dy = 0] of [lo, hi]) {
        positions.push(
          (x + dx + Math.cos(a) * r) / 1000,
          (y + dy + Math.sin(a) * r) / 1000,
          -(h + z) / 1000,
        );
        colors.push(
          (rgb >> 16) / 255,
          ((rgb >> 8) & 255) / 255,
          (rgb & 255) / 255,
          1,
        );
      }
      const k = first + i * 2,
        l = first + ((i + 1) % sides) * 2;
      indices.push(k, l, k + 1, l, l + 1, k + 1);
    }
  }
  // Small patches follow the slope so paths and soft contact shadows stay on the ground.
  function patch(x: number, y: number, r: number, trail = false) {
    const steps = Math.ceil(r * 2);
    for (let j = 0; j <= steps; j++) {
      const first = positions.length / 3;
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8,
          d = (r * j) / steps;
        const u = x + Math.cos(a) * d,
          v = y + Math.sin(a) * d * 0.87;
        positions.push(
          u / 1000,
          v / 1000,
          -(height(u, v) + (trail ? 0.042 : 0.085)) / 1000,
        );
        const t = j / steps;
        if (trail) colors.push(0.79 - 0.08 * t, 0.57 + 0.02 * t, 0.29, 1);
        else colors.push(0.11 + 0.06 * t, 0.23 + 0.14 * t, 0.15 + 0.04 * t, 1);
        if (j) {
          const k = first + i,
            l = first + ((i + 1) % 16);
          indices.push(k - 16, k, l, l, l - 16, k - 16);
        }
      }
    }
  }
  patch(0, 0, 4.6, true);
  function hut(x: number, y: number, roof: number) {
    const h = height(x, y);
    for (let j = 2; j <= 13; j++) {
      const t = j / 13;
      patch(x * t + Math.sin(t * 3) * 0.65, (y - 3.1) * t, 1.08, true);
    }
    patch(x + 0.45, y - 0.3, 3.65);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      band(
        x + 2.84 * Math.cos(a),
        y + 2.84 * Math.sin(a),
        h,
        [0.17, -0.85],
        [0.15, 2.77],
        0x773526,
        5,
      );
    }

    band(x, y, h, [3, -2], [2.65, 3], 0xffdc93);
    band(x, y, h, [3.75, 2.4], [3.95, 2.9], 0x773626);
    band(x, y, h, [4, 2.9], [2.3, 4.35, 0.35], roof);
    band(x, y, h, [2.6, 4.25], [0.5, 6.6, 1], roof);
    band(x, y, h, [2.65, 4.25, 0.04], [2.5, 4.47, 0.07], 0xffb94c);
    band(x, y, h, [0.64, 6.4, 1], [0.02, 7.3, 1.3], 0xffcb61);
    band(x, y - 2.7, h, [0.9, -1], [0.78, 1.9], 0x452633, 7);
    band(x, y - 2.7, h, [0.87, 1.9], [0.02, 2.45], 0x663428, 7);
  }
  hut(-10, 6, 0xe06b32);
  hut(3, 10, 0xcf5038);
  hut(12, 1, 0xf39632);
  hut(-13, -6, 0xd95134);
  function tree(x: number, y: number, s: number) {
    const h = height(x, y);
    patch(x + 0.65, y - 0.35, 2.4 * s);
    band(x, y, h, [0.52, -1], [0.32, s * 3], 0x713625, 6);
    band(x, y, h, [2.55 * s, s * 1.6], [0.1, s * 5.7], 0x0b6253, 7);
    band(x, y, h, [1.95 * s, s * 3.4], [0.01, s * 7, 0.4], 0x34934d, 7);
  }
  for (const [x, y, s] of [
    [-18, 12, 1],
    [-22, 8, 0.75],
    [-17, 17, 0.67],
    [-4, 16, 0.7],
    [10, 14, 0.9],
    [16, 10, 0.64],
    [18, -9, 0.82],
    [-21, -5, 0.9],
    [-8, -15, 0.82],
    [-13, -16, 0.6],
    [8, -13, 0.7],
    [12, -15, 1],
  ] as const)
    tree(x, y, s);
  function person(x: number, y: number, tunic: number) {
    const h = height(x, y);
    patch(x + 0.18, y - 0.1, 0.88);
    band(x, y, h, [0.63, -0.23], [0.42, 1.38], tunic, 7);
    for (const dx of [-0.49, 0.49])
      band(x + dx, y - 0.1, h, [0.146, 0.52], [0.175, 1.25], 0xc77844, 6);
    band(x, y, h, [0.59, 0.67], [0.56, 0.84], 0x64313c, 7);
    band(x, y, h, [0.39, 1.32], [0.55, 2], 0xffb378, 7);
    band(x, y, h, [0.61, 1.88], [0.48, 2.32], 0x4c2633, 7);
    band(x, y, h, [0.48, 2.32], [0.01, 2.52], 0x4c2633, 7);
  }
  person(-3, -3, 0xffd85c);
  person(2, -4, 0x24d4dd);
  person(6, 3, 0xffe6ac);
  person(-4, 4, 0xe45532);
  for (let i = 0; i < 75; i++) {
    const a = 2.4 * i,
      r = 13 + ((i * 17) % 19),
      x = Math.cos(a) * r,
      y = Math.sin(a) * r;
    if (x > 15 || y > 19 || y < -24 || x < -25) continue;
    for (const d of [-0.38, 0, 0.38])
      band(
        x + d,
        y,
        height(x + d, y),
        [0.25, -0.2],
        [0, 0.58 + Math.abs(d), d],
        i % 2 ? 0xa9d450 : 0x649536,
        4,
      );
  }
  const fire = height(0, 0);
  patch(0, 0, 1.9);
  for (let i = 0; i < 9; i++) {
    const a = (i * Math.PI * 2) / 9;
    band(
      1.42 * Math.cos(a),
      1.42 * Math.sin(a),
      fire,
      [0.55, -0.36],
      [0.24, 0.47],
      0x75615b,
      6,
    );
  }
  band(0, 0, fire, [1, -0.15], [0.01, 2.3, 0.32], 0xff6123, 7);
  band(0, -0.4, fire, [0.8, -0.08], [0.01, 1.48, -0.18], 0xffdc48, 7);
  const normals: number[] = [];
  VertexData.ComputeNormals(positions, indices, normals);
  const v = new VertexData();
  Object.assign(v, { positions, colors, normals, indices });
  v.applyToMesh(mesh);
  mesh.refreshBoundingInfo();
}
