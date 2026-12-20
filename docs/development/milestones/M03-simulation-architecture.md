# M03 · Simulation architecture

[Roadmap](../../roadmap.md) · [TD-01](../../technical/engineering-foundation.md) · [Foundation checks](../../technical/engineering-foundation.md#foundation-checks)

**Planned** · Large · Requires [M02](M02-physics-foundation.md)

## Demonstration

Prove that simulation time stays consistent across display rates. Keep the M02 contact fixture running.

## Work items

- [ ] **M03.1** Drive one authoritative step counter from Babylon lockstep. Count actual physics callbacks. Stage commands before a step and publish a snapshot afterward.
- [ ] **M03.2** At each third completed 60 Hz step call a counting stub at 20 Hz. Record step and revision IDs. Reject late work after restore.
- [ ] **M03.3** Limit catch-up to four base steps per frame. Expose backlog, suspend on hidden tabs and clear elapsed time on resume. Test graphics recovery and a failed replacement.

## Acceptance and evidence

F03. Ten synthetic seconds at 30, 60 and 120 Hz each yield 600 physics steps and 200 water callbacks. Attach counter traces, the hidden-tab and stall runs, and evidence of one Havok step per base step.

The counting stub tests scheduling only. Replace it with the CPU solver in M12. If callbacks cannot enforce the contract, isolate stepping in the adapter and repeat F03.

Use the [tracking issue workflow](../workflow.md) and [completion checklist](../definition-of-done.md). Next comes [M04](M04-diagnostics-and-compute.md).
