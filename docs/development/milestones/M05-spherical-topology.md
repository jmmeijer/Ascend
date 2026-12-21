# M05 · Spherical topology and minimap feasibility

[Roadmap](../../roadmap.md) · [TD-02](../../technical/planetary-map.md) · [Prior evidence](../foundation-review.md#projection-trial) · [Player checks](../../functional/acceptance-tests.md#checks)

**Phone comparison recorded · repeat trials, laptop and mapping selection pending** · [#18](https://github.com/jmmeijer/Ascend/issues/18) · Large · Requires M00 and AR-01 Proceed. Use the existing M01–M04 browser harness for visual trials.

[Galaxy S24 results](../m05-mobile-results.md) · [Local minimap experiment](../../technical/planetary-map.md#local-minimap-experiment)

## Demonstration

Rotate and zoom a test planet on desktop and phone. Switch projection, resolution, grid, face borders and area-error colouring. Mark a beach on the inset and locate it on the globe. Move a circular brush preview through a seam, corner and pole. Display angular error, area covered and cost. Preserve the spherical test points when switching projection. Only this laboratory can switch mappings on demand.

Use fixed synthetic relief, wet masks and pins. Exclude live terrain editing, procedural worlds, full navigation, hydrology, campaign visibility and gameplay commands. The experimental inset measures feasibility before production rendering in M06 and controls in M07.

## Work sequence

1. **M05.1** Define face orientation, tie-breaking, stable IDs and forward and inverse mappings in the numeric world layer. Publish canonical centre, edge, corner and pole fixtures.
2. **M05.2** Implement normalised, equiangular, algebraic sigmoid with c = 0.87 and spherical QSC behind the same interface. Cross-check QSC against an independent reference. Include points away from grid vertices.
3. **M05.3** At N = 128 and 256 verify 6N² cells, 6N² + 2 unique vertices and 12N² shared edges. Traverse all 12 face boundaries in both directions. Each corner has one canonical vertex. Check reciprocal neighbours and consistent winding.
4. **M05.4** Measure unit-length and angular round-trip errors, total area against 4πR², cell-area extrema and RMS deviation, edge lengths, shape distortion and cache memory. Publish worst locations and precision. Set numerical tolerances before comparing implementations.
5. **M05.5** Build the geometry lab with mouse drag, touch rotation, wheel, pinch and labelled alternatives. Compare a lightweight globe and local disc using the same marker directions and camera footprint. Test collapse and expansion.
6. **M05.6** Repeat identical angular brushes at centres, edges, corners and poles. Compare area-weighted coverage with spherical cap area 2πR²(1 − cos θ). Verify unique hits and convergence as resolution increases. Measure map-to-world-to-map pixel error separately from grid snapping. Reject back-face picks and invalid rim touches. Use MAP01–MAP03 where supported.
7. **M05.7** Benchmark on a physical phone and laptop using both available backends. Separate cold generation, cached reuse, random and coherent inverse queries, full picking, marker transforms, footprint clipping and dirty-tile refresh. Compare map off, visible and expanded. Capture median and p95 timings, bytes, draw calls, frame impact and failures using the [measurement protocol](../../functional/non-functional.md#measurement-protocol). Mark unavailable paths and defer actual edit latency to M09–M16.
8. **M05.8** Record an architecture decision with reproducible inputs, raw results, rejected alternatives and retest triggers. Include the impact on water, picking, mapping and world compatibility.

## Browser trial

Open [the geometry lab](https://jmmeijer.github.io/Ascend/?lab=geometry) in automatic mode and [forced WebGL 2](https://jmmeijer.github.io/Ascend/?lab=geometry&backend=webgl2). Check the actual renderer. QSC is the initial test case. Selecting another mapping resamples the same analytic geography at fixed directions. All points stay on the unit sphere. Colour represents relief and the wet mask. No terrain or water state changes.

- Compare the two grid sizes with the same preset, zoom, brush and display layers. Area ratio compares largest to smallest. RMS measures deviation from mean cell area. Heat colours interpolate vertex samples and saturate at 25% deviation. Use the numerical summaries for quantitative work. Coverage counts cells whose centres fall inside the cap. A pin remains unsnapped. Diagnostics separate the direction round trip and the angular displacement to a cell centre.
- CPU build includes geometry, triangle metrics, cell centres, palette and indices. It excludes GPU upload, first draw and the final colour fill. CPU array bytes cover the lab's retained numeric arrays only. The earlier Node comparison isolated projection arithmetic. Never compare the two as the same workload.
- Save the JSON for each measured view before switching. Each trial warms the overlay for three frames, measures 15 cached redraws and then 15 loaded redraws. Loaded work includes 4,096 queries per category, marker transforms and, when enabled, a full synthetic inset raster plus a 32 × 32 CPU patch. The footprint sample includes canvas path submission. Frame intervals are browser wall time. These short batches screen for problems and supplement the longer device protocol. A zero duration can indicate timer resolution. Repeat in identical conditions. Diagnostics also show live FPS and draw calls.
- Fixtures test unit and seam agreement within 1e-10, area within 5e-10 steradians of 4π, four off-grid PROJ 9.8.1 samples within 1e-12 radians, and centre-sampled 15° cap error below 2.5% at both resolutions. Run `npm test` and `npm run build && npm run test:browser`. Browser tests exercise selection, map modes, projection changes and export.
- Further physical phone and laptop traces, sustained motion trials, production terrain picking and final mapping approval remain outstanding. This inset uses synthetic geography and a reference sphere. M06–M07 cover production surfaces, detailed interaction and accessibility. M09–M13 verify live updates.

### Direct and cached terrain

| Renderer | Direct reference | Cached experiment |
| --- | --- | --- |
| Automatic | [Direct](https://jmmeijer.github.io/Ascend/?lab=geometry&trial=direct) | [Cached](https://jmmeijer.github.io/Ascend/?lab=geometry&trial=cached) |
| Forced WebGL 2 | [Direct](https://jmmeijer.github.io/Ascend/?lab=geometry&trial=direct&backend=webgl2) | [Cached](https://jmmeijer.github.io/Ascend/?lab=geometry&trial=cached&backend=webgl2) |

Both presets start at QSC 256², Local 192, zoom 1, default pin and orientation, 15° brush, Grid and Faces on. Confirm the renderer in Diagnostics. The standard lab starts with Direct. Both paths use the same camera transforms, footprint, marker and picking code.

1. Choose Cached. Wait for **Ready**, then run **Test rotation · 60 s**. Save the JSON. Switch **Map terrain** to Direct without moving the view, repeat and save again. Alternate order on subsequent pairs. Match the build, renderer and viewport.
2. Check the exported **Map terrain** field. A blocked or failed worker reverts to Direct. Record failed builds separately. **Cache ready** measures elapsed time from request through worker startup, generation and transfer. **Cache bytes** covers the extra retained height array. **Inset buffers** covers the existing pixel directions and image.
3. Compare Motion raster and Motion overlay medians and p95 alongside frame p95, p99 and stalls. Raster is part of overlay. Check coastlines, rims, face edges and corners at both inset sizes. Repeat after renderer recovery. The [promotion criteria](../../technical/planetary-map.md#local-minimap-experiment) still apply.

### Regional map trials

**Question.** How much CPU time can the minimap save while keeping coastlines readable and taps accurate? Start with these matched QSC 256² Local presets. All use Cached terrain, the 192 px marker layer, default zoom and the same camera. Confirm the renderer in Diagnostics.

| Trial | What changes | What to watch |
| --- | --- | --- |
| [192 px every frame](https://jmmeijer.github.io/Ascend/?lab=geometry&trial=cached&resolution=192&rate=0&behaviour=Centered) | Reference | Baseline raster time and shoreline detail |
| [128 px every frame](https://jmmeijer.github.io/Ascend/?lab=geometry&trial=cached&resolution=128&rate=0&behaviour=Centered) | Terrain resolution only | Thin channels and small islands |
| [128 px at 15 Hz](https://jmmeijer.github.io/Ascend/?lab=geometry&trial=cached&resolution=128&rate=15&behaviour=Centered) | Update rate only | Camera cross movement between updates |
| [Fixed regional](https://jmmeijer.github.io/Ascend/?lab=geometry&trial=cached&resolution=128&rate=15&behaviour=Fixed) | Same 128 px and 15 Hz target, fixed anchor | Orientation and jumps when the map recentres |
| [Moving window](https://jmmeijer.github.io/Ascend/?lab=geometry&trial=cached&resolution=128&rate=15&behaviour=Window) | Same settings, translated crop | Drift at the rim and cost of rebuilding the larger image |

Select **Test rotation · 60 s** and save each JSON before changing a setting. Compare the same build and viewport. Repeat in reverse order to check for warm-up and temperature effects. Append `&backend=webgl2` to force the fallback. Phone screening comes first. The physical laptop matrix remains deferred.

- **Terrain resolution** controls pixels across the visible terrain. Auto follows the 192 or 320 px marker canvas. Fixed choices are 96, 128, 144, 192 and 256 px. Expanding with a fixed choice keeps the terrain resolution and enlarges the overlay. World cells per face are independent.
- **Map refresh** sets the Local terrain or crop update target to every frame, 60, 30, 15 or 10 Hz. The camera cross, footprint and pin follow the displayed view between updates. The target cannot create frames the renderer misses. Fixed and Window rebuild terrain only when necessary.
- **Motion raster** records per-frame raster time including zero for reuse. **Raster updates** contains only actual redraws. Check count, achieved rate, worst redraw and **Raster mean per frame**. A zero median can hide costly redraws. **Motion map** also includes compositing and marker work. **Map mean per frame** is the broader measure for the experimental sub-1 ms CPU goal. These durations nest inside Motion overlay. Inspect frame p95, p99 and individual stalls before preferring a mode.
- Outside the sweep, tap a landmark near the centre and rim, press **Focus pin**, and check the same location on the main globe. Repeat at a seam, corner, pole and just before and after a recenter. Reject lost targets, visible drift, unreadable shores or persistent blank edges. The short **Benchmark** deliberately forces redraws and cannot measure cadence savings.

### Continuous rotation

Use **Test rotation · 60 s** for a reproducible camera sweep. The first two seconds warm up the view. The camera then turns at 12° per second for 60 measured seconds and returns to the original orientation. Local defaults to camera-centered terrain at every frame. The regional controls can change this. Globe keeps its own orientation and reuses the terrain while updating the footprint. Off isolates the main viewport. The map reuses one pixel-direction table and image for its active size (28 bytes per pixel, about 1 MiB at 192 and 2.73 MiB at 320). Projected grid paths are reused for a fixed view. Inset buffers are reported separately from grid arrays. Browser-managed path, surface and GPU allocations are outside these counters.

The lab requests a screen wake lock for the rotation test and releases it on completion, cancellation or renderer teardown. If the browser declines or revokes the request, tap the planet or the hint to keep the screen awake. Navigation and settings are locked during the sweep. **Stop rotation** cancels the test. Switching away interrupts it.

1. Reload for the default camera. Start with QSC at 256, default zoom, 15° brush, Grid and Faces on, heat off, Local at 192. Keep the viewport fixed. Stop or switch away to discard a run.
2. Save each JSON before changing anything. Repeat with Globe and Off, then change just the projection or resolution. Repeat the same sequence on forced WebGL 2 and a laptop. Use one warm-up run followed by three recorded runs for final comparisons. Record device and power conditions alongside the files.
3. Compare median and p95 frame intervals, p99, median instantaneous FPS, mean throughput and the fraction over 20 ms. Inspect individual stalls. Frame samples span successive scene callbacks and include scheduling delays. Overlay CPU includes raster work. Avoid adding those durations. Both visible inset modes record raster and total map times. Off skips both series. A rotation run isolates navigation and excludes the short benchmark's artificial query load. It cannot certify terrain editing or gameplay.

### Matched Local runs

On build `331c869afc38`, QSC 256² with Local averaged 60.0 FPS on both phone renderers. The Local terrain raster accounted for 76.2% of overlay CPU time on WebGPU and 73.5% on WebGL 2. See the [run tables and outstanding checks](../m05-mobile-results.md). Preserve this CPU path as the comparison baseline. Use the same build and camera for future Off, Globe and Local comparisons.

### First sustained phone run

Galaxy S24, Chrome, opt-in WebGPU, build `af7692a05c54`, QSC 256, Globe at 192, Grid and Faces enabled. A single 60.02 s run recorded 3,599 intervals. Median, p95 and p99 were 16.70, 17.70 and 20.40 ms. The longest interval was 34.30 ms and 38 exceeded 20 ms. Overlay CPU median and p95 were 5.00 and 6.30 ms. The user interacted with the address bar to prevent dimming. Treat this as exploratory evidence and repeat under controlled conditions. The rotation export sampled the triangle counter before the draw, so its zero was invalid. Subsequent builds sample the last completed render. Globe reuses the terrain raster. Local still needs separate measurement.

### Preliminary device evidence

Galaxy S24, Chrome, opt-in WebGPU, build `803f0671718f`. Six distinct short trials after removing a duplicate. At 256 cells per side with the 192 Globe, Grid and Faces visible, the five applicable runs gave these ranges of run medians in milliseconds. Camera poses varied. The sixth trial used QSC with the inset off.

| Mapping | Runs | RMS area error | Max skew | 4,096 scattered lookups | Cached overlay | Full redraw | Loaded frame |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| QSC | 3 | 0.041% | 39.885° | 0.50 | 6.40–6.70 | 8.30–8.70 | 16.60–16.70 |
| Sigmoid | 1 | 4.409% | 30° | 0.30 | 7.60 | 8.90 | 16.70 |
| Equiangular | 1 | 8.960% | 30° | 0.40 | 6.50 | 8.90 | 16.70 |

The QSC Off trial still spent 7.00 ms on the median cached overlay. This motivated caching grid paths as well as inset rays. Grid build time varied from 201.8 to 1,517.5 ms across QSC runs. Cold and warm conditions were uncontrolled. Each loaded frame series has only 14 samples, so nearest-rank p95 is its maximum. Keep QSC as the working default for uniform area. Its greater worst-case skew matters for flow across cells. Keep Sigmoid and Equiangular available for matched motion and flux comparisons. Normalised remains a distortion baseline. No physical Normalised result is inferred.

### Reference brush samples

Signed coverage error in percent for a 15° cap, computed from the numeric model. Each pair is 128 then 256 cells per side. The pole fixture is symmetric to the centre.

| Mapping | Centre | Edge | Corner |
| --- | ---: | ---: | ---: |
| QSC | −0.178 / −0.051 | +0.073 / −0.108 | +0.130 / +0.175 |
| Sigmoid | +0.532 / +0.026 | −0.511 / −0.056 | −0.092 / −0.135 |
| Equiangular | −0.145 / −0.077 | −0.172 / +0.010 | −0.130 / +0.069 |
| Normalised | +0.419 / −0.194 | −0.314 / +0.023 | +0.065 / −0.063 |

Centre inclusion makes boundary error non-monotonic at individual sites. QSC's area uniformity alone does not predict the best brush coverage. Compare additional centres and radii on the devices.

## Local map follow-up

The [S24 comparisons](../m05-mobile-results.md#moving-window-decision) favour a moving window at 128 px and 30 Hz for compact Local. The lab retains its original defaults for reproducibility. Compare [camera-centered](https://jmmeijer.github.io/Ascend/?lab=geometry&trial=cached&resolution=128&rate=30&behaviour=Centered) and [moving window](https://jmmeijer.github.io/Ascend/?lab=geometry&trial=cached&resolution=128&rate=30&behaviour=Window) with identical zoom, starting orientation and viewport. Flag sustained frame-rate shifts by recording frames per second alongside the full-run summary. Repeat at each grid size on both backends. This decision leaves world projection selection open.

## Selection rule

QSC leads on preliminary area uniformity. Keep sigmoid as the principal alternative. Disqualify mappings that fail continuity, invertibility, reproducibility or targeting correctness. Among the remaining candidates prefer the best measured coverage and shape quality that meets device targets with the minimap enabled. If QSC misses, profile cache reuse and batched sampling before comparing the alternatives again. Explain any unresolved trade-off. Never silently change a saved world's mapping to meet a device budget.
