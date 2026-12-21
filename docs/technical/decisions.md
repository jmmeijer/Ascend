# Ascend · Architecture decision records

[Technical design](world-model.md) · v0.4 · Engineering foundation implemented, planetary design proposed

Keep each ID stable. When evidence changes a decision, add a superseding entry with the benchmark or failed check that motivated the change.

| ID | Decision and rationale | Cost and review trigger |
| --- | --- | --- |
| ADR-001 | Develop on WebGPU and ship a verified WebGL 2 fallback. Keep terrain, physics and water rules identical across both. This preserves browser reach. | Two graphics paths require testing. Revisit if maintaining parity blocks a measured gameplay requirement. |
| ADR-002 | Integrate Havok Physics V2 and its WASM asset in the first build. Use radial forces and replaceable static terrain shapes so collision risks surface early. | Adds startup cost and shape rebuilds. Review after [B01–B04](planetary-physics.md#laboratory-checks) if support, sleep or edit latency fails. |
| ADR-003 | Use one fixed clock with 60 Hz physics and 20 Hz water. Camera presentation follows the display. This keeps simulation work independent of refresh rate. | Overload can slow simulation. Revisit after [F03](engineering-foundation.md#foundation-checks) and sustained backlog measurements. |
| ADR-004 | Keep terrain and volumes on the CPU. Test WebGPU compute early in isolation. Keep workers behind revision-tagged messages. | CPU time may limit larger planets. Move a workload only after end-to-end timings including transfer, recovery and CPU parity tests demonstrate a benefit. |
| ADR-005 | Use separate render and collision meshes derived from one terrain revision. The renderer can change visual detail without changing gameplay. | Replacement temporarily duplicates geometry. Measure peak memory and reject stale shapes during sculpting. |
| ADR-006 | Drive fixed physics from the render loop via one adapter. Babylon 9.40 keeps the lockstep remainder private, so callbacks cannot clear it reliably on suspension. Disable automatic physics and retain one explicit accumulator. | The adapter uses Babylon’s internal scene step entry point. Rerun F03 on upgrades and prefer native lockstep if it exposes reset and backlog controls. |
| ADR-007 | Provisional M05 choice. Use QSC for the reference lab view at both grid sizes and retain all four candidates. The [phone sweeps](../development/m05-mobile-results.md) support continued testing on both renderers. | QSC reduces area variation but has higher maximum skew. Revisit after matched laptop trials, brush and seam checks, or if flow tests expose directional bias. |
| ADR-008 | Prefer the [cached moving window](planetary-map.md#local-map-for-gameplay) for compact Local. All [three phone pairs](../development/m05-mobile-results.md#moving-window-decision) cleared the 50% CPU saving threshold. Retain camera-centered as fallback. | Larger buffers and occasional expensive redraws. Revisit on visible drift, missed taps, frame spikes or failed device trials. |
| ADR-009 | Separate [live miracle presentation](planetary-map.md#miracle-presentation-system) from simulation. Suspend hidden map work while retaining invalidations. | Recovery must handle Skip, late results and changing shores. Verify CINE01–CINE03 before enabling directed shots. |

## Projection selection remains open

[ADR-001 and ADR-004](../development/foundation-review.md) stand after M04. Use one world definition across renderers. Use ADR-007 to order the comparison against three alternatives in [M05](../development/milestones/M05-spherical-topology.md). Record the selected mapping, revision, measured costs and rejection reasons in a new decision after testing. Reopen on seam failures, inconsistent navigation or missed device targets.
