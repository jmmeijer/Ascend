import type { AbstractEngine } from "@babylonjs/core/Engines/abstractEngine";
import { Scene } from "@babylonjs/core/scene";
import { FreeCamera } from "@babylonjs/core/Cameras/freeCamera";
import { Camera } from "@babylonjs/core/Cameras/camera";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { Vector3, Quaternion } from "@babylonjs/core/Maths/math.vector";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { buildSurface } from "../world/surface";
import type { GeometryView } from "./geometry";

export function surfaceScene(engine: AbstractEngine, saved?: GeometryView) {
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0, 0, 0, 0);
  const camera = new FreeCamera("orbit", new Vector3(0, 0, -3), scene);
  camera.mode = Camera.ORTHOGRAPHIC_CAMERA;
  camera.setTarget(Vector3.Zero());
  const target = new Mesh("Aethea", scene);
  const material = new StandardMaterial("ocean and land", scene);
  material.specularColor = Color3.Black();
  target.material = material;
  const light = new HemisphericLight("sun", Vector3.Up(), scene);
  const ctrl = new AbortController();
  const el = (id: string) => document.getElementById(id)!;
  const input = (id: string) => el(id) as HTMLInputElement;
  const on = (id: string, event: string, fn: () => void) =>
    el(id).addEventListener(event, fn, { signal: ctrl.signal });
  let view = saved?.view ?? Quaternion.Identity(),
    zoom = saved?.zoom ?? 1;
  function show(q: Quaternion, z = zoom) {
    target.rotationQuaternion = view = q.normalize();
    zoom = Math.min(6, Math.max(1, z));
    const b = 1.18 / zoom;
    camera.orthoLeft = camera.orthoBottom = -b;
    camera.orthoRight = camera.orthoTop = b;
  }
  function turn(x: number, y: number) {
    show(Quaternion.RotationYawPitchRoll(-x, -y, 0).multiply(view));
  }
  function lighting() {
    const sun = input("sun").value;
    const day = sun === "Day";
    light.direction = new Vector3(
      sun === "Dusk" ? 1 : -1,
      day ? 1 : 0.26,
      day ? -1.35 : -0.18,
    ).normalize();
    light.diffuse = day ? new Color3(1, 0.98, 0.91) : new Color3(1, 0.75, 0.49);
    light.groundColor = new Color3(0.1, 0.17, 0.33);
    light.intensity = day ? 1.15 : 1.35;
  }
  let peak = 1;
  function rebuild() {
    const start = performance.now();
    const data = buildSurface(
      Number(input("detail").value),
      input("raised").checked,
    );
    peak = data.peak;
    const vertices = new VertexData();
    vertices.positions = data.positions;
    vertices.normals = data.normals;
    vertices.colors = data.colors;
    vertices.indices = data.indices;
    vertices.applyToMesh(target);
    target.refreshBoundingInfo();
    el("buildTime").textContent =
      (performance.now() - start).toFixed(1) + " ms";
    el("vertices").textContent = (data.positions.length / 3).toLocaleString(
      "en-US",
    );
    el("triangles").textContent = (data.indices.length / 3).toLocaleString(
      "en-US",
    );
  }
  function wire() {
    material.wireframe = input("wire").checked;
  }
  rebuild();
  lighting();
  wire();
  show(view);
  on("detail", "change", rebuild);
  on("raised", "change", rebuild);
  on("wire", "change", wire);
  on("sun", "change", lighting);
  on("plus", "click", () => show(view, zoom * 1.4));
  on("minus", "click", () => show(view, zoom / 1.4));
  on("left", "click", () => turn(-Math.PI / 8, 0));
  on("right", "click", () => turn(Math.PI / 8, 0));
  on("reset", "click", () => show(Quaternion.Identity(), 1));
  for (const id of ["edge", "corner"])
    on(id, "click", () => {
      const p = new Vector3(1, id === "edge" ? 0 : 1, -1).normalize();
      show(
        Quaternion.FromUnitVectorsToRef(
          p,
          new Vector3(0, 0, -1),
          Quaternion.Identity(),
        ),
        2.5,
      );
    });
  const canvas = engine.getRenderingCanvas() as HTMLCanvasElement;
  const fingers = new Map<number, PointerEvent>();
  const distance = () => {
    const [a, b] = Array.from(fingers.values());
    return Math.max(
      1,
      Math.hypot(a!.clientX - b!.clientX, a!.clientY - b!.clientY),
    );
  };
  const options = { signal: ctrl.signal };
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (fingers.size >= 2 || e.button !== 0) return;
      canvas.setPointerCapture(e.pointerId);
      fingers.set(e.pointerId, e);
    },
    options,
  );
  canvas.addEventListener(
    "pointermove",
    (e) => {
      const prev = fingers.get(e.pointerId);
      if (!prev) return;
      if (fingers.size === 2) {
        const old = distance();
        fingers.set(e.pointerId, e);
        show(view, (zoom * distance()) / old);
      } else {
        const scale = 2.36 / (canvas.clientWidth * zoom);
        turn(
          (e.clientX - prev.clientX) * scale,
          (e.clientY - prev.clientY) * scale,
        );
        fingers.set(e.pointerId, e);
      }
    },
    options,
  );
  for (const name of [
    "pointerup",
    "pointercancel",
    "lostpointercapture",
  ] as const)
    canvas.addEventListener(name, (e) => fingers.delete(e.pointerId), options);
  canvas.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      show(view, zoom * Math.exp(-e.deltaY * 0.0015));
    },
    { ...options, passive: false },
  );
  return {
    scene,
    target,
    lab: undefined,
    atlas: {
      report: () => ({
        Projection: "QSC",
        "Cells per face": input("detail").value + "²",
        "Peak radius": peak.toFixed(4),
        "Surface build": el("buildTime").textContent!,
        Sunlight: input("sun").value,
        Wireframe: material.wireframe ? "On" : "Off",
        Zoom: zoom.toFixed(2),
      }),
      snapshot: (): GeometryView => ({
        view,
        zoom,
        inset: Quaternion.Identity(),
        pin: [0, 0, -1],
      }),
      dispose: () => ctrl.abort(),
    },
  };
}
