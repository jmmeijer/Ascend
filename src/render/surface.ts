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
import { groundRadius } from "../world/ground";
import { placeHamlet, villageView, site } from "./hamlet";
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
  const village = new Mesh("Scale preview", scene);
  village.parent = target;
  const paint = new StandardMaterial("Painted village", scene);
  paint.specularColor = Color3.Black();
  paint.backFaceCulling = false;
  paint.ambientColor = Color3.White();
  scene.ambientColor = new Color3(0.16, 0.14, 0.12);
  village.material = paint;
  const light = new HemisphericLight("sun", Vector3.Up(), scene);
  const ctrl = new AbortController();
  const el = (id: string) => document.getElementById(id)!;
  const input = (id: string) => el(id) as HTMLInputElement;
  const on = (id: string, event: string, fn: () => void) =>
    el(id).addEventListener(event, fn, { signal: ctrl.signal });
  const startVillage =
    new URLSearchParams(location.search).get("view") === "village";
  let view =
      saved?.view ?? (startVillage ? villageView() : Quaternion.Identity()),
    zoom = saved?.zoom ?? (startVillage ? 36 : 1);
  let surface: ReturnType<typeof buildSurface>;
  let pitch = 0;
  camera.minZ = 0.05;
  camera.maxZ = 6;
  function show(q: Quaternion, z = zoom) {
    target.rotationQuaternion = view = q.normalize();
    zoom = Math.min(96, Math.max(1, z));
    const tilted = el("tilt").getAttribute("aria-pressed") === "true";
    const t = Math.max(0, Math.min(1, (zoom - 6) / 18));
    pitch = tilted ? (t * t * (3 - 2 * t) * Math.PI) / 4 : 0;
    const axis = new Vector3(0, 0, -1).rotateByQuaternionToRef(
      view.conjugate(),
      new Vector3(),
    );
    const radius = groundRadius(surface, [axis.x, axis.y, axis.z]);
    camera.position.set(0, -2 * Math.sin(pitch), -radius - 2 * Math.cos(pitch));
    camera.setTarget(new Vector3(0, 0, -radius));
    village.setEnabled(
      zoom >= 8 && !material.wireframe && axis.dot(site) > 0.85,
    );
    el("magnification").textContent = Number(zoom.toFixed(1)) + "×";
    const b = 1.18 / zoom;
    const aspect =
      engine.getRenderWidth() / Math.max(1, engine.getRenderHeight());
    camera.orthoRight = b * Math.max(1, aspect);
    camera.orthoTop = b / Math.min(1, aspect);
    camera.orthoLeft = -camera.orthoRight;
    camera.orthoBottom = -camera.orthoTop;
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
    const data = (surface = buildSurface(
      Number(input("detail").value),
      input("raised").checked,
    ));
    peak = data.peak;
    const vertices = new VertexData();
    vertices.positions = data.positions;
    vertices.normals = data.normals;
    vertices.colors = data.colors;
    vertices.indices = data.indices;
    vertices.applyToMesh(target);
    target.refreshBoundingInfo();
    placeHamlet(village, data);
    show(view);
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
    show(view);
  }
  rebuild();
  lighting();
  wire();
  on("village", "click", () => {
    input("wire").checked = false;
    material.wireframe = false;
    show(villageView(), 36);
  });
  on("tilt", "click", () => {
    const btn = el("tilt");
    btn.setAttribute(
      "aria-pressed",
      String(btn.getAttribute("aria-pressed") !== "true"),
    );
    show(view);
  });
  on("detail", "change", rebuild);
  on("raised", "change", rebuild);
  on("wire", "change", wire);
  on("sun", "change", lighting);
  on("plus", "click", () => show(view, zoom * 1.4));
  on("minus", "click", () => show(view, zoom / 1.4));
  function step(a: number) {
    if (zoom < 8) turn(a, 0);
    else show(Quaternion.RotationAxis(Vector3.Forward(), a).multiply(view));
  }
  on("left", "click", () => step(-Math.PI / 8));
  on("right", "click", () => step(Math.PI / 8));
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
  function expand(active: boolean) {
    el("stage").classList.toggle("expanded", active);
    el("expandView").setAttribute("aria-pressed", String(active));
    el("expandView").textContent = active ? "Exit" : "Expand";
    engine.resize();
    show(view);
  }
  on("expandView", "click", () =>
    expand(!el("stage").classList.contains("expanded")),
  );
  document.addEventListener(
    "keydown",
    (e) => {
      if (
        e.key === "Escape" &&
        el("stage").classList.contains("expanded") &&
        !document.querySelector("dialog[open]")
      )
        expand(false);
    },
    { signal: ctrl.signal },
  );
  const resize = engine.onResizeObservable.add(() => show(view));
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
        const scale =
          2.36 / (Math.min(canvas.clientWidth, canvas.clientHeight) * zoom);
        turn(
          (e.clientX - prev.clientX) * scale,
          ((e.clientY - prev.clientY) * scale) / Math.cos(pitch),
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
        "Tilt degrees": ((pitch * 180) / Math.PI).toFixed(1),
      }),
      snapshot: (): GeometryView => ({
        view,
        zoom,
        inset: Quaternion.Identity(),
        pin: [0, 0, -1],
      }),
      dispose: () => {
        engine.onResizeObservable.remove(resize);
        ctrl.abort();
      },
    },
  };
}
