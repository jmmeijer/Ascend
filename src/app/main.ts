import { setupMusic } from "./music";
import { diagnostics, type Session } from "./diagnostics";
import { candidates, webGPUFailure, whenVisible } from "./startup";
import { render, PhysicsError } from "../render/session";

import type { DropSnapshot } from "../physics/drop";
import "./style.css";
import "./geometry.css";
import markup from "./geometry.html?raw";
import surfaceMarkup from "./surface.html?raw";
setupMusic();
let session: Session | undefined;
let interruption = "None";
const report = diagnostics(
  () => session,
  () => interruption,
);

// Keep the header (and its playing media element) alive across lab changes.
const section = document.querySelector("section")!.cloneNode(true);
const footer = document.querySelector("footer")!.cloneNode(true);
const homeTitle = document.title;
let unmount = mount(0);

function changeMode() {
  unmount();
  document.querySelector<HTMLDialogElement>("#diagnostics")!.close();
  document.body.classList.remove("physics", "geometry");
  document.title = homeTitle;
  document.querySelector("section")!.replaceWith(section.cloneNode(true));
  document.querySelector("footer")!.replaceWith(footer.cloneNode(true));
  interruption = "None";
  unmount = mount();
  window.scrollTo(0, 0);
}

document.addEventListener("click", (event) => {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    !(event.target instanceof Element)
  )
    return;
  const link = event.target.closest<HTMLAnchorElement>(
    "a:is(#lab,#geometry,#surface,#mode)",
  );
  if (!link || link.target || link.hasAttribute("download")) return;
  const next = new URL(link.href);
  if (next.origin !== location.origin || next.pathname !== location.pathname)
    return;
  event.preventDefault();
  history.pushState(null, "", next);
  changeMode();
});
window.addEventListener("popstate", changeMode);

function mount(mountedAt = performance.now()) {
  const lifetime = new AbortController();
  const params = new URL(location.href).searchParams;
  const surface = params.get("lab") === "surface";
  const geometry = surface || params.get("lab") === "geometry";
  const trial = params.get("trial");
  const mapTrial = !surface && (trial === "cached" || trial === "direct");
  if (geometry) {
    document.body.classList.add("geometry");
    document.title = surface ? "Ascend · Surface lab" : "Ascend · Geometry lab";
    document.querySelector("section")!.innerHTML = surface
      ? surfaceMarkup
      : markup;
    if (surface) {
      const detail = params.get("detail");
      if (detail && ["32", "128", "256"].includes(detail))
        document.querySelector<HTMLSelectElement>("#detail")!.value = detail;
    }
    if (mapTrial) {
      for (const id of ["resolution", "rate", "behaviour"]) {
        const select = document.querySelector<HTMLSelectElement>("#" + id)!;
        const value = params.get(id);
        if (value && Array.from(select.options).some((o) => o.value === value))
          select.value = value;
      }
      document.querySelector<HTMLSelectElement>("#size")!.value = "256";
      document.querySelector<HTMLSelectElement>("#view")!.value = "Local";
      document.querySelector<HTMLSelectElement>("#sampler")!.value =
        trial === "cached" ? "Cached" : "Direct";
    }
    document
      .querySelector("footer")!
      .insertAdjacentHTML("beforeend", '<a id="lab" href="./">Aethea</a>');
  }
  const host = document.querySelector<HTMLElement>("#planet")!;
  const status = document.querySelector<HTMLElement>("[role=status]")!;
  const retry = document.querySelector<HTMLButtonElement>("#retry")!;
  const forceGL =
    new URL(location.href).searchParams.get("backend") === "webgl2";
  const physics = new URL(location.href).searchParams.get("lab") === "physics";
  let checkpoint: DropSnapshot | undefined;
  const pause = document.querySelector<HTMLButtonElement>("#pause")!;
  function updateControls() {
    const paused = session?.lab?.clock.snapshot.paused;
    pause.textContent = paused ? "Resume" : "Pause";
    drop.disabled = !!paused;
  }
  if (!geometry)
    pause.onclick = () => {
      const clock = session?.lab?.clock;
      if (clock) clock.pause(!clock.snapshot.paused);
      updateControls();
    };
  const drop = document.querySelector<HTMLButtonElement>("#drop")!;
  const link = document.querySelector<HTMLAnchorElement>("#lab")!;
  const message = document.querySelector("p")!;
  const show = (text: string) => {
    message.textContent = text;
  };
  if (physics) {
    document.body.classList.add("physics");
    document.title = "Ascend · Physics lab";
    document.querySelector("h2")!.textContent = "Physics lab";
    link.textContent = "Back to Aethea";
    drop.onclick = () => {
      document.querySelector<HTMLElement>("#notice")!.textContent = "";
      session?.lab?.drop();
    };
  }
  link.href = physics
    ? forceGL
      ? "?backend=webgl2"
      : "./"
    : forceGL
      ? "?lab=physics&backend=webgl2"
      : "?lab=physics";

  let view: import("../render/geometry").GeometryView | undefined;
  let revision = 0;
  async function start() {
    const id = ++revision;
    let began = id === 1 ? mountedAt : performance.now();
    retry.hidden = true;
    if (!geometry) drop.hidden = pause.hidden = true;
    if (session?.atlas) view = session.atlas.snapshot();
    if (session?.lab) {
      checkpoint = session.lab.clock.snapshot;
      if (session.lab.clock.queued)
        document.querySelector<HTMLElement>("#notice")!.textContent =
          "Graphics interrupted a pending drop. Please repeat it.";
    }
    if (physics) show("Starting Havok…");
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
      if (document.hidden) {
        await whenVisible();
        began = performance.now();
      }
      if (id !== revision) return;
      const canvas = document.createElement("canvas");
      canvas.setAttribute(
        "aria-label",
        physics
          ? "A golden sphere above a stone platform"
          : "Aethea, a sunlit ocean planet",
      );
      host.replaceChildren(canvas);
      let ready = false;
      let interrupted = false;
      try {
        const result = await render(
          canvas,
          backend,
          (reason) => {
            if (revision !== id || interrupted) return;
            interruption =
              backend +
              " · " +
              reason +
              (document.hidden ? " · hidden" : " · visible");
            interrupted = true;
            if (ready && revision === id)
              queueMicrotask(() => {
                if (revision === id) void start();
              });
          },
          physics ? show : undefined,
          checkpoint,
          surface ? "surface" : geometry,
          view,
          lifetime.signal,
        );
        if (id !== revision || interrupted) {
          result.dispose();
          if (id !== revision) return;
          if (backend === "WebGPU") report("Interrupted before first draw");
          continue;
        }
        session = { ...result, firstDrawMs: performance.now() - began };
        if (backend === "WebGPU") report("Active");
        ready = true;
        if (!geometry) {
          drop.hidden = pause.hidden = !physics;
          updateControls();
        }
        status.textContent = result.backend;
        status.dataset.state = "ready";
        performance.mark("ascend-ready");
        return;
      } catch (error) {
        console.warn(backend, error);
        if (id !== revision) return;
        if (error instanceof PhysicsError) {
          host.replaceChildren();
          show("Havok could not start.");
          status.dataset.state = "error";
          status.textContent = "Physics unavailable";
          if (backend === "WebGPU")
            report("Initialized before physics failure");
          retry.hidden = false;
          return;
        }
        if (!interrupted && backend === "WebGL 2")
          interruption = backend + " · " + webGPUFailure(error);
        if (backend === "WebGPU") report(webGPUFailure(error));
      }
    }
    // The final candidate can itself lose its context during hidden setup.
    if (document.hidden) {
      await whenVisible();
      if (id === revision) void start();
      return;
    }
    host.replaceChildren();
    status.dataset.state = "error";
    if (physics) show("Unable to display the lab.");
    status.textContent =
      "Graphics unavailable. Try again to restart the renderer.";
    retry.hidden = false;
  }
  retry.addEventListener("click", () => void start());
  void start();
  const mode = document.querySelector<HTMLAnchorElement>("#mode")!;
  if (physics) mode.href = "?lab=physics&backend=webgl2";
  if (forceGL) {
    mode.href = physics ? "?lab=physics" : "./";
    mode.textContent = "Automatic graphics";
  }

  if (geometry) {
    link.href = forceGL ? "?backend=webgl2" : "./";
    mode.href =
      (forceGL ? "?lab=geometry" : "?lab=geometry&backend=webgl2") +
      (mapTrial ? "&trial=" + trial : "");
    function syncPreset() {
      if (surface) {
        const url = new URL(location.href);
        if (forceGL) url.searchParams.delete("backend");
        else url.searchParams.set("backend", "webgl2");
        url.searchParams.set(
          "detail",
          document.querySelector<HTMLSelectElement>("#detail")!.value,
        );
        mode.href = url.href;
        return;
      }
      if (!mapTrial) return;
      const url = new URL(mode.href);
      url.searchParams.set(
        "trial",
        document
          .querySelector<HTMLSelectElement>("#sampler")!
          .value.toLowerCase(),
      );
      for (const id of ["resolution", "rate", "behaviour"])
        url.searchParams.set(
          id,
          document.querySelector<HTMLSelectElement>("#" + id)!.value,
        );
      mode.href = url.href;
    }
    syncPreset();
    document.querySelector("section")!.addEventListener("change", syncPreset);
  } else if (forceGL) {
    document.querySelector<HTMLAnchorElement>("#surface")!.href =
      "?lab=surface&backend=webgl2";
    document.querySelector<HTMLAnchorElement>("#geometry")!.href =
      "?lab=geometry&backend=webgl2";
  }
  return () => {
    revision++;
    lifetime.abort();
    session?.dispose();
    session = undefined;
  };
}
