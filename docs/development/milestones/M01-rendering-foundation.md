# M01 · Rendering foundation

[Roadmap](../../roadmap.md) · [TD-01](../../technical/engineering-foundation.md) · [Foundation checks](../../technical/engineering-foundation.md#foundation-checks)

**[Hardware evidence pending · #3](https://github.com/jmmeijer/Ascend/issues/3)** · Medium · Requires [M00](M00-project-infrastructure.md)

## Demonstration

Show the same lit sphere on WebGPU and forced WebGL 2, with the actual backend visible.

## Work items

- [x] **M01.1** Pin Babylon.js and package renderer assets locally. Boot over HTTPS or localhost with external requests blocked.
- [x] **M01.2** Attempt WebGPU and draw a frame. Dispose partial resources on failure and retry on a new canvas. Verify WebGL version 2.
- [ ] **M01.3** Exercise forced fallback, unsupported graphics, resize, device interruption and Retry. Restore the scene and bind input once.

## Acceptance and evidence

Rendering portions of F01–F02, D02, E01 and E02. Record separate physical backend captures, cold startup cost and ten retries without duplicate listeners or loops. Repeat the full checks in M02.

## Software rendering evidence

Babylon.js 9.40.0, local production preview, headless Chromium 158 with SwiftShader. A single fresh browser context per path measured 352 ms to the first submitted sphere draw on WebGPU and 235 ms on forced WebGL 2. These are sample observations on software rendering. They cannot establish hardware performance. The entry chunk is about 1.10 MB minified (264 kB gzip). Vite warns above 500 kB. The WebGPU engine loads separately.

The browser suite blocks external assets and tests adapter and device denial, forced WebGL 2, resizing, interruption and ten retries. CI retains screenshots separately from the deployable artifact. Record physical GPU runs for both paths using the [local instructions](../../../README.md#run-locally) before closing M01.

Keep the fixture independent of Havok. Do not mark F01 complete until the sphere lands on the platform.

Use the [tracking issue workflow](../workflow.md) and [completion checklist](../definition-of-done.md). Next comes [M02](M02-physics-foundation.md).

## Diagnostics follow-up (M01.1)

[Issue #7](https://github.com/jmmeijer/Ascend/issues/7) brings forward display and reporting from M04. Capture [paired reports](../../../README.md#compare-renderers) with the same build and orientation. Report the observed failure stage without guessing why a browser denied an adapter. Confirm that recovery resets the sample window, GPU details can be omitted and copy failure leaves a selectable report. M04 retains simulation counters and the isolated compute probe.
