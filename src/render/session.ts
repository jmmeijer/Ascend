import { probe } from "./compute";
import { Engine } from "@babylonjs/core/Engines/engine";
import type { WebGPUEngine } from "@babylonjs/core/Engines/webgpuEngine";
import { SceneInstrumentation } from "@babylonjs/core/Instrumentation/sceneInstrumentation";
import { FrameMeter } from "./metrics";
import { planetScene } from "./planet";

import type { DropSnapshot } from "../physics/drop";
export class PhysicsError extends Error {}
export type Backend = "WebGPU" | "WebGL 2";
export async function render(
  canvas: HTMLCanvasElement,
  backend: Backend,
  lost: (reason: string) => void,
  show?: (message: string) => void,
  restore?: DropSnapshot,
  geometry: boolean | "surface" = false,
  view?: import("./geometry").GeometryView,
  signal?: AbortSignal,
) {
  let engine: Engine | WebGPUEngine | undefined;
  let compute: ReturnType<typeof probe> | undefined;
  const meter = new FrameMeter();
  let atlas:
    | ReturnType<typeof import("./geometry").geometryScene>["atlas"]
    | ReturnType<typeof import("./surface").surfaceScene>["atlas"]
    | undefined;
  const sessionId = crypto.getRandomValues(new Uint32Array(1))[0]!.toString(16);
  let hiddenAt = 0,
    before = 0,
    trace = "No return recorded";
  const pause = () => {
    if (document.hidden) {
      hiddenAt = performance.now();
      before = lab?.clock.snapshot.step ?? 0;
    } else if (hiddenAt) {
      trace =
        ((performance.now() - hiddenAt) / 1000).toFixed(1) +
        " s hidden" +
        (lab ? " · steps " + before + " → " + lab.clock.snapshot.step : "");
      hiddenAt = 0;
    }
    meter.pause();
    lab?.clock.resetTime();
  };
  let instrumentation: SceneInstrumentation | undefined;
  const resize = () => engine?.resize();
  let lab:
    | Awaited<ReturnType<typeof import("../physics/drop").dropScene>>["lab"]
    | undefined;
  let interrupted = false;
  let failDraw: ((error: Error) => void) | undefined;
  const onLost = () => {
    if (interrupted) return;
    interrupted = true;
    lost("Context lost");
    failDraw?.(new Error("Context lost before first draw"));
  };
  const dispose = () => {
    interrupted = true;
    canvas.removeEventListener("webglcontextlost", onLost);
    window.removeEventListener("resize", resize);
    document.removeEventListener("visibilitychange", pause);
    atlas?.dispose();
    compute?.dispose();
    instrumentation?.dispose();
    engine?.stopRenderLoop();
    lab?.dispose();
    lab = undefined;
    engine?.dispose();
    engine = undefined;
  };
  try {
    if (backend === "WebGPU") {
      const { WebGPUEngine } =
        await import("@babylonjs/core/Engines/webgpuEngine");
      const gpu = new WebGPUEngine(canvas, {
        antialias: true,
        enableAllFeatures: false,
        doNotHandleContextLost: true,
      });
      engine = gpu;
      await gpu.initAsync();
    } else {
      const context = canvas.getContext("webgl2", {
        antialias: true,
        alpha: true,
        failIfMajorPerformanceCaveat: false,
      });
      if (!context) throw new Error("WebGL 2 unavailable");
      const gl = new Engine(context);
      engine = gl;
      if (gl.webGLVersion !== 2) throw new Error("WebGL 2 required");
    }
    const active = engine;
    // Ascend replaces the whole session. Avoid a concurrent Babylon restore.
    if (active.isWebGPU)
      void (active as WebGPUEngine)._device.lost.then(onLost);
    else canvas.addEventListener("webglcontextlost", onLost, { once: true });
    // A previous mode can finish importing after the new controls appear.
    const build =
      geometry === "surface"
        ? (await import("./surface")).surfaceScene
        : geometry
          ? (await import("./geometry")).geometryScene
          : undefined;
    signal?.throwIfAborted();
    const world = build?.(active, view);
    atlas = world?.atlas;
    const fixture =
      world ??
      (show
        ? await import("../physics/drop")
            .then((m) => m.dropScene(active, show, restore))
            .catch((cause) => {
              throw new PhysicsError("Havok failed", { cause });
            })
        : planetScene(active));
    lab = fixture.lab;
    signal?.throwIfAborted();
    if (interrupted) throw new Error("Context lost during setup");
    const { scene, target } = fixture;
    instrumentation = new SceneInstrumentation(scene);
    const info = active.getInfo();
    const gpu = [
      info.vendor,
      info.renderer,
      active.isWebGPU ? info.version : "",
    ]
      .filter((value) => value && !/^unknown/i.test(value))
      .join(" · ");
    document.addEventListener("visibilitychange", pause);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    window.addEventListener("resize", resize);
    resize();
    await new Promise<void>((resolve, reject) => {
      // Background tabs can suspend animation frames while timers still run.
      let remaining = 15000;
      let started = 0;
      let timer: number | undefined;
      function watch() {
        if (timer !== undefined) {
          window.clearTimeout(timer);
          timer = undefined;
          remaining -= performance.now() - started;
        }
        if (document.hidden) return;
        started = performance.now();
        timer = window.setTimeout(() => {
          if (document.hidden) return;
          failDraw?.(new Error("First draw timed out"));
        }, remaining);
      }
      const cancel = () =>
        finish(new DOMException("Mode changed", "AbortError"));
      signal?.addEventListener("abort", cancel, { once: true });
      function finish(error?: unknown) {
        signal?.removeEventListener("abort", cancel);
        window.clearTimeout(timer);
        document.removeEventListener("visibilitychange", watch);
        failDraw = undefined;
        if (error) reject(error);
        else resolve();
      }
      failDraw = finish;
      document.addEventListener("visibilitychange", watch);
      watch();
      let drawn = false;
      target.onAfterRenderObservable.addOnce(() => {
        drawn = true;
      });
      active.runRenderLoop(() => {
        if (document.hidden || interrupted) return;
        try {
          if (!atlas && !lab && !reduced.matches)
            target.rotation.y += Math.min(active.getDeltaTime(), 50) * 0.00008;
          lab?.clock.frame(performance.now(), document.hidden);
          scene.render();
          if (!document.hidden) meter.frame(performance.now());
          if (drawn) {
            drawn = false;
            finish();
          }
        } catch (error) {
          active.stopRenderLoop();
          if (failDraw) finish(error);
          else lost("Render failed");
        }
      });
    });
    compute = probe(
      active.isWebGPU && active.getCaps().supportComputeShaders
        ? (active as WebGPUEngine)._device
        : undefined,
      active.isWebGPU,
    );
    return {
      dispose,
      compute,
      atlas,
      suspension: () => ({ Session: sessionId, "Last return": trace }),
      lab,
      gpu,
      stats: () => ({
        sample: meter.latest,
        resources: [
          scene.meshes.length,
          scene.materials.length,
          scene.textures.length,
        ].join(" / "),
        calls: instrumentation!.drawCallsCounter.current,
        triangles: Math.floor(scene.getActiveIndices() / 3),
        width: active.getRenderWidth(),
        height: active.getRenderHeight(),
      }),
      backend: active.isWebGPU ? "WebGPU" : "WebGL 2",
    };
  } catch (error) {
    dispose();
    throw error;
  }
}
