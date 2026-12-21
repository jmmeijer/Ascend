# M05 · Spherical topology and minimap feasibility

[Roadmap](../../roadmap.md) · [TD-02](../../technical/planetary-map.md) · [Prior evidence](../foundation-review.md#projection-trial) · [Player checks](../../functional/acceptance-tests.md#checks)

**Planned** · Large · Requires M00 and AR-01 Proceed. Use the existing M01–M04 browser harness for visual trials.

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

## Selection rule

QSC leads on preliminary area uniformity. Keep sigmoid as the principal alternative. Disqualify mappings that fail continuity, invertibility, reproducibility or targeting correctness. Among the remaining candidates prefer the best measured coverage and shape quality that meets device targets with the minimap enabled. If QSC misses, profile cache reuse and batched sampling before comparing the alternatives again. Explain any unresolved trade-off. Never silently change a saved world's mapping to meet a device budget.
