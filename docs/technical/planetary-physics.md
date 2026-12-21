# TD-07 · Planetary physics laboratory

[Technical design](world-model.md) · [Engineering foundation](engineering-foundation.md) · [Hydrology](hydrology.md) · v0.3 · Planned

**Question.** Can a boulder rest on any hemisphere, fall when its support disappears and roll across an edited chunk seam without falling through the planet? Test with analytical spheres and a small editable cube-sphere before adding procedural terrain or inhabitants.

## Units and gravity

Use planet-centred coordinates, seconds and kilograms. For the laboratory map one world unit to one metre. Use the same positive gravity magnitude as water. Keep simulation coordinates independent of camera motion. Project acceleration towards the centre at every active body’s centre of mass.

```text
offset = planetCentre - centreOfMass
if length(offset) < epsilon: quarantine body and report invalid position
otherwise: force = mass * planetGravity * normalize(offset)
```

Set scene gravity to zero. Apply this force at the centre of mass before each fixed step to awake dynamic bodies only. Keep the zero-distance guard separate from terrain clearance. Skip static geometry. Wake bodies when support changes or an external impulse is applied. Test whether the pinned plugin lets bodies sleep under repeated manual forces. Record active and sleeping counts. A sleeping body must never remain suspended when its supporting ground is lowered.

The world owns terrain and gravity. Havok owns dynamic poses and velocities during a step. Gameplay submits spawn, remove and impulse commands by stable ID. The renderer consumes poses. Never use a display transform as the authoritative centre of mass.

## Collision geometry

Start with one static triangle mesh shape per 32 × 32 terrain chunk. Use the same positions, shared vertex keys, winding and triangle diagonals as the base terrain. Use analytic sphere shapes for boulders. Keep layer rules explicit. Terrain collides with dynamic props, props collide with each other, and water, previews, selection rings and camera aids create no solid contacts. Camera and brushes query the world directly.

### Editing beneath a body

1. Collect every chunk incident to a changed vertex, including all three faces at a corner. Mark shading-only neighbours separately. Coalesce changes once per base step.
2. Build replacement shapes from the candidate terrain while the old shapes remain valid. Start synchronously. Measure build time, temporary memory and how many chunks change per step.
3. At a safe boundary outside contact callbacks, replace the complete affected set with stepping suspended. Publish the same terrain revision to rendering, water and collision. If construction or attachment fails, restore the previous set and reject the batch. If rollback fails, pause and rebuild from the checkpoint. Never step with a hole or duplicate ground.
4. Query bodies in the swept region covering both the old and new bounds, expanded by their radii. Wake affected bodies. When rising terrain overlaps a test sphere, move it outward to the first clear position along the radial direction using triangle clearance. Remove inward normal velocity and preserve tangential motion. If no safe placement is found, reject the batch. Lowered terrain lets gravity act normally.
5. Release superseded resources after successful installation. Keep old shape references until rollback is no longer needed. Record the terrain revision seen by each consumer.

This correction covers spherical test bodies. Complex buildings, ragdolls, destruction and character controllers require separate trials. If shape replacement dominates frame time, compare smaller collision partitions or simplified shapes against the same seam and clearance checks before changing fidelity.

## Water coupling

During the dynamic planet milestone, test a sphere in a pond. Query local water depth and surface along its radial direction. For a sphere of radius r, clamp submerged cap height h to [0, 2r]. Approximate displaced volume as πh²(r − h/3). Apply outward buoyancy of magnitude density × gravity × displaced volume and damping opposing motion while submerged. Use 1,000 kg/m³ as trial fluid density. Treat the surface as locally flat and use a deep pond away from shore.

This first coupling is one-way. A rising waterline changes buoyancy. The prop does not move water between cells. Never add or remove water to fake displacement. Terrain edits continue to displace finite water under TD-06.

## Recovery

Record each lab body’s stable ID, shape parameters, mass, material, pose, linear and angular velocities and sleep state at the same completed step as terrain and water. Restore static geometry first, recreate bodies and invalidate old contact events. Recompute support and wake if necessary. Do not promise recovery of internal contact caches. If a body cannot be restored, pause and offer a labelled lab reset. World replacement drops old bodies only after the new scene is usable.

## Laboratory checks

Run on WebGPU and forced WebGL 2. Compare outcomes under the same seed, commands and step counts. Start with one sphere of radius 2 and a ten-unit drop above a locally level patch. Use 1 kg and 10 kg bodies in separate runs. Trial resting clearance tolerance is 0.05 world units against the actual collision triangles.

| ID | Experiment | Pass condition |
| --- | --- | --- |
| B01 | Drop at all six face centres, a seam and a three-face corner | Initial acceleration points inward at both masses. Bodies settle on the exterior within tolerance. |
| B02 | Raise and lower support beneath a sleeping sphere. Inject a failed shape build. | No launch from overlap, tunnelling or floating after support removal. Failure preserves the prior complete revision. |
| B03 | Roll and throw across a seam, then edit a corner repeatedly | No gap, duplicate impulse or unexpected stop. Log trajectories and revision changes. |
| B04 | Run 1, 16 and 64 active bodies during 60 seconds of sculpting, then regenerate ten times and interrupt graphics | Report p95 physics, collider construction and swap times, frame stalls, retained resources and recovery state. No stale bodies or accumulated live shapes. |
| B05 | In the dynamic planet, compare equal-radius spheres lighter and heavier than displaced water. Drain the pond. | Light sphere floats, dense sphere sinks, drained sphere rests on exposed ground. Water total remains within the [audit tolerance](../functional/acceptance-tests.md#water-fixtures). |

B01–B04 precede the dynamic planet. B05 requires working water. Repeat B04 with water enabled at both reference resolutions and compare with physics paused on an identical terrain replay. Use the [device protocol](../functional/non-functional.md#measurement-protocol). Record misses and decide on mitigation before settlement work. Results are pending.

References include [Physics V2 shapes](https://doc.babylonjs.com/features/featuresDeepDive/physics/shapes) and [PhysicsBody](https://doc.babylonjs.com/typedoc/classes/BABYLON.PhysicsBody).

## Rest and sleep investigation

Both [M04 samples](../development/foundation-review.md) showed one awake dynamic body at stable rest. The fixture applies force every step. This snapshot cannot establish a sleep defect. In M08 record activation transitions, velocity, contact, step cost and awake counts over sustained rest at increasing body counts. Compare continuous force with a sleep-aware variant. In M09 remove and raise support under sleeping bodies, including across chunk boundaries. Reject any optimisation that leaves a suspended body, delays required wake-up or breaks B01–B04.
