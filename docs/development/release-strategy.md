# Release strategy

[Roadmap](../roadmap.md) · [Workflow](workflow.md) · [Definition of Done](definition-of-done.md)

## Build identity

Use the full commit SHA as the immutable build identifier. The roadmap version describes a document. It does not imply a playable release. Keep main demonstrable after M00. Generate a production artifact for each verified main build. A working demo can be served locally from that artifact.

## Promotion

| Stage | Entry condition | Action |
| --- | --- | --- |
| Internal build | Main CI passes | Store the build, environment manifest, asset sizes and check results. Verify the production subpath. |
| Phase candidate | Milestones integrated | Freeze the exact SHA for review. Run device checks on that artifact and attach evidence. Any fix creates a new candidate. |
| Verified baseline | Review records Proceed | Retain that artifact, release notes, reports and a reference to the previous verified baseline beyond temporary CI retention. |
| Public test build | Successful push checks on main | Publish only the tested dist directory to [GitHub Pages](https://jmmeijer.github.io/Ascend/). Verify the live HTML hash. Keep deployment permissions confined to the github-pages job. |

Release notes name the phase, SHA, changed behaviour, supported paths, known limitations, save compatibility and rollback target. If a candidate fails, keep the previous baseline available and link the failure to its issue.

## Recovery

A failed verification job leaves the existing site in place. A failed live check happens after publication and does not roll back automatically. Revert or correct the source through a PR and verify the replacement deployment. Repeat the failed check and startup smoke test on the repaired build. If no prior baseline exists, withhold the candidate until corrected. Preserve saves independently. Never open a newer world record in an incompatible older build or silently discard user edits.
