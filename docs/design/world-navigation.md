# GDD-02 · Camera, navigation and player interaction

[Home](../../README.md) · [Design overview](game-design-overview.md) · [World generation](world-generation.md) · [Terrain controls and checks](../functional/terrain-poc.md)

**Version 0.2 · Design draft · 21 December 2026**

**The navigation test.** Stand above Eldara’s creek. Pull back until the entire planet fits on screen. Spin to the far side, find the forked ridge again and descend to the original beach. Can you do it without losing your bearings, moving a villager or raising a mountain by accident?

## One world at different distances

The [six illustrations](../concept/game-concept.md#from-orbit-to-eldara) show four places to look, a way to intervene and a way to inhabit a character. On the active planet, orbit, region and settlement are parts of one continuous zoom. Crossing a zoom threshold changes what is legible. It never issues an order.

| Perspective | What draws the eye | How to enter and leave |
| --- | --- | --- |
| Celestial · later campaign | Planet identity, accessible routes and unresolved events | Choose **Celestial view** from orbit. Inspect a planet before choosing **Enter world**. Back restores the active planet without travelling. |
| Planetary | Coastlines, ranges and, later, settlements and events | Zoom out or use **Overview**. Rotate the globe and focus a destination, or return to the previous local view. |
| Regional | Routes, shallows, forests and approaching groups | Zoom towards a landmark. Keep enough of the opposing bank visible to judge a crossing. |
| Settlement | People, tasks and individual buildings | Zoom closer or focus a settlement. Select a person to inspect them. Pull back to see their route. |
| Possession · later trial | What the host can see and reach | Select an eligible host and choose **Possess**. **Leave body** returns above the host. |

Miracle targeting works from a suitable strategic distance. Keep the player’s heading and zoom when a tool opens. If the target is too small to aim precisely, offer **Focus** and keep the preview inactive until the player aims again.

## Finding a place and coming back

**Grab the ground.** The point beneath the pointer follows the drag. At orbital distance this spins the planet. Close to the ground it feels like pulling the landscape beneath the camera. Land and water both work. Starting on empty sky never picks terrain through the back of the globe.

**Zoom towards intent.** Keep the surface under the mouse pointer or pinch midpoint in place as far as clearance allows. Over sky, use the last visible focus point or the centre of the visible disc. At maximum distance, keep the full globe framed. Further scrolling cannot leave the planet.

**Overview and return.** When leaving a local view for orbit, remember the surface location, heading, tilt and distance. Frame the whole planet with that location facing the player. Spinning the globe leaves the return point intact. In orbit, **Return** restores it. With no saved local view, Return focuses the starting landmark. Choosing a new destination deliberately replaces the old return point the next time the player leaves ground level for orbit.

**Focus anywhere.** In Navigate, click or tap a visible patch of land or water to mark it. **Focus** moves from orbit to regional range, or from region to a closer view. It never enters a body. The PoC also marks the reference strait with a toggleable pin. Selecting the pin behaves like selecting that surface point. A new navigation gesture interrupts the flight immediately. Offer a reduced-motion option that cuts directly to the same destination.

### Staying upright on a sphere

- Keep the horizon level relative to the ground below the camera. Carry the current heading smoothly across cube edges and poles. A compass may fade at the pole. Never spin the view to force north back to the top.
- Scale travel speed with altitude and visible ground distance. A short drag should not send the player around a tiny planet. Test the same gesture on two world sizes.
- If a raised ridge would bury the camera, lift just enough to clear the surface. Keep the chosen point in view where possible. If it is submerged, retain its location and show the water above it.
- Show a small orientation cue during transitions. From orbit, a forked ridge and two opposing headlands should be recognisable before any marker appears.

## Controls for the terrain PoC

The [functional design](../functional/terrain-poc.md#proposed-controls) owns the exact bindings. The following rules decide which action wins when inputs overlap.

| Starting state | Player action | Result |
| --- | --- | --- |
| Navigate | Press and release on a location without dragging | Mark the location and offer Focus. Do not edit. |
| Navigate | Drag past the movement threshold | Grab the surface. Release without selecting whatever passed underneath. |
| Sculpt | Press without dragging | Preview the brush footprint. Releasing without a stroke costs nothing and changes nothing. |
| Sculpt | Deliberately drag a single pointer | Apply the selected free terrain tool. Mark the last confirmed sample. |
| Either | Begin a camera gesture during a stroke | Stop at the last applied sample. Keep existing changes. Navigate without drawing a connecting line. |
| Either | Start on a menu, slider or button and slide off it | The interface owns that press until release. Nothing reaches the world. |
| Either | Lose focus, receive pointer cancellation or open Overview | End movement and active strokes. Clear previews and require a new press. |

A second finger immediately hands the gesture to the camera. Two fingers can pinch, twist or slide vertically to tilt. Lifting one finger cannot restart a brush, move a character or select a target. Wait until both are lifted. On small screens, provide visible zoom, rotate and tilt controls for people who prefer one finger.

When entering orbit, return to **Navigate**. Keep the last brush settings available, but require deliberate tool selection to resume sculpting. Keep camera gestures available over the world while a tool is selected. If the player drags beyond the planet’s rim, stop sampling at the edge and require a fresh stroke.

## The adaptive minimap

While raising a causeway near Eldara, the player should be able to check where the opposite shore lies, find the starting beach and return without touching the terrain. Use one map in the compass position. It can expand for inspection or collapse to the heading cue.

| View | Map and purpose |
| --- | --- |
| Celestial or planetary | Hide the inset. The full globe already supports Overview, Return and destination selection. |
| Regional | Show a rotatable miniature globe with the camera footprint, heading and known landmarks. A rim arrow turns the inset towards a tracked far-side target. |
| Settlement distance | Show a circular local map centred on the camera focus. Preserve heading and selection across the transition. Show the shoreline, relief and pins in the playground. |
| Possession, later | Centre a local heading cue on the host. Suppress strategic travel, remote commands and access to information outside the player's knowledge. |

The playground uses camera distance to exercise both inset forms before settlements exist. Keep the player's collapse preference. Show the same selected point when changing scale, or a bearing when it leaves the inset. Keep north optional at the poles. Turning the inset alone leaves the main view and its saved Return point intact.

Click or tap to mark, then choose **Focus** to travel. Drag the globe to inspect it. Wheel, pinch or labelled buttons change map scale. Hover or hold for a location readout. A hold never confirms travel. See [FD-02](../functional/navigation.md#minimap-input) for gesture ownership.

**Later layers.** Let players filter known territories, settlements, resources, units, miracles and warnings. Cluster crowded markers and offer a labelled list. Provide a shaman shortcut using the same Focus rules. Follow [shared observation rules](game-design-overview.md#what-the-player-can-know) even when a marker is hidden behind the planet. Test a raid disappearing from view, a vision miracle ending and a possession handoff without revealing new information.

Keep the settlement view centred on the player's focus as the map moves underneath it. A stationary regional image that jumps between anchors makes it harder to follow a route. The separate miniature globe remains available at regional distance.

During a [live miracle](terrain-manipulation.md#live-miracle-presentation), temporarily hide the inset only while the presentation owns the camera. Preserve its previous scale, pin and expanded or collapsed state. On return, show the heading and a refresh indication until the changed coastline is ready. Never offer travel through an outdated map.

## Strategic navigation after the PoC

### Markers, overlays and camera points

- **From orbit**, start with geography. Offer separate territory, worship and resource overlays. Use a boundary pattern, symbol and label alongside colour. Do not imply that conquered settlements automatically worship their ruler.
- **On the hidden hemisphere**, show a rim arrow only for a known event or tracked target. Selecting it turns the globe until the target is visible. A separate Focus action descends. For a target directly opposite, keep a stable turn direction instead of flipping between edges.
- **At distance**, group crowded icons. Selecting a cluster reveals a short list or zooms to separate it. Move from settlement markers to buildings and people without showing duplicate icons. Reserve “Zzz” for resting and a pause symbol for an available worker.
- **Follow the shaman** with a dedicated focus control. A single focus jumps to the current position. Explicit **Follow** tracks movement until the player pans, recalls a bookmark or exits. Show why focus is unavailable if the shaman is absent.
- **Save four camera points per planet** in the proposed first bookmark trial. Save location, heading, tilt and distance. A camera point stays at the crossing even if the carrier moves. Recheck clearance after terraforming. Clear incompatible points on regeneration and never restore a live brush or target.

A raid notification must never pull the camera away mid-stroke. Let the player inspect it when ready. A cancelled order preview disappears, while an already issued delivery continues. In The Narrow Crossing the clock runs while browsing the globe unless the player explicitly pauses.

### Interaction and possession

In Navigate, selecting a person opens their task and status. An explicit action starts an order or miracle. Show its origin, valid targets, cost and consequences. Recheck eligibility at commitment. In [The First Believer](first-believer.md), choosing Rain and tapping the crop is sufficient. There is no extra confirmation or forced camera change. In [The Narrow Crossing](first-settlement.md), preserve the warning before sending fighters into Varak.

For the first optional [possession test](game-design-overview.md#first-person-possession), offer the living shaman and one consenting adult follower carrying supplies. Use no entry cost or timer during this test. Campaign availability, consent rules for other followers and mana costs remain open.

| Action | Desktop proposal | Touch proposal |
| --- | --- | --- |
| Enter | Select the host and choose Possess | Tap the host and choose Possess |
| Move and look | WASD moves the host. Mouse drag looks around. | Left thumb moves. Drag on the right to look. |
| Use a host ability | Choose the ability, aim and use the action button | Choose the ability, aim and tap the action button |
| Leave | Leave body or Escape with no pending action | Leave body |

In first person, suppress strategic camera shortcuts. The shaman can call rain. The carrier can deliver the parcel. Neither gains reach by switching perspective. Leaving during an action cancels only uncommitted input. If the host is lost, return above the last known location. Switching back must never spend mana twice or duplicate cargo.

## What to observe

| Trial | Observable failure |
| --- | --- |
| PoC · find the beach from orbit with markers hidden | The player loses the coast at the pole or reaches for an unavailable minimap. |
| PoC · interrupt a brush with a pinch | A trench follows the remaining finger or a line connects two separate strokes. |
| PoC · inspect the far side and return | The view returns with a reversed heading, clips into a hill or loses a prior edit. |
| Settlement · inspect a raid while a carrier travels | Checking the event redirects the carrier or reveals unknown territory. |
| Possession · enter and leave during rain or delivery | The action repeats, cargo disappears or control remains with the wrong character. |

Record the first gesture that caused confusion, the recovery action and any unintended changes. Run the [terrain playtest](../functional/terrain-poc.md#repeatable-playtest) before committing to additional overlays or cinematic motion.

## Design references

The [Populous: The Beginning PC keycard](https://ts.popre.net/archive/Downloads/Docs/Populous_-_The_Beginning_-_Quick_Reference_Card_-_PC.pdf) documents a dedicated world view, shaman focus and four camera points. The [2001 Ars Technica review of Black & White](https://archive.arstechnica.com/reviews/01q3/bw/bw-2.html) describes grabbing the ground to move. Ascend combines direct manipulation with visible recovery controls so players can navigate without memorising shortcuts.
