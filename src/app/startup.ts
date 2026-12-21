import type { Backend } from "../render/session";
export function candidates(forceGL: boolean, available: boolean): Backend[] {
  return !forceGL && available ? ["WebGPU", "WebGL 2"] : ["WebGL 2"];
}

// Keep raw exceptions out of the copyable report. A null adapter doesn't reveal why.
export function webGPUFailure(error: unknown) {
  const message = String(error);
  if (/adapter is null|could not retrieve a webgpu adapter/i.test(message))
    return "No adapter returned";
  if (/device/i.test(message)) return "Device initialisation failed";
  if (/timed out/i.test(message)) return "First draw timed out";
  return "Initialisation failed";
}

export function whenVisible() {
  return new Promise<void>((resolve) => {
    function resume() {
      if (document.hidden) return;
      document.removeEventListener("visibilitychange", resume);
      resolve();
    }
    document.addEventListener("visibilitychange", resume);
    resume();
  });
}
