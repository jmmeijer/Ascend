# FD-05 · Error handling and recovery

[FD-00](terrain-poc.md) · [ATP-01](acceptance-tests.md#checks) · v0.4

See [FD-00 lifecycle](terrain-poc.md#application-lifecycle) and [technical design](../technical/world-model.md). Messages state what failed, whether work survives and what the player can do next.

| ID | Priority | Required behaviour | Checks |
| --- | --- | --- | --- |
| FR-ERR-001 | Must | Start with WebGPU when available. Try WebGL 2 if access, adapter or device initialisation fails. Provide a forced WebGL 2 test setting. | D02, E01 |
| FR-ERR-002 | Must | If both fail, display compatibility guidance and Retry. Leave editing disabled. | D02, E02 |
| FR-ERR-003 | Must | On failed generation retain the active configuration, edits, view and history if intact. Offer Retry or Return to previous world. On first load offer Retry and reference settings. | E03 |
| FR-ERR-004 | Must | On resource exhaustion offer a lower supported resolution when available. Require confirmation before replacing modified terrain. | E04 |
| FR-ERR-005 | Must | On graphics loss suspend interaction, attempt restoration from retained world data and report whether edits survived. If restoration fails, offer Retry and explicit restart. | E05, A03 |
| FR-ERR-006 | Must | Reject stale generation completions. A late result must never replace a newer world or resume an interrupted gesture. | E06, A02 |
| FR-ERR-007 | Should | If generation stops reporting progress for 15 seconds while the interface remains responsive, offer Cancel and Retry. Use a fresh request after cancellation. | E07 |

## Messages and limits

- **Unsupported graphics.** “Couldn’t start WebGPU or WebGL 2. Check hardware acceleration or try another supported browser.” Keep Retry available.
- **Invalid configuration.** Keep the draft and highlight the incorrect field. Do not start generation. See [FD-01](world-generation.md).
- **Failed replacement.** If the old world survives, say “Generation failed. Your previous world is still available.” Return to Navigate with no pending stroke. Retry uses the rejected draft only after validation.
- **Memory pressure.** At the smallest setting offer the previous world if available or an explicit restart. If data has already been lost, say so. Never claim recovery from a terminated browser process.
- **Interrupted session.** Backgrounding stops movement and brush input. Returning requires a fresh press. If graphics were lost, recovery takes priority.
- **Local save failure.** If optional saving is present, preserve the current session, explain the failure and leave the last valid save intact.
