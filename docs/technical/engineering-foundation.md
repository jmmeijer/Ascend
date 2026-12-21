# TD-01 · Engineering foundation

[Technical design](world-model.md) · [Decision records](decisions.md) · [Roadmap](../roadmap.md) · v0.4 · Implemented through M04

**First demonstration.** Serve a production build under a repository subpath. Drop a sphere onto a static platform using Havok. Run it twice, once on WebGPU and once on forced WebGL 2. Show the actual renderer, physics steps and simulation time on screen. This exercises the real deployment path before planetary geometry complicates debugging.

## Project boundaries

Use strict TypeScript, Vite, HTML controls and one package manager with a committed lockfile. Pin compatible versions of Node, Babylon.js core and the Havok package in the project and CI. Keep the following boundaries within a single application.

| Proposed source directory | Owns | Dependency rule |
| --- | --- | --- |
| `src/world` | Numeric topology, elevation, cell areas, generation records and surface queries | No DOM, Babylon or Havok types |
| `src/simulation` | Tick order, command queue, water volumes and versioned snapshots | Depends on world data and narrow interfaces |
| `src/physics` | Havok module, bodies, shapes, forces and contact events | Expose IDs and numeric poses. Keep plugin objects private. |
| `src/render` | Engine selection, scene, camera adapter, dynamic buffers and compute probe | Consume committed snapshots. Never write terrain from a mesh. |
| `src/app` | Boot, input, lifecycle, diagnostics and disposal | Sole owner of the run loop and session lifetime |

A world revision identifies one loaded timeline. Increment it on replacement, restore or undo. Within that revision, increment the terrain revision on each committed batch. Tag messages with both revisions and the simulation step. Reject stale work before applying it. A future worker receives ordered numeric deltas and returns revision-tagged results. Transfer only buffers whose ownership can move.

## Boot and recovery

1. Serve over HTTPS or localhost. Package the pinned Havok WebAssembly binary with the build. Resolve its URL relative to Vite’s configured base path and serve it as `application/wasm`. Verify required shader tools and WASM assets load from the deployed build with external requests blocked.
2. Unless forced to WebGL 2, attempt asynchronous WebGPU initialisation and draw a test frame. On unsupported API, adapter denial or failed setup, release partial resources and initialise WebGL on a fresh canvas. Rebind input once. Verify the actual WebGL version is 2. If both fail, follow [FD-05](../functional/recovery.md).
3. Initialise the Havok module asynchronously, create the Physics V2 plugin for the scene and enable physics with zero world gravity. Build the fixture and validate contact before declaring the lab ready. A missing or corrupt WASM asset is a physics startup error. Show Retry and diagnostic details. Switching graphics APIs cannot repair it.
4. Start exactly one run loop after the scene is ready. Register disposal for event listeners, observers, GPU buffers, bodies, shapes, scene and engine. Stop callbacks first. Dispose bodies before their shapes. Repeated Retry must leave one active session.
5. On device loss pause commands, clear gestures and invalidate in-flight results. Rebuild rendering from the last committed snapshot. If the scene must be recreated, also reconstruct physics from [TD-07](planetary-physics.md#recovery). Try WebGL 2 on failed WebGPU restoration. Report any lost work. Resume with a fresh clock baseline.

## One simulation clock

Use a 60 Hz base step and a 20 Hz water tick. The active render loop feeds elapsed milliseconds to one clock. Babylon 9.40 keeps its lockstep remainder private. To reset elapsed time on resume, the [ADR-006](decisions.md) adapter disables automatic scene physics and calls Babylon’s physics step with 1000/60 milliseconds. Each call must yield exactly one plugin execution at 1/60 second and one after-physics notification. Repeat F03 when updating Babylon.

| Boundary | Work in order |
| --- | --- |
| Before step n, starting at 1 | Drain ordered input. Stage terrain and dirty collision chunks. Commit the complete batch or retain the prior state. Refresh affected water floors, wake unsupported bodies and apply radial forces. |
| Physics step | Advance Havok once by 1/60 s. Buffer contacts without changing the world inside callbacks. |
| After physics | Publish body poses and queue contact consequences for the next step. Every third completed step advance [TD-06](hydrology.md#reference-solver) by 0.05 s including its internal substeps. |
| Present | Read the latest completed state. Interpolate visual poses, update camera clearance and render. Never feed an interpolated pose back into physics. |

Use an integer step index. Water tick = floor(step / 3). The initial profile accepts only this ratio. Water floors follow committed terrain immediately even between flow ticks. Budget four base steps per displayed frame initially. Measure unsimulated elapsed time and report overload. Never increase the step duration to catch up. Clear elapsed time on tab suspension, loading or recovery. A fixed clock gives repeatable scheduling without promising identical Havok trajectories across devices.

## Compute experiment

On WebGPU with compute support, dispatch a small WGSL kernel over 257 pairs of bed and depth values. Calculate surface elevation, guard excess invocations and compare every result to a Float32 CPU reference using exactly representable inputs. Record setup, dispatch, readback and total elapsed time separately where available. Dispose buffers even on failure. Skip with a reason on WebGL 2. A failed probe must leave CPU water usable. Keep all probe output separate from the live world.

### Measured scope

The [M04 review](../development/foundation-review.md) covers a two-body fixture and one isolated compute check. Keep graphics selection separate from compute eligibility. Use CPU-owned gameplay state on both paths. Future GPU trials should compare a warmed CPU reference with equivalent GPU work at 1,024 to 1,048,576 cells in fourfold increments. Separate upload, dispatch, queue wait, readback and verification where measurable. Include a GPU-resident variant and measure frame impact. Avoid a blocking readback per frame. Reject stale asynchronous results after world replacement.

## Foundation checks

| ID | Evidence required before the planetary lab |
| --- | --- |
| F01 | Cold production boot under a nested path. Both actual backends render a lit fixture, load local WASM and stop the falling sphere at the platform. Record asset bytes and time to first interactive frame. |
| F02 | Force WebGL 2, deny WebGPU, fail both graphics paths and separately corrupt WASM. Confirm correct messages, successful Retry and no duplicate callbacks after ten restarts. |
| F03 | Feed ten seconds of synthetic 30, 60 and 120 Hz frames into the clock test. Each yields 600 base steps and 200 water callbacks. Instrument the running lab to verify one Havok step per base step. Exercise stalls and a hidden tab separately. |
| F04 | Verify all 257 outputs on a compute-capable device. Record the skip path on WebGL 2. Confirm probe failure cannot modify live state. |
| F05 | From a clean checkout run locked install, type check, lint, Vitest, production build and Playwright smoke tests in GitHub Actions. Retain failure traces. Explicitly identify software rendering and unavailable hardware paths. |

Attach build SHA, package versions, OS, browser, GPU, actual backend and raw logs to results. Use physical devices for hardware validation. These are engineering checks alongside the [player acceptance plan](../functional/acceptance-tests.md). None has run yet.

Implementation references include [Havok plugin setup](https://doc.babylonjs.com/features/featuresDeepDive/physics/havokPlugin/), [fixed lockstep](https://doc.babylonjs.com/features/featuresDeepDive/animation/advanced_animations) and [WebGPU support](https://doc.babylonjs.com/setup/support/webGPU).
