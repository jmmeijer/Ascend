import { Engine } from "@babylonjs/core/Engines/engine";
import type { AbstractEngine } from "@babylonjs/core/Engines/abstractEngine";
import { planetScene } from "./planet";

export type Backend = "WebGPU" | "WebGL 2";
export async function render(
  canvas: HTMLCanvasElement,
  backend: Backend,
  lost: () => void,
) {
  let engine: AbstractEngine | undefined;
  const resize = () => engine?.resize();
  const dispose = () => {
    canvas.removeEventListener("webglcontextlost", lost);
    window.removeEventListener("resize", resize);
    engine?.stopRenderLoop();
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
    if (active.isWebGPU) active.onContextLostObservable.addOnce(lost);
    else canvas.addEventListener("webglcontextlost", lost, { once: true });
    const { scene, globe } = planetScene(active);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    window.addEventListener("resize", resize);
    resize();
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(
        () => reject(new Error("First draw timed out")),
        15000,
      );
      let drawn = false;
      globe.onAfterRenderObservable.addOnce(() => {
        drawn = true;
      });
      active.runRenderLoop(() => {
        try {
          if (!reduced.matches)
            globe.rotation.y += Math.min(active.getDeltaTime(), 50) * 0.00008;
          scene.render();
          if (drawn) {
            drawn = false;
            clearTimeout(timer);
            resolve();
          }
        } catch (error) {
          clearTimeout(timer);
          active.stopRenderLoop();
          reject(error);
          lost();
        }
      });
    });
    return { dispose, backend: active.isWebGPU ? "WebGPU" : "WebGL 2" };
  } catch (error) {
    dispose();
    throw error;
  }
}
