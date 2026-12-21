import type { render } from "../render/session";
export type Session = Awaited<ReturnType<typeof render>> & {
  firstDrawMs: number;
};
const panel = document.querySelector<HTMLDialogElement>("#diagnostics")!;
const open = document.querySelector<HTMLButtonElement>("#inspect")!;
const close = panel.querySelector<HTMLButtonElement>("#close")!;
const copy = panel.querySelector<HTMLButtonElement>("#copy")!;
const manual = panel.querySelector("textarea")!;
const feedback = panel.querySelector<HTMLElement>("#feedback")!;
const list = panel.querySelector("dl")!;
const resolution = (x: number, y: number) => x + " × " + y;

export function diagnostics(getSession: () => Session | undefined) {
  let timer: number | undefined;
  const cells = new Map<string, HTMLElement>();
  function refresh() {
    const session = getSession();
    const frame = session?.stats();
    const sample = frame?.sample;
    const rows: Record<string, string> = {
      Build: "M03 · " + import.meta.env.VITE_ASCEND_BUILD,
      Renderer: session?.backend ?? "Inactive",
      WebGPU: webGPU,
      GPU: session?.gpu || "Unavailable",
      "First draw": session ? session.firstDrawMs.toFixed(0) + " ms" : "—",
      FPS: sample?.fps.toFixed(1) ?? "—",
      "Average / min FPS": sample
        ? sample.average.toFixed(1) + " / " + sample.minimum.toFixed(1)
        : "—",
      "Frame interval": sample ? sample.frameMs.toFixed(2) + " ms" : "—",
      "Sampled time": sample ? sample.seconds.toFixed(1) + " s" : "—",
      "Draw calls": frame?.calls.toString() ?? "—",
      Triangles: frame?.triangles.toLocaleString("en-US") ?? "—",
      "Screen (CSS px)": resolution(screen.width, screen.height),
      "Viewport (CSS px)": resolution(innerWidth, innerHeight),
      "Render (px)": frame ? resolution(frame.width, frame.height) : "—",
      "Pixel ratio": String(devicePixelRatio),
      ...session?.lab?.report(),
    };
    for (const [key, value] of Object.entries(rows)) {
      let cell = cells.get(key);
      if (!cell) {
        const label = document.createElement("dt");
        label.textContent = key;
        cell = document.createElement("dd");
        list.append(label, cell);
        cells.set(key, cell);
      }
      if (cell.textContent !== value) cell.textContent = value;
    }
    return Object.entries(rows)
      .map(([k, v]) => k + ": " + v)
      .join("\n");
  }
  let webGPU = "Starting";
  open.onclick = () => {
    feedback.textContent = "";
    manual.hidden = true;
    refresh();
    panel.showModal();
    timer = window.setInterval(refresh, 500);
  };
  close.onclick = () => panel.close();
  panel.onclose = () => {
    clearInterval(timer);
    open.focus();
  };
  copy.onclick = async () => {
    const report = refresh();
    manual.hidden = true;
    try {
      await navigator.clipboard.writeText(report);
      feedback.textContent = "Copied";
    } catch {
      manual.value = report;
      manual.hidden = false;
      manual.focus();
      manual.select();
      feedback.textContent = "Select and copy below";
    }
  };
  return (reason: string) => {
    webGPU = reason;
    if (panel.open) refresh();
  };
}
