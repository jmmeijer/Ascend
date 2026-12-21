# Testing strategy

[Roadmap](../roadmap.md) · [Engineering checks](../technical/engineering-foundation.md#foundation-checks) · [Player checks](../functional/acceptance-tests.md#checks)

## Continuous integration

M00 establishes the following GitHub Actions jobs on pull requests and pushes to main. Run the same locked toolchain locally. Keep diagnostic reports even on failures.

| Job | Checks | Evidence |
| --- | --- | --- |
| Quality | Clean locked install, strict type checking, ESLint and formatting | Tool versions and diagnostics |
| Model | Vitest unit and property tests. Add a regression for each reproduced defect. | Failing seed, input and smallest reproduction |
| Build | Production build with nested base path and local assets | Artifact, bundle size by asset and delta from baseline |
| Browser | Serve that artifact and run Playwright boot, interaction and recovery checks as capabilities land | Browser, backend, trace and screenshot on failure |
| Dependencies | Lockfile review, dependency vulnerability scan and repository security checks | Triage findings and document remediation or accepted risk |

Require the applicable correctness jobs to pass. Report size changes before introducing a numerical limit. Treat a missing device as unavailable. A software renderer can exercise error paths but cannot establish GPU performance.

## Milestone coverage

| Work | Tests to add or rerun |
| --- | --- |
| M00–M04 | F05 starts in M00. Exercise D02, E01 and E02 with rendering. Add F01–F02 for physics, F03 for timing and F04 for compute. Rerun F01–F05 together. |
| M05–M09 | Check 6N² + 2 unique vertices, reciprocal edges, corner identity, unit directions, brush locality, [M05 projection trials](milestones/M05-spherical-topology.md), C01–C15 and MAP01–MAP05 where applicable and [B01–B04](../technical/planetary-physics.md#laboratory-checks). Use a uniform fixture for replacement. |
| M10–M13 | Verify seeded replay, world replacement, gestures, settings, terrain and initial water. Include reversed smoothing order, unequal cell areas and the [water audit](../functional/acceptance-tests.md#water-fixtures). |
| M14–M16 | Run B04 with water, B05 and all 78 ATP-01 checks. Use current requirement priorities for optional features. Exercise graphics loss, loading failure, touch interruption and stress cases. |
| M17–M22 | Test route invalidation, entity identity, one mana deduction and one conversion. Observe [the first cast](../design/first-believer.md#playtest) without coaching. |
| M23–M33 | Preserve cargo across possession, interrupt deliveries, test defeat and compare [peace and surrender](../design/first-settlement.md#playtest-plan) from one fixed state. |

## Physical devices and evidence

Use an integrated-graphics laptop and a phone. Record a real WebGPU run on capable hardware and a forced WebGL 2 run. Exercise mouse and touch. Report unsupported device/backend pairs. Repeat the [NFR device protocol](../functional/non-functional.md#measurement-protocol) on both devices for M16. Earlier milestones measure their own workload. Keep a baseline from the first running build.

Each result records check ID, build SHA, date, tester, fixture or seed, hardware, OS, browser, actual graphics path, input method, expected and actual outcomes, status and evidence link. Use Pass, Fail, Blocked or Not run. Mark an intentional unsupported-path skip as Not run with its reason and test fallback separately. Keep raw measurements with the report. Record a retest against a new SHA after fixes.

## Minimap regression coverage

Use [MAP01–MAP06](../functional/acceptance-tests.md#checks) incrementally. Run the geometric checks on numeric fixtures first. Repeat on WebGPU and forced WebGL 2 with the same world, camera path and selections. Add shoreline checks in M13 and repeat the complete set in M16. Preserve screen captures, worst errors by face, rejected updates and collapsed versus open timings. Later use the [observation and possession cases](../technical/planetary-map.md#knowledge-and-control) when entities exist.
