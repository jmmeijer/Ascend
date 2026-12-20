# FD-01 · World generation and configuration

[FD-00](terrain-poc.md) · [ATP-01](acceptance-tests.md#checks) · v0.5

See [GDD-01](../design/world-generation.md). Use the [world definition](../technical/world-model.md#proposed-world-definition) as a starting example. Its sample seed is unverified.

## Generation inputs

Trial input limits are unsigned decimal seeds from 0 through 4294967295 and 128 × 128 or 256 × 256 cells per face. Trim surrounding spaces, accept leading zeros and display the canonical decimal value. Reject signs, fractions, exponent notation, empty input and values outside the range. Never silently wrap or truncate.

| ID | Priority | Required behaviour | Checks |
| --- | --- | --- | --- |
| FR-WLD-001 | Must | Generate one spherical world from the accepted configuration. Identical inputs reproduce base elevations and coastline at the same resolution. | W01 |
| FR-WLD-002 | Must | Randomise fills the draft with a valid seed different from the active one. Keep the current world until Generate succeeds. | W02, W04 |
| FR-WLD-003 | Must | Accept typed or pasted seeds. Apply the same validation before Generate. | W04 |
| FR-WLD-004 | Must | Explain invalid entries inline and prevent replacement while invalid. | W04, W05 |
| FR-WLD-005 | Must | Display active seed and resolution separately from unapplied changes. | W05 |
| FR-WLD-006 | Must | Copy the complete generation record. If clipboard access fails, show selectable text with manual copy instructions. | W06 |
| FR-WLD-007 | Must | Regenerate restores the active configuration’s unedited base surface. | W02, W07 |
| FR-WLD-008 | Must | Restore reference loads the published reference layout for the selected resolution, including its strait marker. | W07 |
| FR-WLD-009 | Must | Offer only supported resolutions. Reject unsupported values and show the actual resolution after generation. | D01, W05 |
| FR-WLD-010 | Must | Show loading status from request acceptance to completion or failure. | A02 |
| FR-WLD-011 | Must | Confirm every replacement that would discard edits. Cancel keeps terrain, view, configuration and history. | D01, W08 |
| FR-WLD-012 | Must | Recover from failed replacement under FD-05. | E03 |
| FR-WLD-013 | Must | Reopen a fresh session with matching recorded inputs and reproduce the starting world. | W01, W06 |
| FR-WLD-014 | Must | Keep the reference crossing usable at both supported resolutions. Allow other generated worlds to have different geography. | W03, W09 |
| FR-WLD-015 | Should | Save the current world and edits locally on request. Load only a compatible save after validating it and confirming replacement. | W10 |

## Replacement rules

The generation record identifies the world, schema and generator versions, seed, resolution, radius, initial sea level, gravity, [water settings and solver version](../technical/world-model.md#proposed-world-definition), palette, profile revision and any authored overrides or their immutable revision. Include an explicit empty override list where applicable. A seed alone cannot reproduce changed generation rules. Copying the record excludes player edits and subsequent water movement. A local save must preserve both.

Use a draft until generation succeeds. A successful replacement clears history, selections, previews and return points, resets tools to defaults and opens orbit. A random world without a reference strait uses its starting focus point for Return and explains why the reference pin is unavailable. Resolution changes may move the coastline. Only the reference layout guarantees the crossing at both resolutions.

Treat a world as modified after the first actual elevation change. A conservative warning after undo is acceptable. Local saves are optional. If unavailable, explain that the session ends on reload. Never imply copying a seed preserves a sculpted world.
