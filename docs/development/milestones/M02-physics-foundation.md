# M02 · Physics foundation

[Roadmap](../../roadmap.md) · [TD-01](../../technical/engineering-foundation.md) · [Foundation checks](../../technical/engineering-foundation.md#foundation-checks)

**Planned** · Medium · Requires [M01](M01-rendering-foundation.md)

## Demonstration

Drop a dynamic sphere onto a static platform using real Havok Physics V2 on both graphics paths.

## Work items

- [ ] **M02.1** Pin the Havok package, bundle its WASM module and resolve it from the configured base path. Check response type and offline asset availability after download.
- [ ] **M02.2** Use zero scene gravity. Place the platform above an explicit test centre with the ball on the same axis. Apply a downward force of mass × gravity at its centre of mass before each physics step. This is the single-axis case of radial gravity.
- [ ] **M02.3** Record initial and resting poses and contact. Remove bodies before shapes. Corrupt the WASM asset, distinguish physics failure from graphics failure, then restore and retry.

## Acceptance and evidence

F01–F02. Confirm contact and stable exterior rest on both backends. Record startup bytes, first interactive frame, error messages and ten restarts with a single active session.

Use the engine’s existing step callback for the fixture until M03 verifies cadence. Do not introduce a second timer. Full spherical forces and editable colliders belong to M08–M09.

Use the [tracking issue workflow](../workflow.md) and [completion checklist](../definition-of-done.md). Next comes [M03](M03-simulation-architecture.md).
