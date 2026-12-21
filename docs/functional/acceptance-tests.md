# ATP-01 · Terrain playground acceptance plan

[FD-00](terrain-poc.md) · [Measurement protocol](non-functional.md#measurement-protocol) · v0.6

**Status — Not run.** Each row inherits the highest priority of its linked requirements. Run optional feature checks when implemented. Record any deferral separately.

## Fixtures

- Publish a frozen generation record for two islands separated by a shallow strait, with a starting beach, a landmark pin and a second distant landmark. Verify the layout at both resolutions before using it. The technical example seed remains unverified.
- Keep a second fixture spanning a three-face corner and adjacent edge. Include flat patches, a ridge, a submerged slope and known sample elevations. Version all authored overrides. Reset before each independent trial.
- Compare base elevation arrays and wet/dry masks at matching resolutions. Log camera pose, selected hit and elevation deltas for replay. For unobstructed Return, trial tolerances are 1° for heading and tilt, 1% for distance and 1% of viewport width for projected focus error. Record safe-clearance adjustments separately.
- Exercise navigation and sculpting with mouse and touch. Repeat core edits on each supported backend. Use controlled failures for recovery tests and record the fault introduced.

## Water fixtures

Use [TD-06](../technical/hydrology.md#reference-solver) with the recorded parameters. For small tests block exterior edges. Use unit areas and edge lengths unless specified. Test both supported planetary resolutions for the crossing, dam and seam cases. Record volume totals at every tick and compare wet masks with rendering.

- **Terrace.** Three cells in a row start with floors 0 and depths 10. Raise the middle floor to 6. Repeat with middle area 2. At 1,000 ticks compare surface levels within 0.001 units.
- **Basin.** Start a shore at surface 0 beside an empty hollow with floor −5, separated by a continuous band of cells at +2. Lower a strip to −2. Use enough ocean volume to keep the surface above −2. Repeat on a rotated face seam near a three-face corner.
- **Dam.** Use three unit cells in a row. Separate a wet reservoir with floor −4 and surface +1 from a dry downstream bed at −3 by a crest at +2. Hold 200 ticks, then breach to −1. Reset and raise the upstream surface to +3 to test overtopping.
- **Audit.** In a closed run allow absolute drift of at most 1e−8 × max(1, initial volume) cubic units when volumes are expressed numerically in world units cubed. Count all water below the visual cutoff. These trial tolerances require validation.

## Checks

| ID | Action | Expected result | Requirements |
| --- | --- | --- | --- |
| A01 | Open a fresh session | Loading leads to one reference planet in Navigate at orbit. | [FR-APP-001](terrain-poc.md) |
| A02 | Request generation twice and try to edit while waiting | One request runs. Loading stays visible and world input resumes only when usable. | [FR-APP-002](terrain-poc.md), [FR-WLD-010](world-generation.md), [FR-ERR-006](recovery.md) |
| A03 | Lose graphics during a stroke and during initial generation | Input stops. Restore into Navigate or restart initialisation if no world exists. Failed recovery offers safe choices. | [FR-APP-003](terrain-poc.md), [FR-ERR-005](recovery.md) |
| A04 | Compare unavailable graphics with failed replacement | Retry targets the failed operation. Only an intact previous world offers Return. | [FR-APP-004](terrain-poc.md) |
| C01 | Drag across a cube edge, corner and pole | Heading stays continuous, with no sudden roll or jump | [FR-CAM-001](navigation.md) |
| C02 | Zoom from orbit to a chosen beach and back | Beach remains near the gesture focus and the camera stays above terrain | [FR-CAM-002](navigation.md) |
| C03 | Use Overview after moving to the far side | Entire globe fits in view and current edits remain | [FR-CAM-003](navigation.md) |
| C04 | From a beach, open Overview, rotate to the opposite hemisphere and press Return | Restore the saved beach, heading, tilt and distance within safe clearance. Stay in Navigate. | [FR-CAM-003](navigation.md) |
| C05 | Select a patch of open sea in orbit and press Focus. Interrupt with a drag. | Descend towards the selected water surface. The drag immediately takes control. No tool activates. | [FR-CAM-004](navigation.md) |
| C06 | Raise a ridge directly beneath the camera | Camera stays above land and water without reversing heading. | [FR-CAM-002](navigation.md) |
| C07 | Use only the on-screen camera controls | Zoom, turn, tilt, focus and recover the globe without multitouch or a keyboard. | [FR-CAM-005](navigation.md), [NFR-003](non-functional.md) |
| C08 | Toggle the reference pin and focus it, then hide it again | Reach the strait. Hiding the pin leaves the camera and terrain unchanged. | [FR-CAM-004](navigation.md) |
| C09 | Start at the globe without a saved view and choose Return | Focus the starting landmark. Extra zoom-out input never exits the planet. | [FR-CAM-003](navigation.md) |
| C10 | Press on sky and drag over land. Zoom over sky, then pinch over a beach | Sky drag does nothing. Zoom uses fallback focus or pinch midpoint without a jump. | [FR-CAM-001](navigation.md), [FR-CAM-002](navigation.md), [FR-CAM-004](navigation.md) |
| C11 | Zoom manually to orbit and Return after terrain obstructs the old view | Restore the saved view with only the clearance adjustment required. | [FR-CAM-003](navigation.md) |
| C12 | Exercise each binding, including isolated twist, pinch and two-finger vertical drag | Each invokes its listed action without unrelated changes. | [FR-CAM-005](navigation.md) |
| C13 | Move 5 then 6 CSS pixels in separate trials. Mix UI and terrain touches in both orders. Rotate mid-stroke | Only the 6-pixel drag starts a stroke. Mixed touches and rotation stop input until release. | [FR-CAM-006](navigation.md), [FR-CAM-007](navigation.md) |
| C14 | Tab through controls, type shortcuts in seed input and use browser shortcuts | Focus is visible and can leave the game. No unintended commands fire. | [FR-CAM-007](navigation.md), [NFR-003](non-functional.md) |
| C15 | Enable reduced motion, then test its override | Focus and Return can cut directly to identical destinations. | [FR-CAM-008](navigation.md), [NFR-006](non-functional.md) |
| D01 | Change resolution using the same seed | A regeneration warning precedes loss of edits and the selected resolution is reported | [FR-WLD-009](world-generation.md), [FR-WLD-011](world-generation.md) |
| D02 | Force WebGL 2, then use WebGPU where available | Both paths allow the same edits. If neither works, show an actionable compatibility message | [FR-ERR-001](recovery.md), [FR-ERR-002](recovery.md), [NFR-005](non-functional.md) |
| D03 | Toggle performance display | Show backend, seed, resolution, frame time, FPS, visible chunks, triangles and draw calls | [FR-UI-003](interface.md) |
| E01 | Deny WebGPU access, adapter and device separately | Each falls back to usable WebGL 2 when supported. | [FR-ERR-001](recovery.md), [NFR-005](non-functional.md) |
| E02 | Disable both renderers and retry after enabling one | Guidance appears without editing. Retry reaches a usable world. | [FR-ERR-002](recovery.md) |
| E03 | Fail first generation and later fail replacement after edits | First load offers reference retry. Replacement allows recovery of prior view, edits, settings and history. | [FR-WLD-012](world-generation.md), [FR-ERR-003](recovery.md) |
| E04 | Simulate allocation failure at both resolutions | Offer confirmed downgrade where possible and previous world or warned restart otherwise. | [FR-ERR-004](recovery.md) |
| E05 | Simulate successful and failed device restoration | Report retained or lost work accurately. Never silently reset a modified world. | [FR-ERR-005](recovery.md) |
| E06 | Complete an abandoned request after a newer success | Active world stays unchanged. No pending gesture resumes. | [FR-ERR-006](recovery.md) |
| E07 | Stall progress for 15 seconds, cancel and retry | Responsive UI offers both actions and retry starts a fresh request. | [FR-ERR-007](recovery.md) |
| H01 | Undo and redo an interrupted stroke, preview and no-op | Only the effective stroke creates an entry. Heights, water volumes and tick round-trip before simulation resumes. | [FR-TER-009](terrain-tools.md) |
| H02 | Exceed history capacity, undo, branch and regenerate | Limit is visible and enforced. Branch clears redo and replacement clears history. | [FR-TER-009](terrain-tools.md) |
| P01 | Run the laptop protocol | Publish three runs, raw evidence, worst result and target comparison. | [NFR-001](non-functional.md) |
| P02 | Repeat on the phone with touch | Publish equivalent evidence including any missed or unverified targets. | [NFR-001](non-functional.md) |
| P03 | Run the stress suite on both devices | Record stalls and memory trends. No crash, lost world, accidental edit or persistent input lock. | [NFR-002](non-functional.md) |
| P04 | Change quality on edited terrain | Resolution, geography and edits remain unchanged. | [NFR-007](non-functional.md) |
| T01 | Raise seabed between two islands | Water drains away and the raised strip becomes continuously dry | [FR-TER-001](terrain-tools.md), [FR-TER-007](terrain-tools.md) |
| T02 | Lower a strip through that crossing | Water enters through the cut and reconnects both sides | [FR-TER-002](terrain-tools.md), [FR-TER-007](terrain-tools.md) |
| T03 | Flatten a slope | The stroke keeps the elevation sampled at its start | [FR-TER-003](terrain-tools.md) |
| T04 | Smooth a ridge | Local height differences decrease and distant terrain stays unchanged | [FR-TER-004](terrain-tools.md) |
| T05 | Repeat all tools across a face edge and a three-face corner | No cracks, doubled brush strength or unedited stripes appear | [FR-TER-005](terrain-tools.md), [FR-TER-008](terrain-tools.md) |
| T06 | Start a pinch during a stroke and release one finger | Editing stops and stays stopped until a fresh stroke | [FR-CAM-006](navigation.md) |
| T07 | Tap with a brush, drag off a UI control, then try Shift + left-drag with a brush armed | None of these gestures changes elevation. | [FR-CAM-006](navigation.md) |
| T08 | Interrupt a stroke with Overview, focus loss or pointer cancellation | Retain completed samples. No new edits occur before a fresh stroke. | [FR-CAM-006](navigation.md) |
| T09 | Drag a brush beyond the visible rim and back | Never edit the hidden side or connect across empty space. A fresh stroke is required. | [FR-CAM-006](navigation.md) |
| T10 | Trace the same straight path slowly and quickly from identical terrain | Same ridge within one percent of full brush strength in elevation, with no gaps. | [FR-TER-005](terrain-tools.md) |
| T11 | Stop mid-drag, retrace the same path, then repeat as a separate Raise stroke | No additional height during the pause or retrace. A fresh stroke raises the ridge further. | [FR-TER-005](terrain-tools.md) |
| T12 | Set each radius and strength at a fixed location, then zoom | The outline follows the 1:2:4 radius ratio. Stronger passes move more ground on an unclamped patch. Zoom preserves physical radius. | [FR-TER-006](terrain-tools.md) |
| T13 | Flatten from a submerged point towards a beach | Preview indicates the sampled depth. Dry land moves towards that elevation and floods where water reaches it. | [FR-TER-003](terrain-tools.md), [FR-TER-007](terrain-tools.md) |
| T14 | Raise and lower near both limits and on a flat patch | Limits hold and are indicated. Normal strength changes the centre by 5 units and the three-quarter radius by 2.5. | [FR-TER-001](terrain-tools.md), [FR-TER-002](terrain-tools.md) |
| T15 | Flatten from −2 across +10 with each strength | Full-influence results are 7, 4 and −2 respectively. | [FR-TER-003](terrain-tools.md) |
| T16 | Smooth a point at 10 with neighbour mean 0 in reversed traversal orders | Normal strength yields 6 in both runs, including at a seam. | [FR-TER-004](terrain-tools.md) |
| T17 | Sweep edge then centre over a point and change settings mid-drag | Only the strongest effect applies using initial settings. Outside elevations stay unchanged. | [FR-TER-005](terrain-tools.md), [FR-TER-006](terrain-tools.md) |
| T18 | Lower an empty enclosed basin below initial sea level, then cut a channel | It stays dry until connected. Water enters first at the breach. | [FR-TER-007](terrain-tools.md) |
| T19 | Use Small across the coarsest corner and between samples | Each stroke reaches terrain and the minimum usable radius is shown. | [FR-TER-008](terrain-tools.md) |
| U01 | Inspect orbit, focus locally and select each tool | World, relevant view command, selected label and shape, and Navigate remain identifiable. | [FR-UI-001](interface.md) |
| U02 | Aim on land, seabed and sky using mouse and touch | Rings, centre, values and target remain readable. Invalid hits explain the restriction. | [FR-UI-002](interface.md) |
| U03 | Toggle diagnostics with a missing counter | Units are present and unavailable data is labelled. | [FR-UI-003](interface.md) |
| U04 | Test both minimum viewports, rotate and enlarge text to 200% | Controls remain reachable with 44 CSS pixel minimum dimensions. Focus location, edits and textual cues survive. | [FR-UI-004](interface.md), [NFR-003](non-functional.md), [NFR-004](non-functional.md) |
| U05 | Open discard and recovery dialogs. Try to edit behind them and dismiss | World stays locked. Keyboard focus returns to a usable control. | [FR-UI-005](interface.md), [NFR-004](non-functional.md) |
| U06 | Cross both poles while watching the compass | Heading stays continuous and undefined north is hidden. | [FR-UI-006](interface.md) |
| U07 | In point mode tap, cancel, then tap and apply | Only Apply commits a single footprint. | [FR-UI-007](interface.md) |
| W01 | Load the same complete generation record twice | Base elevations, initial water volumes and starting coastline match | [FR-WLD-001](world-generation.md), [FR-WLD-013](world-generation.md) |
| W02 | Generate a different seed, then restore the first | Geography changes and the original base terrain can be reproduced | [FR-WLD-002](world-generation.md), [FR-WLD-007](world-generation.md) |
| W03 | Inspect the reference world at two zoom levels | Ocean, beaches, grassland, forest cover and mountains are distinguishable under atmospheric lighting | [FR-WLD-014](world-generation.md) |
| W04 | Type and paste 0, 4294967295 and padded 007. Randomise twice | Valid entries normalise. Randomise changes the draft away from the active seed without replacing terrain. | [FR-WLD-002](world-generation.md), [FR-WLD-003](world-generation.md), [FR-WLD-004](world-generation.md) |
| W05 | Try blank, −1, +1, 1.5, 1e3, 4294967296 and unsupported resolution 64 | Inline errors block generation. Active values stay visible and unchanged. | [FR-WLD-004](world-generation.md), [FR-WLD-005](world-generation.md), [FR-WLD-009](world-generation.md) |
| W06 | Copy with clipboard allowed and denied. Replay the record in a fresh session | Manual copy works. All generation fields survive and reproduce base terrain without edits. | [FR-WLD-006](world-generation.md), [FR-WLD-013](world-generation.md) |
| W07 | Edit a random world, Regenerate, then Restore reference | First recover the random base, then the marked strait. Both reset tools, view and history. | [FR-WLD-007](world-generation.md), [FR-WLD-008](world-generation.md) |
| W08 | Cancel each replacement after editing and moving | View, terrain, active settings and any history survive. | [FR-WLD-011](world-generation.md) |
| W09 | Raise and reopen the reference crossing at both resolutions | Both layouts start separated and permit a dry connection and a wet channel. | [FR-WLD-014](world-generation.md) |
| W10 | Save edits, reload, try a broken or incompatible save and simulate storage failure | Valid save restores terrain, volumes and tick after confirmation. Failure preserves the current session and last valid save. | [FR-WLD-015](world-generation.md) |
| Y01 | Run both terrace cases and reverse edge order | Middle cell loses water. Final common levels are 12 and 13 respectively in either order. | [FR-TER-010](terrain-tools.md) |
| Y02 | Open the basin and then reseal it during inflow | Flooding advances from the cut. Trapped water remains after sealing. | [FR-TER-010](terrain-tools.md) |
| Y03 | Run 10,000 ticks with repeated terrain edits and a dry start control | Audit tolerance holds throughout. No negative or invalid volumes. Dry control stays dry. | [FR-TER-010](terrain-tools.md) |
| Y04 | Run dam hold, breach and overtopping trials | No leak during hold. Downstream volume increases after opening or overtopping. | [FR-TER-011](terrain-tools.md) |
| Y05 | Repeat basin across a face seam and isolate two cells touching only at a corner | Flow crosses shared edges without cracks or double transfers. No diagonal shortcut. | [FR-TER-011](terrain-tools.md) |
| Y06 | Leave a level lake above uneven ground for 1,000 ticks | Surface changes by less than 0.001 units in initially wet cells. No spurious flooding. | [FR-TER-012](terrain-tools.md) |
| Y07 | Lose graphics during flooding, restore and inject a stale update after replacement | Retained water and terrain match the paused tick. Old messages cannot change the new world. | [FR-TER-012](terrain-tools.md) |
| MAP01 | At both resolutions, carry a marked coast through regional, local and orbital views. Cross all 12 edges, eight corners and both poles. | One pin stays at the same location. No jump in heading. The footprint follows the main camera, clips at the horizon and leaves no line across the hidden side. The inset hides in orbit. | [FR-MAP-001](navigation.md), [FR-UI-008](interface.md) |
| MAP02 | Mark land and sea, turn the inset to a tracked opposite point, use Focus, interrupt, then test Overview and Return. | Marking leaves the main camera still. No click through the back or outside the disc. Focus resolves the displayed location. Return restores the saved local view with safe clearance. | [FR-MAP-001](navigation.md), [FR-MAP-002](navigation.md) |
| MAP03 | Arm Raise. Tap, drag out, hold and pinch the inset. Mix inset and world touches in both orders. Cancel mid-stroke and release. | No unintended edit, travel or duplicated selection. Only completed samples remain. New edits require a fresh press. | [FR-MAP-002](navigation.md), [FR-CAM-006](navigation.md) |
| MAP04 | Edit a seam, reject an edit, breach a dam, replace the world unsuccessfully then successfully and deliver a delayed old tile. | Both views agree with committed terrain and wet cells after refresh. Rejected changes never appear. Failure preserves the prior map. No old tiles or markers survive success. | [FR-MAP-003](navigation.md) |
| MAP05 | At both minimum viewports and 200% text, expand, rotate, scale, select a pin and collapse with one pointer and then keyboard. | Controls remain reachable with 44 CSS pixel minimum targets, focus returns to the opener and the compass remains usable. | [FR-UI-008](interface.md), [NFR-004](non-functional.md), [NFR-008](non-functional.md) |
| MAP06 | Repeat the [map trials](non-functional.md#minimap-measurement) on both graphics paths. | Report per-mode costs, latency and any missed targets. Identical destinations and world state on both renderers. No pending map work delays simulation ticks. | [NFR-008](non-functional.md), [NFR-005](non-functional.md) |

## Crossing exercise

Start each run from the reference globe. Follow [NFR-01](non-functional.md#measurement-protocol) for warm-up, repeats and evidence.

| Elapsed time | Task |
| --- | --- |
| 0–20 s | Orbit the world. |
| 20–30 s | Zoom to the marked strait. |
| 30–50 s | Raise a dry crossing and lower a channel through it. |
| 50–60 s | Return to orbit. |

Compare landmark recovery with the inset open and collapsed. Separately, collapse the inset, hide the pin, rotate away and find the starting beach visually. Repeat using Overview and Return. Record time to reacquire the beach, wrong destinations and unintended edits.

Give a new player the goal of connecting the islands and reopening the channel without coaching or a time limit. Observe how they find the strait, choose tools and recognise a complete crossing. Afterwards ask what felt satisfying and what they would change. Record confusion, accidental edits and any assistance. Revise and retest if they cannot finish independently.

## Definition of done

- [ ] Both reference resolutions and the corner fixture are published with reproducible inputs.
- [ ] All Must checks pass, including MAP01–MAP06, Y01–Y07, four tools across seams, gesture interruption, fallback and recovery. No unintended edits remain in the acceptance runs.
- [ ] The uncoached crossing and orientation exercises are complete. Record and address usability blockers.
- [ ] Laptop and phone evidence is attached. Identify missed targets or missing measurements and document a decision before settlement work. A proxy cannot verify visible latency.
- [ ] Record Should deferrals, remaining limitations and the sign-off decision in the [roadmap](../roadmap.md).

For each result record build, date, tester, device, backend, fixture, input method, check ID, status (Pass, Fail, Blocked or Not run), actual behaviour, evidence link and any issue or retest reference.
