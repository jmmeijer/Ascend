# M05 · Galaxy S24 rotation results

[Milestone](milestones/M05-spherical-topology.md) · [Technical design](../technical/planetary-map.md#local-minimap-experiment) · [Open work](https://github.com/jmmeijer/Ascend/issues/18)

**In the initial reference runs both renderers averaged 60.0 FPS at QSC 256² with Local enabled.** Redrawing the inset terrain took roughly three quarters of measured overlay CPU time. Prioritise that work before increasing world resolution. Keep QSC as the lab default while the device comparison continues.

## What was measured

Three completed rotation exports from Chrome on a Samsung Galaxy S24, [build 331c869afc38](https://github.com/jmmeijer/Ascend/commit/331c869afc38556f56209cf8fd08adc6f0c39a1d). WebGPU used the experimental browser flag. WebGL 2 was forced. Each row represents one run. Browser version, power mode, display refresh policy and thermal state were unrecorded.

- **Matched pair.** Same starting orientation, pin, zoom 1, 15° brush, Grid and Faces on, area heat off, 375 CSS px globe, 192 px Local inset and 411 × 781 CSS px viewport. Each face has 256 × 256 cells, giving 393,216 cells and 786,432 triangles overall.
- **Additional sample.** WebGPU at 128 × 128 per face, 98,304 cells and 196,608 triangles. The viewport was 411 × 837. Use this row for context. It cannot isolate the effect of resolution.
- **Timing.** After two seconds of warm-up the camera turns at 12°/s for at least 60 seconds. Samples are intervals between scene callbacks. They include scheduling delays. GPU execution time, presentation latency and game simulation headroom were unmeasured.

## Frame pacing

Times in milliseconds except duration. The final column counts intervals strictly above each threshold.

| Renderer · face | Seconds | Intervals | Median / mean FPS | Median / p95 / p99 | Longest | >20 / >25 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| WebGPU · 256² | 60.01 | 3,601 | 59.9 / 60.0 | 16.7 / 17.5 / 20.1 | 30.6 | 38 / 1 |
| WebGL 2 · 256² | 60.02 | 3,602 | 59.9 / 60.0 | 16.7 / 17.8 / 20.6 | 35.4 | 46 / 14 |
| WebGPU · 128² | 60.01 | 3,631 | 60.2 / 60.5 | 16.6 / 17.5 / 20.8 | 33.7 | 44 / 8 |

Both 256² runs averaged 60.0 FPS in each ten-second segment when rounded to one decimal. WebGL 2 recorded more intervals over 25 ms. One pair cannot establish a consistent backend advantage. Retain the WebGPU preference and the WebGL 2 fallback.

## Where the CPU time went

Overlay and raster values are median / p95 in milliseconds. **Overlay includes raster.** The share is total raster time divided by total overlay time across all measured frames. Grid build is a separate CPU measurement that excludes upload and first draw.

| Renderer · face | Overlay | Local raster | Raster share | Grid build | Grid arrays |
| --- | ---: | ---: | ---: | ---: | ---: |
| WebGPU · 256² | 9.5 / 11.4 | 7.2 / 8.7 | 76.2% | 352.70 ms | 30.59 MiB |
| WebGL 2 · 256² | 9.9 / 13.6 | 7.4 / 9.7 | 73.5% | 217.40 ms | 30.59 MiB |
| WebGPU · 128² | 8.9 / 10.9 | 8.1 / 9.9 | 90.3% | 79.40 ms | 7.67 MiB |

The inset retained another 1,032,192 bytes per run. These figures exclude browser and GPU allocations. Build conditions were uncontrolled, so the grid timings cannot rank renderers. The Local raster samples the same synthetic geography at a fixed pixel resolution on both grids. Reducing the cell count alone does little to address that workload.

## Reproduction and limits

Follow the [rotation procedure](milestones/M05-spherical-topology.md#continuous-rotation). Save each JSON before changing a setting. For each sorted series of N samples take rank ⌈p × N⌉ starting at one. Use the median of individual 1,000 / interval values for median FPS and 1,000 × N / total milliseconds for mean FPS. The tables were computed from the three device exports. Only aggregate measurements are published here.

Keep the [earlier Globe trial](milestones/M05-spherical-topology.md#first-sustained-phone-run) separate. Its renderer build, camera and user interaction differed. The difference between those runs cannot measure the incremental cost of Local.

## Direct and Cached on the same build

On build `8f2d10c2daea`, the S24 ran one WebGPU sweep per mode with QSC 256², Local 192, identical orientation, pin and 375 px globe. The viewport was 411 × 781 for Direct and 411 × 852 for Cached. Treat this as a preliminary pair.

| Mode | Mean FPS | Frame p95 / p99 | Raster median / p95 | Overlay median / p95 | Intervals over 20 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Direct | 60.1 | 18.6 / 21.8 ms | 7.2 / 8.7 ms | 9.5 / 11.3 ms | 90 of 3,604 |
| Cached | 60.0 | 17.9 / 20.7 ms | 5.7 / 7.1 ms | 8.8 / 10.5 ms | 43 of 3,601 |

Cached reduced median raster time by 1.5 ms (20.8%) in this pair. It took 211.6 ms to prepare and retained 1,585,176 additional bytes. The sample cannot establish a causal change in stalls. The [regional trials](milestones/M05-spherical-topology.md#regional-map-trials) test lower terrain resolution and reuse. Repeat the reference on the new build because the compositing path has changed.

## Moving window decision

On Galaxy S24 Chrome, 128 px and 256 px terrain looked equivalent at compact size. The player found 15 Hz jittery and 30 Hz smooth, preferred camera-centered movement and accepted a moving window if it halved total map CPU cost. Fixed regional lost continuous orientation. That excludes the stationary local mode from gameplay. The regional globe serves a different purpose.

Build `794f9da7e405`. Each row compares two 60-second cached Local rotations with 128 px visible terrain and a 30 Hz target. Values are camera-centered → moving window. Savings use mean total map CPU time per displayed frame, including overlays. They do not measure total game or GPU savings.

| Renderer and grid per face | Map ms/frame | Saving | Mean FPS | Frame p99 ms | Worst terrain rebuild ms |
| --- | --- | --- | --- | --- | --- |
| WebGPU 256², first | 1.976 → 0.310 | 84.3% | 60.2 → 57.0 | 22.8 → 42.0 | 6.6 → 15.6 |
| WebGPU 256², repeat | 4.616 → 0.574 | 87.6% | 28.4 → 25.9 | 44.3 → 44.9 | 10.9 → 16.9 |
| WebGL 2 128² | 2.798 → 0.477 | 82.9% | 59.8 → 60.0 | 23.2 → 21.0 | 15.5 → 20.5 |

Adopt the [moving window for compact Local](../technical/planetary-map.md#local-map-for-gameplay) as the design target. It rebuilt terrain 35 times in each run. On WebGL 2 the proportion of frames over 20 ms fell from 3.7% to 1.5%, yet one rebuild alone exceeded the 16.7 ms frame budget. Test incremental preparation before sign-off. Hiding the map during a miracle is a separate, unmeasured optimisation.

**Unresolved pacing.** The first WebGPU window run slowed in the final ten seconds. Both WebGPU repeats dropped from about 60 to 24 frames per second after three seconds. Their starting orientations and viewport heights differed. The matched WebGL 2 pair avoided sustained slowdown, but both renderer and world size changed between series. Cause unknown. Flag sustained cadence changes in exports and compare one variable at a time with identical views, recording interaction, visibility and power conditions. Keep affected runs in the report.

## Remaining checks

1. Repeat the matched configuration on a physical integrated-graphics laptop. Record the actual backend and any unavailable path. Complete the full phone 128² WebGL 2 reference protocol beyond the Local pair and repeat both resolutions on each device.
2. Use the [measurement protocol](../functional/non-functional.md#measurement-protocol) for repeated trials, including warm-up, three recorded runs, raw traces, device conditions and worst-run reporting. Compare Off, Globe, Local and expanded views with matching camera paths. Keep one variable changing at a time.
3. Compare QSC with alternatives under the same conditions. Check seam and corner targeting, area-weighted brush coverage and shape distortion before selecting a versioned mapping. Preserve failures and rejected alternatives in the decision record.

This is geometry-only evidence. The phone reference remains 128² and the laptop reference 256². Terrain response, live water, agent load and the full crossing exercise remain untested here. M05 stays open.
