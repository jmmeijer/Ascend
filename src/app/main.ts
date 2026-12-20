import "./style.css";
import { diagnostics, type Session } from "./diagnostics";
import { candidates, webGPUFailure } from "./startup";
import { render } from "../render/session";

const host = document.querySelector<HTMLElement>("#planet")!;
const status = document.querySelector<HTMLElement>("[role=status]")!;
const retry = document.querySelector<HTMLButtonElement>("#retry")!;
const forceGL = new URL(location.href).searchParams.get("backend") === "webgl2";
let session: Session | undefined;
const report = diagnostics(() => session);
let revision = 0;
async function start() {
  const id = ++revision;
  const began = id === 1 ? 0 : performance.now();
  retry.hidden = true;
  status.dataset.state = "loading";
  status.textContent = "Starting graphics…";
  session?.dispose();
  session = undefined;
  report(
    forceGL
      ? "Skipped · forced WebGL 2"
      : !("gpu" in navigator)
        ? "API unavailable"
        : "Starting",
  );
  for (const backend of candidates(forceGL, "gpu" in navigator)) {
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-label", "Aethea, a sunlit ocean planet");
    host.replaceChildren(canvas);
    let ready = false;
    let interrupted = false;
    try {
      const result = await render(canvas, backend, () => {
        interrupted = true;
        if (ready && revision === id)
          queueMicrotask(() => {
            if (revision === id) void start();
          });
      });
      if (id !== revision || interrupted) {
        result.dispose();
        if (id !== revision) return;
        if (backend === "WebGPU") report("Interrupted before first draw");
        continue;
      }
      session = { ...result, firstDrawMs: performance.now() - began };
      if (backend === "WebGPU") report("Active");
      ready = true;
      status.textContent = result.backend;
      status.dataset.state = "ready";
      performance.mark("ascend-ready");
      return;
    } catch (error) {
      console.warn(backend, error);
      if (id !== revision) return;
      if (backend === "WebGPU") report(webGPUFailure(error));
    }
  }
  host.replaceChildren();
  status.dataset.state = "error";
  status.textContent =
    "Graphics unavailable. Check hardware acceleration or try another browser.";
  retry.hidden = false;
}
retry.addEventListener("click", () => void start());
void start();
if (forceGL) {
  const link = document.querySelector<HTMLAnchorElement>("#mode")!;
  link.href = "./";
  link.textContent = "Automatic graphics";
}
