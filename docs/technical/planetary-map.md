# TD-02 · Planetary geometry and minimap

[World model](world-model.md) · [Player experience](../design/world-navigation.md#the-adaptive-minimap) · [M05](../development/milestones/M05-spherical-topology.md) · Proposed

## One location across views

A location consists of a world identity, a unit direction from its centre and, when needed, height above the reference sphere. Reconstruct surface positions using committed elevation and water. Keep entities and markers in world coordinates. A map pixel, face UV or screen position is derived and can change with the view.

| Conversion | Contract |
| --- | --- |
| Face and coordinates → direction | Use one table of six oriented face bases. Share integer vertex IDs at boundaries before projection. |
| Direction → face and coordinates | Choose the largest absolute component. Resolve exact ties by a fixed face order shared across renderers. Return local coordinates and clamp the positive boundary to the last valid cell for lookup. |
| Direction → inset | Use the inset's own orthonormal basis. Return pixel and visibility separately. Clip before drawing or hit-testing. |
| Inset → direction | Account for CSS size, render scale, map rotation and zoom. Reject locations outside the active disc. Resolve the world surface only after selecting the direction. |

Precompute canonical directions, neighbour links, cell centres, solid angles and edge angles by projection revision and resolution. Derive gravity directions from radial positions. Scale lengths by radius and areas by radius squared. Keep mutable elevations, volumes, occupancy and visibility separate. Budget the cache in bytes, including temporary copies. Share immutable data only when its keys match. Never change projection to compensate for a slower device.

## Map views

**Regional globe.** Use a simplified orthographic globe. For unit direction d and basis right, up and facing, project by dot products with right and up. Reject a negative facing component. For normalised disc coordinates x and y, recover the visible depth as the positive square root of 1 − x² − y², clamping only round-off at the rim. A known far-side bearing is a separate control. Retain the last stable bearing for an antipodal target.

**Local disc.** Trial an [azimuthal equidistant view](https://pro.arcgis.com/en/pro-app/3.6/help/mapping/properties/azimuthal-equidistant.htm) centred on camera focus. Use angular separation times planet radius as distance from the centre. Project the tangent direction onto the carried camera basis. Invert with the same bearing and angular distance. Handle zero distance explicitly. Limit the disc well short of the antipode. Distances between arbitrary off-centre markers can distort.

Carry the tangent basis across poles. Hide undefined north. Use separate enter and exit distances to prevent repeated view swaps. Preserve the selected world direction and collapse preference. Sample the main camera's boundary rays against the visible surface, split segments at sky or visibility changes and clip the footprint to the disc. Recompute on camera or relevant surface changes. Inset inspection cannot mutate main camera state until Focus.

## Incremental rendering

Use a lightweight globe mesh or local disc with cached geography and separate overlays. Reuse the active renderer. Avoid a second full-detail scene. Both backends must support CPU tile generation. Optional compute may accelerate presentation after measurement. Never wait for a map texture to advance a physics step.

| Layer | Refresh rule |
| --- | --- |
| Relief, palette and land | Populate at generation. Patch committed dirty chunks and seam neighbours. |
| Shore and water | Coalesce changed visible tiles after a committed edit or water tick. Use the same wet threshold as the main view. |
| Territory and observation | Later, invalidate on ownership and visibility changes. Apply concealment immediately. |
| Units and events | Later, trial 5–10 Hz marker positions with interpolation. Update warnings on events. |
| Camera and selection | Update on displayed frames when the view changes. Reproject cached directions. |

Tag work with world and terrain revisions, relevant water tick, observation revision and tile identity. Track the latest requested state per tile so unrelated updates cannot starve it. Reject stale results, rebuild after graphics recovery and dispose resources on replacement. Keep the last committed map through failed edits. In collapsed mode retain dirty flags and update the compass only. While refreshing, suppress stale targeting on invalid tiles.

## Local minimap experiment

The [M05 mobile comparison](../development/m05-mobile-results.md) identifies terrain rasterisation as the largest measured part of the Local overlay. The Direct reference evaluates synthetic relief on the CPU for every visible inset pixel each time the Local camera moves. Pixel directions are cached. Their world-space samples change as the camera turns.

**Cached geography trial.** A worker samples the fixed synthetic relief into six 257 × 257 Float32 faces with shared edge directions. The transferred array costs 1,585,176 bytes. A direction lookup uses the dominant axis and normalised cube coordinates, independent of the selected simulation projection. Bilinear interpolation estimates the height before applying the palette. Recalculate directly within 0.05 of sea level or 0.012 of an adjacent colour threshold. The polar mask still uses the original direction.

The numerical test compares 65,536 distributed directions and 18,504 seam samples with Direct. Interpolation remains approximate. The cache never determines wet cells, targeting, brush coverage or save data. Reuse it for different camera angles, map sizes and projection comparisons. Release it when switching to Direct or Off. Rebuild on renderer replacement. Mutable terrain will need revision checks and tile invalidation before this technique can be used there.

See the [comparison presets](../development/milestones/M05-spherical-topology.md#direct-and-cached-terrain). GPU sampling remains a follow-up experiment. The [regional trials](../development/milestones/M05-spherical-topology.md#regional-map-trials) isolate terrain resolution, cadence and map movement.

Trial the following changes independently. Keep the existing CPU implementation available for comparison and recovery.

| Trial | Implementation | What to check |
| --- | --- | --- |
| Cached geography | Build a low-resolution texture keyed by world direction. Reuse it across camera movement. Invalidate affected tiles and seam neighbours on committed changes. | Compare build cost, retained bytes, seam continuity and shoreline accuracy against direct sampling. |
| GPU sampling | Reproject cached geography in a fragment shader on the active WebGPU or WebGL 2 renderer. Keep direction picking on the CPU. | Measure texture uploads, draw calls, CPU submission, frame tails and recovery. Avoid per-frame GPU readback. |
| Refresh cadence | Trial a lower geography refresh rate with current camera reprojection. Update the pin, brush and footprint every displayed frame. | Check marker drift, stale shores and targeting during fast movement. Reject stale or hidden targets immediately. |

Compare identical sweeps with the inset off, visible at 192 px and expanded to 320 px on both devices. Separate static Globe reuse from Local rotation. Record median and p95 overlay CPU, p95 and p99 frame intervals, uploads, memory and pick error. Label unavailable counters. Compare the same unit directions at the centre, rim, seams and poles. Verify recovery after a graphics interruption.

Promote a candidate only if repeated runs reduce overlay CPU time without worsening frame pacing, breaking picking or exposing concealed terrain. Retain the CPU fallback on either backend. Validate edit latency and dirty-tile updates once live terrain exists. This experiment changes presentation only. The authoritative grid, water volumes and save identity stay unchanged.

## Regional map rendering

Keep the spherical world and flatten only the inset. A separate terrain canvas lets the marker canvas retain its normal resolution. The map uses an azimuthal equidistant projection around an anchor, with one display radius equal to 45° at that anchor. Only the camera-centered lab default continuously centres the projection on the camera.

| Local mode | Anchor and crop |
| --- | --- |
| Camera-centered | Rebuild at each due camera update. Hold the displayed basis until the next refresh. |
| Fixed regional | Keep the image stationary. Recenter beyond 0.65 display radii (29.25°) from the anchor. |
| Moving window | Render a disc 1.5 times the visible diameter and translate a full-size crop. Recenter beyond 0.45 radii (20.25°), leaving 0.05 radii for filtering. A 128 px crop uses a 192 px backing image. |

Each visible frame projects the current camera and overlays into the displayed basis. Subtract the crop offset when projecting markers. For picking, reject taps outside the visible disc first, add the same offset, then invert through the anchor basis. The terrain source rectangle flips the vertical offset for canvas coordinates. Distances away from the anchor remain distorted. Recentering bounds that distortion and may change orientation visibly.

The refresh clock skips missed ticks and schedules a final pending view after motion stops. In the static lab, rebuild invalidated terrain immediately. For editable worlds use the tile rules above. Report the estimated RGBA surface separately from typed arrays and cache bytes. Timings cover CPU submission and exclude GPU completion. Recheck picking before adopting another projection or cadence.

### Local map for gameplay

Use the cached moving window for the compact settlement map on both backends. Start with a 128 × 128 crop from a 192 × 192 image at a 30 Hz target. Draw the camera footprint and markers at display cadence in the displayed coordinate frame. Size expanded terrain independently after legibility and latency tests. Keep camera-centered rendering as a fallback and fixed regional as a lab comparison. See [the phone results](../development/m05-mobile-results.md#moving-window-decision).

Prepare a replacement before the crop reaches its limit. Split work across frames or use a worker. Swap pixels, projection, crop offset and picking transform together after validating revisions. If a rapid jump outruns preparation, indicate refresh and disable affected picks. Measure peak rebuild cost as well as mean cost. A hidden inset cannot solve ordinary navigation spikes.

## Miracle Presentation System

This proposed campaign component coordinates the camera, HUD and map. The simulation owns validation, mana, terrain, collision, water and consequences. It accepts a cast once and publishes its identity, world generation, affected region, scale and start tick. Presentation observes committed events and samples the current world. It cannot advance a tick, spend mana, delay a commit or decide when flooding ends.

1. **Enter.** Ignore duplicate events. Apply the [player preferences](../functional/navigation.md#miracle-presentation) and current control context. Only an eligible directed shot takes camera control. Save the view, Return point, selection and map state. Cancel pointer capture and pending gestures. Leave later events as cues.
2. **Follow.** Frame the live effect using the normal scene. While hidden, suspend inset drawing, picking, uploads and geography rebuilds. Keep accumulating dirty tile identities across seams and the latest committed revisions, coalescing repeated changes. Continue normal simulation, observation and critical alerts. Short and Off keep updating visible tiles under the usual budget.
3. **Prepare.** During aftermath, prioritise visible tiles for the return view. Rebuild from committed elevation and wet state within the frame budget. Skip starts the same work immediately. Validate pending jobs against the world, revisions and observation rules above. Keep patching wet tiles after control returns.
4. **Exit once.** Completion, Skip, control interruption and presentation failure share cleanup. Release input ownership, consume the terminating gesture and restore valid state immediately. Recalculate clearance over changed ground. Use a safe strategic view if the old target is gone. Keep invalid areas visibly pending until the matching map and transforms are ready. A previously collapsed map stays collapsed. World replacement discards the old snapshot and jobs. Graphics recovery rebuilds from the current world.

Run CINE01–CINE03 with both renderers. Record peak main-thread work, time to regain control and time to the first accurate map separately. Compare the same event with the map visible to measure any savings. Keep the existing visible-map terrain checks intact.

## Knowledge and control

Filter geography, marker positions, labels, counts, clusters, lists, tooltips and hit targets from the same observation snapshot before rendering. Exclude unknown events even from rim cues. Retain only permitted historical detail. Keep map selection separate from orders and miracle targeting.

| Later trial | Pass condition |
| --- | --- |
| M17–M20 · Track the shaman among moving units | Filtering, clustering and zoom keep one identity per known object. Focus issues no unit order. |
| M27 · Possess a carrier during an alert | Only the permitted local cue remains. No distant camera jump, additional sight, repeated action or changed cargo. |
| M30 · Lose sight of a rival and end temporary vision | No live enemy, unseen shore change, list count, hit target or directional hint leaks through a cached layer. Re-observation refreshes the area. |
