# M03 · Simulation architecture

[Roadmap](../../roadmap.md) · [TD-01](../../technical/engineering-foundation.md) · [Foundation checks](../../technical/engineering-foundation.md#foundation-checks)

**Implemented** · [#11](https://github.com/jmmeijer/Ascend/issues/11) · Large · Requires [M02](M02-physics-foundation.md)

## Demonstration

Prove that simulation time stays consistent across display rates. Keep the M02 contact fixture running.

## Work items

- [x] **M03.1** Drive one authoritative step counter through the fixed physics adapter (ADR-006). Count actual physics callbacks. Stage commands before a step and publish a snapshot afterward.
- [x] **M03.2** At each third completed 60 Hz step call a counting stub at 20 Hz. Record step and revision IDs. Reject late work after restore.
- [x] **M03.3** Limit catch-up to four base steps per frame. Expose backlog, suspend on hidden tabs and clear elapsed time on resume. Test graphics recovery and a failed replacement.

## Acceptance and evidence

F03. Ten synthetic seconds at 30, 60 and 120 Hz each yield 600 physics steps and 200 water callbacks. Attach counter traces, the hidden-tab and stall runs, and evidence of one Havok step per base step.

### F03 reproduction

Run `npm test` for the clock traces. The 30, 60 and 120 Hz inputs each give 600 steps, with 200 water callbacks at steps 3, 6, …, 600 in world 1, terrain 0. A one-second stall advances four steps and queues 56. Another frame at the same timestamp drains four. Simulated suspension discards the remaining 52. The first visible frame advances zero steps.

Run `npm run build && npm run test:browser` for real Havok. Compare base steps, plugin executions and water ticks on both renderer paths. The recovery test pauses the lab, loses the WebGL context, denies the replacement, then retries. The world revision advances while the pose, counters, contact and pause state survive. This fixture restores body state in memory. It does not serialize solver internals or survive a page reload.

The counting stub tests scheduling only. Replace it with the CPU solver in M12. If callbacks cannot enforce the contract, isolate stepping in the adapter and repeat F03.

Use the [tracking issue workflow](../workflow.md) and [completion checklist](../definition-of-done.md). Next comes [M04](M04-diagnostics-and-compute.md).
