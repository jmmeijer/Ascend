# M04 · Diagnostics and compute

[Roadmap](../../roadmap.md) · [TD-01](../../technical/engineering-foundation.md) · [Foundation checks](../../technical/engineering-foundation.md#foundation-checks)

**Planned** · Medium · Requires [M03](M03-simulation-architecture.md)

## Demonstration

Make the first integrated build diagnosable and verify WebGPU compute separately from graphics startup.

## Work items

- [ ] **M04.1** Display actual backend, frame intervals, simulation time, physics cost, active bodies, backlog and resource counts. Label unsupported readings.
- [ ] **M04.2** Run a WGSL probe on 257 bed/depth pairs with bounds guards. Compare each result with the CPU Float32 reference. Report dispatch, readback and total costs where available.
- [ ] **M04.3** Exercise the WebGL 2 skip and failed compute paths. Confirm the fixture keeps running. Dispose probe resources and rerun F01–F05 on the candidate.

## Acceptance and evidence

F04 and AR-01. Attach all 257 comparisons from real compute-capable hardware, forced fallback logs, diagnostic captures and the integrated F01–F05 report. Record a review decision before Phase II.

No live water state depends on compute. Reconsider acceleration only with a measured end-to-end benefit.

Use the [tracking issue workflow](../workflow.md) and [completion checklist](../definition-of-done.md). Record [AR-01](../../roadmap.md#review-decisions).
