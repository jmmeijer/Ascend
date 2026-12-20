# Development workflow

[Roadmap](../roadmap.md) · [Definition of Done](definition-of-done.md) · [Testing](testing-strategy.md) · [Releases](release-strategy.md)

## Plan a change

Open a GitHub issue for each independently reviewable task or defect. Use the milestone ID in the title, for example **[M02] Load packaged Havok WASM under a nested path**. Link the milestone plan and blocking issues. Keep one tracking issue per active milestone with checkboxes linking its tasks. Record size changes and blockers there.

| Issue field | Include |
| --- | --- |
| Outcome | What the player or developer can observe |
| Scope | Changed subsystem, exclusions and prerequisite IDs |
| Verification | Applicable checks, fixture, device and expected result |
| Defect details | Reproduction, last known good SHA and actual behaviour |
| Completion | PR, evidence, remaining risks and follow-up issues |

## Build and review

1. Branch from current main. Use `feature/`, `fix/`, `refactor/`, `docs/` or `experiment/` followed by the issue number and a short description. Keep experiments isolated until a review adopts them.
2. Keep the change small enough to test on its own. Update tests and affected design documents in the same PR. Record changed architectural decisions in [ADRs](../technical/decisions.md).
3. Open a PR into main. Link the issue, summarise behaviour, explain migration or rollback, list checks and attach evidence. Identify unavailable hardware and untested paths.
4. Run [automated checks](testing-strategy.md#continuous-integration) on the current head. Fix failures and rerun after changes. Review the diff against the issue and the [completion checklist](definition-of-done.md). For solo work record a self-review. Respect repository review rules.
5. Merge a verified head, check the main build and smoke-test the resulting artifact. Link the merge and report to the issue. Reopen or revert regressions. Close the milestone only after verifying integration.

## Bootstrap

M00 introduces CI. Once the first successful workflow exposes stable check names, configure main to require PRs and the applicable checks where repository settings permit. Record the actual configuration or an explicit manual check procedure. Keep main deployable. Avoid a second long-lived integration branch. This plan does not itself configure branch protection.
