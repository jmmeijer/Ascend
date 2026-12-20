# FD-04 · Interface and feedback

[FD-00](terrain-poc.md) · [ATP-01](acceptance-tests.md#checks) · v0.4

See [Navigation](../design/world-navigation.md) and [terrain tools](../design/terrain-manipulation.md). Use the visual language of the [illustrations](../concept/game-concept.md#from-orbit-to-eldara) without adding campaign controls.

| ID | Priority | Required behaviour | Checks |
| --- | --- | --- | --- |
| FR-UI-001 | Must | Show the world name, Overview or Return and a persistent route to Navigate. Show active tool by label and selected shape. | U01 |
| FR-UI-002 | Must | Display the brush boundary, full-strength ring, centre mark, radius, strength, elevation and applicable target while aiming. Mark submerged areas and explain blocked targets. | U02 |
| FR-UI-003 | Must | Provide a toggleable performance monitor with backend, seed, resolution, frame time, FPS, visible chunks, triangles and draw calls. Identify units and unavailable readings. | U03, D03 |
| FR-UI-004 | Must | Keep controls readable and reachable at both minimum viewports. Preserve edits and focus location across layout changes. | U04 |
| FR-UI-005 | Must | Show generation, errors, discard warnings and recovery controls above the world. Block world actions behind a modal and restore focus on dismissal. | U05 |
| FR-UI-006 | Must | Keep a compass or heading cue visible during normal movement. At a pole hide an undefined north direction rather than flipping the view. | U06 |
| FR-UI-007 | Should | Offer an explicit point-edit mode. Tap to preview a single footprint, then Apply or Cancel. Normal brush taps remain preview-only. | U07 |

## Default layout

| Region | Content and initial state |
| --- | --- |
| Top left | World, Overview or Return, Landmarks |
| Top right | World configuration and diagnostics, collapsed |
| Bottom centre | Navigate, Raise, Lower, Flatten, Smooth. Show size and strength above the active brush. |
| Right edge | Camera panel with single-pointer alternatives |
| Bottom right | Compass |
| Upper centre | Brief feedback and a persistent explanation for blocked actions |
| Centre | Loading, confirmation or recovery when needed |

On narrow displays collapse secondary panels into a labelled menu. Keep the active tool and exit visible. Respect screen cutouts. Offset touch readouts away from the contact. Preserve an unobscured aiming area by allowing panels to close. Hide or disable unavailable actions with an explanation. Never imply local edits have been saved unless saving succeeded.
