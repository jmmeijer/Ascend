# M04 · Diagnostics and compute

[Roadmap](../../roadmap.md) · [TD-01](../../technical/engineering-foundation.md) · [Foundation checks](../../technical/engineering-foundation.md#foundation-checks)

**Hardware review pending** · [#13](https://github.com/jmmeijer/Ascend/issues/13) · Medium · Requires [M03](M03-simulation-architecture.md)

## Demonstration

Make the first integrated build diagnosable and verify WebGPU compute separately from graphics startup.

## Work items

- [x] **M04.1** Display actual backend, frame intervals, simulation time, physics cost, active bodies, backlog and resource counts. Label unsupported readings.
- [x] **M04.2** Run a WGSL probe on 257 bed/depth pairs with bounds guards. Compare each result with the CPU Float32 reference. Report dispatch, readback and total costs where available.
- [x] **M04.3** Exercise the WebGL 2 skip and failed compute paths. Confirm the fixture keeps running. Dispose probe resources and rerun F01–F05 on the candidate.

## Acceptance and evidence

F04 and AR-01. Attach all 257 comparisons from real compute-capable hardware, forced fallback logs, diagnostic captures and the integrated F01–F05 report. Record a review decision before Phase II.

See the [integrated evidence and remaining device checks](../foundation-review.md#ar-01-evidence). A hardware compute pass alone does not close this review.

### Evidence for AR-01

Use the [device procedure](../../../README.md#compute-check) on the same M04 build in both graphics modes. Record device, browser, experimental flags, diagnostics and the WebGPU CSV in #13. Check the last row, index 256, which occupies a fifth workgroup by itself. Retain mismatches for diagnosis.

| Check | Automated coverage | Device evidence |
| --- | --- | --- |
| F01 | Nested production path, local WASM, contact and stable rest | Compare first draw and bytes in both modes |
| F02 | Denied GPU, corrupt assets, retry and recovery | Confirm fallback label and repeat drops |
| F03 | Synthetic cadence, stall and suspension, actual plugin counts | Switch apps while running, then check counters |
| F04 | Every CSV row, injected failure and retry, WebGL skip, buffer cleanup | Collect all 257 rows and the forced WebGL report |
| F05 | Locked install, checks, production build and browser tests in CI | Link the tested revision and deployment |

The automated GPU path uses Chromium with SwiftShader. Keep AR-01 open until hardware evidence has been reviewed. The lab reads Babylon’s device and Havok body handle through version-specific fields. Retest both on upgrades.

No live water state depends on compute. Reconsider acceleration only with a measured end-to-end benefit.

Use the [tracking issue workflow](../workflow.md) and [completion checklist](../definition-of-done.md). Record [AR-01](../../roadmap.md#review-decisions).
