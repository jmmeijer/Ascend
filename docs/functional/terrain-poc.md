# Terrain playground · Functional design

[Home](../../README.md) · v0.3 · First engineering milestone

**Question** — Is it enjoyable to navigate and reshape a small planet on a laptop and a phone?

Open a static web page, grab the globe, zoom to a strait, raise a crossing and cut it open again. No login, installation, server-side game state or inhabitants are needed.

## Proposed controls

[Camera and interaction design](../design/world-navigation.md) explains how gestures and return points work. These bindings apply to the terrain playground while the game surface has focus. Leave browser shortcuts, Tab navigation and focused controls intact.

| Action | Mouse and keyboard | Touch |
| --- | --- | --- |
| Move across globe | Drag in Navigate mode or middle-drag in any mode | One-finger drag in Navigate mode |
| Zoom | Wheel towards pointer | Pinch around midpoint |
| Change heading | Q / E | Two-finger twist |
| Tilt | Shift + left-drag | Two-finger vertical drag |
| Sculpt | Select tool and left-drag | Select tool and drag with one finger |
| Focus on land or water | Click in Navigate, then Focus | Tap in Navigate, then Focus |
| Show full globe | Home or Overview | Overview |
| Restore local view | Return button in orbit | Return button in orbit |
| Stop sculpting | Escape or Navigate | Navigate |
| Adjust view with buttons | Zoom ±, rotate left/right, tilt up/down | Same controls in the camera panel |
| Brush radius and strength | Use on-screen size and strength controls | Same controls above the toolbar |
| Toggle reference pin | Landmarks button | Landmarks button |

Start in Navigate. A brush press previews only. Begin applying edits after a drag of 6 CSS pixels (trial threshold). A tap in Navigate marks the release point. Before a local view exists, Return focuses the starting landmark. Shift + left-drag and middle-drag take priority over sculpting. Escape ends the stroke and preserves edits already made. Keep the active tool visible. A second touch ends the brush stroke before starting navigation. A gesture that starts on a control must never edit land underneath it. Provide a visible route back to Navigate.

Apply the [brush rules](../design/terrain-manipulation.md#the-brush) once per stroke, using the strongest influence at each point. Preserve the original press location as the start of the stroke once the drag threshold is reached. Free playground strokes require no mana or confirmation.

## Acceptance checks

| ID | Action | Expected result |
| --- | --- | --- |
| W01 | Load the same seed, generator version and resolution twice | Base elevations and starting coastline match |
| W02 | Generate a different seed, then restore the first | Geography changes and the original base terrain can be reproduced |
| W03 | Inspect the reference world at two zoom levels | Ocean, beaches, grassland, forest cover and mountains are distinguishable under atmospheric lighting |
| C01 | Drag across a cube edge, corner and pole | Heading stays continuous, with no sudden roll or jump |
| C02 | Zoom from orbit to a chosen beach and back | Beach remains near the gesture focus and the camera stays above terrain |
| C03 | Use Overview after moving to the far side | Entire globe fits in view and current edits remain |
| C04 | From a beach, open Overview, rotate to the opposite hemisphere and press Return | Restore the saved beach, heading, tilt and distance within safe clearance. Stay in Navigate. |
| C05 | Select a patch of open sea in orbit and press Focus. Interrupt with a drag. | Descend towards the selected water surface. The drag immediately takes control. No tool activates. |
| C06 | Raise a ridge directly beneath the camera | Camera stays above land and water without reversing heading. |
| C07 | Use only the on-screen camera controls | Zoom, turn, tilt, focus and recover the globe without multitouch or a keyboard. |
| C08 | Toggle the reference pin and focus it, then hide it again | Reach the strait. Hiding the pin leaves the camera and terrain unchanged. |
| C09 | Start at the globe without a saved view and choose Return | Focus the starting landmark. Extra zoom-out input never exits the planet. |
| T01 | Raise seabed between two islands | A continuous dry crossing appears as elevation passes sea level |
| T02 | Lower a strip through that crossing | Ocean becomes visible through the gap during the stroke |
| T03 | Flatten a slope | The stroke keeps the elevation sampled at its start |
| T04 | Smooth a ridge | Local height differences decrease and distant terrain stays unchanged |
| T05 | Repeat all tools across a face edge and a three-face corner | No cracks, doubled brush strength or unedited stripes appear |
| T06 | Start a pinch during a stroke and release one finger | Editing stops and stays stopped until a fresh stroke |
| T07 | Tap with a brush, drag off a UI control, then try Shift + left-drag with a brush armed | None of these gestures changes elevation. |
| T08 | Interrupt a stroke with Overview, focus loss or pointer cancellation | Retain completed samples. No new edits occur before a fresh stroke. |
| T09 | Drag a brush beyond the visible rim and back | Never edit the hidden side or connect across empty space. A fresh stroke is required. |
| T10 | Trace the same straight path slowly and quickly from identical terrain | Same ridge within one percent of full brush strength in elevation, with no gaps. |
| T11 | Stop mid-drag, retrace the same path, then repeat as a separate Raise stroke | No additional height during the pause or retrace. A fresh stroke raises the ridge further. |
| T12 | Set each radius and strength at a fixed location, then zoom | The outline follows the 1:2:4 radius ratio. Stronger passes move more ground on an unclamped patch. Zoom preserves physical radius. |
| T13 | Flatten from a submerged point towards a beach | Preview indicates the sampled depth. Dry land moves towards that depth and water appears as it crosses sea level. |
| D01 | Change resolution using the same seed | A regeneration warning precedes loss of edits and the selected resolution is reported |
| D02 | Force WebGL 2, then use WebGPU where available | Both paths allow the same edits. If neither works, show an actionable compatibility message |
| D03 | Toggle performance display | Show backend, seed, resolution, frame time, FPS, visible chunks, triangles and draw calls |

This milestone models the ocean as a fixed sea level. Enclosed depressions may show water even if cut off from the sea. Reservoirs, rivers, rainfall and flood propagation need a later water model.

## Repeatable playtest

Choose and record a reference seed with two islands separated by a shallow strait. Keep a second fixture spanning a cube corner. Start each run from fresh terrain.

1. Orbit for 20 seconds, then zoom to the strait for 10 seconds.
2. Spend 20 seconds raising a crossing and cutting a channel through it.
3. Return to orbit over 10 seconds. Repeat on a touch device.
4. In a separate untimed run, hide the pin, rotate away from the beach, find it visually and focus it. Repeat using Overview and Return. Record time to reacquire the beach and unintended edits.
5. Ask a new player to reconnect the islands without coaching. Record where they lost orientation, chose the wrong tool or edited accidentally.

Record device, browser, viewport, render scale, backend, seed, resolution, median FPS, 95th-percentile frame time and input-to-visible-edit delay. Separate generation time from interaction measurements.

| Proposed target | Integrated-graphics laptop | Phone |
| --- | ---: | ---: |
| Starting cells per face | 256 × 256 | 128 × 128 |
| Median FPS | ≥ 60 | ≥ 30 |
| 95th-percentile edit delay | ≤ 50 ms | ≤ 100 ms |

These figures are goals awaiting measurements. Report missed targets and any visible stalls. If navigation or sculpting is confusing, iterate before starting settlement work.

[Technical design](../technical/world-model.md) · [Roadmap](../roadmap.md)
