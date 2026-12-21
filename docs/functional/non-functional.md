# NFR-01 · Compatibility, accessibility and performance

[FD-00](terrain-poc.md) · [ATP-01](acceptance-tests.md#checks) · v0.6

See [camera design](../design/world-navigation.md), [terrain design](../design/terrain-manipulation.md) and [verification approach](../technical/world-model.md#performance-and-verification).

| ID | Priority | Required behaviour | Checks |
| --- | --- | --- | --- |
| NFR-001 | Must | Run the reference workload on a physical integrated-graphics laptop and a physical phone. Publish the configuration, raw measurements, summary and any missed targets. | P01, P02 |
| NFR-002 | Must | Complete the stress suite without a crash, unintended edit, lost world or persistent input lock. Record stalls and memory trends. | P03 |
| NFR-003 | Must | Support landscape and portrait from 568 × 320 and 320 × 568 CSS pixels respectively. Provide labelled single-pointer camera controls, visible keyboard focus and textual status alongside colour. | U04, C07, C14 |
| NFR-004 | Must | Use at least 44 × 44 CSS pixel touch targets for game controls. Keep tool selection, exit and recovery reachable when text is enlarged to 200%. | U04, U05 |
| NFR-005 | Must | Verify the same terrain operations on WebGL 2 and on a WebGPU-capable configuration. Record the actual backend. | D02, E01 |
| NFR-006 | Should | Honour reduced motion for focus and return. Offer an in-game override. | C15 |
| NFR-007 | Should | Allow graphics quality changes independently of terrain resolution. Preserve geography and edits. | P04 |
| NFR-008 | Must | Compare map collapsed, visible and expanded on each reference device. Record the incremental cost and responsiveness of the visible map during editing. | MAP05, MAP06 |

## Trial targets

| Metric | Laptop | Phone |
| --- | ---: | ---: |
| Cells per face | 256 × 256 | 128 × 128 |
| Median FPS | ≥ 60 | ≥ 30 |
| p95 input to visible terrain change | ≤ 50 ms | ≤ 100 ms |

Measurement and reporting are mandatory. Targets are provisional. A miss requires a documented decision before proceeding to settlement work. Do not silently relax the threshold or label an unmeasured result a pass.

## Measurement protocol

1. Record commit, device, CPU/GPU, OS, browser and version, backend, refresh rate, viewport, render scale, power mode, quality and full generation record. Keep the tab visible and capture display changes. Repeat interrupted runs.
2. Measure startup and regeneration separately from request to first interactive frame. Record cold and warm runs. Warm up one complete crossing sequence before three measured [60-second runs](acceptance-tests.md#crossing-exercise) per device. Restore the same world and view for each run.
3. Log frame intervals in milliseconds. Use median instantaneous FPS (1000 divided by each interval), median frame time and nearest-rank p95 and p99 frame times. Report each run and the worst run against targets. Include visible stalls and distinguish orbit from sculpting.
4. For each changed frame, pair the earliest unapplied input sample that affected it with the frame containing that change. Log terrain update duration and input-to-render delay separately. For true visible delay use synchronised input traces and display capture or high-speed video with a visible input cue. Report timing resolution and sample count. Use at least 30 visible changes per device. If only submission timestamps exist, label the proxy and mark visible latency unverified.
5. Record draw calls, visible triangles, active chunks and memory before and after each stress case. Label the memory source and its limits. If unavailable, record that explicitly. Retain the logs with the build identifier.

Continuous pointer movement is excluded from [PerformanceEventTiming](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceEventTiming). Do not use click timings to claim sculpting responsiveness.

Include the [water workload](../technical/hydrology.md#browser-performance-and-scaling) in P01–P03. Measure time to visible terrain change separately from time to first inflow. Record the simulation backlog during the crossing.

### Minimap measurement

Replay the same route, camera path and edit sequence with each map state under the protocol above. Include a stationary view, seam crossing, repeated zoom transitions, a shore edit and a breach once water is available. For expanded mode use map interactions only when the panel covers the world. Report median FPS, p95 frame time, p95 mark-to-feedback latency, map update time, uploaded bytes, draw calls, cache size and peak simulation backlog. Record unsupported counters explicitly. Compare against collapsed mode. Apply the existing trial targets with the map visible. Flag regressions and isolate geography redraws from marker and camera updates.

## Stress suite

Repeat on both devices. Reset between cases. Run 60 seconds of uninterrupted sculpting, 20 surface-to-orbit returns, 20 seam and corner strokes, 10 regenerations, 60 seconds at maximum radius, repeated camera interruptions during a stroke and a 10-minute mixed session. Record any accumulating memory growth, stalls or failure to recover. Camera takeover ends the stroke.
