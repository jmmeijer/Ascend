# Definition of Done

[Roadmap](../roadmap.md) · [Workflow](workflow.md) · [Test evidence](testing-strategy.md)

## Milestone checklist

Copy this checklist to the tracking issue. For each inapplicable item record why. A blocked required test keeps the milestone open.

- [ ] Direct dependencies are complete and the previous phase has approval to proceed.
- [ ] Demonstrate the milestone outcome from a clean production build or, for a model-only change, a reproducible test fixture.
- [ ] All assigned mandatory checks pass. Include regression coverage for defects and the relevant unit, integration and browser tests.
- [ ] Record real device and backend coverage where relevant. Identify simulated, skipped and blocked paths explicitly.
- [ ] Compare performance with the previous baseline on the same workload. Verify cleanup after disposal, retries and replacement where applicable.
- [ ] Resolve critical defects, including data loss, broken startup and invalid world state. Link lower-priority defects and deferred optional work.
- [ ] Update affected requirements, technical documents and decision records. Preserve stable test IDs.
- [ ] Merge via a reviewed PR with successful checks. Verify the integrated main commit and attach the build identifier, report and reproduction steps.

## Closing a phase

Review the integrated build against the [review table](../roadmap.md#review-decisions). Include an owner and retest trigger for each unresolved risk. Meeting individual milestones cannot override a failed integration test. For M16 also apply the [full terrain acceptance criteria](../functional/acceptance-tests.md#definition-of-done), including the uncoached playtest and decisions on missed performance targets.

Before beginning the next phase, expand its milestone plans with the dependencies, exclusions, work sequence, demonstration and checks learned from this phase.
