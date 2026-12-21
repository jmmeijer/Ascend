# FD-00 · Terrain playground

[Home](../../README.md) · [Roadmap](../roadmap.md) · [Technical design](../technical/world-model.md) · Functional design v0.6 · 21 December 2026

**Can a new player find a strait, raise a crossing and cut it open again without losing their bearings?** Test whether navigating and reshaping the planet feels enjoyable on both laptop and phone. Deliver a static browser playground with one editable sphere. No account, installation or server-side game state is required.

| Read next | Decision covered |
| --- | --- |
| [FD-01 · World generation](world-generation.md) | Create, reproduce and replace a world safely |
| [FD-02 · Navigation](navigation.md) | Focus, gestures and camera recovery |
| [FD-03 · Terrain tools](terrain-tools.md) | Stroke behaviour, coastlines and history |
| [FD-04 · Interface](interface.md) | Visible tools, feedback and diagnostics |
| [FD-05 · Recovery](recovery.md) | Failure messages, fallback and safe retry |
| [NFR-01 · Quality](non-functional.md) | Device coverage, accessibility and performance protocol |
| [ATP-01 · Acceptance plan](acceptance-tests.md) | Fixtures, checks and completion criteria |

## Scope and priorities

[Game design overview](../design/game-design-overview.md) governs gameplay. This specification covers the free terrain experiment. Each requirement row and its module rules share the priority shown. The last column points to stable checks in ATP-01. Use the same IDs in issues, automated tests and results.

- **Must** blocks PoC completion. Includes the four free tools, [finite water](../technical/hydrology.md), reproducibility, navigation including the adaptive minimap, diagnostics, fallback and safe recovery.
- **Should** follows the working core. Plan undo/redo, local saves, quality settings and reduced motion. Report any deferral.
- **Could** includes bookmarks, wireframe and heightmap export. No implementation commitment.
- **Won’t in this milestone** includes inhabitants, possession, paid miracles, campaign travel, rain, evaporation, erosion and multiplayer. Reference pins are navigation aids, not live events.

The terrain playground tests the [minimap](navigation.md#minimap-input) with geography, water, camera footprint and reference pins. Campaign observation, unit filters, shaman travel and possession remain later work. Use the existing camera and one editable world throughout.

## Application lifecycle

| ID | Priority | Required behaviour | Checks |
| --- | --- | --- | --- |
| FR-APP-001 | Must | Open directly into graphics initialisation. On success, generate the reference world and enter Ready in Navigate at orbit. | A01 |
| FR-APP-002 | Must | Only Ready accepts world actions. While generating, suspend input and accept at most one replacement request. Enable interaction only after the world is usable. | A02 |
| FR-APP-003 | Must | On loss of graphics, stop active input and enter Recovering. Resume in Navigate after recovery. On failure expose Retry or an explicit restart with a data-loss warning. | A03 |
| FR-APP-004 | Must | Keep Incompatible separate from a recoverable generation error. Retry graphics from Incompatible. From a generation error retry the candidate or return to an intact previous world. | A04 |

```mermaid
stateDiagram-v2
    [*] --> Initialising
    Initialising --> Generating: Renderer ready
    Initialising --> Incompatible: No renderer
    Incompatible --> Initialising: Retry
    Generating --> Ready: Success
    Generating --> Error: Failure
    Ready --> Generating: Approved replacement
    Ready --> Recovering: Graphics lost
    Generating --> Recovering: Graphics lost
    Recovering --> Initialising: No committed world
    Recovering --> Ready: Restored
    Error --> Recovering: Retry restoration
    Recovering --> Error: Restore failed
    Error --> Ready: Previous world intact
    Error --> Generating: Retry generation
    Error --> Initialising: Restart
```

Graphics loss takes precedence over pending generation. Discard a late result from an abandoned request. If no world was committed, restart initialisation instead of resuming an empty view.

## Proposed controls

[FD-02](navigation.md#bindings) owns the control table and input precedence. A camera gesture stops a live stroke. It cannot issue an edit on release.

## Acceptance checks

[ATP-01](acceptance-tests.md#checks) preserves the original 28 identifiers and maps each check back to a requirement. [Completion criteria](acceptance-tests.md#definition-of-done) govern sign-off.

## Repeatable playtest

Use the [crossing exercise](acceptance-tests.md#crossing-exercise) with the [measurement protocol](non-functional.md#measurement-protocol). No measurements or gameplay results have been collected yet.
