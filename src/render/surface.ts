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
import { pairChange, approach, clearPitch } from "./orbit";
import { groundRadius } from "../world/ground";
import { placeHamlet, villageView, site } from "./hamlet";
import { submitChunks, tilePreview } from "./chunks";
import { buildSurface } from "../world/surface";
import { grassTrial } from "./grass";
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
  const grass = grassTrial(target, material, ctrl.signal);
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
  const slider = input("pitch");
  const preset = new URLSearchParams(location.search).get("tilt");
  if (!saved && preset && Number.isFinite(Number(preset)))
    slider.value = preset;
  let previousTilt = Number(slider.value) || 62;
  const sky = el("planet");
  function setPitch(value: number) {
    slider.value = String(value);
    show(view);
  }
  on("pitch", "input", () => show(view));
  let focus = "",
    heading = "";
  function show(q: Quaternion, z = zoom) {
    target.rotationQuaternion = view = q.normalize();
    zoom = Math.min(96, Math.max(1, z));
    grass.refresh(zoom);
    const desired = Number(slider.value);
    const blend = approach(zoom);
    const b = 1.18 / zoom;
    const aspect =
      engine.getRenderWidth() / Math.max(1, engine.getRenderHeight());
    const halfHeight = b / Math.min(1, aspect);
    const inverse = view.conjugate();
    function terrain(y: number, z: number) {
      const p = new Vector3(0, y, z)
        .normalize()
        .rotateByQuaternionToRef(inverse, new Vector3());
      return groundRadius(surface, [p.x, p.y, p.z]);
    }
    const axis = new Vector3(0, 0, -1).rotateByQuaternionToRef(
      inverse,
      new Vector3(),
    );
    focus = [axis.x, axis.y, axis.z].map((v) => v.toFixed(5)).join(", ");
    const north = Vector3.Up().rotateByQuaternionToRef(view, new Vector3());
    heading =
      Math.hypot(north.x, north.y) < 1e-5
        ? "Pole"
        : (
            (360 + (Math.atan2(north.x, north.y) * 180) / Math.PI) %
            360
          ).toFixed(1);
    const radius = terrain(0, -1);
    // Keep scale at the focus plane continuous while opening the field of view.
    const perspective = blend > 0.01 && desired > 0;
    const distance = perspective
      ? Math.max(b / 0.62, halfHeight / 1.05) / blend
      : 2;
    camera.mode = perspective
      ? Camera.PERSPECTIVE_CAMERA
      : Camera.ORTHOGRAPHIC_CAMERA;
    camera.fov = 2 * Math.atan(halfHeight / distance);
    camera.minZ = perspective ? Math.max(0.0005, distance * 0.012) : 0.05;
    camera.maxZ = distance + 3;
    pitch = clearPitch(
      (blend * desired * Math.PI) / 180,
      distance,
      radius,
      terrain,
    );
    const degrees = Math.round((pitch * 180) / Math.PI);
    el("angle").textContent = degrees + "°";
    el("pitchBar").hidden = zoom <= 6;
    el("tilt").setAttribute("aria-pressed", String(desired > 0));
    const atmosphere = perspective && zoom >= 12;
    sky.classList.toggle("sky", atmosphere);
    const horizon = Math.max(
      25,
      50 -
        (50 * Math.cos(pitch)) /
          Math.max(0.01, Math.sin(pitch) * Math.tan(camera.fov / 2)),
    );
    sky.style.setProperty("--horizon", horizon + "%");
    scene.fogMode = atmosphere ? Scene.FOGMODE_LINEAR : Scene.FOGMODE_NONE;
    scene.fogStart = distance + 0.025;
    scene.fogEnd = distance + 0.26;
    camera.position.set(
      0,
      -distance * Math.sin(pitch),
      -radius - distance * Math.cos(pitch),
    );
    camera.setTarget(new Vector3(0, 0, -radius));
    village.setEnabled(
      zoom >= 8 && !material.wireframe && axis.dot(site) > 0.85,
    );
    el("magnification").textContent = Number(zoom.toFixed(1)) + "×";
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
    const haze = day ? "#bae3e7" : sun === "Dawn" ? "#ffd9a8" : "#ffba80";
    sky.style.setProperty("--haze", haze);
    sky.style.setProperty(
      "--zenith",
      day ? "#2676aa" : sun === "Dawn" ? "#937ea9" : "#944251",
    );
    scene.fogColor = Color3.FromHexString(haze);
    light.direction = new Vector3(
      sun === "Dusk" ? 1 : -1,
      day ? 1 : 0.26,
      day ? -1.35 : -0.18,
    ).normalize();
    light.diffuse = day ? new Color3(1, 0.98, 0.91) : new Color3(1, 0.75, 0.49);
    light.groundColor = new Color3(0.1, 0.17, 0.33);
    light.intensity = day ? 1.15 : 1.35;
  }
  let preview: ReturnType<typeof tilePreview>;
  let metrics: Record<string, string> = {};
  let patchSite: Vector3 | undefined;
  const button = el("patch") as HTMLButtonElement;
  function patch() {
    const restoring = surface.edited;
    const point =
      patchSite ??
      new Vector3(0, 0, -1).rotateByQuaternionToRef(
        view.conjugate(),
        new Vector3(),
      );
    const start = performance.now();
    const update = surface.togglePatch([point.x, point.y, point.z]);
    const generated = performance.now();
    const bytes = submitChunks(target, surface, update.owners);
    const submitted = performance.now();
    preview(update.tiles, true);
    patchSite = restoring ? undefined : point;
    if (point.dot(site) > 0.99) placeHamlet(village, surface);
    show(view);
    const count = update.tiles.size + " / " + surface.chunks.length;
    button.textContent = restoring ? "Raise land" : "Undo raise";
    el("chunkNote").textContent =
      count + " tiles refreshed · " + (bytes / 1024).toFixed(1) + " KiB sent";
    metrics = {
      ...metrics,
      "Patch action": restoring ? "Undo" : "Raise",
      "Tiles refreshed": count,
      "Vertex ranges": String(update.owners.size),
      "Patch vertices sampled": String(update.vertices),
      "Patch CPU": (generated - start).toFixed(2) + " ms",
      "Patch submission": (submitted - generated).toFixed(2) + " ms",
      "Patch vertex bytes": String(bytes),
    };
  }
  on("patch", "click", patch);
  function rebuild() {
    const start = performance.now();
    const data = (surface = buildSurface(
      Number(input("detail").value),
      input("raised").checked,
    ));
    const generated = performance.now();
    const vertices = new VertexData();
    vertices.positions = data.positions;
    vertices.normals = data.normals;
    vertices.colors = data.colors;
    vertices.indices = data.indices;
    vertices.applyToMesh(target, true);
    target.setVerticesData("landHeight", data.heights, true, 1);
    target.refreshBoundingInfo();
    const submitted = performance.now();
    preview = tilePreview(el("tileFaces"), Number(input("detail").value));
    preview(data.chunks);
    const vertexBytes =
      data.positions.byteLength +
      data.normals.byteLength +
      data.colors.byteLength +
      data.heights.byteLength;
    metrics = {
      "Terrain chunks": String(data.chunks.length),
      "Geography RGBA bytes": String(
        data.chunks.reduce((sum, c) => sum + c.pixels.byteLength, 0),
      ),
      "Grid CPU": (generated - start).toFixed(2) + " ms",
      "Grid submission": (submitted - generated).toFixed(2) + " ms",
      "Full vertex bytes": String(vertexBytes),
      "Index bytes": String(data.indices.byteLength),
    };
    button.disabled = !input("raised").checked;
    button.textContent = "Raise land";
    el("chunkNote").textContent = button.disabled
      ? "Enable raised terrain to try a patch."
      : data.chunks.length + " tiles · Raise at the centre of your view.";
    patchSite = undefined;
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
  function inspect(location: "coast" | "ridge") {
    const direction =
      location === "coast"
        ? new Vector3(-0.27, 0.16, -0.94947354)
        : new Vector3(0.16, 0.1, -0.9820387);
    input("wire").checked = material.wireframe = false;
    input("grass").value = "terrain";
    slider.value = "42";
    show(
      Quaternion.FromUnitVectorsToRef(
        direction.normalize(),
        new Vector3(0, 0, -1),
        Quaternion.Identity(),
      ),
      32,
    );
  }
  for (const name of ["coast", "ridge"] as const) {
    on(name, "click", () => inspect(name));
    if (!saved && new URLSearchParams(location.search).get("view") === name)
      inspect(name);
  }
  on("tilt", "click", () => {
    if (Number(slider.value) > 0) {
      previousTilt = Number(slider.value);
      setPitch(0);
    } else setPitch(previousTilt);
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
  const orbit = (angle: number) =>
    Quaternion.RotationAxis(Vector3.Forward(), angle).multiply(view);
  const rotateDrag = (e: PointerEvent) =>
    e.pointerType === "mouse" && (e.buttons === 2 || e.shiftKey);
  const options = { signal: ctrl.signal };
  canvas.addEventListener("contextmenu", (e) => e.preventDefault(), options);
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (fingers.size >= 2 || (e.button !== 0 && !rotateDrag(e))) return;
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
        const [a, b] = Array.from(fingers.values());
        fingers.set(e.pointerId, e);
        const [c, d] = Array.from(fingers.values());
        const { twist, ratio } = pairChange(a!, b!, c!, d!);
        show(orbit(twist), zoom * ratio);
      } else if (rotateDrag(e)) {
        fingers.set(e.pointerId, e);
        if (zoom > 6)
          slider.value = String(
            Number(slider.value) + (prev.clientY - e.clientY) * 0.5,
          );
        show(orbit((prev.clientX - e.clientX) * 0.009));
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
        "Peak radius": surface.peak.toFixed(4),
        ...grass.report(),
        ...metrics,
        "Surface build": el("buildTime").textContent!,
        Sunlight: input("sun").value,
        Wireframe: material.wireframe ? "On" : "Off",
        Zoom: zoom.toFixed(2),
        "Focus direction": focus,
        "North clockwise": heading,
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
