import type { Backend } from "../render/session";
export function candidates(forceGL: boolean, available: boolean): Backend[] {
  return !forceGL && available ? ["WebGPU", "WebGL 2"] : ["WebGL 2"];
}
