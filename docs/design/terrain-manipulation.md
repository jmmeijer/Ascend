# GDD-03 · Terrain manipulation and environmental systems

[Home](../../README.md) · [Design overview](game-design-overview.md) · [Navigation](world-navigation.md) · [PoC checks](../functional/terrain-poc.md#acceptance-checks)

**Version 0.2 · Proposed interaction model · 20 December 2026**

At the narrowest point in the strait, the seabed is visible through the water. Drag from the beach towards the far shore. A ridge emerges behind the brush. The last gap closes, but a steep lip still blocks the landing. One more pass makes the route usable in both directions.

The player should be able to predict three things before committing a miracle. Where will the shoreline move? Who will be able to cross? How much mana will it take?

## Two ways to shape the same ground

| Context | Player action | When the world changes |
| --- | --- | --- |
| Terrain playground | Drag a free brush. Try different widths and strengths. | Each part of the stroke takes effect immediately. Stopping keeps completed work. |
| The Narrow Crossing | Draw a local Raise or Lower miracle inside the trial channel. Review the projected result, then choose Cast or Cancel. | One confirmed, valid cast applies the entire preview and spends mana once. |
| Later mastery experiment | Choose a starting bank and a destination to propose a causeway. | Review the full route and cost using the same rules as a drawn miracle. |

The operating surface is continuous. A hidden terrain grid determines the smallest feature the world can represent. Players never have to select individual squares. Keep the four playground tools available for testing. [The First Believer](first-believer.md) needs only rain.

## The brush

Show a circular outline following the ground, an inner ring for full strength and a centre mark for the sampled point. On a slope the outline wraps over the hill. Over water, show a ghost outline of the seabed and the elevation relative to initial sea level alongside local depth. Moving the camera changes the apparent size of the ring while its ground radius stays fixed.

| Tool | Effect of a pass | Typical use |
| --- | --- | --- |
| Raise | Add elevation, strongest in the centre and tapering towards the rim. | Extend a beach, raise a ridge or create an island. |
| Lower | Remove elevation with the same profile. | Cut a channel or make a pass through a ridge. |
| Flatten | Sample the ground under the initial press. Move the swept area towards that fixed elevation without overshooting. | Extend a terrace from an existing building site. |
| Smooth | Reduce abrupt elevation differences using nearby heights sampled before the pass. | Soften a cliff at the end of a crossing. |

**Trial controls.** Offer small, medium and large radii in a 1:2:4 ratio, with gentle, normal and strong passes. Start at medium and normal. The smallest brush must cover enough terrain samples to respond everywhere, including at a cube corner. Calibrate its physical size on the [reference strait](world-generation.md#world-checks-by-milestone). Tell the player when the current terrain resolution limits precision.

**One pass, one predictable effect.** For the first trial, use the strongest influence that reached each ground point during a single stroke. Revisiting a point at the same strength within that stroke adds nothing. Release and begin another stroke to build higher or dig deeper. Fill gaps between input samples so a fast swipe leaves a continuous ridge. A stationary pointer never accumulates height. Lock settings until release.

**On a globe**, a level terrace follows a constant elevation above the planet’s reference sphere. Dragging across a face boundary must feel identical to dragging across the middle of a face. Flattening from underwater uses the seabed elevation, so preview the affected ground before the drag begins.

## Reading the result

- **Coastline.** Raising seabed displaces water. An enclosed dry basin stays dry until water reaches it. Lower a coastal ridge and water advances through the breach. Close it and the trapped water remains. Show shallow water, exposed wet soil and the waterline as the edit progresses.
- **Travel.** In settlement play, test the entire route for width, slope and water depth for the selected traveller. Highlight the first blocked section with a reason such as “Too steep”. A visible strip of dry ground alone does not establish a safe delivery route.
- **Building.** When construction arrives, check the whole footprint for dry ground, slope and usable access. Show the failing edge. A walkable ridge may still be too narrow for a hut.
- **Safety.** Keep the camera above altered ground. In the free playground, switching to camera control ends a stroke. During a paid preview, navigation cancels the draft without spending mana. Follow [GDD-02](world-navigation.md#controls-for-the-terrain-poc) for interrupted gestures.

## Paying for a miracle

Base the price on the amount of earth moved. Raising a shallow shelf should cost less than filling a deep trench of equal width. Use the affected surface area and absolute height change at each point. Count displaced earth once per point, including partial influence near the rim. Keep fractional costs internally so splitting a stroke cannot earn free edits. A change to rendering detail must never change the price.

For [The Narrow Crossing](first-settlement.md#miracles-and-the-land), calibrate four reference raises at 10 mana each. With 40 starting mana, the player can open the shortest route or save the crop. Verify the four edits create usable landings using Raise alone. If a fifth smoothing pass is required, the fixture fails. Keep the illustrated 12-mana brush value provisional.

1. Preview the affected footprint, cost, remaining mana and any change in access. Warn when the edit opens a route to raiders or strands a group.
2. On Cast, recheck the host, range, permitted area, available mana and current terrain. If the geometry, price or affected parties have changed, refresh the preview and ask the player to confirm again.
3. Reject an invalid cast in full and mark the reason. On success, charge once, apply the change and recalculate affected orders. A carrier keeps an undelivered parcel. Cutting a route home never reverses an earlier delivery.

## Live miracle presentation

When a volcano breaks the surface, let the player see the water pull away from the rising rock and surge towards the shore. Follow the wave far enough to reveal whether a nearby village escaped. On returning to the map, the player should recognise the new island and see which routes are still flooded. This is a live view of play. A flood can keep spreading after the camera returns.

Choose the treatment by the extent and stakes of the event. These durations are initial playtest targets for Full presentation. They never set the duration of a simulation effect.

| Scale | Example | Camera and interface |
| --- | --- | --- |
| Minor | First rain, a brush stroke or a routine local cast | Keep control, feedback and the usual map throughout. |
| Major | A large causeway closes a strait | Offer 1–3 seconds of emphasis. Reduce the HUD and hide the inset while framing the change. |
| Cataclysmic | An eruption creates an island or a flood sweeps a valley | Offer a 3–10 second full-screen view of the impact and its consequences. Keep Skip and urgent warnings available. |

After a successful invocation, show the shaman's gesture, frame the affected ground, follow the change and let the player read its aftermath. Return to the player's prior view with safe clearance. If the event has already advanced, join it in progress. Never replay the impact to fit a shot.

A protective ridge might draw attention to villagers reaching high ground. A destructive breach might follow the water towards a granary. Let sound, colour and framing reflect the deity's progression and the actual consequences. The same power can save one settlement and endanger another.

See [presentation controls and checks](../functional/navigation.md#miracle-presentation) and [simulation and map coordination](../technical/planetary-map.md#miracle-presentation-system). These later campaign examples add no powers to the terrain playground.

## What mastery could add

A later **Causeway** miracle would let the player choose two shores. Preview a strip along the shorter surface arc, with sloped approaches at both ends. Flag cliffs, deep sections and restricted areas before casting. If either bank needs lowering, show that explicitly. A blocked or unaffordable plan stays a preview. Players can still build a cheaper route by hand through the shallows.

Test this after the manual crossing works. If selecting two points always gives the cheapest route, the tool has removed a useful strategic choice. Compare a short, deep channel with a longer, shallow alternative.

## Environmental experiments

| Experiment | New decision | Evidence that the system earns its place |
| --- | --- | --- |
| Connected water | Cut a channel to the sea or preserve a dry basin | Players can point to the breach that caused flooding. |
| Rain and drainage | Store water uphill or irrigate fields below | A dam changes which settlement has water in a drought. |
| Erosion and stability | Build a steep defence quickly or spend more land on a gentle slope | Warning signs let players act before a slope fails. |

The PoC tests [connected water and displacement](../technical/hydrology.md). Rain, drainage networks and erosion come later. The [world model](../technical/world-model.md) covers mesh updates and shared terrain data.

## Reference points

[The Sims 4 terrain tools guide](https://www.carls-sims-4-guide.com/tutorials/building/terrain-tools.php) illustrates height sampling and smoothing. The community references for [Landbridge](https://wiki.popre.net/Landbridge) and [Flatten](https://wiki.popre.net/Flatten) in Populous: The Beginning illustrate how changing terrain can become a strategic action. Ascend’s brush behaviour, mana pricing and proposed two-shore interaction are design hypotheses to test.
