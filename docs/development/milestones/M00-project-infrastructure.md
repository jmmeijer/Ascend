# M00 · Project infrastructure

[Roadmap](../../roadmap.md) · [TD-01](../../technical/engineering-foundation.md) · [Foundation checks](../../technical/engineering-foundation.md#foundation-checks)

**Planned** · Small · First milestone. No prior implementation required.

## Demonstration

Serve a production build from a clean checkout and a nested URL. Use an HTML readiness marker so the first browser check can run before Babylon.js exists.

## Work items

- [ ] **M00.1** Pin Node and the package manager, commit the lockfile and document clean install, development, checks, build and preview commands.
- [ ] **M00.2** Create a strict TypeScript and Vite application using the TD-01 directory boundaries. Configure a base path and a smoke page with a local asset.
- [ ] **M00.3** Add lint, formatting, Vitest and Playwright. Prove a deliberate failure is reported on a temporary branch, then remove it.
- [ ] **M00.4** Wire GitHub Actions, retain traces, record initial bundle size and verify main protection or the manual procedure after the first green run.

## Acceptance and evidence

F05. Build from a clean checkout, serve under /Ascend/ and verify the readiness marker and asset without root-relative requests. Attach CI run, working commands, dependency scan and baseline sizes.

Renderer, WASM and hardware tests start later. The passing shell does not establish graphics support.

Use the [tracking issue workflow](../workflow.md) and [completion checklist](../definition-of-done.md). Next comes [M01](M01-rendering-foundation.md).
