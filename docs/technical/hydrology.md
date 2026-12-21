# TD-06 · Hydrology and water rendering

[Technical design](world-model.md) · [Terrain rules](../functional/terrain-tools.md) · [Acceptance plan](../functional/acceptance-tests.md#water-fixtures) · v0.3 · Proposed

**The test is a breach.** Lower an inland hollow below the ocean. It stays dry. Cut through the last ridge and watch water advance from the opening. Raise the ridge again and the trapped water remains inland. This sequence tests connectivity, displacement and conservation in one place.

## Scope and decision

Implement a finite volume of water on the terrain grid in TypeScript. Use a simple downhill exchange between adjacent cells. It models gradual flooding and drainage without momentum. It cannot predict breaking waves, pressure surges, waterfalls or erosion. Leave rain, evaporation, groundwater, climate and gameplay damage for later. The reference run is a closed system.

Babylon.js draws terrain and water from CPU state. Use the same solver with WebGL 2 and WebGPU. A global ocean mesh may illustrate an early rendering experiment, but it would show water in dry pits and cannot pass acceptance.

## Geometry and state

Use one water cell per terrain quad. Give each cell a stable integer ID. Derive the four edge neighbours from shared vertex IDs, including across rotated faces. Store each undirected edge once, ordered by endpoint cell IDs. Cells touching only at a corner exchange no water. For N cells per face side, expect 6N² cells and 12N² edges.

| Quantity | Representation | Meaning |
| --- | --- | --- |
| A | Float64 per cell | Reference area in square world units. Sum two spherical triangle areas on the radius R sphere. |
| L | Float64 per edge | Shared arc length on that sphere in world units |
| b | Float64 per cell | Mean elevation of the four terrain vertices relative to R |
| V | Float64 per cell | Authoritative water volume in cubic world units |
| h, H | Derived | Depth h = V / A and surface elevation H = b + h |
| transfer, outgoing, delta | Reusable Float64 arrays | Proposed volume per edge and two cell work buffers |
| wet | Derived | For display and dry-route tests use h > 0.01 world units initially. Retain smaller volumes in the solver. |

Use the same reference area throughout an edit. This shallow-layer approximation ignores changes in cross-section with altitude. A level surface has constant radial elevation. Down points towards the planet centre, including at the poles. Use a scalar gravity magnitude g in world units per second squared to tune flow speed. No rigid bodies or pairwise gravity calculations are required.

**Resolution limit.** The cell floor is flat in the simulation. A narrow vertex ridge or diagonal notch can disappear when averaged. Build barriers from a continuous band of raised cells and channels from edge-connected lowered cells. Check their computed floors at both resolutions. If a visibly intact dam leaks, compare an explicit edge crest or finer local cells before accepting the fixture.

### Projection and visible water

Continue measuring A, L and centre distances on the actual reference mesh even for QSC. The [projection trial](../development/foundation-review.md#projection-trial) found residual area differences when using two spherical triangles per cell. Cache the measured geometry. Use it for volume, flow and area-weighted rainfall. Never infer volume from minimap pixels.

After committing a tick, flag tiles whose displayed depth or wet state changed, including neighbours across seams. Combine these with terrain invalidations before the next [map refresh](planetary-map.md#incremental-rendering). A hidden or delayed inset cannot block water or change its state. Keep the CPU reference solver until a representative end-to-end comparison supports acceleration.

## Initialisation and sculpting

1. Validate the [generation record](world-model.md#proposed-world-definition). Bake terrain and authored overrides first. Compute floors and find edge-connected components with b below the initial sea level S.
2. Fill the component with the greatest total reference area. Break ties by lowest member ID. Set V = A × (S − b) there and zero elsewhere. With no eligible cells the world starts dry. The reference profile must contain its strait in the filled component. Use explicit volumes for laboratory fixtures.
3. Save the initial total V0. Sea level seeds the initial ocean once. Never rerun the fill after a brush stroke. Never refill a cell just because its floor fell below S.
4. Batch changed vertex IDs at each committed terrain revision before physics. Recompute all incident floors, including across chunk and face boundaries. Keep each V unchanged. This raises or lowers H locally, so the next exchange moves water out of a raised patch or into a lowered one. Process edits even when all water was previously still.

## Reference solver

Start with fixed 0.05-second ticks. Use a positive speed c = mobility × sqrt(g × referenceDepth). Trial values are in the world record. This is a tunable relaxation rule. Gravity changes the time to settle, not the resting level. Calibrate at both resolutions before freezing a profile.

For each cell precompute K = sum(c × L) over its edges. Divide a tick into equal substeps so dt × K / A ≤ 0.45 for every cell. Recompute the bound after profile or grid changes. The bound limits overshoot in this exchange rule. Do not treat it as a stability result for a future momentum solver.

For each substep, read from one immutable volume snapshot. Reuse buffers and traverse in stable ID order.

```text
clear outgoing and delta
for each shared edge (i, j):
    choose donor d with higher H and receiver r with lower H
    on a tie record zero transfer and continue
    head = max(0, H[d] - max(H[r], b[d]))
    proposed = dt * c * L * head
    store (d, r, proposed) for this edge
    outgoing[d] += proposed

for each stored nonzero transfer (d, r, proposed):
    scale = min(1, V[d] / outgoing[d])
    moved = proposed * scale
    delta[d] -= moved
    delta[r] += moved

for each cell i:
    nextV[i] = V[i] + delta[i]
validate nextV and swap buffers
```

A dry high cell has H = b and cannot donate. A dry low cell can receive from an adjacent wet cell. The donor floor limits outflow over a drop. Both sides use exactly the same transfer. A level lake should remain still even where the bottom slopes.

Reject non-finite values or volumes below −1e−12 cubic units. Round smaller negative round-off to zero and include the correction in the drift measurement. On failure retain the last valid step, pause and report the cell, tick and configuration. Never renormalise the ocean to conceal drift. Use compensated sums for audit totals.

## Runtime integration

| Owner | Contract |
| --- | --- |
| Terrain model | Publish changed vertices, world revision and tick. Supply committed elevations. |
| Water solver | Initialise, apply floor changes, advance a fixed tick, query depth and surface, snapshot and restore. Return changed cell IDs. |
| Application | Order edits before flow, discard stale revisions, pause outside Ready and reset the clock after backgrounding. |
| Babylon.js adapter | Consume changed cells and bordering chunks. Update water geometry, bounds and shading. Keep previews and decorative waves out of the model. |
| Camera and targeting | Use the nearest visible land or wet surface for navigation. Brush rays target near-side terrain through water. Flatten samples the seabed. Use current terrain and water for clearance. |

Use the [shared clock](engineering-foundation.md#one-simulation-clock). Advance water after every three physics steps. The four-step frame budget applies to base steps. Report outstanding simulation time and sustained backlog. Slow simulated time under overload instead of increasing the step size. Do not process a hidden tab’s elapsed time on resume.

Build updatable chunk meshes. Start with a flat radial surface per wet cell, clip it against terrain triangles and close exposed steps at wet boundaries. Share boundary positions across chunks. Omit dry cells and suppress interpolation through closed barriers. Interpolate successive display heights only where both states are wet. Check for holes, false connections and disagreement with targeting at low camera angles. Terrain remains editable while water settles.

**Recovery and history.** A checkpoint pairs terrain with volumes, solver revision, world record, base step, water tick and [active physics bodies](planetary-physics.md#recovery). Graphics restoration rebuilds from that pair. Generation prepares a separate candidate and swaps only on success. If optional saves or history are enabled, include water. Undo restores the tick before the stroke. Capture the state being undone for Redo, including flow since release. Resume from the restored tick. Reject incompatible checkpoints and invalidate queued updates from the abandoned timeline.

## Browser performance and scaling

Begin with a full-grid CPU reference implementation. At 128² and 256² the solver visits 196,608 and 786,432 shared edges per pass respectively. At 20 Hz and one substep, the two passes together visit about 7.9 and 31.5 million edges per second. Multiply by actual substeps. These are work estimates, not measured throughput.

Measure simulation and mesh uploads separately using the [device protocol](../functional/non-functional.md#measurement-protocol). Log wet and active cells, edges visited, substeps, median and p95 tick cost, backlog, total drift, changed chunks, bytes uploaded and peak memory during replacement. Compare still ocean, continuous sculpting and a large breach. Check that the 60-second crossing remains playable and record time from breach to first visible inflow.

Optimise only after profiling, preserving the reference fixtures.

1. Skip settled areas. Wake both ends of a changed edge and all incident neighbours after edits. Include all outgoing edges of each donor before limiting. Verify a distant shoreline still responds and compare against a full sweep.
2. If the main thread stalls, let one Web Worker own the solver. Send ordered terrain deltas with revision and tick. Return changed display data through pooled transferable buffers. Keep the authoritative volume buffer with its owner. Measure message and copy costs.
3. Run the [compute probe](engineering-foundation.md#compute-experiment) in the foundation. Move production water to WebGPU only after an end-to-end benchmark. Keep the CPU path for WebGL 2 and replay checks. Compare drift, wet masks and settlement times before enabling any alternative. A coarser grid must still pass narrow channel and dam cases.

## Verification and references

Run [Y01–Y07](../functional/acceptance-tests.md#water-fixtures) before accepting the design. Keep a test with unequal cell areas, reversed edge order and a corner crossing. Record solver parameters and errors with each run. No device performance or visual result is established yet.

Implementation references include [Babylon.js mesh updates](https://doc.babylonjs.com/features/featuresDeepDive/mesh/creation/custom/updatingVertices/), [WebGPU support](https://doc.babylonjs.com/setup/support/webGPU/) and [transferable buffer ownership](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Transferable_objects).
