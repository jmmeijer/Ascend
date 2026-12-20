# FD-03 · Terrain manipulation

[FD-00](terrain-poc.md) · [ATP-01](acceptance-tests.md#checks) · v0.5

See [GDD-03](../design/terrain-manipulation.md). Preconditions are a ready world, a selected tool and a valid terrain hit. The [input rules](navigation.md#gesture-ownership) decide when a stroke starts and ends.

| ID | Priority | Required behaviour | Checks |
| --- | --- | --- | --- |
| FR-TER-001 | Must | Raise adds the weighted height increment to the original surface, up to the upper limit. | T01, T14 |
| FR-TER-002 | Must | Lower subtracts the same increment down to the lower limit. | T02, T14 |
| FR-TER-003 | Must | Flatten samples the ground at initial press, including submerged ground. Hold that target until release. Move each affected elevation towards it without overshoot. | T03, T13, T15 |
| FR-TER-004 | Must | Smooth towards the mean of directly connected neighbouring vertices on the original surface. Read the same starting surface regardless of update order. | T04, T16 |
| FR-TER-005 | Must | Apply the strongest influence per point once per stroke. Interpolate between samples. Share boundary points across faces. | T05, T10, T11, T17 |
| FR-TER-006 | Must | Lock tool, radius and strength from press to release. Limit ground changes to the swept footprint. Water can travel farther. | T12, T17 |
| FR-TER-007 | Must | Update the visible coastline during edits. Show water where local depth exceeds the display threshold. Lowering a dry enclosed basin leaves it dry until water reaches it. | T01, T02, T13, T18 |
| FR-TER-008 | Must | Support the smallest brush even at a corner. Indicate the minimum usable size when detail limits precision. | T05, T19 |
| FR-TER-009 | Should | Offer stroke-level undo and redo with a visible history limit. Never record previews or no-op presses. | H01, H02 |
| FR-TER-010 | Must | Raising submerged land displaces finite water. Lowering connected land admits flow. Preserve total volume and prevent negative depths. | Y01, Y02, Y03 |
| FR-TER-011 | Must | Dams retain water until overtopped or breached. Flooding follows connected cells across face boundaries. | Y04, Y05 |
| FR-TER-012 | Must | Keep still water level, restore water with terrain after graphics recovery and reject stale simulation updates. | Y06, Y07 |

See [TD-06](../technical/hydrology.md) for the initial fill, display threshold and fixed-step rules.

## Provisional calibration

| Parameter | Small / Gentle | Medium / Normal | Large / Strong |
| --- | ---: | ---: | ---: |
| Ground radius in world units | 20 | 40 | 80 |
| Raise or lower per pass in world units | 2 | 5 | 10 |
| Flatten fraction | 25% | 50% | 100% |
| Smooth fraction | 20% | 40% | 80% |

Radius and strength are independent. Default to Medium and Normal. Test elevation bounds of −100 and +100 world units relative to sea level on the reference profile. Clamp results and indicate the limit. Use a valid profile whose minimum ground radius stays positive. Record calibrated bounds and radii with the profile. If the smallest radius cannot reach a sample everywhere, increase all three radii together for both reference resolutions and document the new values. Never resize merely because the camera zooms.

## Stroke result

Use ground distance along the sphere. The central half of the radius has full influence. Taper linearly from there to zero at the outer edge. At three quarters of the radius a normal Raise adds 2.5 units on unclamped terrain. Outside the stroke, preserve every elevation.

For each point, use the greatest influence so far on the stroke’s original elevation. If the edge reaches a point first and the centre reaches it later, replace the partial effect with the full effect. Repeating the same path or holding still adds nothing. A separate stroke starts from the new elevations.

For Flatten and Smooth, multiply the selected fraction by the influence and apply that fraction of the distance to the target. For example, flattening from 10 towards −2 at normal strength yields 4 at the centre. Show the sampled target on press. Over water the target is the seabed. A level terrace follows the sphere.

## History and experiments

If enabled, group an entire stroke into one entry, including an interrupted stroke that changed terrain. Undo restores elevations, water volumes and the tick before the stroke. Redo restores the paired state captured at Undo. A new effective stroke after Undo discards the redo branch. Successful regeneration clears both stacks. Target 20 entries and show any smaller tested limit.

For a later comparison, test timed elevation changes while holding the pointer on a separate experimental build. Compare overshoot and time to reconnect the islands. Keep the stroke model as the acceptance baseline.
