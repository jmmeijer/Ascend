# M01 · Rendering foundation

[Roadmap](../../roadmap.md) · [TD-01](../../technical/engineering-foundation.md) · [Foundation checks](../../technical/engineering-foundation.md#foundation-checks)

**Planned** · Medium · Requires [M00](M00-project-infrastructure.md)

## Demonstration

Show the same lit sphere on WebGPU and forced WebGL 2, with the actual backend visible.

## Work items

- [ ] **M01.1** Pin Babylon.js and package renderer assets locally. Boot over HTTPS or localhost with external requests blocked.
- [ ] **M01.2** Attempt WebGPU and draw a frame. Dispose partial resources on failure and retry on a new canvas. Verify WebGL version 2.
- [ ] **M01.3** Exercise forced fallback, unsupported graphics, resize, device interruption and Retry. Restore the scene and bind input once.

## Acceptance and evidence

Rendering portions of F01–F02, D02, E01 and E02. Record separate physical backend captures, cold startup cost and ten retries without duplicate listeners or loops. Repeat the full checks in M02.

Keep the fixture independent of Havok. Do not mark F01 complete until the sphere lands on the platform.

Use the [tracking issue workflow](../workflow.md) and [completion checklist](../definition-of-done.md). Next comes [M02](M02-physics-foundation.md).
