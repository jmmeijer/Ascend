import type { AbstractEngine } from "@babylonjs/core/Engines/abstractEngine";
import { Scene } from "@babylonjs/core/scene";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { FreeCamera } from "@babylonjs/core/Cameras/freeCamera";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import { CreateSphere } from "@babylonjs/core/Meshes/Builders/sphereBuilder";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { VertexBuffer } from "@babylonjs/core/Buffers/buffer";

// Static colour bands are a lighting fixture. The sphere has no simulation state.
function surface(x: number, y: number, z: number) {
  const { sin, cos, abs } = Math;
  const h =
    sin(5 * x + 3 * y + 2 * z) * cos(5 * y - 3 * z) +
    0.42 * cos(10 * x - 4 * z) * sin(9 * y + 4 * x) +
    0.19 * sin(24 * x + 6 * z) * cos(21 * y) +
    0.08 * cos(46 * x - 37 * y);
  if (abs(y) > 0.92 + 0.05 * h) return [0.85, 0.96, 1];
  if (h < -0.45) return [0.025, 0.19, 0.38];
  if (h < 0.03) return [0.035, 0.37, 0.53];
  if (h < 0.15) return [0.09, 0.68, 0.71];
  if (h < 0.24) return [0.96, 0.78, 0.45];
  if (h < 0.57) return [0.31, 0.66, 0.42];
  if (h < 0.88) return [0.13, 0.45, 0.32];
  if (h < 1.09) return [0.59, 0.48, 0.34];
  return [0.96, 0.89, 0.73];
}

export function planetScene(engine: AbstractEngine) {
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0, 0, 0, 0);
  const camera = new FreeCamera("view", new Vector3(0, 0, -3.15), scene);
  camera.setTarget(Vector3.Zero());
  camera.minZ = 0.1;
  const sky = new HemisphericLight("sky", new Vector3(-1, 1, -1), scene);
  sky.intensity = 0.52;
  sky.groundColor = new Color3(0.13, 0.25, 0.5);
  const sun = new DirectionalLight("sun", new Vector3(0.9, -0.6, 0.6), scene);
  sun.diffuse = new Color3(1, 0.93, 0.8);
  const globe = CreateSphere("Aethea", { segments: 144, diameter: 2 }, scene);
  const positions = globe.getVerticesData(VertexBuffer.PositionKind)!;
  const colors: number[] = [];
  for (let i = 0; i < positions.length; i += 3)
    colors.push(
      ...surface(positions[i]!, positions[i + 1]!, positions[i + 2]!),
      1,
    );
  globe.setVerticesData(VertexBuffer.ColorKind, colors);
  const material = new StandardMaterial("paint", scene);
  material.specularColor = new Color3(0.08, 0.11, 0.14);
  globe.material = material;
  return { scene, target: globe, lab: undefined };
}
