# M00 · Project infrastructure

[Roadmap](../../roadmap.md) · [TD-01](../../technical/engineering-foundation.md) · [Foundation checks](../../technical/engineering-foundation.md#foundation-checks)

**[Verification record · #1](https://github.com/jmmeijer/Ascend/issues/1)** · Small · First milestone. No prior implementation required.

## Demonstration

Serve a production build from a clean checkout and a nested URL. Use an HTML readiness marker so the first browser check can run before Babylon.js exists.

## Work items

- [x] **M00.1** Pin Node and the package manager, commit the lockfile and document clean install, development, checks, build and preview commands.
- [x] **M00.2** Create a strict TypeScript and Vite application using the TD-01 directory boundaries. Configure a base path and a smoke page with a local asset.
- [x] **M00.3** Add lint, formatting, Vitest and Playwright. Prove a deliberate failure is reported on a temporary branch, then remove it.
- [x] **M00.4** Wire GitHub Actions, retain traces, record initial bundle size and verify main protection or the manual procedure after the first green run.

## Acceptance and evidence

F05. Build from a clean checkout, serve under /Ascend/ and verify the readiness marker and asset without root-relative requests. Attach CI run, working commands, dependency scan and baseline sizes.

[F05 passed on the initial PR build](https://github.com/jmmeijer/Ascend/actions/runs/50642856435). Track final integration checks in [#1](https://github.com/jmmeijer/Ascend/issues/1).

Local baseline after a locked install on Node 24.24.0 and npm 11.21.3

- Type check, ESLint, Prettier, two Vitest tests and three Playwright tests passed. A temporary branch with an intentionally wrong readiness assertion returned exit code 1. The branch was removed.
- The local browser used Chromium 158 through `CHROMIUM_PATH` because the Playwright download was blocked. CI installs Playwright’s matching Chromium build.
- The initial uncompressed build totals 4,170 bytes across HTML (960), JavaScript (971), CSS (1,121) and SVG (1,118). The npm audit reported zero known vulnerabilities at the time of this run.
- Follow the [manual merge procedure](../../../README.md#verify-the-production-build) until required checks are verified.

Renderer, WASM and hardware tests start later. The passing shell does not establish graphics support.

Use the [tracking issue workflow](../workflow.md) and [completion checklist](../definition-of-done.md). Next comes [M01](M01-rendering-foundation.md).
