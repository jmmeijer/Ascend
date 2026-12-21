# Engineering foundation review and projection evidence

[Roadmap](../roadmap.md#review-decisions) · [M04](milestones/M04-diagnostics-and-compute.md) · [M05 plan](milestones/M05-spherical-topology.md) · 21 December 2026

## AR-01 evidence

**Proceed.** [M04 review](https://github.com/jmmeijer/Ascend/issues/13) accepted for Phase II. Keep both renderers, CPU simulation and optional compute. This decision covers the foundation fixture. Planetary performance remains unverified.

On build 66dd1a5fe074 the running S24 WebGPU lab reported 7.05 s after approximately 30 s away, 423 steps, 423 Havok calls, 141 water callbacks and zero current backlog (peak six). This is consistent with automatic suspension. The report lacks a pre-switch snapshot and a session identifier, so it cannot exclude a reload. Accept alongside the automated suspension and recovery checks. Repeat with paired same-session measurements in M05.

Build [53c066c59915](https://github.com/jmmeijer/Ascend/commit/53c066c599157ad37102b90e5bf4529b9072b57e), Galaxy S24, Chrome, 354 × 354 render pixels. WebGPU used the experimental browser override. WebGL 2 was forced. Both runs drew 5,008 triangles in nine calls, loaded 2,094,563 bytes of Havok WASM and confirmed contact at a resting centre height of 0.500 m.

| Reading | WebGPU | WebGL 2 |
| --- | ---: | ---: |
| Sample duration | 10.1 s | 15.1 s |
| First draw | 664 ms | 741 ms |
| Average / minimum FPS | 60.4 / 58.0 | 60.4 / 56.3 |
| Mean Havok CPU step | 0.361 ms | 0.351 ms |
| Base steps / Havok calls | 640 / 640 | 970 / 970 |
| Water callbacks / last step | 213 / 639 | 323 / 969 |
| Peak backlog in steps | 0 | 0 |
| Awake / dynamic bodies | 1 / 1 | 1 / 1 |
| Compute | 257 of 257 matched | Skipped as designed |

- **F01–F02.** Both real paths drew the fixture. The samples have different durations and unverified cache state. They cannot establish cold-start superiority. Automated coverage handles asset failure, retry and graphics replacement.
- **F03.** M03 synthetic ten-second runs at 30, 60 and 120 Hz gave 600 steps and 200 callbacks each. The M04 counts agree with the 3:1 schedule. Water is still a counter. Manual pause survived an app switch on M03. The separate running trial is recorded above.
- **F04.** The supplied CSV matched each expected input and Float32 sum, including index 256. Maximum absolute difference was zero. One run measured 1.30 ms setup, 0.20 ms CPU dispatch, 28.30 ms wait plus readback and 30.30 ms total including verification. The asynchronous wait can include queued work. Kernel duration and CPU speedup remain unknown.
- **F05.** [PR checks](https://github.com/jmmeijer/Ascend/actions/runs/50701436947) and [publication](https://github.com/jmmeijer/Ascend/actions/runs/50701689334) passed. Local verification covered 13 unit and 14 browser tests under software rendering. Keep raw device reports and CSV with the review evidence. This summary excludes device identifiers and does not replace the physical laptop and phone workload trials.

The simulation maintainer owns the M05 suspension retest and retesting sleep on support edits in M08–M09. The rendering maintainer owns default WebGPU availability checks after browser upgrades and end-to-end comparisons before enabling compute acceleration.

## Projection trial

Preliminary JavaScript microbenchmark, Node.js 24.24.0 on AMD EPYC 9V74. Each method ran in five separate processes with four warm-up iterations and 15 measured iterations per resolution. Values are medians of process medians. Generation evaluated six face-local grids of (N + 1)² vertices into preallocated Float64 buffers. Inverse lookup used the same directions with face already known. The lookup column gives the batch average per 1,000 points at N = 256.

| Projection | N = 128 | N = 256 | Inverse per 1,000 | Largest / smallest area | RMS area error |
| --- | ---: | ---: | ---: | ---: | ---: |
| Normalised | 0.55 ms | 3.55 ms | 7.8 µs | 5.155 | 37.96% |
| Equiangular | 2.55 ms | 10.35 ms | 24.6 µs | 1.410 | 8.96% |
| Algebraic sigmoid, c = 0.87 | 1.48 ms | 7.01 ms | 13.2 µs | 1.261 | 4.41% |
| QSC | 2.93 ms | 11.99 ms | 33.3 µs | 1.058 | 0.041% |

At N = 256, split each cell on one face along the same diagonal. Sum the two spherical triangle areas and measure the RMS fractional deviation from mean area. The [QSC projection](https://proj.org/en/stable/operations/projections/qsc.html) preserves area continuously. Straight great-circle triangle edges leave residual differences. The smallest measured QSC cell was about 95.0% of the mean. Retain actual areas. A comparison against PROJ 9.8.1 on 66,049 vertices of one face gave maximum absolute face-coordinate error below 1.3 × 10⁻¹⁴. See [Lambers, Survey of Cube Mapping Methods](https://marlam.de/publications/cubemaps/lambers2020cubemaps.pdf) for sigmoid adjustments and distortion measures.

QSC cost about 5 ms more than sigmoid for the larger batch. Running methods together changed relative timings. No mobile speed claim follows. The trial excludes face transforms, seam ownership, full picking, minimap generation, mesh uploads, collisions, hydrology and rendering. Repeat with representative browser workloads before selection.
