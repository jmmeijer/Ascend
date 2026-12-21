import { keepScreenAwake } from "../app/screen";
import { MotionTrial } from "../world/motion";
import { trial, percentile } from "../world/trial";
import type { AbstractEngine } from "@babylonjs/core/Engines/abstractEngine";
import { Scene } from "@babylonjs/core/scene";
import { FreeCamera } from "@babylonjs/core/Cameras/freeCamera";
import { Camera } from "@babylonjs/core/Cameras/camera";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { Vector3, Quaternion, Matrix } from "@babylonjs/core/Maths/math.vector";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import {
  type Mapping,
  type Point,
  faces,
  unit,
  locate,
  angle,
  coverage,
  direction,
} from "../world/sphere";
import {
  region,
  RefreshClock,
  origin,
  margin,
  type Behaviour,
} from "../world/regional";
import { disc, pixel, ring, type Offset } from "../world/disc";
import { geometry } from "./terrain";
import { land } from "../world/relief";
import { geographySampler } from "../world/geography";

const deg = Math.PI / 180;
function rotation(q: Quaternion) {
  const matrix = Matrix.Identity();
  q.toRotationMatrix(matrix);
  const m = matrix.m;
  return ([x, y, z]: Point): Point => [
    x * m[0]! + y * m[4]! + z * m[8]!,
    x * m[1]! + y * m[5]! + z * m[9]!,
    x * m[2]! + y * m[6]! + z * m[10]!,
  ];
}
const turn = (x: number, y: number) =>
  Quaternion.RotationYawPitchRoll(-x, -y, 0);
const presets = [unit(0, 0, -1), unit(1, 0, -1), unit(1, 1, -1), unit(0, 1, 0)];
export interface GeometryView {
  pin: Point;
  zoom: number;
  view: Quaternion;
  inset: Quaternion;
}
export function geometryScene(
  engine: AbstractEngine,
  savedView?: GeometryView,
) {
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0, 0, 0, 0);
  const camera = new FreeCamera("atlas", new Vector3(0, 0, -3), scene);
  camera.setTarget(Vector3.Zero());
  camera.mode = Camera.ORTHOGRAPHIC_CAMERA;
  const target = new Mesh("Aethea", scene);
  const material = new StandardMaterial("relief", scene);
  material.specularColor = Color3.Black();
  target.material = material;
  const light = new HemisphericLight(
    "sun",
    new Vector3(-0.6, 0.7, -0.65),
    scene,
  );
  light.groundColor = new Color3(0.13, 0.21, 0.33);
  light.intensity = 1.2;
  const ctrl = new AbortController();
  const el = (id: string) => document.getElementById(id)!;
  const input = (id: string) => el(id) as HTMLInputElement;
  const canvas = engine.getRenderingCanvas() as HTMLCanvasElement;
  const ink = el("ink") as HTMLCanvasElement,
    map = el("map") as HTMLCanvasElement;
  const ctx = ink.getContext("2d")!,
    mini = map.getContext("2d")!;
  const on = (node: HTMLElement, name: string, fn: () => void) =>
    node.addEventListener(name, fn, { signal: ctrl.signal });
  let pin = savedView?.pin ?? unit(0.34, 0.18, -1),
    zoom = savedView?.zoom ?? 1,
    view = savedView?.view ?? Quaternion.Identity();
  let forward = rotation(view),
    back = rotation(view);
  let inset = savedView?.inset ?? Quaternion.Identity(),
    mapForward = rotation(inset),
    mapBack = rotation(inset);
  let grid: ReturnType<typeof geometry>,
    brush: Point[] = [],
    sample: ReturnType<typeof coverage>;
  let dirty = true,
    base: ImageData | undefined,
    lookupError = 0,
    refreshMs = 0,
    overlayMs = 0;
  let snap = 0,
    footprintMs = 0;
  let timings: Record<string, string> = {};
  const local = () => input("view").value === "Local";
  const mapEnabled = () => input("view").value !== "Off";
  const behaviour = () => input("behaviour").value as Behaviour;
  const rate = () => Number(input("rate").value);
  const resolution = () => Number(input("resolution").value) || map.width;
  const bufferScale = () => (local() && behaviour() === "Window" ? margin : 1);
  const clock = new RefreshClock();
  let offset: Offset = origin,
    pending = false,
    refreshed = false,
    mapMs = 0;
  const terrain = document.createElement("canvas");
  const surface = terrain.getContext("2d")!;
  function syncRegion(now: number) {
    refreshed = false;
    if (!local() || !pending) return;
    const force = !base;
    if (!force && !clock.due(now)) return;
    clock.advance(now, rate(), force);
    pending = false;
    const focus = mapForward(back([0, 0, -1]));
    const next = region(behaviour(), focus);
    if (force || next.recenter) {
      inset = view.clone();
      mapForward = rotation(inset);
      mapBack = rotation(inset.conjugate());
      offset = origin;
      base = undefined;
    } else offset = next.offset;
  }
  function options() {
    el("mapOptions").hidden = !mapEnabled();
    el("rateLabel").hidden =
      el("behaviourLabel").hidden =
      el("regionNote").hidden =
        !local();
    el("regionNote").textContent = {
      Centered: "Terrain follows the camera. The white cross tracks your view.",
      Fixed: "The region stays still until the cross approaches its edge.",
      Window: "A moving crop reuses a larger terrain image.",
    }[behaviour()];
    resetResults();
    invalidate();
    update();
  }
  const radius = () => Number(input("radius").value) * deg;
  function select() {
    resetResults();
    const start = performance.now();
    const { f, u, v } = locate(grid.m, pin);
    lookupError = angle(pin, direction(grid.m, f, u, v)) / deg;
    const center = (x: number) =>
      (2 *
        Math.min(grid.n - 1, Math.max(0, Math.floor(((x + 1) * grid.n) / 2))) +
        1) /
        grid.n -
      1;
    snap = angle(pin, direction(grid.m, f, center(u), center(v))) / deg;
    sample = coverage(grid.points, grid.stats.area, pin, radius());
    brush = ring(pin, radius());
    el("readout").textContent =
      faces[f] +
      " · " +
      sample.hits.toLocaleString("en-US") +
      " cells · " +
      ((100 * sample.covered) / (4 * Math.PI)).toFixed(3) +
      "% of world · " +
      (performance.now() - start).toFixed(2) +
      " ms · " +
      lookupError.toExponential(1) +
      "° error";
    dirty = true;
  }
  function rebuild() {
    paths = undefined;
    grid = geometry(
      input("projection").value as Mapping,
      Number(input("size").value),
    );
    grid.apply(target, input("heat").checked);
    const s = grid.stats;
    el("ratio").textContent = (s.max / s.min).toFixed(3) + "×";
    el("rms").textContent = (s.rms * 100).toFixed(3) + "%";
    el("cost").textContent = grid.build.toFixed(1) + " ms";

    select();
  }
  function update(mapChanged = true) {
    if (!motion) resetResults();
    forward = rotation(view);
    back = rotation(view.conjugate());
    target.rotationQuaternion = view;
    const bound = 1 / (0.9 * zoom);
    camera.orthoLeft = camera.orthoBottom = -bound;
    camera.orthoRight = camera.orthoTop = bound;
    pending = local();
    if (!local()) {
      offset = origin;
      mapForward = rotation(inset);
      mapBack = rotation(inset.conjugate());
    }
    if (mapChanged) base = undefined;
    dirty = true;
  }
  function focus() {
    const [x, y, z] = forward(pin);
    const q =
      z > 0.99999999
        ? turn(Math.PI, 0)
        : new Quaternion(-y, x, 0, 1 - z).normalize();
    view = q.multiply(view).normalize();
    inset = view.clone();
    update();
  }
  function setZoom(v: number) {
    zoom = Math.min(5, Math.max(1, v));
    update(false);
  }
  function path(
    c: CanvasRenderingContext2D,
    points: Point[],
    transform: ReturnType<typeof rotation>,
    useLocal = false,
  ) {
    let start = true;
    c.beginPath();
    for (const p of points) {
      const xy = pixel(transform(p), useLocal, useLocal ? offset : undefined);
      if (!xy) {
        start = true;
        continue;
      }
      if (start) c.moveTo(...xy);
      else c.lineTo(...xy);
      start = false;
    }
    c.stroke();
  }
  function mark(
    c: CanvasRenderingContext2D,
    transform: ReturnType<typeof rotation>,
    size: number,
    isLocal = false,
  ) {
    c.lineWidth = 2 / size;
    c.strokeStyle = "#fff6bb";
    path(c, brush, transform, isLocal);
    const pos = pixel(transform(pin), isLocal, isLocal ? offset : undefined);
    if (!pos) return;
    c.beginPath();
    c.arc(...pos, 5 / size, 0, Math.PI * 2);
    c.fillStyle = "#ffbd51";
    c.fill();
    c.strokeStyle = "#122133";
    c.stroke();
  }
  // Only map orientation changes while panning. Keep one screen-space ray
  // table and one reusable image, bounded by the current inset dimensions.
  let rays: Float64Array | undefined;
  let image: ImageData | undefined;
  let rayLocal = false,
    rayScale = 0;
  function raster(tile = false) {
    const t = performance.now(),
      scale = bufferScale(),
      w = resolution() * scale;
    const isLocal = local();
    if (
      !rays ||
      image?.width !== w ||
      rayLocal !== isLocal ||
      rayScale !== scale
    ) {
      image = mini.createImageData(w, w);
      rays = new Float64Array(w * w * 3);
      rayLocal = isLocal;
      rayScale = scale;
      for (let j = 0; j < w; j++)
        for (let i = 0; i < w; i++) {
          const point = disc(
            ((2 * i + 1) / w - 1) * scale,
            (1 - (2 * j + 1) / w) * scale,
            isLocal,
            undefined,
            scale,
          );
          if (point) rays.set(point, 3 * (j * w + i));
        }
    }
    const sampleTerrain = cached;
    const p: Point = [0, 0, 0];
    const begin = tile ? w / 2 - 16 : 0,
      end = tile ? begin + 32 : w;
    for (let j = begin; j < end; j++)
      for (let i = begin; i < end; i++) {
        const offset = 3 * (j * w + i);
        // Pixel centres on the supported even grids are strictly inside or outside.
        if (!rays[offset + 2]) continue;
        p[0] = rays[offset]!;
        p[1] = rays[offset + 1]!;
        p[2] = rays[offset + 2]!;
        const world = mapBack(p);
        const rgb = sampleTerrain
            ? sampleTerrain(world[0], world[1], world[2])
            : land(world),
          k = 4 * (j * w + i);
        image.data[k] = rgb >> 16;
        image.data[k + 1] = (rgb >> 8) & 255;
        image.data[k + 2] = rgb & 255;
        image.data[k + 3] = 255;
      }
    if (!tile) refreshMs = performance.now() - t;
    return image;
  }
  // Preserve separate strokes at crossings. Project from the mesh buffer
  // without allocating point arrays for each row and column.
  function projectGrid(lines: boolean, edges: boolean) {
    const { n, positions } = grid,
      side = n + 1;
    const matrix = Matrix.Identity();
    view.toRotationMatrix(matrix);
    const m = matrix.m;
    const strokes: { edge: boolean; path: Path2D }[] = [];
    function trace(start: number, stride: number, edge: boolean) {
      const path = new Path2D();
      let move = true;
      for (let j = 0; j <= n; j += 2) {
        const k = 3 * (start + j * stride);
        const x = positions[k]!,
          y = positions[k + 1]!,
          z = positions[k + 2]!;
        if (x * m[2]! + y * m[6]! + z * m[10]! > 0) {
          move = true;
          continue;
        }
        const u = x * m[0]! + y * m[4]! + z * m[8]!,
          v = x * m[1]! + y * m[5]! + z * m[9]!;
        if (move) path.moveTo(u, v);
        else path.lineTo(u, v);
        move = false;
      }
      strokes.push({ edge, path });
    }
    for (let f = 0; f < 6; f++)
      for (let i = 0; i <= n; i += 8) {
        const edge = i === 0 || i === n;
        if (edge ? !edges : !lines) continue;
        const start = f * side * side;
        trace(start + i, side, edge);
        trace(start + i * side, 1, edge);
      }
    return { grid, view, lines, edges, strokes };
  }
  let paths: ReturnType<typeof projectGrid> | undefined;
  function draw() {
    const t = performance.now();
    const w = ink.clientWidth;
    if (!w) return;
    const scale = Math.min(2, devicePixelRatio);
    const width = Math.round(w * scale);
    if (ink.width !== width || ink.height !== width)
      ink.width = ink.height = width;
    else {
      ctx.resetTransform();
      ctx.clearRect(0, 0, width, width);
    }
    const r = ink.width * 0.45 * zoom;
    ctx.setTransform(r, 0, 0, -r, ink.width / 2, ink.height / 2);
    const lines = input("grid").checked,
      edges = input("edges").checked;
    if (lines || edges) {
      if (
        !paths ||
        paths.grid !== grid ||
        paths.view !== view ||
        paths.lines !== lines ||
        paths.edges !== edges
      )
        paths = projectGrid(lines, edges);
      for (const { edge, path } of paths.strokes) {
        ctx.strokeStyle = edge ? "#ffd692cc" : "#caf6ef50";
        ctx.lineWidth = ((edge ? 1.25 : 0.7) * scale) / r;
        ctx.stroke(path);
      }
    }
    mark(ctx, forward, r / scale);
    if (mapEnabled()) {
      const mapStart = performance.now();
      syncRegion(mapStart);
      if (!base) {
        base = raster();
        refreshed = true;
        if (terrain.width !== base.width)
          terrain.width = terrain.height = base.width;
        surface.putImageData(base, 0, 0);
      }
      const size = resolution(),
        halfSize = size / 2,
        pad = (base.width - size) / 2;
      mini.resetTransform();
      mini.clearRect(0, 0, map.width, map.height);
      mini.drawImage(
        terrain,
        pad + offset[0] * halfSize,
        pad - offset[1] * halfSize,
        size,
        size,
        0,
        0,
        map.width,
        map.height,
      );
      const half = map.width / 2;
      mini.setTransform(half, 0, 0, -half, half, half);
      mini.strokeStyle = "#ffffffaa";
      mini.lineWidth = 1.6 / half;
      const bound = 1 / (zoom * 0.9);
      // Intersect viewport rays with the near hemisphere. Clip at the limb.
      const clipStart = performance.now();
      const footprint: Point[] = [];
      for (let i = 0; i <= 128; i++) {
        const a = (i * Math.PI) / 64,
          x = Math.cos(a),
          y = Math.sin(a);
        const len = Math.min(1, bound / Math.max(Math.abs(x), Math.abs(y)));
        footprint.push(
          back([x * len, y * len, -Math.sqrt(Math.max(0, 1 - len * len))]),
        );
      }
      path(mini, footprint, mapForward, local());
      footprintMs = performance.now() - clipStart;
      mark(mini, mapForward, half, local());
      if (local()) {
        const center = pixel(mapForward(back([0, 0, -1])), true, offset);
        if (center) {
          const [x, y] = center,
            d = 6 / half;
          mini.beginPath();
          mini.moveTo(x - d, y);
          mini.lineTo(x + d, y);
          mini.moveTo(x, y - d);
          mini.lineTo(x, y + d);
          mini.strokeStyle = "#072541";
          mini.lineWidth = 3 / half;
          mini.stroke();
          mini.strokeStyle = "#fff";
          mini.lineWidth = 1.5 / half;
          mini.stroke();
        }
      }
      mapMs = performance.now() - mapStart;
    }
    overlayMs = performance.now() - t;
    dirty = false;
  }
  // A contact spanning map and main viewport cannot select either surface.
  const contacts = new Set<number>();
  let mixed = false;
  const signal = ctrl.signal;
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (!contacts.size) mixed = false;
      contacts.add(e.pointerId);
    },
    { signal, capture: true },
  );
  for (const name of ["pointercancel", "pointerup"] as const)
    document.addEventListener(name, (e) => contacts.delete(e.pointerId), {
      signal,
      capture: true,
    });
  function gestures(node: HTMLCanvasElement, isMap: boolean) {
    const active = new Map<number, [number, number]>();
    let moved = false,
      startX = 0,
      startY = 0;
    const options = { signal: ctrl.signal };
    function distance() {
      const [a, b] = [...active.values()];
      return a && b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 0;
    }
    node.addEventListener(
      "pointerdown",
      (e) => {
        node.setPointerCapture(e.pointerId);
        active.set(e.pointerId, [e.clientX, e.clientY]);
        startX = e.clientX;
        startY = e.clientY;
        if (active.size !== contacts.size) mixed = true;
        moved = active.size > 1;
      },
      options,
    );
    node.addEventListener(
      "pointermove",
      (e) => {
        const last = active.get(e.pointerId);
        if (motion || !last || mixed || contacts.size !== active.size) return;
        if (!moved && Math.hypot(e.clientX - startX, e.clientY - startY) < 6)
          return;
        moved = true;
        const old = distance();
        active.set(e.pointerId, [e.clientX, e.clientY]);
        if (old) {
          if (!isMap) setZoom((zoom * distance()) / old);
          return;
        }
        const speed = 2.4 / node.clientWidth / (isMap ? 1 : zoom);
        const q = turn(
          (e.clientX - last[0]) * speed,
          (e.clientY - last[1]) * speed,
        );
        if (isMap) {
          if (local()) return;
          inset = q.multiply(inset).normalize();
        } else view = q.multiply(view).normalize();
        update(isMap);
      },
      options,
    );
    node.addEventListener(
      "pointerup",
      (e) => {
        if (
          !active.delete(e.pointerId) ||
          motion ||
          moved ||
          mixed ||
          contacts.size !== active.size ||
          Math.hypot(e.clientX - startX, e.clientY - startY) >= 6
        )
          return;
        const box = node.getBoundingClientRect();
        const r = box.width * (isMap ? 0.5 : 0.45 * zoom);
        const p = disc(
          (e.clientX - box.left - box.width / 2) / r,
          (box.top + box.height / 2 - e.clientY) / r,
          isMap && local(),
          isMap && local() ? offset : undefined,
        );
        if (p) {
          pin = unit(...(isMap ? mapBack : back)(p));
          select();
        }
      },
      options,
    );
    node.addEventListener(
      "lostpointercapture",
      (e) => active.delete(e.pointerId),
      options,
    );
  }
  for (const [key, delta] of [
    ["left", -0.3],
    ["right", 0.3],
  ] as const)
    on(el(key), "click", () => {
      view = turn(delta, 0).multiply(view).normalize();
      update(false);
    });
  gestures(canvas, false);
  gestures(map, true);
  canvas.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      setZoom(zoom * Math.exp(-e.deltaY * 0.0015));
    },
    { passive: false, signal: ctrl.signal },
  );
  on(el("plus"), "click", () => setZoom(zoom * 1.35));
  on(el("minus"), "click", () => setZoom(zoom / 1.35));
  on(el("focus"), "click", focus);
  el("presets")
    .querySelectorAll("button")
    .forEach((btn, i) =>
      on(btn, "click", () => {
        pin = presets[i]!;
        select();
        focus();
      }),
    );
  for (const k of ["projection", "size"]) on(el(k), "change", rebuild);
  for (const k of ["grid", "edges"])
    on(el(k), "change", () => {
      resetResults();
      dirty = true;
    });
  on(el("heat"), "change", () => {
    resetResults();
    const heat = input("heat").checked;
    grid.recolor(target, heat);
    el("scale").hidden = !heat;
  });
  on(el("radius"), "change", select);
  on(el("sampler"), "change", configureCache);
  for (const name of ["resolution", "rate", "behaviour"])
    on(el(name), "change", options);
  on(el("view"), "change", () => {
    configureCache();
    el("inset").hidden = !mapEnabled();
    inset = view.clone();
    options();
  });
  on(el("mapSize"), "click", () => {
    const big = el("inset").classList.toggle("large");
    el("mapSize").setAttribute(
      "aria-label",
      big ? "Shrink minimap" : "Expand minimap",
    );
    map.width = map.height = big ? 320 : 192;
    update();
  });
  const observer = new ResizeObserver(() => {
    dirty = true;
  });
  observer.observe(canvas);
  // Babylon resets its counters before the rotation export runs.
  let activeTriangles = 0;
  scene.onAfterRenderObservable.add(() => {
    activeTriangles = scene.getActiveIndices() / 3;
  });
  scene.onBeforeRenderObservable.add(() => {
    if (motion) advanceMotion();
    else if (dirty || (pending && clock.due(performance.now()))) draw();
  });
  let saved = "";
  const measure = el("measure") as HTMLButtonElement;
  function resetResults() {
    saved = "";
    timings = {};
    el("saveTrial").classList.remove("ready");
    el("benchText").textContent = "Drag to turn · Pinch to zoom · Tap to mark";
  }
  on(el("saveTrial"), "click", () => {
    if (!saved) return;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([saved], { type: "application/json" }),
    );
    link.download =
      [
        "Ascend-M05",
        grid.m,
        grid.n,
        input("view").value,
        sampler(),
        resolution(),
        ...(local() ? [behaviour(), rate() ? rate() + "Hz" : "frame"] : []),
        engine.isWebGPU ? "WebGPU" : "WebGL2",
      ].join("-") + ".json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });
  const settings = () =>
    [
      grid.m,
      grid.n,
      input("view").value,
      map.width,
      input("radius").value,
      input("heat").checked,
      input("grid").checked,
      input("edges").checked,
      ink.clientWidth,
      zoom,
      view.toString(),
      inset.toString(),
      pin.join(),
      sampler(),
      resolution(),
      local() ? behaviour() : "-",
      local() ? rate() : "-",
    ].join("/");
  function save(
    kind: string,
    start: string,
    series: Record<string, number[]>,
    checksum?: number,
  ) {
    for (const [name, values] of Object.entries(series)) {
      if (values.length)
        timings[name] = [0.5, 0.95]
          .map((f) => percentile(values, f).toFixed(2))
          .join(" / ");
    }
    saved = JSON.stringify(
      {
        build: import.meta.env.VITE_ASCEND_BUILD,
        backend: engine.isWebGPU ? "WebGPU" : "WebGL 2",
        settings: start,
        viewport: [innerWidth, innerHeight],
        activeTriangles,
        summary: report(),
        samplesMs: series,
        kind,
        checksum,
      },
      null,
      2,
    );

    el("saveTrial").classList.add("ready");
  }
  const motionButton = el("motion") as HTMLButtonElement;
  let motion:
    | {
        trial: MotionTrial;
        original: Quaternion;
        inset: Quaternion;
        offset: Offset;
        start: string;
        width: number;
        progress: string;
        unlock: () => void;
      }
    | undefined;
  function endMotion(message: string) {
    if (!motion) return;
    motion.unlock();
    view = motion.original;
    inset = motion.inset;
    offset = motion.offset;
    base = undefined;
    update(false);
    // Restore the pre-trial regional anchor, including a nonzero crop.
    if (local()) {
      mapForward = rotation(inset);
      mapBack = rotation(inset.conjugate());
      pending = false;
    }
    motion = undefined;
    measure.disabled = false;
    motionButton.textContent = "Test rotation · 60 s";
    el("benchText").textContent = message;
  }
  function advanceMotion() {
    if (!motion) return;
    const { trial, original, start, width } = motion;
    if (width !== ink.clientWidth) {
      endMotion("View resized. Please retry.");
      return;
    }
    const step = trial.step(performance.now());
    if (step.done) {
      endMotion("Done");
      timings = {
        Benchmark: "Rotation · median / p95 in ms",
        ...trial.summary(),
      };
      save("rotation", start, {
        "Motion frame": trial.frames,
        "Motion overlay": trial.overlays,
        "Motion raster": trial.rasters,
        "Motion map": trial.maps,
        "Raster updates": trial.updates,
      });
      el("benchText").textContent =
        "Done · " +
        timings["Motion FPS"] +
        " FPS · " +
        percentile(trial.frames, 0.95).toFixed(1) +
        " ms p95";
      return;
    }
    const progress = step.sampling
      ? "Rotating · " + step.remaining + " s left"
      : "Warming up…";
    if (progress !== motion.progress)
      el("benchText").textContent = motion.progress = progress;
    view = turn(step.yaw, 0).multiply(original).normalize();
    update(false);
    draw();
    if (step.sampling) {
      trial.overlays.push(overlayMs);
      if (mapEnabled()) {
        trial.maps.push(mapMs);
        trial.rasters.push(refreshed ? refreshMs : 0);
        if (refreshed) trial.updates.push(refreshMs);
      }
    }
  }
  on(motionButton, "click", () => {
    if (motion) {
      endMotion("Rotation cancelled.");
      return;
    }
    resetResults();
    // Freeze the test inputs, leaving scrolling and the explicit Stop action available.
    const controls = document.querySelectorAll<
      HTMLButtonElement | HTMLInputElement | HTMLSelectElement
    >("section aside :is(button,input,select):enabled:not(#motion)");
    for (const control of controls) control.disabled = true;
    el("stage").inert = true;
    if (local()) base = undefined;
    const release = keepScreenAwake(el("wakeHint"));
    motionButton.textContent = "Stop rotation";
    motion = {
      unlock() {
        release();
        el("stage").inert = false;
        for (const control of controls) control.disabled = false;
      },
      trial: new MotionTrial(),
      original: view,
      inset,
      offset,
      start: settings(),
      width: ink.clientWidth,
      progress: "",
    };
  });
  let worker: Worker | undefined, timeout: number | undefined;
  let cached: ReturnType<typeof geographySampler> | undefined;
  let cacheBytes = 0,
    cacheMs = 0;
  const sampler = () =>
    !mapEnabled() ? "Off" : cached ? "Cached" : worker ? "Building" : "Direct";
  function stopWorker() {
    window.clearTimeout(timeout);
    worker?.terminate();
    worker = undefined;
  }
  function configureCache() {
    resetResults();
    invalidate();
    const note = el("cacheNote");
    el("sampling").hidden = !mapEnabled();
    if (
      mapEnabled() &&
      input("sampler").value === "Cached" &&
      (cached || worker)
    )
      return;
    stopWorker();
    measure.disabled = motionButton.disabled = false;
    cached = undefined;
    cacheBytes = cacheMs = 0;
    note.textContent = "Calculates terrain per pixel";
    if (!mapEnabled() || input("sampler").value !== "Cached") return;
    note.textContent = "Building terrain cache…";
    measure.disabled = motionButton.disabled = true;
    const began = performance.now();
    function fallback() {
      if (ctrl.signal.aborted) return;
      input("sampler").value = "Direct";
      configureCache();
      note.textContent = "Cache unavailable · using Direct";
    }
    try {
      const job = new Worker(
        new URL("../world/geography.worker.ts", import.meta.url),
        { type: "module" },
      );
      worker = job;
      timeout = window.setTimeout(fallback, 15000);
      job.onerror = job.onmessageerror = () => {
        if (job === worker) fallback();
      };
      job.onmessage = (event: MessageEvent<Float32Array>) => {
        if (job !== worker) return;
        try {
          cached = geographySampler(event.data);
          cacheBytes = event.data.byteLength;
          cacheMs = performance.now() - began;
          stopWorker();
          invalidate();
          note.textContent =
            "Ready · " + (cacheBytes / 1048576).toFixed(2) + " MiB";
          measure.disabled = motionButton.disabled = false;
        } catch {
          fallback();
        }
      };
    } catch {
      fallback();
    }
  }
  function invalidate() {
    pending = local();
    base = undefined;
    dirty = true;
  }
  on(terrain, "contextrestored", invalidate);
  on(map, "contextrestored", invalidate);
  on(ink, "contextrestored", invalidate);
  let generation = 0;
  document.addEventListener(
    "visibilitychange",
    () => {
      endMotion("Trial interrupted. Please retry.");
      generation++;
      if (!document.hidden) invalidate();
    },
    { signal: ctrl.signal },
  );
  on(measure, "click", async () => {
    resetResults();
    if (pending) {
      base = undefined;
      draw();
    }
    input("sampler").disabled = input("view").disabled = true;
    motionButton.disabled = true;
    measure.disabled = true;
    const start = settings(),
      epoch = generation;
    try {
      const data = trial(grid.m, local(), local() ? offset : undefined);
      const frames: number[] = [],
        paint: number[] = [],
        cached: number[] = [],
        tiles: number[] = [],
        clips: number[] = [],
        rasters: number[] = [];
      const next = () =>
        new Promise<number>((done) => requestAnimationFrame(done));
      let last = await next();
      for (let i = -3; i < 30; i++) {
        if (ctrl.signal.aborted) return;
        if (generation !== epoch || start !== settings()) {
          el("benchText").textContent =
            "View changed. Run again with the same view.";
          return;
        }
        el("benchText").textContent =
          "Measuring · " + Math.max(0, i + 1) + " / 30";
        const now = await next();
        if (ctrl.signal.aborted) return;
        if (epoch !== generation || start !== settings()) {
          el("benchText").textContent = "Trial interrupted. Please retry.";
          return;
        }
        if (i >= 0) frames.push(now - last);
        last = now;
        if (i < 15) {
          draw();
          if (i >= 0) cached.push(overlayMs);
        } else {
          data.run(mapBack);
          if (mapEnabled()) base = undefined;
          draw();
          paint.push(overlayMs);
          if (mapEnabled()) {
            rasters.push(refreshMs);
            clips.push(footprintMs);
            const t = performance.now();
            raster(true);
            tiles.push(performance.now() - t);
          }
        }
      }
      const series = {
        ...data.samples,
        "Cached overlay": cached,
        Redraw: paint,
        Raster: rasters,
        "32px tile CPU": tiles,
        "Footprint clip": clips,
        "Cached frame": frames.slice(1, 15),
        "Loaded frame": frames.slice(16),
      };
      timings = {
        Benchmark: "Median / p95 in ms · " + data.count + " queries per batch",
        "Max direction error": (data.error / deg).toExponential(2) + "°",
        "Disc error":
          ((data.discError * map.width) / 2).toExponential(2) + " px",
      };
      save("short", start, series, data.checksum);
      el("benchText").textContent =
        "Done · 4,096 scattered lookups in " +
        percentile(data.samples.Scattered!, 0.5).toFixed(2) +
        " ms median. Details in Diagnostics.";
    } finally {
      if (!ctrl.signal.aborted) {
        input("sampler").disabled = input("view").disabled = false;
        motionButton.disabled = measure.disabled = false;
      }
    }
  });
  input("sampler").disabled = input("view").disabled = false;
  motionButton.disabled = measure.disabled = false;
  motionButton.textContent = "Test rotation · 60 s";
  el("inset").hidden = !mapEnabled();
  rebuild();
  options();
  configureCache();
  const report = () => {
    const { stats: s } = grid;
    return {
      Projection: grid.m,
      "Cells per face": grid.n + "²",
      "Grid build": grid.build.toFixed(2) + " ms",
      "Terrain surface RGBA estimate": mapEnabled()
        ? 4 * (resolution() * bufferScale()) ** 2 + " bytes"
        : "Off",
      "Inset buffers":
        (rays?.byteLength ?? 0) + (image?.data.byteLength ?? 0) + " bytes",
      "CPU arrays": grid.bytes + " bytes",
      "Area range / mean": [s.min / s.mean, s.max / s.mean]
        .map((x) => x.toFixed(5))
        .join(" – "),
      "RMS area": el("rms").textContent!,
      "Worst cell (+Z)":
        (s.worst % grid.n) + ", " + Math.floor(s.worst / grid.n),
      "Edge range (rad)": s.short.toFixed(6) + " – " + s.long.toFixed(6),
      "Max aspect": s.aspect.toFixed(4),
      "Max skew": (s.skew / deg).toFixed(3) + "°",
      "Pin direction": pin.map((x) => x.toFixed(6)).join(", "),
      Brush: input("radius").value + "° · " + sample.hits + " cells",
      "Cap error": (100 * sample.error).toFixed(3) + "%",
      "Cell snap": snap.toFixed(5) + "°",
      "Round trip": lookupError.toExponential(3) + "°",
      Inset: input("view").value,
      "Map terrain": sampler(),
      "Terrain width": mapEnabled() ? resolution() + " px" : "Off",
      "Backing width": mapEnabled()
        ? resolution() * bufferScale() + " px"
        : "Off",
      "Marker width": mapEnabled() ? map.width + " px" : "Off",
      "Local mode": local() ? behaviour() : "—",
      "Refresh target": local()
        ? rate()
          ? rate() + " Hz"
          : "Every frame"
        : "—",
      "Cache bytes": String(cacheBytes),
      "Cache ready": cached ? cacheMs.toFixed(2) + " ms" : "—",
      "Last raster": mapEnabled() ? refreshMs.toFixed(2) + " ms" : "Off",
      "Last overlay": overlayMs.toFixed(2) + " ms",
      ...timings,
    };
  };
  return {
    scene,
    target,
    lab: undefined,
    atlas: {
      report,
      snapshot: () => ({ pin, zoom, view: motion?.original ?? view, inset }),
      dispose() {
        stopWorker();
        motion?.unlock();
        ctrl.abort();
        observer.disconnect();
      },
    },
  };
}
