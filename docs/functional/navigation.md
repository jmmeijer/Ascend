# FD-02 · Navigation and input

[FD-00](terrain-poc.md) · [ATP-01](acceptance-tests.md#checks) · v0.5

See [GDD-02](../design/world-navigation.md). All controls below apply in Ready. Begin in Navigate.

## Bindings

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
| Select tool | N Navigate, R Raise, L Lower, F Flatten, S Smooth | Tap labelled tool |
| Step radius | [ or ] | Size buttons |
| Mark minimap destination | Click, then Focus | Tap, then Focus |
| Inspect inset | Drag globe, wheel to scale, hover for details | Drag globe, pinch to scale, hold for details |
| Accessible map controls | Tab to Map, rotate, scale, landmarks and Focus | Tap corresponding buttons |
| Optional history | Undo and Redo buttons | Same buttons |

| ID | Priority | Required behaviour | Checks |
| --- | --- | --- | --- |
| FR-CAM-001 | Must | Grab the visible surface, carry heading across poles and seams and ignore presses starting on sky. | C01, C10 |
| FR-CAM-002 | Must | Zoom around the pointer or pinch midpoint. Keep the camera above land and water even during a live raise. | C02, C06, C10 |
| FR-CAM-003 | Must | Overview frames the entire globe. Entering orbit remembers the last local view and returns to Navigate. Return restores that view or focuses the starting landmark. | C03, C04, C09, C11 |
| FR-CAM-004 | Must | Mark a visible point or reference pin and offer Focus. Manual navigation immediately cancels an active flight. | C05, C08, C10 |
| FR-CAM-005 | Must | Provide the bindings above including on-screen alternatives for zoom, heading and tilt. | C07, C12 |
| FR-CAM-006 | Must | Apply the gesture ownership rules below through release or cancellation. | T06, T07, T08, T09, C13 |
| FR-CAM-007 | Must | Respect browser shortcuts, focus and UI ownership. Never trap Tab or intercept typing in fields. | C13, C14 |
| FR-CAM-008 | Should | With reduced motion enabled, cut to the same destination without a camera flight. | C15 |
| FR-MAP-001 | Must | Keep the globe and local map aligned with the same world direction, heading and visible footprint. Preserve selection across distance changes. | MAP01, MAP02 |
| FR-MAP-002 | Must | Isolate inset input. Confirm travel with Focus, preserve Return and allow interruption. | MAP02, MAP03 |
| FR-MAP-003 | Must | Show committed terrain and water changes, invalidate replaced data and preserve the prior map after a failed replacement. | MAP04 |

## Minimap input

In Ready, map input belongs to the inset through release. Use the same 6 CSS pixel drag threshold as the surface. Capture the initial target. A drag, hold, pinch or cancelled press cannot also select. Keep wheel input local while over the map. A pinch requires both contacts to begin inside it. Mixed contacts follow the cancellation rules below. A stroke interrupted by map interaction retains committed samples and requires a fresh press.

Ignore taps outside the disc. A globe tap selects only the visible side. A known far-side cue rotates the inset first. Marking cancels any brush preview and selects Navigate. Explicit Focus uses the selected direction and current surface clearance, respects reduced motion and can be interrupted. Keep the saved Return point until the next departure to orbit. Overview clears pending targets. Changing scale never changes the active world or spends mana.

## Miracle presentation

These campaign requirements apply after the terrain PoC. The [terrain playground](terrain-poc.md) keeps its live map during edits. First rain and routine casts stay under player control.

| ID | Player-facing rule | Campaign check |
| --- | --- | --- |
| FR-CINE-001 | Full follows the [event scale](../design/terrain-manipulation.md#live-miracle-presentation). Short briefly highlights the site in the current view. Off keeps the ordinary interface. Reduced motion suppresses automatic travel and shake. | CINE01 |
| FR-CINE-002 | While the camera is directed, expose a labelled Skip button for touch and mouse and accept Escape. Keep pause and urgent alerts available. Skip returns control immediately even if flooding continues. | CINE02 |
| FR-CINE-003 | Restore the previous view, selection and map state where valid. Preserve Return. Show updating areas and block stale map targets. | CINE03 |

**CINE01 · Same cast, same outcome.** Repeat a committed flood from the same save with identical simulation inputs under Full, Short, Off and reduced motion. Compare mana, terrain, water and affected inhabitants at equal ticks. A rejected cast leaves control and mana unchanged.

**CINE02 · Interrupt safely.** Skip during approach, impact and aftermath. Check that the release cannot place a pin, cast again or issue an order. Pause, background and resume during a shot. The clock follows normal pause rules. A second event cannot take over the camera. During possession or immediate combat danger, use an in-place cue and retain control.

**CINE03 · Return before the water settles.** Raise an island across a face seam with a pinned shore. Test natural completion and Skip with the inset open and collapsed. Verify safe camera height, valid pins, accurate Focus and a shoreline that continues to change. Repeat with a lost host and a world replacement. No obsolete selection or map may reappear.

## Gesture ownership

1. A press on an interface control belongs to that control until release. A press on sky cannot acquire land mid-drag. Keyboard commands only apply to the focused game surface without browser modifiers.
2. On the main world surface, below 6 CSS pixels of straight-line displacement from the press, release marks a location in Navigate or dismisses a preview in Sculpt. At 6 or more, begin dragging from the original point. Once crossed, returning to the start cannot turn a drag into a tap.
3. Middle-drag and Shift + left-drag override the brush. Starting camera input during a stroke keeps completed work and ends the stroke. With two surface contacts, use separation for zoom, angle for heading and shared vertical travel for tilt. Isolated gestures must not activate unrelated axes.
4. A second touch cancels any pending single-touch edit even if the new touch lands on UI. A mixed UI and surface gesture never starts a world action. After multitouch, wait for **all** contacts to lift before accepting another single-pointer action.
5. On Escape, Overview, focus loss, pointer cancellation, crossing the rim or screen rotation, clear pending targeting and stop drawing. Require a fresh press. Escape and Overview select Navigate. Keep brush settings. No camera movement should continue after focus loss.

## Camera limits

Zoom over sky uses the last visible focus or the centre of the disc. Additional zoom-out at maximum distance leaves the full planet in frame. Focus moves from orbit to regional range, then closer. On manual return to orbit by zoom, keep the same return behaviour as Overview. If terrain blocks the old viewpoint, restore the saved direction with the minimum extra clearance needed.
